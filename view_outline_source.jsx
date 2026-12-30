
function ensureOutlinePolishCss() {
  if (typeof document === 'undefined' || !document.head || document.getElementById('allo-outline-a11y-css')) return;
  var st = document.createElement('style');
  st.id = 'allo-outline-a11y-css';
  st.textContent = [
    '[data-outline-view="true"] button,[data-outline-view="true"] input,[data-outline-view="true"] select,[data-outline-view="true"] textarea{touch-action:manipulation;box-sizing:border-box}',
    '[data-outline-view="true"] button:focus-visible,[data-outline-view="true"] input:focus-visible,[data-outline-view="true"] select:focus-visible,[data-outline-view="true"] textarea:focus-visible{outline:3px solid #4f46e5;outline-offset:2px}',
    ':is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-outline-view="true"] :focus-visible{outline:3px solid #fbbf24!important;outline-offset:2px}',
    ':is(.theme-contrast,[data-reading-theme="highContrast"]) [data-outline-view="true"] :focus-visible{outline:3px solid #ffff00!important;outline-offset:2px}',
    '@media screen {',
    /* Wave 27B: Outline & Graphic Organizer View full Reading-Theme (tinted/dim), Dark & High-Contrast parity */
    '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) [data-outline-view="true"] :where(div,section,article,p,details,span)[class*="bg-"]{background-color:var(--allo-rt-surface-raised,#fffaf5) !important;background-image:none !important;border-color:var(--allo-rt-border,#a85b2f) !important;color:var(--allo-rt-fg,#432714) !important;}',
    '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) [data-outline-view="true"] :where([data-organizer-udl-goal][class*="bg-"],[data-outline-edit-banner="true"]){background-color:var(--allo-rt-surface-muted,#f6dcc9) !important;border-color:var(--allo-rt-border,#a85b2f) !important;color:var(--allo-rt-fg,#432714) !important;}',
    '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) [data-outline-view="true"] :where(h1,h2,h3,h4,p,span,strong,li,label,div){color:var(--allo-rt-fg,#432714) !important;}',
    '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) [data-outline-view="true"] :where(button,input,select,textarea){background-color:var(--allo-rt-control,#fffaf5) !important;border:1px solid var(--allo-rt-border,#a85b2f) !important;color:var(--allo-rt-fg,#432714) !important;}',
    '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) [data-outline-view="true"] button:is([aria-pressed="true"],[data-outline-download-study="true"],[class*="bg-indigo-600"],[class*="bg-orange-700"]):not(:disabled){background-color:var(--allo-rt-link,#1e4ed2) !important;border-color:var(--allo-rt-link,#1e4ed2) !important;color:#ffffff !important;}',
    '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) [data-outline-view="true"] button:is([aria-pressed="true"],[data-outline-download-study="true"],[class*="bg-indigo-600"],[class*="bg-orange-700"]):not(:disabled) :where(span,svg){color:#ffffff !important;}',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-outline-view="true"][data-outline-view="true"]{color-scheme:dark;color:#f1f5f9;}',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-outline-view="true"][data-outline-view="true"] :where(div,section,article,p,details)[class*="bg-"]{background-color:#1e293b !important;background-image:none !important;border-color:#475569 !important;color:#f1f5f9 !important;}',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-outline-view="true"][data-outline-view="true"] span[class*="bg-"]{background-color:#0f172a !important;background-image:none !important;border-color:#64748b !important;color:#f1f5f9 !important;}',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-outline-view="true"][data-outline-view="true"] :where([data-organizer-udl-goal][class*="bg-"],[data-outline-edit-banner="true"]){background-color:#1e1b4b !important;border-color:#818cf8 !important;color:#e0e7ff !important;}',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-outline-view="true"][data-outline-view="true"] [data-outline-edit-banner="true"]{background-color:#451a03 !important;border-color:#fbbf24 !important;color:#fef3c7 !important;}',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-outline-view="true"][data-outline-view="true"] :where(h1,h2,h3,h4,p,strong,li,label,div){color:#f1f5f9 !important;}',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-outline-view="true"][data-outline-view="true"] :where(.text-slate-600,.text-slate-700,.text-slate-800,.text-slate-900){color:#e2e8f0 !important;}',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-outline-view="true"][data-outline-view="true"] :where(.text-indigo-600,.text-indigo-700,.text-indigo-800,.text-indigo-900,.text-violet-700,.text-blue-800){color:#c7d2fe !important;}',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-outline-view="true"][data-outline-view="true"] :where(.text-green-800,.text-emerald-800){color:#a7f3d0 !important;}',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-outline-view="true"][data-outline-view="true"] :where(.text-orange-800,.text-orange-900,.text-orange-950){color:#fed7aa !important;}',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-outline-view="true"][data-outline-view="true"] :where(button,input,select,textarea){background-color:#0f172a !important;border:1px solid #64748b !important;color:#f8fafc !important;}',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-outline-view="true"][data-outline-view="true"] :where(input,textarea)::placeholder{color:#94a3b8 !important;opacity:1 !important;}',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-outline-view="true"][data-outline-view="true"] button:is([aria-pressed="true"],[data-outline-download-study="true"],[class*="bg-indigo-600"],[class*="bg-orange-700"]):not(:disabled){background-color:#4338ca !important;border-color:#a5b4fc !important;color:#ffffff !important;}',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-outline-view="true"][data-outline-view="true"] button:is([aria-pressed="true"],[data-outline-download-study="true"],[class*="bg-indigo-600"],[class*="bg-orange-700"]):not(:disabled) :where(span,svg){color:#ffffff !important;}',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-outline-view="true"][data-outline-view="true"] button:disabled{background-color:#0f172a !important;border:1px dashed #475569 !important;color:#94a3b8 !important;opacity:0.8 !important;}',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-outline-view="true"][data-outline-view="true"] button:disabled :where(span,svg){color:#94a3b8 !important;}',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-outline-view="true"][data-outline-view="true"]{color-scheme:dark;color:#ffff00;}',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-outline-view="true"][data-outline-view="true"] :where(div,section,article,p,details,span)[class*="bg-"]{background-color:#000000 !important;background-image:none !important;border:2px solid #ffff00 !important;color:#ffff00 !important;}',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-outline-view="true"][data-outline-view="true"] :where(h1,h2,h3,h4,p,span,strong,li,label,div,a){color:#ffff00 !important;}',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-outline-view="true"][data-outline-view="true"] :where(button,input,select,textarea){background-color:#000000 !important;border:2px solid #ffff00 !important;color:#ffff00 !important;}',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-outline-view="true"][data-outline-view="true"] :where(input,textarea)::placeholder{color:#cbd5e1 !important;opacity:1 !important;}',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-outline-view="true"][data-outline-view="true"] button:is([aria-pressed="true"],[data-outline-download-study="true"],[class*="bg-indigo-600"],[class*="bg-orange-700"]):not(:disabled){background-color:#ffff00 !important;border:2px solid #ffff00 !important;color:#000000 !important;}',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-outline-view="true"][data-outline-view="true"] button:is([aria-pressed="true"],[data-outline-download-study="true"],[class*="bg-indigo-600"],[class*="bg-orange-700"]):not(:disabled) :where(span,svg){color:#000000 !important;}',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-outline-view="true"][data-outline-view="true"] button:disabled{background-color:#000000 !important;border:2px dashed #94a3b8 !important;color:#cbd5e1 !important;opacity:1 !important;}',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-outline-view="true"][data-outline-view="true"] button:disabled :where(span,svg){color:#cbd5e1 !important;}',
    '}',
    '@media (forced-colors:active){[data-outline-view="true"] :focus-visible{outline:3px solid Highlight!important;outline-offset:2px}[data-outline-view="true"] button,[data-outline-view="true"] input,[data-outline-view="true"] select,[data-outline-view="true"] textarea{border:1px solid ButtonText}}',
    '@media (prefers-reduced-motion:reduce){[data-outline-view="true"] *,[data-outline-view="true"] *::before,[data-outline-view="true"] *::after{animation-duration:0.01ms!important;animation-iteration-count:1!important;transition-duration:0.01ms!important}}'
  ].join('');
  document.head.appendChild(st);
}
ensureOutlinePolishCss();

function _outlineAiDoor(t) {
  try {
    if (typeof window !== 'undefined') {
      if (window.__alloOfflineOnly === true || window.__alloStudentAiDisabled === true || window.__alloAiSecretsLocked === true || window._alloQrBlocked === true || window.hideStudentAiFeatures === true) {
        return { disabled: true, available: false };
      }
      var qm = window.__alloQrStudentMode;
      if (qm === true || (qm && typeof qm === 'object' && (qm.active === true || qm.aiDisabled === true || qm.aiPolicy === 'off' || qm.allowAi === false || qm.aiEnabled === false))) {
        return { disabled: true, available: false };
      }
      var mp = window.ALLOFLOW_MANAGED_AI_POLICY;
      if (mp && typeof mp === 'object' && (mp.enabled === false || mp.disabled === true || mp.allowAi === false || mp.aiEnabled === false || mp.mode === 'disabled' || mp.mode === 'off' || (Array.isArray(mp.connections) && mp.connections.length === 0))) {
        return { disabled: true, available: false };
      }
      var sp = window.StudentPolicy || (window.AlloModules && window.AlloModules.StudentPolicy);
      if (sp && typeof sp === 'object' && (sp.disabled === true || sp.aiDisabled === true || sp.allowAi === false || sp.aiEnabled === false || (typeof sp.isAiHidden === 'function' && sp.isAiHidden()) || (typeof sp.isAiAllowed === 'function' && !sp.isAiAllowed('text')))) {
        return { disabled: true, available: false };
      }
      if (typeof window.callGemini === 'function' && window.callGemini._alloQrBlocked === true) {
        return { disabled: true, available: false };
      }
      if (typeof window.__alloAiSetupDoorway === 'function') {
        var res = window.__alloAiSetupDoorway('text', t);
        if (res && (res.disabled || res.available === false)) return res;
      }
      if (typeof window.__alloAiUsable === 'function' && !window.__alloAiUsable('text', window.callGemini)) {
        return { disabled: true, available: false };
      }
    }
    return { disabled: false };
  } catch (_) {
    return { disabled: true, available: false };
  }
}

function _outlineEscapeHtml(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function outlineAuditStructure(data) {
  var safe = data && typeof data === 'object' ? data : {};
  var rawBranches = Array.isArray(safe.branches) ? safe.branches.filter(Boolean) : [];
  var itemCount = 0;
  var crossLinkCount = 0;
  var branches = rawBranches.map(function (b, idx) {
    var title = String(b.title || ('Section ' + (idx + 1))).trim();
    var items = (Array.isArray(b.items) ? b.items : []).map(function (it) {
      return typeof it === 'string' ? it.trim() : String((it && (it.text || it.label || it.title)) || '').trim();
    }).filter(Boolean);
    itemCount += items.length;
    var rawLinks = Array.isArray(b.connectsTo) ? b.connectsTo : (Array.isArray(b.connections) ? b.connections : []);
    crossLinkCount += rawLinks.length;
    return { title: title, items: items, links: rawLinks };
  });
  return {
    mainTopic: String(safe.main || safe.title || '').trim(),
    structureType: String(safe.structureType || 'Graphic Organizer').trim(),
    branchCount: branches.length,
    itemCount: itemCount,
    crossLinkCount: crossLinkCount,
    branches: branches
  };
}

function outlineBuildStudyHtml(opts) {
  var cfg = opts && typeof opts === 'object' ? opts : {};
  var audit = cfg.audit && typeof cfg.audit === 'object' ? cfg.audit : outlineAuditStructure(cfg.data);
  var title = String(cfg.title || audit.mainTopic || 'Concept Outline Study Sheet');
  var studentName = String(cfg.studentName || '').trim();
  var studentNotes = String(cfg.studentNotes || '').trim();
  var teacherOverride = cfg.teacherOverride && typeof cfg.teacherOverride === 'object' ? cfg.teacherOverride : null;
  var esc = _outlineEscapeHtml;
  var exportedDate = '';
  try { exportedDate = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }); } catch (_) { exportedDate = ''; }

  var overrideHtml = teacherOverride && (teacherOverride.score || teacherOverride.grade || teacherOverride.note)
    ? '<section class="card override-card"><h2>Teacher Grade Override</h2><p><strong>Final Grade:</strong> ' + esc(teacherOverride.score || teacherOverride.grade || 'Reviewed') + (teacherOverride.note ? ' &mdash; ' + esc(teacherOverride.note) : '') + '</p></section>'
    : '';
  var branchesHtml = audit.branches.map(function (b, idx) {
    var listHtml = b.items.length
      ? '<ul>' + b.items.map(function (it) { return '<li>' + esc(it) + '</li>'; }).join('') + '</ul>'
      : '<p class="muted">(No sub-points listed.)</p>';
    return '<section class="card"><h2>' + (idx + 1) + '. ' + esc(b.title) + '</h2>' + listHtml + '</section>';
  }).join('');
  var notesHtml = studentNotes
    ? '<section class="card"><h2>Student Notes &amp; Connections</h2><div class="notes">' + esc(studentNotes) + '</div></section>'
    : '';

  var readingTheme = String(cfg.readingTheme || 'default');
  var palettes = {
    warm:         { bg: '#fff1e6', fg: '#432714', cardBg: '#fffaf5', subBg: '#f6dcc9', border: '#a85b2f', accent: '#c2410c', title: '#432714', heading: '#7c2d12', muted: '#5c3318', okBg: '#eef7ec', okBorder: '#15803d', okFg: '#123f21', scheme: 'light' },
    sepia:        { bg: '#f3eadb', fg: '#2a1f13', cardBg: '#fbf6ec', subBg: '#ede0ca', border: '#8c6d46', accent: '#92400e', title: '#2a1f13', heading: '#78350f', muted: '#574229', okBg: '#eef7ec', okBorder: '#15803d', okFg: '#123f21', scheme: 'light' },
    blue:         { bg: '#eef5fc', fg: '#16304b', cardBg: '#f8fbff', subBg: '#dcebfa', border: '#3b82f6', accent: '#1d4ed8', title: '#16304b', heading: '#1e3a8a', muted: '#2c4c6e', okBg: '#ecfdf5', okBorder: '#059669', okFg: '#065f46', scheme: 'light' },
    green:        { bg: '#eef7ec', fg: '#123f21', cardBg: '#f7fcf6', subBg: '#d9eed6', border: '#15803d', accent: '#15803d', title: '#123f21', heading: '#14532d', muted: '#215732', okBg: '#e6f5e3', okBorder: '#15803d', okFg: '#123f21', scheme: 'light' },
    rose:         { bg: '#fdf0f4', fg: '#561530', cardBg: '#fff8fa', subBg: '#f9dce5', border: '#be185d', accent: '#be123c', title: '#561530', heading: '#881337', muted: '#752344', okBg: '#ecfdf5', okBorder: '#059669', okFg: '#065f46', scheme: 'light' },
    dyslexia:     { bg: '#faf6e8', fg: '#1c1917', cardBg: '#fffdf5', subBg: '#f2ead2', border: '#a16207', accent: '#92400e', title: '#1c1917', heading: '#78350f', muted: '#44403c', okBg: '#ecfdf5', okBorder: '#15803d', okFg: '#065f46', scheme: 'light' },
    dim:          { bg: '#b7bec6', fg: '#0b0e14', cardBg: '#c9cfd6', subBg: '#d7dbe0', border: '#475569', accent: '#1e3a8a', title: '#0b0e14', heading: '#0b0e14', muted: '#1e293b', okBg: '#c8dfcf', okBorder: '#15803d', okFg: '#0b2919', scheme: 'light' },
    dark:         { bg: '#0f172a', fg: '#f1f5f9', cardBg: '#1e293b', subBg: '#0f172a', border: '#475569', accent: '#fb923c', title: '#fed7aa', heading: '#fdba74', muted: '#cbd5e1', okBg: '#064e3b', okBorder: '#34d399', okFg: '#d1fae5', scheme: 'dark' },
    highContrast: { bg: '#000000', fg: '#ffff00', cardBg: '#000000', subBg: '#000000', border: '#ffff00', accent: '#ffff00', title: '#ffff00', heading: '#ffff00', muted: '#ffff00', okBg: '#000000', okBorder: '#00ff00', okFg: '#00ff00', scheme: 'dark' }
  };
  var pal = palettes[readingTheme] || { bg: '#ffffff', fg: '#0f172a', cardBg: '#ffffff', subBg: '#f8fafc', border: '#cbd5e1', accent: '#ea580c', title: '#7c2d12', heading: '#9a3412', muted: '#475569', okBg: '#ecfdf5', okBorder: '#059669', okFg: '#065f46', scheme: 'light' };
  var bw = readingTheme === 'highContrast' ? '2px' : '1px';

  var _olRawLang = String(cfg.lang || cfg.language || (typeof document !== 'undefined' && document.documentElement && document.documentElement.lang) || 'en').trim();
  var _olLangMap = { english: 'en', spanish: 'es', french: 'fr', german: 'de', italian: 'it', portuguese: 'pt', arabic: 'ar', hebrew: 'he', persian: 'fa', farsi: 'fa', urdu: 'ur', pashto: 'ps', chinese: 'zh', 'chinese (simplified)': 'zh-Hans', 'chinese (traditional)': 'zh-Hant', vietnamese: 'vi', korean: 'ko', japanese: 'ja', russian: 'ru', ukrainian: 'uk', somali: 'so', 'haitian creole': 'ht', swahili: 'sw', tagalog: 'tl', hindi: 'hi' };
  var _olLang = _olLangMap[_olRawLang.toLowerCase()] || (/^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/i.test(_olRawLang) ? _olRawLang : 'en');
  var _olDir = (typeof document !== 'undefined' && document.documentElement && document.documentElement.dir === 'rtl') || /^(?:ar|he|iw|fa|ur|ps|sd|yi|ckb|dv)(?:$|[-_])/i.test(_olLang) ? 'rtl' : 'ltr';
  return '<!DOCTYPE html><html lang="' + esc(_olLang) + '" dir="' + _olDir + '"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
    + '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; base-uri \'none\'; form-action \'none\'; object-src \'none\';"><meta name="referrer" content="no-referrer">'
    + '<title>Concept Outline: ' + esc(title) + '</title>'
    + '<style>:root{color-scheme:' + pal.scheme + ';-webkit-print-color-adjust:exact;print-color-adjust:exact}@page{margin:14mm}body{font-family:system-ui,-apple-system,sans-serif;max-width:820px;margin:0 auto;padding:24px;color:' + pal.fg + ';line-height:1.6;background:' + pal.bg + '}header{border-bottom:3px solid ' + pal.accent + ';padding-bottom:12px;margin-bottom:18px}h1{font-size:21px;margin:0 0 6px;color:' + pal.title + '}h2{font-size:15px;margin:0 0 8px;color:' + pal.heading + ';border-inline-start:4px solid ' + pal.accent + ';padding-inline-start:8px}.meta{display:flex;flex-wrap:wrap;gap:10px;font-size:12px;color:' + pal.muted + '}.card{background:' + pal.cardBg + ';border:' + bw + ' solid ' + pal.border + ';border-radius:10px;padding:14px 16px;margin-bottom:14px;page-break-inside:avoid}.override-card{background:' + pal.okBg + ';border:2px solid ' + pal.okBorder + ';color:' + pal.okFg + '}ul{margin:6px 0 0;padding-inline-start:20px}li{margin-bottom:4px;font-size:13px}.notes{white-space:pre-wrap;background:' + pal.subBg + ';border-inline-start:3px solid ' + pal.accent + ';padding:10px 12px;border-radius:6px;font-size:13px;color:' + pal.fg + '}.muted{color:' + pal.muted + ';font-size:12px;font-style:italic}footer{margin-top:18px;padding-top:8px;border-top:1px solid ' + pal.border + ';font-size:11px;color:' + pal.muted + ';text-align:center}@media print{:root{color-scheme:light}body{padding:0.4in;font-size:11px;background:#fff;color:#0f172a}header{border-bottom-color:#ea580c}h1{color:#7c2d12}h2{color:#9a3412;border-left-color:#f97316}.card{background:#fff;border:1px solid #cbd5e1}.notes{background:#f8fafc;color:#0f172a}.meta,.muted,footer{color:#475569}}</style>'
    + '</head><body><header><h1>&#128506;&#65039; ' + esc(title) + '</h1><div class="meta">'
    + (studentName ? '<span><strong>Student:</strong> ' + esc(studentName) + '</span>' : '')
    + '<span><strong>Type:</strong> ' + esc(audit.structureType) + '</span>'
    + '<span><strong>Sections:</strong> ' + audit.branchCount + '</span>'
    + '<span><strong>Key Points:</strong> ' + audit.itemCount + '</span>'
    + (audit.crossLinkCount > 0 ? '<span><strong>Cross-Links:</strong> ' + audit.crossLinkCount + '</span>' : '')
    + '<span><strong>Exported:</strong> ' + esc(exportedDate) + '</span>'
    + '</div></header><main>'
    + overrideHtml + (branchesHtml || '<p class="muted">No sections available.</p>') + notesHtml
    + '</main><footer>Generated by AlloFlow Graphic Organizer &bull; Offline-safe CSP Export &bull; ' + esc(exportedDate) + '</footer></body></html>';
}

function outlineBuildPlainText(data, fallbackTitle) {
  var safe = data && typeof data === 'object' ? data : {};
  var audit = outlineAuditStructure(safe);
  var title = String(audit.mainTopic || fallbackTitle || '').trim();
  var lines = [];
  if (title) {
    lines.push('# ' + title);
    if (audit.structureType && audit.structureType !== 'Graphic Organizer') {
      lines.push('(' + audit.structureType + ')');
    }
    lines.push('');
  }
  if (audit.branches.length > 0) {
    audit.branches.forEach(function (b, idx) {
      lines.push('## ' + (idx + 1) + '. ' + b.title);
      b.items.forEach(function (it) {
        lines.push('- ' + it);
      });
      if (Array.isArray(b.links) && b.links.length > 0) {
        var linkLabels = b.links.map(function (ln) {
          if (typeof ln === 'number' && audit.branches[ln]) return audit.branches[ln].title;
          if (typeof ln === 'string') return ln.trim();
          if (ln && typeof ln === 'object') return String(ln.label || ln.title || ln.target || '').trim();
          return '';
        }).filter(Boolean);
        if (linkLabels.length) lines.push('  Connects to: ' + linkLabels.join(', '));
      }
      lines.push('');
    });
  } else if (safe.left || safe.right || safe.both) {
    [['left', safe.leftTitle || 'Left'], ['both', safe.bothTitle || 'Both'], ['right', safe.rightTitle || 'Right']].forEach(function (pair) {
      var raw = safe[pair[0]];
      var list = Array.isArray(raw) ? raw : (raw && Array.isArray(raw.items) ? raw.items : []);
      var items = list.map(function (it) { return typeof it === 'string' ? it.trim() : String((it && (it.text || it.label || it.title)) || '').trim(); }).filter(Boolean);
      if (items.length) {
        lines.push('## ' + String((raw && raw.title) || pair[1]).trim());
        items.forEach(function (it) { lines.push('- ' + it); });
        lines.push('');
      }
    });
  } else if (Array.isArray(safe.nodes) && safe.nodes.length > 0) {
    safe.nodes.forEach(function (n, idx) {
      var label = String((n && (n.label || n.title || n.text)) || '').trim();
      if (label) lines.push((idx + 1) + '. ' + label);
    });
    if (Array.isArray(safe.edges) && safe.edges.length > 0) {
      lines.push('');
      lines.push('Connections:');
      safe.edges.forEach(function (e) {
        if (!e || typeof e !== 'object') return;
        var from = String(e.fromLabel || e.source || e.from || '').trim();
        var to = String(e.toLabel || e.target || e.to || '').trim();
        var rel = String(e.label || e.relation || '').trim();
        if (from && to) lines.push('- ' + from + (rel ? ' —[' + rel + ']→ ' : ' → ') + to);
      });
    }
  }
  return lines.join('\n').trim();
}

function OutlineView(props) {
  ensureOutlinePolishCss();
  props = props || {};
  // Pure data + state reads
  var t = typeof props.t === 'function' ? props.t : function (k) { return k; };
  var bionicOn = (typeof window !== 'undefined' && typeof window.__alloUseBionic === 'function') ? window.__alloUseBionic() : false;
  var bt = function (s) { return (bionicOn && typeof s === 'string' && typeof window !== 'undefined' && typeof window.__alloBionicReact === 'function') ? window.__alloBionicReact(s) : s; };
  var outlineAiDoor = _outlineAiDoor(t);
  var outlineAiOff = !!(outlineAiDoor && (outlineAiDoor.disabled || outlineAiDoor.available === false));
  var outlineAiTitle = outlineAiOff ? (outlineAiDoor.title || (typeof t === 'function' && t('ai.setup_required')) || 'Set up AI to use this feature') : undefined;
  // English fallback whether t returns '' or the key itself for a missing string.
  var tl = function (key, fallback) { var v = typeof t === 'function' ? t(key) : ''; return v && v !== key ? v : fallback; };
  var generatedContent = props.generatedContent;
  var history = props.history;
  var inputText = props.inputText;
  var leveledTextLanguage = props.leveledTextLanguage;
  var standardsInput = props.standardsInput;
  var isTeacherMode = props.isTeacherMode;
  var gradeLevel = props.gradeLevel;
  var handleGenerate = props.handleGenerate;
  // Outline-specific state
  var isEditingOutline = props.isEditingOutline;
  var outlineType = props.outlineType;
  var structureType = props.structureType;
  var draggedNodeId = props.draggedNodeId;
  var conceptMapNodes = props.conceptMapNodes;
  var conceptMapEdges = props.conceptMapEdges;
  var isMapLocked = props.isMapLocked;
  var isInteractiveMap = props.isInteractiveMap;
  var isInteractiveVenn = props.isInteractiveVenn;
  var isVennPlaying = props.isVennPlaying;
  var connectingSourceId = props.connectingSourceId;
  var isConceptMapReady = props.isConceptMapReady;
  var isChallengeActive = props.isChallengeActive;
  var mapAddInput = props.mapAddInput;
  var branches = props.branches;
  var isProcessing = props.isProcessing;
  // Setters
  var setIsEditingOutline = props.setIsEditingOutline;
  var setOutlineType = props.setOutlineType;
  var setIsMapLocked = props.setIsMapLocked;
  var setIsInteractiveMap = props.setIsInteractiveMap;
  var setMapAddInput = props.setMapAddInput;
  var setConceptMapNodes = props.setConceptMapNodes;
  var setConceptMapEdges = props.setConceptMapEdges;
  var setIsInteractiveVenn = props.setIsInteractiveVenn;
  var setIsVennPlaying = props.setIsVennPlaying;
  var setConnectingSourceId = props.setConnectingSourceId;
  // Handlers
  var handleOutlineChange = props.handleOutlineChange;
  var handleToggleIsEditingOutline = props.handleToggleIsEditingOutline;
  var handleSetIsEditingOutlineToFalse = props.handleSetIsEditingOutlineToFalse;
  var handleAddOutlineSection = props.handleAddOutlineSection;
  var handleDeleteOutlineSection = props.handleDeleteOutlineSection;
  var handleAddSubPoint = props.handleAddSubPoint;
  var handleDeleteSubPoint = props.handleDeleteSubPoint;
  var handleSubPointChange = props.handleSubPointChange;
  var handleSectionTitleChange = props.handleSectionTitleChange;
  var handleAddToMapList = props.handleAddToMapList;
  var handleRemoveFromMapList = props.handleRemoveFromMapList;
  var handleInitializeMap = props.handleInitializeMap;
  var handleInitializeVenn = props.handleInitializeVenn;
  var broadcastInteractiveOrganizer = props.broadcastInteractiveOrganizer;
  var handleNodeChange = props.handleNodeChange;
  var handleNodeDelete = props.handleNodeDelete;
  var handleAddNode = props.handleAddNode;
  var handleEdgeDelete = props.handleEdgeDelete;
  var handleAddEdge = props.handleAddEdge;
  var handleStartConnect = props.handleStartConnect;
  var handleCompleteConnect = props.handleCompleteConnect;
  var handleNodeDragStart = props.handleNodeDragStart;
  var handleNodeDrag = props.handleNodeDrag;
  var handleNodeDragEnd = props.handleNodeDragEnd;
  var handleVennToggle = props.handleVennToggle;
  var handleAddVennItem = props.handleAddVennItem;
  var handleVennDragStart = props.handleVennDragStart;
  var handleVennDrop = props.handleVennDrop;
  var renderInteractiveMap = props.renderInteractiveMap;
  var renderOutlineContent = props.renderOutlineContent;
  var handleConceptSpacePersist = props.handleConceptSpacePersist;
  // Pure helpers
  var addToast = props.addToast;
  var copyToClipboard = props.copyToClipboard;
  var safeDownloadBlob = props.safeDownloadBlob;
  // Components
  var ErrorBoundary = props.ErrorBoundary;
  var conceptCompositionRef = React.useRef(null);
  var _speakingOutlineState = React.useState(false);
  var speakingOutline = _speakingOutlineState[0], setSpeakingOutline = _speakingOutlineState[1];
  var handleSpeak = props.handleSpeak;
  var isPlaying = props.isPlaying;
  var playingContentId = props.playingContentId;
  var playbackState = props.playbackState;
  var stopPlayback = props.stopPlayback;
  var selectedVoice = props.selectedVoice;
  var voiceSpeed = props.voiceSpeed;
  var _krOutRef = React.useRef(typeof window !== 'undefined' && window.AlloModules ? window.AlloModules.KaraokeResourceReadAloud : null);
  var KR = _krOutRef.current;
  var outlineLang = leveledTextLanguage || generatedContent?.config?.language || 'English';
  var outlineAudioData = React.useMemo(function () {
    if (!KR || !generatedContent) return { entries: [], sentences: [], firstIndexByGroup: {}, entriesByGroup: {} };
    return KR.buildEntries(KR.collectParts(generatedContent), { language: outlineLang });
  }, [KR, generatedContent, outlineLang]);
  var outlineAudio = KR ? KR.useKaraokeResourceAudio({
    contentId: 'outline-active',
    entries: outlineAudioData.entries,
    language: outlineLang,
    handleSpeak: handleSpeak,
    isPlaying: isPlaying,
    playingContentId: playingContentId,
    playbackState: playbackState,
    stopPlayback: stopPlayback,
    selectedVoice: selectedVoice,
    voiceSpeed: voiceSpeed,
  }) : null;
  var useOutlineKaraoke = Boolean(outlineAudio && typeof handleSpeak === 'function');
  var outlineListenActive = useOutlineKaraoke ? outlineAudio.isPlaying : speakingOutline;
  var _outlineSrState = React.useState('');
  var outlineSrMsg = _outlineSrState[0], setOutlineSrMsg = _outlineSrState[1];
  var announceOutline = function (msg) {
    setOutlineSrMsg(String(msg || ''));
    if (typeof props.announceToSR === 'function') props.announceToSR(String(msg || ''));
  };
  var speakingOutlineRef = React.useRef(false);
  var outlineMountedRef = React.useRef(true);
  var outlineSpeechListenerRef = React.useRef(null);
  var _outlineCopiedState = React.useState(false);
  var outlineCopied = _outlineCopiedState[0], setOutlineCopied = _outlineCopiedState[1];
  var outlineCopyTimerRef = React.useRef(null);
  var isOutlineGlobalMuted = function () {
    if (typeof window === 'undefined') return false;
    try {
      if (window.__alloMuted === true || window._alloGlobalMute === true || window._alloGlobalMuted === true) return true;
      if (typeof window.__alloIsGlobalMuted === 'function' && window.__alloIsGlobalMuted()) return true;
    } catch (_) {}
    return false;
  };
  var stopOutlineSpeechListener = function () {
    if (outlineSpeechListenerRef.current && typeof window !== 'undefined') {
      window.removeEventListener('allo-speech-state', outlineSpeechListenerRef.current);
      outlineSpeechListenerRef.current = null;
    }
  };
  var stopOutlineActiveSpeech = function () {
    stopOutlineSpeechListener();
    if (speakingOutlineRef.current) {
      speakingOutlineRef.current = false;
      try {
        var player = typeof window !== 'undefined' ? window.AlloSpeechPlayer : null;
        if (player && typeof player.stop === 'function') player.stop();
        else if (typeof window !== 'undefined' && window.speechSynthesis) window.speechSynthesis.cancel();
      } catch (_) {}
    }
  };
  React.useEffect(function () {
    outlineMountedRef.current = true;
    return function () {
      outlineMountedRef.current = false;
      stopOutlineActiveSpeech();
      if (outlineCopyTimerRef.current) { clearTimeout(outlineCopyTimerRef.current); outlineCopyTimerRef.current = null; }
    };
  }, []);
  React.useEffect(function () {
    stopOutlineActiveSpeech();
    setSpeakingOutline(false);
    setOutlineCopied(false);
    if (outlineCopyTimerRef.current) { clearTimeout(outlineCopyTimerRef.current); outlineCopyTimerRef.current = null; }
    return function () { stopOutlineActiveSpeech(); };
  }, [generatedContent && generatedContent.id]);
  var outlinePlainText = outlineBuildPlainText(generatedContent && generatedContent.data, generatedContent && generatedContent.title);
  var handleCopyOutline = function () {
    if (!outlinePlainText) return;
    var onOutlineCopied = function () {
      if (!outlineMountedRef.current) return;
      setOutlineCopied(true);
      announceOutline(tl('outline.copied_sr', 'Outline copied to clipboard.'));
      if (typeof addToast === 'function') {
        try { addToast(tl('outline.copied_toast', 'Outline copied to clipboard.'), 'success'); } catch (_) {}
      }
      if (outlineCopyTimerRef.current) clearTimeout(outlineCopyTimerRef.current);
      outlineCopyTimerRef.current = setTimeout(function () {
        outlineCopyTimerRef.current = null;
        if (outlineMountedRef.current) setOutlineCopied(false);
      }, 2000);
    };
    var fallbackCopyOutline = function () {
      var ta = null;
      try {
        if (typeof document !== 'undefined' && document.body) {
          ta = document.createElement('textarea');
          ta.value = outlinePlainText;
          ta.setAttribute('readonly', '');
          ta.setAttribute('aria-hidden', 'true');
          ta.style.cssText = 'position:fixed;left:-9999px;top:-9999px;opacity:0;pointer-events:none';
          document.body.appendChild(ta);
          ta.select();
          if (typeof document.execCommand === 'function' && document.execCommand('copy')) onOutlineCopied();
        }
      } catch (_) {} finally {
        try { if (ta && ta.parentNode) ta.parentNode.removeChild(ta); } catch (_) {}
      }
    };
    var navCopyOutline = function () {
      if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        Promise.resolve(navigator.clipboard.writeText(outlinePlainText)).then(onOutlineCopied).catch(fallbackCopyOutline);
      } else {
        fallbackCopyOutline();
      }
    };
    if (typeof copyToClipboard === 'function') {
      copyToClipboard(outlinePlainText);
      onOutlineCopied();
    } else if (typeof window !== 'undefined' && typeof window.alloCopyText === 'function') {
      Promise.resolve(window.alloCopyText(outlinePlainText)).then(function (ok) {
        if (ok) { onOutlineCopied(); return; }
        navCopyOutline();
      }).catch(navCopyOutline);
    } else {
      navCopyOutline();
    }
  };
  var handleListenOutline = function () {
    if (useOutlineKaraoke) {
      outlineAudio.togglePlayAll();
      return;
    }
    var player = typeof window !== 'undefined' ? window.AlloSpeechPlayer : null;
    var finished = function () {
      stopOutlineSpeechListener();
      speakingOutlineRef.current = false;
      if (outlineMountedRef.current) setSpeakingOutline(false);
    };
    stopOutlineSpeechListener();
    if (speakingOutline) {
      speakingOutlineRef.current = false;
      if (player && typeof player.stop === 'function') player.stop();
      else if (typeof window !== 'undefined' && window.speechSynthesis) window.speechSynthesis.cancel();
      setSpeakingOutline(false);
      return;
    }
    if (isOutlineGlobalMuted()) return;
    var d = generatedContent && generatedContent.data;
    var parts = [];
    if (d && d.main) parts.push(String(d.main));
    (Array.isArray(d && d.branches) ? d.branches : []).forEach(function (b) {
      if (!b) return;
      var line = [b.title].concat(Array.isArray(b.items) ? b.items.map(function (it) { return typeof it === 'string' ? it : (it && (it.text || it.label || it.title || '')) || ''; }) : []).filter(Boolean).join('. ');
      if (line) parts.push(line);
    });
    var spoken = parts.join('. ').replace(/\s+/g, ' ').trim();
    if (!spoken) return;
    if (player && typeof player.speak === 'function') {
      var ourId = null;
      var onState = function (e) {
        var detail = e.detail || {};
        if (ourId === null) { if (detail.isPlaying) ourId = detail.currentId; return; }
        if (!detail.isPlaying || detail.currentId !== ourId) finished();
      };
      outlineSpeechListenerRef.current = onState;
      window.addEventListener('allo-speech-state', onState);
      speakingOutlineRef.current = true;
      setSpeakingOutline(true);
      var langOpt = leveledTextLanguage && leveledTextLanguage !== 'English' ? { language: leveledTextLanguage } : undefined;
      Promise.resolve(langOpt ? player.speak(spoken, langOpt) : player.speak(spoken)).then(function (res) { if (res === null && ourId === null) finished(); }, finished);
    } else if (typeof window !== 'undefined' && window.speechSynthesis && typeof window.SpeechSynthesisUtterance === 'function') {
      speakingOutlineRef.current = true;
      setSpeakingOutline(true);
      window.speechSynthesis.cancel();
      var u = new window.SpeechSynthesisUtterance(spoken);
      if (leveledTextLanguage && typeof window.languageToTTSCode === 'function') {
        try { var code = window.languageToTTSCode(leveledTextLanguage); if (code) u.lang = code; } catch (_) {}
      }
      u.onend = finished;
      u.onerror = finished;
      (function(_u){try{if(typeof window!=="undefined"){if((typeof window.__alloIsGlobalMuted==="function"&&window.__alloIsGlobalMuted())||window._alloGlobalMute===true||window._alloGlobalMuted===true||window.__alloFlowMuted===true||window.__alloSoundMuted===true||(typeof window.__alloIsTtsOff==="function"&&window.__alloIsTtsOff())||(typeof window.__alloIsTtsDisabled==="function"&&window.__alloIsTtsDisabled())){try{if(_u&&typeof _u.onend==="function")_u.onend();}catch(_){}return;}try{var _rc=window.localStorage&&window.localStorage.getItem("alloflow_ai_config");if(_rc){var _pc=JSON.parse(_rc,function(k,v){return(k==="__proto__"||k==="constructor"||k==="prototype")?undefined:v;});if(_pc&&_pc.ttsProvider==="off"){try{if(_u&&typeof _u.onend==="function")_u.onend();}catch(_){}return;}}}catch(_){}if(_u){if(!_u.lang||!/^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/i.test(String(_u.lang))){var _dl=(typeof document!=="undefined"&&document.documentElement&&document.documentElement.lang)||"en";_u.lang=/^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/i.test(_dl)?_dl:"en";}if(typeof window.__alloVoiceVolume==="number"&&isFinite(window.__alloVoiceVolume))_u.volume=Math.max(0,Math.min(1,window.__alloVoiceVolume));if(typeof window.__alloPlaybackRate==="number"&&isFinite(window.__alloPlaybackRate)&&window.__alloPlaybackRate>0)_u.rate=Math.max(0.5,Math.min(2,window.__alloPlaybackRate));}}}catch(_){}window.speechSynthesis.speak(_u);})(u);
    }
  };
  var controlSize = { minHeight: 44, minWidth: 44, maxWidth: '100%', touchAction: 'manipulation', boxSizing: 'border-box' };
  var canAddConcept = typeof mapAddInput === 'string' && !!mapAddInput.trim();
  function addConcept() {
    if (canAddConcept && typeof handleAddToMapList === 'function') {
      var trimmed = mapAddInput.trim();
      handleAddToMapList(mapAddInput);
      announceOutline(tl('outline.concept_added_sr', 'Added concept {name}').replace('{name}', trimmed));
    }
  }
  function handleConceptKeyDown(event) {
    if (event.ctrlKey || event.metaKey || event.altKey || conceptCompositionRef.current === event.currentTarget || event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229 || event.nativeEvent?.keyCode === 229) return;
    if (event.key === 'Escape' && mapAddInput) {
      event.preventDefault();
      if (typeof setMapAddInput === 'function') setMapAddInput('');
      return;
    }
    if (event.key !== 'Enter') return;
    event.preventDefault();
    addConcept();
  }
  return (
                  <div className="space-y-6 h-full" data-outline-view="true" data-help-key="outline_workspace">
                      {outlineSrMsg ? <div role="status" aria-live="polite" aria-atomic="true" className="sr-only">{outlineSrMsg}</div> : null}
                      <div className="no-print print:hidden bg-orange-50 p-4 rounded-lg border border-orange-100 mb-6 flex flex-col sm:flex-row flex-wrap justify-between items-start gap-4">
                        {/* The UDL rationale is the teacher's; a student's first read is the organizer. */}
                        {isTeacherMode && <div data-organizer-udl-goal className="text-sm text-orange-800">
                            <strong>{tl('outline.udl_goal_label', 'UDL Goal:')}</strong> {tl('outline.udl_goal_desc', 'Providing options for perception. This graphic organizer helps students who process information visually or struggle with large blocks of text.')}
                            <div className="mt-2 flex flex-wrap gap-2">
                                <span className="inline-block bg-white/50 border border-orange-200 px-2 py-0.5 rounded text-xs font-bold">{tl('outline.level_label', 'Level:')} {gradeLevel}</span>
                                {leveledTextLanguage && leveledTextLanguage !== 'English' && <span className="inline-block bg-blue-100 text-blue-800 border border-blue-200 px-2 py-0.5 rounded text-xs font-bold">{leveledTextLanguage}</span>}
                                {standardsInput && <span className="inline-flex bg-green-100 text-green-800 border border-green-200 px-2 py-0.5 rounded text-xs font-bold items-center gap-1"><CheckCircle size={10} aria-hidden="true"/> {standardsInput}</span>}
                            </div>
                        </div>}
                        <div
                            role="group"
                            aria-label={tl('outline.toolbar_aria', 'Graphic organizer controls')}
                            className="no-print print:hidden flex flex-wrap gap-2"
                            onKeyDown={(e) => {
                                if (e.defaultPrevented || e.isComposing || (e.nativeEvent && e.nativeEvent.isComposing) || e.altKey || e.ctrlKey || e.metaKey) return;
                                if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft' && e.key !== 'Home' && e.key !== 'End') return;
                                var btns = Array.from(e.currentTarget.querySelectorAll('button:not([disabled]):not([hidden])')).filter(function (b) { return !b.classList.contains('hidden'); });
                                var cur = btns.indexOf(e.target);
                                if (cur < 0 || btns.length < 2) return;
                                var rtl = false;
                                try { rtl = getComputedStyle(e.currentTarget).direction === 'rtl'; } catch (_) { rtl = false; }
                                var nextIdx = e.key === 'Home' ? 0 : e.key === 'End' ? btns.length - 1
                                    : (cur + (e.key === 'ArrowRight' ? 1 : -1) * (rtl ? -1 : 1) + btns.length) % btns.length;
                                e.preventDefault();
                                btns[nextIdx]?.focus();
                            }}
                        >
                            {isTeacherMode && (
(generatedContent?.data?.structureType !== 'Venn Diagram' || isInteractiveVenn || isVennPlaying) && <button
                                    type="button" style={controlSize} data-outline-layout-toggle data-help-key="outline_layout_toggle"
                                    aria-pressed={!!(isInteractiveMap || isInteractiveVenn || isVennPlaying)}
                                    onClick={() => {
                                        if (generatedContent?.data?.structureType === 'Venn Diagram') {
                                            // Venn diagrams launch interactive mode from their own in-diagram control; this toolbar toggle returns to static view.
                                            if (isInteractiveVenn || isVennPlaying) {
                                                if (typeof setIsInteractiveVenn === 'function') setIsInteractiveVenn(false);
                                                if (typeof setIsVennPlaying === 'function') setIsVennPlaying(false);
                                                if (typeof broadcastInteractiveOrganizer === 'function') broadcastInteractiveOrganizer(null);
                                            }
                                        } else if (typeof setIsInteractiveMap === 'function') {
                                            setIsInteractiveMap(!isInteractiveMap);
                                        }
                                    }}
                                    className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold transition-all motion-reduce:transition-none shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-600 ${isInteractiveMap || isInteractiveVenn || isVennPlaying ? 'bg-orange-700 text-white hover:bg-orange-700' : 'bg-white text-orange-800 border border-orange-200 hover:bg-orange-50'}`}
                                    title={isInteractiveMap || isInteractiveVenn || isVennPlaying ? tl('outline.view_diagram', 'View diagram') : tl('outline.edit_layout_hint', 'Arrange the concepts and connections in this organizer.')}
                                >
                                    {(isInteractiveMap || isInteractiveVenn || isVennPlaying) ? <Layout size={14} aria-hidden="true"/> : <Share2 size={14} aria-hidden="true"/>}
                                    {(isInteractiveMap || isInteractiveVenn || isVennPlaying) ? tl('outline.view_diagram', 'View diagram') : tl('outline.edit_diagram_layout', 'Edit diagram layout')}
                                </button>
                            )}
                            {!isInteractiveMap && !isInteractiveVenn && !isVennPlaying
                                && Array.isArray(generatedContent?.data?.branches) && generatedContent.data.branches.length > 0 && (
                                <button
                                    type="button" style={controlSize} data-outline-listen data-help-key="outline_listen"
                                    aria-pressed={outlineListenActive}
                                    onClick={handleListenOutline}
                                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all motion-reduce:transition-none shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 ${outlineListenActive ? 'bg-rose-100 text-rose-900 border border-rose-300 hover:bg-rose-200' : 'bg-white text-indigo-800 border border-indigo-200 hover:bg-indigo-50'}`}
                                    title={outlineListenActive ? tl('common.stop', 'Stop') : tl('outline.listen_hint', 'Hear this graphic organizer read aloud')}
                                >
                                    <span aria-hidden="true">{outlineListenActive ? '⏹️' : '🔊'}</span>
                                    {outlineListenActive ? tl('common.stop', 'Stop') : tl('common.listen', 'Listen')}
                                </button>
                            )}
                            {KR && outlineAudio && !isInteractiveMap && !isInteractiveVenn && !isVennPlaying
                                && Array.isArray(generatedContent?.data?.branches) && generatedContent.data.branches.length > 0 && (
                                <KR.KaraokeAudioControls audio={outlineAudio} isTeacherMode={!!isTeacherMode} t={t} hidePlayButton />
                            )}
                            {!isInteractiveMap && !isInteractiveVenn && !isVennPlaying
                                && Array.isArray(generatedContent?.data?.branches) && generatedContent.data.branches.length > 0 && (
                                <button
                                    type="button" style={controlSize} data-outline-download-study="true" data-help-key="outline_download_study"
                                    disabled={typeof document === 'undefined' || typeof document.createElement !== 'function' || typeof Blob !== 'function' || typeof URL === 'undefined' || typeof URL.createObjectURL !== 'function'}
                                    onClick={() => {
                                        try {
                                            var activeTheme = (typeof document !== 'undefined' && document.documentElement && ((typeof window !== 'undefined' && window.__alloActiveReadingTheme && window.__alloActiveReadingTheme()) || document.documentElement.getAttribute('data-reading-theme'))) || (typeof document !== 'undefined' && document.body && document.body.classList.contains('theme-contrast') ? 'highContrast' : (typeof document !== 'undefined' && document.body && document.body.classList.contains('theme-dark') ? 'dark' : 'default'));
                                            var html = outlineBuildStudyHtml({
                                                title: generatedContent?.data?.main || generatedContent?.title || 'Concept Outline',
                                                studentName: props.studentName || '',
                                                data: generatedContent?.data,
                                                readingTheme: activeTheme
                                            });
                                            var slug = String(generatedContent?.data?.main || generatedContent?.title || 'outline').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 36) || 'outline';
                                            var blob = new Blob([html], { type: 'text/html;charset=utf-8' });
                                            var url = URL.createObjectURL(blob);
                                            var a = document.createElement('a');
                                            a.href = url;
                                            a.download = 'outline-study-' + slug + '.html';
                                            document.body.appendChild(a);
                                            try { a.click(); } finally { a.remove(); setTimeout(function () { try { URL.revokeObjectURL(url); } catch (_) {} }, 1500); }
                                            announceOutline(tl('outline.study_downloaded_sr', 'Concept outline study sheet HTML downloaded.'));
                                            if (typeof addToast === 'function') addToast(tl('outline.study_downloaded', 'Outline study sheet HTML downloaded.'), 'success');
                                        } catch (_) {}
                                    }}
                                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all motion-reduce:transition-none shadow-sm bg-white text-orange-900 border border-orange-300 hover:bg-orange-50 disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-600"
                                    title={tl('outline.download_study_tip', 'Download an offline-safe HTML study sheet of this graphic organizer')}
                                >
                                    <span aria-hidden="true">📄</span> {tl('outline.download_study', 'Study Sheet HTML')}
                                </button>
                            )}
                            {!isInteractiveMap && !isInteractiveVenn && !isVennPlaying && Boolean(outlinePlainText) && (
                                <button
                                    type="button" style={controlSize} data-outline-copy="true" data-help-key="outline_copy"
                                    onClick={handleCopyOutline}
                                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all motion-reduce:transition-none shadow-sm bg-white text-orange-900 border border-orange-300 hover:bg-orange-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-600"
                                    title={tl('outline.copy_outline_tip', 'Copy a clean Markdown/plain-text hierarchy of this outline')}
                                >
                                    <span aria-hidden="true">{outlineCopied ? '✓' : '📋'}</span> {outlineCopied ? tl('common.copied_short', 'Copied') : tl('outline.copy_outline', 'Copy outline')}
                                </button>
                            )}
                            {!isInteractiveMap && !isInteractiveVenn && !isVennPlaying
                                && generatedContent?.data?.structureType !== '3D Concept Space'
                                && generatedContent?.data?.structureType !== 'Memory Palace'
                                && Array.isArray(generatedContent?.data?.branches) && generatedContent.data.branches.length > 0 && (
                                <button
                                    type="button" style={controlSize} data-help-key="outline_view_3d"
                                    onClick={() => {
                                        var vr = typeof window !== 'undefined' && window.AlloModules && window.AlloModules.ViewRenderers;
                                        if (vr && typeof vr.openConceptMap3D === 'function') {
                                            vr.openConceptMap3D({
                                                generated: generatedContent?.data,
                                                arrangement: (!isTeacherMode && props.organizerLearnerWork && props.organizerLearnerWork.conceptSpace !== undefined) ? props.organizerLearnerWork.conceptSpace : generatedContent?.data?.conceptSpace,
                                                onArrangementChange: typeof handleConceptSpacePersist === 'function' ? (function (arr) { handleConceptSpacePersist(arr, 'conceptSpace', generatedContent?.id); }) : undefined,
                                                canReset: !!isTeacherMode,
                                                title: generatedContent?.data?.main || generatedContent?.title || '',
                                                t: t,
                                                addToast: addToast
                                            });
                                        } else if (typeof addToast === 'function') {
                                            addToast(t('concept_map.view_3d_failed') || 'The 3D view could not load here. The outline still works.', 'error');
                                        }
                                    }}
                                    className="flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold transition-all motion-reduce:transition-none shadow-sm bg-white text-indigo-700 border border-indigo-200 hover:bg-indigo-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                                    title={t('concept_map.toolbar.view_3d_tooltip') || 'See this organizer as an orbitable 3D view (depth = strand)'}
                                >
                                    <span aria-hidden="true">🧊</span> {t('concept_map.toolbar.view_3d') || 'View in 3D'}
                                </button>
                            )}
                            {!isInteractiveMap && !isInteractiveVenn && !isVennPlaying
                                && generatedContent?.data?.structureType !== '3D Concept Space'
                                && generatedContent?.data?.structureType !== 'Memory Palace'
                                && Array.isArray(generatedContent?.data?.branches) && generatedContent.data.branches.length > 0 && (
                                <button
                                    type="button" style={controlSize} data-outline-freeforms-copy data-help-key="outline_freeforms_copy"
                                    onClick={() => {
                                        // gradual release: AI-authored organizer → student remixes it as their own
                                        // Free Forms composition. The host (AlloFlowANTI) listens for this event,
                                        // stashes the payload in labToolData._ffImport, and opens the tool.
                                        try {
                                            if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('allo-open-freeforms', { detail: { generated: generatedContent?.data } }));
                                        } catch (e) {
                                            if (typeof addToast === 'function') addToast(t('concept_map.toolbar.remix_failed') || 'Free Forms could not open here.', 'error');
                                        }
                                    }}
                                    className="flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold transition-all motion-reduce:transition-none shadow-sm bg-white text-violet-700 border border-violet-200 hover:bg-violet-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600"
                                    title={tl('concept_map.toolbar.remix_copy_hint', 'Open a separate Free Forms copy to change the words and arrangement.')}
                                >
                                    <span aria-hidden="true">🏛️</span> {tl('concept_map.toolbar.remix_copy', 'Make a Free Forms copy')}
                                </button>
                            )}
                            {isTeacherMode && !isInteractiveMap && !isInteractiveVenn && !isVennPlaying && (
                                <button
                                    type="button" style={controlSize} data-outline-edit-text data-help-key="outline_edit_text"
                                    aria-pressed={!!isEditingOutline}
                                    title={isEditingOutline ? tl('outline.done_editing_text', 'Done editing text') : tl('outline.edit_text_hint', 'Change the wording in this organizer.')}
                                    onClick={() => { if (typeof handleToggleIsEditingOutline === 'function') handleToggleIsEditingOutline(); }}
                                    className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold transition-all motion-reduce:transition-none shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-600 ${isEditingOutline ? 'bg-orange-700 text-white hover:bg-orange-700' : 'bg-white text-orange-800 border border-orange-200 hover:bg-orange-50'}`}
                                >
                                    {isEditingOutline ? <CheckCircle2 size={14} aria-hidden="true"/> : <Pencil size={14} aria-hidden="true"/>}
                                    {isEditingOutline ? tl('outline.done_editing_text', 'Done editing text') : tl('outline.edit_text', 'Edit Text')}
                                </button>
                            )}
                            {/* Teacher only in the markup, not just hidden by a class. */}
                            {isTeacherMode && !isInteractiveMap && !isInteractiveVenn && !isVennPlaying && (
                            <button
                                type="button" style={controlSize} data-outline-regenerate
                                hidden={outlineAiOff}
                                onClick={() => { if (!outlineAiOff && typeof handleGenerate === 'function') handleGenerate('outline'); }}
                                disabled={isProcessing || outlineAiOff} aria-busy={isProcessing}
                                title={outlineAiTitle}
                                className={`${outlineAiOff ? 'hidden' : 'flex'} items-center gap-2 bg-orange-100 text-orange-800 px-3 py-1.5 rounded-md text-xs font-bold hover:bg-orange-200 transition-colors motion-reduce:transition-none disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-600`}
                            >
                                <RefreshCw size={14} aria-hidden="true" className={isProcessing ? "animate-spin motion-reduce:animate-none" : ""} /> {t('common.regenerate') || 'Regenerate'}
                            </button>
                            )}
                        </div>
                    </div>
                    {outlineAudio && outlineAudio.isPlaying && outlineAudio.activeIdx >= 0 && outlineAudio.entries[outlineAudio.activeIdx] && (
                        <div data-karaoke-live-bar="true" data-karaoke-active="true" role="status" aria-live="polite" className="print:hidden rounded-xl border-2 border-amber-400 bg-amber-50 px-4 py-2.5 text-sm text-slate-900 flex flex-wrap items-center justify-between gap-2 shadow-sm">
                            <span className="font-semibold flex-1 min-w-0">🔊 {outlineAudio.entries[outlineAudio.activeIdx].text}</span>
                            {Array.isArray(generatedContent?.data?.branches) && generatedContent.data.branches.length > 1 && (
                                <div
                                    role="group"
                                    aria-label={tl('outline.toolbar_aria', 'Graphic organizer controls')}
                                    className="flex flex-wrap gap-1"
                                    onKeyDown={(e) => {
                                        if (e.defaultPrevented || e.isComposing || (e.nativeEvent && e.nativeEvent.isComposing) || e.altKey || e.ctrlKey || e.metaKey) return;
                                        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft' && e.key !== 'Home' && e.key !== 'End') return;
                                        var btns = Array.from(e.currentTarget.querySelectorAll('button:not([disabled])'));
                                        var cur = btns.indexOf(e.target);
                                        if (cur < 0 || btns.length < 2) return;
                                        var rtl = false;
                                        try { rtl = getComputedStyle(e.currentTarget).direction === 'rtl'; } catch (_) { rtl = false; }
                                        var nextIdx = e.key === 'Home' ? 0 : e.key === 'End' ? btns.length - 1
                                            : (cur + (e.key === 'ArrowRight' ? 1 : -1) * (rtl ? -1 : 1) + btns.length) % btns.length;
                                        e.preventDefault();
                                        btns[nextIdx]?.focus();
                                    }}
                                >
                                    {generatedContent.data.branches.map(function (b, bi) {
                                        var bIdx = outlineAudioData.firstIndexByGroup['branch:' + bi];
                                        if (bIdx === undefined) return null;
                                        var bActive = typeof outlineAudio.activeGroupKey === 'string' && outlineAudio.activeGroupKey.startsWith('branch:' + bi);
                                        return <button key={bi} type="button" onClick={function () { outlineAudio.playFrom(bIdx); }} className={`min-h-11 px-2.5 py-1 rounded-full text-xs font-bold border ${bActive ? 'bg-amber-300 border-amber-600 text-slate-950' : 'bg-white border-amber-300 text-slate-700 hover:bg-amber-100'}`}>{b?.title || ('Section ' + (bi + 1))}</button>;
                                    })}
                                </div>
                            )}
                        </div>
                    )}
                    {isTeacherMode && !isEditingOutline && !isInteractiveMap && !isInteractiveVenn && !isVennPlaying && !isChallengeActive && props.adjustmentPanel}
                    {isTeacherMode && isEditingOutline && !isInteractiveMap && !isInteractiveVenn && !isVennPlaying && (
                        <p role="status" data-outline-edit-banner="true" className="rounded-xl border border-orange-300 bg-orange-50 px-4 py-2.5 text-xs font-semibold text-orange-950">
                            {tl('outline.editing_text_banner', 'Editing organizer wording — change titles or bullet items below, then choose Done editing text.')}
                        </p>
                    )}
                    {isInteractiveMap ? (
                        (!isConceptMapReady && !isChallengeActive) ? (
                            <div className="max-w-3xl mx-auto bg-white p-4 sm:p-10 rounded-2xl border-2 border-indigo-100 shadow-lg text-center flex flex-col items-center justify-center min-h-[400px]">
                                <div className="bg-indigo-50 p-4 rounded-full mb-4">
                                    <Layout size={48} className="text-indigo-600" aria-hidden="true" />
                                </div>
                                <h2 className="text-3xl font-black text-indigo-900 mb-6">{bt(generatedContent?.data?.main || '')}</h2>
                                <div className="flex flex-wrap justify-center gap-3 mb-8 w-full">
                                    {Array.isArray(generatedContent?.data?.branches) && generatedContent.data.branches.map((branch, idx) => (
                                        <div key={idx} className="bg-white border-2 border-indigo-100 px-4 py-2 rounded-xl shadow-sm font-bold text-indigo-700 animate-in motion-reduce:animate-none zoom-in duration-300 flex items-center gap-2 group" style={{ animationDelay: `${idx * 50}ms` }}>
                                            {bt(branch?.title || '')}
                                            <button
                                                type="button" style={controlSize} data-outline-remove-concept
                                                aria-label={tl('outline.remove_concept_named', 'Remove concept {name}').replace('{name}', String(branch?.title || ''))}
                                                onClick={(e) => {
                                                    if (typeof handleRemoveFromMapList === 'function') {
                                                        var container = e.currentTarget.closest('[data-outline-view="true"]');
                                                        handleRemoveFromMapList(idx);
                                                        announceOutline(tl('outline.concept_removed_sr', 'Removed concept {name}').replace('{name}', String(branch?.title || '')));
                                                        if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
                                                            window.requestAnimationFrame(function () {
                                                                if (!container || !container.isConnected) return;
                                                                var btns = container.querySelectorAll('[data-outline-remove-concept]');
                                                                var target = btns[Math.min(idx, btns.length - 1)] || container.querySelector('[data-outline-add-concept-input]');
                                                                target?.focus();
                                                            });
                                                        }
                                                    }
                                                }}
                                                className="inline-flex items-center justify-center shrink-0 text-indigo-700 hover:text-red-700 hover:bg-red-50 rounded-full p-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                                                title={t('common.remove_concept')}
                                            >
                                                <X size={12} aria-hidden="true" />
                                            </button>
                                        </div>
                                    ))}
                                    <div className="flex flex-wrap items-center justify-center gap-2 animate-in motion-reduce:animate-none zoom-in duration-300 delay-100">
                                        <input aria-label={tl('concept_map.setup.add_concept_btn', 'Add Concept')}
                                            type="text" style={controlSize} data-outline-add-concept-input
                                            value={mapAddInput ?? ''}
                                            onChange={(e) => { if (typeof setMapAddInput === 'function') setMapAddInput(e.target.value); }}
                                            onCompositionStart={(e) => { conceptCompositionRef.current = e.currentTarget; }}
                                            onCompositionEnd={(e) => { if (conceptCompositionRef.current === e.currentTarget) conceptCompositionRef.current = null; }}
                                            onBlur={(e) => { if (conceptCompositionRef.current === e.currentTarget) conceptCompositionRef.current = null; }}
                                            onKeyDown={handleConceptKeyDown}
                                            placeholder={t('concept_map.setup.add_concept_placeholder')}
                                            className="px-3 py-2 rounded-xl border-2 border-indigo-600 text-sm focus:border-indigo-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-indigo-600 w-32 bg-slate-50 focus:bg-white transition-colors motion-reduce:transition-none"
                                        />
                                        <button
                                            type="button" style={controlSize} data-outline-add-concept disabled={!canAddConcept}
                                            onClick={addConcept}
                                            className="bg-indigo-100 text-indigo-800 px-3 py-2 rounded-xl text-xs font-bold hover:bg-indigo-200 transition-colors motion-reduce:transition-none flex items-center gap-1 disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                                        >
                                            <Plus size={14} aria-hidden="true" /> {t('concept_map.setup.add_concept_btn') || 'Add Concept'}
                                        </button>
                                    </div>
                                </div>
                                <p className="text-slate-600 max-w-md mx-auto mb-6">{tl('outline.curate_concepts_hint', 'Review and curate the concepts before generating the interactive diagram.')}</p>
                                <button
                                    type="button" style={controlSize}
                                    onClick={handleInitializeMap}
                                    disabled={isProcessing} aria-busy={isProcessing}
                                    className="w-full p-4 text-xl font-bold bg-indigo-600 text-white rounded-xl shadow-lg hover:bg-indigo-700 transition-all motion-reduce:transition-none motion-reduce:transform-none flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2"
                                >
                                    {isProcessing ? <RefreshCw size={24} className="animate-spin motion-reduce:animate-none" aria-hidden="true"/> : <Sparkles size={24} className="text-yellow-300 fill-current" aria-hidden="true"/>}
                                    {isProcessing ? (t('concept_map.setup.organizing') || 'Organizing...') : (t('concept_map.setup.create_diagram') || 'Create Interactive Diagram')}
                                </button>
                            </div>
                        ) : (
                            typeof renderInteractiveMap === 'function' ? renderInteractiveMap() : null
                        )
                    ) : (
                        typeof renderOutlineContent === 'function' ? renderOutlineContent({
                            outlineAudio: useOutlineKaraoke ? outlineAudio : null,
                            outlineAudioData: useOutlineKaraoke ? outlineAudioData : null,
                        }) : null
                    )}
                  </div>
  );
}
OutlineView.helpers = {
  outlineAuditStructure: outlineAuditStructure,
  outlineBuildStudyHtml: outlineBuildStudyHtml,
  outlineBuildPlainText: outlineBuildPlainText
};
