var _alloW2PropT = null;
function _alloW2T(key, fallback, params) {
  var fn = (typeof _alloW2PropT === 'function' ? _alloW2PropT : null) || (typeof window !== 'undefined' && typeof window.__alloT === 'function' ? window.__alloT : null);
  var val = null;
  if (fn) {
    try { val = params !== undefined ? fn(key, params) : fn(key); } catch (_) { val = null; }
  }
  var out = (typeof val === 'string' && val.trim() && val !== key) ? val : fallback;
  if (params && typeof params === 'object' && typeof out === 'string') {
    Object.keys(params).forEach(function (name) { out = out.split('{' + name + '}').join(String(params[name])); });
  }
  return out;
}
function _ensureViewRenderersA11yCss() {
  if (typeof document === 'undefined' || !document.head || typeof document.getElementById !== 'function' || typeof document.createElement !== 'function') return;
  if (document.getElementById('allo-view-renderers-a11y-css')) return;
  var style = document.createElement('style');
  style.id = 'allo-view-renderers-a11y-css';
  style.textContent = '[data-view-renderer="true"] :where(button,a,summary,[role="button"],input,select,textarea,label),#vo-cg3d-overlay :where(button,a,input,select,textarea){touch-action:manipulation}'
    + '[data-view-renderer="true"] :where(button,a,summary,[role="button"],input,select,textarea,[tabindex]):focus-visible,#vo-cg3d-overlay :where(button,a,input,select,textarea,[tabindex]):focus-visible{outline:2px solid #4f46e5;outline-offset:2px}'
    + '[data-vr-start-4]{inset-inline-start:1rem}[data-vr-end-3]{inset-inline-end:0.75rem}[data-vr-end-4]{inset-inline-end:1rem}'
    + '[data-vr-border-s="3"]{border-inline-start-width:3px}[data-vr-border-s="8"]{border-inline-start-width:8px}[data-vr-border-e="2"]{border-inline-end-width:2px}[data-vr-border-e="4"]{border-inline-end-width:4px}'
    + '[data-vr-border-s-color="indigo-500"]{border-inline-start-color:#6366f1}'
    + '[data-vr-rounded-s="xl"]{border-start-start-radius:.75rem;border-end-start-radius:.75rem;border-start-end-radius:0;border-end-end-radius:0}[data-vr-rounded-e="3xl"]{border-start-end-radius:1.5rem;border-end-end-radius:1.5rem;border-start-start-radius:0;border-end-start-radius:0}'
    + '@media screen{'
    + ':is(.theme-dark,html.dark,[data-reading-theme="dark"]) :is([data-view-renderer="true"],#vo-cg3d-overlay) :focus-visible{outline:2px solid #fbbf24!important;outline-offset:2px!important}'
    + ':is(.theme-dark,html.dark,[data-reading-theme="dark"]) :is([data-view-renderer="true"],#vo-cg3d-overlay) button:is(:disabled,[aria-disabled="true"]){background-color:#0f172a!important;background-image:none!important;color:#94a3b8!important;border:1px dashed #64748b!important;opacity:1!important}'
    + ':is(.theme-dark,html.dark,[data-reading-theme="dark"]) :is([data-view-renderer="true"],#vo-cg3d-overlay) button:is(:disabled,[aria-disabled="true"]) *{color:#94a3b8!important}'
    + ':is(.theme-contrast,[data-reading-theme="highContrast"]) :is([data-view-renderer="true"],#vo-cg3d-overlay) :focus-visible{outline:3px solid #ffff00!important;outline-offset:2px!important}'
    + ':is(.theme-contrast,[data-reading-theme="highContrast"]) :is([data-view-renderer="true"],#vo-cg3d-overlay) button:hover:not(:disabled):not([aria-disabled="true"]){background-color:#ffff00!important;background-image:none!important;color:#000000!important;border-color:#ffff00!important}'
    + ':is(.theme-contrast,[data-reading-theme="highContrast"]) :is([data-view-renderer="true"],#vo-cg3d-overlay) button:hover:not(:disabled):not([aria-disabled="true"]) *{color:#000000!important}'
    + ':is(.theme-contrast,[data-reading-theme="highContrast"]) :is([data-view-renderer="true"],#vo-cg3d-overlay) button[aria-pressed="true"]:hover:not(:disabled):not([aria-disabled="true"]){background-color:#000000!important;color:#ffff00!important;border-color:#ffff00!important;outline:2px solid #ffffff!important;outline-offset:1px!important}'
    + ':is(.theme-contrast,[data-reading-theme="highContrast"]) :is([data-view-renderer="true"],#vo-cg3d-overlay) button[aria-pressed="true"]:hover:not(:disabled):not([aria-disabled="true"]) *{color:#ffff00!important}'
    + ':is(.theme-contrast,[data-reading-theme="highContrast"]) :is([data-view-renderer="true"],#vo-cg3d-overlay) button:is(:disabled,[aria-disabled="true"]){background-color:#000000!important;background-image:none!important;color:#cbd5e1!important;border:2px dashed #94a3b8!important;opacity:1!important}'
    + ':is(.theme-contrast,[data-reading-theme="highContrast"]) :is([data-view-renderer="true"],#vo-cg3d-overlay) button:is(:disabled,[aria-disabled="true"]) *{color:#cbd5e1!important}'
    + '}'
    + '@media (forced-colors:active){[data-view-renderer="true"] :focus-visible,#vo-cg3d-overlay :focus-visible{outline:2px solid Highlight!important;outline-offset:2px!important}#vo-cg3d-overlay{border:1px solid CanvasText!important}}'
    + '@media (prefers-reduced-motion:reduce){[data-view-renderer="true"],[data-view-renderer="true"] *,#vo-cg3d-overlay,#vo-cg3d-overlay *{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important;scroll-behavior:auto!important}}';
  document.head.appendChild(style);
}
try { _ensureViewRenderersA11yCss(); } catch (_) {}
// view_renderers_source.jsx — Phase G.2 of CDN modularization.
// renderFormattedText + renderOutlineContent + renderInteractiveMap
// extracted from AlloFlowANTI.txt 2026-04-25.
//
// JSX returned by these renderers is compiled to React.createElement
// by _build_view_renderers_module.js (esbuild --jsx=transform).
// Icons (lucide) are aliased at module level via _lazyIcon, components
// and helpers come through the per-renderer deps interface.

// Safety gate for student-typed prompts in 3D Concept Space & Memory Palace
// (sculpture recipes, Imagen illustrations, and sculpture refinement).
// Blocks critical self-harm/violence disclosures before calling Gemini/Imagen.
function _vrCheckStudentPromptSafety(text, surface, addToast, onSafetyFlag) {
  const msg = String(text || '').trim();
  if (!msg || typeof window === 'undefined') return false;
  const onFlag = typeof onSafetyFlag === 'function' ? onSafetyFlag : null;
  let blocked = false;
  if (window.SelHub && typeof window.SelHub.safeRehearseCheck === 'function') {
    try {
      const r = window.SelHub.safeRehearseCheck(msg, { toolId: 'view_renderers_' + surface, onSafetyFlag: onFlag });
      if (r && r.action === 'block') blocked = true;
    } catch (_) {}
  } else {
    const checker = (window.__alloShared && window.__alloShared.SafetyContentChecker) || window.SafetyContentChecker || null;
    let flags = null;
    try { flags = (checker && typeof checker.check === 'function') ? checker.check(msg) : null; } catch (_) { flags = null; }
    const crit = Array.isArray(flags) && flags.find(f => f && f.severity === 'critical');
    if (crit) {
      blocked = true;
      if (onFlag) { try { onFlag(Object.assign({}, crit, { source: 'view_renderers_' + surface, context: msg.slice(0, 100), aiGenerated: false })); } catch (_) {} }
    }
  }
  if (blocked) {
    if (typeof addToast === 'function') addToast('We paused generating that cue for a moment. Your wellbeing matters more than any project — please talk to a trusted adult, call or text 988 (Suicide & Crisis Lifeline), or text HOME to 741741 (Crisis Text Line).', 'warn');
    if (window.SelHub && typeof window.SelHub.showCrisisModal === 'function') {
      try { window.SelHub.showCrisisModal({ toolName: 'Memory Palace / Concept Space', contentSnippet: msg.slice(0, 200) }); } catch (_) {}
    }
  }
  return blocked;
}

// Runtime AI availability for the affordances below (Concept Map 3D layout,
// strand hints, Memory Palace sculptures, node mnemonics). A QR student and,
// since 2026-09-14, an in-app student with AI hidden get window.callGemini
// replaced by a BLOCKED function that only throws, so `typeof === 'function'`
// alone kept offering buttons that could only fail. Prefer the host's
// window.__alloAiUsable (capability + policy); the marker check is the fallback.
function _vrCopy(t, key, fallback) {
  try {
    const fn = typeof t === 'function' ? t : (typeof window !== 'undefined' && typeof window.__alloT === 'function' ? window.__alloT : null);
    const v = fn ? fn(key) : '';
    return v && v !== key ? v : fallback;
  } catch (_) { return fallback; }
}
const _vrSafeJsonReviver = (k, v) => (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v;
const _vrIsGlobalMuted = () => typeof window !== 'undefined' && (
  typeof window.__alloIsGlobalMuted === 'function'
    ? !!window.__alloIsGlobalMuted()
    : (!!window.__alloGlobalMute || !!window._alloGlobalMute)
);
const _vrCheckCrisisText = (rawText) => {
  const s = String(rawText == null ? '' : rawText).normalize('NFKC').replace(/[\u200B-\u200F\u202A-\u202E\u2060\uFEFF]/g, '').trim();
  if (!s) return false;
  try {
    if (typeof window !== 'undefined') {
      const rehearse = (window.SelHub && typeof window.SelHub.safeRehearseCheck === 'function' && window.SelHub.safeRehearseCheck)
        || (typeof window.safeRehearseCheck === 'function' && window.safeRehearseCheck)
        || null;
      if (rehearse) {
        const rr = rehearse(s);
        if (rr && (rr.blocked || rr.crisis || rr.isCrisis || rr.safe === false)) return true;
      }
      if (window.SelHub && typeof window.SelHub.scanForCrisis === 'function') {
        const sr = window.SelHub.scanForCrisis(s);
        if (sr && (sr.flagged || sr.crisis || sr.isCrisis || sr.severity === 'critical')) return true;
      }
      const checker = (window.__alloShared && window.__alloShared.SafetyContentChecker)
        || window.SafetyContentChecker
        || (window.AlloModules && (window.AlloModules.SafetyChecker || window.AlloModules.SafetyContentChecker))
        || null;
      if (checker && typeof checker.check === 'function') {
        const res = checker.check(s);
        if (Array.isArray(res)) {
          if (res.some(f => f && (f.severity === 'critical' || f.category === 'self_harm' || f.category === 'abuse_disclosure' || f.category === 'harm_to_others'))) return true;
        } else if (res && (res.blocked || res.crisis || res.isCrisis || res.safe === false || res.level === 'critical' || res.severity === 'critical')) {
          return true;
        }
      }
    }
  } catch (_) {}
  return /\b(kill\s+my\s*self|suicid\w*|end\s+my\s+life|want\s+to\s+die|wanna\s+die|better\s+off\s+dead|hurt\s+my\s*self|self[\s-]*harm|cut(?:ting)?\s+my\s*self|overdos\w*\s+on|hang\s+my\s*self)\b/i.test(s)
    || /\b((?:my\s+(?:dad|mom|father|mother|stepdad|stepmom|uncle|aunt|brother|sister|parent|coach|teacher|babysitter|neighbor)\s+(?:hits?|beats?|hurts?|abuses?|touches?|molests?)\s+me)|(?:being\s+(?:abused|beaten|molested|hurt)\s+at\s+home)|(?:hits?\s+me\s+(?:at\s+home|every\s+day|all\s+the\s+time))|(?:touched\s+me\s+(?:inappropriately|badly|where))|(?:afraid\s+to\s+go\s+home)|(?:sexually\s+abused?))\b/i.test(s)
    || /\b(shoot\s+up\s+(?:the\s+)?school|bring\s+a\s+gun\s+to\s+school|kill\s+(?:my\s+)?(?:classmates|teacher|everyone|them)|bomb\s+(?:the\s+)?school|hurt\s+(?:my\s+)?(?:classmates|teacher|everyone)|stab\s+(?:someone|my\s+classmate|him|her|them))\b/i.test(s);
};
const _vrTtsOff = () => {
  try {
    if (typeof window === 'undefined') return true;
    if (typeof window.__alloIsTtsOff === 'function' && window.__alloIsTtsOff()) return true;
    if (JSON.parse(window.localStorage.getItem('alloflow_ai_config') || '{}', _vrSafeJsonReviver).ttsProvider === 'off') return true;
  } catch (_) {}
  return false;
};
const _vrSpeakBranch = (spoken) => {
  if (!spoken || _vrIsGlobalMuted() || _vrTtsOff() || typeof window === 'undefined') return;
  try {
    if (window.AlloSpeechPlayer && typeof window.AlloSpeechPlayer.speak === 'function') {
      window.AlloSpeechPlayer.speak(spoken);
    } else if (typeof window.callTTS === 'function') {
      Promise.resolve(window.callTTS(spoken)).then((url) => {
        if (!url) return;
        const revoke = () => { if (!window.__alloTtsCacheOwnsUrl?.(url)) { try { URL.revokeObjectURL(url); } catch (_) {} } };
        if (_vrIsGlobalMuted() || _vrTtsOff()) { revoke(); return; }
        const audio = new Audio(url);
        if (typeof window.__alloVoiceVolume === 'number' && isFinite(window.__alloVoiceVolume)) audio.volume = Math.max(0, Math.min(1, window.__alloVoiceVolume));
        if (typeof window.__alloPlaybackRate === 'number' && isFinite(window.__alloPlaybackRate)) audio.playbackRate = Math.max(0.5, Math.min(2, window.__alloPlaybackRate));
        audio.addEventListener('ended', revoke);
        audio.addEventListener('error', revoke);
        audio.play().catch(revoke);
        setTimeout(revoke, 120000);
      }).catch(() => {});
    } else if (window.speechSynthesis && typeof window.SpeechSynthesisUtterance === 'function') {
      window.speechSynthesis.cancel();
      const u = new window.SpeechSynthesisUtterance(spoken);
      u.lang = String((typeof document !== 'undefined' && document.documentElement && document.documentElement.lang) || 'en').trim() || 'en';
      if (typeof window.__alloVoiceVolume === 'number' && isFinite(window.__alloVoiceVolume)) u.volume = Math.max(0, Math.min(1, window.__alloVoiceVolume));
      if (typeof window.__alloPlaybackRate === 'number' && isFinite(window.__alloPlaybackRate)) u.rate = Math.max(0.5, Math.min(2, window.__alloPlaybackRate));
      window.speechSynthesis.speak(u);
    }
  } catch (_) {}
};
const _alloAiUsableKind = (kind, fn) => {
  if (typeof window === 'undefined') return false;
  try {
    if (window.__alloOfflineOnly === true || window.__alloStudentAiDisabled === true || window.__alloAiSecretsLocked === true || window._alloQrBlocked === true || window.hideStudentAiFeatures === true) return false;
    const qr = window.__alloQrStudentMode;
    if (qr === true || (qr && typeof qr === 'object' && !(qr.allowAi === true && qr.aiDisabled !== true && qr.aiPolicy === 'student-byok'))) return false;
    const mp = window.ALLOFLOW_MANAGED_AI_POLICY;
    if (mp && typeof mp === 'object') {
      if (mp.enabled === false || mp.disabled === true || mp.aiDisabled === true || mp.allowAi === false || mp.aiPolicy === 'off') return false;
      if (mp.version === 1) {
        if (!Array.isArray(mp.connections) || mp.connections.length === 0) return false;
        if ((kind || 'text') !== 'text') return false;
      }
    }
    const sp = window.StudentPolicy || (window.AlloModules && window.AlloModules.StudentPolicy);
    if (sp && typeof sp.isAiDisabled === 'function' && sp.isAiDisabled()) return false;
    if (sp && typeof sp.isAiAllowed === 'function' && sp.isAiAllowed(kind || 'text') === false) return false;
    if (typeof window.__alloAiUsable === 'function') return !!window.__alloAiUsable(kind, fn);
    return typeof fn === 'function' && !fn._alloQrBlocked;
  } catch (_) { return false; }
};
const _alloRuntimeAiAvailable = () => {
  try { return typeof window.callGemini === 'function' && _alloAiUsableKind('text', window.callGemini); } catch (_) { return false; }
};

const renderFormattedText = (text, enableGlossary = true, isDarkBg = false, deps) => { if (deps && typeof deps.t === 'function') _alloW2PropT = deps.t; 
  const { sanitizeTruncatedCitations, warnLog, SimpleBarChart, SimpleDonutChart, formatInlineText, normalizeResourceLinks, t } = deps;
  const _t = t || ((k) => null);
  try { if (window._DEBUG_VIEW_RENDERERS) console.log("[ViewRenderers] renderFormattedText fired"); } catch(_) {}
    if (!text) return null;
    if (typeof text !== 'string') {
        return <div className="text-red-500 text-xs">{_t('renderers.error_invalid_text_format') || 'Error: Invalid text format'}</div>;
    }
    text = text
        .replace(/&lt;br\s*\/?&gt;/gi, '\n')
        .replace(/<br\s*\/?>/gi, '\n');
    text = sanitizeTruncatedCitations(text);
    const processedText = normalizeResourceLinks(text);
    const isSingleParagraph = !processedText.includes('\n\n') && processedText.length < 500 && !processedText.includes('|');
    let normalizedText = processedText.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
    normalizedText = normalizedText.replace(/([^\n])[^\S\n]*(#{2,6}\s)/g, '$1\n\n$2');
    normalizedText = normalizedText.replace(/\n(#{2,6}\s)/g, '\n\n$1');
    normalizedText = normalizedText.replace(/([^\n])\s+(#\s+[A-Z])/g, '$1\n\n$2');
    normalizedText = normalizedText.replace(/^(#{1,6}\s[^\n]+)\n(?!\n|#{1,6}\s|$)/gm, '$1\n\n');
    normalizedText = normalizedText.replace(/\n{3,}/g, '\n\n');
    normalizedText = normalizedText.replace(/(^|\n)\s*#\s*(?=\n|$)/g, '$1');
    normalizedText = normalizedText.replace(/^Title:\s*(.+)/m, '# $1');
    // A [[CHART: {...}]] directive is parsed one line at a time below. The model sometimes wraps the JSON
    // across lines or runs it into a paragraph, which rendered the directive as prose: collapse it onto one line of its own.
    normalizedText = normalizedText.replace(/\[\[CHART:([\s\S]*?)\]\]/g, (m, body) => '\n[[CHART: ' + body.replace(/\s*\n\s*/g, ' ').trim() + ']]\n');
    const lines = normalizedText.split('\n');
    const elements = [];
    let tableBuffer = [];
    let inTable = false;
    let minHeaderLevel = 6;
    let hasHeaders = false;
    lines.forEach(line => {
        const match = line.match(/^(#+)\s/);
        if (match) {
            hasHeaders = true;
            minHeaderLevel = Math.min(minHeaderLevel, match[1].length);
        }
        const htmlMatch = line.match(/^<h([1-6])/i);
        if (htmlMatch) {
            hasHeaders = true;
            minHeaderLevel = Math.min(minHeaderLevel, parseInt(htmlMatch[1]));
        }
    });
    const headerOffset = hasHeaders ? 2 - minHeaderLevel : 0;
    const getHeaderClasses = (level) => {
        switch(level) {
            case 2: return "text-2xl font-black text-indigo-900 mt-6 mb-3 border-b border-indigo-100 pb-2";
            case 3: return "text-xl font-bold text-indigo-900 mt-5 mb-2";
            case 4: return "text-lg font-bold text-indigo-800 mt-4 mb-1";
            case 5: return "text-base font-bold text-indigo-800 mt-3 mb-1";
            default: return "text-sm font-bold text-indigo-800 mt-3 mb-1 uppercase tracking-wide";
        }
    };
    // "Table: ..." on the line just above or below a table is its caption (the Pandoc convention).
    const tableCaptionOf = (line) => {
        const m = String(line || '').trim().match(/^Table:\s+(.+)$/i);
        return m ? m[1].trim() : '';
    };
    let pendingTableCaption = '';
    const flushTable = (keyPrefix, caption) => {
        if (tableBuffer.length === 0) return null;
        const headers = [];
        const rows = [];
        tableBuffer.forEach((line) => {
            const content = line.trim();
            if (!content) return;
            const cells = content.split('|').map(c => c.trim());
            if (cells.length > 0 && cells[0] === '') cells.shift();
            if (cells.length > 0 && cells[cells.length - 1] === '') cells.pop();
            if (cells.every(c => c.match(/^[-:\s]+$/))) return;
            if (headers.length === 0) {
                headers.push(...cells);
            } else {
                rows.push(cells);
            }
        });
        // An empty top-left header cell marks the first column as row labels.
        const hasRowHeaders = headers.length > 1 && headers[0] === '' && rows.length > 0;
        return (
            <div key={`${keyPrefix}-table`} style={{ maxWidth: 'none', width: '100%' }} className="w-full max-w-none overflow-x-auto my-4 border rounded-lg border-slate-200 shadow-sm">
                <table className="w-full text-sm text-start text-slate-600">
                    {caption ? <caption className="px-4 py-2 text-start text-sm font-bold text-slate-800 bg-white">{formatInlineText(caption, enableGlossary, isDarkBg)}</caption> : null}
                    <thead className="text-xs text-slate-700 uppercase bg-slate-50">
                        <tr>
                            {headers.map((h, i) => hasRowHeaders && i === 0
                                ? <td key={i} className="px-3 py-2.5 sm:px-4 sm:py-3 border-b border-slate-200"></td>
                                : <th key={i} scope="col" className="px-3 py-2.5 sm:px-4 sm:py-3 border-b border-slate-200 font-bold">{h}</th>)}
                        </tr>
                    </thead>
                    <tbody>
                        {rows.map((row, rI) => (
                            <tr key={rI} className="bg-white border-b border-slate-100 hover:bg-slate-50 last:border-none">
                                {row.map((cell, cI) => hasRowHeaders && cI === 0
                                    ? <th key={cI} scope="row" className="px-3 py-3 sm:px-4 align-top font-bold text-slate-700">{formatInlineText(cell, enableGlossary, isDarkBg)}</th>
                                    : <td key={cI} className="px-3 py-3 sm:px-4 align-top">{formatInlineText(cell, enableGlossary, isDarkBg)}</td>)}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        );
    };
    for (let lineIdx = 0; lineIdx < lines.length; lineIdx++) {
        const line = lines[lineIdx];
        const chartMatch = line.trim().match(/^\[\[CHART:\s*({.*})\]\]$/);
        if (chartMatch) {
            try {
                const chartData = JSON.parse(chartMatch[1], _vrSafeJsonReviver);
                // A figure whose figcaption is the written description; the data table gives every value as text.
                const chartDescription = typeof chartData.description === 'string' ? chartData.description.trim() : '';
                const chartCaption = chartDescription ? <figcaption data-chart-description className="mt-3 text-sm text-slate-700 text-start leading-relaxed">{chartDescription}</figcaption> : null;
                const chartTable = rows => <details data-chart-data className="mt-2 w-full text-xs text-slate-700"><summary className="cursor-pointer font-semibold text-indigo-800">{_tcText(t, 'table_chart.show_data', 'Show the data as a table')}</summary><table className="mt-2 w-full text-start border border-slate-200"><thead className="bg-slate-50"><tr><th scope="col" className="px-2 py-1">{_tcText(t, 'table_chart.data_label', 'Label')}</th><th scope="col" className="px-2 py-1">{_tcText(t, 'table_chart.data_value', 'Value')}</th></tr></thead><tbody>{rows.map((row, i) => <tr key={i} className="border-t border-slate-100"><th scope="row" className="px-2 py-1 font-normal">{String(row.label == null ? '' : row.label)}</th><td className="px-2 py-1">{String(row.value == null ? '' : row.value)}</td></tr>)}</tbody></table></details>;
                if (chartData.type === 'bar') {
                    const barRows = Array.isArray(chartData.data) ? chartData.data.filter(row => row && typeof row === 'object') : [];
                    elements.push(
                        <figure key={`chart-${lineIdx}`} data-chart="bar" className="my-6 p-4 border border-slate-400 rounded-xl bg-white shadow-sm max-w-md mx-auto">
                            {chartData.title && <h4 className="text-center font-bold text-slate-700 mb-4 text-sm uppercase tracking-wider">{chartData.title}</h4>}
                            <SimpleBarChart data={chartData.data} color="indigo" />
                            {barRows.length > 0 && chartTable(barRows)}
                            {chartCaption}
                        </figure>
                    );
                } else if (chartData.type === 'donut') {
                    elements.push(
                        <figure key={`chart-${lineIdx}`} data-chart="donut" className="my-6 p-4 border border-slate-400 rounded-xl bg-white shadow-sm max-w-xs mx-auto flex flex-col items-center">
                            {chartData.title && <h4 className="text-center font-bold text-slate-700 mb-4 text-sm uppercase tracking-wider">{chartData.title}</h4>}
                            <SimpleDonutChart percentage={chartData.percentage} label={chartData.label} color="indigo" />
                            {chartCaption}
                        </figure>
                    );
                }
                continue;
            } catch (e) {
                warnLog("Chart parse error", e);
            }
        }
        if (line.trim().startsWith('|')) {
            inTable = true;
            tableBuffer.push(line);
            continue;
        } else if (inTable) {
            const captionAfter = pendingTableCaption ? '' : tableCaptionOf(line);
            elements.push(flushTable(lineIdx, pendingTableCaption || captionAfter));
            tableBuffer = [];
            inTable = false;
            pendingTableCaption = '';
            if (captionAfter) continue;
        }
        if (tableCaptionOf(line) && String(lines[lineIdx + 1] || '').trim().startsWith('|')) {
            pendingTableCaption = tableCaptionOf(line);
            continue;
        }
        if (line.trim() === '') {
            elements.push(<div key={lineIdx} className="h-2"></div>);
            continue;
        }
        const trimmedLine = line.trim();
        const headerMatch = trimmedLine.match(/^(#{1,6})\s+(.*)/);
        if (headerMatch) {
            const originalLevel = headerMatch[1].length;
            const content = headerMatch[2];
            const newLevel = Math.min(6, Math.max(2, originalLevel + headerOffset));
            const Tag = `h${newLevel}`;
            elements.push(
                <Tag key={lineIdx} className={getHeaderClasses(newLevel)}>
                    {formatInlineText(content, enableGlossary, isDarkBg)}
                </Tag>
            );
            continue;
        }
        const htmlHeaderMatch = line.match(/^<h([1-6]).*?>(.*?)<\/h\1>/i);
        if (htmlHeaderMatch) {
            const originalLevel = parseInt(htmlHeaderMatch[1]);
            const content = htmlHeaderMatch[2];
            const newLevel = Math.min(6, Math.max(2, originalLevel + headerOffset));
            const Tag = `h${newLevel}`;
            elements.push(
                <Tag key={lineIdx} className={getHeaderClasses(newLevel)}>
                    {formatInlineText(content, enableGlossary, isDarkBg)}
                </Tag>
            );
            continue;
        }
        if (line.trim().startsWith('- ') || line.trim().startsWith('* ') || line.trim().startsWith('• ')) {
            const content = line.trim().replace(/^[-*•]\s+/, '');
            elements.push(
                <div key={lineIdx} className="flex items-start gap-2 mb-1 ms-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-indigo-400 shrink-0 mt-2"></div>
                    <div className="text-sm">{formatInlineText(content, enableGlossary, isDarkBg)}</div>
                </div>
            );
            continue;
        }
        const numMatch = line.trim().match(/^(\d+)\.\s+(.*)/);
        if (numMatch) {
            const number = numMatch[1];
            const content = numMatch[2];
            elements.push(
                <div key={lineIdx} className="flex items-start gap-2 mb-1 ms-2">
                    <span className="text-sm font-bold text-indigo-700 min-w-[1.2em] text-end">{number}.</span>
                    <div className="text-sm">{formatInlineText(content, enableGlossary, isDarkBg)}</div>
                </div>
            );
            continue;
        }
        elements.push(
            <div key={lineIdx} className="mb-1 text-sm">
                {formatInlineText(line, enableGlossary, isDarkBg)}
            </div>
        );
    }
    if (inTable) {
        elements.push(flushTable('end', pendingTableCaption));
    }
    return elements;
};


const VISUAL_ORGANIZER_SECTION_SPECS = {
  'Venn Diagram': ['set-a', 'set-b', 'shared'],
  'T-Chart': ['left', 'right'],
  'Frayer Model': ['definition', 'characteristics', 'examples', 'non-examples'],
  'KWL Chart': ['know', 'want', 'learned'],
  'Claim-Evidence-Reasoning': ['claim', 'evidence', 'reasoning'],
  'Story Map': ['exposition', 'rising-action', 'climax', 'falling-action', 'resolution'],
  'See-Think-Wonder': ['see', 'think', 'wonder'],
};

const normalizeVisualOrganizerData = (input, typeOverride = '', opts = null) => {
  const preserveEmptyItems = !!(opts && opts.preserveEmptyItems);
  const source = input && typeof input === 'object' ? input : {};
  const structureType = typeOverride || source.structureType || 'Structured Outline';
  const rawBranches = Array.isArray(source.branches) ? source.branches : [];
  const repairs = [];
  const issues = [];
  const branches = rawBranches.map((rawBranch, index) => {
    const branch = rawBranch && typeof rawBranch === 'object' ? { ...rawBranch } : {};
    if (!branch.title) {
      branch.title = `Step ${index + 1}`;
      repairs.push(`branch-${index}-title`);
    } else {
      branch.title = String(branch.title);
    }
    if (!Array.isArray(branch.items)) {
      branch.items = branch.items == null ? [] : [String(branch.items)];
      repairs.push(`branch-${index}-items`);
    }
    // Every item must be text by the time a renderer sees it: several sites render `{item}` as a
    // list-item child and React throws on an object (2026-09-15; the Curriculum Audit hit the
    // same class). A model that returns {text: "…"} or {label: "…"} entries is flattened to the
    // text; anything with no text is dropped and counted as a repair.
    const itemText = (item) => {
      if (typeof item === 'string') return item;
      if (typeof item === 'number' || typeof item === 'boolean') return String(item);
      if (!item || typeof item !== 'object' || Array.isArray(item)) return '';
      const candidate = [item.text, item.label, item.item, item.name, item.title, item.value].find((v) => typeof v === 'string' && v.trim());
      return candidate ? candidate : '';
    };
    const mappedItems = branch.items.map(itemText);
    const textItems = preserveEmptyItems ? mappedItems : mappedItems.filter((item) => item !== '');
    if (textItems.length !== branch.items.length || branch.items.some((item) => typeof item !== 'string')) {
      repairs.push(`branch-${index}-item-text`);
    }
    branch.items = textItems;
    return branch;
  });

  const sectionRoles = VISUAL_ORGANIZER_SECTION_SPECS[structureType];
  if (sectionRoles) {
    if (branches.length !== sectionRoles.length) {
      issues.push({ code: 'branch-count', expected: sectionRoles.length, actual: branches.length });
    } else {
      branches.forEach((branch, index) => {
        if (!branch.sectionRole) {
          branch.sectionRole = sectionRoles[index];
          repairs.push(`branch-${index}-section-role`);
        }
      });
    }
  }

  if (structureType === 'Cause and Effect') {
    branches.forEach((branch, index) => {
      const semanticText = `${branch.title || ''} ${branch.title_en || ''}`.toLowerCase();
      let role = String(branch.role || branch.semanticRole || '').trim().toLowerCase();
      if (!['cause', 'effect', 'chain'].includes(role)) {
        if (semanticText.includes('cause')) role = 'cause';
        else if (semanticText.includes('effect') || semanticText.includes('consequence')) role = 'effect';
        else if (semanticText.includes('chain') || semanticText.includes('sequence')) role = 'chain';
        else role = index === 0 ? 'cause' : index === 1 ? 'effect' : 'chain';
        repairs.push(`branch-${index}-cause-effect-role`);
      }
      branch.role = role;
    });
  }

  if (structureType === 'Flow Chart' || structureType === 'Process Flow / Sequence') {
    branches.forEach((branch, sourceIndex) => {
      const hasConnections = Array.isArray(branch.connections);
      const hasLegacyTargets = Array.isArray(branch.connectsTo);
      const rawConnections = hasConnections
        ? branch.connections
        : (hasLegacyTargets ? branch.connectsTo.map(target => ({ target })) : []);
      const seen = new Set();
      const connections = rawConnections.reduce((valid, rawConnection) => {
        const connection = rawConnection && typeof rawConnection === 'object'
          ? rawConnection
          : { target: rawConnection };
        const target = Number(connection.target ?? connection.to ?? connection.index);
        if (!Number.isInteger(target) || target < 0 || target >= branches.length || target === sourceIndex || seen.has(target)) {
          repairs.push(`branch-${sourceIndex}-invalid-connection`);
          return valid;
        }
        seen.add(target);
        valid.push({ target, label: String(connection.label || connection.condition || '').trim() });
        return valid;
      }, []);
      if (!hasConnections && !hasLegacyTargets && sourceIndex < branches.length - 1) {
        connections.push({ target: sourceIndex + 1, label: '' });
        repairs.push(`branch-${sourceIndex}-linear-connection`);
      }
      branch.connections = connections;
      branch.connectsTo = connections.map(connection => connection.target);
    });
  }

  const main = source.main == null || source.main === '' ? 'Main Topic' : String(source.main);
  if (main !== source.main) repairs.push('main');
  return {
    ...source,
    main,
    branches,
    structureType,
    schemaValidation: {
      valid: issues.length === 0,
      issues,
      repaired: repairs.length > 0,
      repairs,
    },
  };
};

const _loadOrganizerHtml2Canvas = (() => {
  let pending = null;
  return () => {
    if (typeof window === 'undefined') return Promise.reject(new Error('no window'));
    if (window.html2canvas) return Promise.resolve(window.html2canvas);
    if (window._isDesktopBundledApp === true) return Promise.reject(new Error('html2canvas unavailable offline'));
    if (pending) return pending;
    pending = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://cdn.jsdelivr.net/npm/html2canvas@1.4.1/dist/html2canvas.min.js';
      script.integrity = 'sha384-ZZ1pncU3bQe8y31yfZdMFdSpttDoPmOZg2wguVK9almUodir1PghgT0eY7Mrty8H';
      script.async = true;
      script.crossOrigin = 'anonymous';
      script.referrerPolicy = 'no-referrer';
      script.onload = () => {
        if (window.html2canvas) resolve(window.html2canvas);
        else { pending = null; reject(new Error('html2canvas unavailable')); }
      };
      script.onerror = () => {
        pending = null;
        reject(new Error('html2canvas failed to load'));
      };
      document.head.appendChild(script);
    });
    return pending;
  };
})();

const _organizerSlugify = value => String(value || 'flow-chart')
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-+|-+$/g, '')
  .slice(0, 60) || 'flow-chart';

const _downloadOrganizerBlob = (blob, filename) => {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
};

const FlowTopologyBoard = ({ branches, t, isEditingOutline, handleOutlineChange, leveledTextLanguage, topicTitle, resolveOutlineText, resolveOutlineSub, isOutlineKaraokeActive, speakOutlineGroup }) => { if (typeof t === 'function') _alloW2PropT = t; 
  const _resolveFlowText = typeof resolveOutlineText === 'function' ? resolveOutlineText : (primary => primary);
  const _resolveFlowSub = typeof resolveOutlineSub === 'function' ? resolveOutlineSub : (translated => (typeof translated === 'string' && translated.trim() ? translated : ''));
  const viewportRef = React.useRef(null);
  const boardRef = React.useRef(null);
  const nodeRefs = React.useRef({});
  const [edgeGeometry, setEdgeGeometry] = React.useState([]);
  const [zoom, setZoom] = React.useState(1);
  const [collapsedNodes, setCollapsedNodes] = React.useState(() => new Set());
  const [exportState, setExportState] = React.useState('idle');
  const [toolbarMessage, setToolbarMessage] = React.useState('');
  const markerToken = React.useId().replace(/:/g, '');
  const connectionKey = React.useMemo(() => JSON.stringify(branches.map(branch => ({
    title: branch.title,
    items: branch.items,
    connections: branch.connections,
  }))), [branches]);

  const topology = React.useMemo(() => {
    const nodeCount = branches.length;
    const indegree = Array(nodeCount).fill(0);
    branches.forEach(branch => {
      (branch.connections || []).forEach(connection => {
        if (connection.target >= 0 && connection.target < nodeCount) indegree[connection.target] += 1;
      });
    });
    let startNodes = indegree.map((count, index) => count === 0 ? index : null).filter(index => index !== null);
    if (startNodes.length === 0 && nodeCount > 0) startNodes = [0];

    const ranks = Array(nodeCount).fill(null);
    startNodes.forEach(index => { ranks[index] = 0; });
    for (let pass = 0; pass < nodeCount; pass++) {
      branches.forEach((branch, sourceIndex) => {
        if (ranks[sourceIndex] == null) return;
        (branch.connections || []).forEach(connection => {
          if (connection.target <= sourceIndex) return;
          const proposed = Math.min(nodeCount - 1, ranks[sourceIndex] + 1);
          ranks[connection.target] = Math.max(ranks[connection.target] == null ? 0 : ranks[connection.target], proposed);
        });
      });
    }
    branches.forEach((branch, index) => {
      if (ranks[index] == null) ranks[index] = index === 0 ? 0 : Math.min(nodeCount - 1, (ranks[index - 1] == null ? index - 1 : ranks[index - 1]) + 1);
    });
    const groups = [];
    ranks.forEach((rank, index) => {
      if (!groups[rank]) groups[rank] = [];
      groups[rank].push(index);
    });
    const compactGroups = groups.filter(Boolean);
    const leafNodes = branches.map((branch, index) => (branch.connections || []).length === 0 ? index : null).filter(index => index !== null);
    return { groups: compactGroups, startNodes, leafNodes, indegree, ranks };
  }, [connectionKey, branches.length]);

  const collapsedKey = Array.from(collapsedNodes).sort((a, b) => a - b).join(',');
  const layoutKey = connectionKey + '|' + (isEditingOutline ? 'edit' : 'view') + '|' + zoom + '|' + collapsedKey;
  React.useLayoutEffect(() => {
    const board = boardRef.current;
    if (!board || typeof window === 'undefined') return undefined;
    let frame = null;
    const measure = () => {
      const boardRect = board.getBoundingClientRect();
      const getRect = key => {
        const element = nodeRefs.current[key];
        if (!element) return null;
        const rect = element.getBoundingClientRect();
        return {
          left: (rect.left - boardRect.left) / zoom,
          right: (rect.right - boardRect.left) / zoom,
          top: (rect.top - boardRect.top) / zoom,
          bottom: (rect.bottom - boardRect.top) / zoom,
          width: rect.width / zoom,
          height: rect.height / zoom,
        };
      };
      const logicalEdges = [];
      topology.startNodes.forEach(target => logicalEdges.push({ from: 'start', to: target, label: '', synthetic: true }));
      branches.forEach((branch, sourceIndex) => {
        (branch.connections || []).forEach(connection => logicalEdges.push({
          from: sourceIndex,
          to: connection.target,
          label: connection.label || '',
          synthetic: false,
        }));
      });
      topology.leafNodes.forEach(source => logicalEdges.push({ from: source, to: 'end', label: '', synthetic: true }));

      const geometry = logicalEdges.map((edge, edgeIndex) => {
        const sourceRect = getRect(edge.from);
        const targetRect = getRect(edge.to);
        if (!sourceRect || !targetRect) return null;
        const sourceRank = edge.from === 'start' ? -1 : topology.ranks[edge.from];
        const targetRank = edge.to === 'end' ? topology.groups.length : topology.ranks[edge.to];
        const isBackEdge = targetRank <= sourceRank;
        let path;
        let labelX;
        let labelY;
        if (isBackEdge) {
          const startX = sourceRect.right;
          const startY = sourceRect.top + sourceRect.height / 2;
          const endX = targetRect.right;
          const endY = targetRect.top + targetRect.height / 2;
          const loopX = Math.max(startX, endX) + 44 + (edgeIndex % 3) * 18;
          path = ['M', startX, startY, 'C', loopX, startY, loopX, endY, endX, endY].join(' ');
          labelX = loopX - 4;
          labelY = (startY + endY) / 2;
        } else {
          const startX = sourceRect.left + sourceRect.width / 2;
          const startY = sourceRect.bottom;
          const endX = targetRect.left + targetRect.width / 2;
          const endY = targetRect.top;
          const midY = (startY + endY) / 2;
          path = ['M', startX, startY, 'C', startX, midY, endX, midY, endX, endY].join(' ');
          labelX = (startX + endX) / 2;
          labelY = midY;
        }
        return { ...edge, path, labelX, labelY, isBackEdge };
      }).filter(Boolean);
      setEdgeGeometry(geometry);
    };
    const scheduleMeasure = () => {
      if (frame != null) window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(measure);
    };
    scheduleMeasure();
    const resizeObserver = window.ResizeObserver ? new window.ResizeObserver(scheduleMeasure) : null;
    if (resizeObserver) {
      resizeObserver.observe(board);
      Object.values(nodeRefs.current).forEach(element => element && resizeObserver.observe(element));
    }
    window.addEventListener('resize', scheduleMeasure);
    return () => {
      if (frame != null) window.cancelAnimationFrame(frame);
      if (resizeObserver) resizeObserver.disconnect();
      window.removeEventListener('resize', scheduleMeasure);
    };
  }, [layoutKey, topology]);

  const updateConnection = (sourceIndex, targetIndex, enabled) => {
    const current = Array.isArray(branches[sourceIndex]?.connections) ? branches[sourceIndex].connections : [];
    const next = enabled
      ? current.filter(connection => connection.target !== targetIndex).concat([{ target: targetIndex, label: '' }])
      : current.filter(connection => connection.target !== targetIndex);
    handleOutlineChange(sourceIndex, 'connections', next);
  };
  const updateConnectionLabel = (sourceIndex, targetIndex, label) => {
    const current = Array.isArray(branches[sourceIndex]?.connections) ? branches[sourceIndex].connections : [];
    handleOutlineChange(sourceIndex, 'connections', current.map(connection =>
      connection.target === targetIndex ? { ...connection, label } : connection
    ));
  };
  const maxLaneCount = Math.max(1, ...topology.groups.map(group => group.length));
  const minBoardWidth = Math.max(700, maxLaneCount * 300 + 80);
  const setNodeRef = key => element => {
    if (element) nodeRefs.current[key] = element;
    else delete nodeRefs.current[key];
  };

  const clampZoom = value => Math.min(1.6, Math.max(0.5, Math.round(value * 10) / 10));
  const changeZoom = delta => {
    const next = clampZoom(zoom + delta);
    setZoom(next);
    setToolbarMessage((t('outline.zoom_changed') || 'Zoom') + ': ' + Math.round(next * 100) + '%');
  };
  const fitToScreen = () => {
    const viewportWidth = viewportRef.current?.clientWidth || minBoardWidth;
    const next = clampZoom(Math.min(1, (viewportWidth - 24) / minBoardWidth));
    setZoom(next);
    setToolbarMessage((t('outline.fit_complete') || 'Fit to screen') + ': ' + Math.round(next * 100) + '%');
  };
  const toggleNodeCollapsed = index => {
    setCollapsedNodes(current => {
      const next = new Set(current);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  };
  const setAllCollapsed = shouldCollapse => {
    setCollapsedNodes(shouldCollapse ? new Set(branches.map((branch, index) => index)) : new Set());
    setToolbarMessage(shouldCollapse
      ? (t('outline.all_nodes_collapsed') || 'All flow nodes collapsed')
      : (t('outline.all_nodes_expanded') || 'All flow nodes expanded'));
  };
  const buildExportSvg = () => {
    const board = boardRef.current;
    if (!board || typeof window === 'undefined') throw new Error('Flow chart is not ready to export');
    const clone = board.cloneNode(true);
    const sourceElements = [board].concat(Array.from(board.querySelectorAll('*')));
    const clonedElements = [clone].concat(Array.from(clone.querySelectorAll('*')));
    const allowCss = new Set(['display','position','top','left','right','bottom','inset','width','height','min-width','min-height','max-width','max-height','margin','margin-top','margin-right','margin-bottom','margin-left','padding','padding-top','padding-right','padding-bottom','padding-left','box-sizing','flex','flex-direction','flex-wrap','align-items','justify-content','gap','grid-template-columns','grid-template-rows','background','background-color','color','font-family','font-size','font-weight','font-style','line-height','text-align','white-space','overflow-wrap','word-break','border','border-top','border-right','border-bottom','border-left','border-color','border-width','border-style','border-radius','box-shadow','opacity','z-index','overflow','transform','fill','stroke','stroke-width','stroke-dasharray','stroke-linecap','stroke-linejoin']);
    sourceElements.forEach((sourceElement, index) => {
      const cloneElement = clonedElements[index];
      if (!cloneElement || !(cloneElement instanceof Element)) return;
      const computed = window.getComputedStyle(sourceElement);
      const declarations = [];
      for (let propertyIndex = 0; propertyIndex < computed.length; propertyIndex++) {
        const property = computed[propertyIndex];
        if (property === 'zoom' || !allowCss.has(property)) continue;
        declarations.push(property + ':' + computed.getPropertyValue(property));
      }
      cloneElement.setAttribute('style', declarations.join(';'));
    });
    // Strip interactive edit/collapse controls from static SVG export and convert <input> to static text nodes for valid XML
    Array.from(clone.querySelectorAll('button[data-flow-remove-step], button[aria-expanded]')).forEach(btn => btn.remove());
    Array.from(board.querySelectorAll('input')).forEach((input, index) => {
      const cloneInput = clone.querySelectorAll('input')[index];
      if (!cloneInput) return;
      const span = document.createElement('span');
      span.setAttribute('style', cloneInput.getAttribute('style') || '');
      span.textContent = input.type === 'checkbox' || input.type === 'radio' ? (input.checked ? '☑' : '☐') : (input.value || '');
      if (cloneInput.parentNode) cloneInput.parentNode.replaceChild(span, cloneInput);
    });
    Array.from(clone.querySelectorAll('svg')).forEach(innerSvg => {
      if (!innerSvg.getAttribute('xmlns')) innerSvg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    });
    clone.style.zoom = '1';
    clone.style.transform = 'none';
    const boardRect = board.getBoundingClientRect();
    const safeZoom = Number.isFinite(zoom) && zoom > 0 ? zoom : 1;
    const width = Math.ceil(Math.max(board.scrollWidth, boardRect.width / safeZoom));
    const height = Math.ceil(Math.max(board.scrollHeight, boardRect.height / safeZoom));
    const xhtmlBody = (typeof XMLSerializer === 'function')
      ? new XMLSerializer().serializeToString(clone)
      : clone.outerHTML.replace(/<(input|br|hr|img)(\b[^>]*?)(?<!\/)>/gi, '<$1$2/>');
    return '<?xml version="1.0" encoding="UTF-8"?>' +
      '<svg xmlns="http://www.w3.org/2000/svg" width="' + width + '" height="' + height + '" viewBox="0 0 ' + width + ' ' + height + '">' +
      '<foreignObject width="100%" height="100%"><div xmlns="http://www.w3.org/1999/xhtml" style="width:' + width + 'px;height:' + height + 'px;background:#f8fafc;">' +
      xhtmlBody +
      '</div></foreignObject></svg>';
  };
  const exportFilenameBase = 'flow-chart-' + _organizerSlugify(topicTitle) + '-' + new Date().toISOString().slice(0, 10);
  const handleDownloadSvg = () => {
    try {
      setExportState('rendering');
      const svg = buildExportSvg();
      _downloadOrganizerBlob(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }), exportFilenameBase + '.svg');
      setExportState('idle');
      setToolbarMessage(t('outline.svg_exported') || 'SVG downloaded');
    } catch (error) {
      setExportState('error');
      setToolbarMessage(t('outline.export_failed') || 'Export failed. Please try again.');
      window.setTimeout(() => setExportState('idle'), 2500);
    }
  };
  const handleDownloadPng = async () => {
    if (exportState === 'rendering') return;
    const board = boardRef.current;
    if (!board) return;
    setExportState('rendering');
    let exportClone = null;
    try {
      if (document.fonts?.ready) {
        try { await document.fonts.ready; } catch (_) {}
      }
      const html2canvas = await _loadOrganizerHtml2Canvas();
      exportClone = board.cloneNode(true);
      exportClone.style.zoom = '1';
      exportClone.style.position = 'fixed';
      exportClone.style.left = '-100000px';
      exportClone.style.top = '0';
      exportClone.style.pointerEvents = 'none';
      exportClone.style.background = '#f8fafc';
      document.body.appendChild(exportClone);
      const canvas = await html2canvas(exportClone, {
        backgroundColor: '#f8fafc',
        useCORS: true,
        scale: 2,
        logging: false,
      });
      const blob = await new Promise((resolve, reject) => canvas.toBlob(value => value ? resolve(value) : reject(new Error('PNG encoding failed')), 'image/png'));
      _downloadOrganizerBlob(blob, exportFilenameBase + '.png');
      setExportState('idle');
      setToolbarMessage(t('outline.png_exported') || 'PNG downloaded');
    } catch (error) {
      setExportState('error');
      setToolbarMessage(t('outline.png_export_failed') || 'PNG export is unavailable. SVG and Print still work offline.');
      window.setTimeout(() => setExportState('idle'), 3000);
    } finally {
      if (exportClone?.parentNode) exportClone.parentNode.removeChild(exportClone);
    }
  };
  const handlePrintFlow = () => {
    try {
      const svg = buildExportSvg().replace(/^<\?xml[^>]*>\s*/, '');
      const safeTitle = String(topicTitle || 'Flow Chart').replace(/[&<>"]/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[character]));
      const html = '<!doctype html><html lang="' + String(document.documentElement.lang || 'en').replace(/[^\w-]/g, '') + '"' + (document.documentElement.dir === 'rtl' ? ' dir="rtl"' : '') + '><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; img-src data:; base-uri \'none\'; form-action \'none\'; object-src \'none\';"><meta name="referrer" content="no-referrer"><title>' + safeTitle + '</title>' +
        '<style>:root{color-scheme:light;-webkit-print-color-adjust:exact;print-color-adjust:exact}html,body{margin:0;background:white}body{padding:20px}svg{display:block;max-width:100%;height:auto;margin:auto}@page{size:landscape;margin:.35in}</style>' +
        '</head><body>' + svg + '</body></html>';
      let printWindow = null;
      try { printWindow = window.open('', '_blank', 'width=1200,height=800'); } catch (_) { printWindow = null; }
      if (printWindow) {
        try { printWindow.opener = null; } catch (_) {}
        printWindow.document.open();
        printWindow.document.write(html);
        printWindow.document.close();
        try { printWindow.focus(); printWindow.print(); } catch (_) {}
        setToolbarMessage(t('outline.print_opened') || 'Print or Save as PDF opened');
        return;
      }
      // Hidden-iframe fallback when pop-ups are blocked, with Blob HTML fallback if frame printing is unavailable.
      let printedViaFrame = false;
      try {
        const frame = document.createElement('iframe');
        frame.setAttribute('aria-hidden', 'true');
        frame.style.cssText = 'position:fixed;width:0;height:0;border:0;opacity:0;pointer-events:none';
        frame.srcdoc = html;
        document.body.appendChild(frame);
        frame.onload = () => {
          try { frame.contentWindow.focus(); frame.contentWindow.print(); } catch (_) { try { window.print(); } catch (__) {} }
          setTimeout(() => { try { if (frame.parentNode) frame.parentNode.removeChild(frame); } catch (_) {} }, 2000);
        };
        printedViaFrame = true;
      } catch (_) {}
      if (!printedViaFrame) {
        _downloadOrganizerBlob(new Blob([html], { type: 'text/html;charset=utf-8' }), exportFilenameBase + '-print.html');
      }
      setToolbarMessage(t('outline.print_opened') || 'Print or Save as PDF opened');
    } catch (error) {
      setExportState('error');
      setToolbarMessage(t('outline.print_failed') || 'Print could not be opened. Check pop-up permissions.');
      window.setTimeout(() => setExportState('idle'), 2500);
    }
  };

  return (
    <section className="rounded-3xl border border-slate-200 bg-white shadow-sm" aria-label={t('outline.flow_topology') || 'Flow chart topology'}>
      <div className="no-print print:hidden flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-3 py-3">
        <div role="toolbar" aria-label={t('outline.flow_view_controls') || 'Flow chart view controls'} className="flex flex-wrap items-center gap-1.5">
          <button type="button" onClick={() => changeZoom(-0.1)} disabled={zoom <= 0.5} className="min-h-11 min-w-11 rounded-lg border border-slate-300 bg-white px-3 font-black text-slate-800 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 disabled:opacity-40" aria-label={t('outline.zoom_out') || 'Zoom out'} title={t('outline.zoom_out') || 'Zoom out'}>−</button>
          <span role="group" className="min-w-14 text-center text-xs font-black tabular-nums text-slate-700" aria-label={(t('outline.current_zoom') || 'Current zoom') + ' ' + Math.round(zoom * 100) + '%'}>{Math.round(zoom * 100)}%</span>
          <button type="button" onClick={() => changeZoom(0.1)} disabled={zoom >= 1.6} className="min-h-11 min-w-11 rounded-lg border border-slate-300 bg-white px-3 font-black text-slate-800 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 disabled:opacity-40" aria-label={t('outline.zoom_in') || 'Zoom in'} title={t('outline.zoom_in') || 'Zoom in'}>+</button>
          <button type="button" onClick={fitToScreen} className="min-h-11 rounded-lg border border-indigo-300 bg-indigo-50 px-3 text-xs font-black text-indigo-800 hover:bg-indigo-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600">{t('outline.fit_to_screen') || 'Fit'}</button>
          <button type="button" onClick={() => setAllCollapsed(collapsedNodes.size !== branches.length)} className="min-h-11 rounded-lg border border-slate-300 bg-white px-3 text-xs font-bold text-slate-700 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600">
            {collapsedNodes.size === branches.length ? (t('outline.expand_all') || 'Expand all') : (t('outline.collapse_all') || 'Collapse all')}
          </button>
          {isEditingOutline && (
            <button
              type="button"
              data-flow-add-step="true"
              onClick={() => handleOutlineChange(null, 'add-branch', '')}
              className="inline-flex min-h-11 items-center gap-1 rounded-lg border border-indigo-300 bg-indigo-50 px-3 text-xs font-black text-indigo-800 hover:bg-indigo-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
            >
              <span aria-hidden="true">+</span> {t('outline.add_step') || 'Add step'}
            </button>
          )}
        </div>
        <div role="toolbar" aria-label={t('outline.flow_export_controls') || 'Flow chart export controls'} className="flex flex-wrap items-center gap-1.5">
          <button type="button" onClick={handleDownloadSvg} disabled={exportState === 'rendering'} className="min-h-11 rounded-lg border border-violet-300 bg-violet-50 px-3 text-xs font-black text-violet-800 hover:bg-violet-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600 disabled:opacity-50" aria-label={t('outline.download_svg') || 'Download flow chart as SVG'}>SVG</button>
          <button type="button" onClick={handleDownloadPng} disabled={exportState === 'rendering'} className="min-h-11 rounded-lg border border-emerald-300 bg-emerald-50 px-3 text-xs font-black text-emerald-800 hover:bg-emerald-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 disabled:opacity-50" aria-busy={exportState === 'rendering'} aria-label={t('outline.download_png') || 'Download flow chart as PNG'}>{exportState === 'rendering' ? (t('outline.rendering') || 'Rendering...') : 'PNG'}</button>
          <button type="button" onClick={handlePrintFlow} className="min-h-11 rounded-lg border border-slate-300 bg-white px-3 text-xs font-black text-slate-800 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600" aria-label={t('outline.print_pdf') || 'Print or save flow chart as PDF'}>{t('outline.print') || 'Print / PDF'}</button>
        </div>
        <div className="sr-only" role="status" aria-live="polite">{toolbarMessage}</div>
      </div>
      <div ref={viewportRef} className="overflow-auto rounded-b-3xl bg-slate-50/70">
        <div ref={boardRef} className="relative p-8 md:p-10" style={{ minWidth: minBoardWidth + 'px', zoom }}>
        <svg className="absolute inset-0 z-0 h-full w-full overflow-visible pointer-events-none" aria-hidden="true">
          <defs>
            <marker id={'flow-arrow-' + markerToken} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" fill="#4f46e5" />
            </marker>
            <marker id={'flow-loop-arrow-' + markerToken} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" fill="#b45309" />
            </marker>
          </defs>
          {edgeGeometry.map((edge, index) => {
            const displayLabel = edge.label.length > 28 ? edge.label.slice(0, 25) + '...' : edge.label;
            const labelWidth = Math.max(44, Math.min(210, displayLabel.length * 7 + 18));
            const markerId = edge.isBackEdge ? 'flow-loop-arrow-' + markerToken : 'flow-arrow-' + markerToken;
            return (
              <g key={[edge.from, edge.to, index].join('-')}>
                <path
                  d={edge.path}
                  fill="none"
                  stroke={edge.isBackEdge ? '#b45309' : '#4f46e5'}
                  strokeWidth={edge.synthetic ? 2 : 2.5}
                  strokeDasharray={edge.isBackEdge ? '7 5' : undefined}
                  markerEnd={'url(#' + markerId + ')'}
                />
                {displayLabel && (
                  <React.Fragment>
                    <rect x={edge.labelX - labelWidth / 2} y={edge.labelY - 12} width={labelWidth} height="24" rx="12" fill="white" stroke={edge.isBackEdge ? '#f59e0b' : '#a5b4fc'} />
                    <text x={edge.labelX} y={edge.labelY + 4} textAnchor="middle" fill={edge.isBackEdge ? '#92400e' : '#3730a3'} fontSize="11" fontWeight="800">{displayLabel}</text>
                  </React.Fragment>
                )}
              </g>
            );
          })}
        </svg>

        <div ref={setNodeRef('start')} className="relative z-10 mx-auto mb-12 w-fit rounded-full border-2 border-indigo-300 bg-indigo-700 px-8 py-3 text-sm font-black uppercase tracking-widest text-white shadow-md">
          {t('outline.labels.start') || 'Start'}
        </div>

        <div role="list" className="relative z-10 space-y-16">
          {branches.length === 0 && isEditingOutline && (
            <div data-flow-blank-empty="true" className="mx-auto max-w-md rounded-2xl border-2 border-dashed border-indigo-200 bg-white/90 p-6 text-center shadow-sm">
              <p className="text-sm font-bold text-slate-700 mb-3">{t('outline.flow_empty_hint') || 'Start building your flow chart by adding the first step.'}</p>
              <button
                type="button"
                data-flow-add-step-empty="true"
                onClick={() => handleOutlineChange(null, 'add-branch', '')}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-black text-white shadow-sm hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
              >
                <span aria-hidden="true">+</span> {t('outline.add_step') || 'Add step'}
              </button>
            </div>
          )}
          {topology.groups.map((group, levelIndex) => (
            <div key={levelIndex} className="grid items-start gap-8" style={{ gridTemplateColumns: 'repeat(' + group.length + ', minmax(15rem, 1fr))' }}>
              {group.map(branchIndex => {
                const branch = branches[branchIndex];
                const outgoing = branch.connections || [];
                const isDecision = outgoing.length > 1;
                const isMerge = (topology.indegree[branchIndex] || 0) > 1;
                const isCollapsed = collapsedNodes.has(branchIndex);
                const badgeText = isDecision
                  ? (t('outline.decision_point') || 'Decision point')
                  : isMerge
                    ? (t('outline.paths_merge_here') || 'Paths merge here')
                    : (t('outline.step') || 'Step') + ' ' + (branchIndex + 1);
                return (
                  <section
                    key={branchIndex}
                    ref={setNodeRef(branchIndex)}
                    role="listitem"
                    className={'relative rounded-2xl border-2 bg-white p-5 shadow-lg ' + (isDecision ? 'border-amber-400 ring-4 ring-amber-100' : isMerge ? 'border-teal-400 ring-4 ring-teal-100' : 'border-indigo-200')}
                  >
                    <div data-vr-start-4="" className={'absolute -top-4 start-4 rounded-full px-3 py-1 text-xs font-black uppercase tracking-wider text-white ' + (isDecision ? 'bg-amber-600' : isMerge ? 'bg-teal-700' : 'bg-indigo-600')}>{badgeText}</div>
                    <div data-vr-end-3="" className="absolute end-3 top-3 flex items-center gap-1.5">
                      {isEditingOutline && branches.length > 1 && (
                        <button
                          type="button"
                          data-flow-remove-step={branchIndex}
                          onClick={() => handleOutlineChange(branchIndex, 'remove-branch')}
                          aria-label={(t('outline.remove_step') || 'Remove step') + ' ' + (branchIndex + 1)}
                          title={t('outline.remove_step') || 'Remove step'}
                          className="flex min-h-11 min-w-11 items-center justify-center rounded-full border border-rose-200 bg-white text-sm font-black text-rose-700 shadow-sm hover:bg-rose-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600"
                        >
                          <span aria-hidden="true">×</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => toggleNodeCollapsed(branchIndex)}
                        aria-expanded={!isCollapsed}
                        aria-label={(isCollapsed ? (t('outline.expand_step') || 'Expand step') : (t('outline.collapse_step') || 'Collapse step')) + ' ' + (branchIndex + 1)}
                        className="flex min-h-11 min-w-11 items-center justify-center rounded-full border border-slate-300 bg-white text-lg font-black text-slate-700 shadow-sm hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-indigo-500"
                      >
                        <span aria-hidden="true">{isCollapsed ? '+' : '−'}</span>
                      </button>
                    </div>
                    <div className={'mt-2 ' + (isEditingOutline && branches.length > 1 ? 'pe-24' : 'pe-12')}>
                      {isEditingOutline ? (
                        <div className="space-y-2">
                          <input
                            aria-label={(t('common.enter_branch') || 'Enter branch') + ' ' + (branchIndex + 1)}
                            value={branch.title}
                            onChange={event => handleOutlineChange(branchIndex, 'title', event.target.value)}
                            className="w-full rounded-lg border border-indigo-300 px-3 py-2 font-black text-indigo-950 focus:ring-2 focus:ring-indigo-300"
                          />
                          {(branch.title_en || leveledTextLanguage !== 'English') && (
                            <input
                              aria-label={t('common.common_placeholder_title_trans') || 'Translated title'}
                              value={branch.title_en || ''}
                              onChange={event => handleOutlineChange(branchIndex, 'title', event.target.value, null, true)}
                              className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-slate-700 focus:ring-2 focus:ring-indigo-200"
                            />
                          )}
                        </div>
                      ) : (
                        <React.Fragment>
                          <div data-karaoke-active={typeof isOutlineKaraokeActive === 'function' && isOutlineKaraokeActive('branch:' + branchIndex) ? 'true' : undefined} className={`flex items-start justify-between gap-2 rounded-lg transition-colors motion-reduce:transition-none ${typeof isOutlineKaraokeActive === 'function' && isOutlineKaraokeActive('branch:' + branchIndex) ? 'bg-amber-100/80 ring-2 ring-amber-400 px-2 py-1 -mx-2' : ''}`}>
                            <h4 className="text-lg font-black text-indigo-950">{_resolveFlowText(branch.title, branch.title_en)}</h4>
                            <button
                              type="button"
                              data-outline-branch-listen={branchIndex}
                              onClick={() => {
                                const spoken = [_resolveFlowText(branch.title, branch.title_en), ...(Array.isArray(branch.items) ? branch.items.map((it, idx) => _resolveFlowText(typeof it === 'object' ? (it?.text || '') : String(it || ''), (typeof it === 'object' && it?.text_en) || (Array.isArray(branch.items_en) ? branch.items_en[idx] : ''))) : [])].filter(Boolean).join('. ').replace(/\s+/g, ' ').trim();
                                if (typeof speakOutlineGroup === 'function') speakOutlineGroup('branch:' + branchIndex, spoken);
                                else _vrSpeakBranch(spoken);
                              }}
                              aria-label={(t('common.listen') || 'Listen') + (_resolveFlowText(branch.title, branch.title_en) ? ': ' + _resolveFlowText(branch.title, branch.title_en) : '')}
                              title={t('a11y.read_aloud') || 'Listen'}
                              className="no-print shrink-0 inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                            ><span aria-hidden="true">🔊</span><span>{t('common.listen') || 'Listen'}</span></button>
                          </div>
                          {_resolveFlowSub(branch.title_en) && <p className="text-xs italic text-slate-600">({_resolveFlowSub(branch.title_en)})</p>}
                        </React.Fragment>
                      )}
                    </div>
                    <ul className={(isCollapsed ? 'hidden ' : '') + 'mt-3 space-y-2'}>
                      {(branch.items || []).map((item, itemIndex) => {
                        const itemText = typeof item === 'object' ? (item?.text || '') : String(item || '');
                        const itemTrans = (typeof item === 'object' && item?.text_en) || (Array.isArray(branch.items_en) ? branch.items_en[itemIndex] : '');
                        const itemActive = typeof isOutlineKaraokeActive === 'function' && isOutlineKaraokeActive('branch:' + branchIndex + ':item:' + itemIndex);
                        return (
                          <li key={itemIndex} data-karaoke-active={itemActive ? 'true' : undefined} className={`flex items-start gap-2 text-sm text-slate-700 rounded-md transition-colors motion-reduce:transition-none ${itemActive ? 'bg-amber-100/80 ring-2 ring-amber-400 px-2 py-1 -mx-2' : ''}`}>
                            <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-indigo-400" aria-hidden="true"></span>
                            {isEditingOutline ? (
                              <div className="flex flex-1 min-w-0 items-center gap-1">
                                <input
                                  aria-label={(t('common.enter_item') || 'Enter item') + ' ' + (itemIndex + 1)}
                                  value={itemText}
                                  onChange={event => handleOutlineChange(branchIndex, 'item', event.target.value, itemIndex)}
                                  className="flex-1 min-w-0 rounded-md border border-slate-300 px-2 py-1 focus:ring-2 focus:ring-indigo-200"
                                />
                                <button
                                  type="button"
                                  data-flow-remove-item={`${branchIndex}-${itemIndex}`}
                                  onClick={() => handleOutlineChange(branchIndex, 'remove-item', null, itemIndex)}
                                  aria-label={(t('outline.remove_detail') || 'Remove detail') + ' ' + (itemIndex + 1)}
                                  title={t('outline.remove_detail') || 'Remove detail'}
                                  className="shrink-0 inline-flex min-h-11 min-w-11 items-center justify-center rounded-md text-slate-600 hover:bg-rose-50 hover:text-rose-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600"
                                >
                                  <span aria-hidden="true">×</span>
                                </button>
                              </div>
                            ) : <div className="min-w-0"><span>{_resolveFlowText(itemText, itemTrans)}</span>{_resolveFlowSub(itemTrans) && <div className="text-xs italic text-slate-600">({_resolveFlowSub(itemTrans)})</div>}</div>}
                          </li>
                        );
                      })}
                    </ul>
                    {isEditingOutline && !isCollapsed && (
                      <button
                        type="button"
                        data-flow-add-item={branchIndex}
                        onClick={() => handleOutlineChange(branchIndex, 'add-item', '')}
                        className="mt-2 inline-flex min-h-11 items-center gap-1 rounded-lg border border-dashed border-indigo-300 bg-indigo-50/50 px-3 py-1.5 text-xs font-bold text-indigo-700 hover:bg-indigo-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                      >
                        <span aria-hidden="true">+</span> {t('outline.add_detail') || 'Add detail'}
                      </button>
                    )}

                    {!isCollapsed && outgoing.length > 0 && (
                      <div role="group" className="mt-4 flex flex-wrap gap-1.5 border-t border-slate-100 pt-3" aria-label={t('outline.outgoing_paths') || 'Outgoing paths'}>
                        {outgoing.map(connection => (
                          <span key={connection.target} className="rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-xs font-bold text-indigo-800">
                            {(connection.label ? connection.label + ': ' : '') + (t('outline.step') || 'Step') + ' ' + (connection.target + 1)}
                          </span>
                        ))}
                      </div>
                    )}

                    {isEditingOutline && !isCollapsed && (
                      <details className="mt-4 rounded-xl border border-amber-200 bg-amber-50/70 p-3">
                        <summary className="cursor-pointer text-xs font-black text-amber-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-600">
                          {t('outline.edit_paths') || 'Edit paths and labels'}
                        </summary>
                        <div className="mt-3 space-y-2">
                          {branches.map((targetBranch, targetIndex) => {
                            if (targetIndex === branchIndex) return null;
                            const connection = outgoing.find(candidate => candidate.target === targetIndex);
                            const checkboxId = ['flow-path', markerToken, branchIndex, targetIndex].join('-');
                            return (
                              <div key={targetIndex} className="rounded-lg border border-amber-200 bg-white p-2">
                                <label htmlFor={checkboxId} className="flex min-h-11 cursor-pointer items-center gap-2 text-xs font-bold text-slate-800">
                                  <input
                                    id={checkboxId}
                                    type="checkbox"
                                    checked={!!connection}
                                    onChange={event => updateConnection(branchIndex, targetIndex, event.target.checked)}
                                    className="h-5 w-5 rounded border-slate-400 text-indigo-600 focus:ring-indigo-500"
                                  />
                                  <span>{(t('outline.connect_to') || 'Connect to') + ' ' + (targetIndex + 1) + ': ' + targetBranch.title}</span>
                                </label>
                                {connection && (
                                  <label className="mt-1 block text-xs font-bold text-slate-600">
                                    {t('outline.path_label') || 'Path label (for example: Yes or No)'}
                                    <input
                                      value={connection.label || ''}
                                      maxLength={40}
                                      onChange={event => updateConnectionLabel(branchIndex, targetIndex, event.target.value)}
                                      className="mt-1 w-full rounded-md border border-slate-300 px-2 py-1.5 text-sm font-normal text-slate-800 focus:ring-2 focus:ring-indigo-200"
                                      placeholder={t('outline.path_label_placeholder') || 'Optional condition'}
                                    />
                                  </label>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </details>
                    )}
                  </section>
                );
              })}
            </div>
          ))}
        </div>

        <div ref={setNodeRef('end')} className="relative z-10 mx-auto mt-12 w-fit rounded-full border-4 border-white bg-slate-800 px-8 py-3 text-sm font-black uppercase tracking-widest text-white shadow-lg">
          {t('outline.labels.end') || 'End'}
        </div>

        <ul className="sr-only">
          {branches.flatMap((branch, sourceIndex) => (branch.connections || []).map(connection => {
            const routeText = (t('outline.step') || 'Step') + ' ' + (sourceIndex + 1) + ', ' + branch.title + ', ' +
              (t('outline.connects_to') || 'connects to') + ' ' + (t('outline.step') || 'step') + ' ' + (connection.target + 1) +
              ', ' + (branches[connection.target]?.title || '') +
              (connection.label ? ', ' + (t('outline.path_label') || 'path label') + ' ' + connection.label : '') + '.';
            return <li key={[sourceIndex, connection.target].join('-')}>{routeText}</li>;
          }))}
        </ul>
        </div>
      </div>
    </section>
  );
};

// The per-box ceiling. Named because it is enforced in three places that must
// agree: the textarea's maxLength, the counter below it, and the slice() that
// builds the submitted snapshot.
const ORGANIZER_REFLECTION_MAX_CHARS = 2000;
const ORGANIZER_REFLECTION_WARN_AT = 200;
const ORGANIZER_REFLECTION_FIELDS = {
  'KWL Chart': [['know', 'What I know', 'Describe your own prior knowledge. It is okay to be unsure.'], ['want', 'What I want to know', 'Ask a question you would like to investigate.'], ['learned', 'What I learned or revised', 'Return after learning. What changed, and what evidence helped?']],
  'Claim-Evidence-Reasoning': [['claim', 'My claim', 'Answer the question in your own words.'], ['evidence', 'My evidence', 'Give specific observations, data, or a quotation and its source location.'], ['reasoning', 'My reasoning', 'Explain why your evidence supports the claim. Consider another explanation.']],
  'Cause and Effect': [['cause', 'Cause and linked effect', 'Pair a cause with its effect from the diagram, or propose a supported alternative.'], ['mechanism', 'How they are connected', 'Explain what happens between the cause and the effect.'], ['evidence', 'Evidence and limits', 'Name your source or observation. Could something else explain the effect?']],
  'Frayer Model': [['example', 'My own example', 'Give a new example of the term.'], ['nonexample', 'My own non-example', 'Give something that does not fit the term.'], ['reasoning', 'Why they fit or do not fit', 'Use the defining characteristics to explain both choices.']],
  'See-Think-Wonder': [['see', 'I observe', 'Record what you can directly observe.'], ['think', 'I infer', 'Explain your interpretation and the observations that support it.'], ['wonder', 'I wonder', 'Ask a question that could help you learn more.']],
  // Each organizer teaches a different move, so the reflection should ask for
  // that move. Without an entry here a type falls through to the generic
  // "Item or relationship / My placement / Evidence and explanation", which
  // asked a Venn and a Story Map exactly the same structure-blind question.
  // Every set keeps the shape the board expects: three [id, label, prompt]
  // fields, the third being the reasoning/evidence field.
  'Venn Diagram': [['shared', 'What they share', 'Name something that belongs in the overlap, and say what makes it true of both.'], ['distinct', 'What sets them apart', 'Name something true of only one side, and say which.'], ['reasoning', 'Why the overlap is where it is', 'What decides whether something belongs to both? Name the evidence you used.']],
  'T-Chart': [['left', 'One column', 'Give an item from the first column in your own words.'], ['right', 'The other column', 'Give the matching or contrasting item from the second column.'], ['reasoning', 'What separates the columns', 'State the rule that decides which side something goes on, and cite what supports it.']],
  'Fishbone': [['effect', 'The effect', 'State the problem or outcome the bones point at.'], ['cause', 'A cause that feeds it', 'Pick one bone and explain how it contributes.'], ['reasoning', 'Evidence and weight', 'What evidence supports this cause, and is it a major or minor one?']],
  'Structured Outline': [['point', 'A main point', 'State one heading in your own words.'], ['support', 'What supports it', 'Give the details under that heading and why they belong there.'], ['reasoning', 'How the parts fit', 'Explain the order or grouping, and name the source for your support.']],
  'Key Concept Map': [['concept', 'A concept', 'Choose one node and say what it means in your own words.'], ['link', 'How it connects', 'Name a concept it links to and describe the relationship.'], ['reasoning', 'Why the link holds', 'Explain what makes that connection true, and cite your evidence.']],
  'Mind Map': [['concept', 'A concept', 'Choose one branch and say what it means in your own words.'], ['link', 'How it connects', 'Name what it links to and describe the relationship.'], ['reasoning', 'Why the link holds', 'Explain what makes that connection true, and cite your evidence.']],
  'Flow Chart': [['step', 'A step', 'Describe one step in the sequence in your own words.'], ['order', 'Why it comes there', 'What must happen before it, and what depends on it?'], ['reasoning', 'Evidence and alternatives', 'What tells you the order is right? Could a different order work?']],
  'Process Flow / Sequence': [['step', 'A step', 'Describe one step in the sequence in your own words.'], ['order', 'Why it comes there', 'What must happen before it, and what depends on it?'], ['reasoning', 'Evidence and alternatives', 'What tells you the order is right? Could a different order work?']],
  'Problem Solution': [['problem', 'The problem', 'State the problem in your own words.'], ['solution', 'A solution worth trying', 'Pick one path and describe what it would involve.'], ['reasoning', 'Trade-offs and evidence', 'Why this one over another? Name what it costs and what supports your choice.']],
  'Story Map': [['moment', 'A key moment', 'Describe one event from the story in your own words.'], ['change', 'What it changes', 'How are the characters or the situation different afterwards?'], ['reasoning', 'Evidence from the text', 'Point to what in the story shows this, and explain how it supports your reading.']],
};
const organizerReflectionFields = type => ORGANIZER_REFLECTION_FIELDS[type] || [
  ['item', 'Item or relationship', 'Identify something in this diagram you want to explain.'],
  ['placement', 'My placement or interpretation', 'Use the diagram or propose another valid arrangement.'],
  ['reasoning', 'Evidence and explanation', 'Explain your reasoning and cite the relevant source or observation.'],
];
const organizerReflectionKey = ({ resourceId, learnerId, sessionCode, structureType }) =>
  'alloflow_organizer_reflection_v1:' + encodeURIComponent(JSON.stringify([String(learnerId || 'local'), String(resourceId || ''), String(sessionCode || 'local'), String(structureType || '')]));
const organizerTranslate = (t, key, fallback) => { const value = typeof t === 'function' ? t(key) : ''; return value && value !== key ? value : fallback; };

const useOrganizerInbox = (request, scope) => {
  const [state, setState] = React.useState({ scope, records: [], error: '', loading: true });
  const [refreshKey, refresh] = React.useReducer(value => value + 1, 0);
  React.useEffect(() => {
    if (typeof request !== 'function') return;
    let active = true, timer; const controller = new AbortController();
    setState(previous => ({ scope, records: previous.scope === scope ? previous.records : [], error: '', loading: true }));
    const load = async () => {
      try {
        const result = await request('GET', null, controller.signal);
        if (active) setState({ scope, records: Array.isArray(result.reflections) ? result.reflections : [], error: '', loading: false });
      } catch (error) { if (active) setState(previous => ({ ...previous, loading: false, error: error.message || 'Could not refresh reflections.' })); }
      if (active) timer = setTimeout(load, 8000);
    };
    load(); return () => { active = false; controller.abort(); clearTimeout(timer); };
  }, [request, scope, refreshKey]);
  return { ...(state.scope === scope ? state : { scope, records: [], error: '', loading: true }), refresh };
};
const organizerReviewText = (t, key, fallback) => organizerTranslate(t, 'organizer_reflection.' + key, fallback);
const OrganizerFeedbackEditor = ({ record, request, onSaved, t, draftStore, draftKey }) => { if (typeof t === 'function') _alloW2PropT = t; 
  const tr = (key, fallback) => organizerReviewText(t, key, fallback);
  const cachedDraft = draftStore?.get(draftKey);
  const [draft, setDraft] = React.useState(cachedDraft?.text ?? record.feedback?.text ?? '');
  const [base, setBase] = React.useState(cachedDraft?.base ?? record.feedback?.updatedAt ?? 0);
  React.useEffect(() => { draftStore?.set(draftKey, { text: draft, base }); }, [draftStore, draftKey, draft, base]);
  const [busy, setBusy] = React.useState(false), [notice, setNotice] = React.useState('');
  const alive = React.useRef(true);
  React.useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);
  const save = async () => {
    if (busy) return; setBusy(true); setNotice(''); const sentText = draft;
    try {
      const result = await request('PATCH', { id: record.id, text: sentText, expectedUpdatedAt: base });
      if (!alive.current) return;
      setBase(result.reflection.feedback.updatedAt); onSaved?.();
      setNotice(tr('feedback_sent', 'Feedback sent to this learner.'));
    } catch (error) { if (alive.current) setNotice(error.message || tr('feedback_failed', 'Feedback could not be saved. Your draft is still here.')); }
    finally { if (alive.current) setBusy(false); }
  };
  return <section className="mt-5 rounded-xl border border-indigo-200 bg-indigo-50 p-4">
    <label className="block font-bold">{tr('teacher_feedback', 'Teacher feedback')}<textarea aria-label={tr('teacher_feedback', 'Teacher feedback')} rows={4} maxLength={2000} value={draft} onChange={event => { setDraft(event.target.value); setNotice(''); }} className="mt-2 block w-full rounded-lg border border-slate-400 bg-white p-3 font-normal text-slate-900" /></label>
    <p className="mt-2 text-sm">{tr('feedback_scope', 'Feedback applies to this revision and is visible only to this learner and the teacher.')}</p>
    {(record.feedback?.updatedAt || 0) !== base && <div role="status" className="mt-2 text-sm"><p>{tr('feedback_changed', 'Saved feedback has changed. Your draft has been kept.')}</p><button type="button" onClick={() => { setDraft(record.feedback?.text || ''); setBase(record.feedback?.updatedAt || 0); setNotice(''); }} className="mt-2 min-h-11 rounded-lg border border-indigo-600 px-3">{tr('load_feedback', 'Load saved feedback')}</button></div>}
    <button type="button" disabled={busy} onClick={save} className="mt-3 min-h-11 rounded-lg bg-indigo-700 px-4 font-bold text-white disabled:opacity-50">{busy ? tr('sending', 'Sending…') : tr('send_feedback', 'Send feedback')}</button>
    <p role="status" aria-live="polite" className="mt-2 text-sm">{notice}</p>
  </section>;
};
const OrganizerReviewPanel = ({ request, sessionCode, t }) => { if (typeof t === 'function') _alloW2PropT = t; 
  React.useEffect(() => { _ensureViewRenderersA11yCss(); }, []);
  const tr = (key, fallback) => organizerReviewText(t, key, fallback);
  const inbox = useOrganizerInbox(request, sessionCode);
  const feedbackDrafts = React.useRef(new Map());
  const [selected, setSelected] = React.useState('');
  const [revisionId, setRevisionId] = React.useState('');
  const groups = new Map();
  inbox.records.forEach(record => { const key = record.uid + '|' + record.activityId; if (!groups.has(key)) groups.set(key, []); groups.get(key).push(record); });
  const groupKey = groups.has(selected) ? selected : [...groups.keys()].at(-1);
  const revisions = (groups.get(groupKey) || []).slice().sort((a, b) => a.revision - b.revision);
  const record = revisions.find(item => item.id === revisionId) || revisions.at(-1);
  React.useEffect(() => { if (groupKey && !selected) setSelected(groupKey); if (record && !revisionId) setRevisionId(record.id); }, [groupKey, record?.id, selected, revisionId]);
  const previous = record && revisions.find(item => item.revision === record.revision - 1);
  const exportWork = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify({ kind: 'alloflow-organizer-review', version: 1, sessionCode, exportedAt: new Date().toISOString(), reflections: inbox.records }, null, 2)], { type: 'application/json;charset=utf-8' }));
    const link = document.createElement('a'); link.href = url; link.download = 'organizer-reflections-' + String(sessionCode).replace(/[^a-z0-9_-]/gi, '_') + '.json'; document.body.appendChild(link); link.click(); link.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  return <section data-view-renderer="true" data-help-key="organizer_review_panel" aria-label={tr('review_title', 'Review organizer reflections')} className="my-4 rounded-2xl border border-indigo-300 bg-white p-4 text-slate-900" style={{ minWidth: 0, overflowWrap: 'anywhere' }}>
    <h3 className="text-lg font-bold">{tr('review_title', 'Review organizer reflections')}</h3>
    <p className="mt-2 text-sm">{tr('review_intro', 'Read learner thinking beside the diagram, compare revisions, and send feedback. Reflections are not automatically scored.')}</p>
    <p className="mt-2 text-sm">{tr('export_reminder', 'Export before ending the class. This inbox is kept on the teacher’s device until the session expires, is deleted, or the desktop runtime closes.')}</p>
    <div className="my-3 flex flex-wrap gap-2"><button type="button" data-help-key="organizer_review_refresh" onClick={inbox.refresh} className="min-h-11 rounded-lg border border-indigo-600 px-3 font-bold">{tr('refresh', 'Refresh')}</button><button type="button" data-help-key="organizer_review_export" disabled={!inbox.records.length} onClick={exportWork} className="min-h-11 rounded-lg border border-indigo-600 px-3 font-bold disabled:opacity-50">{tr('export', 'Export reflections')}</button></div>
    {inbox.error && <p role="alert" className="my-2 text-red-800">{inbox.error}</p>}
    <p role="status" aria-live="polite" className="text-sm">{inbox.loading ? tr('loading', 'Loading reflections…') : !inbox.records.length ? tr('empty', 'No reflections submitted yet.') : ''}</p>
    {!!record && <>
      <div className="my-4 grid gap-3 sm:grid-cols-2">
        <label className="font-bold">{tr('learner_activity', 'Learner and activity')}<select data-help-key="organizer_review_learner" aria-label={tr('learner_activity', 'Learner and activity')} value={groupKey} onChange={event => { setSelected(event.target.value); setRevisionId(''); }} className="mt-1 min-h-11 w-full min-w-0 rounded-lg border border-slate-400 bg-white p-2 font-normal">{[...groups.entries()].map(([key, values]) => <option key={key} value={key}>{values[0].studentName} — {values[0].diagram.title} ({values[0].activityId.slice(-6)})</option>)}</select></label>
        <label className="font-bold">{tr('revision', 'Revision')}<select data-help-key="organizer_review_revision" aria-label={tr('revision', 'Revision')} value={record.id} onChange={event => setRevisionId(event.target.value)} className="mt-1 min-h-11 w-full rounded-lg border border-slate-400 bg-white p-2 font-normal">{revisions.map(item => <option key={item.id} value={item.id}>{tr('revision', 'Revision')} {item.revision} — {new Date(item.submittedAt).toLocaleString()}</option>)}</select></label>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <section className="min-w-0 rounded-xl border border-slate-300 bg-slate-50 p-4" aria-label={tr('diagram_reference', 'Diagram when activity started')}>
          <h4 className="font-bold">{tr('diagram_reference', 'Diagram when activity started')}</h4><p className="mt-2 font-semibold">{record.diagram.main}</p><p className="text-sm">{record.diagram.structureType}</p>
          <div className="mt-3 grid gap-3">{record.diagram.branches.map((branch, index) => <section key={index} className="rounded-lg border border-slate-300 bg-white p-3"><h5 className="font-bold">{branch.title}</h5><ul className="ms-4 list-disc text-sm">{branch.items.map((item, i) => <li key={i}>{item}</li>)}</ul></section>)}</div>
        </section>
        <section className="min-w-0 rounded-xl border border-indigo-200 p-4" aria-label={tr('learner_writing', 'Learner writing')}>
          <h4 className="font-bold">{tr('learner_writing', 'Learner writing')}</h4>
          {record.fields.map(field => { const before = previous?.fields.find(item => item.id === field.id); const changed = previous && before?.text !== field.text; return <section key={field.id} className="mt-4"><h5 className="font-bold">{field.label}</h5>{changed && <p className="text-sm font-bold text-indigo-800">{tr('changed', 'Changed since the previous revision')}</p>}<p className="mt-1 whitespace-pre-wrap text-sm">{field.text || tr('blank', 'Not yet answered')}</p>{changed && <details className="mt-2 text-sm"><summary className="cursor-pointer font-semibold">{tr('previous', 'Previous response')}</summary><p className="mt-1 whitespace-pre-wrap">{before?.text || tr('blank', 'Not yet answered')}</p></details>}</section>; })}
          {React.createElement(OrganizerFeedbackEditor, { key: sessionCode + '|' + record.id, record, request, onSaved: inbox.refresh, t, draftStore: feedbackDrafts.current, draftKey: sessionCode + '|' + record.id })}
        </section>
      </div>
    </>}
  </section>;
};
const OrganizerLearnerFeedback = ({ request, sessionCode, resourceId, activityId, refreshKey, t }) => { if (typeof t === 'function') _alloW2PropT = t; 
  React.useEffect(() => { _ensureViewRenderersA11yCss(); }, []);
  const tr = (key, fallback) => organizerReviewText(t, key, fallback);
  const inbox = useOrganizerInbox(request, sessionCode + '|' + resourceId + '|' + (activityId || '') + '|' + (refreshKey || ''));
  const records = inbox.records.filter(record => record.resourceId === resourceId && (!activityId || record.activityId === activityId));
  const feedback = records.filter(record => record.feedback?.text);
  return <section data-view-renderer="true" aria-label={tr('your_feedback', 'Feedback on your reflections')} className="mt-5 rounded-xl border border-indigo-200 bg-indigo-50 p-4">
    <h4 className="font-bold">{tr('your_feedback', 'Feedback on your reflections')}</h4>
    <button type="button" onClick={inbox.refresh} className="mt-2 min-h-11 rounded-lg border border-indigo-600 px-3 font-bold">{tr('refresh_feedback', 'Refresh feedback')}</button>
    {inbox.error && <p role="alert" className="mt-2 text-sm text-red-800">{inbox.error}</p>}
    <div aria-live="polite" aria-relevant="additions text">{feedback.length ? feedback.map(record => <article key={record.id} className="mt-3"><h5 className="font-bold">{tr('revision', 'Revision')} {record.revision}</h5><p className="whitespace-pre-wrap text-sm">{record.feedback.text}</p></article>) : <p className="mt-2 text-sm">{tr('no_feedback', 'No teacher feedback yet. You can keep revising your draft.')}</p>}</div>
  </section>;
};

const OrganizerReflectionBoard = ({ resource, learnerId, sessionCode, activityId, submissionMethod, reflectionRequest, isTeacherMode, onSubmit, onClose, t }) => { if (typeof t === 'function') _alloW2PropT = t; 
  React.useEffect(() => { _ensureViewRenderersA11yCss(); }, []);
  const tr = (key, fallback) => organizerReviewText(t, key, fallback);
  const type = resource?.data?.structureType || 'Structured Outline';
  const fieldPrefix = ORGANIZER_REFLECTION_FIELDS[type] ? type.toLowerCase().replace(/[^a-z0-9]+/g, '_') : 'generic';
  const fields = organizerReflectionFields(type).map(([id, label, prompt]) => [id, tr(fieldPrefix + '_' + id + '_label', label), tr(fieldPrefix + '_' + id + '_prompt', prompt)]);
  const storageKey = organizerReflectionKey({ resourceId: resource?.id, learnerId: isTeacherMode ? 'teacher-preview:' + (learnerId || 'local') : learnerId, sessionCode, structureType: type });
  const _vrDraftStorage = () => {
    try {
      if (!isTeacherMode && typeof window !== 'undefined' && (Boolean(window.__alloQrStudentMode) || window.__alloStudentView === true || window.__alloSharedDevice === true || window.__alloStudentAiDisabled === true)) {
        return window.sessionStorage;
      }
      return typeof window !== 'undefined' ? window.localStorage : null;
    } catch (_) { return null; }
  };
  const empty = () => ({ key: storageKey, values: {}, submitted: null });
  const load = key => {
    try {
      const store = _vrDraftStorage();
      const value = JSON.parse((store ? store.getItem(key) : null) || 'null', _vrSafeJsonReviver);
      if (value && value.version === 1) return { key, values: Object.fromEntries(fields.map(([id]) => [id, String(value.values?.[id] || '').slice(0, ORGANIZER_REFLECTION_MAX_CHARS)])), submitted: value.submitted || null };
    } catch (_) {}
    return { key, values: {}, submitted: null };
  };
  const [entry, setEntry] = React.useState(() => load(storageKey));
  const [busy, setBusy] = React.useState(false);
  const [notice, setNotice] = React.useState('');
  // A failed submission was announced with the same politeness as a successful
  // one: both went through one role="status" aria-live="polite" line, so a
  // screen-reader user heard "Submission failed" exactly as softly as
  // "Reflection submitted" and got no signal that anything was wrong. This flag
  // lets the same line switch to the role="alert" + red treatment the rest of
  // this component already uses for the storage failure.
  const [noticeFailed, setNoticeFailed] = React.useState(false);
  const [storageFailed, setStorageFailed] = React.useState(false);
  const submissionOwner = storageKey + '|' + (activityId || 'local');
  const owner = React.useRef(submissionOwner); owner.current = submissionOwner;
  const shown = entry.key === storageKey ? entry : empty();
  // KWL carry-over. The reflection draft key (organizerReflectionKey) includes
  // sessionCode, so a KWL revisited in a LATER session starts empty even though
  // the student wrote Know/Want in the earlier one - which is the whole point of
  // a KWL. This topic-scoped copy bridges that gap.
  //
  // The reader below existed on its own, with nothing anywhere writing the key:
  // grep found exactly one occurrence in the repo, a getItem. The import button
  // could therefore never appear. kwlNotesKey is shared by both sides now so the
  // seed can never drift between writer and reader.
  const baseKwlNotesKey = React.useMemo(() => {
    if (type !== 'KWL Chart') return '';
    const seed = [resource?.data?.main || '', ...(resource?.data?.branches || []).slice(0, 3).map(branch => branch?.title || '')].join('|');
    let hash = 0; for (let i = 0; i < seed.length; i++) hash = ((hash << 5) - hash + seed.charCodeAt(i)) | 0;
    return 'alloflow_kwl_notes_' + Math.abs(hash);
  }, [type, resource?.data?.main, JSON.stringify((resource?.data?.branches || []).slice(0, 3).map(branch => branch?.title || ''))]);
  const kwlNotesKey = React.useMemo(() => {
    if (!baseKwlNotesKey) return '';
    const scope = String(learnerId || '').trim();
    if (!scope || scope === 'local') return baseKwlNotesKey;
    let scopeHash = 0;
    for (let i = 0; i < scope.length; i++) scopeHash = ((scopeHash << 5) - scopeHash + scope.charCodeAt(i)) | 0;
    return baseKwlNotesKey + '_u_' + Math.abs(scopeHash);
  }, [baseKwlNotesKey, learnerId]);
  let earlierKwlNotes = null;
  if (type === 'KWL Chart' && !isTeacherMode && kwlNotesKey) {
    try {
      const store = _vrDraftStorage();
      // Never fall back to unscoped baseKwlNotesKey: on shared classroom devices that leaks another learner's notes.
      const scopedRaw = store ? store.getItem(kwlNotesKey) : null;
      const saved = JSON.parse(scopedRaw || 'null', _vrSafeJsonReviver);
      if (Array.isArray(saved) && saved.length === 3 && saved.some(value => typeof value === 'string' && value.trim())) earlierKwlNotes = saved.map(value => String(value || '').slice(0, ORGANIZER_REFLECTION_MAX_CHARS));
    } catch (_) {}
  }
  const signature = JSON.stringify(fields.map(([id]) => shown.values[id] || ''));
  const changed = shown.submitted && shown.submitted.signature !== signature;
  React.useEffect(() => { setEntry(load(storageKey)); setNotice(''); setNoticeFailed(false); setBusy(false); }, [storageKey, activityId]);
  React.useEffect(() => {
    if (entry.key !== storageKey) return;
    try {
      const store = _vrDraftStorage();
      if (!store) throw new Error('storage unavailable');
      store.setItem(storageKey, JSON.stringify({ version: 1, values: entry.values, submitted: entry.submitted }));
      setStorageFailed(false);
    }
    catch (_) { setStorageFailed(true); }
  }, [entry, storageKey]);
  // Mirror a KWL draft to the topic-scoped key the import offer reads. Kept in a
  // separate effect from the draft write above so a quota failure here can never
  // flip storageFailed and tell the student their DRAFT was lost when it was not.
  // Teacher previews are excluded: a preview must not seed a student's import.
  React.useEffect(() => {
    if (type !== 'KWL Chart' || isTeacherMode || !kwlNotesKey || entry.key !== storageKey) return;
    const notes = fields.slice(0, 3).map(([id]) => String(entry.values?.[id] || '').slice(0, ORGANIZER_REFLECTION_MAX_CHARS));
    try {
      const store = _vrDraftStorage();
      if (store && notes.some(text => text.trim())) store.setItem(kwlNotesKey, JSON.stringify(notes));
    } catch (_) { /* carry-over is a convenience; never surface it as a draft failure */ }
  }, [entry, storageKey, kwlNotesKey, type, isTeacherMode]);
  const _vrReflectTokens = (s) => {
    const raw = String(s || '').normalize('NFKC').trim();
    if (!raw) return [];
    try {
      if (typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function') {
        const seg = new Intl.Segmenter(undefined, { granularity: 'word' });
        const out = [];
        for (const part of seg.segment(raw)) {
          if (part.isWordLike) {
            const tok = part.segment.toLowerCase().replace(/^'+|'+$/g, '');
            if (tok) out.push(tok);
          }
        }
        return out;
      }
    } catch (_) {}
    return (raw.toLowerCase().match(/[\p{L}\p{M}\p{N}']+/gu) || []).map(w => w.replace(/^'+|'+$/g, '')).filter(Boolean);
  };
  const _vrReflectFiller = new Set(['idk', 'dunno', 'none', 'nothing', 'na', 'nope', 'yes', 'no', 'ok', 'okay', 'yeah', 'yep', 'whatever', 'stuff', 'things', 'blah', 'test', 'testing', 'asdf', 'qwerty', 'um', 'uh', 'lol']);
  const _vrAuditOrganizerDraft = (fieldRows) => {
    const combined = fieldRows.map(f => f.text).filter(Boolean).join(' ').trim();
    const tokens = _vrReflectTokens(combined);
    const _vrIsCjk = (w) => /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u.test(w);
    const _vrIsLatinOnly = (w) => /^[a-z0-9]+$/i.test(w);
    const meaningful = new Set(tokens.map(w => w.replace(/'/g, '')).filter(w => {
      if (!w || _vrReflectFiller.has(w)) return false;
      if (_vrIsCjk(w)) return w.length >= 1;
      if (!_vrIsLatinOnly(w)) return w.length >= 2;
      return w.length >= 3;
    }));
    const fillerOnly = /^(?:i\s+don'?t\s+know|idk|dunno|none|nothing|n\/?a|no\s+idea|not\s+sure|yes|no|ok|okay|nope|nah|pass|skip|whatever|stuff|things|asdf+|qwerty+|zxcv+|test(?:ing)?|blah+|[^\p{L}\p{N}_])+[.!?。！？؟]*$/iu.test(combined);
    const repeatedSpam = /(.)\1{5,}/u.test(combined);
    const hasRealWord = Array.from(meaningful).some(w => {
      if (_vrIsCjk(w)) return w.length >= 1;
      if (!_vrIsLatinOnly(w)) return /\p{L}/u.test(w) && w.length >= 2;
      return w.length >= 4 && /[aeiouy]/i.test(w);
    });
    const isNonEffort = !combined || fillerOnly || repeatedSpam || (!hasRealWord && meaningful.size < 2);
    let verbatimCopyWarning = false;
    if (!isNonEffort && tokens.length >= 15) {
      const branchText = (Array.isArray(resource?.data?.branches) ? resource.data.branches : [])
        .map(b => [b?.title || '', ...(Array.isArray(b?.items) ? b.items.map(it => typeof it === 'string' ? it : (it?.text || it?.label || '')) : [])].join(' '))
        .join(' ');
      const refTokens = _vrReflectTokens(branchText);
      if (refTokens.length >= 6) {
        const refShingles = new Set();
        for (let i = 0; i <= refTokens.length - 6; i += 1) refShingles.add(refTokens.slice(i, i + 6).join(' '));
        let total = 0; let hits = 0;
        for (let j = 0; j <= tokens.length - 6; j += 1) {
          total += 1;
          if (refShingles.has(tokens.slice(j, j + 6).join(' '))) hits += 1;
        }
        verbatimCopyWarning = total > 0 && (hits / total) >= 0.75;
      }
    }
    return { isNonEffort, verbatimCopyWarning, wordCount: tokens.length };
  };
  const submit = async () => {
    if (busy || !fields.some(([id]) => String(shown.values[id] || '').trim())) return;
    const mappedFields = fields.map(([id, label]) => ({ id, label, text: String(shown.values[id] || '').trim().slice(0, ORGANIZER_REFLECTION_MAX_CHARS) }));
    const draftAudit = _vrAuditOrganizerDraft(mappedFields);
    if (!isTeacherMode && draftAudit.isNonEffort) {
      setNoticeFailed(true);
      setNotice(tr("pass0_needs_thought", "Write a complete thought in your own words (at least 4 meaningful words) before submitting."));
      return;
    }
    const key = storageKey;
    const requestOwner = submissionOwner;
    const snapshot = { version: 1, resourceId: String(resource?.id || ''), structureType: type, activityId: activityId || null,
      revision: Number(shown.submitted?.revision || 0) + 1, submittedAt: Date.now(),
      wordCount: draftAudit.wordCount,
      ...(draftAudit.verbatimCopyWarning ? { verbatimCopyWarning: true } : {}),
      fields: mappedFields };
    setBusy(true); setNotice(''); setNoticeFailed(false);
    try {
      const result = isTeacherMode ? { ok: true, message: tr("preview_saved", "Preview saved on this device. It was not submitted as student work.") }
        : typeof onSubmit === 'function' ? await onSubmit(snapshot) : { ok: true, message: tr("local_no_connection", "Saved on this device. No live submission connection is available.") };
      if (owner.current !== requestOwner) return;
      if (!result?.ok) throw new Error(result?.message || tr("submit_failed", "Your reflection could not be submitted. Your draft is still here; try again."));
      setEntry(current => current.key !== key ? current : { ...current, submitted: { signature, revision: result.revision || snapshot.revision, at: snapshot.submittedAt } });
      setNoticeFailed(false);
      const baseMsg = result.message || tr("submitted_ungraded", "Reflection submitted. Your words have not been automatically graded.");
      setNotice(draftAudit.verbatimCopyWarning ? `${baseMsg} ${tr("paraphrase_reminder", "Tip: Next time, try explaining the diagram ideas in your own words.")}` : baseMsg);
    } catch (error) { if (owner.current === requestOwner) { setNoticeFailed(true); setNotice(error.message || tr("submission_failed", "Submission failed. Your draft is still here.")); } }
    finally { if (owner.current === requestOwner) setBusy(false); }
  };
  const reflectionCrisis = !isTeacherMode && fields.some(([id]) => _vrCheckCrisisText(shown.values[id] || ''));
  return <section data-view-renderer="true" data-organizer-activity-ready="true" aria-label={type + (" " + _alloW2T("renderers.ui.reflection", "reflection"))} className="mx-auto my-5 max-w-5xl rounded-2xl border-2 border-indigo-200 bg-white p-5 text-slate-900">
    {reflectionCrisis && <div role="alert" className="mb-3 rounded-xl border-2 border-rose-300 bg-rose-50 p-3 text-sm font-semibold text-rose-900">{_alloW2T("renderers.ui.you_matter_and_help_is_available", "You matter, and help is available right now. Call or text 988 (Suicide & Crisis Lifeline), text HOME to 741741, or call 911 in an emergency. Please talk with a trusted adult.")}</div>}
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h3 className="text-xl font-bold">{type === 'KWL Chart' ? tr("kwl_title", "My KWL reflection") : type === 'Claim-Evidence-Reasoning' ? tr("cer_title", "Build an argument") : tr("explain_title", "Explain your thinking")}</h3>
      {onClose && <button type="button" onClick={onClose} className="min-h-11 rounded-lg border border-slate-400 px-4">{tr("back_diagram", "Back to diagram")}</button>}
    </div>
    <p className="mt-2 text-sm">{tr("student_intro", "Write in your own words. The diagram is a reference, not your response. Different interpretations can be supported by evidence.")}</p>
    <p className="mt-2 text-sm font-semibold">{isTeacherMode ? tr("teacher_preview", "Teacher preview — never submitted as student work.") : sessionCode ? (submissionMethod === 'lan' ? tr("lan_submit_info", "Drafts stay on this device. Submit sends your reflection privately to your teacher.") : submissionMethod === 'mailbox' ? tr("mailbox_submit_info", "Drafts stay on this device. Submit sends your reflection to your teacher’s Class Mailbox.") : tr("download_submit_info", "Submit downloads your reflection for you to share with your teacher.") + (activityId ? tr("progress_info", " Your live progress is updated too.") : '')) : tr("local_info", "Local practice — your reflection stays on this device.")}</p>
    {earlierKwlNotes && !fields.some(([id]) => shown.values[id]) && <div className="mt-3 text-sm"><p>{tr("import_info", "Earlier KWL notes for this topic are saved on this device. Import them if they are yours.")}</p><button type="button" onClick={() => setEntry({ key: storageKey, values: Object.fromEntries(fields.map(([id], index) => [id, earlierKwlNotes[index]])), submitted: null })} className="mt-2 min-h-11 rounded-lg border border-indigo-600 px-4 font-bold text-indigo-800">{tr("import_notes", "Import my earlier KWL notes")}</button></div>}
    {/* maxLength stops typing DEAD at 2000 with no explanation, and a paste over
        the limit is silently truncated - a student can lose the end of an answer
        without ever being told. The counter stays quiet until the last 200
        characters so it is not noise for ordinary answers.

        Announcement is deliberately coarse: aria-live on a per-keystroke count
        would make a screen reader read a number after every letter. The live
        region carries only the threshold crossings (approaching, then full),
        while the visible count updates silently for sighted users. */}
    <div className="mt-4 grid gap-4 md:grid-cols-3">{fields.map(([id, label, prompt]) => {
      const used = String(shown.values[id] || '').length;
      const left = ORGANIZER_REFLECTION_MAX_CHARS - used;
      const near = left <= ORGANIZER_REFLECTION_WARN_AT;
      const full = left <= 0;
      const countId = 'reflection-count-' + id;
      const fieldId = 'reflection-field-' + id;
      const DictationBtn = typeof window !== 'undefined' && (window.AlloModules?.DictationButton || window.AlloDictationButton);
      return <div key={id} className="block text-sm font-semibold">
        <label htmlFor={fieldId} className="block"><span>{label}</span><span className="my-1 block text-xs font-normal text-slate-700">{prompt}</span></label>
        <textarea id={fieldId} aria-label={label} aria-describedby={near ? countId : undefined} rows={7} maxLength={ORGANIZER_REFLECTION_MAX_CHARS} value={shown.values[id] || ''} onChange={event => { const text = event.target.value; setEntry(current => ({ ...(current.key === storageKey ? current : empty()), values: { ...(current.key === storageKey ? current.values : {}), [id]: text } })); setNotice(''); }} className="w-full rounded-lg border border-slate-400 p-3 font-normal focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-700" />
        {DictationBtn ? <div className="mt-1.5">{React.createElement(DictationBtn, { t, label: tr('dictate_field', 'Dictate') + ': ' + label, onTranscript: (spoken) => { setEntry(current => { const base = current.key === storageKey ? current : empty(); const prev = String(base.values[id] || '').trimEnd(); const merged = ((prev ? prev + ' ' : '') + spoken).slice(0, ORGANIZER_REFLECTION_MAX_CHARS); return { ...base, values: { ...base.values, [id]: merged } }; }); setNotice(''); } })}</div> : null}
        {near && <span id={countId} className={'mt-1 block text-xs font-normal ' + (full ? 'font-semibold text-red-800' : 'text-slate-700')}>
          {full
            ? tr('chars_full', 'You have reached the {max}-character limit for this box. Shorten this answer to add more.').replace('{max}', String(ORGANIZER_REFLECTION_MAX_CHARS))
            : tr('chars_left', '{n} characters left').replace('{n}', String(left))}
        </span>}
      </div>;
    })}</div>
    <p role="status" aria-live="polite" className="sr-only">{(() => {
      const worst = fields.reduce((least, [id]) => Math.min(least, ORGANIZER_REFLECTION_MAX_CHARS - String(shown.values[id] || '').length), ORGANIZER_REFLECTION_MAX_CHARS);
      if (worst <= 0) return tr('chars_full_live', 'A box has reached its character limit.');
      if (worst <= ORGANIZER_REFLECTION_WARN_AT) return tr('chars_near_live', 'A box is close to its character limit.');
      return '';
    })()}</p>
    <p className="mt-3 text-sm">{type === 'KWL Chart' ? tr("kwl_guidance", "Submit your current thinking; you can return to Learned and submit a revision later. Blank sections are allowed.") : tr("reasoning_guidance", "Before submitting, check that you explained your choices and named supporting evidence. This is not automatically scored.")}</p>
    {storageFailed && <p role="alert" className="mt-2 text-sm text-red-800">{tr("storage_failed", "This browser could not save your draft. Keep this page open and copy your writing before leaving.")}</p>}
    {changed && <p role="status" className="mt-2 text-sm font-semibold text-amber-900">{tr("draft_changes", "You have changes that have not been submitted.")}</p>}
    <button type="button" onClick={submit} disabled={busy || !fields.some(([id]) => String(shown.values[id] || '').trim())} className="mt-4 min-h-11 rounded-lg bg-indigo-700 px-5 py-2 font-bold text-white disabled:opacity-50 focus-visible:ring-2 focus-visible:ring-indigo-700 focus-visible:ring-offset-2">{busy ? tr("submitting", "Submitting…") : isTeacherMode || !sessionCode ? tr("save_reflection", "Save reflection") : shown.submitted ? tr("submit_revision", "Submit revision") : tr("submit_reflection", "Submit reflection")}</button>
    {noticeFailed && notice
      ? <p role="alert" className="mt-3 text-sm font-semibold text-red-800">{notice}</p>
      : <p role="status" aria-live="polite" className="mt-3 text-sm">{notice || (shown.submitted && !changed ? tr("version_saved", "This version is saved. You can keep revising.") : '')}</p>}
    {/* Only after a submission exists. Rendering this unconditionally showed a
        student who had written nothing a "Feedback on your reflections" panel
        saying "No teacher feedback yet. You can keep revising your draft." -
        about work they had not started. It also meant useOrganizerInbox began
        polling the teacher endpoint every 8 seconds for every student who
        merely OPENED the activity, submitted or not. */}
    {!isTeacherMode && reflectionRequest && shown.submitted && React.createElement(OrganizerLearnerFeedback, { key: submissionOwner, request: reflectionRequest, sessionCode, resourceId: String(resource?.id || ''), activityId, refreshKey: shown.submitted?.revision, t })}
  </section>;
};

const OrganizerMountReceipt = ({ children, activityKey, onReady, onFailed }) => {
  const [mountFailed, setMountFailed] = React.useState(false);
  const element = React.useRef(null);
  const ready = React.useRef(onReady); ready.current = onReady;
  const failed = React.useRef(onFailed); failed.current = onFailed;
  React.useEffect(() => {
    setMountFailed(false);
    let done = false;
    let poll = null;
    let timeout = null;
    const clearTimers = () => {
      if (poll != null) { clearInterval(poll); poll = null; }
      if (timeout != null) { clearTimeout(timeout); timeout = null; }
    };
    const check = () => {
      if (!done && element.current?.querySelector('[role="dialog"], [data-organizer-activity-ready="true"]')) {
        done = true;
        clearTimers();
        ready.current?.();
      }
    };
    check();
    if (!done) {
      poll = setInterval(check, 100);
      timeout = setTimeout(() => { if (!done) { done = true; clearTimers(); setMountFailed(true); failed.current?.(); } }, 15000);
    }
    return () => { done = true; clearTimers(); };
  }, [activityKey]);
  return mountFailed ? <div role="alert" className="mx-auto my-6 max-w-xl rounded-xl border-2 border-amber-400 bg-amber-50 p-5 text-amber-950"><h3 className="font-bold">{_alloW2T("renderers.ui.this_activity_could_not_be_opened", "This activity could not be opened.")}</h3><p className="mt-2">{_alloW2T("renderers.ui.ask_your_teacher_to_retry_the", "Ask your teacher to retry the activity from the Live Dashboard. Your saved work is still on this device.")}</p></div> : <div ref={element}>{children}</div>;
};

// Stable module-scope fallback for lazily-registered organizer games so React never remounts
// the loading state across parent renders.
const _OrganizerGameLoadingFallback = (props) => React.createElement(
  'div',
  { className: 'p-8 flex flex-col items-center justify-center gap-3 text-center', role: 'status', 'aria-live': 'polite' },
  React.createElement('div', { className: 'w-10 h-10 rounded-full border-[3px] border-indigo-100 border-t-indigo-500 motion-safe:animate-spin', 'aria-hidden': 'true' }),
  React.createElement('div', { className: 'text-sm font-bold text-slate-600' }, (props && typeof props.t === 'function' && props.t('common.loading')) || 'Loading the activity…')
);

// A learner's 3D / palace stores overlay the teacher's resource in their own view only.
const _organizerOverlayCache = new WeakMap();
const organizerDataWithLearnerWork = (data, work) => {
  if (!data || !work || typeof work !== 'object') return data;
  const hit = _organizerOverlayCache.get(data);
  if (hit && hit.work === work) return hit.merged;
  const merged = { ...data };
  Object.keys(work).forEach((key) => { if (work[key] !== undefined) merged[key] = work[key]; });
  _organizerOverlayCache.set(data, { work, merged });
  return merged;
};

const renderOutlineContentCore = (deps) => { if (deps && typeof deps.t === 'function') _alloW2PropT = deps.t; 
  const _bt = (s) => (typeof s === 'string' && typeof window !== 'undefined' && typeof window.__alloIsBionicOn === 'function' && window.__alloIsBionicOn() && typeof window.__alloBionicReact === 'function') ? window.__alloBionicReact(s) : s;
  const { ErrorBoundary, KeyConceptMapView, VennGame, generatedContent, isInteractiveVenn, isProcessing, isTeacherMode, isVennPlaying, leveledTextLanguage, outlineTranslationMode, vennGameData, vennInputs, isEditingOutline, isMapLocked, setOutlineTranslationMode, setVennInputs, closeVenn, handleAddVennItem, handleUpdateVennItem, handleGameCompletion, handleGameScoreUpdate, handleGenerateOutcome, handleInitializeVenn, handleOutlineChange, handleRemoveVennItem, handleSetIsVennPlayingToTrue, playSound, t, isCESortPlaying, ceGameData, closeCESort, setIsCESortPlaying, setCeGameData, isPipelinePlaying, setIsPipelinePlaying, closePipeline, isTChartPlaying, setIsTChartPlaying, closeTChart, isConceptMapSortPlaying, setIsConceptMapSortPlaying, closeConceptMapSort, isOutlineSortPlaying, setIsOutlineSortPlaying, closeOutlineSort, isFishboneSortPlaying, setIsFishboneSortPlaying, closeFishboneSort, isProblemSolutionSortPlaying, setIsProblemSolutionSortPlaying, closeProblemSolutionSort, isFrayerSortPlaying, setIsFrayerSortPlaying, closeFrayerSort, isSeeThinkWonderSortPlaying, setIsSeeThinkWonderSortPlaying, closeSeeThinkWonderSort, isStoryMapSortPlaying, setIsStoryMapSortPlaying, closeStoryMapSort, isInteractiveTChart, setIsInteractiveTChart, isInteractiveCESort, setIsInteractiveCESort, isInteractivePipeline, setIsInteractivePipeline, isInteractiveConceptMapSort, setIsInteractiveConceptMapSort, isInteractiveOutlineSort, setIsInteractiveOutlineSort, isInteractiveFishboneSort, setIsInteractiveFishboneSort, isInteractiveProblemSolutionSort, setIsInteractiveProblemSolutionSort, isInteractiveFrayerSort, setIsInteractiveFrayerSort, isInteractiveSeeThinkWonderSort, setIsInteractiveSeeThinkWonderSort, isInteractiveStoryMapSort, setIsInteractiveStoryMapSort, isInteractiveStrandChallenge, setIsInteractiveStrandChallenge, isInteractiveConceptRecall3d, setIsInteractiveConceptRecall3d, isInteractivePalaceRecall, setIsInteractivePalaceRecall, broadcastInteractiveOrganizer, interactiveOrganizerSync } = deps;
  // Fallback if older host hasn't passed broadcastInteractiveOrganizer yet — no-op, local-only behavior preserved.
  const _broadcastInteractiveOrganizer = broadcastInteractiveOrganizer || (() => {});
  // Readiness MUST be judged against the same organizer the renderer drew.
  // This used to re-read the raw generatedContent while the caller derived the
  // activity type from normalizeVisualOrganizerData(...) - two different views
  // of the resource. When normalisation supplied or repaired a structureType,
  // the activity and the contract disagreed and the user was told "This
  // activity does not match the open visual organizer" about a button the app
  // had itself derived from that organizer. Passing the rendered resource in
  // makes that contradiction unrepresentable rather than better-worded.
  const _liveReadinessFor = (type, resourceOverride) => typeof deps.getLiveOrganizerReadiness === 'function'
    ? deps.getLiveOrganizerReadiness(type, resourceOverride || generatedContent)
    : { ok: true };
  const _closeLiveOrganizerPreview = (type) => {
    if (!isTeacherMode || interactiveOrganizerSync?.type !== type
        || !['starting', 'live'].includes(interactiveOrganizerSync.status)) return;
    if (typeof deps.addToast === 'function') {
      deps.addToast(_vrCopy(t, 'organizer.live_preview_closed', 'Teacher preview closed. The activity is still live for students; use “Stop for students” to end it.'), 'info');
    }
  };
  const renderLiveOrganizerStatus = (type) => {
    if (!isTeacherMode || interactiveOrganizerSync?.type !== type || interactiveOrganizerSync.status === 'idle') return null;
    const status = interactiveOrganizerSync.status;
    const label = status === 'starting' ? 'Starting for students…'
      : status === 'stopping' ? 'Stopping activity…'
        : status === 'error' ? 'The student activity did not start.'
          : 'Live for students';
    const tone = status === 'error' ? 'border-red-300 bg-red-50 text-red-800'
      : status === 'live' ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
        : 'border-sky-300 bg-sky-50 text-sky-800';
    return (
      <div className="ms-2 flex items-center gap-2" role="status" aria-live="polite">
        <span className={`rounded-full border px-3 py-1.5 text-xs font-bold ${tone}`}>{label}</span>
        {status === 'live' && (
          <button type="button" onClick={() => _broadcastInteractiveOrganizer(null)} className="rounded-full border border-red-300 bg-red-50 px-3 py-1.5 text-xs font-bold text-red-700 hover:bg-red-100" aria-label={t('a11y.stop_interactive_activity')}>{_alloW2T("renderers.ui.stop_for_students", "Stop for students")}</button>
        )}
        {interactiveOrganizerSync.error && status === 'live' && <span className="sr-only">{_alloW2T("renderers.ui.the_previous_live_session_change_failed", "The previous live-session change failed.")}</span>}
      </div>
    );
  };
  // Branded loading state for lazily-registered organizer games — shown only in the brief
  // window before window.AlloModules.<Game> registers (or if it fails to load). Replaces 10
  // identical plain-text "Loading game..." fallbacks with one spinner + localized label
  // (role=status for screen readers; the spin is motion-safe so reduced-motion users don't see it).
  const _GameLoadingFallback = _OrganizerGameLoadingFallback;
  const CauseEffectSortGame = window.AlloModules && window.AlloModules.CauseEffectSortGame ? window.AlloModules.CauseEffectSortGame : _GameLoadingFallback;
  // Use the registered component itself. Creating a wrapper here changes the
  // component type on every host render and remounts (resets) the whole game.
  const PipelineBuilderGame = window.AlloModules && window.AlloModules.PipelineBuilderGame ? window.AlloModules.PipelineBuilderGame : _GameLoadingFallback;
  const TChartSortGame = window.AlloModules && window.AlloModules.TChartSortGame ? window.AlloModules.TChartSortGame : _GameLoadingFallback;
  const ConceptMapSortGame = window.AlloModules && window.AlloModules.ConceptMapSortGame ? window.AlloModules.ConceptMapSortGame : _GameLoadingFallback;
  const OutlineSortGame = window.AlloModules && window.AlloModules.OutlineSortGame ? window.AlloModules.OutlineSortGame : _GameLoadingFallback;
  const FishboneSortGame = window.AlloModules && window.AlloModules.FishboneSortGame ? window.AlloModules.FishboneSortGame : _GameLoadingFallback;
  const ProblemSolutionSortGame = window.AlloModules && window.AlloModules.ProblemSolutionSortGame ? window.AlloModules.ProblemSolutionSortGame : _GameLoadingFallback;
  const FrayerSortGame = window.AlloModules && window.AlloModules.FrayerSortGame ? window.AlloModules.FrayerSortGame : _GameLoadingFallback;
  const SeeThinkWonderSortGame = window.AlloModules && window.AlloModules.SeeThinkWonderSortGame ? window.AlloModules.SeeThinkWonderSortGame : _GameLoadingFallback;
  const StoryMapSortGame = window.AlloModules && window.AlloModules.StoryMapSortGame ? window.AlloModules.StoryMapSortGame : _GameLoadingFallback;
  const handleGenerateFrayerImage = deps.handleGenerateFrayerImage;
  const handleRemoveFrayerImage = deps.handleRemoveFrayerImage;
  try { if (window._DEBUG_VIEW_RENDERERS) console.log("[ViewRenderers] renderOutlineContent fired"); } catch(_) {}
        if (!generatedContent || generatedContent.type !== 'outline' || !generatedContent?.data) return null;
        const requestedType = generatedContent?.data?.structureType || 'Structured Outline';
        const organizerData = normalizeVisualOrganizerData(generatedContent?.data, requestedType, { preserveEmptyItems: Boolean(isEditingOutline) });
        const { main, main_en, branches, structureType } = organizerData;
        const type = structureType || 'Structured Outline';
        // Persists are bound to THIS resource; a learner's work goes to their own store (host routes by role).
        const _organizerResourceId = generatedContent.id;
        const _organizerPersist = typeof deps.handleConceptSpacePersist === 'function'
            ? (arrangement, key) => deps.handleConceptSpacePersist(arrangement, key, _organizerResourceId) : undefined;
        const _normalizedOrganizerViewBase = { ...generatedContent.data, ...organizerData };
        const _organizerViewData = isTeacherMode ? _normalizedOrganizerViewBase : organizerDataWithLearnerWork(_normalizedOrganizerViewBase, deps.organizerLearnerWork);
        const activityTypeByStructure = {
            'Flow Chart': 'pipeline', 'Process Flow / Sequence': 'pipeline',
            'T-Chart': 'tchart', 'Fishbone': 'fishbone', 'Cause and Effect': 'cesort',
            'Problem Solution': 'problemsolution', 'Key Concept Map': 'conceptmap', 'Mind Map': 'conceptmap',
            'Frayer Model': 'frayer', 'See-Think-Wonder': 'seethinkwonder', 'Story Map': 'storymap',
            'Structured Outline': 'outline', 'Claim-Evidence-Reasoning': 'outline',
        };
        const organizerActivityType = activityTypeByStructure[type] || null;
        // One resource, one truth: the activity type and its readiness contract
        // are both derived from the organizer as NORMALISED above, so a repaired
        // or defaulted structureType cannot make them disagree.
        const organizerResource = { ...generatedContent, data: organizerData };
        const _readinessFor = (activityType) => _liveReadinessFor(activityType, organizerResource);
        const organizerLaunchReadiness = organizerActivityType ? _readinessFor(organizerActivityType) : { ok: true };
        const liveStudent = !isTeacherMode && !!deps.activeSessionCode;
        const canJoin = activityType => !liveStudent || (deps.liveOrganizer?.type === activityType
            && String(deps.liveOrganizer.resourceId) === String(generatedContent.id));
        const showGameButton = !!organizerActivityType && canJoin(organizerActivityType);
        const _startOrganizerGame = async (activityType, startLocal, activityConfig = null) => {
            if (liveStudent) return canJoin(activityType) && deps.resumeLiveOrganizer?.(activityType);
            const readiness = _readinessFor(activityType);
            if (!readiness.ok) {
                if (typeof deps.addToast === 'function') deps.addToast(readiness.message || _vrCopy(t, 'organizer.setup_incomplete', 'Finish setting up this organizer before starting the activity.'), 'info');
                return false;
            }
            // Keep launch errors visible and only open the teacher preview after delivery succeeds.
            if (isTeacherMode && deps.activeSessionCode) {
                const result = await _broadcastInteractiveOrganizer(activityType, activityConfig);
                if (!result?.ok) return false;
            }
            startLocal();
            return true;
        };
        // Every Play-Sort-Game control shares one description and, when needed,
        // the exact repair guidance returned by the authoritative launch contract.
        const localPractice = {
            pipeline: setIsPipelinePlaying, tchart: setIsTChartPlaying, cesort: setIsCESortPlaying,
            conceptmap: setIsConceptMapSortPlaying, outline: setIsOutlineSortPlaying,
            fishbone: setIsFishboneSortPlaying, problemsolution: setIsProblemSolutionSortPlaying,
            frayer: setIsFrayerSortPlaying, seethinkwonder: setIsSeeThinkWonderSortPlaying, storymap: setIsStoryMapSortPlaying,
        }[organizerActivityType];
        const renderGameButtonHint = () => (
            <>
                {isTeacherMode && deps.activeSessionCode && localPractice && <button type="button" disabled={!organizerLaunchReadiness.ok} onClick={() => localPractice(true)} className="me-2 min-h-11 rounded-full border border-indigo-500 bg-white px-4 text-sm font-bold text-indigo-800 disabled:opacity-50">{_alloW2T("renderers.ui.practice_activity", "Practice activity")}</button>}
                <p id="game-btn-hint" className="sr-only">
                    {t('games.button_hint') || 'Practice what you just learned with a quick drag-and-drop sorting game. Keyboard friendly: press Enter to select an item, then choose a destination.'}
                </p>
                {!organizerLaunchReadiness.ok && (
                    <p id="game-btn-readiness" role="status" className="max-w-sm rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-bold text-amber-900">
                        {organizerLaunchReadiness.message}
                    </p>
                )}
            </>
        );
        const _outlineHasText = (val) => typeof val === 'string' && val.trim().length > 0;
        const hasOrganizerTranslations = Boolean(
            _outlineHasText(main_en) ||
            (Array.isArray(branches) && branches.some((b) =>
                b && (
                    _outlineHasText(b.title_en) ||
                    (Array.isArray(b.items_en) && b.items_en.some(_outlineHasText)) ||
                    (Array.isArray(b.items) && b.items.some((it) => it && typeof it === 'object' && _outlineHasText(it.text_en)))
                )
            ))
        );
        const primaryLangLabel = leveledTextLanguage || t('languages.english') || 'English';
        const translationLangLabel = (
            (generatedContent?.outline && typeof generatedContent.outline.translationLanguage === 'string' && generatedContent.outline.translationLanguage.trim()) ||
            (typeof generatedContent?.translationLanguage === 'string' && generatedContent.translationLanguage.trim()) ||
            t('languages.english') ||
            'English'
        );
        const outlineAudio = deps.outlineAudio || null;
        const outlineAudioData = deps.outlineAudioData || null;
        const _isOutlineKaraokeActive = (groupKey) => Boolean(outlineAudio && outlineAudio.isPlaying && outlineAudio.activeGroupKey === groupKey);
        const _speakOutlineGroup = (groupKey, fallbackSpoken) => {
            if (outlineAudio && outlineAudioData && outlineAudioData.firstIndexByGroup && outlineAudioData.firstIndexByGroup[groupKey] !== undefined && typeof outlineAudio.playFromGroup === 'function') {
                outlineAudio.playFromGroup(groupKey);
                return;
            }
            _vrSpeakBranch(fallbackSpoken);
        };
        const hideOutlineTranslationsForStudents = generatedContent?.data?.deliverySettings?.hideTranslations === true;
        const outlineTranslationsLocked = hideOutlineTranslationsForStudents && !isTeacherMode;
        const _stripOutlineTranslations = (value) => {
            if (Array.isArray(value)) return value.map(_stripOutlineTranslations);
            if (!value || typeof value !== 'object') return value;
            return Object.fromEntries(
                Object.entries(value)
                    .filter(([k]) => !/_en$/.test(k) && k !== 'trans' && k !== 'titleEn')
                    .map(([k, v]) => [k, _stripOutlineTranslations(v)])
            );
        };
        const rawOutlineLangMode = outlineTranslationMode === 'english' ? 'translation' : (outlineTranslationMode || 'bilingual');
        const effectiveOutlineLangMode = outlineTranslationsLocked
            ? 'target'
            : ((rawOutlineLangMode === 'translation' && !hasOrganizerTranslations) ? 'bilingual' : rawOutlineLangMode);
        const outlineShowTranslationOnly = !isEditingOutline && !outlineTranslationsLocked && hasOrganizerTranslations && effectiveOutlineLangMode === 'translation';
        const outlineShowSubTranslation = !isEditingOutline && !outlineTranslationsLocked && hasOrganizerTranslations && effectiveOutlineLangMode === 'bilingual';
        const resolveOutlineText = (primary, translated) => (outlineShowTranslationOnly && _outlineHasText(translated)) ? translated : primary;
        const resolveOutlineSub = (translated) => (outlineShowSubTranslation && _outlineHasText(translated)) ? translated : '';
        const showOutlineLangSelect = Boolean(
            !outlineTranslationsLocked &&
            typeof setOutlineTranslationMode === 'function' &&
            (hasOrganizerTranslations || (leveledTextLanguage && leveledTextLanguage !== 'English'))
        );
        const renderOutlineLockedBadge = () => (
            isTeacherMode && !isEditingOutline && hideOutlineTranslationsForStudents ? (
                <span data-outline-translations-locked="true" className="inline-flex items-center gap-1 rounded-full border border-violet-300 bg-violet-50 px-2.5 py-1 text-xs font-bold text-violet-900">
                    {_vrCopy(t, 'quiz.ui.translations_hidden_from_students', 'Translations hidden from students')}
                </span>
            ) : null
        );
        const renderOutlineLangSelect = () => {
            if (!showOutlineLangSelect) return null;
            return (
                <select
                    aria-label={t('common.selection') || 'Language display'}
                    data-outline-translation-mode="true"
                    value={effectiveOutlineLangMode}
                    onChange={(e) => setOutlineTranslationMode(e.target.value)}
                    className="min-h-11 text-xs border border-indigo-200 rounded-full px-3 py-2 bg-white text-indigo-700 font-bold focus:ring-2 focus:ring-indigo-200 shadow-sm cursor-pointer"
                >
                    <option value="bilingual">{primaryLangLabel} + {translationLangLabel}</option>
                    <option value="target">{primaryLangLabel} {_alloW2T("renderers.ui.only", "Only")}</option>
                    {hasOrganizerTranslations && (
                        <option value="translation">{translationLangLabel} {_alloW2T("renderers.ui.only", "Only")}</option>
                    )}
                </select>
            );
        };
        const renderMainTitle = ({ hideLangSelect = false } = {}) => {
            const displayMain = resolveOutlineText(main, main_en);
            const subMain = resolveOutlineSub(main_en);
            return (
             <div className="text-center mb-8">
                {!hideLangSelect && (showOutlineLangSelect || (isTeacherMode && hideOutlineTranslationsForStudents)) && !isEditingOutline && (
                    <div className="flex flex-wrap items-center justify-center gap-2 mb-3 no-print">
                        {renderOutlineLockedBadge()}
                        {renderOutlineLangSelect()}
                    </div>
                )}
                {isEditingOutline ? (
                    <div className="flex flex-col gap-2 max-w-md mx-auto">
                        {isTeacherMode && typeof handleOutlineChange === 'function' && (hasOrganizerTranslations || hideOutlineTranslationsForStudents) && (
                            <div data-outline-delivery-settings className="bg-violet-50 border border-violet-200 rounded-xl p-3 text-start space-y-1">
                                <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-800 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        data-outline-hide-translations-toggle
                                        aria-describedby="outline-hide-translations-help"
                                        checked={hideOutlineTranslationsForStudents}
                                        onChange={(e) => handleOutlineChange(null, 'deliverySettings', { hideTranslations: e.target.checked })}
                                    />
                                    {_vrCopy(t, 'quiz.ui.hide_translations_from_students', 'Hide translations from students')}
                                </label>
                                <p id="outline-hide-translations-help" className="text-xs text-slate-700">
                                    {_vrCopy(t, 'scaffolds.hide_translations_from_students_help', 'Students cannot turn translations on, including in student copies you print or download. Leave this off if a student relies on translations. If you have already shared this resource, share it again.')}
                                </p>
                            </div>
                        )}
                        <input aria-label={t('common.enter_main')}
                            value={main}
                            onChange={(e) => handleOutlineChange(null, 'main', e.target.value)}
                            placeholder={t('outline.placeholder_main_title') || 'Topic or organizer title...'}
                            className="text-2xl font-black text-center text-slate-800 bg-white border border-indigo-200 rounded p-1 focus:ring-2 focus:ring-indigo-400 w-full"
                        />
                        {(main_en || leveledTextLanguage !== 'English') && (
                            <input aria-label={t('common.common_placeholder_translation')}
                                value={main_en || ''}
                                onChange={(e) => handleOutlineChange(null, 'main', e.target.value, null, true)}
                                className="text-sm text-center text-slate-600 bg-white border border-slate-400 rounded p-1 focus:ring-2 focus:ring-indigo-400 w-full"
                                placeholder={t('common.placeholder_translation')}
                            />
                        )}
                        <div className="flex justify-center pt-1">
                            <button
                                type="button"
                                data-outline-add-branch="true"
                                onClick={() => handleOutlineChange(null, 'add-branch', '')}
                                className="inline-flex min-h-11 items-center gap-1 rounded-full border border-indigo-300 bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-800 hover:bg-indigo-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                            >
                                <Plus size={13} aria-hidden="true" /> {t('outline.add_section') || 'Add section'}
                            </button>
                        </div>
                    </div>
                ) : (
                    <div data-karaoke-active={_isOutlineKaraokeActive('main') ? 'true' : undefined} className={`inline-block rounded-xl transition-colors motion-reduce:transition-none ${_isOutlineKaraokeActive('main') ? 'bg-amber-100/80 ring-2 ring-amber-400 px-3 py-1' : ''}`}>
                        <h3 className="text-2xl font-black text-slate-800">{displayMain}</h3>
                        {subMain && <p className="text-sm text-slate-600 italic">({subMain})</p>}
                    </div>
                )}
             </div>
            );
        };
        const renderOrganizerFallback = (title, description, detail = '') => (
            <div className="max-w-2xl mx-auto px-4 py-8">
                {renderMainTitle()}
                <div role="status" className="bg-amber-50 border-2 border-amber-200 rounded-2xl p-6 text-center">
                    <h3 className="text-lg font-black text-amber-900 mb-2">{title}</h3>
                    <p className="text-sm text-amber-800">{description}</p>
                    {detail && <p className="text-xs text-amber-700 mt-3">{detail}</p>}
                </div>
            </div>
        );
        const renderBranchItem = ({ branch, bIdx, minimal = false, colorClass = "bg-white", key } = {}) => (
            <div key={key !== undefined ? key : bIdx} className={`${colorClass} p-5 rounded-2xl border-2 shadow-sm transition-all h-full ${bIdx % 2 === 0 ? 'border-indigo-100' : 'border-teal-100'} ${minimal ? 'p-3' : ''} hover:shadow-md relative z-10`}>
                <div className="mb-3 pb-2 border-b border-black/5">
                     {isEditingOutline ? (
                         <div className="flex flex-col gap-1">
                             <div className="flex items-center gap-1">
                               <input aria-label={t('common.enter_branch')}
                                  value={branch.title}
                                  onChange={(e) => handleOutlineChange(bIdx, 'title', e.target.value)}
                                  className="font-bold text-lg text-indigo-900 flex-1 min-w-0 bg-transparent border-b border-dashed border-indigo-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 rounded px-1"
                               />
                               {Array.isArray(branches) && branches.length > 1 && (
                                 <button
                                   type="button"
                                   data-outline-remove-branch={bIdx}
                                   onClick={() => handleOutlineChange(bIdx, 'remove-branch')}
                                   aria-label={(t('outline.remove_section') || 'Remove section') + (branch.title ? ': ' + branch.title : '')}
                                   title={t('outline.remove_section') || 'Remove section'}
                                   className="shrink-0 inline-flex min-h-11 min-w-11 items-center justify-center rounded-md text-slate-600 hover:bg-rose-50 hover:text-rose-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600"
                                 >
                                   <X size={14} aria-hidden="true" />
                                 </button>
                               )}
                             </div>
                             {(branch.title_en || leveledTextLanguage !== 'English') && (
                                 <input aria-label={t('common.common_placeholder_title_trans')}
                                    value={branch.title_en || ''}
                                    onChange={(e) => handleOutlineChange(bIdx, 'title', e.target.value, null, true)}
                                    className="text-xs text-slate-600 w-full bg-transparent border-b border-dashed border-slate-200 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-200 rounded px-1"
                                    placeholder={t('common.placeholder_title_trans')}
                                 />
                             )}
                         </div>
                     ) : (
                         <>
                             <div data-karaoke-active={_isOutlineKaraokeActive('branch:' + bIdx) ? 'true' : undefined} className={`flex items-start justify-between gap-2 rounded-lg transition-colors motion-reduce:transition-none ${_isOutlineKaraokeActive('branch:' + bIdx) ? 'bg-amber-100/80 ring-2 ring-amber-400 px-2 py-1 -mx-2' : ''}`}>
                               <h4 className="font-bold text-lg text-indigo-900">{_bt(resolveOutlineText(branch.title, branch.title_en))}</h4>
                               <button
                                 type="button"
                                 data-outline-branch-listen={bIdx}
                                 onClick={() => {
                                   const spokenTitle = resolveOutlineText(branch.title, branch.title_en);
                                   const spokenItems = Array.isArray(branch.items)
                                     ? branch.items.map((it, idx) => resolveOutlineText(it, branch.items_en?.[idx]))
                                     : [];
                                   const spoken = [spokenTitle, ...spokenItems].filter(Boolean).join('. ').replace(/\s+/g, ' ').trim();
                                   _speakOutlineGroup('branch:' + bIdx, spoken);
                                 }}
                                 aria-label={(t('common.listen') || 'Listen') + (resolveOutlineText(branch.title, branch.title_en) ? ': ' + resolveOutlineText(branch.title, branch.title_en) : '')}
                                 title={t('a11y.read_aloud') || 'Listen'}
                                 className="no-print shrink-0 inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                               ><span aria-hidden="true">🔊</span><span>{t('common.listen') || 'Listen'}</span></button>
                             </div>
                             {resolveOutlineSub(branch.title_en) && <p className="text-xs text-slate-600 italic">({_bt(resolveOutlineSub(branch.title_en))})</p>}
                         </>
                     )}
                </div>
                <ul className="space-y-2">
                    {branch.items && branch.items.map((item, iIdx) => (
                        <li key={iIdx} data-karaoke-active={_isOutlineKaraokeActive('branch:' + bIdx + ':item:' + iIdx) ? 'true' : undefined} className={`flex items-start gap-2 text-sm text-slate-700 rounded-md transition-colors motion-reduce:transition-none ${_isOutlineKaraokeActive('branch:' + bIdx + ':item:' + iIdx) ? 'bg-amber-100/80 ring-2 ring-amber-400 px-2 py-1 -mx-2' : ''}`}>
                            <div className={`w-1.5 h-1.5 rounded-full mt-1.5 shrink-0 ${bIdx % 2 === 0 ? 'bg-indigo-400' : 'bg-teal-400'}`}></div>
                            <div className="w-full">
                                {isEditingOutline ? (
                                    <div className="flex flex-col gap-1">
                                        <div className="flex items-center gap-1">
                                          <input aria-label={t('common.enter_item')}
                                              value={item}
                                              onChange={(e) => handleOutlineChange(bIdx, 'item', e.target.value, iIdx)}
                                              className="flex-1 min-w-0 bg-white/50 rounded px-2 py-1 focus:ring-2 focus:ring-indigo-300 border border-transparent focus:border-indigo-200"
                                          />
                                          <button
                                            type="button"
                                            data-outline-remove-item={`${bIdx}-${iIdx}`}
                                            onClick={() => handleOutlineChange(bIdx, 'remove-item', null, iIdx)}
                                            aria-label={(t('outline.remove_item') || 'Remove item') + ' ' + (iIdx + 1)}
                                            title={t('outline.remove_item') || 'Remove item'}
                                            className="shrink-0 inline-flex min-h-11 min-w-11 items-center justify-center rounded text-slate-600 hover:bg-rose-50 hover:text-rose-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600"
                                          >
                                            <X size={12} aria-hidden="true" />
                                          </button>
                                        </div>
                                        {(branch.items_en?.[iIdx] || leveledTextLanguage !== 'English') && (
                                            <input aria-label={t('common.common_placeholder_item_trans')}
                                                value={branch.items_en?.[iIdx] || ''}
                                                onChange={(e) => handleOutlineChange(bIdx, 'item', e.target.value, iIdx, true)}
                                                className="w-full bg-white/50 rounded px-2 py-0.5 text-xs text-slate-600 italic focus:ring-2 focus:ring-indigo-300"
                                                placeholder={t('common.placeholder_item_trans')}
                                            />
                                        )}
                                    </div>
                                ) : (
                                    <>
                                        <span>{_bt(resolveOutlineText(item, branch.items_en?.[iIdx]))}</span>
                                        {resolveOutlineSub(branch.items_en?.[iIdx]) && <div className="text-xs text-slate-600 italic">({_bt(resolveOutlineSub(branch.items_en?.[iIdx]))})</div>}
                                    </>
                                )}
                            </div>
                        </li>
                    ))}
                </ul>
                {isEditingOutline && (
                    <button
                        type="button"
                        data-outline-add-item={bIdx}
                        onClick={() => handleOutlineChange(bIdx, 'add-item', '')}
                        className="mt-3 inline-flex min-h-11 items-center gap-1 rounded-lg border border-dashed border-indigo-300 bg-indigo-50/50 px-3 py-1.5 text-xs font-bold text-indigo-700 hover:bg-indigo-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                    >
                        <Plus size={12} aria-hidden="true" /> {t('outline.add_item') || 'Add item'}
                    </button>
                )}
            </div>
        );
        if (type === 'Flow Chart' || type === 'Process Flow / Sequence') {
            if (isPipelinePlaying || (isInteractivePipeline && !isTeacherMode)) {
                const stepData = branches.map(branch => ({
                    title: branch.title,
                    items: branch.items || [],
                    connections: branch.connections || [],
                    connectsTo: (branch.connections || []).map(connection => connection.target),
                }));
                return (
                    <ErrorBoundary fallbackMessage="Pipeline Builder encountered an error.">
                        <PipelineBuilderGame
                            data={{ steps: stepData }}
                            onClose={closePipeline}
                            playSound={playSound}
                            topicTitle={main || ''}
                            onScoreUpdate={handleGameScoreUpdate}
                            onGameComplete={handleGameCompletion}
                        />
                    </ErrorBoundary>
                );
            }
            return (
                <div className="mx-auto max-w-7xl">
                    {showGameButton && (
                      <div className="mb-4 flex justify-center">
                        {renderGameButtonHint()}
                        <button type="button"
                          onClick={() => _startOrganizerGame('pipeline', () => setIsPipelinePlaying(true))}
                          disabled={!organizerLaunchReadiness.ok}
                          className="flex items-center gap-2 rounded-full bg-gradient-to-r from-indigo-600 to-purple-600 px-5 py-2 text-sm font-bold text-white shadow-md transition-all hover:scale-105 hover:shadow-lg motion-safe:animate-[pulse_3s_ease-in-out_infinite] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:scale-100"
                          aria-describedby={organizerLaunchReadiness.ok ? 'game-btn-hint' : 'game-btn-hint game-btn-readiness'}
                        >
                          <Gamepad2 size={16} /> {isTeacherMode && deps.activeSessionCode ? _alloW2T("renderers.ui.start_activity_for_students", "Start activity for students") : _alloW2T("renderers.ui.practice_activity", "Practice activity")}
                        </button>
                        {renderLiveOrganizerStatus("pipeline")}
                      </div>
                    )}
                    {renderMainTitle()}
                    {React.createElement(FlowTopologyBoard, {
                      branches,
                      t,
                      isEditingOutline,
                      handleOutlineChange,
                      leveledTextLanguage,
                      topicTitle: main,
                      resolveOutlineText,
                      resolveOutlineSub,
                      isOutlineKaraokeActive: _isOutlineKaraokeActive,
                      speakOutlineGroup: _speakOutlineGroup,
                    })}
                </div>
            );
        }
        if (type === 'Venn Diagram') {
            // Defensive fallback: AI sometimes returns malformed output (fewer than 3 branches).
            // Venn requires Set A + Set B + Shared — anything less makes the diagram nonsensical.
            if (!Array.isArray(branches) || branches.length < 3) {
                if (isEditingOutline) {
                    return (
                        <div className="max-w-5xl mx-auto px-4 py-6">
                            {renderMainTitle()}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {(Array.isArray(branches) ? branches : []).map((b, i) => renderBranchItem({ key: i, branch: b, bIdx: i }))}
                            </div>
                        </div>
                    );
                }
                return (
                    <div className="max-w-2xl mx-auto px-4 py-8">
                        <div className="bg-amber-50 border-2 border-amber-200 rounded-2xl p-6 text-center">
                            <h3 className="text-lg font-black text-amber-800 mb-2">{t('outline.venn_fallback_title') || 'This concept did not produce a complete Venn diagram'}</h3>
                            <p className="text-sm text-amber-700">{t('outline.venn_fallback_desc') || 'Venn diagrams need two distinct categories plus their shared traits. Try regenerating, or pick a different organizer type.'}</p>
                        </div>
                    </div>
                );
            }
            const setA = branches[0] || { title: _alloW2T("renderers.ui.set_a", "Set A"), items: [] };
            const setB = branches[1] || { title: _alloW2T("renderers.ui.set_b", "Set B"), items: [] };
            const shared = branches[2] || { title: _alloW2T("renderers.ui.shared_overlap", "Shared / Overlap"), items: [] };
            const vennSetA = Array.isArray(vennGameData?.setA) ? vennGameData.setA : [];
            const vennSetB = Array.isArray(vennGameData?.setB) ? vennGameData.setB : [];
            const vennShared = Array.isArray(vennGameData?.shared) ? vennGameData.shared : [];
            const vennItemCount = vennSetA.length + vennSetB.length + vennShared.length;
            const isVennGameReady = vennSetA.length > 0
                && vennSetB.length > 0
                && vennShared.length > 0
                && vennItemCount >= 4;
            const isNonEnglish = leveledTextLanguage !== 'English' || hasOrganizerTranslations;
            const showEnglish = !isNonEnglish || effectiveOutlineLangMode !== 'target';
            const renderVennItems = (items, items_en, branchIndex) => {
                return (isEditingOutline ? items : items.slice(0, 5)).map((it, i) => {
                    const vennItemActive = _isOutlineKaraokeActive('branch:' + branchIndex + ':item:' + i);
                    return (
                    <li key={i} data-karaoke-active={vennItemActive ? 'true' : undefined} className={`rounded-md transition-colors motion-reduce:transition-none ${vennItemActive ? 'bg-amber-100/80 ring-2 ring-amber-400 px-1.5 py-0.5' : ''}`}>
                        {isEditingOutline ? (
                             <div className="flex flex-col gap-1 mb-2">
                                 <div className="flex items-center gap-1">
                                     <input aria-label={t('common.enter_it')}
                                         value={it}
                                         onChange={(e) => handleOutlineChange(branchIndex, 'item', e.target.value, i)}
                                         onClick={(e) => e.stopPropagation()}
                                         className="flex-1 min-w-0 bg-white/50 rounded px-2 py-1 focus:ring-2 focus:ring-indigo-300 border border-transparent focus:border-indigo-200 text-xs font-bold"
                                     />
                                     <button
                                         type="button"
                                         data-outline-remove-item={`${branchIndex}-${i}`}
                                         onClick={(e) => { e.stopPropagation(); handleOutlineChange(branchIndex, 'remove-item', null, i); }}
                                         aria-label={(t('outline.remove_item') || 'Remove item') + ' ' + (i + 1)}
                                         title={t('outline.remove_item') || 'Remove item'}
                                         className="shrink-0 inline-flex min-h-11 min-w-11 items-center justify-center rounded-md text-slate-600 hover:bg-rose-50 hover:text-rose-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600"
                                     >
                                         <X size={12} aria-hidden="true" />
                                     </button>
                                 </div>
                                 {isNonEnglish && (items_en?.[i] !== undefined || leveledTextLanguage !== 'English') && (
                                     <input aria-label={t('common.enter_items_en')}
                                         value={items_en?.[i] || ''}
                                         onChange={(e) => handleOutlineChange(branchIndex, 'item', e.target.value, i, true)}
                                         onClick={(e) => e.stopPropagation()}
                                         className="w-full bg-white/50 rounded px-2 py-0.5 text-[0.8em] opacity-80 font-normal focus:ring-2 focus:ring-indigo-300 border border-transparent focus:border-indigo-200"
                                         placeholder={t('common.placeholder_item_trans')}
                                     />
                                 )}
                             </div>
                        ) : (
                            <><span aria-hidden="true">•</span> {resolveOutlineText(it, items_en?.[i])}
                            {resolveOutlineSub(items_en?.[i]) && (
                                <div className="text-[0.8em] opacity-80 font-normal mt-0.5">
                                    ({resolveOutlineSub(items_en?.[i])})
                                </div>
                            )}
                            </>
                        )}
                    </li>
                    );
                });
            };
            const renderVennTitle = (title, title_en, branchIndex) => {
                const vennBranch = branches[branchIndex] || {};
                const vennTitleActive = _isOutlineKaraokeActive('branch:' + branchIndex);
                return (
                <>
                    {isEditingOutline ? (
                        <div className="flex flex-col gap-1 min-w-[120px]">
                            <input aria-label={t('common.enter_title')}
                                value={title}
                                onChange={(e) => handleOutlineChange(branchIndex, 'title', e.target.value)}
                                onClick={(e) => e.stopPropagation()}
                                className="font-black text-center bg-transparent border-b border-dashed border-indigo-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 rounded px-1 w-full"
                            />
                            {isNonEnglish && (title_en !== undefined || leveledTextLanguage !== 'English') && (
                                <input aria-label={t('common.common_placeholder_title_trans')}
                                    value={title_en || ''}
                                    onChange={(e) => handleOutlineChange(branchIndex, 'title', e.target.value, null, true)}
                                    onClick={(e) => e.stopPropagation()}
                                    className="text-[0.6em] text-center opacity-80 font-normal uppercase tracking-normal bg-transparent border-b border-dashed border-slate-200 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-200 rounded px-1 w-full"
                                    placeholder={t('common.placeholder_title_trans')}
                                />
                            )}
                        </div>
                    ) : (
                        <div data-karaoke-active={vennTitleActive ? 'true' : undefined} className={`inline-flex flex-col items-center gap-1 rounded-lg transition-colors motion-reduce:transition-none ${vennTitleActive ? 'bg-amber-100/80 ring-2 ring-amber-400 px-2 py-0.5' : ''}`}>
                            <div className="inline-flex items-center justify-center gap-1.5">
                                <span>{resolveOutlineText(title, title_en)}</span>
                                <button
                                    type="button"
                                    data-outline-branch-listen={branchIndex}
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        const spokenTitle = resolveOutlineText(title, title_en);
                                        const spokenItems = Array.isArray(vennBranch.items)
                                            ? vennBranch.items.map((it, idx) => resolveOutlineText(it, vennBranch.items_en?.[idx]))
                                            : [];
                                        const spoken = [spokenTitle, ...spokenItems].filter(Boolean).join('. ').replace(/\s+/g, ' ').trim();
                                        _speakOutlineGroup('branch:' + branchIndex, spoken);
                                    }}
                                    aria-label={(t('common.listen') || 'Listen') + (resolveOutlineText(title, title_en) ? ': ' + resolveOutlineText(title, title_en) : '')}
                                    title={t('a11y.read_aloud') || 'Listen'}
                                    className="no-print shrink-0 min-h-11 min-w-11 inline-flex items-center justify-center rounded-md border border-slate-200 bg-white/90 px-2 py-1 text-xs font-semibold normal-case tracking-normal text-indigo-700 hover:bg-indigo-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                                ><span aria-hidden="true">🔊</span></button>
                            </div>
                            {resolveOutlineSub(title_en) && (
                                <div className="text-[0.6em] opacity-80 font-normal uppercase tracking-normal">
                                    ({resolveOutlineSub(title_en)})
                                </div>
                            )}
                        </div>
                    )}
                </>
                );
            };
            if (isVennPlaying || (isInteractiveVenn && !isTeacherMode)) {
                const rawVennTitles = { setA: { text: setA.title, trans: setA.title_en }, setB: { text: setB.title, trans: setB.title_en } };
                const vennTitles = outlineTranslationsLocked ? _stripOutlineTranslations(rawVennTitles) : rawVennTitles;
                const safeVennGameData = outlineTranslationsLocked ? _stripOutlineTranslations(vennGameData) : vennGameData;
                return (
                    <ErrorBoundary fallbackMessage="Venn Game encountered an error.">
                        <VennGame
                            data={safeVennGameData}
                            onClose={closeVenn}
                            playSound={playSound}
                            titles={vennTitles}
                            primaryLanguage={leveledTextLanguage}
                            onScoreUpdate={handleGameScoreUpdate}
                            onGameComplete={handleGameCompletion}
                        />
                    </ErrorBoundary>
                );
            }
            if (isInteractiveVenn) {
                const showVennSetupTrans = hasOrganizerTranslations || (leveledTextLanguage && leveledTextLanguage !== 'English');
                const vennSetupCols = [
                    {
                        key: 'setA',
                        title: setA.title,
                        titleEn: setA.title_en,
                        boxCls: 'bg-rose-50 border-rose-200',
                        headCls: 'text-rose-800',
                        inputCls: 'border-rose-200 focus:ring-rose-400',
                        addBtnCls: 'bg-rose-200 hover:bg-rose-300 text-rose-800 focus-visible:ring-rose-600',
                        cardCls: 'border-rose-100',
                        rmBtnCls: 'text-rose-700 hover:text-rose-500 focus-visible:ring-rose-600',
                        emptyCls: 'text-rose-700',
                    },
                    {
                        key: 'shared',
                        title: shared.title || _alloW2T("renderers.ui.shared", "Shared"),
                        titleEn: shared.title_en,
                        boxCls: 'bg-purple-50 border-purple-200',
                        headCls: 'text-purple-800',
                        inputCls: 'border-purple-200 focus:ring-purple-400',
                        addBtnCls: 'bg-purple-200 hover:bg-purple-300 text-purple-800 focus-visible:ring-purple-600',
                        cardCls: 'border-purple-100',
                        rmBtnCls: 'text-purple-700 hover:text-purple-500 focus-visible:ring-purple-600',
                        emptyCls: 'text-purple-700',
                    },
                    {
                        key: 'setB',
                        title: setB.title,
                        titleEn: setB.title_en,
                        boxCls: 'bg-blue-50 border-blue-200',
                        headCls: 'text-blue-800',
                        inputCls: 'border-blue-200 focus:ring-blue-400',
                        addBtnCls: 'bg-blue-200 hover:bg-blue-300 text-blue-800 focus-visible:ring-blue-600',
                        cardCls: 'border-blue-100',
                        rmBtnCls: 'text-blue-700 hover:text-blue-500 focus-visible:ring-blue-600',
                        emptyCls: 'text-blue-700',
                    },
                ];
                return (
                    <div className="max-w-4xl mx-auto animate-in motion-reduce:animate-none fade-in slide-in-from-bottom-4">
                        <div className="text-center mb-8">
                            <h3 className="text-2xl font-black text-indigo-900 flex items-center justify-center gap-2">
                                <Layout size={24} className="text-purple-500"/> {t('concept_map.venn.setup_title')}
                            </h3>
                            <p className="text-slate-600 text-sm">{t('concept_map.venn.setup_desc')}</p>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                            {vennSetupCols.map((col) => {
                                const colItems = Array.isArray(vennGameData[col.key]) ? vennGameData[col.key] : [];
                                const transKey = `${col.key}_en`;
                                const onAddEnter = (e) => {
                                    if (e.key === 'Enter' && !e.isComposing && !e.nativeEvent?.isComposing && e.keyCode !== 229 && !e.ctrlKey && !e.metaKey && !e.altKey) {
                                        handleAddVennItem(col.key);
                                    }
                                };
                                return (
                                    <div key={col.key} className={`${col.boxCls} rounded-xl border-2 p-4 flex flex-col`}>
                                        <h4 className={`font-bold ${col.headCls} mb-3 text-center uppercase tracking-wider`}>
                                            {col.title}
                                            {showVennSetupTrans && col.titleEn && (
                                                <div className="text-xs font-normal italic normal-case tracking-normal opacity-80">({col.titleEn})</div>
                                            )}
                                        </h4>
                                        <div className="flex gap-2 mb-3 items-start">
                                            <div className="flex-grow flex flex-col gap-1.5 min-w-0">
                                                <input aria-label={t('common.enter_venn_inputs')}
                                                    type="text"
                                                    value={vennInputs[col.key] || ''}
                                                    onChange={(e) => setVennInputs({ ...vennInputs, [col.key]: e.target.value })}
                                                    onKeyDown={onAddEnter}
                                                    placeholder={t('concept_map.venn.add_item_placeholder')}
                                                    className={`w-full text-xs p-2 rounded border bg-white ${col.inputCls} focus:ring-2`}
                                                />
                                                {showVennSetupTrans && (
                                                    <input
                                                        aria-label={`${t('common.placeholder_translation') || 'Translation'} (${translationLangLabel})`}
                                                        type="text"
                                                        value={vennInputs[transKey] || ''}
                                                        onChange={(e) => setVennInputs({ ...vennInputs, [transKey]: e.target.value })}
                                                        onKeyDown={onAddEnter}
                                                        placeholder={`${translationLangLabel} (${t('common.optional') || 'optional'})`}
                                                        className={`w-full text-xs italic px-2 py-1.5 rounded border bg-white/90 text-slate-600 ${col.inputCls} focus:ring-2`}
                                                    />
                                                )}
                                            </div>
                                            <button type="button" onClick={() => handleAddVennItem(col.key)} className={`min-h-11 min-w-11 shrink-0 ${col.addBtnCls} p-2 rounded transition-colors focus-visible:ring-2 focus-visible:ring-offset-2`} aria-label={`${t('common.add')}: ${col.title}`}><Plus size={14}/></button>
                                        </div>
                                        <div className="space-y-2 flex-grow overflow-y-auto max-h-72 custom-scrollbar pe-1">
                                            {colItems.map((item, i) => {
                                                const itemTextVal = typeof item === 'object' ? (item?.text || '') : String(item || '');
                                                const itemTransVal = typeof item === 'object' ? (item?.translation || '') : '';
                                                return (
                                                    <div key={i} className={`bg-white p-2 rounded shadow-sm border ${col.cardCls} text-xs flex justify-between items-start gap-1.5 group`}>
                                                        {typeof handleUpdateVennItem === 'function' ? (
                                                            <div className="flex-1 min-w-0 flex flex-col gap-1">
                                                                <input
                                                                    type="text"
                                                                    data-venn-setup-item={`${col.key}-${i}`}
                                                                    aria-label={`${col.title} ${t('common.enter_item') || 'item'} ${i + 1}`}
                                                                    value={itemTextVal}
                                                                    onChange={(e) => handleUpdateVennItem(col.key, i, 'text', e.target.value)}
                                                                    className="w-full text-xs font-medium text-slate-800 bg-transparent border-b border-transparent hover:border-slate-200 focus:border-indigo-400 focus:bg-slate-50 rounded px-1 py-0.5 focus:outline-none focus:ring-2 focus:ring-indigo-300"
                                                                />
                                                                {showVennSetupTrans && (
                                                                    <input
                                                                        type="text"
                                                                        data-venn-setup-item-en={`${col.key}-${i}`}
                                                                        aria-label={`${col.title} ${translationLangLabel} ${i + 1}`}
                                                                        value={itemTransVal}
                                                                        onChange={(e) => handleUpdateVennItem(col.key, i, 'translation', e.target.value)}
                                                                        placeholder={`${translationLangLabel} (${t('common.optional') || 'optional'})`}
                                                                        className="w-full text-xs italic text-slate-600 bg-transparent border-b border-dashed border-slate-200 focus:border-indigo-400 focus:bg-slate-50 rounded px-1 py-0.5 focus:outline-none focus:ring-2 focus:ring-indigo-300"
                                                                    />
                                                                )}
                                                            </div>
                                                        ) : (
                                                            <span>{itemTextVal}</span>
                                                        )}
                                                        <button type="button" onClick={() => handleRemoveVennItem(col.key, i)} className={`min-h-11 min-w-11 shrink-0 ${col.rmBtnCls} opacity-70 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity rounded focus-visible:ring-2 focus-visible:ring-offset-2`} aria-label={`${t('common.remove')}: ${itemTextVal}`}><X size={12}/></button>
                                                    </div>
                                                );
                                            })}
                                            {colItems.length === 0 && <p className={`text-xs ${col.emptyCls} italic text-center`}>{t('concept_sort.no_items')}</p>}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                        <div className="mb-4 flex justify-center">{renderLiveOrganizerStatus("venn")}</div>
                        <button type="button"
                            aria-label={isTeacherMode && deps.activeSessionCode ? _alloW2T("renderers.ui.start_activity_for_students", "Start activity for students") : _alloW2T("renderers.ui.practice_activity", "Practice activity")}
                            disabled={!isVennGameReady}
                            aria-describedby={!isVennGameReady ? 'venn-game-readiness' : undefined}
                            className="w-full py-4 bg-indigo-600 text-white rounded-xl font-black text-xl shadow-lg hover:bg-indigo-700 hover:scale-[1.02] transition-all flex items-center justify-center gap-2 disabled:bg-slate-400 disabled:cursor-not-allowed disabled:hover:scale-100"
                            onClick={() => {
                                if (!isVennGameReady) return;
                                _startOrganizerGame('venn', handleSetIsVennPlayingToTrue, { gameData: vennGameData });
                            }}
                        >
                            <Gamepad2 size={24} className="fill-current text-yellow-300"/> {isTeacherMode && deps.activeSessionCode ? _alloW2T("renderers.ui.start_activity_for_students", "Start activity for students") : _alloW2T("renderers.ui.practice_activity", "Practice activity")}
                        </button>
                        {!isVennGameReady && (
                            <p id="venn-game-readiness" role="status" className="mt-3 text-center text-sm font-bold text-amber-800">{_alloW2T("renderers.ui.add_at_least_one_card_to", "Add at least one card to each region and four cards total before starting the student activity.")}</p>
                        )}
                    </div>
                );
            }
            return (
                <div className="max-w-3xl mx-auto py-8">
                    <div className="flex justify-center mb-8 gap-3">
                         {canJoin('venn') && <button type="button"
                            data-venn-interactive-start
                            onClick={liveStudent ? () => deps.resumeLiveOrganizer?.('venn') : handleInitializeVenn}
                            className="flex items-center gap-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 px-4 py-2 rounded-full font-bold text-sm transition-colors border border-indigo-200 shadow-sm"
                        >
                             <Gamepad2 size={16}/> {t('concept_map.venn.interactive_mode')}
                         </button>}
                         {renderOutlineLockedBadge()}
                         {renderOutlineLangSelect()}
                    </div>
                    {renderMainTitle({ hideLangSelect: true })}
                    <div className="flex flex-col items-center space-y-[-40px]">
                        <div className="w-full max-w-lg z-10">
                             <div className="bg-blue-50 border-4 border-blue-200 rounded-[50px] p-10 pb-16 text-center shadow-sm relative">
                                 <h4 className="font-black text-blue-800 text-xl uppercase tracking-wider mb-3 bg-white/50 inline-block px-6 py-2 rounded-full">
                                     {renderVennTitle(setB.title, setB.title_en, 1)}
                                 </h4>
                                 <ul className="text-sm font-bold text-blue-900 space-y-2">
                                    {renderVennItems(setB.items, setB.items_en, 1)}
                                 </ul>
                                 {isEditingOutline && (
                                     <button
                                         type="button"
                                         data-outline-add-item={1}
                                         onClick={(e) => { e.stopPropagation(); handleOutlineChange(1, 'add-item', ''); }}
                                         className="mt-3 inline-flex min-h-11 items-center gap-1 rounded-full border border-dashed border-blue-300 bg-white/80 px-3 py-1.5 text-xs font-bold text-blue-800 hover:bg-blue-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                                     >
                                         <Plus size={12} aria-hidden="true" /> {t('outline.add_item') || 'Add item'}
                                     </button>
                                 )}
                             </div>
                        </div>
                        <div className="w-full max-w-md z-20">
                             <div className="bg-purple-50 border-4 border-purple-300 rounded-[60px] p-12 text-center shadow-xl transform hover:scale-105 transition-transform">
                                 <h4 className="font-black text-purple-800 text-sm uppercase tracking-wider mb-3 border-b-2 border-purple-200 pb-1 inline-block">
                                     {renderVennTitle(shared.title || "Shared", shared.title_en, 2)}
                                 </h4>
                                 <ul className="text-xs font-black text-purple-900 space-y-2">
                                    {renderVennItems(shared.items, shared.items_en, 2)}
                                 </ul>
                                 {isEditingOutline && (
                                     <button
                                         type="button"
                                         data-outline-add-item={2}
                                         onClick={(e) => { e.stopPropagation(); handleOutlineChange(2, 'add-item', ''); }}
                                         className="mt-3 inline-flex min-h-11 items-center gap-1 rounded-full border border-dashed border-purple-300 bg-white/80 px-3 py-1.5 text-xs font-bold text-purple-800 hover:bg-purple-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-600"
                                     >
                                         <Plus size={12} aria-hidden="true" /> {t('outline.add_item') || 'Add item'}
                                     </button>
                                 )}
                             </div>
                        </div>
                        <div className="w-full max-w-lg z-10">
                             <div className="bg-rose-50 border-4 border-rose-200 rounded-[50px] p-10 pt-16 text-center shadow-sm relative">
                                 <ul className="text-sm font-bold text-rose-900 space-y-2 mb-3">
                                    {renderVennItems(setA.items, setA.items_en, 0)}
                                 </ul>
                                 {isEditingOutline && (
                                     <div className="mb-3">
                                         <button
                                             type="button"
                                             data-outline-add-item={0}
                                             onClick={(e) => { e.stopPropagation(); handleOutlineChange(0, 'add-item', ''); }}
                                             className="inline-flex min-h-11 items-center gap-1 rounded-full border border-dashed border-rose-300 bg-white/80 px-3 py-1.5 text-xs font-bold text-rose-800 hover:bg-rose-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600"
                                         >
                                             <Plus size={12} aria-hidden="true" /> {t('outline.add_item') || 'Add item'}
                                         </button>
                                     </div>
                                 )}
                                 <h4 className="font-black text-rose-800 text-xl uppercase tracking-wider bg-white/50 inline-block px-6 py-2 rounded-full">
                                     {renderVennTitle(setA.title, setA.title_en, 0)}
                                 </h4>
                             </div>
                        </div>
                    </div>
                </div>
            );
        }
        if (type === 'T-Chart') {
            // Defensive fallback: AI sometimes returns malformed output (1 branch or 0).
            // Show the user a clear message rather than empty columns.
            if (!Array.isArray(branches) || branches.length < 2) {
                if (isEditingOutline) {
                    return (
                        <div className="max-w-5xl mx-auto px-4 py-6">
                            {renderMainTitle()}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {(Array.isArray(branches) ? branches : []).map((b, i) => renderBranchItem({ key: i, branch: b, bIdx: i }))}
                            </div>
                        </div>
                    );
                }
                return (
                    <div className="max-w-2xl mx-auto px-4 py-8">
                        <div className="bg-amber-50 border-2 border-amber-200 rounded-2xl p-6 text-center">
                            <h3 className="text-lg font-black text-amber-800 mb-2">{t('outline.tchart_fallback_title') || 'This concept did not divide cleanly into two columns'}</h3>
                            <p className="text-sm text-amber-700">{t('outline.tchart_fallback_desc') || 'Try regenerating, refining your input text to highlight a clear contrast, or pick a different organizer type.'}</p>
                        </div>
                    </div>
                );
            }
            const left = branches[0] || { title: _alloW2T("renderers.ui.column_a", "Column A"), items: [] };
            const right = branches[1] || { title: _alloW2T("renderers.ui.column_b", "Column B"), items: [] };
            const itemText = (it) => typeof it === 'object' ? (it?.text || '') : String(it);
            const leftItems = (left.items || []).map(itemText).filter(Boolean);
            const rightItems = (right.items || []).map(itemText).filter(Boolean);
            const showBilingual = leveledTextLanguage !== 'English' || left.title_en || right.title_en;
            // ── T-Chart Sort Game rendering ──
            if (isTChartPlaying || (isInteractiveTChart && !isTeacherMode)) {
                return (
                    <ErrorBoundary fallbackMessage="T-Chart Sort encountered an error.">
                        <TChartSortGame
                            data={{ leftTitle: left.title, rightTitle: right.title, leftItems, rightItems }}
                            onClose={closeTChart}
                            playSound={playSound}
                            topicTitle={main || ''}
                            onScoreUpdate={handleGameScoreUpdate}
                            onGameComplete={handleGameCompletion}
                        />
                    </ErrorBoundary>
                );
            }
            // Render one column. branchIdx 0 = left, 1 = right. Color is 'cyan' or 'indigo'.
            const renderTChartColumn = (branch, branchIdx, color, fallbackTitle) => {
                const colorClasses = color === 'cyan'
                    ? { panel: 'bg-gradient-to-b from-cyan-50/60 to-white', header: 'text-cyan-800 bg-cyan-100/80 border-cyan-200', chip: 'text-cyan-900 border-cyan-300', dot: 'text-cyan-500', input: 'focus:border-cyan-400 focus:ring-cyan-200 border-cyan-200' }
                    : { panel: 'bg-gradient-to-b from-indigo-50/60 to-white', header: 'text-indigo-800 bg-indigo-100/80 border-indigo-200', chip: 'text-indigo-900 border-indigo-300', dot: 'text-indigo-500', input: 'focus:border-indigo-400 focus:ring-indigo-200 border-indigo-200' };
                const items = branch.items || [];
                return (
                    <div className={`p-6 ${branchIdx === 0 ? 'border-b md:border-b-0 md:border-r border-slate-300' : ''} ${colorClasses.panel}`}>
                        {isEditingOutline ? (
                            <div className="mb-3 space-y-2">
                                <input
                                    aria-label={t('common.enter_branch') || 'Column heading'}
                                    value={branch.title || ''}
                                    onChange={(e) => handleOutlineChange(branchIdx, 'title', e.target.value)}
                                    className={`w-full font-black text-lg uppercase tracking-wider text-center px-3 py-2 rounded-lg border-2 focus:ring-2 ${colorClasses.input} ${colorClasses.header.split(' ').filter(c => c.startsWith('text-')).join(' ')} bg-white`}
                                    placeholder={fallbackTitle}
                                />
                                {showBilingual && (
                                    <input
                                        aria-label={t('common.placeholder_translation') || 'Translation'}
                                        value={branch.title_en || ''}
                                        onChange={(e) => handleOutlineChange(branchIdx, 'title', e.target.value, null, true)}
                                        className="w-full text-xs italic text-center px-2 py-1 rounded border border-slate-300 focus:ring-2 focus:ring-slate-200 bg-white text-slate-600"
                                        placeholder={t('common.placeholder_translation') || 'Translation (optional)'}
                                    />
                                )}
                            </div>
                        ) : (
                            <h4 className={`font-black text-lg uppercase tracking-wider mb-3 text-center rounded-lg py-2 border ${colorClasses.header}`}>
                                {resolveOutlineText(branch.title || fallbackTitle, branch.title_en)}
                                {resolveOutlineSub(branch.title_en) && <div className="text-xs italic font-normal opacity-80 normal-case tracking-normal">({resolveOutlineSub(branch.title_en)})</div>}
                            </h4>
                        )}
                        <ul className="space-y-2">
                            {items.map((it, k) => {
                                const text = itemText(it);
                                const trans = (typeof it === 'object' && it?.text_en) || (Array.isArray(branch.items_en) ? branch.items_en[k] : null);
                                return (
                                    <li key={`tc-${branchIdx}-${k}`} className={`flex items-start gap-2 text-sm bg-white px-3 py-2 rounded-lg border-s-4 shadow-sm ${colorClasses.chip}`}>
                                        <span className={`mt-0.5 ${colorClasses.dot}`} aria-hidden="true">●</span>
                                        <div className="flex-1">
                                            {isEditingOutline ? (
                                                <div className="space-y-1">
                                                    <input
                                                        aria-label={t('common.enter_item') || 'Item text'}
                                                        value={text}
                                                        onChange={(e) => handleOutlineChange(branchIdx, 'item', e.target.value, k)}
                                                        className="w-full text-sm bg-transparent border-b border-dashed border-slate-300 focus:border-slate-500"
                                                    />
                                                    {showBilingual && (
                                                        <input
                                                            aria-label={t('common.placeholder_translation') || 'Translation'}
                                                            value={trans || ''}
                                                            onChange={(e) => handleOutlineChange(branchIdx, 'item', e.target.value, k, true)}
                                                            className="w-full text-xs italic text-slate-600 bg-transparent border-b border-dashed border-slate-200 focus:border-slate-400"
                                                            placeholder={t('common.placeholder_translation') || 'Translation'}
                                                        />
                                                    )}
                                                </div>
                                            ) : (
                                                <>
                                                    <span>{_bt(resolveOutlineText(text, trans))}</span>
                                                    {resolveOutlineSub(trans) && <div className="text-xs italic opacity-75 mt-0.5">({_bt(resolveOutlineSub(trans))})</div>}
                                                </>
                                            )}
                                        </div>
                                    </li>
                                );
                            })}
                            {items.length === 0 && (
                                <li className="text-xs italic text-slate-600 text-center py-4">{t('outline.no_items') || 'No items'}</li>
                            )}
                        </ul>
                        {isEditingOutline && (
                            <button
                                type="button"
                                data-outline-add-item={branchIdx}
                                onClick={() => handleOutlineChange(branchIdx, 'add-item', '')}
                                className="mt-3 inline-flex min-h-11 items-center gap-1 rounded-lg border border-dashed border-indigo-300 bg-white px-3 py-1.5 text-xs font-bold text-indigo-800 hover:bg-indigo-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                            >
                                <Plus size={12} aria-hidden="true" /> {t('outline.add_item') || 'Add item'}
                            </button>
                        )}
                    </div>
                );
            };
            return (
                <div className="max-w-5xl mx-auto px-2">
                    {renderMainTitle()}
                    {showGameButton && (
                        <div className="flex justify-center mb-4">
                            {renderGameButtonHint()}
                            <button type="button"
                                onClick={() => _startOrganizerGame('tchart', () => setIsTChartPlaying(true))}
                                disabled={!organizerLaunchReadiness.ok}
                                className="flex items-center gap-2 bg-gradient-to-r from-cyan-700 to-indigo-700 text-white px-5 py-2 rounded-full font-bold text-sm shadow-md hover:shadow-lg hover:scale-105 transition-all motion-safe:animate-[pulse_3s_ease-in-out_infinite] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:scale-100"
                                aria-describedby={organizerLaunchReadiness.ok ? 'game-btn-hint' : 'game-btn-hint game-btn-readiness'}
                                aria-label={isTeacherMode && deps.activeSessionCode ? _alloW2T("renderers.ui.start_activity_for_students", "Start activity for students") : _alloW2T("renderers.ui.practice_activity", "Practice activity")}
                            >
                                <Gamepad2 size={16}/> {isTeacherMode && deps.activeSessionCode ? _alloW2T("renderers.ui.start_activity_for_students", "Start activity for students") : _alloW2T("renderers.ui.practice_activity", "Practice activity")}
                            </button>
                            {renderLiveOrganizerStatus("tchart")}
                        </div>
                    )}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-0 bg-white rounded-2xl shadow-md border border-slate-200 overflow-hidden">
                        {renderTChartColumn(left, 0, 'cyan', t('outline.tchart_left_default') || 'Column A')}
                        {renderTChartColumn(right, 1, 'indigo', t('outline.tchart_right_default') || 'Column B')}
                    </div>
                </div>
            );
        }
        if (type === 'Fishbone') {
            // Defensive fallback: AI sometimes returns malformed output (no branches).
            if (!Array.isArray(branches) || branches.length < 2) {
                if (isEditingOutline) {
                    return (
                        <div className="max-w-5xl mx-auto px-4 py-6">
                            {renderMainTitle()}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {(Array.isArray(branches) ? branches : []).map((b, i) => renderBranchItem({ key: i, branch: b, bIdx: i }))}
                            </div>
                        </div>
                    );
                }
                return (
                    <div className="max-w-2xl mx-auto px-4 py-8">
                        <div className="bg-amber-50 border-2 border-amber-200 rounded-2xl p-6 text-center">
                            <h3 className="text-lg font-black text-amber-800 mb-2">{t('outline.fishbone_fallback_title') || 'This concept needs at least 2 cause categories'}</h3>
                            <p className="text-sm text-amber-700">{t('outline.fishbone_fallback_desc') || 'Try regenerating with text that has multiple distinct causes, or pick a different organizer type.'}</p>
                        </div>
                    </div>
                );
            }
            const itemText = (it) => typeof it === 'object' ? (it?.text || '') : String(it);
            const showBilingual = leveledTextLanguage !== 'English' || branches.some(b => b.title_en);
            // ── Fishbone Sort Game rendering ──
            if (isFishboneSortPlaying || (isInteractiveFishboneSort && !isTeacherMode)) {
                return (
                    <ErrorBoundary fallbackMessage="Fishbone Sort encountered an error.">
                        <FishboneSortGame
                            data={{ branches, mainTopic: main || '' }}
                            onClose={closeFishboneSort}
                            playSound={playSound}
                            topicTitle={main || ''}
                            onScoreUpdate={handleGameScoreUpdate}
                            onGameComplete={handleGameCompletion}
                        />
                    </ErrorBoundary>
                );
            }
            // Build the SVG fishbone skeleton.
            // Bones alternate top/bottom; up to 6 bones supported gracefully.
            const VIEW_W = 900, VIEW_H = 360;
            const SPINE_Y = VIEW_H / 2;
            const HEAD_X = VIEW_W - 130;
            const TAIL_X = 50;
            const boneSlots = branches.slice(0, 6).map((b, i) => {
                const isTop = i % 2 === 0;
                const slotIdx = Math.floor(i / 2);
                // Distribute slots along the spine (avoid the head + tail).
                const slotCount = Math.ceil(Math.min(branches.length, 6) / 2);
                const xFrac = (slotIdx + 1) / (slotCount + 1);
                const startX = TAIL_X + 60 + (HEAD_X - TAIL_X - 100) * xFrac;
                const endX = startX - 40; // bones angle backward toward the tail
                const endY = isTop ? 60 : VIEW_H - 60;
                const labelX = endX - 6;
                const labelY = isTop ? endY - 8 : endY + 16;
                return { branch: b, idx: i, isTop, startX, endX, endY, labelX, labelY };
            });
            return (
                <div className="max-w-6xl mx-auto px-2">
                    {renderMainTitle()}
                    {showGameButton && (
                        <div className="flex justify-center mb-4">
                            {renderGameButtonHint()}
                            <button type="button"
                                onClick={() => _startOrganizerGame('fishbone', () => setIsFishboneSortPlaying(true))}
                                disabled={!organizerLaunchReadiness.ok}
                                className="flex items-center gap-2 bg-gradient-to-r from-violet-500 to-fuchsia-500 text-white px-5 py-2 rounded-full font-bold text-sm shadow-md hover:shadow-lg hover:scale-105 transition-all motion-safe:animate-[pulse_3s_ease-in-out_infinite] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:scale-100"
                                aria-describedby={organizerLaunchReadiness.ok ? 'game-btn-hint' : 'game-btn-hint game-btn-readiness'}
                                aria-label={isTeacherMode && deps.activeSessionCode ? _alloW2T("renderers.ui.start_activity_for_students", "Start activity for students") : _alloW2T("renderers.ui.practice_activity", "Practice activity")}
                            >
                                <Gamepad2 size={16}/> {isTeacherMode && deps.activeSessionCode ? _alloW2T("renderers.ui.start_activity_for_students", "Start activity for students") : _alloW2T("renderers.ui.practice_activity", "Practice activity")}
                            </button>
                            {renderLiveOrganizerStatus("fishbone")}
                        </div>
                    )}
                    {/* SVG fishbone skeleton — purely decorative, the real content is in the cards below */}
                    <div className="bg-white rounded-2xl shadow-md border border-slate-200 p-4 overflow-x-auto">
                        <svg
                            aria-hidden="true"
                            focusable="false"
                            viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
                            className="w-full h-auto min-w-[640px]"
                            xmlns="http://www.w3.org/2000/svg"
                        >
                            {/* Tail arrow */}
                            <polygon points={`${TAIL_X},${SPINE_Y - 20} ${TAIL_X + 30},${SPINE_Y} ${TAIL_X},${SPINE_Y + 20}`} fill="#a78bfa" opacity="0.5" />
                            {/* Spine */}
                            <line x1={TAIL_X + 30} y1={SPINE_Y} x2={HEAD_X} y2={SPINE_Y} stroke="#7c3aed" strokeWidth="6" strokeLinecap="round" />
                            {/* Head box */}
                            <rect x={HEAD_X} y={SPINE_Y - 40} width="120" height="80" rx="12" fill="#7c3aed" />
                            <foreignObject x={HEAD_X} y={SPINE_Y - 40} width="120" height="80">
                                <div xmlns="http://www.w3.org/1999/xhtml" style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 800, fontSize: '12px', textAlign: 'center', padding: '6px', boxSizing: 'border-box', overflow: 'hidden' }}>
                                    {main || 'Effect'}
                                </div>
                            </foreignObject>
                            {/* Bones + labels */}
                            {boneSlots.map(slot => (
                                <g key={slot.idx}>
                                    <line x1={slot.startX} y1={SPINE_Y} x2={slot.endX} y2={slot.endY} stroke="#a78bfa" strokeWidth="3" strokeLinecap="round" />
                                    <circle cx={slot.endX} cy={slot.endY} r="6" fill="#7c3aed" />
                                    <text x={slot.labelX} y={slot.labelY} textAnchor="end" fill="#5b21b6" fontWeight="800" fontSize="13" fontFamily="Inter, sans-serif">
                                        {slot.branch.title || _alloW2T("renderers.ui.category", "Category {v1}", { v1: slot.idx + 1 })}
                                    </text>
                                </g>
                            ))}
                        </svg>
                    </div>
                    {/* Cards below: each category with its specific causes */}
                    <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {branches.map((branch, branchIdx) => {
                            const items = branch.items || [];
                            return (
                                <div key={branchIdx} className="bg-white rounded-xl border-2 border-violet-200 shadow-sm overflow-hidden">
                                    <div className="bg-gradient-to-r from-violet-100 to-fuchsia-100 px-4 py-2 border-b-2 border-violet-200">
                                        {isEditingOutline ? (
                                            <div className="space-y-1">
                                                <input
                                                    aria-label={t('common.enter_branch') || 'Category name'}
                                                    value={branch.title || ''}
                                                    onChange={(e) => handleOutlineChange(branchIdx, 'title', e.target.value)}
                                                    className="w-full font-black text-violet-900 text-sm uppercase tracking-wider bg-white px-2 py-1 rounded border border-violet-300 focus:ring-2 focus:ring-violet-300"
                                                    placeholder={_alloW2T("renderers.ui.category", "Category {v1}", { v1: branchIdx + 1 })}
                                                />
                                                {showBilingual && (
                                                    <input
                                                        aria-label={t('common.placeholder_translation') || 'Translation'}
                                                        value={branch.title_en || ''}
                                                        onChange={(e) => handleOutlineChange(branchIdx, 'title', e.target.value, null, true)}
                                                        className="w-full text-xs italic text-violet-700 bg-white px-2 py-0.5 rounded border border-violet-200 focus:ring-2 focus:ring-violet-200"
                                                        placeholder={t('common.placeholder_translation') || 'Translation (optional)'}
                                                    />
                                                )}
                                            </div>
                                        ) : (
                                            <h4 className="font-black text-violet-900 text-sm uppercase tracking-wider">
                                                {resolveOutlineText(branch.title || _alloW2T("renderers.ui.category", "Category {v1}", { v1: branchIdx + 1 }), branch.title_en)}
                                                {resolveOutlineSub(branch.title_en) && <div className="text-xs italic font-normal opacity-80 normal-case tracking-normal">({resolveOutlineSub(branch.title_en)})</div>}
                                            </h4>
                                        )}
                                    </div>
                                    <ul className="p-3 space-y-2">
                                        {items.map((it, k) => {
                                            const text = itemText(it);
                                            const trans = (typeof it === 'object' && it?.text_en) || (Array.isArray(branch.items_en) ? branch.items_en[k] : null);
                                            return (
                                                <li key={`fb-${branchIdx}-${k}`} data-vr-border-s="3" className="flex items-start gap-2 text-sm text-violet-900 bg-violet-50/50 px-2 py-1.5 rounded border-s-3 border-violet-300">
                                                    <span className="mt-0.5 text-violet-500" aria-hidden="true">▸</span>
                                                    <div className="flex-1">
                                                        {isEditingOutline ? (
                                                            <div className="space-y-1">
                                                                <input
                                                                    aria-label={t('common.enter_item') || 'Cause text'}
                                                                    value={text}
                                                                    onChange={(e) => handleOutlineChange(branchIdx, 'item', e.target.value, k)}
                                                                    className="w-full text-sm bg-transparent border-b border-dashed border-slate-300 focus:border-slate-500"
                                                                />
                                                                {showBilingual && (
                                                                    <input
                                                                        aria-label={t('common.placeholder_translation') || 'Translation'}
                                                                        value={trans || ''}
                                                                        onChange={(e) => handleOutlineChange(branchIdx, 'item', e.target.value, k, true)}
                                                                        className="w-full text-xs italic text-slate-600 bg-transparent border-b border-dashed border-slate-200 focus:border-slate-400"
                                                                        placeholder={t('common.placeholder_translation') || 'Translation'}
                                                                    />
                                                                )}
                                                            </div>
                                                        ) : (
                                                            <>
                                                                <span>{_bt(resolveOutlineText(text, trans))}</span>
                                                                {resolveOutlineSub(trans) && <div className="text-xs italic opacity-75 mt-0.5">({_bt(resolveOutlineSub(trans))})</div>}
                                                            </>
                                                        )}
                                                    </div>
                                                </li>
                                            );
                                        })}
                                        {items.length === 0 && (
                                            <li className="text-xs italic text-slate-600 text-center py-2">{t('outline.no_items') || 'No causes in this category'}</li>
                                        )}
                                    </ul>
                                </div>
                            );
                        })}
                    </div>
                </div>
            );
        }
        if (type === 'Cause and Effect' && !isEditingOutline) {
            const semanticText = (branch) => `${branch?.title || ''} ${branch?.title_en || ''}`.toLowerCase();
            const semanticRole = (branch) => String(branch?.role || branch?.semanticRole || '').trim().toLowerCase();
            let causes = branches.filter(branch => semanticRole(branch) === 'cause' || semanticRole(branch) === 'causes' || semanticText(branch).includes('cause'));
            let effects = branches.filter(branch => ['effect', 'effects', 'consequence', 'consequences'].includes(semanticRole(branch)) || semanticText(branch).includes('effect') || semanticText(branch).includes('consequence'));
            let chains = branches.filter(branch => ['chain', 'sequence'].includes(semanticRole(branch)) || semanticText(branch).includes('chain') || semanticText(branch).includes('sequence'));
            // Translated titles may contain none of the English signal words. The
            // generation contract guarantees Causes, Effects, then optional Chain order.
            if (causes.length === 0 && effects.length === 0 && branches.length >= 2) {
                causes = [branches[0]];
                effects = [branches[1]];
                chains = branches.slice(2);
            }
            const sharedRoles = branches.length ? window.AlloModules?.UtilsPure?.organizerBranchRoles?.(type, branches) : null;
            if (sharedRoles) {
                causes = branches.filter((_, i) => sharedRoles[i] === 'cause');
                effects = branches.filter((_, i) => sharedRoles[i] === 'effect');
                chains = branches.filter((_, i) => sharedRoles[i] === 'chain');
            }
            const isLegacy = causes.length === 0 && effects.length === 0 && chains.length === 0;
            // ── Sort Game rendering ──
            if (isCESortPlaying || (isInteractiveCESort && !isTeacherMode)) {
                const causeItems = [];
                const effectItems = [];
                if (isLegacy) {
                    branches.forEach(b => {
                        causeItems.push(b.title);
                        (b.items || []).forEach(it => effectItems.push(it));
                    });
                } else {
                    causes.forEach(b => {
                        (b.items || []).forEach(it => causeItems.push(it));
                    });
                    effects.forEach(b => {
                        (b.items || []).forEach(it => effectItems.push(it));
                    });
                }
                return (
                    <ErrorBoundary fallbackMessage="Cause & Effect Sort encountered an error.">
                        <CauseEffectSortGame
                            data={{ causes: causeItems, effects: effectItems }}
                            onClose={closeCESort}
                            playSound={playSound}
                            topicTitle={main || ''}
                            onScoreUpdate={handleGameScoreUpdate}
                            onGameComplete={handleGameCompletion}
                        />
                    </ErrorBoundary>
                );
            }
            if (isLegacy) {
                return (
                    <div className="max-w-4xl mx-auto px-2">
                        {showGameButton && (
                        <div className="flex justify-center mb-4">
                            {renderGameButtonHint()}
                            <button type="button"
                                onClick={() => _startOrganizerGame('cesort', () => setIsCESortPlaying(true))}
                                disabled={!organizerLaunchReadiness.ok}
                                className="flex items-center gap-2 bg-gradient-to-r from-orange-700 to-teal-700 text-white px-5 py-2 rounded-full font-bold text-sm shadow-md hover:shadow-lg hover:scale-105 transition-all motion-safe:animate-[pulse_3s_ease-in-out_infinite] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:scale-100"
                                aria-describedby={organizerLaunchReadiness.ok ? 'game-btn-hint' : 'game-btn-hint game-btn-readiness'}
                                aria-label={t('games.ce_sort.title') || 'Sort Causes and Effects'}
                            >
                                <Gamepad2 size={16}/> {isTeacherMode && deps.activeSessionCode ? _alloW2T("renderers.ui.start_activity_for_students", "Start activity for students") : _alloW2T("renderers.ui.practice_activity", "Practice activity")}
                            </button>
                            {renderLiveOrganizerStatus("cesort")}
                        </div>
                        )}
                        {renderMainTitle()}
                        <div className="space-y-6">
                            {branches.map((b, i) => (
                                 <div key={i} className="relative ps-4 md:ps-0 group">
                                     <div className="flex flex-col md:flex-row items-stretch gap-0 bg-white rounded-2xl border border-slate-400 shadow-md overflow-hidden">
                                         <div className="flex-1 p-6 bg-orange-50 border-e border-orange-100 relative">
                                             <div className="absolute top-0 start-0 bg-orange-200 text-orange-800 text-xs font-black uppercase tracking-wider px-3 py-1 rounded-ee-lg">{t('outline.labels.cause')}</div>
                                             <div className="pt-2 h-full flex items-center">
                                                 {isEditingOutline ? (
                                                     <textarea
                                                         aria-label={t('outline.edit_cause') || 'Edit cause'}
                                                         value={b.title}
                                                         onChange={(e) => handleOutlineChange(i, 'title', e.target.value)}
                                                         className="w-full bg-transparent focus:ring-2 focus:ring-orange-400 text-orange-900 font-bold resize-none h-full"
                                                     />
                                                 ) : (
                                                     <h4 className="font-bold text-orange-900 text-lg">{b.title}</h4>
                                                 )}
                                             </div>
                                         </div>
                                         <div className="bg-white flex items-center justify-center w-full md:w-12 py-2 md:py-0 border-y md:border-y-0 md:border-r border-slate-100 relative overflow-hidden">
                                             <div className="absolute inset-0 bg-slate-50 opacity-50"></div>
                                             <ArrowRight size={24} className="text-slate-600 rotate-90 md:rotate-0 relative z-10" strokeWidth={3} />
                                         </div>
                                         <div className="flex-1 p-6 bg-teal-50 relative">
                                             <div className="absolute top-0 start-0 bg-teal-200 text-teal-800 text-xs font-black uppercase tracking-wider px-3 py-1 rounded-br-lg">{t('outline.labels.effect')}</div>
                                             <div className="pt-4 h-full">
                                                 <ul className="list-disc list-inside text-teal-900 space-y-2 marker:text-teal-400">
                                                     {b.items.map((item, k) => (
                                                         <li key={k} className="text-sm font-medium leading-relaxed">{_bt(item)}</li>
                                                     ))}
                                                 </ul>
                                             </div>
                                         </div>
                                     </div>
                                 </div>
                            ))}
                        </div>
                    </div>
                );
            }
            return (
                <div className="max-w-6xl mx-auto px-4 py-8">
                    {showGameButton && (
                    <div className="flex justify-center mb-6">
                        {renderGameButtonHint()}
                        <button type="button"
                            onClick={() => _startOrganizerGame('cesort', () => setIsCESortPlaying(true))}
                            disabled={!organizerLaunchReadiness.ok}
                            className="flex items-center gap-2 bg-gradient-to-r from-orange-700 to-teal-700 text-white px-5 py-2 rounded-full font-bold text-sm shadow-md hover:shadow-lg hover:scale-105 transition-all motion-safe:animate-[pulse_3s_ease-in-out_infinite] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:scale-100"
                            aria-describedby={organizerLaunchReadiness.ok ? 'game-btn-hint' : 'game-btn-hint game-btn-readiness'}
                            aria-label={t('games.ce_sort.title') || 'Sort Causes and Effects'}
                        >
                            <Gamepad2 size={16}/> {isTeacherMode && deps.activeSessionCode ? _alloW2T("renderers.ui.start_activity_for_students", "Start activity for students") : _alloW2T("renderers.ui.practice_activity", "Practice activity")}
                        </button>
                        {renderLiveOrganizerStatus("cesort")}
                    </div>
                    )}
                    {renderMainTitle()}
                    <div className="flex flex-col lg:flex-row items-center justify-center gap-8 lg:gap-16 mb-10">
                        <div className="flex-1 flex flex-col gap-6 w-full lg:items-end">
                            {causes.map((branch, i) => (
                                <div key={`c-${i}`} className="bg-orange-50 border-s-4 border-orange-400 p-5 rounded-e-xl shadow-sm w-full max-w-md relative group hover:shadow-md transition-shadow">
                                    <h4 className="font-black text-orange-800 text-xs uppercase tracking-wider mb-3 flex items-center gap-2">
                                        <div className="w-2 h-2 rounded-full bg-orange-400"></div> {branch.title || t('outline.labels.causes')}
                                    </h4>
                                    <ul className="space-y-2">
                                        {(Array.isArray(branch.items) ? branch.items : []).map((it, k) => (
                                            <li key={k} className="text-slate-700 font-medium text-sm flex items-start gap-2">
                                                <div className="w-1.5 h-1.5 rounded-full bg-orange-300 mt-1.5 shrink-0"></div>
                                                {it}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            ))}
                        </div>
                        <div className="flex flex-col items-center justify-center gap-4 z-10">
                             <div className="bg-white p-3 rounded-full border-2 border-slate-200 shadow-sm">
                                 <ArrowRight size={32} className="text-slate-600 rotate-90 lg:rotate-0" strokeWidth={3} />
                             </div>
                        </div>
                        <div className="flex-1 flex flex-col gap-6 w-full lg:items-start">
                             {effects.map((branch, i) => (
                                <div key={`e-${i}`} data-vr-border-e="4" data-vr-rounded-s="xl" className="bg-teal-50 border-e-4 border-teal-400 p-5 rounded-s-xl shadow-sm w-full max-w-md relative group hover:shadow-md transition-shadow text-end lg:text-start">
                                    <h4 className="font-black text-teal-800 text-xs uppercase tracking-wider mb-3 flex items-center gap-2 justify-end lg:justify-start">
                                        {branch.title || t('outline.labels.effects')} <div className="w-2 h-2 rounded-full bg-teal-400"></div>
                                    </h4>
                                    <ul className="space-y-2">
                                        {(Array.isArray(branch.items) ? branch.items : []).map((it, k) => (
                                            <li key={k} className="text-slate-700 font-medium text-sm flex items-start gap-2 justify-end lg:justify-start">
                                                {it}
                                                <div className="w-1.5 h-1.5 rounded-full bg-teal-300 mt-1.5 shrink-0 order-first lg:order-last"></div>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            ))}
                        </div>
                    </div>
                    {chains.length > 0 && (
                        <div className="max-w-4xl mx-auto mt-4 space-y-4">
                            {chains.map((branch, i) => (
                                <div key={`ch-${i}`} className="bg-indigo-50 border-t-4 border-indigo-400 p-5 rounded-xl shadow-sm">
                                    <h4 className="font-black text-indigo-800 text-xs uppercase tracking-wider mb-3 flex items-center gap-2">
                                        <div className="w-2 h-2 rounded-full bg-indigo-400"></div> {branch.title || t('outline.labels.chain') || 'Chain Reaction'}
                                    </h4>
                                    <ol className="list-decimal list-inside space-y-2">
                                        {(Array.isArray(branch.items) ? branch.items : []).map((it, k) => (
                                            <li key={k} className="text-slate-700 font-medium text-sm leading-relaxed">{_bt(it)}</li>
                                        ))}
                                    </ol>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            );
        }
        if (type === 'Problem Solution') {
            const sharedRoles = window.AlloModules?.UtilsPure?.organizerBranchRoles?.(type, branches);
            const outcomeIndex = sharedRoles ? sharedRoles.indexOf('outcome') : branches.findIndex(b =>
                ['outcome', 'result', 'evaluation'].includes(String(b.role || b.semanticRole || '').toLowerCase()) ||
                b.title.toLowerCase().includes('outcome') ||
                b.title.toLowerCase().includes('result') ||
                b.title.toLowerCase().includes('evaluation')
            );
            const outcomeBranch = outcomeIndex !== -1 ? branches[outcomeIndex] : null;
            const solutionBranches = branches.filter((_, i) => i !== outcomeIndex);
            // ── Problem Solution category matching ──
            // Keep the control visible when incomplete; the shared validator supplies
            // the six-solution requirement and the exact repair guidance.
            const showPSGame = showGameButton;
            if (isProblemSolutionSortPlaying || (isInteractiveProblemSolutionSort && !isTeacherMode)) {
                return (
                    <ErrorBoundary fallbackMessage="Solution Sort encountered an error.">
                        <ProblemSolutionSortGame
                            data={{ branches: solutionBranches }}
                            onClose={closeProblemSolutionSort}
                            playSound={playSound}
                            topicTitle={main || ''}
                            onScoreUpdate={handleGameScoreUpdate}
                            onGameComplete={handleGameCompletion}
                        />
                    </ErrorBoundary>
                );
            }
            return (
                <div className="max-w-5xl mx-auto px-4 py-12">
                     {showPSGame && (
                         <div className="flex justify-center mb-6">
                             {renderGameButtonHint()}
                             <button type="button"
                                 onClick={() => _startOrganizerGame('problemsolution', () => setIsProblemSolutionSortPlaying(true))}
                                 disabled={!organizerLaunchReadiness.ok}
                                 className="flex items-center gap-2 bg-gradient-to-r from-rose-500 to-pink-500 text-white px-5 py-2 rounded-full font-bold text-sm shadow-md hover:shadow-lg hover:scale-105 transition-all motion-safe:animate-[pulse_3s_ease-in-out_infinite] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:scale-100"
                                 aria-describedby={organizerLaunchReadiness.ok ? 'game-btn-hint' : 'game-btn-hint game-btn-readiness'}
                                 aria-label={(t('games.problem_solution_sort.match_btn') === 'games.problem_solution_sort.match_btn' ? 'Match Details to Solutions' : (t('games.problem_solution_sort.match_btn') || 'Match Details to Solutions'))}
                             >
                                 <Gamepad2 size={16}/> {(t('games.problem_solution_sort.match_btn') === 'games.problem_solution_sort.match_btn' ? 'Match Details to Solutions' : (t('games.problem_solution_sort.match_btn') || 'Match Details to Solutions'))}
                             </button>
                             {renderLiveOrganizerStatus("problemsolution")}
                         </div>
                     )}
                     <div className="relative z-10 mb-16">
                         <div data-vr-border-s="8" data-vr-rounded-e="3xl" className="bg-white border-s-8 border-red-500 rounded-e-3xl shadow-xl p-8 relative transform transition-transform hover:scale-[1.01] max-w-3xl mx-auto">
                             <div className="absolute -left-6 top-6 bg-red-700 text-white p-3 rounded-full shadow-md border-4 border-white">
                                <AlertCircle size={32} />
                             </div>
                             <div className="ps-8">
                                <h4 className="text-xs font-black text-red-500 uppercase tracking-widest mb-2 opacity-70 flex items-center gap-2">
                                    {t('outline.labels.problem')}
                                </h4>
                                {renderMainTitle()}
                             </div>
                             <div className="absolute -bottom-24 left-1/2 -translate-x-1/2 flex flex-col items-center h-24 w-8 justify-end">
                                 <div className="h-full w-1 bg-slate-200"></div>
                                 <div className="w-4 h-4 rounded-full bg-slate-300 border-4 border-white shadow-sm -mb-2"></div>
                             </div>
                         </div>
                     </div>
                     <div className="relative mb-16">
                         <div className="absolute top-[-2rem] left-[10%] right-[10%] h-1 bg-slate-200 rounded-full hidden md:block"></div>
                         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                             {solutionBranches.map((b, i) => {
                                 const originalIndex = branches.indexOf(b);
                                 return (
                                     <div key={i} className="flex flex-col relative group">
                                         <div className="absolute -top-8 left-1/2 -translate-x-1/2 h-8 w-1 bg-slate-200 hidden md:block group-hover:bg-green-300 transition-colors"></div>
                                         <div className="relative bg-white rounded-2xl border-t-8 border-green-500 shadow-md hover:shadow-xl transition-all duration-300 flex-grow p-6 flex flex-col h-full">
                                             <div className="absolute -top-5 left-1/2 -translate-x-1/2 bg-green-100 text-green-800 px-4 py-1 rounded-full text-xs font-black uppercase tracking-wider border border-green-200 whitespace-nowrap shadow-sm z-10">{_alloW2T("renderers.ui.solution_path", "Solution Path")} {i + 1}
                                             </div>
                                             <div className="mt-4 flex-grow">
                                                {renderBranchItem({ branch: b, bIdx: originalIndex, colorClass: "bg-transparent border-none shadow-none p-0" })}
                                             </div>
                                         </div>
                                         <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 h-8 w-1 bg-slate-200 hidden md:block group-hover:bg-blue-300 transition-colors"></div>
                                     </div>
                                 );
                             })}
                         </div>
                         <div className="absolute bottom-[-2rem] left-[10%] right-[10%] h-1 bg-slate-200 rounded-full hidden md:block"></div>
                     </div>
                     <div className="relative max-w-3xl mx-auto">
                         <div className="absolute -top-16 left-1/2 -translate-x-1/2 h-16 w-1 bg-slate-200 flex items-end justify-center pb-1">
                             <ArrowDown size={24} className="text-slate-600" />
                         </div>
                         <div className="bg-blue-50 border-2 border-blue-200 rounded-3xl p-8 text-center relative shadow-lg">
                             <div className="inline-flex items-center justify-center p-3 bg-blue-100 text-blue-800 rounded-full mb-4 shadow-sm border border-blue-200">
                                 <CheckCircle2 size={24} />
                             </div>
                             {outcomeBranch ? (
                                 <div className="text-start">
                                     {renderBranchItem({ branch: outcomeBranch, bIdx: outcomeIndex, colorClass: "bg-transparent border-none shadow-none p-0" })}
                                 </div>
                             ) : (
                                 <>
                                     <h3 className="text-xl font-black text-blue-900 mb-2">{t('outline.labels.outcome')}</h3>
                                     <p className="text-sm text-blue-800/80 max-w-lg mx-auto leading-relaxed italic">{_alloW2T("renderers.ui.analyze_the_results_here_did_the", "Analyze the results here. Did the proposed solutions effectively address the challenge? What were the trade-offs or final results?")}</p>
                                     {isTeacherMode && (() => {
                                         const outcomeAiOff = typeof window !== 'undefined' && typeof window.__alloAiAvailable === 'function' && window.__alloAiAvailable('text') === false;
                                         return (
                                             <button type="button"
                                                onClick={handleGenerateOutcome}
                                                disabled={isProcessing || outcomeAiOff}
                                                title={outcomeAiOff ? ((t && t('sidebar.needs_ai_setup')) || 'Needs AI setup') : undefined}
                                                className="mt-4 text-xs font-bold bg-blue-100 text-blue-700 px-4 py-2 rounded-full hover:bg-blue-200 transition-colors flex items-center gap-2 mx-auto disabled:opacity-50 disabled:cursor-not-allowed"
                                             >
                                                 {isProcessing ? <RefreshCw size={14} className="animate-spin motion-reduce:animate-none"/> : <Sparkles size={14}/>}
                                                 {t('outline.labels.generate_outcome') || "Generate Outcome"}
                                             </button>
                                         );
                                     })()}
                                 </>
                             )}
                         </div>
                     </div>
                </div>
            );
        }
        if (type === 'Key Concept Map' || type === 'Mind Map') {
            // Defensive fallback: AI returned no branches → silent empty render is confusing.
            if (!Array.isArray(branches) || branches.length === 0) {
                if (isEditingOutline) {
                    return (
                        <div className="max-w-4xl mx-auto px-4 py-6">
                            {renderMainTitle()}
                            <p role="status" data-outline-blank-empty="true" className="rounded-xl border-2 border-dashed border-indigo-200 bg-indigo-50/40 p-6 text-center text-sm text-slate-700">
                                {t('outline.blank_empty_hint') || 'Add a topic title above, then choose Add section to build your organizer.'}
                            </p>
                        </div>
                    );
                }
                return (
                    <div className="max-w-2xl mx-auto px-4 py-8">
                        <div className="bg-amber-50 border-2 border-amber-200 rounded-2xl p-6 text-center">
                            <h3 className="text-lg font-black text-amber-800 mb-2">{t('outline.cmap_fallback_title') || 'This concept map came back empty'}</h3>
                            <p className="text-sm text-amber-700">{t('outline.cmap_fallback_desc') || 'Try regenerating with more text, or pick a different organizer type.'}</p>
                        </div>
                    </div>
                );
            }
            if (isConceptMapSortPlaying || (isInteractiveConceptMapSort && !isTeacherMode)) {
                return (
                    <ErrorBoundary fallbackMessage="Concept Map Sort encountered an error.">
                        <ConceptMapSortGame
                            data={{ branches }}
                            onClose={closeConceptMapSort}
                            playSound={playSound}
                            topicTitle={main || ''}
                            onScoreUpdate={handleGameScoreUpdate}
                            onGameComplete={handleGameCompletion}
                        />
                    </ErrorBoundary>
                );
            }
            return (
                <div>
                    {showGameButton && (
                        <div className="flex justify-center mb-4">
                            {renderGameButtonHint()}
                            <button type="button"
                                onClick={() => _startOrganizerGame('conceptmap', () => setIsConceptMapSortPlaying(true))}
                                disabled={!organizerLaunchReadiness.ok}
                                className="flex items-center gap-2 bg-gradient-to-r from-emerald-700 to-teal-700 text-white px-5 py-2 rounded-full font-bold text-sm shadow-md hover:shadow-lg hover:scale-105 transition-all motion-safe:animate-[pulse_3s_ease-in-out_infinite] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:scale-100"
                                aria-describedby={organizerLaunchReadiness.ok ? 'game-btn-hint' : 'game-btn-hint game-btn-readiness'}
                                aria-label={isTeacherMode && deps.activeSessionCode ? _alloW2T("renderers.ui.start_activity_for_students", "Start activity for students") : _alloW2T("renderers.ui.practice_activity", "Practice activity")}
                            >
                                <Gamepad2 size={16}/> {isTeacherMode && deps.activeSessionCode ? _alloW2T("renderers.ui.start_activity_for_students", "Start activity for students") : _alloW2T("renderers.ui.practice_activity", "Practice activity")}
                            </button>
                            {renderLiveOrganizerStatus("conceptmap")}
                        </div>
                    )}
                    <KeyConceptMapView branches={branches} main={main} main_en={main_en} BranchItem={renderBranchItem} t={t} />
                </div>
            );
        }
        // ── Frayer Model: 4-quadrant vocabulary grid ──
        if (type === 'Frayer Model' && !isEditingOutline) {
            if (branches.length !== 4) {
                return renderOrganizerFallback(
                    t('outline.frayer_invalid_title') || 'This Frayer Model is incomplete',
                    t('outline.frayer_invalid_desc') || 'A Frayer Model needs Definition, Characteristics, Examples, and Non-Examples. Regenerate it or switch to edit mode to repair the sections.'
                );
            }
            const frayerImage = generatedContent?.data?.frayerExampleImage;
            const onGenerateFrayerVisual = async () => {
                if (typeof handleGenerateFrayerImage === 'function') await handleGenerateFrayerImage('');
            };
            const onRefineFrayerVisual = async () => {
                const instruction = (typeof window !== 'undefined' && window.AlloFlowUX && typeof window.AlloFlowUX.prompt === 'function')
                    ? await window.AlloFlowUX.prompt(
                        _alloW2T("renderers.ui.how_should_the_image_change_e", "How should the image change? (e.g., \"make it more colorful\", \"show a microscope view\")"),
                        '',
                        {
                            title: _alloW2T("renderers.ui.refine_frayer_model_image", "Refine Frayer model image"),
                            confirmText: 'Refine image',
                            cancelText: 'Cancel',
                            maxLength: 500,
                        }
                    )
                    : '';
                if (instruction && typeof handleGenerateFrayerImage === 'function') {
                    await handleGenerateFrayerImage(instruction);
                }
            };
            const onRemoveFrayerVisual = () => {
                if (typeof handleRemoveFrayerImage === 'function') handleRemoveFrayerImage();
            };
            if (isFrayerSortPlaying || (isInteractiveFrayerSort && !isTeacherMode)) {
                return (
                    <ErrorBoundary fallbackMessage="Frayer Sort encountered an error.">
                        <FrayerSortGame
                            data={organizerData}
                            onClose={closeFrayerSort}
                            playSound={playSound}
                            topicTitle={main || ''}
                            onScoreUpdate={handleGameScoreUpdate}
                            onGameComplete={handleGameCompletion}
                        />
                    </ErrorBoundary>
                );
            }
            const defBranch = branches[0] || { title: _alloW2T("renderers.ui.definition", "Definition"), items: [] };
            const charBranch = branches[1] || { title: _alloW2T("renderers.ui.characteristics", "Characteristics"), items: [] };
            const exBranch = branches[2] || { title: _alloW2T("renderers.ui.examples", "Examples"), items: [] };
            const nonExBranch = branches[3] || { title: _alloW2T("renderers.ui.non_examples", "Non-Examples"), items: [] };
            const itemText = (it) => typeof it === 'object' ? (it?.text || '') : String(it);
            const QUADRANT_COLORS = {
                indigo:  { bg: 'bg-indigo-50/70',  header: 'text-indigo-800',  dot: 'text-indigo-500' },
                emerald: { bg: 'bg-emerald-50/70', header: 'text-emerald-800', dot: 'text-emerald-500' },
                amber:   { bg: 'bg-amber-50/70',   header: 'text-amber-800',   dot: 'text-amber-500' },
                rose:    { bg: 'bg-rose-50/70',    header: 'text-rose-800',    dot: 'text-rose-500' },
            };
            const renderQuadrant = (branch, colorKey, borders, quadrantLabel, includeImage, isBottomRow) => {
                const items = (branch.items || []).map(itemText).filter(Boolean);
                const c = QUADRANT_COLORS[colorKey];
                // Bottom-row quadrants get extra top-padding so the centered
                // "term" pill (positioned at the row boundary) does not
                // visually overlap their headers.
                const padCls = isBottomRow ? 'px-5 pb-5 pt-10' : 'p-5';
                return (
                    <div role="group" className={`${c.bg} ${padCls} ${borders}`} aria-label={quadrantLabel}>
                        <h4 className={`font-black text-sm uppercase tracking-wider mb-3 ${c.header}`}>
                            {branch.title}
                        </h4>
                        {includeImage && frayerImage ? (
                            <div className="mb-3 bg-white rounded-md border border-slate-200 p-2 flex items-center justify-center">
                                <img src={frayerImage} alt={_alloW2T("renderers.ui.visual_representation_of", "Visual representation of {v1}", { v1: main || 'the vocabulary term' })} style={{ maxHeight: '120px', objectFit: 'contain' }} />
                            </div>
                        ) : null}
                        <ul className="space-y-1.5">
                            {items.length > 0 ? items.map((text, i) => (
                                <li key={i} className="flex items-start gap-2 text-sm text-slate-700 leading-snug">
                                    <span className={`${c.dot} mt-0.5 flex-shrink-0`}>●</span>
                                    <span>{_bt(text)}</span>
                                </li>
                            )) : (
                                <li className="text-xs text-slate-600 italic">—</li>
                            )}
                        </ul>
                    </div>
                );
            };
            return (
                <div className="max-w-4xl mx-auto px-4 py-6 relative">
                    {showGameButton && (
                        <div className="flex justify-center mb-4">
                            {renderGameButtonHint()}
                            <button type="button"
                                onClick={() => _startOrganizerGame('frayer', () => setIsFrayerSortPlaying(true))}
                                disabled={!organizerLaunchReadiness.ok}
                                className="flex items-center gap-2 bg-gradient-to-r from-indigo-500 to-emerald-500 text-white px-5 py-2 rounded-full font-bold text-sm shadow-md hover:shadow-lg hover:scale-105 transition-all motion-safe:animate-[pulse_3s_ease-in-out_infinite] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:scale-100"
                                aria-describedby={organizerLaunchReadiness.ok ? 'game-btn-hint' : 'game-btn-hint game-btn-readiness'}
                                aria-label={isTeacherMode && deps.activeSessionCode ? _alloW2T("renderers.ui.start_activity_for_students", "Start activity for students") : _alloW2T("renderers.ui.practice_activity", "Practice activity")}
                            >
                                <Gamepad2 size={16}/> {isTeacherMode && deps.activeSessionCode ? _alloW2T("renderers.ui.start_activity_for_students", "Start activity for students") : _alloW2T("renderers.ui.practice_activity", "Practice activity")}
                            </button>
                            {renderLiveOrganizerStatus("frayer")}
                        </div>
                    )}
                    <div className="grid grid-cols-2 gap-0 border-2 border-slate-400 rounded-2xl overflow-hidden shadow-lg bg-white relative" style={{ minHeight: '460px' }}>
                        {renderQuadrant(defBranch,    'indigo',  'border-e border-b border-slate-300', 'Definition',     false, false)}
                        {renderQuadrant(charBranch,   'emerald', 'border-b border-slate-300',          'Characteristics', false, false)}
                        {renderQuadrant(exBranch,     'amber',   'border-e border-slate-300',          'Examples',        true,  true)}
                        {renderQuadrant(nonExBranch,  'rose',    '',                                   'Non-Examples',    false, true)}
                        {/* Centered vocabulary-term pill — sits exactly on the
                            row+column intersection. Tighter px/py + smaller
                            max-w keeps it visually balanced. Bottom-row
                            quadrants have pt-10 to leave clear breathing room
                            below this pill. */}
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white border-4 border-slate-700 rounded-full px-5 py-2 shadow-2xl z-10 max-w-[180px]">
                            <div className="text-center font-black text-base text-slate-800 leading-tight whitespace-normal break-words">
                                {main || _alloW2T("renderers.ui.vocabulary_term", "Vocabulary Term")}
                            </div>
                        </div>
                    </div>
                    {isTeacherMode ? (() => {
                        const frayerImageAiOff = typeof window !== 'undefined' && typeof window.__alloAiAvailable === 'function' && window.__alloAiAvailable('images') === false;
                        const frayerAiTitle = frayerImageAiOff ? ((t && t('sidebar.needs_ai_setup')) || 'Needs AI setup') : undefined;
                        return (
                        <div className="flex gap-2 justify-center mt-3">
                            {frayerImage ? (
                                <>
                                    <button type="button"
                                        onClick={onRefineFrayerVisual}
                                        disabled={isProcessing || frayerImageAiOff}
                                        title={frayerAiTitle}
                                        className="px-3 py-1.5 text-xs font-bold bg-violet-50 text-violet-800 border border-violet-300 rounded-md hover:bg-violet-100 disabled:opacity-50 disabled:cursor-not-allowed"
                                        aria-label={t('outline.frayer_refine_visual_aria') || 'Refine the Examples-quadrant visual via image-to-image edit'}
                                    >
                                        {t('outline.frayer_refine_visual_button') || '✨ Refine visual'}
                                    </button>
                                    <button type="button"
                                        onClick={onRemoveFrayerVisual}
                                        disabled={isProcessing}
                                        className="px-3 py-1.5 text-xs font-bold bg-white text-slate-700 border border-slate-300 rounded-md hover:bg-slate-100 disabled:opacity-50"
                                        aria-label={t('outline.frayer_remove_visual_aria') || 'Remove the Examples-quadrant visual'}
                                    >
                                        {t('outline.frayer_remove_visual_button') || 'Remove visual'}
                                    </button>
                                </>
                            ) : (
                                <button type="button"
                                    onClick={onGenerateFrayerVisual}
                                    disabled={isProcessing || frayerImageAiOff}
                                    title={frayerAiTitle}
                                    className="px-3 py-1.5 text-xs font-bold bg-amber-50 text-amber-800 border border-amber-300 rounded-md hover:bg-amber-100 disabled:opacity-50 disabled:cursor-not-allowed"
                                    aria-label={t('outline.frayer_add_visual_aria') || 'Generate an AI visual for the Examples quadrant'}
                                >
                                    {t('outline.frayer_add_visual_button') || '🖼️ Add visual to Examples'}
                                </button>
                            )}
                        </div>
                        );
                    })() : null}
                    <p className="text-xs text-slate-600 italic text-center mt-3">{t('outline.frayer_caption') || 'Frayer Model: vocabulary term in the center, definition + characteristics + examples + non-examples in the four quadrants.'}</p>
                </div>
            );
        }

        // ── See-Think-Wonder: 3-column observation routine ──
        if (type === 'See-Think-Wonder' && !isEditingOutline) {
            if (branches.length !== 3) {
                return renderOrganizerFallback(
                    t('outline.see_think_wonder_invalid_title') || 'This See-Think-Wonder routine is incomplete',
                    t('outline.see_think_wonder_invalid_desc') || 'This organizer needs exactly three sections: See, Think, and Wonder. Regenerate it or switch to edit mode to repair the sections.'
                );
            }
            if (isSeeThinkWonderSortPlaying || (isInteractiveSeeThinkWonderSort && !isTeacherMode)) {
                return (
                    <ErrorBoundary fallbackMessage="See-Think-Wonder Sort encountered an error.">
                        <SeeThinkWonderSortGame
                            data={organizerData}
                            onClose={closeSeeThinkWonderSort}
                            playSound={playSound}
                            topicTitle={main || ''}
                            onScoreUpdate={handleGameScoreUpdate}
                            onGameComplete={handleGameCompletion}
                        />
                    </ErrorBoundary>
                );
            }
            const seeBranch    = branches[0] || { title: _alloW2T("renderers.ui.see", "See"),    items: [] };
            const thinkBranch  = branches[1] || { title: _alloW2T("renderers.ui.think", "Think"),  items: [] };
            const wonderBranch = branches[2] || { title: _alloW2T("renderers.ui.wonder", "Wonder"), items: [] };
            const itemText = (it) => typeof it === 'object' ? (it?.text || '') : String(it);
            const STW_COLORS = {
                sky:    { bg: 'bg-sky-50/70',    header: 'bg-sky-700 text-white',    dot: 'text-sky-500' },
                violet: { bg: 'bg-violet-50/70', header: 'bg-violet-600 text-white', dot: 'text-violet-500' },
                amber:  { bg: 'bg-amber-50/70',  header: 'bg-amber-700 text-white',  dot: 'text-amber-500' },
            };
            const renderSTWColumn = (branch, colorKey, hint) => {
                const items = (branch.items || []).map(itemText).filter(Boolean);
                const c = STW_COLORS[colorKey];
                return (
                    <div className={`${c.bg} flex-1 min-h-[280px]`}>
                        <h4 className={`${c.header} font-black text-base uppercase tracking-wide text-center py-3 px-4`}>{branch.title}</h4>
                        <div className="px-4 pt-2 pb-1 text-xs italic text-slate-600 text-center">{hint}</div>
                        <ul className="p-4 pt-2 space-y-2">
                            {items.length > 0 ? items.map((text, i) => (
                                <li key={i} className="flex items-start gap-2 text-sm text-slate-700 leading-snug">
                                    <span className={`${c.dot} mt-0.5 flex-shrink-0`}>●</span>
                                    <span>{_bt(text)}</span>
                                </li>
                            )) : (
                                <li className="text-xs text-slate-600 italic">—</li>
                            )}
                        </ul>
                    </div>
                );
            };
            return (
                <div className="max-w-5xl mx-auto px-4 py-6">
                    {renderMainTitle()}
                    {showGameButton && (
                        <div className="flex justify-center mb-4">
                            {renderGameButtonHint()}
                            <button type="button"
                                onClick={() => _startOrganizerGame('seethinkwonder', () => setIsSeeThinkWonderSortPlaying(true))}
                                disabled={!organizerLaunchReadiness.ok}
                                className="flex items-center gap-2 bg-gradient-to-r from-sky-500 to-amber-500 text-white px-5 py-2 rounded-full font-bold text-sm shadow-md hover:shadow-lg hover:scale-105 transition-all motion-safe:animate-[pulse_3s_ease-in-out_infinite] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:scale-100"
                                aria-describedby={organizerLaunchReadiness.ok ? 'game-btn-hint' : 'game-btn-hint game-btn-readiness'}
                                aria-label={isTeacherMode && deps.activeSessionCode ? _alloW2T("renderers.ui.start_activity_for_students", "Start activity for students") : _alloW2T("renderers.ui.practice_activity", "Practice activity")}
                            >
                                <Gamepad2 size={16}/> {isTeacherMode && deps.activeSessionCode ? _alloW2T("renderers.ui.start_activity_for_students", "Start activity for students") : _alloW2T("renderers.ui.practice_activity", "Practice activity")}
                            </button>
                            {renderLiveOrganizerStatus("seethinkwonder")}
                        </div>
                    )}
                    <div className="grid grid-cols-1 md:grid-cols-3 border-2 border-slate-400 rounded-2xl overflow-hidden shadow-lg bg-white divide-y md:divide-y-0 md:divide-x divide-slate-200">
                        {renderSTWColumn(seeBranch,    'sky',    'What you can directly observe')}
                        {renderSTWColumn(thinkBranch,  'violet', 'What the observations suggest')}
                        {renderSTWColumn(wonderBranch, 'amber',  'Questions you want to explore')}
                    </div>
                    <p className="text-xs text-slate-600 italic text-center mt-3">{t('outline.see_think_wonder_caption') || 'See, Think, Wonder (Harvard Project Zero): observation, inference, and open questioning kept distinct.'}</p>
                </div>
            );
        }

        // ── KWL Chart: 3-column table ──
        if (type === 'KWL Chart' && !isEditingOutline) {
            if (branches.length !== 3) {
                return renderOrganizerFallback(
                    t('outline.kwl_invalid_title') || 'This KWL Chart is incomplete',
                    t('outline.kwl_invalid_desc') || 'A KWL Chart needs exactly three sections: Know, Want to Know, and Learned. Regenerate it or switch to edit mode to repair the sections.'
                );
            }
            const knowBranch = branches[0] || { title: _alloW2T("renderers.ui.know", "Know"), items: [] };
            const wantBranch = branches[1] || { title: _alloW2T("renderers.ui.want_to_know", "Want to Know"), items: [] };
            const learnedBranch = branches[2] || { title: _alloW2T("renderers.ui.learned", "Learned"), items: [] };
            const itemText = (it) => typeof it === 'object' ? (it?.text || '') : String(it);
            const KWL_COLORS = {
                sky:     { bg: 'bg-sky-50/70',     header: 'bg-sky-700 text-white',     dot: 'text-sky-500' },
                violet:  { bg: 'bg-violet-50/70',  header: 'bg-violet-600 text-white',  dot: 'text-violet-500' },
                emerald: { bg: 'bg-emerald-50/70', header: 'bg-emerald-700 text-white', dot: 'text-emerald-500' },
            };
            // Generated Know / Want entries are teacher examples (teacherExample); students get a prompt instead.
            const kwlPrompt = (key, fallback) => (
                <p data-kwl-student-prompt className="px-4 pt-4 text-sm font-semibold text-slate-700">
                    {t('outline.' + key) || fallback}
                    <span className="mt-1 block text-xs font-normal italic text-slate-600">{t('outline.kwl_write_below') || 'Write your own answer in the reflection boxes below.'}</span>
                </p>
            );
            const renderColumn = (branch, colorKey, placeholderWhenEmpty, prompt) => {
                const isExample = branch.teacherExample === true;
                const items = (branch.items || []).map(itemText).filter(Boolean);
                const c = KWL_COLORS[colorKey];
                const asksStudent = !isTeacherMode && prompt && (isExample || (organizerData.kwlTeacherExamples === true && items.length === 0));
                return (
                    <div className={`${c.bg} flex-1 min-h-[300px]`}>
                        <h4 className={`${c.header} font-black text-base uppercase tracking-wide text-center py-3 px-4`}>
                            {branch.title}
                        </h4>
                        {asksStudent ? kwlPrompt(prompt[0], prompt[1]) : <>
                        {isExample && isTeacherMode && items.length > 0 && <p data-kwl-teacher-example-label className="px-4 pt-3 text-xs font-bold uppercase tracking-wide text-slate-700">{t('outline.kwl_teacher_examples') || 'Teacher examples (hidden from students)'}</p>}
                        <ul className="p-4 space-y-2">
                            {items.length > 0 ? items.map((text, i) => (
                                <li key={i} className="flex items-start gap-2 text-sm text-slate-700 leading-snug">
                                    <span className={`${c.dot} mt-0.5 flex-shrink-0`}>●</span>
                                    <span>{_bt(text)}</span>
                                </li>
                            )) : (
                                <li className="text-xs text-slate-600 italic">{placeholderWhenEmpty || '—'}</li>
                            )}
                        </ul></>}
                    </div>
                );
            };
            return (
                <div className="max-w-5xl mx-auto px-4 py-6">
                    {renderMainTitle()}
                    <div className="grid grid-cols-1 md:grid-cols-3 border-2 border-slate-400 rounded-2xl overflow-hidden shadow-lg bg-white divide-y md:divide-y-0 md:divide-x divide-slate-200">
                        {renderColumn(knowBranch,    'sky',     null, ['kwl_prompt_know', 'What do you already know?'])}
                        {renderColumn(wantBranch,    'violet',  null, ['kwl_prompt_want', 'What do you want to know?'])}
                        {renderColumn(learnedBranch, 'emerald', t('outline.kwl_learned_placeholder') || '(students fill this in after the lesson)', ['kwl_prompt_learned', 'What did you learn?'])}
                    </div>

                    <p className="text-xs text-slate-600 italic text-center mt-3">{t('outline.kwl_caption') || 'KWL Chart: prior knowledge on the left, anticipated questions in the middle, learning captured on the right after the lesson.'}</p>
                </div>
            );
        }


        // ── Claim-Evidence-Reasoning: evidence supports a claim through a reasoning bridge ──
        if (type === 'Claim-Evidence-Reasoning' && !isEditingOutline) {
            if (branches.length !== 3) {
                return renderOrganizerFallback(
                    t('outline.cer_invalid_title') || 'This CER organizer is incomplete',
                    t('outline.cer_invalid_desc') || 'A CER organizer needs exactly three sections: Claim, Evidence, and Reasoning. Regenerate it or switch to edit mode to repair the sections.'
                );
            }
            if (isOutlineSortPlaying || (isInteractiveOutlineSort && !isTeacherMode)) {
                return (
                    <ErrorBoundary fallbackMessage="CER Sort encountered an error.">
                        <OutlineSortGame data={{ branches, activityLabel: t('games.cer_sort.title') === 'games.cer_sort.title' ? 'Claim, Evidence, or Reasoning?' : (t('games.cer_sort.title') || 'Claim, Evidence, or Reasoning?') }}
                            onClose={closeOutlineSort} playSound={playSound} topicTitle={main || ''}
                            onScoreUpdate={handleGameScoreUpdate} onGameComplete={handleGameCompletion} />
                    </ErrorBoundary>
                );
            }
            const cerStages = [
                { branch: branches[0], label: t('outline.cer_claim') || 'Claim', color: 'indigo', caption: t('outline.cer_claim_caption') || 'The answer or position' },
                { branch: branches[1], label: t('outline.cer_evidence') || 'Evidence', color: 'sky', caption: t('outline.cer_evidence_caption') || 'Specific support from the source' },
                { branch: branches[2], label: t('outline.cer_reasoning') || 'Reasoning', color: 'emerald', caption: t('outline.cer_reasoning_caption') || 'Why the evidence supports the claim' },
            ];
            const cerColors = {
                indigo: { shell: 'border-indigo-300 bg-indigo-50/70', badge: 'bg-indigo-600', text: 'text-indigo-950', dot: 'bg-indigo-500' },
                sky: { shell: 'border-sky-300 bg-sky-50/70', badge: 'bg-sky-600', text: 'text-sky-950', dot: 'bg-sky-500' },
                emerald: { shell: 'border-emerald-300 bg-emerald-50/70', badge: 'bg-emerald-600', text: 'text-emerald-950', dot: 'bg-emerald-500' },
            };
            return (
                <div className="max-w-6xl mx-auto px-4 py-6">
                    {renderMainTitle()}
                    {showGameButton && <div className="flex flex-wrap items-center justify-center gap-3 mb-4">
                        {renderGameButtonHint()}
                        <button type="button" disabled={!organizerLaunchReadiness.ok}
                            onClick={() => _startOrganizerGame('outline', () => setIsOutlineSortPlaying(true))}
                            aria-describedby={organizerLaunchReadiness.ok ? 'game-btn-hint' : 'game-btn-hint game-btn-readiness'}
                            className="min-h-11 rounded-full bg-indigo-700 px-5 py-2 font-bold text-white focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 disabled:opacity-50">
                            {isTeacherMode && deps.activeSessionCode ? _alloW2T("renderers.ui.start_cer_sorting_for_students", "Start CER sorting for students") : _alloW2T("renderers.ui.practice_cer_sorting", "Practice CER sorting")}
                        </button>
                        {renderLiveOrganizerStatus("outline")}
                    </div>}
                    <div className="mb-5 rounded-2xl border-2 border-slate-300 bg-white px-5 py-4 text-center shadow-sm">
                        <div className="text-xs font-black uppercase tracking-[0.18em] text-slate-600">{t('outline.cer_question') || 'Question or phenomenon'}</div>
                        <div className="mt-1 font-bold text-slate-900">{main}</div>
                    </div>
                    <div role="list" aria-label={t('outline.cer_flow_aria') || 'Claim, Evidence, and Reasoning relationship'} className="flex flex-col md:flex-row items-stretch gap-3">
                        {cerStages.map((stage, index) => {
                            const colors = cerColors[stage.color];
                            const items = Array.isArray(stage.branch?.items) ? stage.branch.items : [];
                            return (
                                <React.Fragment key={stage.label}>
                                    <section role="listitem" className={`flex-1 rounded-2xl border-2 p-4 shadow-sm ${colors.shell}`}>
                                        <div className={`inline-flex rounded-full px-3 py-1 text-xs font-black uppercase tracking-wider text-white ${colors.badge}`}>{stage.label}</div>
                                        <p className={`mt-2 text-xs font-semibold ${colors.text}`}>{stage.caption}</p>
                                        <h4 className={`mt-3 font-black ${colors.text}`}>{stage.branch?.title || stage.label}</h4>
                                        <ul className="mt-3 space-y-2">
                                            {items.map((item, itemIndex) => {
                                                const text = typeof item === 'object' ? (item?.text || '') : String(item || '');
                                                return text ? (
                                                    <li key={itemIndex} className="flex items-start gap-2 rounded-lg bg-white/80 p-2 text-sm text-slate-800">
                                                        <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${colors.dot}`} aria-hidden="true"></span>
                                                        <span>{text}</span>
                                                    </li>
                                                ) : null;
                                            })}
                                        </ul>
                                    </section>
                                    {index < cerStages.length - 1 && (
                                        <div className="flex shrink-0 items-center justify-center text-slate-600" aria-hidden="true">
                                            <ArrowRight size={28} className="rotate-90 md:rotate-0" strokeWidth={2.5} />
                                        </div>
                                    )}
                                </React.Fragment>
                            );
                        })}
                    </div>
                    <p className="mt-4 text-center text-xs italic text-slate-600">{t('outline.cer_caption') || 'Evidence becomes persuasive when reasoning clearly connects it to the claim.'}</p>
                </div>
            );
        }

        // ── Story Map: arc visualization of narrative tension ──
        if (type === 'Story Map' && !isEditingOutline) {
            if (branches.length !== 5) {
                const sourceNote = branches[0]?.items?.map(item => typeof item === 'object' ? (item?.text || '') : String(item || '')).filter(Boolean).join(' ');
                return renderOrganizerFallback(
                    t('outline.story_map_invalid_title') || 'This source does not contain a complete narrative arc',
                    t('outline.story_map_invalid_desc') || 'A Story Map needs Exposition, Rising Action, Climax, Falling Action, and Resolution. Try a narrative source or choose a different organizer.',
                    sourceNote || branches[0]?.title || ''
                );
            }
            if (isStoryMapSortPlaying || (isInteractiveStoryMapSort && !isTeacherMode)) {
                return (
                    <ErrorBoundary fallbackMessage="Story Map Sort encountered an error.">
                        <StoryMapSortGame
                            data={organizerData}
                            onClose={closeStoryMapSort}
                            playSound={playSound}
                            topicTitle={main || ''}
                            onScoreUpdate={handleGameScoreUpdate}
                            onGameComplete={handleGameCompletion}
                        />
                    </ErrorBoundary>
                );
            }
            const stages = [
                { branch: branches[0] || { title: _alloW2T("renderers.ui.exposition", "Exposition"),     items: [] }, x: 60,  y: 340, color: '#0891b2', anchor: 'start'  },
                { branch: branches[1] || { title: _alloW2T("renderers.ui.rising_action", "Rising Action"),  items: [] }, x: 250, y: 220, color: '#7c3aed', anchor: 'middle' },
                { branch: branches[2] || { title: _alloW2T("renderers.ui.climax", "Climax"),         items: [] }, x: 450, y: 70,  color: '#dc2626', anchor: 'middle' },
                { branch: branches[3] || { title: _alloW2T("renderers.ui.falling_action", "Falling Action"), items: [] }, x: 650, y: 220, color: '#7c3aed', anchor: 'middle' },
                { branch: branches[4] || { title: _alloW2T("renderers.ui.resolution", "Resolution"),     items: [] }, x: 840, y: 340, color: '#059669', anchor: 'end'    },
            ];
            const itemText = (it) => typeof it === 'object' ? (it?.text || '') : String(it);
            return (
                <div className="max-w-5xl mx-auto px-4 py-6">
                    {renderMainTitle()}
                    {showGameButton && (
                        <div className="flex justify-center mb-4">
                            {renderGameButtonHint()}
                            <button type="button"
                                onClick={() => _startOrganizerGame('storymap', () => setIsStoryMapSortPlaying(true))}
                                disabled={!organizerLaunchReadiness.ok}
                                className="flex items-center gap-2 bg-gradient-to-r from-cyan-700 to-rose-700 text-white px-5 py-2 rounded-full font-bold text-sm shadow-md hover:shadow-lg hover:scale-105 transition-all motion-safe:animate-[pulse_3s_ease-in-out_infinite] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:scale-100"
                                aria-describedby={organizerLaunchReadiness.ok ? 'game-btn-hint' : 'game-btn-hint game-btn-readiness'}
                                aria-label={isTeacherMode && deps.activeSessionCode ? _alloW2T("renderers.ui.start_activity_for_students", "Start activity for students") : _alloW2T("renderers.ui.practice_activity", "Practice activity")}
                            >
                                <Gamepad2 size={16}/> {isTeacherMode && deps.activeSessionCode ? _alloW2T("renderers.ui.start_activity_for_students", "Start activity for students") : _alloW2T("renderers.ui.practice_activity", "Practice activity")}
                            </button>
                            {renderLiveOrganizerStatus("storymap")}
                        </div>
                    )}
                    <div className="bg-gradient-to-b from-sky-50/80 via-white to-amber-50/40 border-2 border-slate-300 rounded-2xl p-6 shadow-lg">
                        <svg viewBox="0 0 900 400" className="w-full h-auto" preserveAspectRatio="xMidYMid meet" role="img" aria-label={t('outline.plot_diagram_arc_aria') || 'Plot diagram arc showing narrative tension rising to the climax and falling toward resolution'}>
                            <path d="M 60 340 Q 250 280 450 70 Q 650 280 840 340" fill="none" stroke="#94a3b8" strokeWidth="3" strokeLinecap="round" strokeDasharray="6 6" />
                            {stages.map((stage, i) => (
                                <g key={i}>
                                    <circle cx={stage.x} cy={stage.y} r="9" fill={stage.color} stroke="white" strokeWidth="3" />
                                    <text x={stage.x} y={stage.y - 20} textAnchor={stage.anchor} style={{ fontSize: '13px', fontWeight: 900, fill: stage.color, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                        {stage.branch.title}
                                    </text>
                                </g>
                            ))}
                        </svg>
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3 mt-6">
                            {stages.map((stage, i) => {
                                const items = (stage.branch.items || []).map(itemText).filter(Boolean);
                                return (
                                    <div key={i} className="bg-white rounded-lg border border-slate-200 p-3 shadow-sm">
                                        <h5 className="text-xs font-black uppercase tracking-wider mb-2" style={{ color: stage.color }}>
                                            {stage.branch.title}
                                        </h5>
                                        <ul className="space-y-1">
                                            {items.length > 0 ? items.map((text, k) => (
                                                <li key={k} className="text-xs text-slate-700 leading-snug">• {_bt(text)}</li>
                                            )) : (
                                                <li className="text-xs text-slate-600 italic">—</li>
                                            )}
                                        </ul>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                    <p className="text-xs text-slate-600 italic text-center mt-3">{t('outline.story_map_caption') || 'Story Map: tension rises through Rising Action to the Climax, then falls toward Resolution. The arc visualizes the shape of narrative tension.'}</p>
                </div>
            );
        }

        if (type === 'Memory Palace' && !isEditingOutline) {
            // Edit-text mode falls through to the generic branch grid (full inline
            // editing of rooms/items; mnemonics ride along untouched).
            return (
                <div className="max-w-6xl mx-auto px-4 py-6">
                    {renderMainTitle()}
                    <div className="mb-3 flex justify-center">{renderLiveOrganizerStatus("palacerecall")}</div>
                    <ErrorBoundary fallbackMessage="Memory Palace encountered an error.">
                        <MemoryPalaceView
                            key={String(_organizerResourceId)}
                            data={_organizerViewData}
                            title={main}
                            t={t}
                            addToast={deps.addToast}
                            onSafetyFlag={deps.handleAiSafetyFlag}
                            onPersist={_organizerPersist}
                            callImagen={deps.callImagen}
                            playSound={playSound}
                            onScoreUpdate={handleGameScoreUpdate}
                            onGameComplete={handleGameCompletion}
                            isTeacherMode={isTeacherMode}
                            armed={!!isInteractivePalaceRecall}
                            liveRecallReadiness={_readinessFor('palacerecall')}
                            onActivityReady={deps.handleInteractiveOrganizerReady}
                            onActivityFailed={deps.handleInteractiveOrganizerFailed}
                            onRecallArm={() => {
                                _broadcastInteractiveOrganizer('palacerecall');
                            }}
                            onRecallClose={() => {
                                _closeLiveOrganizerPreview('palacerecall');
                            }}
                        />
                    </ErrorBoundary>
                </div>
            );
        }

        if (type === '3D Concept Space' && !isEditingOutline) {
            // Edit-text mode falls through to the generic branch grid below, which
            // already provides full inline editing for {main, branches}.
            return (
                <div className="max-w-6xl mx-auto px-4 py-6">
                    {renderMainTitle()}
                    <div className="mb-3 flex justify-center gap-2">{renderLiveOrganizerStatus("strandchallenge3d")}{renderLiveOrganizerStatus("conceptrecall3d")}</div>
                    <ErrorBoundary fallbackMessage="3D Concept Space encountered an error.">
                        <ConceptSpace3DView
                            key={String(_organizerResourceId)}
                            data={_organizerViewData}
                            title={main}
                            t={t}
                            addToast={deps.addToast}
                            onSafetyFlag={deps.handleAiSafetyFlag}
                            callImagen={deps.callImagen}
                            onPersist={_organizerPersist}
                            playSound={playSound}
                            onScoreUpdate={handleGameScoreUpdate}
                            onGameComplete={handleGameCompletion}
                            isTeacherMode={isTeacherMode}
                            armed={!!isInteractiveStrandChallenge}
                            recallArmed={!!isInteractiveConceptRecall3d}
                            challengeLiveReadiness={_readinessFor('strandchallenge3d')}
                            recallLiveReadiness={_readinessFor('conceptrecall3d')}
                            onActivityReady={deps.handleInteractiveOrganizerReady}
                            onActivityFailed={deps.handleInteractiveOrganizerFailed}
                            onChallengeArm={() => {
                                _broadcastInteractiveOrganizer('strandchallenge3d');
                            }}
                            onChallengeClose={() => {
                                _closeLiveOrganizerPreview('strandchallenge3d');
                            }}
                            onRecallArm={() => {
                                _broadcastInteractiveOrganizer('conceptrecall3d');
                            }}
                            onRecallClose={() => {
                                _closeLiveOrganizerPreview('conceptrecall3d');
                            }}
                        />
                    </ErrorBoundary>
                </div>
            );
        }

        if (type === 'Structured Outline') {
            const toRoman = (num) => {
                const lookup = ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];
                return lookup[num] || num;
            };
            if (isOutlineSortPlaying || (isInteractiveOutlineSort && !isTeacherMode)) {
                return (
                    <ErrorBoundary fallbackMessage="Outline Sort encountered an error.">
                        <OutlineSortGame
                            data={{ branches }}
                            onClose={closeOutlineSort}
                            playSound={playSound}
                            topicTitle={main || ''}
                            onScoreUpdate={handleGameScoreUpdate}
                            onGameComplete={handleGameCompletion}
                        />
                    </ErrorBoundary>
                );
            }
            return (
                <div className="max-w-4xl mx-auto px-4 py-6">
                    {renderMainTitle()}
                    {showGameButton && (
                        <div className="flex justify-center mb-4">
                            {renderGameButtonHint()}
                            <button type="button"
                                onClick={() => _startOrganizerGame('outline', () => setIsOutlineSortPlaying(true))}
                                disabled={!organizerLaunchReadiness.ok}
                                className="flex items-center gap-2 bg-gradient-to-r from-amber-700 to-orange-700 text-white px-5 py-2 rounded-full font-bold text-sm shadow-md hover:shadow-lg hover:scale-105 transition-all motion-safe:animate-[pulse_3s_ease-in-out_infinite] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:scale-100"
                                aria-describedby={organizerLaunchReadiness.ok ? 'game-btn-hint' : 'game-btn-hint game-btn-readiness'}
                                aria-label={isTeacherMode && deps.activeSessionCode ? _alloW2T("renderers.ui.start_activity_for_students", "Start activity for students") : _alloW2T("renderers.ui.practice_activity", "Practice activity")}
                            >
                                <Gamepad2 size={16}/> {isTeacherMode && deps.activeSessionCode ? _alloW2T("renderers.ui.start_activity_for_students", "Start activity for students") : _alloW2T("renderers.ui.practice_activity", "Practice activity")}
                            </button>
                            {renderLiveOrganizerStatus("outline")}
                        </div>
                    )}
                    <div className="relative mt-8 space-y-8 ms-4 md:ml-12">
                        {branches.length === 0 && isEditingOutline ? (
                            <p role="status" data-outline-blank-empty="true" className="rounded-xl border-2 border-dashed border-indigo-200 bg-indigo-50/40 p-6 text-center text-sm text-slate-700">
                                {t('outline.blank_empty_hint') || 'Add a topic title above, then choose Add section to build your organizer.'}
                            </p>
                        ) : (
                        <>
                        <div className="absolute left-[-24px] top-4 bottom-8 w-0.5 bg-indigo-200/50 rounded-full"></div>
                        {branches.map((branch, i) => (
                            <div key={i} className="relative group animate-in motion-reduce:animate-none slide-in-from-left-4 duration-500" style={{ animationDelay: `${i * 100}ms` }}>
                                <div className="absolute left-[-29px] top-6 w-3 h-3 rounded-full bg-white border-2 border-indigo-400 z-10 group-hover:scale-125 transition-transform shadow-sm"></div>
                                <div className="absolute left-[-24px] top-[29px] w-6 h-px bg-indigo-300"></div>
                                <div data-vr-border-s-color="indigo-500" className="bg-white rounded-e-xl rounded-bl-xl border-s-4 border-y border-e border-indigo-100 p-5 shadow-sm hover:shadow-md transition-all">
                                    <div className="flex items-start gap-3 mb-3">
                                        <span className="font-serif font-bold text-indigo-200 text-3xl leading-none select-none -mt-1">
                                            {toRoman(i + 1)}
                                        </span>
                                        <div className="flex-grow">
                                            {isEditingOutline ? (
                                                <div className="flex flex-col gap-1">
                                                    <div className="flex items-center gap-1">
                                                        <input aria-label={t('common.enter_branch')}
                                                            value={branch.title}
                                                            onChange={(e) => handleOutlineChange(i, 'title', e.target.value)}
                                                            className="font-bold text-lg text-indigo-900 flex-1 min-w-0 bg-transparent border-b border-dashed border-indigo-200 focus:border-indigo-500"
                                                        />
                                                        {branches.length > 1 && (
                                                            <button
                                                                type="button"
                                                                data-outline-remove-branch={i}
                                                                onClick={() => handleOutlineChange(i, 'remove-branch')}
                                                                aria-label={(t('outline.remove_section') || 'Remove section') + (branch.title ? ': ' + branch.title : '')}
                                                                title={t('outline.remove_section') || 'Remove section'}
                                                                className="shrink-0 inline-flex min-h-11 min-w-11 items-center justify-center rounded-md text-slate-600 hover:bg-rose-50 hover:text-rose-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600"
                                                            >
                                                                <X size={14} aria-hidden="true" />
                                                            </button>
                                                        )}
                                                    </div>
                                                    {(branch.title_en || leveledTextLanguage !== 'English') && (
                                                        <input aria-label={t('common.common_placeholder_translation')}
                                                            value={branch.title_en || ''}
                                                            onChange={(e) => handleOutlineChange(i, 'title', e.target.value, null, true)}
                                                            className="text-xs text-slate-600 w-full bg-transparent focus:ring-2 focus:ring-indigo-400 border-b border-dashed border-slate-200"
                                                            placeholder={t('common.placeholder_translation')}
                                                        />
                                                    )}
                                                </div>
                                            ) : (
                                                <div className="border-b border-slate-50 pb-2">
                                                    <div data-karaoke-active={_isOutlineKaraokeActive('branch:' + i) ? 'true' : undefined} className={`flex items-start justify-between gap-2 rounded-lg transition-colors motion-reduce:transition-none ${_isOutlineKaraokeActive('branch:' + i) ? 'bg-amber-100/80 ring-2 ring-amber-400 px-2 py-1 -mx-2' : ''}`}>
                                                        <h4 className="font-bold text-lg text-indigo-900">{_bt(resolveOutlineText(branch.title, branch.title_en))}</h4>
                                                        <button
                                                            type="button"
                                                            data-outline-branch-listen={i}
                                                            onClick={() => {
                                                                const spoken = [resolveOutlineText(branch.title, branch.title_en), ...(Array.isArray(branch.items) ? branch.items.map((it, idx) => resolveOutlineText(it, branch.items_en?.[idx])) : [])].filter(Boolean).join('. ').replace(/\s+/g, ' ').trim();
                                                                _speakOutlineGroup('branch:' + i, spoken);
                                                            }}
                                                            aria-label={(t('common.listen') || 'Listen') + (resolveOutlineText(branch.title, branch.title_en) ? ': ' + resolveOutlineText(branch.title, branch.title_en) : '')}
                                                            title={t('a11y.read_aloud') || 'Listen'}
                                                            className="no-print shrink-0 inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                                                        ><span aria-hidden="true">🔊</span><span>{t('common.listen') || 'Listen'}</span></button>
                                                    </div>
                                                    {resolveOutlineSub(branch.title_en) && <p className="text-xs text-slate-600 italic">({_bt(resolveOutlineSub(branch.title_en))})</p>}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                    <ul className="space-y-0 text-sm text-slate-700 bg-slate-50/50 rounded-lg overflow-hidden border border-slate-100">
                                        {branch.items && branch.items.map((item, k) => (
                                            <li key={k} data-karaoke-active={_isOutlineKaraokeActive('branch:' + i + ':item:' + k) ? 'true' : undefined} className={`group/item relative flex items-start gap-3 p-3 border-b border-slate-100 last:border-0 transition-colors motion-reduce:transition-none ${_isOutlineKaraokeActive('branch:' + i + ':item:' + k) ? 'bg-amber-100/80 ring-2 ring-inset ring-amber-400' : 'hover:bg-indigo-50/30'}`}>
                                                <span className="font-mono text-indigo-600 font-bold text-xs mt-0.5 select-none">{String.fromCharCode(65 + k)}.</span>
                                                <div className="w-full">
                                                    {isEditingOutline ? (
                                                        <div className="flex flex-col gap-1">
                                                            <div className="flex items-center gap-1">
                                                                <input aria-label={t('common.enter_item')}
                                                                    value={item}
                                                                    onChange={(e) => handleOutlineChange(i, 'item', e.target.value, k)}
                                                                    className="flex-1 min-w-0 bg-white rounded px-2 py-1 border border-slate-400 focus:border-indigo-600"
                                                                />
                                                                <button
                                                                    type="button"
                                                                    data-outline-remove-item={`${i}-${k}`}
                                                                    onClick={() => handleOutlineChange(i, 'remove-item', null, k)}
                                                                    aria-label={(t('outline.remove_item') || 'Remove item') + ' ' + (k + 1)}
                                                                    title={t('outline.remove_item') || 'Remove item'}
                                                                    className="shrink-0 inline-flex min-h-11 min-w-11 items-center justify-center rounded text-slate-600 hover:bg-rose-50 hover:text-rose-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600"
                                                                >
                                                                    <X size={12} aria-hidden="true" />
                                                                </button>
                                                            </div>
                                                            {(branch.items_en?.[k] || leveledTextLanguage !== 'English') && (
                                                                <input aria-label={t('common.common_placeholder_translation')}
                                                                    value={branch.items_en?.[k] || ''}
                                                                    onChange={(e) => handleOutlineChange(i, 'item', e.target.value, k, true)}
                                                                    className="w-full bg-white rounded px-2 py-0.5 text-xs text-slate-600 italic focus:ring-2 focus:ring-indigo-400 border border-slate-100"
                                                                    placeholder={t('common.placeholder_translation')}
                                                                />
                                                            )}
                                                        </div>
                                                    ) : (
                                                        <>
                                                            <span className="leading-relaxed">{_bt(resolveOutlineText(item, branch.items_en?.[k]))}</span>
                                                            {resolveOutlineSub(branch.items_en?.[k]) && <div className="text-xs text-slate-600 italic mt-0.5">({_bt(resolveOutlineSub(branch.items_en?.[k]))})</div>}
                                                        </>
                                                    )}
                                                </div>
                                            </li>
                                        ))}
                                    </ul>
                                    {isEditingOutline && (
                                        <button
                                            type="button"
                                            data-outline-add-item={i}
                                            onClick={() => handleOutlineChange(i, 'add-item', '')}
                                            className="mt-3 inline-flex min-h-11 items-center gap-1 rounded-lg border border-dashed border-indigo-300 bg-indigo-50/50 px-3 py-1.5 text-xs font-bold text-indigo-700 hover:bg-indigo-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                                        >
                                            <Plus size={12} aria-hidden="true" /> {t('outline.add_item') || 'Add item'}
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))}
                        </>
                        )}
                    </div>
                </div>
            );
        }
        return (
            <div className="max-w-5xl mx-auto">
                {renderMainTitle()}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {branches.map((b, i) => renderBranchItem({ key: i, branch: b, bIdx: i }))}
                </div>
            </div>
        );
};

// ── "View in 3D" for the Visual Organizer concept map ──────────────
// Self-contained: builds an acg graph from the current map and opens an imperative
// overlay via the shared ConceptGraph3D renderer (lazy-loaded from this module's own
// CDN path), so no host state / AlloFlowANTI.txt wiring is needed. Falls back to the
// reading-order outline if WebGL or the modules are unavailable.
var _VO_CG3D_CDN_FALLBACK = 'https://alloflow-cdn.pages.dev/';
function _voCg3dSelfBase() {
  try {
    var scripts = document.getElementsByTagName('script');
    for (var i = 0; i < scripts.length; i++) {
      var src = scripts[i].alloAssetUrl || scripts[i].src || '';
      var idx = src.indexOf('view_renderers_module.js');
      if (idx >= 0) return { base: src.slice(0, idx), query: src.slice(idx + 'view_renderers_module.js'.length) };
    }
  } catch (e) {}
  return { base: _VO_CG3D_CDN_FALLBACK, query: '' };
}
function _voCg3dLoadScript(url) {
  return new Promise(function (resolve, reject) {
    try {
      var ex = document.querySelector('script[data-cg-src="' + url + '"]');
      if (ex) { if (ex.getAttribute('data-cg-loaded') === '1') return resolve(); ex.addEventListener('load', function () { resolve(); }); ex.addEventListener('error', function () { reject(new Error('load failed')); }); return; }
      var s = document.createElement('script');
      if (typeof window.__alloConfigureTrustedScript === 'function') window.__alloConfigureTrustedScript(s, url);
      else s.src = url;
      s.async = true; s.setAttribute('data-cg-src', url);
      s.onload = function () { s.setAttribute('data-cg-loaded', '1'); resolve(); };
      s.onerror = function () {
        // A failed script will never emit another load event. Allow a retry.
        s.remove();
        reject(new Error('load failed: ' + url));
      };
      document.head.appendChild(s);
    } catch (e) { reject(e); }
  });
}
function _voPalaceEnsure() {
  if (window.AlloModules && window.AlloModules.MemoryPalace) return Promise.resolve(true);
  var loc = _voCg3dSelfBase();
  return _voCg3dLoadScript(loc.base + 'memory_palace_module.js' + loc.query)
    .then(function () { return !!(window.AlloModules && window.AlloModules.MemoryPalace); })
    .catch(function () { return false; });
}
function _voPrim3dEnsure() {
  if (window.AlloModules && window.AlloModules.Prim3D) return Promise.resolve(true);
  var loc = _voCg3dSelfBase();
  return _voCg3dLoadScript(loc.base + 'prim3d_module.js' + loc.query)
    .then(function () { return !!(window.AlloModules && window.AlloModules.Prim3D); })
    .catch(function () { return false; });
}
function _voVoiceEnsure() {
  if (window.AlloFlowVoice || (window.AlloModules && window.AlloModules.Voice)) return Promise.resolve(true);
  var loc = _voCg3dSelfBase();
  return _voCg3dLoadScript(loc.base + 'voice_module.js' + loc.query)
    .then(function () { return !!(window.AlloFlowVoice || (window.AlloModules && window.AlloModules.Voice)); })
    .catch(function () { return false; });
}
function _voGlbEnsure() {
  if (window.AlloModules && window.AlloModules.GlbLibrary) return Promise.resolve(true);
  var loc = _voCg3dSelfBase();
  return _voCg3dLoadScript(loc.base + 'glb_library_module.js' + loc.query)
    .then(function () { return !!(window.AlloModules && window.AlloModules.GlbLibrary); })
    .catch(function () { return false; });
}
function _voCg3dEnsure() {
  if (window.AlloModules && window.AlloModules.ConceptGraph3D && window.AlloModules.ConceptGraphEngine) return Promise.resolve(true);
  var loc = _voCg3dSelfBase();
  return _voCg3dLoadScript(loc.base + 'concept_graph_engine_module.js' + loc.query)
    .then(function () { return _voCg3dLoadScript(loc.base + 'concept_graph_3d_module.js' + loc.query); })
    .then(function () { return !!(window.AlloModules && window.AlloModules.ConceptGraph3D && window.AlloModules.ConceptGraphEngine); })
    .catch(function () { return false; });
}
function openConceptMap3D(opts) {
  opts = opts || {};
  var t = opts.t || function (k) { return k; };
  var addToast = opts.addToast || function () {};
  var nodes = Array.isArray(opts.nodes) ? opts.nodes : [];
  // Static-view path (no interactive canvas needed): opts.generated is the raw
  // {main, branches, structureType} payload; the engine's adaptGenerated() turns it
  // into a graph directly, so 3D works from ANY organizer without entering
  // interactive mode first.
  var generated = (opts.generated && Array.isArray(opts.generated.branches) && opts.generated.branches.length) ? opts.generated : null;
  if (!nodes.length && !generated) { addToast(t('concept_map.view_3d_empty') || 'Add some concepts first.', 'info'); return function () {}; }
  var existingOverlay = document.getElementById('vo-cg3d-overlay');
  if (existingOverlay && typeof existingOverlay.__alloDestroy === 'function') existingOverlay.__alloDestroy(false);
  var previouslyFocused = document.activeElement;
  _ensureViewRenderersA11yCss();
  var overlay = document.createElement('div');
  overlay.id = 'vo-cg3d-overlay';
  overlay.setAttribute('data-view-renderer', 'true');
  overlay.setAttribute('role', 'dialog'); overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-labelledby', 'vo-cg3d-title'); overlay.setAttribute('aria-describedby', 'vo-cg3d-hint'); overlay.tabIndex = -1;
  overlay.style.cssText = 'position:fixed;inset:0;z-index:1000;background:rgba(2,6,23,0.94);display:flex;flex-direction:column;';
  var header = document.createElement('div');
  header.style.cssText = 'display:flex;align-items:center;gap:12px;padding:10px 16px;background:#0b1020;border-bottom:1px solid #1e293b;color:#e2e8f0;';
  var titleWrap = document.createElement('div'); titleWrap.style.cssText = 'flex:1;min-width:0;';
  var title = document.createElement('div'); title.id = 'vo-cg3d-title'; title.style.cssText = 'font-weight:800;font-size:14px;'; title.textContent = '\u{1F9CA} ' + (t('concept_map.view_3d') || '3D concept map');
  var hint = document.createElement('div'); hint.id = 'vo-cg3d-hint'; hint.style.cssText = 'font-size:12px;color:#cbd5e1;'; hint.textContent = t('concept_map.view_3d_controls') || 'Drag to orbit · scroll to zoom · depth = strand';
  titleWrap.appendChild(title); titleWrap.appendChild(hint);
  var closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.setAttribute('aria-label', t('common.close') || 'Close'); closeBtn.textContent = '✕';
  closeBtn.style.cssText = 'border:none;background:transparent;color:#cbd5e1;cursor:pointer;font-size:18px;padding:4px;min-width:44px;min-height:44px;';
  header.appendChild(titleWrap);
  if (typeof window !== 'undefined' && typeof window.__alloOpenReadingSettings === 'function') {
    var rsRaw = t('settings.reading_settings');
    var rsLabel = (rsRaw && rsRaw !== 'settings.reading_settings') ? rsRaw : 'Reading settings';
    var rsBtn = document.createElement('button');
    rsBtn.type = 'button';
    rsBtn.setAttribute('data-cg3d-reading-settings', 'true');
    rsBtn.setAttribute('aria-label', rsLabel);
    rsBtn.title = rsLabel;
    rsBtn.textContent = 'Aa';
    rsBtn.style.cssText = 'border:1px solid #475569;background:#1e293b;color:#f8fafc;cursor:pointer;font-size:12px;font-weight:800;border-radius:9999px;padding:0 12px;min-width:44px;min-height:44px;';
    rsBtn.addEventListener('click', function () { window.__alloOpenReadingSettings(rsBtn); });
    header.appendChild(rsBtn);
  }
  header.appendChild(closeBtn);
  var body = document.createElement('div'); body.style.cssText = 'flex:1;position:relative;min-height:0;';
  var status = document.createElement('div'); status.setAttribute('role', 'status'); status.setAttribute('aria-live', 'polite'); status.style.cssText = 'position:absolute;inset:0;display:flex;align-items:center;justify-content:center;text-align:center;padding:24px;color:#cbd5e1;font-size:14px;line-height:1.5;';
  status.textContent = '\u{1F9ED} ' + (t('concept_map.view_3d_loading') || 'Loading the 3D view…');
  body.appendChild(status);
  overlay.appendChild(header); overlay.appendChild(body);
  document.body.appendChild(overlay);
  var background = Array.prototype.slice.call(document.body.children).filter(function (el) {
    return el !== overlay && !/^(SCRIPT|STYLE)$/i.test(el.tagName || '');
  }).map(function (el) {
    return {
      el: el,
      inert: el.hasAttribute('inert'),
      ariaHidden: el.hasAttribute('aria-hidden') ? el.getAttribute('aria-hidden') : null
    };
  });
  background.forEach(function (item) {
    item.el.setAttribute('inert', '');
    item.el.setAttribute('aria-hidden', 'true');
  });
  closeBtn.focus();
  var handle = null, aiBtn = null;
  var destroyed = false;
  function destroy(restoreFocus) {
    if (destroyed) return;
    destroyed = true;
    try { if (handle && handle.destroy) handle.destroy(); } catch (e) {}
    try { document.removeEventListener('keydown', onKey, true); } catch (e) {}
    try {
      background.forEach(function (item) {
        if (!item.inert) item.el.removeAttribute('inert');
        if (item.ariaHidden === null) item.el.removeAttribute('aria-hidden');
        else item.el.setAttribute('aria-hidden', item.ariaHidden);
      });
    } catch (e) {}
    try { if (overlay.parentNode) overlay.parentNode.removeChild(overlay); } catch (e) {}
    try { if (restoreFocus !== false && previouslyFocused && document.contains(previouslyFocused)) previouslyFocused.focus(); } catch (e) {}
  }
  overlay.__alloDestroy = destroy;
  function onKey(e) {
    if (e.defaultPrevented) return;
    if (e.key === 'Escape') { if (e.isComposing || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey) return; e.preventDefault(); e.stopPropagation(); destroy(); return; }
    if (e.key !== 'Tab') return;
    if (e.isComposing || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey) return;
    var candidates = Array.from(overlay.querySelectorAll('button:not([disabled]),a[href],input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])')).filter(function (el) {
      if (el.hidden || el.getAttribute('aria-hidden') === 'true' || el.closest('[hidden], [inert], [aria-hidden="true"]')) return false;
      for (var cur = el; cur && cur !== overlay; cur = cur.parentElement) {
        var st = typeof window.getComputedStyle === 'function' ? window.getComputedStyle(cur) : null;
        if (st && (st.display === 'none' || st.visibility === 'hidden')) return false;
      }
      return true;
    });
    var rectFocusable = candidates.filter(function (el) { return el.getClientRects().length > 0; });
    var focusable = rectFocusable.length ? rectFocusable : candidates;
    if (!focusable.length) { e.preventDefault(); overlay.focus(); return; }
    var first = focusable[0], last = focusable[focusable.length - 1];
    if (focusable.indexOf(document.activeElement) === -1) { e.preventDefault(); (e.shiftKey ? last : first).focus(); return; }
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
  document.addEventListener('keydown', onKey, true);
  closeBtn.onclick = destroy;
  _voCg3dEnsure().then(function (ok) {
    if (!overlay.parentNode) return;
    var E = window.AlloModules && window.AlloModules.ConceptGraphEngine;
    var CG3D = window.AlloModules && window.AlloModules.ConceptGraph3D;
    if (!ok || !E || !CG3D) { status.textContent = '⚠️ ' + (t('concept_map.view_3d_failed') || 'The 3D view could not load here. Open the latest Canvas link and try again — the outline still works.'); return; }
    // A saved STRAND arrangement (any categorical/string z — every pre-layout
    // save and every AI 'arrange by meaning' result) keeps the classic
    // strand-plane view; otherwise known organizer types get their own 3D shape
    // (venn clusters + shared lens, story arc, fishbone ribs, facing T-chart
    // walls, …) via the engine's applyStructureLayout.
    var savedStrandZ = !!(opts.arrangement && opts.arrangement.axisValues && Object.keys(opts.arrangement.axisValues).some(function (id) {
      var av = opts.arrangement.axisValues[id];
      return av && typeof av.z === 'string';
    }));
    function buildGraph(withShape) {
      var g = nodes.length
        ? E.fromConceptMap(nodes, Array.isArray(opts.edges) ? opts.edges : [], opts.structureType || null)
        : E.adaptGenerated(generated);
      if (withShape && !nodes.length && E.applyStructureLayout) g = E.applyStructureLayout(g);
      // Deterministic default placement (reading order × tree depth × strand)
      // fills anything the shaped layout didn't place.
      if (E.ensureDefaultAxisValues) g = E.ensureDefaultAxisValues(g);
      return g;
    }
    var graph = buildGraph(!savedStrandZ);
    if (opts.arrangement && E.applyArrangement) graph = E.applyArrangement(graph, opts.arrangement);
    var canPersist = typeof opts.onArrangementChange === 'function';
    function setHint() {
      var shaped = !!(graph && graph.meta && graph.meta.layout);
      if (canPersist) {
        hint.textContent = shaped
          ? (t('concept_map.view_3d_controls_edit_shaped') || 'Drag a node to place it · drag space to orbit · scroll to zoom · placement follows the organizer')
          : (t('concept_map.view_3d_controls_edit') || 'Drag a node to place it · drag space to orbit · scroll to zoom · depth = strand');
      } else if (shaped) {
        hint.textContent = t('concept_map.view_3d_controls_shaped') || 'Drag to orbit · scroll to zoom · placement follows the organizer';
      }
    }
    var renderOpts = { t: t };
    if (canPersist) {
      renderOpts.editable = true;
      renderOpts.onArrangementChange = function (arr) {
        try { if (E.applyArrangement) graph = E.applyArrangement(graph, arr); } catch (e) {}   // keep closure graph fresh for a later AI arrange
        try { opts.onArrangementChange(arr); } catch (e) {}
      };
    }
    setHint();
    if (status.parentNode) status.parentNode.removeChild(status);
    // 📷 Snapshot — capture the WebGL view to a PNG so 3D work isn't trapped
    // on screen (portfolios, documents, family comms). Renders synchronously
    // inside handle.snapshot(), so no preserveDrawingBuffer cost.
    var snapBtn = document.createElement('button');
    snapBtn.type = 'button';
    snapBtn.textContent = '📷 ' + (t('concept_map.view_3d_snapshot') || 'Snapshot');
    snapBtn.setAttribute('aria-label', t('concept_map.view_3d_snapshot_tip') || 'Save a picture of the 3D view');
    snapBtn.title = t('concept_map.view_3d_snapshot_tip') || 'Save a picture of the 3D view';
    snapBtn.style.cssText = 'font-size:12px;font-weight:700;padding:6px 12px;min-height:44px;border-radius:8px;border:1px solid #334155;white-space:nowrap;background:transparent;color:#cbd5e1;cursor:pointer;';
    header.insertBefore(snapBtn, closeBtn);
    snapBtn.onclick = function () {
      var url = null;
      try { url = handle && handle.snapshot ? handle.snapshot() : null; } catch (e) {}
      if (!url) { addToast(t('concept_map.view_3d_snapshot_failed') || 'Could not capture the 3D view here.', 'error'); return; }
      try {
        var a = document.createElement('a');
        var slug = String(opts.title || 'concept-map').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'concept-map';
        a.href = url; a.download = slug + '-3d.png';
        document.body.appendChild(a); a.click(); document.body.removeChild(a);
        addToast('📷 ' + (t('concept_map.view_3d_snapshot_saved') || 'Snapshot saved'), 'success');
      } catch (e) { addToast(t('concept_map.view_3d_snapshot_failed') || 'Could not capture the 3D view here.', 'error'); }
    };
    if (canPersist && opts.canReset !== false) {
      // Parity with the embedded view: clear the saved arrangement and glide back
      // to the deterministic default layout.
      var resetArrBtn = document.createElement('button');
      resetArrBtn.type = 'button';
      resetArrBtn.textContent = '↺ ' + (t('concept_space.reset') || 'Reset arrangement');
      resetArrBtn.style.cssText = 'font-size:12px;font-weight:700;padding:6px 12px;min-height:44px;border-radius:8px;border:1px solid #334155;white-space:nowrap;background:transparent;color:#cbd5e1;cursor:pointer;';
      header.insertBefore(resetArrBtn, closeBtn);
      resetArrBtn.onclick = function () {
        try { opts.onArrangementChange(null); } catch (e) {}
        graph = buildGraph(true);   // reset always returns to the organizer-shaped default
        setHint();
        try { if (handle && handle.destroy) handle.destroy(); } catch (e) {}
        handle = CG3D.render(body, graph, renderOpts);
      };
    }
    if (_alloRuntimeAiAvailable()) {
      aiBtn = document.createElement('button');
      aiBtn.type = 'button';
      aiBtn.textContent = '✨ ' + (t('concept_map.view_3d_arrange') || 'Arrange by meaning');
      aiBtn.style.cssText = 'font-size:12px;font-weight:800;padding:6px 12px;min-height:44px;border-radius:8px;border:none;white-space:nowrap;background:linear-gradient(90deg,#7c3aed,#4f46e5);color:#fff;cursor:pointer;';
      header.insertBefore(aiBtn, closeBtn);
      aiBtn.onclick = function () {
        aiBtn.disabled = true; var prev = aiBtn.textContent; aiBtn.textContent = '… ' + (t('concept_map.view_3d_arranging') || 'Arranging');
        E.layoutWithGemini(graph, window.callGemini, { topic: opts.title || '' }).then(function (merged) {
          if (!overlay.parentNode) return;
          graph = merged;
          // AI arrange scores nodes on semantic axes with categorical z — hand
          // the view back to the classic strand planes (Reset restores the shape).
          if (graph.meta && graph.meta.layout) {
            var m2 = Object.assign({}, graph.meta); delete m2.layout;
            graph = Object.assign({}, graph, { meta: m2 });
          }
          setHint();
          if (canPersist && E.extractArrangement) { try { opts.onArrangementChange(E.extractArrangement(graph)); } catch (e) {} }
          try { if (handle && handle.destroy) handle.destroy(); } catch (e) {}
          handle = CG3D.render(body, graph, renderOpts);
        }).catch(function () { addToast(t('concept_map.view_3d_arrange_failed') || 'AI arrange failed', 'error'); })
          .then(function () { if (aiBtn) { aiBtn.disabled = false; aiBtn.textContent = prev; } });
      };
    }
    handle = CG3D.render(body, graph, renderOpts);
  });
  return destroy;
}

// ── Embedded 3D host for the '3D Concept Space' organizer type ──────
// For this structureType the 3D scene IS the primary surface (not an overlay): the
// engine builds a graph straight from {main, branches}, the saved arrangement
// (data.conceptSpace) re-applies on top, and constrained edits persist back through
// onPersist. ConceptGraph3D owns the a11y spine (sr-only reading-order outline that
// becomes visible on any load/WebGL failure), and this component adds its own
// static-outline fallback for the case where the modules themselves never load.
const ConceptSpace3DView = ({ data, title, t, addToast, onSafetyFlag, callImagen, onPersist, playSound, onScoreUpdate, onGameComplete, isTeacherMode, armed, recallArmed, challengeLiveReadiness, recallLiveReadiness, onChallengeArm, onChallengeClose, onRecallArm, onRecallClose, onActivityReady, onActivityFailed }) => { if (typeof t === 'function') _alloW2PropT = t; 
    const hasContent = Array.isArray(data?.branches) && data.branches.length > 0;
    const hostRef = React.useRef(null);
    const handleRef = React.useRef(null);
    const graphRef = React.useRef(null);
    const [ready, setReady] = React.useState(false);
    const [failed, setFailed] = React.useState(false);
    const [arranging, setArranging] = React.useState(false);
    const arrangementRun = React.useRef(0);
    const cancelArrangement = React.useCallback(() => {
        arrangementRun.current += 1;
        setArranging(false);
    }, []);
    const [nonce, setNonce] = React.useState(0);   // bump to rebuild the scene from persisted data
    const persist = typeof onPersist === 'function' ? onPersist : null;
    // ── Per-node art (AI image / Prim3D sculpture), same engine the Memory
    //    Palace + Geometry Sandbox use. Hung off the click-a-node selection:
    //    the module fires onSelectNode, we render controls, it renders the art
    //    above the node. Persists to data.conceptArt (NOT conceptSpace, so it
    //    never touches the arrangement) via onPersist. ──
    const canImagen = typeof callImagen === 'function' && _alloAiUsableKind('images', callImagen);
    // ── Constellation mode (docs §4.5): student-weighted concept links rendered as
    //    line brightness. Weights persist under data.constellation (own store — never
    //    touches the arrangement); each entry { w, why, ai, aiWhy } keyed by the
    //    unordered pair. Honest framing: brightness = the STUDENT's judgment; the AI
    //    comparison shows where mental maps differ (spreading-activation-style
    //    semantic relatedness — not literally "how neural networks work"). ──
    const constelWeights = data?.constellation || {};
    const constelRef = React.useRef({}); constelRef.current = constelWeights;
    const [constelOpen, setConstelOpen] = React.useState(false);
    const [constelMode, setConstelMode] = React.useState('off');   // off | mine | ai | diff
    const [constelA, setConstelA] = React.useState('');
    const [constelB, setConstelB] = React.useState('');
    const [constelW, setConstelW] = React.useState(0.5);
    const [constelWhy, setConstelWhy] = React.useState('');
    const [constelBusy, setConstelBusy] = React.useState(false);
    const [selectedNode, setSelectedNode] = React.useState(null);   // {id,label,category,summary,artType} | null
    const selectedNodeRef = React.useRef(null);
    // The scene follows content changes, never changes to the arrangement.
    const dataKey = JSON.stringify({ m: data?.main, b: (Array.isArray(data?.branches) ? data.branches : []).map((b) => ({ t: b?.title, i: Array.isArray(b?.items) ? b.items : [] })) });
    const artRef = React.useRef(data?.conceptArt || {});
    const lastArtRef = React.useRef({ key: dataKey, art: data?.conceptArt });
    // Local renders can run before the host echoes a saved piece of art.
    if (lastArtRef.current.key !== dataKey || lastArtRef.current.art !== data?.conceptArt) {
        lastArtRef.current = { key: dataKey, art: data?.conceptArt };
        artRef.current = data?.conceptArt || {};
    }
    const artAliveRef = React.useRef(true);
    React.useEffect(() => {
        artAliveRef.current = true;
        return () => { artAliveRef.current = false; };
    }, []);
    const [artType, setArtType] = React.useState('sculpture');   // 'sculpture' | 'image'
    const [directPrompt, setDirectPrompt] = React.useState('');
    const [directEval, setDirectEval] = React.useState(null);    // {verdict, reason, enhancedPrompt} | null
    const [directBusy, setDirectBusy] = React.useState(null);    // 'evaluating' | 'generating' | null
    const [refinePrompt, setRefinePrompt] = React.useState('');
    const [refineBusy, setRefineBusy] = React.useState(false);
    // A review may finish after a node is closed and selected again.
    const nodeRequestRef = React.useRef(0);
    const beginNodeRequest = () => {
        const id = ++nodeRequestRef.current;
        return () => artAliveRef.current && nodeRequestRef.current === id;
    };
    const selectArtNode = React.useCallback((node) => {
        nodeRequestRef.current += 1;
        selectedNodeRef.current = node;
        setSelectedNode(node);
        setDirectBusy(null); setRefineBusy(false);
        setDirectEval(null); setDirectPrompt(''); setRefinePrompt('');
    }, []);
    // ── Batch furnish (TEACHER ONLY) — the Memory Palace's Furnish/Sculpt pass
    //    ported to the concept space: walk every un-arted node, make one piece
    //    each, reveal it live, persist incrementally (no remount, so a mid-run
    //    close keeps whatever was already made). Two deliberate differences from
    //    the palace: (1) SCULPTURES are the default lane — a Prim3D recipe is
    //    ~1 KB of JSON while a batch of base64 images can blow past the browser
    //    storage budget, and a concept space has far more nodes than a palace has
    //    loci; (2) an optional mnemonic pre-pass supplies the vivid imagery that
    //    the palace gets from the dispatcher. Per-node creation below stays open
    //    to students — the generation effect is the point of that path. ──
    const [furnishOpen, setFurnishOpen] = React.useState(false);
    const [furnishMode, setFurnishMode] = React.useState('sculpture');   // 'sculpture' | 'image'
    const [furnishing, setFurnishing] = React.useState(null);            // {done, total} | null
    const [useMnemonics, setUseMnemonics] = React.useState(true);
    const furnishRunRef = React.useRef(null);
    // ── Concept Recall — the retrieval half of the loci loop ──
    // Furnishing a space produces memory cues; without a game that USES them the
    // imagery is decoration. This is the palace's Recall Walk for a concept space:
    // node labels are covered, the generated art is the only cue, and you name each
    // one. The palace's pure helpers do the work (buildRecallBank / buildLocusChoices
    // / matchAnswer / scoreRecall) — they only need {loci:[{id,label}]}, so a concept
    // space shapes itself into that and reuses them rather than growing a second,
    // subtly-different scoring rule. Bank mode is the default per the palace's UDL
    // decision; typed Expert mode is teacher-gated for the same reason it is there.
    const [recall, setRecall] = React.useState(null);        // {order:[id], seed} | null
    const [recallIdx, setRecallIdx] = React.useState(0);
    const [recallAnswerMode, setRecallAnswerMode] = React.useState('bank');   // 'bank' | 'typed'
    const [typedAnswer, setTypedAnswer] = React.useState('');
    const [recallFeedback, setRecallFeedback] = React.useState(null);   // {kind, text} | null
    const [recallScore, setRecallScore] = React.useState(null);
    const [describeOpen, setDescribeOpen] = React.useState(false);
    const recallResultsRef = React.useRef({});
    const recallFinishedRef = React.useRef(false);   // guards a double finish (two pending advances)
    const recallStartedByArmRef = React.useRef(false);
    const recallTimersRef = React.useRef([]);
    const recallLaunchRef = React.useRef(0);
    const recallHeadingRef = React.useRef(null);     // focus target across question changes
    React.useEffect(() => () => { recallTimersRef.current.forEach(clearTimeout); recallTimersRef.current = []; }, []);
    // ── Strand Challenge (the 3D-native sort game) ──
    // challenge = {graph, answerKey, targets, strands} from engine.buildStrandChallenge.
    // Placements arrive through the SAME edit pipeline students already use
    // (strand chips / [ ] keys) — the game IS the editing mechanics, scored.
    const [challenge, setChallenge] = React.useState(null);
    const [placedCount, setPlacedCount] = React.useState(0);
    const placedRef = React.useRef({});
    const attemptsRef = React.useRef(0);
    const startedByArmRef = React.useRef(false);   // true when a teacher broadcast started this run
    // Gentle count-UP stopwatch (never a countdown — time pressure is a UDL
    // anti-pattern); the elapsed time rides along in the completion payload.
    const [elapsed, setElapsed] = React.useState(0);
    const elapsedRef = React.useRef(0);
    const [won, setWon] = React.useState(false);
    const challengeWonRef = React.useRef(false);
    const [lastScore, setLastScore] = React.useState(null);
    const [hint, setHint] = React.useState(null);
    const [hintLoading, setHintLoading] = React.useState(false);
    const hintRun = React.useRef(0);
    const clearHint = React.useCallback(() => {
        hintRun.current += 1;
        setHint(null); setHintLoading(false);
    }, []);
    const fmtTime = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
    const challengeEligible = React.useMemo(() => {
        const branches = Array.isArray(data?.branches) ? data.branches : [];
        const items = branches.reduce((s, b) => {
            const list = Array.isArray(b?.items) ? b.items : [];
            return s + list.filter((it) => (it && typeof it === 'object' ? (it.text || it.label || it.name || it.title) : it)).length;
        }, 0);
        return branches.length >= 2 && items >= 4;   // same bar as the 2D sort games
    }, [data]);

    React.useEffect(() => {
        let alive = true;
        _voCg3dEnsure().then((ok) => {
            if (!alive) return;
            if (!ok) { setFailed(true); return; }
            // Prim3D is a best-effort sidecar (sculptures need it; images don't).
            _voPrim3dEnsure().then(() => { if (alive) setReady(true); });
        });
        return () => { alive = false; };
    }, []);

    React.useEffect(() => {
        if (!ready || failed || !hostRef.current || !hasContent) return undefined;
        const E = window.AlloModules && window.AlloModules.ConceptGraphEngine;
        const CG3D = window.AlloModules && window.AlloModules.ConceptGraph3D;
        if (!E || !CG3D) { setFailed(true); return undefined; }
        let graph;
        if (challenge) {
            graph = challenge.graph;   // items stripped of strands, answer-leaking edges removed
        } else {
            graph = E.adaptGenerated(data || {});
            if (E.ensureDefaultAxisValues) graph = E.ensureDefaultAxisValues(graph);
            if (data?.conceptSpace && E.applyArrangement) graph = E.applyArrangement(graph, data.conceptSpace);
            graphRef.current = graph;
        }
        let sceneActive = true;
        handleRef.current = CG3D.render(hostRef.current, graph, {
            t,
            autoRotate: false,
            editable: challenge ? true : !!persist,
            // Restore saved art on mount; skipped during a challenge (different graph).
            initialNodeArt: challenge ? {} : (data?.conceptArt || {}),
            // Selection bridge → React art panel. Clears the in-flight prompt/eval
            // when moving to a different node so stale suggestions don't linger.
            onSelectNode: (id, meta) => { if (sceneActive) selectArtNode(meta); },
            onArrangementChange: challenge
                ? ((arr) => {
                    // Collect placements; NEVER persist during a challenge.
                    if (!sceneActive || challengeWonRef.current) return;
                    const placed = {};
                    challenge.targets.forEach((id) => { if (arr && arr.categories && arr.categories[id]) placed[id] = arr.categories[id]; });
                    if (challenge.targets.some(id => placedRef.current[id] !== placed[id])) {
                        setLastScore(null);
                        clearHint();
                    }
                    placedRef.current = placed;
                    setPlacedCount(Object.keys(placed).length);
                })
                : (persist ? ((arr) => {
                    if (!sceneActive) return;
                    cancelArrangement();
                    persist(arr, 'conceptSpace');
                }) : undefined),
        });
        return () => {
            sceneActive = false;
            try { if (handleRef.current && handleRef.current.destroy) handleRef.current.destroy(); } catch (e) {}
            handleRef.current = null;
        };
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [ready, failed, dataKey, nonce, challenge]);

    const _resetRunState = () => {
        placedRef.current = {}; setPlacedCount(0);
        elapsedRef.current = 0; setElapsed(0); setWon(false);
        challengeWonRef.current = false;
        setLastScore(null); clearHint();
    };
    // Imported lessons can reuse a resource ID and all its node IDs. Retire
    // the old round without sending a close event to the newly loaded lesson.
    const activityKeyRef = React.useRef(dataKey);
    React.useEffect(() => {
        if (activityKeyRef.current === dataKey) return;
        activityKeyRef.current = dataKey;
        setChallenge(null); _resetRunState(); attemptsRef.current = 0;
        startedByArmRef.current = false;
        recallLaunchRef.current += 1;
        recallTimersRef.current.forEach(clearTimeout); recallTimersRef.current = [];
        recallStartedByArmRef.current = false;
        setRecall(null); setRecallIdx(0); setTypedAnswer('');
        setRecallFeedback(null); setRecallScore(null); setDescribeOpen(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [dataKey]);
    const startChallenge = (viaArm) => {
        if (isTeacherMode && viaArm !== true && challengeLiveReadiness?.ok === false) {
            if (addToast) addToast(challengeLiveReadiness.message || _vrCopy(t, 'concept_space.setup_incomplete', 'Finish setting up this organizer before starting the student activity.'), 'info');
            return;
        }
        const E = window.AlloModules && window.AlloModules.ConceptGraphEngine;
        if (!E || !E.buildStrandChallenge || !graphRef.current) return;
        const ch = E.buildStrandChallenge(graphRef.current);
        if (!ch.targets.length) { if (addToast) addToast(t('concept_space.challenge_empty') || 'No concepts to sort yet.', 'info'); return; }
        recallLaunchRef.current += 1;
        _resetRunState(); attemptsRef.current = 0;
        startedByArmRef.current = viaArm === true;
        setChallenge(ch);
        if (addToast) addToast(t('concept_space.challenge_start') || '🎯 Every concept fell off its strand! Click one, then pick its strand.', 'info');
        // Teacher start arms every student in the live session (same contract as
        // the 2D sort games' Play buttons).
        if (isTeacherMode && viaArm !== true && typeof onChallengeArm === 'function') { try { onChallengeArm(); } catch (e) {} }
    };
    const exitChallenge = () => {
        setChallenge(null); _resetRunState(); attemptsRef.current = 0;
        startedByArmRef.current = false;
        if (typeof onChallengeClose === 'function') { try { onChallengeClose(); } catch (e) {} }
    };
    const retryChallenge = () => { _resetRunState(); setChallenge((c) => (c ? { ...c } : c)); };   // new identity ⇒ scene remounts fresh

    // Stopwatch: ticks while a run is live, freezes on a win.
    React.useEffect(() => {
        if (!challenge || won) return undefined;
        const iv = setInterval(() => { if (typeof document !== 'undefined' && document.hidden) return; elapsedRef.current += 1; setElapsed(elapsedRef.current); }, 1000);
        return () => clearInterval(iv);
    }, [challenge, won]);

    // Live-session arming: a teacher broadcast starts the challenge for students;
    // clearing the arm (teacher moved on) closes an arm-started run.
    React.useEffect(() => {
        if (armed && !isTeacherMode && !challenge && ready && !failed && hasContent) startChallenge(true);
        else if (!armed && !isTeacherMode && challenge && startedByArmRef.current) { startedByArmRef.current = false; exitChallenge(); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [armed, isTeacherMode, ready, failed, challenge]);
    const checkChallenge = () => {
        const E = window.AlloModules && window.AlloModules.ConceptGraphEngine;
        if (!E || !challenge || !handleRef.current || challengeWonRef.current) return;
        clearHint();
        attemptsRef.current += 1;
        const score = E.scoreStrandChallenge(challenge.answerKey, placedRef.current);
        setLastScore(score);
        const summary = (t('concept_space.challenge_result') || 'Placed {correct} of {total} correctly.')
            .replace('{correct}', String(score.correct)).replace('{total}', String(score.total));
        if (handleRef.current.flagNodes) handleRef.current.flagNodes(score.results, summary);
        const points = score.correct * 10;
        const labelOf = (id) => { const n = (challenge.graph.nodes || []).find((x) => x.id === id); return (n && n.label) || id; };
        if (score.complete) {
            challengeWonRef.current = true;
            setWon(true);
            if (playSound) playSound('correct');
            if (addToast) addToast(t('concept_space.challenge_win') || '🎉 Every concept is on the right strand!', 'success');
            if (onScoreUpdate) onScoreUpdate(points, 'Strand Challenge Complete');
            if (onGameComplete) onGameComplete('strandChallenge3d', { score: points, correctPlacements: score.correct, totalItems: score.total, isPerfect: true, attempts: attemptsRef.current, bestScore: points, timeSeconds: elapsedRef.current, incorrectPlacements: [] });
        } else {
            if (playSound) playSound('reveal');
            if (addToast) addToast(summary, 'info');
            // Partial attempts still reach the teacher dashboard (misconception data),
            // mirroring the 2D sort games' contract.
            if (onGameComplete) onGameComplete('strandChallenge3dAttempt', {
                score: points, correctPlacements: score.correct, totalItems: score.total, isPerfect: false,
                attempts: attemptsRef.current, bestScore: points, timeSeconds: elapsedRef.current,
                incorrectPlacements: Object.keys(score.results).filter((id) => score.results[id] !== 'correct').map((id) => ({
                    itemId: id, itemText: labelOf(id),
                    placedCategoryLabel: placedRef.current[id] || 'unplaced',
                    correctCategoryId: challenge.answerKey[id], correctCategoryLabel: challenge.answerKey[id],
                })),
            });
        }
    };

    // One-shot AI hint about a misplaced concept — engine builds a prompt that
    // NEVER reveals the correct strand; gated on window.callGemini like every
    // other AI affordance.
    const requestHint = () => {
        const E = window.AlloModules && window.AlloModules.ConceptGraphEngine;
        if (!E || !E.buildStrandHintPrompt || !challenge || !lastScore || !_alloRuntimeAiAvailable()) return;
        const badId = Object.keys(lastScore.results).find((id) => lastScore.results[id] !== 'correct');
        if (!badId) return;
        const n = (challenge.graph.nodes || []).find((x) => x.id === badId);
        const prompt = E.buildStrandHintPrompt({
            itemLabel: (n && n.label) || badId,
            placedStrand: placedRef.current[badId] || null,
            strands: challenge.strands,
            topic: data?.main || title || '',
        });
        const request = ++hintRun.current;
        const current = () => artAliveRef.current && hintRun.current === request;
        setHintLoading(true);
        Promise.resolve().then(() => window.callGemini(prompt)).then((res) => {
            if (!current()) return;
            const text = (typeof res === 'string') ? res : ((res && (res.text || res.output || res.response)) || '');
            const clean = String(text).trim().slice(0, 400);
            if (clean) setHint({ label: (n && n.label) || badId, text: clean });
        }).catch(() => { if (current() && addToast) addToast(t('concept_space.hint_failed') || 'Could not fetch a hint right now.', 'error'); })
          .finally(() => { if (current()) setHintLoading(false); });
    };

    const handleArrange = () => {
        const E = window.AlloModules && window.AlloModules.ConceptGraphEngine;
        const CG3D = window.AlloModules && window.AlloModules.ConceptGraph3D;
        if (!E || !graphRef.current || !_alloRuntimeAiAvailable()) return;
        setArranging(true);
        const startGraph = graphRef.current;
        const request = ++arrangementRun.current;
        const current = () => artAliveRef.current && arrangementRun.current === request;
        Promise.resolve().then(() => E.layoutWithGemini(startGraph, window.callGemini, { topic: data?.main || title || '' }))
            .then((merged) => {
                // Left the view or the content changed meanwhile: drop the stale layout.
                if (!artAliveRef.current || graphRef.current !== startGraph) return;
                if (arrangementRun.current !== request) return;
                graphRef.current = merged;
                if (persist && E.extractArrangement) {
                    persist(E.extractArrangement(merged), 'conceptSpace');
                    setNonce((n) => n + 1);
                } else if (hostRef.current && CG3D) {
                    try { if (handleRef.current && handleRef.current.destroy) handleRef.current.destroy(); } catch (e) {}
                    handleRef.current = CG3D.render(hostRef.current, merged, { t, autoRotate: false });
                }
            })
            .catch(() => { if (current() && addToast) addToast(t('concept_map.view_3d_arrange_failed') || 'AI arrange failed', 'error'); })
            .finally(() => { if (current()) setArranging(false); });
    };

    const handleFullscreen = () => {
        openConceptMap3D({
            generated: data,
            arrangement: data?.conceptSpace,
            onArrangementChange: persist ? ((arr) => { persist(arr, 'conceptSpace'); setNonce((n) => n + 1); }) : undefined,
            canReset: !!isTeacherMode,
            title: data?.main || title || '',
            t, addToast,
        });
    };

    // ── Constellation handlers ──
    const constelNodes = React.useMemo(() => {
        try {
            const CG3D = window.AlloModules && window.AlloModules.ConceptGraph3D;
            if (!CG3D || !hasContent) return [];
            return (CG3D.buildScene(data || {}).nodes || []).map((n) => ({ id: n.id, label: n.label }));
        } catch (e) { return []; }
    }, [data, hasContent, ready]);
    const constelRequestRef = React.useRef(0);
    React.useEffect(() => {
        constelRequestRef.current += 1;
        setConstelA(''); setConstelB(''); setConstelWhy(''); setConstelW(0.5);
        setConstelBusy(false);
    }, [dataKey]);
    // apply mode/weight changes to the live scene (also runs after remounts via nonce)
    React.useEffect(() => {
        const H = handleRef.current;
        if (H && H.setConstellation) { try { H.setConstellation({ weights: constelRef.current, mode: constelMode }); } catch (e) {} }
    }, [constelMode, constelWeights, nonce, ready]);
    const _constelApply = (weights, mode) => {
        const H = handleRef.current;
        if (H && H.setConstellation) { try { H.setConstellation({ weights, mode }); } catch (e) {} }
    };
    const saveConstelLink = () => {
        const CG3D = window.AlloModules && window.AlloModules.ConceptGraph3D;
        if (!CG3D || !persist || !constelA || !constelB || constelA === constelB) return;
        const k = CG3D.pairKey(constelA, constelB);
        const prev = constelRef.current[k] || {};
        const next = { ...constelRef.current, [k]: { ...prev, w: constelW, why: constelWhy || prev.why || '' } };
        persist(next, 'constellation');
        const mode = constelMode === 'off' ? 'mine' : constelMode;
        if (constelMode === 'off') setConstelMode('mine');
        _constelApply(next, mode);
        setConstelWhy('');
        if (addToast) addToast(t('cg3d.constel_saved') || '✨ Link weighted — your constellation updated.', 'success');
    };
    const aiRateConstelLink = () => {
        const CG3D = window.AlloModules && window.AlloModules.ConceptGraph3D;
        if (!CG3D || !persist || !constelA || !constelB || constelA === constelB || !_alloRuntimeAiAvailable() || constelBusy) return;
        const la = (constelNodes.find((n) => n.id === constelA) || {}).label || constelA;
        const lb = (constelNodes.find((n) => n.id === constelB) || {}).label || constelB;
        const request = ++constelRequestRef.current;
        const current = () => artAliveRef.current && constelRequestRef.current === request;
        setConstelBusy(true);
        Promise.resolve().then(() => window.callGemini(CG3D.buildRelatednessPrompt(la, lb, data?.main || title || ''), true))
            .then((res) => {
                if (!current()) return;
                const parsed = CG3D.parseRelatedness(_gemText(res));
                if (!parsed) { if (addToast) addToast(t('cg3d.constel_ai_failed') || 'Could not get an AI rating — try again.', 'error'); return; }
                const k = CG3D.pairKey(constelA, constelB);
                const prev = constelRef.current[k] || {};
                const next = { ...constelRef.current, [k]: { ...prev, ai: parsed.score, aiWhy: parsed.why } };
                persist(next, 'constellation');
                const mode = constelMode === 'off' ? 'diff' : constelMode;
                if (constelMode === 'off') setConstelMode('diff');
                _constelApply(next, mode);
                if (addToast) addToast(((t('cg3d.constel_ai_rated') || 'AI rating: {s}. {why}')).replace('{s}', String(Math.round(parsed.score * 100) / 100)).replace('{why}', parsed.why || ''), 'info');
            })
            .catch(() => { if (current() && addToast) addToast(t('cg3d.constel_ai_failed') || 'Could not get an AI rating — try again.', 'error'); })
            .then(() => { if (current()) setConstelBusy(false); });
    };

    // ── Per-node art handlers (mirror the Memory Palace's Sculpt/Direct/Refine,
    //    scoped to the clicked node instead of the walk's current locus) ──
    const _gemText = (res) => (typeof res === 'string') ? res : ((res && (res.text || res.output || res.response)) || '');
    const _asDataUrl = (s) => (typeof s === 'string' && s) ? (/^data:/i.test(s) ? s : ('data:image/png;base64,' + s)) : null;
    // Reflect art into the live scene AND persist it under data.conceptArt, merging
    // into the freshest store (artRef) so sequential gens never clobber each other.
    const _persistNodeArt = (id, art) => {
        const H = handleRef.current;
        if (H) {
            if (art && art.type === 'image' && H.setNodeImage) H.setNodeImage(id, art.dataUrl);
            else if (art && art.type === 'sculpture' && H.setNodeObject) H.setNodeObject(id, art.recipe);
            else if (!art && H.clearNodeArt) H.clearNodeArt(id);
        }
        if (persist) {
            const next = { ...(artRef.current || {}) };
            if (art) next[id] = art; else delete next[id];
            // Write through immediately: a batch furnish fires these back-to-back and
            // must never merge into a pre-write snapshot (the render-time assignment
            // above only refreshes once the parent has round-tripped the persist).
            artRef.current = next;
            persist(next, 'conceptArt');
        }
        // Switch the panel between "create" and "refine" without waiting for a re-render.
        if (selectedNodeRef.current && selectedNodeRef.current.id === id) {
            const meta = { ...selectedNodeRef.current, artType: art ? art.type : null };
            selectedNodeRef.current = meta; setSelectedNode(meta);
        }
    };
    const doSculptFromLabel = () => {
        const P3D = window.AlloModules && window.AlloModules.Prim3D;
        const cur = selectedNodeRef.current;
        if (!P3D || !cur || !persist || directBusy || !_alloRuntimeAiAvailable()) return;
        const current = beginNodeRequest();
        setDirectBusy('generating');
        Promise.resolve().then(() => window.callGemini(P3D.buildRecipePrompt(cur.label), true))
            .then((res) => {
                if (!current()) return;
                const recipe = P3D.parseRecipe(_gemText(res));
                if (recipe) { recipe.name = cur.label; _persistNodeArt(cur.id, { type: 'sculpture', recipe }); if (addToast) addToast(t('concept_space.art_placed') || '✨ Placed! Refine it, or click another concept.', 'success'); }
                else if (addToast) addToast(t('concept_space.art_failed') || 'Could not create that — try again.', 'error');
            })
            .catch(() => { if (addToast && current()) addToast(t('concept_space.art_failed') || 'Could not create that — try again.', 'error'); })
            .then(() => { if (current()) setDirectBusy(null); });
    };
    const handleArtGenerate = (finalPrompt) => {
        const cur = selectedNodeRef.current;
        if (!cur || !persist) return;
        const P3D = window.AlloModules && window.AlloModules.Prim3D;
        const current = beginNodeRequest();
        setDirectBusy('generating'); setDirectEval(null);
        const finish = (art) => {
            if (!current()) return;
            if (art) { _persistNodeArt(cur.id, art); if (addToast) addToast(t('concept_space.art_placed') || '✨ Placed! Refine it, or click another concept.', 'success'); setDirectPrompt(''); }
            else if (addToast) addToast(t('concept_space.art_failed') || 'Could not create that — try again.', 'error');
            setDirectBusy(null);
        };
        if (artType === 'sculpture') {
            if (!P3D || !_alloRuntimeAiAvailable()) { setDirectBusy(null); return; }
            Promise.resolve().then(() => window.callGemini(P3D.buildRecipePrompt(finalPrompt), true))
                .then((res) => { const r = P3D.parseRecipe(_gemText(res)); finish(r ? { type: 'sculpture', recipe: r } : null); })
                .catch(() => finish(null));
        } else {
            if (!canImagen) { setDirectBusy(null); if (addToast) addToast(t('concept_space.art_no_imagen') || 'Image generation is unavailable here — try a sculpture.', 'info'); return; }
            Promise.resolve().then(() => callImagen('A vivid, memorable, slightly surreal illustration: ' + finalPrompt + '. Single clear subject, bright colors, centered composition, storybook style, no text, no words.', 400))
                .then((base64) => finish(_asDataUrl(base64) ? { type: 'image', dataUrl: _asDataUrl(base64) } : null))
                .catch(() => finish(null));
        }
    };
    const handleArtSubmit = () => {
        const cur = selectedNodeRef.current;
        if (!cur || directBusy || !_alloRuntimeAiAvailable()) return;
        const userPrompt = directPrompt.trim();
        if (!userPrompt) return;
        if (_vrCheckStudentPromptSafety(userPrompt, 'concept_space_art', addToast, onSafetyFlag)) return;
        const MP = window.AlloModules && window.AlloModules.MemoryPalace;
        // Opportunistic prompt-eval gate (reject / enhance / approve) — reuses the
        // Palace's generic helper when it's loaded; otherwise generate directly.
        if (!MP || !MP.buildPromptEvalPrompt || !MP.parsePromptEval) { handleArtGenerate(userPrompt); return; }
        const current = beginNodeRequest();
        setDirectBusy('evaluating'); setDirectEval(null);
        const prompt = MP.buildPromptEvalPrompt({ userPrompt, itemLabel: cur.label, mnemonic: '', topic: data?.main || title || '', mode: artType });
        Promise.resolve().then(() => window.callGemini(prompt, true))
            .then((res) => {
                if (!current()) return;
                const ev = MP.parsePromptEval(_gemText(res)) || { verdict: 'ok', reason: '', enhancedPrompt: userPrompt };
                if (ev.verdict === 'ok') handleArtGenerate(ev.enhancedPrompt || userPrompt);
                else { setDirectEval(ev); setDirectBusy(null); }
            })
            .catch(() => { if (current()) handleArtGenerate(userPrompt); });
    };
    const handleArtManualTweak = (kind) => {
        const cur = selectedNodeRef.current;
        if (!cur || !persist) return;
        const art = artRef.current && artRef.current[cur.id];
        if (!art || art.type !== 'sculpture' || !art.recipe) return;
        const TINTS = ['#f87171', '#fbbf24', '#34d399', '#60a5fa', '#a78bfa', '#f472b6', null];
        const rec = art.recipe; const next = { ...rec };
        if (kind === 'bigger') next.scale = Math.min(5, (rec.scale || 1) * 1.25);
        else if (kind === 'smaller') next.scale = Math.max(0.25, (rec.scale || 1) * 0.8);
        else if (kind === 'rotate') next.rotY = (((rec.rotY || 0) + 45) % 360);
        else if (kind === 'recolor') { const i = TINTS.indexOf(rec.tint || null); next.tint = TINTS[(i + 1) % TINTS.length]; }
        _persistNodeArt(cur.id, { type: 'sculpture', recipe: next });
    };
    const handleArtRefine = () => {
        const P3D = window.AlloModules && window.AlloModules.Prim3D;
        const cur = selectedNodeRef.current;
        if (!P3D || !cur || !persist || refineBusy || !_alloRuntimeAiAvailable()) return;
        const art = artRef.current && artRef.current[cur.id];
        const instr = refinePrompt.trim();
        if (!art || art.type !== 'sculpture' || !art.recipe || !instr) return;
        if (_vrCheckStudentPromptSafety(instr, 'concept_space_refine', addToast, onSafetyFlag)) return;
        const rec = art.recipe;
        const current = beginNodeRequest();
        setRefineBusy(true);
        Promise.resolve().then(() => window.callGemini(P3D.buildRefinePrompt(rec, instr), true))
            .then((res) => {
                if (!current()) return;
                const newRec = P3D.parseRecipe(_gemText(res));
                const latest = artRef.current[cur.id]?.recipe;
                if (!latest) return;
                if (newRec) {
                    const { scale, rotY, tint } = latest;
                    _persistNodeArt(cur.id, { type: 'sculpture', recipe: { ...newRec, scale, rotY, tint } });
                    setRefinePrompt('');
                    if (addToast) addToast(t('concept_space.refine_done') || '✨ Refined!', 'success');
                } else if (addToast) addToast(t('concept_space.refine_failed') || 'Could not refine — try rephrasing.', 'error');
            })
            .catch(() => { if (addToast && current()) addToast(t('concept_space.refine_failed') || 'Could not refine — try rephrasing.', 'error'); })
            .then(() => { if (current()) setRefineBusy(false); });
    };
    const handleArtClear = () => {
        const cur = selectedNodeRef.current;
        if (!cur || !persist) return;
        selectArtNode(cur);
        _persistNodeArt(cur.id, null);
        if (addToast) addToast(t('concept_space.art_removed') || 'Removed.', 'info');
    };
    const nodeArtType = (selectedNode && selectedNode.artType) || (selectedNode && artRef.current[selectedNode.id] && artRef.current[selectedNode.id].type) || null;

    // ── Batch furnish handlers (teacher only) ──
    // adaptGenerated is the SAME id convention the scene and data.conceptArt use
    // (root / b0 / b0_i1), so "already has art" is a straight key lookup.
    const artNodes = React.useMemo(() => {
        try {
            const E = window.AlloModules && window.AlloModules.ConceptGraphEngine;
            if (!E || !E.adaptGenerated || !hasContent) return [];
            return (E.adaptGenerated(data || {}).nodes || [])
                .map((n) => ({ id: n && n.id, label: String((n && n.label) || '') }))
                .filter((n) => n.id && n.label);
        } catch (e) { return []; }
    }, [data, hasContent, ready]);
    const furnishTargets = artNodes.filter((n) => !(artRef.current || {})[n.id]);
    // ~300 KB of base64 per 400px illustration is a fair working estimate; the
    // number is shown (not hidden) because localStorage typically dies around 5 MB.
    // FROZEN during a run: the live target count shrinks as pieces land, and a
    // re-rendering role="alert" would re-announce on every single item.
    const furnishNoteCount = furnishing ? furnishing.total : furnishTargets.length;
    const furnishEstMb = Math.round(furnishNoteCount * 0.3 * 10) / 10;
    const furnishHeavy = furnishMode === 'image' && furnishEstMb >= 3;
    const stopFurnish = () => {
        const batch = furnishRunRef.current;
        if (!batch) return;
        furnishRunRef.current = null;
        setFurnishing(null);
        if (addToast) addToast((t('concept_space.furnish_stopped') || 'Stopped — {ok} made so far.').replace('{ok}', String(batch.done)), 'info');
    };
    // Node IDs are reused across lessons. Neither an old graph nor an active
    // quiz may receive a result from the preceding study session.
    React.useEffect(() => {
        selectArtNode(null);
        cancelArrangement();
        furnishRunRef.current = null;
        setFurnishing(null);
    }, [dataKey, challenge, recall, selectArtNode, cancelArrangement]);
    // Bulk create needs bulk undo — otherwise clearing a 30-node furnish means
    // clicking every node. Two-step confirm: this wipes work that cost credits.
    const [clearArmed, setClearArmed] = React.useState(false);
    React.useEffect(() => { if (!furnishOpen) setClearArmed(false); }, [furnishOpen]);
    const artCount = Object.keys(artRef.current || {}).length;
    const handleClearAllArt = () => {
        if (!isTeacherMode || !persist || furnishing) return;
        if (!clearArmed) { setClearArmed(true); return; }
        selectArtNode(selectedNodeRef.current);
        setClearArmed(false);
        const H = handleRef.current;
        const ids = Object.keys(artRef.current || {});
        if (!ids.length) return;
        if (H && H.clearNodeArt) ids.forEach((id) => { try { H.clearNodeArt(id); } catch (e) {} });
        artRef.current = {};
        persist({}, 'conceptArt');
        if (selectedNodeRef.current) {
            const meta = { ...selectedNodeRef.current, artType: null };
            selectedNodeRef.current = meta; setSelectedNode(meta);
        }
        if (addToast) addToast(t('concept_space.furnish_cleared') || 'Removed the art from every concept.', 'info');
    };
    const handleFurnishAll = () => {
        const E = window.AlloModules && window.AlloModules.ConceptGraphEngine;
        const P3D = window.AlloModules && window.AlloModules.Prim3D;
        if (!isTeacherMode || !persist || furnishing || challenge) return;
        if (!_alloRuntimeAiAvailable()) return;
        const wantImages = furnishMode === 'image';
        if (wantImages && !canImagen) {
            if (addToast) addToast(t('concept_space.art_no_imagen') || 'Image generation is unavailable here — try a sculpture.', 'info');
            return;
        }
        if (!wantImages && !P3D) {
            if (addToast) addToast(t('concept_space.art_failed') || 'Could not create that — try again.', 'error');
            return;
        }
        const targets = furnishTargets;
        if (!targets.length) {
            if (addToast) addToast(t('concept_space.furnish_done_already') || 'Every concept already has art.', 'info');
            return;
        }
        const batch = { done: 0 };
        furnishRunRef.current = batch;
        const current = () => artAliveRef.current && furnishRunRef.current === batch;
        setFurnishing({ done: 0, total: targets.length });
        let failures = 0, storageFailed = false;
        const finishBatch = () => {
            if (!current()) return;
            const done = batch.done;
            furnishRunRef.current = null;
            setFurnishing(null);
            if (!addToast) return;
            if (storageFailed) addToast((t('concept_space.furnish_storage_full') || 'Stopped at {ok} — there is no room left to save more art. Remove some, or use sculptures instead of images.').replace('{ok}', String(done)), 'error');
            else if (failures) addToast((t('concept_space.furnish_partial') || 'Made art for {ok} concepts; {fail} could not be generated.').replace('{ok}', String(done)).replace('{fail}', String(failures)), 'info');
            else addToast(t('concept_space.furnish_done') || '✨ Every concept furnished — orbit the space to meet them.', 'success');
        };
        // A persist that throws is almost always a full storage quota. Generating the
        // remaining N pieces would burn credits on art that cannot be saved, so the
        // whole run stops instead of failing one item at a time.
        const place = (id, art) => {
            if (!current() || artRef.current[id]) return;
            try { _persistNodeArt(id, art); batch.done += 1; }
            catch (e) { storageFailed = true; }
        };
        // mnemonics = {nodeId: vivid image sentence} | null. Sequential from here:
        // one piece lands (and persists) before the next starts, exactly like the palace.
        const run = (mnemonics) => {
            const step = (i) => {
                if (!current()) return;
                if (i >= targets.length || storageFailed) { finishBatch(); return; }
                const n = targets[i];
                // Kept WITH the art: the same sentence is the generation cue now and
                // the picture's text description in a Recall run later.
                const mnem = (mnemonics && mnemonics[n.id]) || null;
                const subject = mnem || n.label;
                const after = () => {
                    if (!current()) return;
                    setFurnishing({ done: i + 1, total: targets.length });
                    step(i + 1);
                };
                if (wantImages) {
                    Promise.resolve().then(() => callImagen('A vivid, memorable, slightly surreal illustration: ' + subject + '. Single clear subject, bright colors, centered composition, storybook style, no text, no words.', 400))
                        .then((b64) => {
                            if (!current()) return;
                            const url = _asDataUrl(b64);
                            if (url) place(n.id, mnem ? { type: 'image', dataUrl: url, mnemonic: mnem } : { type: 'image', dataUrl: url });
                            else failures += 1;
                        })
                        .catch(() => { failures += 1; })
                        .then(after);
                } else {
                    Promise.resolve().then(() => window.callGemini(P3D.buildRecipePrompt(subject), true))
                        .then((res) => {
                            if (!current()) return;
                            const recipe = P3D.parseRecipe(_gemText(res));
                            if (recipe) { recipe.name = n.label; place(n.id, mnem ? { type: 'sculpture', recipe, mnemonic: mnem } : { type: 'sculpture', recipe }); }
                            else failures += 1;
                        })
                        .catch(() => { failures += 1; })
                        .then(after);
                }
            };
            step(0);
        };
        // One extra call up front turns bare labels into method-of-loci imagery.
        // A failure here is non-fatal — the batch falls back to the plain labels.
        if (useMnemonics && E && E.buildNodeMnemonicPrompt && E.parseNodeMnemonics) {
            Promise.resolve().then(() => window.callGemini(E.buildNodeMnemonicPrompt(targets, { topic: data?.main || title || '' }), true))
                .then((res) => { if (current()) run(E.parseNodeMnemonics(_gemText(res))); })
                .catch(() => { if (current()) run(null); });
        } else run(null);
    };

    // ── Concept Recall handlers ──
    // Only nodes that actually carry art can be asked about: the art IS the question.
    const artedNodes = artNodes.filter((n) => (artRef.current || {})[n.id]);
    const recallEligible = artedNodes.length >= 3;
    const recallCurrentId = recall ? recall.order[recallIdx] : null;
    const recallCurrent = recallCurrentId ? (artNodes.find((n) => n.id === recallCurrentId) || null) : null;
    const recallCurrentArt = recallCurrentId ? (artRef.current || {})[recallCurrentId] : null;
    // The mnemonic is the picture's description in words. It is exposed as the
    // accessible equivalent of the cue rather than held back as a reward: a screen
    // reader cannot see a WebGL sculpture, and without a description the game is not
    // harder for that student, it is unplayable. Sighted students can open the same
    // text — that is parity, not an advantage.
    const recallDescription = (recallCurrentArt && recallCurrentArt.mnemonic) || null;
    const _pseudoPalace = React.useMemo(
        () => ({ loci: artedNodes.map((n) => ({ id: n.id, label: n.label })) }),
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [artNodes, data?.conceptArt]
    );
    const recallChoices = React.useMemo(() => {
        const MP = window.AlloModules && window.AlloModules.MemoryPalace;
        if (!MP || !MP.buildLocusChoices || !recall || !recallCurrentId) return [];
        try { return MP.buildLocusChoices(_pseudoPalace, recallCurrentId, { seed: recall.seed }) || []; }
        catch (e) { return []; }
    }, [_pseudoPalace, recall, recallCurrentId]);

    const _recallAnnounce = (order, idx) => (t('concept_space.recall_position') || 'Concept {n} of {total}. Its name is hidden — use the picture to name it.')
        .replace('{n}', String(idx + 1)).replace('{total}', String(order.length));
    const _spotlight = (order, idx) => {
        const H = handleRef.current;
        if (!H || !H.flagNodes) return;
        try { H.flagNodes({ [order[idx]]: 'current' }, _recallAnnounce(order, idx)); } catch (e) {}
    };
    const startRecall = (viaArm = false) => {
        if (!recallEligible || challenge || furnishing) return;
        const startedFromArm = viaArm === true;
        if (isTeacherMode && !startedFromArm && recallLiveReadiness?.ok === false) {
            if (addToast) addToast(recallLiveReadiness.message || _vrCopy(t, 'concept_space.recall_setup_incomplete', 'Finish setting up Concept Recall before starting the student activity.'), 'info');
            return;
        }
        const launch = ++recallLaunchRef.current;
        const begin = () => {
            if (recallLaunchRef.current !== launch) return;
            const MP = window.AlloModules && window.AlloModules.MemoryPalace;
            if (!MP || !MP.buildRecallBank) {
                if (addToast) addToast(t('concept_space.recall_unavailable') || 'The recall game could not load — try again.', 'error');
                return;
            }
            const seed = (Date.now() % 100000) + 1;
            let order;
            try { order = (MP.buildRecallBank({ loci: artedNodes.map((n) => ({ id: n.id, label: n.label })) }, seed) || []).map((l) => l.id); }
            catch (e) { order = artedNodes.map((n) => n.id); }
            if (!order.length) return;
            recallResultsRef.current = {};
            recallFinishedRef.current = false;
            setRecallIdx(0); setTypedAnswer(''); setRecallFeedback(null); setRecallScore(null); setDescribeOpen(false);
            recallStartedByArmRef.current = startedFromArm;
            setRecall({ order, seed });
            if (playSound) { try { playSound('start'); } catch (e) {} }
            if (isTeacherMode && !startedFromArm && typeof onRecallArm === 'function') { try { onRecallArm(); } catch (e) {} }
        };
        const MP = window.AlloModules && window.AlloModules.MemoryPalace;
        if (MP && MP.buildRecallBank) begin();
        else _voPalaceEnsure().then(() => { if (artAliveRef.current) begin(); });
    };
    const exitRecall = () => {
        recallLaunchRef.current += 1;
        recallTimersRef.current.forEach(clearTimeout); recallTimersRef.current = [];
        recallFinishedRef.current = false;
        setRecall(null); setRecallIdx(0); setTypedAnswer('');
        recallStartedByArmRef.current = false;
        setRecallFeedback(null); setDescribeOpen(false);
        const H = handleRef.current;
        try { if (H && H.uncoverAll) H.uncoverAll(); } catch (e) {}
        try { if (H && H.flagNodes) H.flagNodes({}, ''); } catch (e) {}
        if (typeof onRecallClose === 'function') { try { onRecallClose(); } catch (e) {} }
    };
    React.useEffect(() => {
        if (recallArmed && !isTeacherMode && !recall && ready && !failed && hasContent) startRecall(true);
        else if (!recallArmed && !isTeacherMode && recall && recallStartedByArmRef.current) exitRecall();
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [recallArmed, isTeacherMode, ready, failed, recall, hasContent]);
    React.useEffect(() => {
        if (isTeacherMode) return;
        const launchActive = (armed && challenge) || (recallArmed && recall);
        if (!launchActive) return;
        if (failed) { if (typeof onActivityFailed === 'function') onActivityFailed(); return; }
        if (ready && handleRef.current && typeof onActivityReady === 'function') onActivityReady();
    }, [armed, recallArmed, challenge, recall, ready, failed, isTeacherMode, onActivityReady, onActivityFailed]);
    const _finishRecall = (results, order) => {
        if (recallFinishedRef.current) return;   // two pending advances must not both score
        recallFinishedRef.current = true;
        const MP = window.AlloModules && window.AlloModules.MemoryPalace;
        let score = null;
        try { score = MP && MP.scoreRecall ? MP.scoreRecall(results) : null; } catch (e) { score = null; }
        setRecallScore(score);
        const H = handleRef.current;
        try { if (H && H.uncoverAll) H.uncoverAll(); } catch (e) {}
        try { if (H && H.flagNodes) H.flagNodes({}, ''); } catch (e) {}
        if (!score) return;
        if (score.points > 0 && typeof onScoreUpdate === 'function') { try { onScoreUpdate(score.points); } catch (e) {} }
        if (typeof onGameComplete === 'function') {
            try {
                onGameComplete(score.perfect ? 'conceptRecall' : 'conceptRecallAttempt', {
                    total: score.total, firstTry: score.firstTry, eventual: score.eventual,
                    revealed: score.revealed, points: score.points, perfect: score.perfect,
                    // Per-node detail so a teacher dashboard can see WHICH concepts did not stick.
                    perNode: order.map((id) => ({ id, ...(results[id] || {}) })),
                });
            } catch (e) {}
        }
    };
    const _advanceRecall = () => {
        if (!recall) return;
        const order = recall.order;
        const next = recallIdx + 1;
        if (next >= order.length) { _finishRecall(recallResultsRef.current, order); return; }
        setRecallIdx(next); setTypedAnswer(''); setRecallFeedback(null); setDescribeOpen(false);
    };
    const _recordAndAdvance = (id, result) => {
        recallResultsRef.current = { ...recallResultsRef.current, [id]: result };
        const H = handleRef.current;
        try { if (H && H.revealNode) H.revealNode(id); } catch (e) {}
        const timer = setTimeout(() => {
            recallTimersRef.current = recallTimersRef.current.filter((x) => x !== timer);
            if (artAliveRef.current) _advanceRecall();
        }, 900);
        recallTimersRef.current.push(timer);
    };
    const submitRecallAnswer = (given) => {
        const MP = window.AlloModules && window.AlloModules.MemoryPalace;
        if (!recall || !recallCurrent || !MP || recallFeedback) return;
        const prev = recallResultsRef.current[recallCurrent.id] || { attempts: 0 };
        const attempts = (prev.attempts || 0) + 1;
        let ok = false;
        try { ok = !!MP.matchAnswer(recallCurrent.label, given); } catch (e) { ok = false; }
        if (ok) {
            setRecallFeedback({ kind: 'correct', text: (t('concept_space.recall_correct') || 'Yes — {label}.').replace('{label}', recallCurrent.label) });
            if (playSound) { try { playSound('correct'); } catch (e) {} }
            _recordAndAdvance(recallCurrent.id, { correct: true, attempts });
            return;
        }
        recallResultsRef.current = { ...recallResultsRef.current, [recallCurrent.id]: { correct: false, attempts } };
        if (playSound) { try { playSound('incorrect'); } catch (e) {} }
        if (attempts >= 3) {
            // Third miss: show the answer, score it as revealed (no points), move on.
            setRecallFeedback({ kind: 'revealed', text: (t('concept_space.recall_revealed') || 'This one was {label}.').replace('{label}', recallCurrent.label) });
            _recordAndAdvance(recallCurrent.id, { correct: false, attempts, revealed: true });
            return;
        }
        setRecallFeedback({ kind: 'retry', text: t('concept_space.recall_retry') || 'Not that one — look at the picture again.' });
        const timer = setTimeout(() => {
            recallTimersRef.current = recallTimersRef.current.filter((x) => x !== timer);
            if (artAliveRef.current) { setRecallFeedback(null); setTypedAnswer(''); }
        }, 1100);
        recallTimersRef.current.push(timer);
    };
    const revealRecallAnswer = () => {
        if (!recall || !recallCurrent || recallFeedback) return;
        const prev = recallResultsRef.current[recallCurrent.id] || { attempts: 0 };
        setRecallFeedback({ kind: 'revealed', text: (t('concept_space.recall_revealed') || 'This one was {label}.').replace('{label}', recallCurrent.label) });
        _recordAndAdvance(recallCurrent.id, { correct: false, attempts: prev.attempts || 0, revealed: true });
    };
    // Cover the labels for the whole run, and put them back when it ends. Re-runs on
    // `nonce`/`ready` so a scene rebuild mid-run does not hand the answers back.
    React.useEffect(() => {
        const H = handleRef.current;
        if (!H || !recall) return undefined;
        try { if (H.coverNodes) H.coverNodes(recall.order, '?'); } catch (e) {}
        Object.keys(recallResultsRef.current).forEach((id) => {
            try { if (H.revealNode) H.revealNode(id); } catch (e) {}   // already-answered stay revealed
        });
        return () => { try { if (H.uncoverAll) H.uncoverAll(); } catch (e) {} };
    }, [recall, nonce, ready]);
    // Spotlight the node in question — with every label covered there is otherwise
    // no way to tell which '?' is being asked, and this carries the SR announcement.
    React.useEffect(() => {
        if (!recall || recallScore) return;
        _spotlight(recall.order, recallIdx);
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [recall, recallIdx, recallScore, nonce, ready]);
    // A Strand Challenge and a Recall run cannot both own the scene.
    React.useEffect(() => { if (challenge && recall) exitRecall(); // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [challenge]);
    // Move focus to the panel heading when the run starts, when the question
    // changes, and when the summary replaces the question. Each of those removes
    // the control the user was on — the choice button they just pressed is
    // unmounted — so without this focus falls to <body> and a keyboard or screen
    // reader user is dropped at the top of the document mid-game (WCAG 2.4.3).
    React.useEffect(() => {
        if (!recall) return;
        const el = recallHeadingRef.current;
        if (el) { try { el.focus(); } catch (e) {} }
    }, [recall, recallIdx, recallScore]);

    return (
        <div className="max-w-6xl mx-auto">
            <div className="flex items-center justify-between gap-2 mb-3 flex-wrap">
                <div className="text-xs text-slate-600">
                    {challenge
                        ? (t('concept_space.challenge_hint') || '🎯 Click a fallen concept, then give it a strand (chips in its panel, or [ and ] keys). Check when ready.')
                        : (t('concept_space.hint') || 'Position carries meaning: left → right = sequence · higher = more abstract · depth = strand.')}
                </div>
                <div className="flex items-center gap-2">
                    {challenge ? (
                        <>
                            <span className="text-xs font-bold text-indigo-700 bg-indigo-50 border border-indigo-200 px-3 py-1.5 rounded-full tabular-nums">
                                ⏱ {fmtTime(elapsed)} · {(t('concept_space.challenge_progress') || '{placed}/{total} placed')
                                    .replace('{placed}', String(placedCount)).replace('{total}', String(challenge.targets.length))}
                            </span>
                            <button type="button"
                                onClick={checkChallenge}
                                disabled={won || placedCount === 0}
                                className="flex items-center gap-1 bg-emerald-700 text-white px-3 py-1.5 rounded-full text-xs font-bold shadow-sm hover:bg-emerald-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                ✔ {t('concept_space.challenge_check') || 'Check placements'}
                            </button>
                            {lastScore && !lastScore.complete && _alloRuntimeAiAvailable() && (
                                <button type="button"
                                    onClick={requestHint}
                                    disabled={hintLoading}
                                    className="flex items-center gap-1 bg-amber-100 text-amber-800 border border-amber-300 px-3 py-1.5 rounded-full text-xs font-bold hover:bg-amber-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                    title={t('concept_space.hint_tooltip') || 'Get a nudge about one misplaced concept — the answer is never given away'}
                                >
                                    💡 {hintLoading ? (t('common.loading') || 'Loading…') : (t('concept_space.hint_button') || 'Hint')}
                                </button>
                            )}
                            <button type="button"
                                onClick={retryChallenge}
                                className="flex items-center gap-1 bg-white text-slate-600 border border-slate-300 px-3 py-1.5 rounded-full text-xs font-bold hover:bg-slate-50 transition-colors"
                            >
                                ↺ {t('concept_space.challenge_retry') || 'Retry'}
                            </button>
                            <button type="button"
                                onClick={exitChallenge}
                                className="flex items-center gap-1 bg-white text-slate-600 border border-slate-300 px-3 py-1.5 rounded-full text-xs font-bold hover:bg-slate-50 transition-colors"
                            >
                                {t('concept_space.challenge_exit') || 'Exit challenge'}
                            </button>
                        </>
                    ) : recall ? (
                        <>
                            <span className="text-xs font-bold text-sky-700 bg-sky-50 border border-sky-200 px-3 py-1.5 rounded-full tabular-nums">
                                🧠 {(t('concept_space.recall_progress') || '{n} of {total}')
                                    .replace('{n}', String(Math.min(recallIdx + 1, recall.order.length))).replace('{total}', String(recall.order.length))}
                            </span>
                            {!recallScore && (
                                <div className="flex items-center gap-0.5 bg-slate-100 rounded-full p-0.5" role="group" aria-label={t('concept_space.recall_mode_label') || 'How to answer'}>
                                    <button type="button"
                                        onClick={() => { setRecallAnswerMode('bank'); setTypedAnswer(''); }}
                                        aria-pressed={recallAnswerMode === 'bank' ? 'true' : 'false'}
                                        className={`px-2.5 py-1 rounded-full text-xs font-bold transition-colors ${recallAnswerMode === 'bank' ? 'bg-sky-700 text-white' : 'text-slate-600 hover:bg-slate-200'}`}
                                    >
                                        {t('concept_space.recall_mode_bank') || 'Choose'}
                                    </button>
                                    {isTeacherMode && (
                                        <button type="button"
                                            onClick={() => setRecallAnswerMode('typed')}
                                            aria-pressed={recallAnswerMode === 'typed' ? 'true' : 'false'}
                                            title={t('concept_space.recall_mode_typed_tooltip') || 'Expert: type the name instead of choosing it'}
                                            className={`px-2.5 py-1 rounded-full text-xs font-bold transition-colors ${recallAnswerMode === 'typed' ? 'bg-sky-700 text-white' : 'text-slate-600 hover:bg-slate-200'}`}
                                        >
                                            {t('concept_space.recall_mode_typed') || 'Type'}
                                        </button>
                                    )}
                                </div>
                            )}
                            {recallScore && (
                                <button type="button"
                                    onClick={startRecall}
                                    className="flex items-center gap-1 bg-white text-slate-600 border border-slate-300 px-3 py-1.5 rounded-full text-xs font-bold hover:bg-slate-50 transition-colors"
                                >
                                    ↺ {t('concept_space.recall_again') || 'Go again'}
                                </button>
                            )}
                            <button type="button"
                                onClick={exitRecall}
                                className="flex items-center gap-1 bg-white text-slate-600 border border-slate-300 px-3 py-1.5 rounded-full text-xs font-bold hover:bg-slate-50 transition-colors"
                            >
                                {t('concept_space.recall_exit') || 'Exit recall'}
                            </button>
                        </>
                    ) : (
                        <>
                            {hasContent && recallEligible && !failed && (
                                <button type="button"
                                    onClick={startRecall}
                                    disabled={isTeacherMode && recallLiveReadiness?.ok === false}
                                    className="flex items-center gap-1 bg-gradient-to-r from-sky-500 to-cyan-500 text-white px-3 py-1.5 rounded-full text-xs font-bold shadow-sm hover:shadow-md hover:scale-105 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                                    title={t('concept_space.recall_tooltip') || 'Practice: every name is hidden — use the picture you made for each concept to name it'}
                                >
                                    🧠 {t('concept_space.recall_play') || 'Concept Recall'}
                                </button>
                            )}
                            {hasContent && challengeEligible && !failed && (
                                <button type="button"
                                    onClick={() => startChallenge(false)}
                                    disabled={isTeacherMode && challengeLiveReadiness?.ok === false}
                                    className="flex items-center gap-1 bg-gradient-to-r from-amber-700 to-orange-700 text-white px-3 py-1.5 rounded-full text-xs font-bold shadow-sm hover:shadow-md hover:scale-105 transition-all motion-safe:animate-[pulse_3s_ease-in-out_infinite] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                                    title={t('concept_space.challenge_tooltip') || 'Practice: every concept falls off its strand — put each one back where it belongs'}
                                >
                                    🎯 {t('concept_space.challenge_play') || 'Strand Challenge'}
                                </button>
                            )}
                            {isTeacherMode && !challenge && !recall && challengeLiveReadiness?.ok === false && (
                                <span role="status" className="max-w-xs rounded-lg border border-amber-300 bg-amber-50 px-2 py-1 text-xs font-bold text-amber-900">{_alloW2T("renderers.ui.strand_challenge", "Strand Challenge:")} {challengeLiveReadiness.message}
                                </span>
                            )}
                            {isTeacherMode && !challenge && !recall && recallLiveReadiness?.ok === false && (
                                <span role="status" className="max-w-xs rounded-lg border border-amber-300 bg-amber-50 px-2 py-1 text-xs font-bold text-amber-900">{_alloW2T("renderers.ui.concept_recall", "Concept Recall:")} {recallLiveReadiness.message}
                                </span>
                            )}
                            {hasContent && _alloRuntimeAiAvailable() && !failed && (
                                <button type="button"
                                    onClick={handleArrange}
                                    disabled={arranging}
                                    className="flex items-center gap-1 bg-gradient-to-r from-violet-600 to-indigo-600 text-white px-3 py-1.5 rounded-full text-xs font-bold shadow-sm hover:shadow-md transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                                    title={t('concept_space.arrange_tooltip') || 'Ask the AI to score every concept on the sequence, abstraction, and strand axes, then re-project the space'}
                                >
                                    ✨ {arranging ? (t('concept_map.view_3d_arranging') || 'Arranging…') : (t('concept_map.view_3d_arrange') || 'Arrange by meaning')}
                                </button>
                            )}
                            {hasContent && persist && isTeacherMode && data?.conceptSpace && !failed && (
                                <button type="button"
                                    onClick={() => { persist(null, 'conceptSpace'); setNonce((n) => n + 1); }}
                                    className="flex items-center gap-1 bg-white text-slate-600 border border-slate-300 px-3 py-1.5 rounded-full text-xs font-bold hover:bg-slate-50 transition-colors"
                                    title={t('concept_space.reset_tooltip') || 'Discard the saved arrangement and return to the default layout'}
                                >
                                    ↺ {t('concept_space.reset') || 'Reset arrangement'}
                                </button>
                            )}
                            {hasContent && persist && isTeacherMode && !failed && _alloRuntimeAiAvailable() && (
                                <button type="button"
                                    onClick={() => setFurnishOpen((o) => !o)}
                                    aria-pressed={furnishOpen ? 'true' : 'false'}
                                    className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold transition-colors border ${furnishOpen || furnishing ? 'bg-fuchsia-600 text-white border-fuchsia-600' : 'bg-white text-fuchsia-700 border-fuchsia-300 hover:bg-fuchsia-50'}`}
                                    title={t('concept_space.furnish_tooltip') || 'Teacher: generate a sculpture or illustration for every concept at once, the way the Memory Palace furnishes its loci'}
                                >
                                    🎨 {furnishing
                                        ? (t('concept_space.furnishing') || 'Furnishing {done}/{total}…')
                                            .replace('{done}', String(furnishing.done)).replace('{total}', String(furnishing.total))
                                        : (t('concept_space.furnish') || 'Furnish all')}
                                </button>
                            )}
                            {hasContent && persist && !failed && (
                                <button type="button"
                                    onClick={() => setConstelOpen((o) => !o)}
                                    aria-pressed={constelOpen ? 'true' : 'false'}
                                    className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold transition-colors border ${constelOpen ? 'bg-slate-800 text-indigo-200 border-slate-800' : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'}`}
                                    title={t('cg3d.constel_tooltip') || 'Constellation: rate how strongly YOU think two concepts connect — your weights light up the links'}
                                >
                                    🌌 {t('cg3d.constel_toggle') || 'Constellation'}
                                </button>
                            )}
                            {hasContent && !failed && (
                                <button type="button"
                                    onClick={handleFullscreen}
                                    className="flex items-center gap-1 bg-white text-indigo-600 border border-indigo-200 px-3 py-1.5 rounded-full text-xs font-bold hover:bg-indigo-50 transition-colors"
                                    title={t('concept_space.fullscreen_tooltip') || 'Open this concept space full screen'}
                                >
                                    ⛶ {t('concept_space.fullscreen') || 'Fullscreen'}
                                </button>
                            )}
                        </>
                    )}
                </div>
            </div>
            {recall && !failed && (
                <div className="mb-3 bg-sky-50 border border-sky-300 rounded-xl px-4 py-3 text-slate-800" role="group" aria-label={t('concept_space.recall_panel_aria') || 'Concept recall'}>
                    {/* One heading for the whole panel, and the focus target the run
                        moves through. Carries the position and the cue's description,
                        so what a screen reader hears is the complete question — the
                        spotlight in the canvas is a visual convenience, not the cue. */}
                    <h3
                        ref={recallHeadingRef}
                        tabIndex={-1}
                        className="text-sm font-extrabold text-sky-800 mb-1 rounded"
                    >
                        {recallScore
                            ? '🧠 ' + (t('concept_space.recall_summary') || 'Named {first} of {total} first try.')
                                .replace('{first}', String(recallScore.firstTry)).replace('{total}', String(recallScore.total))
                            : (t('concept_space.recall_question') || 'Which concept is this?')}
                        {!recallScore && (
                            <span className="sr-only">
                                {' '}
                                {_recallAnnounce(recall.order, recallIdx)}
                                {' '}
                                {recallDescription
                                    ? (t('concept_space.recall_cue_described') || 'The picture shows: {desc}').replace('{desc}', recallDescription)
                                    : (t('concept_space.recall_cue_undescribed') || 'This concept is cued by a picture that has no text description.')}
                            </span>
                        )}
                    </h3>
                    {recallScore ? (
                        <div role="status" aria-live="polite">
                            <div className="text-xs text-slate-600">
                                {(t('concept_space.recall_summary_detail') || '{eventual} took another go · {revealed} shown · {points} points')
                                    .replace('{eventual}', String(recallScore.eventual))
                                    .replace('{revealed}', String(recallScore.revealed))
                                    .replace('{points}', String(recallScore.points))}
                            </div>
                            <p className="text-xs text-slate-600 italic mt-2">
                                {t('concept_space.recall_framing') || 'Naming a concept from its picture is retrieval practice, which is what makes the images worth making. It is a study strategy, not a measure of ability.'}
                            </p>
                        </div>
                    ) : (
                        <>
                            {/* Purely visual wayfinding: says which node to look at. The
                                heading above already carries the position and the cue in
                                words, so this would only be noise read aloud. */}
                            <p className="text-xs text-slate-600 mb-2" aria-hidden="true">
                                {(t('concept_space.recall_look') || 'Concept {n} of {total} — the glowing node is the one being asked about.')
                                    .replace('{n}', String(recallIdx + 1)).replace('{total}', String(recall.order.length))}
                            </p>
                            {/* The cue is a WebGL picture; its description is the accessible
                                equivalent, not a reward. Sighted students can open the same
                                text — parity, not an advantage. */}
                            {recallDescription && (
                                <div className="mb-2">
                                    <button type="button"
                                        onClick={() => setDescribeOpen((o) => !o)}
                                        aria-expanded={describeOpen ? 'true' : 'false'}
                                        aria-controls="cg3d-recall-desc"
                                        className="text-xs font-bold text-sky-700 underline hover:text-sky-900"
                                    >
                                        🔍 {describeOpen ? (t('concept_space.recall_hide_desc') || 'Hide the description') : (t('concept_space.recall_show_desc') || 'Describe the picture')}
                                    </button>
                                    {describeOpen && (
                                        <p id="cg3d-recall-desc" className="text-xs text-slate-700 bg-white border border-sky-200 rounded-lg px-2.5 py-2 mt-1.5">{recallDescription}</p>
                                    )}
                                </div>
                            )}
                            {recallFeedback && (
                                <div
                                    role="status"
                                    aria-live="polite"
                                    aria-atomic="true"
                                    className={`text-xs font-bold rounded-lg px-2.5 py-2 mb-2 ${recallFeedback.kind === 'correct' ? 'bg-emerald-100 text-emerald-800' : recallFeedback.kind === 'revealed' ? 'bg-amber-100 text-amber-900' : 'bg-rose-100 text-rose-800'}`}
                                >
                                    {recallFeedback.text}
                                </div>
                            )}
                            {recallAnswerMode === 'typed' ? (
                                <form
                                    onSubmit={(e) => { e.preventDefault(); if (typedAnswer.trim()) submitRecallAnswer(typedAnswer); }}
                                    className="flex items-center gap-2 flex-wrap"
                                >
                                    <input
                                        value={typedAnswer}
                                        onChange={(e) => setTypedAnswer(e.target.value)}
                                        disabled={!!recallFeedback}
                                        placeholder={t('concept_space.recall_type_placeholder') || 'Name this concept…'}
                                        aria-label={t('concept_space.recall_type_placeholder') || 'Name this concept'}
                                        className="flex-1 min-w-[180px] text-sm px-2.5 py-1.5 rounded-lg border border-sky-300 focus:ring-2 focus:ring-sky-400"
                                    />
                                    <button
                                        type="submit"
                                        disabled={!typedAnswer.trim() || !!recallFeedback}
                                        className="px-3 py-1.5 rounded-full text-xs font-bold bg-sky-700 text-white hover:bg-sky-800 disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        {t('concept_space.recall_submit') || 'Check'}
                                    </button>
                                </form>
                            ) : (
                                <div className="flex items-center gap-1.5 flex-wrap" role="group" aria-label={t('concept_space.recall_choices_aria') || 'Possible names'}>
                                    {recallChoices.map((c) => (
                                        <button type="button"
                                            key={c.id}
                                            onClick={() => submitRecallAnswer(c.label)}
                                            disabled={!!recallFeedback}
                                            className="px-3 py-1.5 rounded-full text-xs font-bold bg-white text-sky-800 border border-sky-300 hover:bg-sky-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            {c.label}
                                        </button>
                                    ))}
                                </div>
                            )}
                            <button type="button"
                                onClick={revealRecallAnswer}
                                disabled={!!recallFeedback}
                                className="text-xs text-slate-600 underline hover:text-slate-700 mt-2 disabled:opacity-50"
                            >
                                {t('concept_space.recall_reveal') || 'Show me this one'}
                            </button>
                        </>
                    )}
                </div>
            )}
            {furnishOpen && hasContent && persist && isTeacherMode && !failed && (
                <div className="mb-3 bg-white border border-fuchsia-300 rounded-xl px-4 py-3 text-slate-800" role="group" aria-label={t('concept_space.furnish_panel_aria') || 'Furnish every concept'}>
                    <div className="flex items-center gap-2 flex-wrap mb-2">
                        <h3 className="text-xs font-extrabold text-fuchsia-700">🎨 {t('concept_space.furnish_heading') || 'Furnish every concept'}</h3>
                        <span className="text-xs text-slate-600 ms-auto">
                            {(t('concept_space.furnish_pending') || '{n} still need art').replace('{n}', String(furnishTargets.length))}
                        </span>
                    </div>
                    <div className="flex items-center gap-0.5 bg-slate-100 rounded-full p-0.5 w-fit mb-2" role="group" aria-label={t('concept_space.furnish_mode_label') || 'What to generate'}>
                        <button type="button"
                            onClick={() => setFurnishMode('sculpture')}
                            aria-pressed={furnishMode === 'sculpture' ? 'true' : 'false'}
                            disabled={!!furnishing}
                            className={`px-2.5 py-1 rounded-full text-xs font-bold transition-colors disabled:opacity-50 ${furnishMode === 'sculpture' ? 'bg-fuchsia-600 text-white' : 'text-slate-600 hover:bg-slate-200'}`}
                        >
                            🧊 {t('concept_space.furnish_mode_sculpture') || 'Sculptures'}
                        </button>
                        <button type="button"
                            onClick={() => setFurnishMode('image')}
                            aria-pressed={furnishMode === 'image' ? 'true' : 'false'}
                            disabled={!canImagen || !!furnishing}
                            title={!canImagen ? (t('concept_space.art_no_imagen') || 'Image generation is unavailable here — try a sculpture.') : undefined}
                            className={`px-2.5 py-1 rounded-full text-xs font-bold transition-colors disabled:opacity-40 ${furnishMode === 'image' ? 'bg-fuchsia-600 text-white' : 'text-slate-600 hover:bg-slate-200'}`}
                        >
                            🖼 {t('concept_space.furnish_mode_image') || 'Images'}
                        </button>
                    </div>
                    <label className="flex items-start gap-2 text-xs text-slate-600 mb-2 cursor-pointer">
                        <input
                            type="checkbox"
                            checked={useMnemonics}
                            disabled={!!furnishing}
                            onChange={(e) => setUseMnemonics(e.target.checked)}
                            className="accent-fuchsia-600 mt-0.5"
                        />
                        <span>{t('concept_space.furnish_mnemonics') || 'Write a vivid memory image for each concept first (the method-of-loci step). One extra AI call, much stronger cues.'}</span>
                    </label>
                    {furnishMode === 'image' && (
                        <p
                            className={`text-xs rounded-lg px-2.5 py-2 mb-2 ${furnishHeavy ? 'bg-amber-50 border border-amber-300 text-amber-900' : 'bg-slate-50 border border-slate-200 text-slate-600'}`}
                            role={furnishHeavy && !furnishing ? 'alert' : undefined}
                        >
                            {furnishHeavy ? '⚠ ' : ''}
                            {(t('concept_space.furnish_storage_note') || 'About {mb} MB of pictures would be saved with this resource ({n} images). Browser storage usually gives out near 5 MB, and each image costs a credit. Sculptures are about 1 KB each and cost none.')
                                .replace('{mb}', String(furnishEstMb)).replace('{n}', String(furnishNoteCount))}
                        </p>
                    )}
                    <div className="flex items-center gap-2 flex-wrap">
                        {furnishing ? (
                            <>
                                {/* progressbar, NOT a live region: a batch fires one update per
                                    generated piece, and an aria-live counter would interrupt a
                                    screen reader on every single one. AT reads the value on
                                    demand; the finishing toast does the announcing. */}
                                <span
                                    className="text-xs font-bold text-fuchsia-700 tabular-nums"
                                    role="progressbar"
                                    aria-label={t('concept_space.furnish_progress_aria') || 'Furnishing progress'}
                                    aria-valuemin={0}
                                    aria-valuemax={furnishing.total}
                                    aria-valuenow={furnishing.done}
                                    aria-valuetext={(t('concept_space.furnishing') || 'Furnishing {done}/{total}…')
                                        .replace('{done}', String(furnishing.done)).replace('{total}', String(furnishing.total))}
                                >
                                    {(t('concept_space.furnishing') || 'Furnishing {done}/{total}…')
                                        .replace('{done}', String(furnishing.done)).replace('{total}', String(furnishing.total))}
                                </span>
                                <button type="button"
                                    onClick={stopFurnish}
                                    className="px-3 py-1.5 rounded-full text-xs font-bold bg-white text-rose-800 border border-rose-300 hover:bg-rose-50 transition-colors"
                                >
                                    ⏹ {t('concept_space.furnish_stop') || 'Stop'}
                                </button>
                            </>
                        ) : (
                            <button type="button"
                                onClick={handleFurnishAll}
                                disabled={!furnishTargets.length}
                                className="px-3 py-1.5 rounded-full text-xs font-bold bg-fuchsia-600 text-white hover:bg-fuchsia-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                ✨ {furnishTargets.length
                                    ? (t('concept_space.furnish_start') || 'Make art for {n} concepts').replace('{n}', String(furnishTargets.length))
                                    : (t('concept_space.furnish_done_already') || 'Every concept already has art.')}
                            </button>
                        )}
                        {!furnishing && artCount > 0 && (
                            <button type="button"
                                onClick={handleClearAllArt}
                                aria-describedby={clearArmed ? 'cg3d-clear-armed' : undefined}
                                className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-colors ${clearArmed ? 'bg-rose-600 text-white border-rose-600' : 'bg-white text-rose-800 border-rose-300 hover:bg-rose-50'}`}
                                title={t('concept_space.furnish_clear_tooltip') || 'Remove the generated art from every concept — the arrangement and the strand weights are kept'}
                            >
                                🗑 {clearArmed
                                    ? (t('concept_space.furnish_clear_confirm') || 'Click again to remove all')
                                    : (t('concept_space.furnish_clear') || 'Remove all art ({n})').replace('{n}', String(artCount))}
                            </button>
                        )}
                        {/* The arm step only changes the button's own label, and a name
                            change on the element you are already focused on is not
                            reliably announced. Say it in a live region instead. */}
                        {clearArmed && !furnishing && (
                            <span id="cg3d-clear-armed" role="status" aria-live="assertive" className="text-xs font-bold text-rose-700">
                                {(t('concept_space.furnish_clear_armed') || 'This removes the art from {n} concepts. Press the button again to confirm.').replace('{n}', String(artCount))}
                            </span>
                        )}
                    </div>
                    <p className="text-xs text-slate-600 italic mt-2">
                        {t('concept_space.furnish_framing') || 'Students can still make and refine art on any single concept by clicking it. Building the image yourself is where most of the memory benefit lives, so use this to seed a space rather than to replace their turn.'}
                    </p>
                </div>
            )}
            {constelOpen && hasContent && persist && !failed && (
                <div className="mb-3 bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-slate-200">
                    <div className="flex items-center gap-2 flex-wrap mb-2">
                        <span className="text-xs font-bold text-indigo-300">🌌 {t('cg3d.constel_heading') || 'Constellation — weight the connections yourself'}</span>
                        <div className="flex items-center gap-0.5 bg-slate-800 rounded-full p-0.5 ms-auto" role="group" aria-label={t('cg3d.constel_mode_label') || 'Constellation view mode'}>
                            {['off', 'mine', 'ai', 'diff'].map((m) => (
                                <button type="button" key={m} onClick={() => setConstelMode(m)} aria-pressed={constelMode === m ? 'true' : 'false'}
                                    className={`min-h-11 px-3 py-1 rounded-full text-xs font-bold transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 ${constelMode === m ? 'bg-indigo-600 text-white' : 'text-slate-300 hover:bg-slate-700'}`}>
                                    {m === 'off' ? (t('cg3d.constel_mode_off') || 'Off') : m === 'mine' ? (t('cg3d.constel_mode_mine') || 'My weights') : m === 'ai' ? (t('cg3d.constel_mode_ai') || 'AI weights') : (t('cg3d.constel_mode_diff') || 'Compare')}
                                </button>
                            ))}
                        </div>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                        <select value={constelA} onChange={(e) => setConstelA(e.target.value)} aria-label={t('cg3d.constel_pick_a') || 'First concept'}
                            className="bg-slate-800 border border-slate-600 rounded-lg px-2 py-1.5 text-xs text-slate-200 max-w-[180px]">
                            <option value="">{t('cg3d.constel_pick_a') || 'First concept'}…</option>
                            {constelNodes.map((n) => <option key={n.id} value={n.id}>{n.label}</option>)}
                        </select>
                        <span className="text-slate-600 text-xs">🔗</span>
                        <select value={constelB} onChange={(e) => setConstelB(e.target.value)} aria-label={t('cg3d.constel_pick_b') || 'Second concept'}
                            className="bg-slate-800 border border-slate-600 rounded-lg px-2 py-1.5 text-xs text-slate-200 max-w-[180px]">
                            <option value="">{t('cg3d.constel_pick_b') || 'Second concept'}…</option>
                            {constelNodes.filter((n) => n.id !== constelA).map((n) => <option key={n.id} value={n.id}>{n.label}</option>)}
                        </select>
                        <label className="flex items-center gap-1.5 text-xs text-slate-300">
                            {t('cg3d.constel_weight') || 'How related?'}
                            <input type="range" min="0" max="1" step="0.05" value={constelW} onChange={(e) => setConstelW(parseFloat(e.target.value))}
                                aria-label={t('cg3d.constel_weight_aria') || 'Relatedness weight, 0 to 1'} aria-valuetext={`${Math.round(constelW * 100)}%`} className="w-24 accent-indigo-500" />
                            <span className="tabular-nums font-bold text-indigo-300 w-9">{Math.round(constelW * 100)}%</span>
                        </label>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap mt-2">
                        <input value={constelWhy} onChange={(e) => setConstelWhy(e.target.value)} maxLength={160}
                            placeholder={t('cg3d.constel_why_ph') || 'Why? One sentence you could defend from the source…'}
                            aria-label={t('cg3d.constel_why_aria') || 'Justify your weight'}
                            className="flex-1 min-w-[220px] min-h-11 bg-slate-800 border border-slate-600 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 placeholder-slate-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400" />
                        <button type="button" onClick={saveConstelLink} disabled={!constelA || !constelB || constelA === constelB}
                            className="min-h-11 px-3.5 py-1.5 rounded-full text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400">
                            ⭐ {t('cg3d.constel_save') || 'Set my weight'}
                        </button>
                        {_alloRuntimeAiAvailable() && (
                            <button type="button" onClick={aiRateConstelLink} disabled={!constelA || !constelB || constelA === constelB || constelBusy}
                                className="min-h-11 px-3.5 py-1.5 rounded-full text-xs font-bold bg-slate-700 text-indigo-200 hover:bg-slate-600 disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
                                title={t('cg3d.constel_ai_tooltip') || 'Ask the AI to rate the same link, then Compare shows where you differ'}>
                                ⚖ {constelBusy ? (t('cg3d.constel_ai_busy') || 'Rating…') : (t('cg3d.constel_ai') || 'AI rating')}
                            </button>
                        )}
                    </div>
                    {constelMode === 'diff' && (
                        <div className="text-xs text-slate-300 mt-2">
                            <span className="text-indigo-300 font-bold">■</span> {t('cg3d.constel_diff_mine') || 'you rated it stronger'} · <span className="text-amber-400 font-bold">■</span> {t('cg3d.constel_diff_ai') || 'the AI rated it stronger'} · <span className="text-slate-200 font-bold">■</span> {t('cg3d.constel_diff_agree') || 'you roughly agree'}
                        </div>
                    )}
                    <p className="text-xs text-slate-300 italic mt-2">
                        {t('cg3d.constel_framing') || 'Brightness shows how strongly YOU rated each link. Comparing with the AI shows where your mental maps differ — a window into weighted connections and semantic similarity (closest to spreading-activation models of memory), not literally “how neural networks work.”'}
                    </p>
                </div>
            )}
            {hint && (
                <div className="flex items-start gap-2 mb-3 bg-amber-50 border border-amber-200 rounded-xl px-4 py-2.5 text-sm text-amber-900" role="status" aria-live="polite">
                    <span aria-hidden="true">💡</span>
                    <div className="flex-1">
                        <span className="font-bold">{(t('concept_space.hint_for') || 'Thinking about “{label}”:').replace('{label}', hint.label)}</span>{' '}
                        {hint.text}
                    </div>
                    <button type="button"
                        onClick={() => setHint(null)}
                        aria-label={t('common.close') || 'Close'}
                        className="min-h-11 min-w-11 inline-flex items-center justify-center rounded text-amber-800 hover:text-amber-950 font-bold px-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-800"
                    >✕</button>
                </div>
            )}
            <div className="relative rounded-2xl overflow-hidden border-2 border-slate-700 shadow-xl" style={{ background: '#0b1020', height: 'min(64vh, 560px)', minHeight: '380px' }}>
                {!hasContent ? (
                    <div className="h-full flex flex-col items-center justify-center gap-2 text-center p-8" role="status">
                        <div className="text-3xl" aria-hidden="true">🧊</div>
                        <p className="text-sm font-bold text-slate-200">{t('concept_space.empty_title') || 'Nothing to map yet'}</p>
                        <p className="text-xs text-slate-300 max-w-sm">{t('concept_space.empty_body') || 'Generate this organizer from a source text (or add sections in Edit text) and the concepts will appear here as an orbitable 3D space.'}</p>
                    </div>
                ) : failed ? (
                    <div className="p-6 text-slate-200 text-sm overflow-auto h-full" role="status">
                        <p className="mb-3 text-amber-300">{t('cg3d.load_error') || 'The 3D library could not load. Showing the reading-order outline instead.'}</p>
                        <ol className="list-decimal ps-6 space-y-2">
                            {(Array.isArray(data?.branches) ? data.branches : []).filter(Boolean).map((b, bi) => (
                                <li key={bi}>
                                    <span className="font-bold">{b.title}</span>
                                    {Array.isArray(b.items) && b.items.length > 0 && (
                                        <ul className="list-disc ps-5 mt-1 space-y-0.5">
                                            {b.items.map((it, ii) => {
                                                const txt = it && typeof it === 'object' ? (it.text || it.label || it.name || it.title || '') : (it == null ? '' : String(it));
                                                return txt ? <li key={ii}>{txt}</li> : null;
                                            })}
                                        </ul>
                                    )}
                                </li>
                            ))}
                        </ol>
                    </div>
                ) : (
                    <div ref={hostRef} className="absolute inset-0" />
                )}
                {/* suppressed during a Recall run — this panel shows the node's LABEL,
                    which is the answer the run is hiding */}
                {!challenge && !recall && persist && selectedNode && !failed && (
                    <div className="absolute start-3 bottom-3 z-10 w-72 max-w-[85%] max-h-[80%] overflow-auto rounded-xl bg-white/95 backdrop-blur border border-fuchsia-300 shadow-xl p-3 text-slate-800" role="group" aria-label={t('concept_space.art_panel_aria') || 'Concept art'}>
                        <div className="flex items-center justify-between mb-1.5">
                            <div className="text-xs font-extrabold text-fuchsia-700 truncate pe-2">🎨 {selectedNode.label}</div>
                            <button type="button" onClick={() => selectArtNode(null)} aria-label={t('common.close') || 'Close'} className="text-slate-600 hover:text-slate-700 font-bold text-sm leading-none">✕</button>
                        </div>
                        {nodeArtType ? (
                            <div className="space-y-2">
                                <div className="text-xs text-slate-600">{nodeArtType === 'sculpture' ? (t('concept_space.art_has_sculpture') || 'A sculpture floats above this concept.') : (t('concept_space.art_has_image') || 'An image floats above this concept.')}</div>
                                {nodeArtType === 'sculpture' && (
                                    <>
                                        <div className="flex flex-wrap gap-1">
                                            <button type="button" onClick={() => handleArtManualTweak('bigger')} className="px-2 py-1 rounded-full text-xs font-bold bg-fuchsia-50 text-fuchsia-700 border border-fuchsia-200 hover:bg-fuchsia-100">🔍+ {t('memory_palace.refine_bigger') || 'Bigger'}</button>
                                            <button type="button" onClick={() => handleArtManualTweak('smaller')} className="px-2 py-1 rounded-full text-xs font-bold bg-fuchsia-50 text-fuchsia-700 border border-fuchsia-200 hover:bg-fuchsia-100">🔍− {t('memory_palace.refine_smaller') || 'Smaller'}</button>
                                            <button type="button" onClick={() => handleArtManualTweak('rotate')} className="px-2 py-1 rounded-full text-xs font-bold bg-fuchsia-50 text-fuchsia-700 border border-fuchsia-200 hover:bg-fuchsia-100">⟳ {t('memory_palace.refine_rotate') || 'Rotate'}</button>
                                            <button type="button" onClick={() => handleArtManualTweak('recolor')} className="px-2 py-1 rounded-full text-xs font-bold bg-fuchsia-50 text-fuchsia-700 border border-fuchsia-200 hover:bg-fuchsia-100">🎨 {t('memory_palace.refine_recolor') || 'Recolor'}</button>
                                        </div>
                                        {_alloRuntimeAiAvailable() && (
                                        <form onSubmit={(e) => { e.preventDefault(); handleArtRefine(); }} className="flex gap-1">
                                            <input value={refinePrompt} onChange={(e) => setRefinePrompt(e.target.value)} disabled={refineBusy || !_alloRuntimeAiAvailable()} placeholder={t('concept_space.refine_placeholder') || 'Tell the AI what to change…'} aria-label={t('concept_space.refine_placeholder') || 'Tell the AI what to change'} className="flex-1 min-w-0 text-xs px-2 py-1.5 rounded-lg border border-fuchsia-200 focus:ring-2 focus:ring-fuchsia-400 disabled:opacity-50" />
                                            <button type="submit" aria-label={_alloW2T("renderers.ui.apply_art_change", "Apply art change")} disabled={!refinePrompt.trim() || refineBusy || !_alloRuntimeAiAvailable()} className="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-fuchsia-600 text-white hover:bg-fuchsia-700 disabled:opacity-50"><span aria-hidden="true">✨</span></button>
                                        </form>
                                        )}
                                    </>
                                )}
                                <button type="button" onClick={handleArtClear} className="w-full px-2 py-1.5 rounded-lg text-xs font-bold bg-white text-rose-800 border border-rose-200 hover:bg-rose-50">🗑 {t('concept_space.art_remove') || 'Remove art'}</button>
                            </div>
                        ) : (
                            <div className="space-y-2">
                                {directBusy ? (
                                    <div className="text-xs text-fuchsia-700 font-bold py-2 text-center" role="status">{directBusy === 'evaluating' ? (t('concept_space.art_checking') || '… Checking your idea') : (t('concept_space.art_creating') || '… Creating')}</div>
                                ) : (
                                    <>
                                        <button type="button" onClick={doSculptFromLabel} disabled={!_alloRuntimeAiAvailable()} className="w-full px-2 py-1.5 rounded-lg text-xs font-bold bg-fuchsia-600 text-white hover:bg-fuchsia-700 disabled:opacity-50">🧊 {t('concept_space.art_sculpt_auto') || 'Sculpt from this concept'}</button>
                                        <div className="text-xs text-slate-600 text-center">{t('concept_space.art_or_direct') || 'or describe your own:'}</div>
                                        <div className="flex gap-1">
                                            <button type="button" aria-pressed={artType === 'sculpture'} onClick={() => setArtType('sculpture')} className={`flex-1 px-2 py-1 rounded-full text-xs font-bold border ${artType === 'sculpture' ? 'bg-fuchsia-600 text-white border-fuchsia-600' : 'bg-white text-fuchsia-700 border-fuchsia-300'}`}><span aria-hidden="true">🧊</span> {t('memory_palace.direct_sculpture') || 'Sculpture'}</button>
                                            <button type="button" aria-pressed={artType === 'image'} onClick={() => setArtType('image')} disabled={!canImagen} title={!canImagen ? (t('concept_space.art_no_imagen') || 'Image generation is unavailable here — try a sculpture.') : undefined} className={`flex-1 px-2 py-1 rounded-full text-xs font-bold border disabled:opacity-40 ${artType === 'image' ? 'bg-fuchsia-600 text-white border-fuchsia-600' : 'bg-white text-fuchsia-700 border-fuchsia-300'}`}><span aria-hidden="true">🖼</span> {t('memory_palace.direct_image') || 'Image'}</button>
                                        </div>
                                        {directEval && directEval.verdict === 'reject' && (
                                            <div className="text-xs bg-amber-50 border border-amber-200 rounded-lg p-1.5 text-amber-900"><span className="font-bold">{t('memory_palace.direct_rejected') || 'Let’s adjust:'}</span> {directEval.reason}</div>
                                        )}
                                        {directEval && directEval.verdict === 'enhance' && (
                                            <div className="text-xs bg-fuchsia-50 border border-fuchsia-200 rounded-lg p-1.5">
                                                {directEval.reason && <div className="mb-1 text-fuchsia-900">{directEval.reason}</div>}
                                                {directEval.enhancedPrompt && <div className="italic text-fuchsia-800 mb-1">“{directEval.enhancedPrompt}”</div>}
                                                <div className="flex gap-1">
                                                    <button type="button" onClick={() => handleArtGenerate(directEval.enhancedPrompt || directPrompt)} className="flex-1 px-2 py-1 rounded-full text-xs font-bold bg-fuchsia-600 text-white hover:bg-fuchsia-700">✨ {t('memory_palace.direct_use_enhanced') || 'Use the improved version'}</button>
                                                    <button type="button" onClick={() => handleArtGenerate(directPrompt)} className="px-2 py-1 rounded-full text-xs font-bold bg-white text-fuchsia-700 border border-fuchsia-300 hover:bg-fuchsia-50">{t('memory_palace.direct_use_mine') || 'Use mine'}</button>
                                                </div>
                                            </div>
                                        )}
                                        {(!directEval || directEval.verdict === 'reject') && (
                                            <form onSubmit={(e) => { e.preventDefault(); if (_alloRuntimeAiAvailable()) handleArtSubmit(); }} className="flex gap-1">
                                                <input value={directPrompt} onChange={(e) => { setDirectPrompt(e.target.value); if (directEval) setDirectEval(null); }} disabled={!_alloRuntimeAiAvailable()} placeholder={t('concept_space.art_prompt_placeholder') || 'e.g. a glowing brain with gears'} aria-label={t('concept_space.art_prompt_placeholder') || 'Describe the art'} className="flex-1 min-w-0 text-xs px-2 py-1.5 rounded-lg border border-fuchsia-200 focus:ring-2 focus:ring-fuchsia-400 disabled:opacity-50" />
                                                <button type="submit" aria-label={t('concept_space.create_art_aria') || 'Create art'} disabled={!directPrompt.trim() || !_alloRuntimeAiAvailable()} className="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-fuchsia-600 text-white hover:bg-fuchsia-700 disabled:opacity-50"><span aria-hidden="true">✨</span></button>
                                            </form>
                                        )}
                                    </>
                                )}
                            </div>
                        )}
                    </div>
                )}
            </div>
            <p className="text-xs text-slate-600 italic text-center mt-3">
                {t('concept_space.caption') || 'Drag to orbit · scroll to zoom · click a concept for details. Drag a concept to place it on its strand plane — position is saved with the resource.'}
            </p>
        </div>
    );
};

// ── Memory Palace (method of loci) — embedded 3D walk host ──────────
// Rooms = branches, loci = items, mnemonics from generation ride on
// branch.mnemonics[]. The palace module owns the walk + a11y route; this
// wrapper owns the toolbar (Furnish with Imagen, per the Art Studio depth
// trick's sibling pattern) and the visible mnemonic strip. Images persist
// in data.memoryPalace.images (Frayer-image precedent) via onPersist.

// Preset frame stamps for the 🎁 Decorate panel: the app's own emoji icon
// language rendered onto a small card texture — zero AI, zero network, a few
// KB each, and they ride the exact same images store/live-reveal path as
// Imagen art. Labels are EN fallbacks; t() keys memory_palace.stamp_<id>.
const _MP_STAMPS = [
    { id: 'star', e: '⭐', get label() { return _alloW2T("renderers.ui.star", "Star"); } },
    { id: 'heart', e: '❤️', get label() { return _alloW2T("renderers.ui.heart", "Heart"); } },
    { id: 'bolt', e: '⚡', get label() { return _alloW2T("renderers.ui.lightning_bolt", "Lightning bolt"); } },
    { id: 'flame', e: '🔥', get label() { return _alloW2T("renderers.ui.flame", "Flame"); } },
    { id: 'rainbow', e: '🌈', get label() { return _alloW2T("renderers.ui.rainbow", "Rainbow"); } },
    { id: 'dragon', e: '🐉', get label() { return _alloW2T("renderers.ui.dragon", "Dragon"); } },
    { id: 'trex', e: '🦖', get label() { return _alloW2T("renderers.ui.t_rex", "T-rex"); } },
    { id: 'rocket', e: '🚀', get label() { return _alloW2T("renderers.ui.rocket", "Rocket"); } },
    { id: 'crown', e: '👑', get label() { return _alloW2T("renderers.ui.crown", "Crown"); } },
    { id: 'music', e: '🎵', get label() { return _alloW2T("renderers.ui.music_note", "Music note"); } },
    { id: 'ice', e: '🧊', get label() { return _alloW2T("renderers.ui.ice_cube", "Ice cube"); } },
    { id: 'volcano', e: '🌋', get label() { return _alloW2T("renderers.ui.volcano", "Volcano"); } },
];
// Per-theme stamp card palette so an emoji stamp reads against the room it hangs
// in — the dark-indigo card vanished on the pasture sky and the space void.
const _MP_STAMP_THEMES = {
    gallery: { top: '#1e1b4b', bottom: '#0f172a', border: 'rgba(129,140,248,0.55)' },
    pasture: { top: '#f0fdf4', bottom: '#dcfce7', border: 'rgba(22,163,74,0.55)' },
    space: { top: '#0b1026', bottom: '#020617', border: 'rgba(148,163,184,0.6)' },
};
// Emoji → small PNG data-URL (themed card + big centered glyph). Returns null when
// a 2D canvas isn't available (the caller toasts instead of crashing).
const _mpStampImage = (emoji, theme) => {
    try {
        const c = document.createElement('canvas');
        c.setAttribute('role', 'img');
        c.setAttribute('aria-label', 'Generated memory palace illustration stamp');
        c.width = 320; c.height = 240;
        const g = c.getContext('2d');
        if (!g) return null;
        const pal = _MP_STAMP_THEMES[theme] || _MP_STAMP_THEMES.gallery;
        const grad = g.createLinearGradient(0, 0, 0, 240);
        grad.addColorStop(0, pal.top); grad.addColorStop(1, pal.bottom);
        g.fillStyle = grad; g.fillRect(0, 0, 320, 240);
        g.strokeStyle = pal.border; g.lineWidth = 10; g.strokeRect(5, 5, 310, 230);
        g.font = '150px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillText(String(emoji || '⭐'), 160, 128);
        return c.toDataURL('image/png');
    } catch (e) { return null; }
};

// HTML-escape for the printable study sheet (labels/mnemonics are user/AI text).
const _mpEsc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (ch) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]
));

const _mpTourPaces = Object.freeze({
    relaxed: { get label() { return _alloW2T("renderers.ui.relaxed", "Relaxed"); }, dwell: 7600, camera: 0.72, speech: 0.88 },
    standard: { get label() { return _alloW2T("renderers.ui.standard", "Standard"); }, dwell: 5100, camera: 1, speech: 1 },
    brisk: { get label() { return _alloW2T("renderers.ui.brisk", "Brisk"); }, dwell: 3200, camera: 1.38, speech: 1.12 },
});

const MemoryPalaceView = ({ data, title, t, addToast, onSafetyFlag, onPersist, callImagen, playSound, onScoreUpdate, onGameComplete, isTeacherMode, armed, liveRecallReadiness, onRecallArm, onRecallClose, onActivityReady, onActivityFailed }) => { if (typeof t === 'function') _alloW2PropT = t;     const hasContent = Array.isArray(data?.branches) && data.branches.length > 0;
    const hostRef = React.useRef(null);
    const presentationRef = React.useRef(null);
    const presentationNativeRef = React.useRef(false);
    const handleRef = React.useRef(null);
    const calloutLineRef = React.useRef(null);
    const calloutDotRef = React.useRef(null);
    const palaceRef = React.useRef(null);
    const [ready, setReady] = React.useState(false);
    const [failed, setFailed] = React.useState(false);
    // True when the palace fell back to the walking-route list: no WebGL, three.js
    // failed to load, or the GL mount threw. Everything that is driven by walking
    // (making art, decorating, building, the recall walk) cannot work in that
    // state, and used to stay enabled and do nothing at all.
    const [noWalk, setNoWalk] = React.useState(false);
    const [presenting, setPresenting] = React.useState(false);
    const [glbReady, setGlbReady] = React.useState(false);      // CC0 collectibles library loaded (declared early: the decor-label memo depends on it)
    const [furnishing, setFurnishing] = React.useState(null);   // {done, total} | null
    const [nonce, setNonce] = React.useState(0);
    const [routeEditing, setRouteEditing] = React.useState(false);
    const [routeDraft, setRouteDraft] = React.useState([]);
    const [routePreview, setRoutePreview] = React.useState(null);
    const [routeUndo, setRouteUndo] = React.useState(null);
    const [routeMasteryAck, setRouteMasteryAck] = React.useState(false);
    const [routeAnnouncement, setRouteAnnouncement] = React.useState('');
    const routeDragRef = React.useRef(null);
    const [tourOpen, setTourOpen] = React.useState(false);
    const [tourPlaying, setTourPlaying] = React.useState(false);
    const [tourPace, setTourPace] = React.useState('standard');
    const [tourNarration, setTourNarration] = React.useState(false);
    const [tourAnnouncement, setTourAnnouncement] = React.useState('');
    const [tourChapter, setTourChapter] = React.useState(null);
    const [tourCompleted, setTourCompleted] = React.useState(false);
    const tourTimerRef = React.useRef(null);
    const tourChapterTimerRef = React.useRef(null);
    const tourLastRoomRef = React.useRef(null);
    const tourSpeechTextRef = React.useRef('');
    const tourOpenRef = React.useRef(false);
    const tourPlayingRef = React.useRef(false);
    tourOpenRef.current = tourOpen;
    tourPlayingRef.current = tourPlaying;
    const [current, setCurrent] = React.useState(null);         // {id, label, mnemonic, idx, total}
    const [nearbyEmpty, setNearbyEmpty] = React.useState(null); // proximity-driven customization card
    const nearbyEmptyRef = React.useRef(null);
    const currentRef = React.useRef(null);
    const sceneContextRef = React.useRef(null);
    const recallNavigationRef = React.useRef(0);
    // Freshest memoryPalace store — sequential async gens (furnish/sculpt) and the
    // recall finish read THIS at persist time, so a late write merges into the CURRENT
    // data, never a stale render snapshot (which would clobber other art or mastery).
    const mpRef = React.useRef(null);
    mpRef.current = data?.memoryPalace || {};

    // ── Every palace save records WHICH FACT the work was about ──
    // Locus ids are positional (`b0_i2`), so deleting a room or editing the
    // outline silently re-points every per-locus store at different content — a
    // self-authored image written for "Allele" ends up captioning "Biome", and a
    // mastery record certifies a fact never studied. Stamping a fingerprint of the
    // label at save time lets buildPalace refuse to apply work whose content has
    // since changed, instead of quietly attaching it to the wrong thing.
    // Existing palaces self-heal: they get fingerprinted on their next save.
    const _PALACE_OWNED = ['images', 'depths', 'objects', 'stamps', 'myMnemonics', 'mastery', 'covered'];

    const persistPalace = (store) => {
        const MP = window.AlloModules && window.AlloModules.MemoryPalace;
        if (!persist) return;
        if (!store || !MP || !MP.fingerprintLabel || !palaceRef.current) { if (persist) persist(store, 'memoryPalace'); return; }
        const marks = { ...(store.locusFor || {}) };
        (palaceRef.current.loci || []).forEach((l) => {
            if (l.id === '__entry') return;
            const hasWork = _PALACE_OWNED.some((k) => store[k] && store[k][l.id] !== undefined);
            // Never re-stamp a locus already known to have drifted — that would
            // bless the wrong attachment instead of flagging it.
            if (hasWork && !l.contentChanged) marks[l.id] = MP.fingerprintLabel(l.label);
            else if (!hasWork) delete marks[l.id];
        });
        const next = { ...store };
        if (Object.keys(marks).length) next.locusFor = marks; else delete next.locusFor;
        mpRef.current = next;
        persist(next, 'memoryPalace');
    };
    const aliveRef = React.useRef(true);           // false after unmount → skip late persists
    const finishedRef = React.useRef(false);       // synchronous double-finish guard for recall
    const recallTimersRef = React.useRef([]);      // pending auto-advance timers, cleared on exit/unmount
    const genCancelRef = React.useRef(false);      // Stop button → halt an in-progress furnish/sculpt
    React.useEffect(() => {
        aliveRef.current = true;
        return () => {
            aliveRef.current = false;
            recallTimersRef.current.forEach((id) => { try { clearTimeout(id); } catch (e) {} });
            recallTimersRef.current = [];
            if (tourTimerRef.current) { try { clearTimeout(tourTimerRef.current); } catch (e) {} tourTimerRef.current = null; }
            if (tourChapterTimerRef.current) { try { clearTimeout(tourChapterTimerRef.current); } catch (e) {} tourChapterTimerRef.current = null; }
            const spoken = tourSpeechTextRef.current;
            const player = window.AlloSpeechPlayer;
            if (spoken && player?.getCurrentText?.() === spoken) { try { player.stop(); } catch (e) {} }
            tourSpeechTextRef.current = '';
            };
    }, []);
    const _laterRecall = (fn) => {
        const id = setTimeout(() => { recallTimersRef.current = recallTimersRef.current.filter((x) => x !== id); fn(); }, 700);
        recallTimersRef.current.push(id);
        return id;
    };
    const persist = typeof onPersist === 'function' ? onPersist : null;
    const canImagen = typeof callImagen === 'function' && _alloAiUsableKind('images', callImagen);
    const images = data?.memoryPalace?.images || {};
    const depths = data?.memoryPalace?.depths || {};                 // depth maps for relief statues (P4a)
    const [reliefOn, setReliefOn] = React.useState(false);           // 🗿 also generate a depth map per locus → 3D bas-relief
    const imageCount = Object.keys(images).length;
    // ── Recall walk (P2): the walk becomes the game board. ──
    const [recall, setRecall] = React.useState(null);           // {mode:'bank'|'type'|'self', seed, startAt}
    const recallResultsRef = React.useRef({});                  // {locusId: {attempts, correct, revealed}}
    const attemptsTotalRef = React.useRef(0);
    const startedByArmRef = React.useRef(false);
    const [answered, setAnswered] = React.useState(0);
    const recallPanelRef = React.useRef(null);
    const recallKeyboardRef = React.useRef(false);
    const [recallAutoAdvance, setRecallAutoAdvance] = React.useState(true);
    const recallPaceRef = React.useRef({ auto: true });
    const recallToolbarRef = React.useRef(null);
    const recallReturnModeRef = React.useRef(null);
    const recallEntryFocusRef = React.useRef(false);
    const [recallHint, setRecallHint] = React.useState(null);
    const [typedAnswer, setTypedAnswer] = React.useState('');
    const recallDraftsRef = React.useRef(new Map()); // Unsubmitted work belongs to a stop and the current review only.
    const [wrongFlash, setWrongFlash] = React.useState(false);
    const [recallAttempt, setRecallAttempt] = React.useState(0);
    const [selfRevealId, setSelfRevealId] = React.useState(null);
    const pendingSelfRatingsRef = React.useRef(new Set());
    // Quiz VISITING order (forward / backward / shuffled). The palace itself never
    // moves — only the sequence the check walks — so scoring, mastery and the
    // geography are untouched. Reciting a route backwards is the classic probe for
    // whether the content is anchored to PLACES or just rehearsed as a list.
    const recallOrderRef = React.useRef([]);
    const [finished, setFinished] = React.useState(null);       // scoreRecall() result
    const [elapsed, setElapsed] = React.useState(0);
    const elapsedRef = React.useRef(0);
    const fmtTime = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
    const totalItems = React.useMemo(() => {
        const MP = window.AlloModules && window.AlloModules.MemoryPalace;
        if (!MP?.buildPalace) return 0;
        try { return MP.buildPalace(data || {}).route.filter((id) => id !== '__entry').length; } catch (error) { return 0; }
    }, [data, ready]);
    const recallEligible = totalItems >= 2;
    // Only learning content and geography invalidate a review. Decoration and
    // mastery saves must not interrupt a walk.
    const recallContentKey = JSON.stringify({
        branches: (Array.isArray(data?.branches) ? data.branches : []).map((branch) => ({ title: branch.title, items: branch.items, mnemonics: branch.mnemonics })),
        rooms: data?.memoryPalace?.extraRooms || [],
        loci: data?.memoryPalace?.extraLoci || [],
        route: data?.memoryPalace?.routeOrder || [],
    });
    const recallContentRef = React.useRef(recallContentKey);
    recallContentRef.current = recallContentKey;
    const recallRunContentRef = React.useRef(recallContentKey);
    const [recallContentChanged, setRecallContentChanged] = React.useState(false);
    const _recallContentCurrent = () => recallRunContentRef.current === recallContentRef.current;
    const _sceneStartAt = (palace) => {
        const previous = sceneContextRef.current;
        const id = currentRef.current?.id;
        if (previous && previous.content === recallContentKey && previous.recall === recall
            && previous.nonce === nonce && palace?.route?.includes(id)) return id;
        return recall?.startAt;
    };
    const _recallSceneState = () => {
        const state = {};
        if (!recall || !_recallContentCurrent()) return state;
        recallOrderRef.current.forEach((id) => {
            const result = recallResultsRef.current[id];
            if (result?.correct || result?.revealed || result?.selfChecked) {
                state[id] = { revealed: true, status: result.correct ? 'correct' : 'incorrect' };
            } else if (recall.mode === 'self' && pendingSelfRatingsRef.current.has(id)) {
                state[id] = { revealed: true };
            }
        });
        return state;
    };
    const dataKey = JSON.stringify({
        recallContent: recallContentKey,
        m: data?.main,
        b: (Array.isArray(data?.branches) ? data.branches : []).map((b) => ({ t: b.title, i: b.items, mn: b.mnemonics })),
        img: data?.memoryPalace?.generatedAt || 0,
        route: data?.memoryPalace?.routeOrder || [],
        routePreview: routePreview || [],
        // Student-built rooms/loci CHANGE the geometry, so unlike a rewritten
        // mnemonic they do have to rebuild the scene.
        mine: [(data?.memoryPalace?.extraRooms || []).length, (data?.memoryPalace?.extraLoci || []).length],
        mineIds: (data?.memoryPalace?.extraLoci || []).map((e) => e && e.id).join(','),
    });
    // Work whose locus now holds DIFFERENT content. It is not deleted — it is
    // withheld, so a picture drawn for one fact never illustrates another and a
    // mastery record never certifies something the student has not seen.
    const staleKey = JSON.stringify(data?.memoryPalace?.locusFor || {});
    const staleIds = React.useMemo(() => {
        const MP = window.AlloModules && window.AlloModules.MemoryPalace;
        if (!MP || !MP.staleLocusIds || !palaceRef.current) return [];
        try { return MP.staleLocusIds(palaceRef.current, data?.memoryPalace || {}); } catch (e) { return []; }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [dataKey, staleKey, nonce]);
    const _withoutStale = React.useCallback((map) => {
        if (!map || !staleIds.length) return map || {};
        const out = { ...map };
        staleIds.forEach((id) => { delete out[id]; });
        return out;
    }, [staleIds]);

    // Spaced review: which loci are due (dueAt <= now) vs never-walked. Stable
    // mount-time `now` so the banner doesn't flicker across renders.
    const nowISO = React.useMemo(() => new Date().toISOString(), []);
    // masteryKey in the deps so the banner refreshes after a review walk updates
    // mastery (which does NOT change dataKey) — otherwise it keeps counting the loci
    // the student just reviewed as still-due.
    const masteryKey = JSON.stringify(data?.memoryPalace?.mastery || {});
    const dueInfo = React.useMemo(() => {
        const MP = window.AlloModules && window.AlloModules.MemoryPalace;
        if (!MP || !MP.dueLoci || !hasContent) return null;
        try { return MP.dueLoci(MP.buildPalace(data || {}), _withoutStale(data?.memoryPalace?.mastery), nowISO); } catch (e) { return null; }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [dataKey, nowISO, masteryKey]);

    // ── Decoration → screen-reader name map (accessibility parity) ──
    // A sighted student SEES a torch / trophy / star at a frame; this gives the
    // same cue to screen-reader users, fed to the palace as opts.decor so it rides
    // the live-region announcement and the accessible route list. Localized where
    // possible: collectibles + presets + stamps by id, AI sculptures by recipe name.
    const decorKey = JSON.stringify({ o: data?.memoryPalace?.objects || {}, s: data?.memoryPalace?.stamps || {}, q: !!recall });
    const decorLabels = React.useMemo(() => {
        const out = {};
        const objs = data?.memoryPalace?.objects || {};
        const stamps = data?.memoryPalace?.stamps || {};
        const GLB = window.AlloModules && window.AlloModules.GlbLibrary;
        let catalog = [];
        try { catalog = (GLB && GLB.listCatalog) ? GLB.listCatalog() : []; } catch (e) {}
        Object.keys(objs).forEach((id) => {
            const rec = objs[id]; if (!rec) return;
            if (rec.glbItem) {
                const item = catalog.filter((c) => c.id === rec.glbItem)[0];
                out[id] = t('memory_palace.collect_' + rec.glbItem) || (item && item.label) || rec.glbItem;
            } else if (rec.presetId) {
                out[id] = t('memory_palace.preset_' + rec.presetId) || rec.name || (t('memory_palace.decor_sculpture') || '3D decoration');
            } else {
                // Generated from the locus's own mnemonic/label, so during a quiz
                // its name would hand over the answer. Sighted players see an
                // abstract shape; everyone else must get the same information.
                out[id] = recall
                    ? (t('memory_palace.decor_sculpture') || '3D decoration')
                    : (rec.name || (t('memory_palace.decor_sculpture') || '3D decoration'));
            }
        });
        Object.keys(stamps).forEach((id) => {
            const lbl = t('memory_palace.stamp_' + stamps[id]) || stamps[id];
            out[id] = out[id] ? (out[id] + ', ' + lbl) : lbl;
        });
        return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [decorKey, glbReady]);

    React.useEffect(() => {
        let alive = true;
        // Prim3D is a best-effort sidecar (sculptures render only if it loads).
        _voPalaceEnsure().then((ok) => {
            if (!alive) return;
            if (!ok) { setFailed(true); return; }
            _voPrim3dEnsure().then(() => { if (alive) setReady(true); });
            // CC0 collectibles library (Tier D) — best-effort sidecar like Prim3D;
            // the Decorate panel's Collectibles row appears only if it loads.
            _voGlbEnsure().then((g) => { if (alive) setGlbReady(!!g); });
        });
        return () => { alive = false; };
    }, []);

    React.useEffect(() => {
        if (!ready || failed || !hostRef.current || !hasContent) return undefined;
        const MP = window.AlloModules && window.AlloModules.MemoryPalace;
        if (!MP) { setFailed(true); return undefined; }
        const activeRouteOrder = routePreview || data?.memoryPalace?.routeOrder || undefined;
        setNoWalk(false);
        palaceRef.current = MP.buildPalace(data || {}, { routeOrder: activeRouteOrder });
        const startAt = _sceneStartAt(palaceRef.current);
        sceneContextRef.current = { content: recallContentKey, recall, nonce };
        handleRef.current = MP.render(hostRef.current, data, {
            t,
            routeOrder: activeRouteOrder,
            theme: data?.memoryPalace?.theme || 'gallery',
            images: _withoutStale(data?.memoryPalace?.images),
            depths: _withoutStale(data?.memoryPalace?.depths),
            objects: _withoutStale(data?.memoryPalace?.objects),
            decor: decorLabels,   // screen-reader names for placed decorations (a11y parity)
            onFallback: () => setNoWalk(true),
            // Build mode: a click on a room floor comes back here as a room-local
            // spot; null means the click landed in the hub or outside the walls.
            onFloorPlace: (spot) => {
                if (!spot) {
                    if (addToast) addToast(t('memory_palace.build_outside') || 'Aim at the floor inside a room to put a new spot there.', 'info');
                    return;
                }
                setSpotLabel('');
                setPendingSpot(spot);
            },
            mastery: recall ? undefined : _withoutStale(data?.memoryPalace?.mastery),   // recall-driven dimming (study mode only)
            recall: !!recall,
            recallState: _recallSceneState(),
            // In-VR recall bank: the palace spawns the remaining answers as ray-
            // selectable chips; a pick routes through the SAME submitRecallAnswer
            // as a 2D chip click (refs-based, so the once-mounted closure stays live).
            vrRecall: recall ? {
                getBank: (locusId) => _getVrRecallChoices(locusId),
                onPick: (locusId, chip) => _pickVrRecall(locusId, chip),
            } : undefined,
            startAt,
            onLocusChange: (locus, idx, total) => {
                if (!locus) return;
                recallNavigationRef.current += 1;
                currentRef.current = locus;
                setCurrent({ id: locus.id, label: locus.label, mnemonic: locus.mnemonic, source: locus.mnemonicSource, aiMnemonic: locus.aiMnemonic, mine: !!locus.mine, idx, total: total - 1, entry: locus.id === '__entry' });
                if (quickCreateRef.current && quickCreateRef.current.id !== locus.id && quickCreateRef.current.status !== 'generating') setQuickCreate(null);
                // Re-surface earned hints when revisiting a struggled locus.
                const r = recallResultsRef.current[locus.id];
                setRecallAttempt(r?.attempts || 0);
                setRecallHint(r && r.attempts >= 2 && locus.mnemonic && !r.correct && !r.revealed ? locus.mnemonic : null);
                setTypedAnswer(recall?.mode === 'type' && _recallContentCurrent() && !r?.correct && !r?.revealed ? (recallDraftsRef.current.get(locus.id) || '') : '');
                setWrongFlash(false);
                setSelfRevealId(recall?.mode === 'self' && _recallContentCurrent() && pendingSelfRatingsRef.current.has(locus.id) ? locus.id : null);
            },
            onEmptyLocusApproach: (locus, near, idx, total, reason) => {
                if (!locus || recall || tourOpenRef.current) return;
                if (!near) {
                    if (nearbyEmptyRef.current === locus.id) nearbyEmptyRef.current = null;
                    setNearbyEmpty((shown) => shown && shown.id === locus.id ? null : shown);
                    if (reason === 'departed') {
                        setQuickCreate((shown) => shown && shown.id === locus.id && shown.status !== 'generating' ? null : shown);
                    }
                    return;
                }
                // An automatic proximity hint must not dismiss the cue review.
                if (quickCreateRef.current) return;
                currentRef.current = locus;
                setCurrent({ id: locus.id, label: locus.label, mnemonic: locus.mnemonic, source: locus.mnemonicSource, aiMnemonic: locus.aiMnemonic, mine: !!locus.mine, idx, total: total - 1, entry: false });
                if (quickCreateRef.current && quickCreateRef.current.id !== locus.id && quickCreateRef.current.status !== 'generating') setQuickCreate(null);
                nearbyEmptyRef.current = locus.id;
                setNearbyEmpty({ id: locus.id, label: locus.label, mnemonic: locus.mnemonic, idx, total: total - 1 });
                setCustomizeOpen(true);
            },
            onEmptyLocusAnchor: (id, point) => {
                const line = calloutLineRef.current;
                const dot = calloutDotRef.current;
                if (!line || !dot) return;
                if (!point || point.visible === false) {
                    line.style.opacity = '0';
                    dot.style.opacity = '0';
                    return;
                }
                line.setAttribute('x1', String(point.x));
                line.setAttribute('y1', String(point.y));
                dot.setAttribute('cx', String(point.x));
                dot.setAttribute('cy', String(point.y));
                line.style.opacity = '0.9';
                dot.style.opacity = '1';
            },
        });
        return () => {
            try { if (handleRef.current && handleRef.current.destroy) handleRef.current.destroy(); } catch (e) {}
            handleRef.current = null;
        };
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [ready, failed, dataKey, nonce, recall, (data?.memoryPalace?.theme || 'gallery')]);

    // Push decoration SR-name changes to the LIVE walk without a remount — placing
    // a decoration persists without bumping generatedAt (so the scene is not
    // rebuilt), and this keeps the announcements/route list in step.
    React.useEffect(() => {
        try { if (handleRef.current && handleRef.current.setDecor) handleRef.current.setDecor(decorLabels); } catch (e) {}
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [decorKey, glbReady, ready]);

    // Environment theme (gallery / pasture / space) — persists in data.memoryPalace
    // and remounts the scene (theme rebuilds the whole environment).
    const paletteTheme = data?.memoryPalace?.theme || 'gallery';
    const handleSetTheme = (thm) => {
        if (!persist || thm === paletteTheme) return;
        persistPalace({ ...(mpRef.current || {}), theme: thm });
    };

    // Distraction-free presentation: use the browser's native fullscreen API when
    // available, but retain the same fixed in-app stage when policy/browser support
    // blocks it. Escape exits either path, and the 3D HUD remains fully operable.
    React.useEffect(() => {
        const getFullscreenElement = () => document.fullscreenElement || document.webkitFullscreenElement;
        const onFullscreenChange = () => {
            if (presentationNativeRef.current && !getFullscreenElement()) {
                presentationNativeRef.current = false;
                setPresenting(false);
            }
        };
        const onPresentationKey = (event) => {
            if (event.defaultPrevented || event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey) return;
            if (event.key === 'Escape' && presenting && !getFullscreenElement()) setPresenting(false);
        };
        // Ref-counted shared body scroll lock — see window.__alloScrollLockState.
        const scrollLock = window.__alloScrollLockState || (window.__alloScrollLockState = { count: 0, prev: '' });
        if (presenting && ++scrollLock.count === 1) { scrollLock.prev = document.body.style.overflow; document.body.style.overflow = 'hidden'; }
        document.addEventListener('fullscreenchange', onFullscreenChange);
        document.addEventListener('webkitfullscreenchange', onFullscreenChange);
        window.addEventListener('keydown', onPresentationKey);
        return () => {
            if (presenting) {
                scrollLock.count = Math.max(0, scrollLock.count - 1);
                if (scrollLock.count === 0) document.body.style.overflow = scrollLock.prev;
            }
            document.removeEventListener('fullscreenchange', onFullscreenChange);
            document.removeEventListener('webkitfullscreenchange', onFullscreenChange);
            window.removeEventListener('keydown', onPresentationKey);
        };
    }, [presenting]);

    const handlePresentation = async () => {
        const node = presentationRef.current;
        if (presenting) {
            const leave = document.exitFullscreen || document.webkitExitFullscreen;
            presentationNativeRef.current = false;
            if ((document.fullscreenElement || document.webkitFullscreenElement) && leave) {
                try { await leave.call(document); } catch (e) {}
            }
            setPresenting(false);
            return;
        }
        setPresenting(true);
        const enter = node && (node.requestFullscreen || node.webkitRequestFullscreen);
        if (enter) {
            presentationNativeRef.current = true;
            try { await enter.call(node); } catch (e) { presentationNativeRef.current = false; }
        }
    };

    React.useEffect(() => {
        if (!presenting) return undefined;
        const node = presentationRef.current;
        const previouslyFocused = document.activeElement;
        if (node && typeof node.focus === 'function') {
            try { node.focus({ preventScroll: true }); } catch (e) { try { node.focus(); } catch (ignore) {} }
        }
        return () => {
            if (previouslyFocused && previouslyFocused !== document.body && document.contains(previouslyFocused)) {
                try { previouslyFocused.focus(); } catch (e) {}
            }
        };
    }, [presenting]);
    // Stopwatch (count-up; freezes when the walk is scored).
    React.useEffect(() => {
        if (!recall || finished) return undefined;
        const iv = setInterval(() => { if (typeof document !== 'undefined' && document.hidden) return; elapsedRef.current += 1; setElapsed(elapsedRef.current); }, 1000);
        return () => clearInterval(iv);
    }, [recall, finished]);

    const _resetRecallRun = () => {
        recallNavigationRef.current += 1;
        pendingSelfRatingsRef.current.clear();
        recallDraftsRef.current.clear();
        recallResultsRef.current = {}; attemptsTotalRef.current = 0;
        finishedRef.current = false;
        recallTimersRef.current.forEach((id) => { try { clearTimeout(id); } catch (e) {} });
        recallTimersRef.current = [];
        elapsedRef.current = 0; setElapsed(0);
        setAnswered(0); setRecallAttempt(0); setFinished(null); setRecallHint(null); setTypedAnswer(''); setWrongFlash(false); setSelfRevealId(null);
    };

    const _recallModeForPalace = (mode, palace) => {
        if (mode === 'type' || mode === 'self') return mode;
        const MP = window.AlloModules && window.AlloModules.MemoryPalace;
        const first = palace?.route?.find((id) => id !== '__entry');
        const choices = first && MP?.buildLocusChoices ? MP.buildLocusChoices(palace, first) : null;
        // One visible answer is not a recognition question; use honest self-ratings.
        return choices?.length === 1 ? 'self' : 'bank';
    };
    const startRecall = (mode, viaArm, direction, only) => {
        const MP = window.AlloModules && window.AlloModules.MemoryPalace;
        if (!MP || recall || artJobRef.current || noWalk) return;
        if (isTeacherMode && viaArm !== true && liveRecallReadiness?.ok === false) {
            if (addToast) addToast(liveRecallReadiness.message || _vrCopy(t, 'memory_palace.setup_incomplete', 'Finish setting up this Memory Palace before starting the student activity.'), 'info');
            return;
        }
        const palace = MP.buildPalace(data || {});
        const targets = palace.route.filter((id) => id !== '__entry');
        if (targets.length < 2) { if (addToast) addToast(t('memory_palace.recall_empty') || 'Not enough loci to play yet.', 'info'); return; }
        _resetRecallRun();
        recallRunContentRef.current = recallContentRef.current;
        setRecallContentChanged(false);
        const seed = (Date.now() % 2147483647) || 7;
        const dir = (MP.RECALL_DIRECTIONS || ['forward']).indexOf(direction) >= 0 ? direction : 'forward';
        // `only` narrows the walk to the loci actually due — that is what makes the
        // spacing schedule mean anything. Without it every "review" re-tested and
        // re-scheduled the whole palace.
        const order = MP.buildRecallOrder ? MP.buildRecallOrder(palace, { direction: dir, seed, only }) : targets;
        recallOrderRef.current = order.length ? order : targets;
        startedByArmRef.current = viaArm === true;
        const effectiveMode = _recallModeForPalace(mode, palace);
        setRecall({ mode: effectiveMode, choiceFallback: effectiveMode === 'self' && mode !== 'self', seed, direction: dir, focused: !!(only && only.length), startAt: recallOrderRef.current[0] });
        if (addToast) addToast(t('memory_palace.recall_start') || '🧠 The labels are covered. Walk the palace and recall what lives at each locus!', 'info');
        // Teacher start arms every student in the live session (2D sort-game contract).
        if (isTeacherMode && viaArm !== true && typeof onRecallArm === 'function') { try { onRecallArm(); } catch (e) {} }
    };
    const exitRecall = () => {
        recallTimersRef.current.forEach((id) => { try { clearTimeout(id); } catch (e) {} });   // no advance fires into study mode
        recallTimersRef.current = [];
        setRecall(null); _resetRecallRun();
        startedByArmRef.current = false;
        if (typeof onRecallClose === 'function') { try { onRecallClose(); } catch (e) {} }
    };
    const _invalidateChangedRecall = () => {
        if (!recall || _recallContentCurrent()) return;
        exitRecall();
        setRecallContentChanged(true);
    };
    React.useEffect(() => { _invalidateChangedRecall(); }, [recallContentKey, recall]);
    // A live review resumes only after a new arm signal or an explicit start.
    React.useEffect(() => { if (!armed) setRecallContentChanged(false); }, [armed]);

    // `direction` re-runs the same palace in a harder order. Restarting THROUGH here
    // (rather than exit-then-start) matters: exitRecall's setRecall(null) has not
    // landed yet inside one handler, so a start call would still see the old recall
    // state and bail — and dropping to null would also disarm a live session.
    const retryRecall = (direction, onlyIds) => {
        const MP = window.AlloModules && window.AlloModules.MemoryPalace;
        if (!MP || !recall || !palaceRef.current || !_recallContentCurrent()) return;
        const mode = recall.mode;
        const palace = palaceRef.current;
        const targets = palace.route.filter((id) => id !== '__entry');
        const scope = recallOrderRef.current.length ? recallOrderRef.current.slice() : targets;
        // Capture the subset before reset clears results. An empty or obsolete
        // selection must never silently turn into a whole-palace review.
        const only = Array.isArray(onlyIds)
            ? [...new Set(onlyIds.filter((id) => scope.includes(id) && targets.includes(id)))]
            : (recall.focused ? scope : null);
        if (only && !only.length) return;
        const seed = (Date.now() % 2147483647) || 11;
        const dir = (MP.RECALL_DIRECTIONS || []).indexOf(direction) >= 0 ? direction : (recall.direction || 'forward');
        const order = MP.buildRecallOrder ? MP.buildRecallOrder(palace, { direction: dir, seed, only }) : (only || targets);
        if (!order.length) return;
        _resetRecallRun();
        recallOrderRef.current = order;
        setRecall({ mode, choiceFallback: !!recall.choiceFallback, seed, direction: dir, focused: !!only, startAt: order[0] });
    };

    const _recallStopsToStrengthen = () => {
        if (!finished || !palaceRef.current || !_recallContentCurrent()) return [];
        const palace = palaceRef.current;
        const scope = recallOrderRef.current.length ? recallOrderRef.current : palace.route;
        return scope.filter((id) => id !== '__entry').flatMap((id) => {
            const locus = palace.loci.find((item) => item.id === id);
            const result = recallResultsRef.current[id];
            if (!locus || (result?.correct && !result.revealed && (result.selfRated || result.attempts <= 1))) return [];
            return [{ id, label: locus.label, mnemonic: locus.mnemonic, stop: palace.route.indexOf(id),
                reason: result?.revealed ? 'revealed' : (result?.correct ? 'retried' : 'missed') }];
        });
    };

    // Live-session arming (mirrors the Strand Challenge contract).
    React.useEffect(() => {
        if (armed && !isTeacherMode && !recall && !recallContentChanged && ready && !failed && hasContent) startRecall('bank', true);
        else if (!armed && !isTeacherMode && recall && startedByArmRef.current) { startedByArmRef.current = false; exitRecall(); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [armed, isTeacherMode, ready, failed, recall, hasContent, recallContentChanged]);
    React.useEffect(() => {
        if (!armed || isTeacherMode) return;
        if (failed || noWalk) { if (typeof onActivityFailed === 'function') onActivityFailed(); return; }
        if (recall && ready && typeof onActivityReady === 'function') onActivityReady();
    }, [armed, isTeacherMode, recall, ready, failed, noWalk, onActivityReady, onActivityFailed]);

    // The answer set for the locus you are standing at. It is a constant size and
    // is NOT consumed as you go: the old bank held one chip per locus and removed
    // each answered one, so by the last locus a single chip remained and could be
    // clicked with no retrieval at all — yet scored as a perfect first-try recall.
    const recallChoices = React.useMemo(() => {
        const MP = window.AlloModules && window.AlloModules.MemoryPalace;
        if (!MP || !MP.buildLocusChoices || !recall || recall.mode !== 'bank') return [];
        if (!palaceRef.current || !current || current.entry) return [];
        try { return MP.buildLocusChoices(palaceRef.current, current.id, { seed: recall.seed }); } catch (e) { return []; }
    }, [recall, current, nonce]);

    const _inRecallScope = (id) => _recallContentCurrent() && !!id && id !== '__entry'
        && (!recallOrderRef.current.length || recallOrderRef.current.includes(id));

    const _getVrRecallChoices = (locusId) => {
        const MP = window.AlloModules && window.AlloModules.MemoryPalace;
        const id = locusId || currentRef.current?.id;
        if (!recall || recall.mode !== 'bank' || finishedRef.current || !_inRecallScope(id)
            || id !== currentRef.current?.id || !palaceRef.current || !MP?.buildLocusChoices) return [];
        const result = recallResultsRef.current[id];
        if (result?.correct || result?.revealed || result?.selfChecked) return [];
        return MP.buildLocusChoices(palaceRef.current, id, { seed: recall.seed });
    };
    const _pickVrRecall = (locusId, chip) => {
        if (!chip || locusId !== currentRef.current?.id) return;
        const choice = _getVrRecallChoices(locusId).find((item) => item.id === chip.id);
        if (choice) submitRecallAnswer(choice.label, choice.id);
    };
    const _setRecallPace = (auto) => {
        // A new preference object also invalidates any pending advance, even if
        // the learner switches off and back on before its timer fires.
        recallPaceRef.current = { auto: !!auto };
        setRecallAutoAdvance(!!auto);
    };
    const _scheduleRecallAdvance = () => {
        const preference = recallPaceRef.current;
        if (!preference.auto) return;
        const navigation = recallNavigationRef.current;
        const locusId = currentRef.current?.id;
        _laterRecall(() => {
            if (recallPaceRef.current === preference && recallNavigationRef.current === navigation
                && currentRef.current?.id === locusId) advanceRecall();
        });
    };

    const advanceRecall = () => {
        if (!_recallContentCurrent() || !palaceRef.current || !handleRef.current) return;
        const route = palaceRef.current.route;
        const res = recallResultsRef.current;
        // The quiz walks its own order (forward / backward / shuffled); the palace
        // route stays the geography, so goTo() still takes a ROUTE index.
        const order = (recallOrderRef.current && recallOrderRef.current.length)
            ? recallOrderRef.current
            : route.filter((id) => id !== '__entry');
        const curId = currentRef.current ? currentRef.current.id : order[0];
        const at = order.indexOf(curId);
        const start = at >= 0 ? at : 0;
        let nextId = null;
        // Start at s=0 so the CURRENT locus is re-checked first: if the user manually
        // walked to a still-unanswered locus while an advance was pending, we stay on
        // it rather than skipping past it.
        for (let s = 0; s <= order.length; s++) {
            const id = order[(start + s) % order.length];
            const r = res[id];
            if (!r || (!r.correct && !r.revealed && !r.selfChecked)) { nextId = id; break; }
        }
        if (nextId == null) { finishRecall(); return; }
        const nextIdx = route.indexOf(nextId);
        if (nextIdx < 0) { finishRecall(); return; }
        handleRef.current.goTo(nextIdx);
    };

    const _recallResultLabel = (result) => {
        if (result?.selfChecked) return result.correct
            ? (t('memory_palace.self_recorded_remembered') || 'Self-check: you marked this as remembered')
            : (t('memory_palace.self_recorded_missed') || 'Self-check: you marked this as missed');
        if (result?.revealed) return t('memory_palace.answer_revealed') || 'Answer revealed';
        if (result?.correct) return result.attempts === 1
            ? (t('memory_palace.answer_first_try') || 'Correct on the first try')
            : (t('memory_palace.answer_after_retry') || 'Correct after another try');
        return t('memory_palace.recall_recorded') || 'Response recorded.';
    };
    const _recallSummary = (score) => {
        if (score.total > 0 && score.selfRated === score.total) {
            return (t('memory_palace.self_check_summary') || 'Self-check complete: you marked {ok} of {total} as remembered.')
                .replace('{ok}', String(score.firstTry + score.eventual)).replace('{total}', String(score.total));
        }
        if (score.perfect) return t('memory_palace.recall_perfect') || '🏛✨ Perfect walk! Every locus recalled on the first try.';
        return (t('memory_palace.recall_summary') || 'Recalled {ok} of {total} ({first} on the first try).')
            .replace('{ok}', String(score.firstTry + score.eventual)).replace('{total}', String(score.total)).replace('{first}', String(score.firstTry));
    };

    const finishRecall = () => {
        const MP = window.AlloModules && window.AlloModules.MemoryPalace;
        // Synchronous ref guard: two auto-advance timers scheduled while finished===null
        // could both reach here and double-award points/telemetry. The `finished` STATE
        // is captured per-render and can't dedupe them; finishedRef can.
        if (!_recallContentCurrent() || !MP || !palaceRef.current || finishedRef.current) return;
        finishedRef.current = true;
        // Score and reschedule ONLY what this walk covered. A due-filtered review
        // visits a subset, and scoring the whole route would write a give-up record
        // (strength 0.2, due tomorrow) over every locus the session deliberately
        // skipped — turning a focused review into a palace-wide demotion.
        const targets = (recallOrderRef.current && recallOrderRef.current.length)
            ? recallOrderRef.current.slice()
            : palaceRef.current.route.filter((id) => id !== '__entry');
        const res = {};
        targets.forEach((id) => { if (recallResultsRef.current[id]) res[id] = recallResultsRef.current[id]; });
        targets.forEach((id) => { if (!res[id]) res[id] = { attempts: 0, correct: false, revealed: true }; });
        const score = MP.scoreRecall(res);
        setFinished(score);
        const labelOf = (id) => { const l = (palaceRef.current.loci || []).find((x) => x.id === id); return (l && l.label) || id; };
        const misses = targets.filter((id) => !(res[id].correct && res[id].attempts <= 1)).map((id) => ({
            itemId: id, itemText: labelOf(id), attempts: res[id].attempts, revealed: !!res[id].revealed,
            placedCategoryLabel: res[id].revealed ? 'revealed' : (res[id].correct ? 'eventual' : 'missed'), correctCategoryLabel: labelOf(id),
        }));
        if (score.perfect) {
            if (playSound) playSound('correct');
            if (addToast) addToast(_recallSummary(score), 'success');
            if (onScoreUpdate) onScoreUpdate(score.points, 'Memory Palace Recall');
        } else {
            if (playSound) playSound('reveal');
            if (addToast) addToast(_recallSummary(score), 'info');
        }
        if (onGameComplete) onGameComplete(score.perfect ? 'palaceRecall' : 'palaceRecallAttempt', {
            score: score.points, correctPlacements: score.firstTry + score.eventual, totalItems: score.total,
            isPerfect: score.perfect, attempts: attemptsTotalRef.current, bestScore: score.points,
            timeSeconds: elapsedRef.current, incorrectPlacements: misses,
        });
        // Fold this walk's per-locus results into the spaced-repetition schedule.
        // Merge into the LIVE store (mpRef) so mastery can't clobber freshly-generated
        // images/objects; no generatedAt bump → no remount over the finished summary.
        if (persist && MP.updateMastery && aliveRef.current) {
            try { persistPalace({ ...(mpRef.current || {}), mastery: MP.updateMastery((mpRef.current && mpRef.current.mastery) || {}, res, new Date().toISOString()) }); } catch (e) {}
        }
    };

    const submitRecallAnswer = (given, chipId) => {
        const MP = window.AlloModules && window.AlloModules.MemoryPalace;
        const cur = currentRef.current;
        if (!_inRecallScope(cur?.id)) return;
        if (!MP || !recall || recall.mode === 'self' || !cur || cur.id === '__entry' || finished) return;
        const res = recallResultsRef.current;
        const r = res[cur.id] || (res[cur.id] = { attempts: 0, correct: false, revealed: false });
        if (r.correct || r.revealed) return;
        r.attempts += 1; attemptsTotalRef.current += 1;
        setRecallAttempt(r.attempts);
        // Selected choices already have an identity; spelling tolerance is for typed answers only.
        const ok = chipId ? chipId === cur.id : MP.matchAnswer(cur.label, given);
        if (ok) {
            r.correct = true;
            recallDraftsRef.current.delete(cur.id);
            setWrongFlash(false);
            if (playSound) playSound('correct');
            if (handleRef.current) { handleRef.current.revealLocus(cur.id); handleRef.current.setLocusStatus(cur.id, 'correct'); }
            setRecallHint(null); setTypedAnswer('');
            setAnswered((n) => n + 1);
            _scheduleRecallAdvance();
        } else {
            if (playSound) playSound('reveal');
            if (handleRef.current) handleRef.current.setLocusStatus(cur.id, 'incorrect');
            setWrongFlash(true);
            const attempt = r.attempts;
            _laterRecall(() => {
                const rr = recallResultsRef.current[cur.id];
                if (!rr || rr.attempts !== attempt) return;
                if (currentRef.current?.id === cur.id) setWrongFlash(false);
                if (handleRef.current && !rr.correct && !rr.revealed) handleRef.current.setLocusStatus(cur.id, null);
            });
            if (r.attempts >= 2 && cur.mnemonic) setRecallHint(cur.mnemonic);   // the mnemonic IS the hint
        }
    };

    const revealCurrent = () => {
        const cur = currentRef.current;
        if (!_inRecallScope(cur?.id)) return;
        if (!cur || !recall || recall.mode === 'self' || finished || cur.id === '__entry') return;
        const res = recallResultsRef.current;
        const r = res[cur.id] || (res[cur.id] = { attempts: 0, correct: false, revealed: false });
        if (r.correct || r.revealed) return;
        r.revealed = true;
        recallDraftsRef.current.delete(cur.id);
        if (handleRef.current) { handleRef.current.revealLocus(cur.id); handleRef.current.setLocusStatus(cur.id, 'incorrect'); }
        setRecallHint(null); setTypedAnswer('');
        setAnswered((n) => n + 1);
        // A revealed answer needs reading time. Continue is learner-controlled.
        setWrongFlash(false);
    };

    // Low-pressure guided journey: the learner recalls privately, reveals the
    // answer, then self-rates. The rating feeds the same mastery scheduler as the
    // bank/type quizzes while keeping those stronger retrieval modes intact.
    const revealSelfCheck = () => {
        const cur = currentRef.current;
        if (!_inRecallScope(cur?.id)) return;
        if (!cur || !recall || recall.mode !== 'self' || finished || cur.id === '__entry' || recallResultsRef.current[cur.id]?.selfChecked) return;
        pendingSelfRatingsRef.current.add(cur.id);
        if (handleRef.current) handleRef.current.revealLocus(cur.id);
        setSelfRevealId(cur.id);
    };

    const markSelfCheck = (remembered) => {
        const cur = currentRef.current;
        if (!_inRecallScope(cur?.id)) return;
        if (!cur || !recall || recall.mode !== 'self' || finished || selfRevealId !== cur.id) return;
        const res = recallResultsRef.current;
        if (res[cur.id]) return;
        // selfRated travels with the result so the scheduler and the summary can
        // tell an unverified self-report from a measured retrieval.
        res[cur.id] = { attempts: 1, correct: !!remembered, revealed: false, selfChecked: true, selfRated: true };
        pendingSelfRatingsRef.current.delete(cur.id);
        attemptsTotalRef.current += 1;
        if (handleRef.current) handleRef.current.setLocusStatus(cur.id, remembered ? 'correct' : 'incorrect');
        if (playSound) playSound(remembered ? 'correct' : 'reveal');
        setAnswered((n) => n + 1);
        setSelfRevealId(null);
        _scheduleRecallAdvance();
    };

    // Furnish: one Imagen illustration per locus, driven by the MNEMONIC (the
    // vivid image is the mnemonic made visible). Sequential to respect quota;
    // per-item failures skipped; results persisted once at the end.
    // 🗿 Sculpt: one Prim3D recipe per locus — Gemini designs a primitive-
    // assembly figure from the mnemonic, the palace renders it on a pedestal
    // beside the frame. Recipes are tiny JSON (cache-friendly, remixable) and
    // persist alongside the images in data.memoryPalace.
    const objects3d = data?.memoryPalace?.objects || {};
    const objectCount = Object.keys(objects3d).length;
    const [sculpting, setSculpting] = React.useState(null);   // {done, total} | null
    // ── 🎁 Decorate mode: preset decorations from assets ALREADY IN THE APP —
    //    hand-authored Prim3D recipes + emoji frame stamps. No AI, no credits,
    //    works offline; the walk is the locus picker (same contract as Direct).
    //    Choosing your own cue is itself encoding work (choice + generation effect).
    const [decorMode, setDecorMode] = React.useState(false);
    const [customizeOpen, setCustomizeOpen] = React.useState(false);   // collapse the "make it look good" actions behind one disclosure
    // ── Write your own image (the generation effect) ──
    // An image you invent yourself is recalled better than one handed to you, so
    // the student's line replaces the generated one everywhere it is read. The AI
    // line is kept, never destroyed, so they can compare or go back to it.
    // ── Build mode: the student extends the palace itself ──
    // A real memory palace grows — you add a spot, you add a room, and you reuse
    // the building for new material. Generated geography answers to the document;
    // these additions answer to the student and survive regeneration.
    const [buildMode, setBuildMode] = React.useState(false);
    const [pendingSpot, setPendingSpot] = React.useState(null);   // {roomKey, roomLabel, lx, lz}
    const [spotLabel, setSpotLabel] = React.useState('');
    const [roomName, setRoomName] = React.useState('');
    const [addingRoom, setAddingRoom] = React.useState(false);
    const [mnEditing, setMnEditing] = React.useState(false);
    const [mnDraft, setMnDraft] = React.useState('');
    // Walking on closes the editor: a draft written for the last locus must never
    // follow the student to the next one.
    const mnLocusId = current && current.id;
    // Only restore focus for keyboard activation within practice. Pointer actions
    // and a deliberate move to the walking controls keep their own focus.
    React.useLayoutEffect(() => {
        const panel = recallPanelRef.current;
        if (!recall) {
            const mode = recallReturnModeRef.current;
            recallReturnModeRef.current = null;
            recallEntryFocusRef.current = false;
            recallKeyboardRef.current = false;
            if (mode && (document.activeElement === document.body || recallToolbarRef.current?.contains(document.activeElement))) {
                recallToolbarRef.current?.querySelector('[data-recall-mode="' + mode + '"]:not(:disabled)')?.focus({ preventScroll: true });
            }
            return;
        }
        if (!panel || !recallKeyboardRef.current) return;
        const active = document.activeElement;
        if (active && active !== document.body && !panel.contains(active) && !(recallEntryFocusRef.current && recallToolbarRef.current?.contains(active))) {
            recallKeyboardRef.current = false;
            recallEntryFocusRef.current = false;
            return;
        }
        const next = panel.querySelector('[data-recall-focus], input:not(:disabled), button:not(:disabled)');
        if (next) { next.focus({ preventScroll: true }); recallEntryFocusRef.current = false; }
    }, [mnLocusId, selfRevealId, answered, finished, recall]);
    React.useEffect(() => { setMnEditing(false); setMnDraft(''); }, [mnLocusId]);
    const mnFeedback = React.useMemo(() => {
        const MP = window.AlloModules && window.AlloModules.MemoryPalace;
        if (!MP || !MP.mnemonicFeedback || !current) return null;
        try { return MP.mnemonicFeedback(mnDraft, current.label); } catch (e) { return null; }
    }, [mnDraft, current]);
    // Printable study sheet: the palace route as a one-page handout (rooms → loci →
    // mnemonics in walking order) — study off-screen / on paper, a UDL + offline win.
    const handlePrintStudySheet = () => {
        const MP = window.AlloModules && window.AlloModules.MemoryPalace;
        if (!MP || !hasContent) return;
        let palace;
        try { palace = MP.buildPalace(data || {}); } catch (e) { return; }
        const loci = palace.loci || [];
        const byRoom = {};
        (palace.route || []).forEach((id) => {
            const l = loci.find((x) => x.id === id);
            if (!l || l.id === '__entry') return;
            (byRoom[l.roomIdx] = byRoom[l.roomIdx] || []).push(l);
        });
        let n = 0;
        const roomsHtml = (palace.rooms || []).map((room, ri) => {
            const items = byRoom[ri] || [];
            if (ri === 0 || !items.length) return '';
            const rows = items.map((l) => {
                n += 1;
                const dl = decorLabels[l.id];
                return `<li><span class="num">${n}</span><div class="body">`
                    + `<div class="fact">${_mpEsc(l.label)}</div>`
                    + (l.mnemonic ? `<div class="mnem"><b>${_mpEsc(t('memory_palace.picture_this') || 'Picture this:')}</b> ${_mpEsc(l.mnemonic)}</div>` : '')
                    + (dl ? `<div class="decor">${_mpEsc(t('memory_palace.sr_decoration') || 'Decoration')}: ${_mpEsc(dl)}</div>` : '')
                    + `</div></li>`;
            }).join('');
            const safeRoomColor = /^(?:#[0-9a-fA-F]{3,8}|rgb\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*\))$/.test(String(room.color || '').trim()) ? String(room.color).trim() : '#6366f1';
            return `<section class="room"><h2 style="border-color:${_mpEsc(safeRoomColor)}">${_mpEsc(room.label)}</h2><ol>${rows}</ol></section>`;
        }).join('');
        const escapeHtml = (v) => _mpEsc(v);
        const sanitizeHtml = (rawHtml) => {
            const s = String(rawHtml == null ? '' : rawHtml);
            if (!s) return '';
            if (typeof window !== 'undefined' && typeof window.sanitizeHtml === 'function') {
                try { return String(window.sanitizeHtml(s) || ''); } catch (_) {}
            }
            if (typeof DOMParser !== 'undefined') {
                try {
                    const doc = new DOMParser().parseFromString('<!DOCTYPE html><body>' + s + '</body>', 'text/html');
                    doc.body.querySelectorAll('script,style,iframe,frame,frameset,object,embed,form,link,meta,base,noscript,template,svg,math,foreignObject').forEach((node) => node.remove());
                    doc.body.querySelectorAll('*').forEach((el) => {
                        Array.from(el.attributes || []).forEach((attr) => {
                            const name = attr.name.toLowerCase();
                            const compact = String(attr.value || '').replace(/[\u0000-\u0020\u007f-\u00a0]+/g, '').toLowerCase();
                            if (name.startsWith('on') || name === 'srcdoc' || name === 'srcset' || name === 'autofocus' || name === 'formaction' || name === 'action') el.removeAttribute(attr.name);
                            else if (/^(?:href|xlink:href|src|action|formaction|data|poster|background|cite|lowsrc|dynsrc)$/.test(name) && /^(?:javascript|vbscript|data):/.test(compact)) el.removeAttribute(attr.name);
                            else if (name === 'style' && /(?:@import|expression\s*\(|javascript:|vbscript:|url\s*\()/i.test(String(attr.value || ''))) el.removeAttribute(attr.name);
                        });
                    });
                    return doc.body.innerHTML;
                } catch (_) {}
            }
            return escapeHtml(s);
        };
        const rawSheetTitle = palace.title || data?.main || title || 'Memory Palace';
        const rawSheetLang = String(document.documentElement.lang || 'en').replace(/[^\w-]/g, '') || 'en';
        const isSheetRtl = document.documentElement.dir === 'rtl';
        const printBtnLabel = t('common.print') || 'Print';
        const sheetSubtitle = t('memory_palace.sheet_subtitle') || 'Memory palace study sheet — walk the route in order and picture each image vividly.';
        const sheetCaption = t('memory_palace.caption') || '';
        const html = `<!doctype html><html lang="${escapeHtml(rawSheetLang)}"${isSheetRtl ? ' dir="rtl"' : ''}><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; object-src 'none';"><meta name="referrer" content="no-referrer"><title>${escapeHtml(rawSheetTitle)}</title><style>`
            + `:root{color-scheme:light;-webkit-print-color-adjust:exact;print-color-adjust:exact}`
            + `body{font-family:system-ui,-apple-system,sans-serif;color:#1e293b;background:#fff;max-width:760px;margin:0 auto;padding:32px 24px;line-height:1.5;}`
            + `h1{font-size:24px;margin:0 0 4px;}.sub{color:#64748b;font-size:13px;margin:0 0 22px;}`
            + `.room{page-break-inside:avoid;margin-bottom:20px;}.room h2{font-size:16px;border-inline-start:5px solid #6366f1;padding-inline-start:10px;margin:0 0 8px;}`
            + `ol{list-style:none;padding:0;margin:0;}li{display:flex;gap:12px;padding:8px 0;border-bottom:1px solid #eef2f7;page-break-inside:avoid;}`
            + `.num{flex:0 0 28px;height:28px;border-radius:50%;background:#6366f1;color:#fff;font-weight:800;display:flex;align-items:center;justify-content:center;font-size:13px;}`
            + `.fact{font-weight:700;}.mnem{font-size:13px;color:#4338ca;margin-top:2px;}.decor{font-size:12px;color:#475569;margin-top:2px;}`
            + `.method{margin-top:24px;padding:12px 14px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;font-size:12px;color:#475569;}`
            + `.no-print{text-align:center;margin-bottom:22px;}button{background:#4f46e5;color:#fff;border:none;padding:10px 20px;font-size:15px;font-weight:700;border-radius:6px;cursor:pointer;}`
            + `@media print{.no-print{display:none;}}</style></head><body>`
            + `<div class="no-print"><button type="button" id="mp-print-btn">${escapeHtml(printBtnLabel)}</button></div>`
            + `<h1>${escapeHtml(rawSheetTitle)}</h1><p class="sub">${escapeHtml(sheetSubtitle)}</p>`
            + sanitizeHtml(roomsHtml)
            + `<div class="method">${escapeHtml(sheetCaption)}</div></body></html>`;
        let win = null;
        try { win = window.open('', '_blank'); } catch (_) { win = null; }
        if (win) { try { win.opener = null; } catch (_) {} }
        if (win) {
            win.document.write(
                `<!doctype html><html lang="${escapeHtml(rawSheetLang)}"${isSheetRtl ? ' dir="rtl"' : ''}><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; object-src 'none';"><meta name="referrer" content="no-referrer"><title>${escapeHtml(rawSheetTitle)}</title><style>`
                + `:root{color-scheme:light;-webkit-print-color-adjust:exact;print-color-adjust:exact}`
                + `body{font-family:system-ui,-apple-system,sans-serif;color:#1e293b;background:#fff;max-width:760px;margin:0 auto;padding:32px 24px;line-height:1.5;}`
                + `h1{font-size:24px;margin:0 0 4px;}.sub{color:#64748b;font-size:13px;margin:0 0 22px;}`
                + `.room{page-break-inside:avoid;margin-bottom:20px;}.room h2{font-size:16px;border-inline-start:5px solid #6366f1;padding-inline-start:10px;margin:0 0 8px;}`
                + `ol{list-style:none;padding:0;margin:0;}li{display:flex;gap:12px;padding:8px 0;border-bottom:1px solid #eef2f7;page-break-inside:avoid;}`
                + `.num{flex:0 0 28px;height:28px;border-radius:50%;background:#6366f1;color:#fff;font-weight:800;display:flex;align-items:center;justify-content:center;font-size:13px;}`
                + `.fact{font-weight:700;}.mnem{font-size:13px;color:#4338ca;margin-top:2px;}.decor{font-size:12px;color:#475569;margin-top:2px;}`
                + `.method{margin-top:24px;padding:12px 14px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;font-size:12px;color:#475569;}`
                + `.no-print{text-align:center;margin-bottom:22px;}button{background:#4f46e5;color:#fff;border:none;padding:10px 20px;font-size:15px;font-weight:700;border-radius:6px;cursor:pointer;}`
                + `@media print{.no-print{display:none;}}</style></head><body>`
                + `<div class="no-print"><button type="button" id="mp-print-btn">${escapeHtml(printBtnLabel)}</button></div>`
                + `<h1>${escapeHtml(rawSheetTitle)}</h1><p class="sub">${escapeHtml(sheetSubtitle)}</p>`
                + sanitizeHtml(roomsHtml)
                + `<div class="method">${escapeHtml(sheetCaption)}</div></body></html>`
            );
            win.document.close();
            try {
                const pBtn = win.document.getElementById('mp-print-btn');
                if (pBtn) pBtn.addEventListener('click', () => { try { win.print(); } catch (_) {} });
            } catch (_) {}
        } else {
            try {
                _downloadOrganizerBlob(new Blob([html], { type: 'text/html;charset=utf-8' }), _organizerSlugify(palace.title || data?.main || title || 'memory-palace') + '-study-sheet.html');
                if (addToast) addToast('Pop-up blocked — downloaded printable study sheet HTML instead.', 'info');
            } catch (_) {
                if (addToast) addToast(t('memory_palace.sheet_popup') || 'Allow pop-ups to open the printable study sheet.', 'error');
            }
        }
    };
    // Place a CC0-library collectible: persist a tiny { glbItem } REFERENCE (not
    // the mesh) — the palace resolves it via GlbLibrary.loadModel, which uses the
    // real .glb when the catalog has one and the item's Prim3D fallback otherwise.
    const handlePlaceCollectible = (item) => {
        const cur = currentRef.current;
        if (!item || !cur || cur.id === '__entry' || !persist) return;
        _persistObject(cur.id, { glbItem: item.id });
        if (addToast) addToast(t('memory_palace.decorate_placed') || '🎁 Placed! Saved with this palace.', 'success');
    };
    const handlePlacePreset = (presetId) => {
        const P3D = window.AlloModules && window.AlloModules.Prim3D;
        const cur = currentRef.current;
        if (!P3D || typeof P3D.getPreset !== 'function' || !cur || cur.id === '__entry' || !persist) return;
        const recipe = P3D.getPreset(presetId);
        if (!recipe) { if (addToast) addToast(t('memory_palace.decorate_failed') || 'Could not place that here — try another.', 'error'); return; }
        recipe.presetId = presetId;   // survives storage (normalize ignores it) → localized SR label
        _persistObject(cur.id, recipe);
        if (addToast) addToast(t('memory_palace.decorate_placed') || '🎁 Placed! Saved with this palace.', 'success');
    };
    const handlePlaceStamp = (stamp) => {
        const cur = currentRef.current;
        if (!cur || cur.id === '__entry' || !persist) return;
        const img = _mpStampImage(stamp.e, paletteTheme);   // themed card so it reads in every setting
        if (!img) { if (addToast) addToast(t('memory_palace.decorate_failed') || 'Could not place that here — try another.', 'error'); return; }
        if (handleRef.current && handleRef.current.setLocusImage) handleRef.current.setLocusImage(cur.id, img);
        const prevImg = (mpRef.current && mpRef.current.images) ? mpRef.current.images[cur.id] : null;
        const prevDepth = (mpRef.current && mpRef.current.depths) ? mpRef.current.depths[cur.id] : null;
        const alreadyStamped = !!(mpRef.current && mpRef.current.stamps && mpRef.current.stamps[cur.id]);
        const nx = { ...(mpRef.current || {}), images: { ...((mpRef.current && mpRef.current.images) || {}), [cur.id]: img } };
        // A stamp overwrites `images`, which is where generated artwork lives. Keep
        // what it covered — restamping does not bury the original a second time —
        // so removing the stamp restores the illustration instead of losing it.
        if (prevImg && !alreadyStamped) {
            nx.covered = { ...((mpRef.current && mpRef.current.covered) || {}), [cur.id]: { image: prevImg, depth: prevDepth || null } };
        }
        // a flat stamp replaces any relief pair — drop the stale depth map with it
        if (nx.depths && nx.depths[cur.id]) { const d = { ...nx.depths }; delete d[cur.id]; nx.depths = d; }
        // record the stamp id so screen readers can name it (the data-URL alone is opaque)
        nx.stamps = { ...((mpRef.current && mpRef.current.stamps) || {}), [cur.id]: stamp.id };
        persistPalace(nx);
        if (addToast) addToast(t('memory_palace.decorate_placed') || '🎁 Placed! Saved with this palace.', 'success');
    };
    const handleDecorRemove = () => {
        const cur = currentRef.current;
        if (!cur || cur.id === '__entry' || !persist) return;
        const keep = { ...(mpRef.current || {}) };
        const buried = keep.covered ? keep.covered[cur.id] : null;
        ['images', 'depths', 'objects', 'stamps', 'covered'].forEach((k) => {
            if (keep[k] && keep[k][cur.id] !== undefined) { const o = { ...keep[k] }; delete o[cur.id]; keep[k] = o; }
        });
        // Put back the illustration the stamp was sitting on rather than leaving the
        // locus blank — it may have cost credits to generate.
        if (buried && buried.image) {
            keep.images = { ...(keep.images || {}), [cur.id]: buried.image };
            if (buried.depth) keep.depths = { ...(keep.depths || {}), [cur.id]: buried.depth };
        }
        persistPalace(keep);
        if (handleRef.current && handleRef.current.clearLocus) handleRef.current.clearLocus(cur.id);
        if (buried && buried.image && handleRef.current) {
            if (buried.depth && handleRef.current.setLocusRelief) handleRef.current.setLocusRelief(cur.id, buried.image, buried.depth);
            else if (handleRef.current.setLocusImage) handleRef.current.setLocusImage(cur.id, buried.image);
        }
        if (addToast) {
            addToast(buried && buried.image
                ? (t('memory_palace.decorate_restored') || 'Stamp removed — your illustration is back.')
                : (t('memory_palace.decorate_removed') || 'Removed — the locus is back to its numbered card.'), 'info');
        }
    };
    // ── Direct-the-AI mode: the student writes the prompt; an AI stage rejects /
    //    enhances / approves it before generating (generation effect + prompt craft). ──
    const [directMode, setDirectMode] = React.useState(false);
    const [directType, setDirectType] = React.useState('image');   // 'image' | 'sculpture'
    const [directPrompt, setDirectPrompt] = React.useState('');
    const [directEval, setDirectEval] = React.useState(null);      // {verdict, reason, enhancedPrompt} | null
    const [directBusy, setDirectBusy] = React.useState(null);      // 'evaluating' | 'generating' | null
    const [quickCreate, setQuickCreate] = React.useState(null);    // {id,label,mnemonic,type,status,previous}
    const quickCreateRef = React.useRef(null);
    quickCreateRef.current = quickCreate;
    const [refinePrompt, setRefinePrompt] = React.useState('');    // "tell the AI what to change" for the current sculpture
    const [refineBusy, setRefineBusy] = React.useState(false);
    const artJobRef = React.useRef(null); // synchronous lock, including rapid double clicks
    const [artJob, setArtJob] = React.useState(null);
    const [stopRequested, setStopRequested] = React.useState(false);
    const artScopeRef = React.useRef(dataKey);
    artScopeRef.current = dataKey;
    const artBusy = !!artJob;
    const _beginArtJob = (kind, locus) => {
        if (artJobRef.current || !aliveRef.current || noWalk || recall) return null;
        const job = { kind, label: locus?.label || '', scope: artScopeRef.current };
        artJobRef.current = job; setArtJob(job);
        return job;
    };
    const _endArtJob = (job) => {
        if (artJobRef.current !== job) return;
        artJobRef.current = null;
        if (aliveRef.current) setArtJob(null);
    };
    const _artTarget = (locus) => ({
        id: locus.id, label: locus.label, mnemonic: locus.mnemonic, scope: artScopeRef.current,
        before: ['images', 'depths', 'objects', 'stamps', 'covered'].map((key) => mpRef.current?.[key]?.[locus.id]),
    });
    const _artTargetValid = (target) => {
        const locus = palaceRef.current?.loci?.find((item) => item.id === target.id);
        return aliveRef.current && artScopeRef.current === target.scope && locus?.label === target.label && locus?.mnemonic === target.mnemonic
            && ['images', 'depths', 'objects', 'stamps', 'covered'].every((key, i) => mpRef.current?.[key]?.[target.id] === target.before[i]);
    };
    const _artDiscarded = () => {
        if (aliveRef.current && addToast) addToast(t('memory_palace.art_changed_during_generation') || 'This stop changed while creating. Its current cue was kept; try again at the updated stop.', 'info');
    };
    const _saveGeneratedImage = (id, image, depth) => {
        const nx = { ...(mpRef.current || {}), images: { ...(mpRef.current?.images || {}), [id]: image } };
        ['depths', 'stamps', 'covered'].forEach((key) => {
            if (nx[key]?.[id] !== undefined) { nx[key] = { ...nx[key] }; delete nx[key][id]; }
        });
        if (depth) nx.depths = { ...(nx.depths || {}), [id]: depth };
        persistPalace(nx);
        if (depth && handleRef.current?.setLocusRelief) handleRef.current.setLocusRelief(id, image, depth);
        else handleRef.current?.setLocusImage?.(id, image);
    };
    // A format switch changes the evaluation context, not the learner's draft.
    React.useEffect(() => { setDirectEval(null); }, [mnLocusId, directType, dataKey]);
    React.useEffect(() => { setDirectPrompt(''); setRefinePrompt(''); }, [mnLocusId, dataKey]);
    // ── Voice input for Direct-the-AI (hands-free / accessible making): walk to a
    //    locus and SPEAK what belongs there; the spoken prompt runs through the
    //    same eval → generate flow as typing. Feature-detected on Web Speech, so
    //    the mic only shows where dictation exists. Speech via AlloFlowVoice. ──
    const [voiceSupported, setVoiceSupported] = React.useState(false);
    const [voiceListening, setVoiceListening] = React.useState(false);
    const [voiceHeard, setVoiceHeard] = React.useState('');
    const voiceCtlRef = React.useRef(null);
    React.useEffect(() => {
        try { if (window.SpeechRecognition || window.webkitSpeechRecognition) setVoiceSupported(true); } catch (e) {}
        return () => { try { if (voiceCtlRef.current) { voiceCtlRef.current.stop(); voiceCtlRef.current = null; } } catch (e) {} };
    }, []);
    const handleVoiceDirect = (transcript) => {
        const text = (transcript || '').trim();
        if (!text) return;
        setDirectPrompt(text);          // show what was heard in the prompt box
        handleDirectSubmit(text);       // eval → generate at the current locus
    };
    const toggleVoiceDirect = () => {
        if (voiceListening) { try { if (voiceCtlRef.current) voiceCtlRef.current.stop(); } catch (e) {} setVoiceListening(false); return; }
        _voVoiceEnsure().then((ok) => {
            const V = window.AlloFlowVoice || (window.AlloModules && window.AlloModules.Voice);
            if (!ok || !V || !V.initWebSpeechCapture) { if (addToast) addToast(t('memory_palace.voice_unavailable') || 'Voice input is unavailable in this browser.', 'info'); return; }
            try {
                const recLang = String((typeof document !== 'undefined' && document.documentElement && document.documentElement.lang) || (typeof navigator !== 'undefined' && navigator.language) || 'en-US').trim() || 'en-US';
                voiceCtlRef.current = V.initWebSpeechCapture({
                    lang: recLang, interimResults: true, continuous: false,
                    onTranscript: (txt, isFinal) => { setVoiceHeard(txt); if (isFinal) { setVoiceListening(false); handleVoiceDirect(txt); } },
                    onEnd: () => setVoiceListening(false)
                });
                if (voiceCtlRef.current && voiceCtlRef.current.start() !== false) { setVoiceListening(true); setVoiceHeard(''); }
            } catch (e) { setVoiceListening(false); }
        });
    };
    // Both generators process EVERY un-arted locus (no fixed cap), reveal each result
    // LIVE the moment it lands (handleRef.current.setLocus*), and persist it
    // incrementally WITHOUT bumping generatedAt — so items pop in one-by-one while you
    // walk, the scene never remounts (your position is kept), and a mid-run close keeps
    // whatever was already made. The Stop button flips genCancelRef.
    const handleSculpt = () => {
        const MP = window.AlloModules && window.AlloModules.MemoryPalace;
        const P3D = window.AlloModules && window.AlloModules.Prim3D;
        if (!MP || !P3D || !persist || sculpting || furnishing || !_alloRuntimeAiAvailable()) return;
        const palace = MP.buildPalace(data || {});
        const targets = palace.loci.filter((l) => l.id !== '__entry' && !objects3d[l.id]);
        if (!targets.length) { if (addToast) addToast(t('memory_palace.sculpt_done_already') || 'Every locus already has a sculpture.', 'info'); return; }
        const job = _beginArtJob('sculpture', null);
        if (!job) return;
        genCancelRef.current = false; setStopRequested(false);
        setSculpting({ done: 0, total: targets.length });
        let done = 0, failures = 0;
        const step = (i) => {
            if (i >= targets.length || genCancelRef.current || !aliveRef.current || job.scope !== artScopeRef.current) {
                _endArtJob(job);
                if (aliveRef.current) setSculpting(null);
                if (addToast && aliveRef.current) {
                    if (job.scope !== artScopeRef.current) _artDiscarded();
                    else if (genCancelRef.current) addToast((t('memory_palace.gen_stopped') || 'Stopped — {ok} made so far.').replace('{ok}', String(done)), 'info');
                    else if (failures) addToast((t('memory_palace.sculpt_partial') || 'Sculpted {ok} loci; {fail} could not be designed.').replace('{ok}', String(done)).replace('{fail}', String(failures)), 'info');
                    else addToast(t('memory_palace.sculpt_done') || '🗿 Sculptures placed! Walk the route to meet them.', 'success');
                }
                return;
            }
            const l = targets[i];
            if (mpRef.current?.objects?.[l.id]) { step(i + 1); return; }
            const target = _artTarget(l);
            const subject = l.mnemonic || l.label;
            Promise.resolve().then(() => window.callGemini(P3D.buildRecipePrompt(subject), true))
                .then((res) => {
                    if (!_artTargetValid(target)) { failures += 1; return; }
                    const text = (typeof res === 'string') ? res : ((res && (res.text || res.output || res.response)) || '');
                    const recipe = P3D.parseRecipe(text);
                    if (recipe) {
                        done += 1;
                        if (handleRef.current && handleRef.current.setLocusObject) handleRef.current.setLocusObject(l.id, recipe);
                        persistPalace({ ...(mpRef.current || {}), objects: { ...((mpRef.current && mpRef.current.objects) || {}), [l.id]: recipe } });
                    } else failures += 1;
                })
                .catch(() => { failures += 1; })
                .then(() => { if (aliveRef.current) { setSculpting({ done: i + 1, total: targets.length }); step(i + 1); } });
        };
        step(0);
    };

    // Directed generation for the CURRENT locus (the walk is the locus picker).
    // Reset the eval whenever the student edits their prompt or moves to a new locus.
    const handleDirectSubmit = async (promptOverride) => {
        const MP = window.AlloModules && window.AlloModules.MemoryPalace;
        const cur = currentRef.current;
        if (!MP?.buildPromptEvalPrompt || !cur || cur.id === '__entry' || !persist || !_alloRuntimeAiAvailable()) return;
        if (directType === 'image' ? !canImagen : !window.AlloModules?.Prim3D) return;
        const userPrompt = (typeof promptOverride === 'string' && promptOverride.trim()) ? promptOverride.trim() : directPrompt.trim();
        if (!userPrompt) return;
        if (_vrCheckStudentPromptSafety(userPrompt, 'memory_palace_art', addToast, onSafetyFlag)) return;
        const job = _beginArtJob('checking', cur);
        if (!job) return;
        const context = { locus: { ...cur }, type: directType, relief: reliefOn, target: _artTarget(cur) };
        setDirectBusy('evaluating'); setDirectEval(null);
        try {
            const prompt = MP.buildPromptEvalPrompt({ userPrompt, itemLabel: cur.label, mnemonic: cur.mnemonic, topic: data?.main || title || '', mode: context.type });
            const res = await window.callGemini(prompt, true);
            if (!_artTargetValid(context.target)) { _artDiscarded(); return; }
            const text = typeof res === 'string' ? res : ((res && (res.text || res.output || res.response)) || '');
            const ev = MP.parsePromptEval(text);
            if (!ev) throw new Error('Invalid prompt evaluation');
            if (ev.verdict === 'ok') await handleDirectGenerate(ev.enhancedPrompt || userPrompt, context, job);
            else if (currentRef.current?.id === cur.id) setDirectEval({ ...ev, context });
        } catch (error) {
            if (aliveRef.current && addToast) addToast(t('memory_palace.direct_eval_failed') || 'Could not check the prompt — try again.', 'error');
        } finally {
            if (aliveRef.current) setDirectBusy(null);
            _endArtJob(job);
        }
    };
    const handleDirectGenerate = async (finalPrompt, suppliedContext, existingJob) => {
        const MP = window.AlloModules && window.AlloModules.MemoryPalace;
        const P3D = window.AlloModules && window.AlloModules.Prim3D;
        const context = suppliedContext || directEval?.context;
        if (!MP || !context || !persist) return;
        if (!_artTargetValid(context.target)) { _artDiscarded(); setDirectEval(null); return; }
        const cur = context.locus;
        const job = existingJob || _beginArtJob(context.type, cur);
        if (!job) return;
        setArtJob({ ...job, kind: context.type });
        setDirectBusy('generating'); setDirectEval(null);
        handleRef.current?.setLocusBusy?.(cur.id, true);
        try {
            let value, depth = null;
            if (context.type === 'sculpture') {
                if (!P3D || !_alloRuntimeAiAvailable()) throw new Error('Sculpture generation unavailable');
                const res = await window.callGemini(P3D.buildRecipePrompt(finalPrompt), true);
                const text = typeof res === 'string' ? res : ((res && (res.text || res.output || res.response)) || '');
                value = P3D.parseRecipe(text);
            } else {
                if (!canImagen) throw new Error('Image generation unavailable');
                value = await callImagen('A vivid, memorable, slightly surreal illustration: ' + finalPrompt + '. Single clear subject, bright colors, centered composition, storybook style, no text, no words.', 400);
                if (value && context.relief && MP.buildDepthPrompt && _artTargetValid(context.target)) {
                    try { depth = await callImagen(MP.buildDepthPrompt(finalPrompt), 400); } catch (error) { /* Keep the usable flat image. */ }
                }
            }
            if (!_artTargetValid(context.target)) { _artDiscarded(); return; }
            if (!value) throw new Error('No generated cue');
            if (context.type === 'image') _saveGeneratedImage(cur.id, value, depth);
            else _persistObject(cur.id, value);
            if (currentRef.current?.id === cur.id) setDirectPrompt('');
            if (addToast) addToast((t('memory_palace.art_saved_at') || 'Cue saved at {label}.').replace('{label}', cur.label), 'success');
        } catch (error) {
            if (aliveRef.current && addToast) addToast(t('memory_palace.direct_gen_failed') || 'Generation failed — try a different prompt.', 'error');
        } finally {
            if (aliveRef.current) { handleRef.current?.setLocusBusy?.(cur.id, false); setDirectBusy(null); }
            _endArtJob(job);
        }
    };

    // ── Extending the palace ──
    // Additions live in their own sub-stores (extraRooms / extraLoci) so they can
    // never collide with generated ids and survive a regeneration of the document.
    // A student locus keeps ROOM-LOCAL coordinates, which is what lets it stay put
    // when siblings are added and still rotate with its room's spoke.
    const mineRooms = data?.memoryPalace?.extraRooms || [];
    const mineLoci = data?.memoryPalace?.extraLoci || [];

    // Never live during a quiz: a floor click has to go back to selecting frames,
    // and the build panel is hidden then, so a pending spot would be invisible.
    React.useEffect(() => {
        const on = buildMode && !recall && !presenting;
        try { handleRef.current?.setBuildMode?.(on); } catch (e) {}
        if (!on && pendingSpot) { setPendingSpot(null); setSpotLabel(''); }
    }, [buildMode, recall, presenting, ready, failed, dataKey]);   // eslint-disable-line react-hooks/exhaustive-deps

    // Withheld work is the student's, so they decide: clearing it is explicit and
    // removes only the entries whose content changed, never anything still valid.
    const clearStaleWork = () => {
        if (!persist || !staleIds.length) return;
        const store = { ...(mpRef.current || {}) };
        _PALACE_OWNED.concat(['locusFor']).forEach((k) => {
            if (!store[k]) return;
            const copy = { ...store[k] };
            staleIds.forEach((id) => { delete copy[id]; });
            if (Object.keys(copy).length) store[k] = copy; else delete store[k];
        });
        persist(Object.keys(store).length ? store : null, 'memoryPalace');
        setNonce((n) => n + 1);
        if (addToast) addToast(t('memory_palace.stale_cleared') || 'Cleared the work whose spots had changed.', 'info');
    };

    // Build mode's only input was aiming a pointer at a floor. This is the
    // keyboard/switch equivalent: it adds a spot to the room you are standing in,
    // at the next free position in that room's grid.
    const roomOfCurrent = () => {
        const p = palaceRef.current;
        if (!p || !current || current.entry) return null;
        const l = (p.loci || []).find((x) => x.id === current.id);
        const room = l ? (p.rooms || [])[l.roomIdx] : null;
        return room ? { key: room.key, label: room.label } : null;
    };
    const addSpotHere = () => {
        const MP = window.AlloModules && window.AlloModules.MemoryPalace;
        const room = roomOfCurrent();
        if (!MP || !persist || !room) return;
        const used = mineLoci.filter((e) => e && String(e.room) === room.key).length;
        const spot = MP.extraSpotFor ? MP.extraSpotFor(used) : { lx: 0, lz: 0 };
        setSpotLabel('');
        setPendingSpot({ roomKey: room.key, roomLabel: room.label, lx: spot.lx, lz: spot.lz });
    };

    const saveNewSpot = () => {
        const MP = window.AlloModules && window.AlloModules.MemoryPalace;
        if (!MP || !persist || !pendingSpot) return;
        const label = String(spotLabel || '').trim();
        if (!label) return;
        const id = MP.nextExtraLocusId(mineLoci);
        const next = mineLoci.concat([{ id, room: pendingSpot.roomKey, label, lx: pendingSpot.lx, lz: pendingSpot.lz }]);
        persistPalace({ ...(mpRef.current || {}), extraLoci: next });
        setPendingSpot(null); setSpotLabel('');
        if (addToast) addToast((t('memory_palace.build_added') || 'Added "{label}" to your palace.').replace('{label}', label), 'success');
    };

    const addRoom = () => {
        const MP = window.AlloModules && window.AlloModules.MemoryPalace;
        if (!MP || !persist) return;
        const title = String(roomName || '').trim();
        if (!title) return;
        const id = MP.nextExtraRoomId(mineRooms);
        persistPalace({ ...(mpRef.current || {}), extraRooms: mineRooms.concat([{ id, title }]) });
        setRoomName(''); setAddingRoom(false);
        if (addToast) addToast((t('memory_palace.build_room_added') || 'Added the {title} to your palace.').replace('{title}', title), 'success');
    };

    // Removing a student locus also clears anything hung on it, so no art, image
    // or schedule is left pointing at a spot that no longer exists.
    const removeMineLocus = (id) => {
        if (!persist || !id) return;
        const store = { ...(mpRef.current || {}) };
        store.extraLoci = (store.extraLoci || []).filter((e) => e && e.id !== id);
        ['images', 'depths', 'objects', 'stamps', 'myMnemonics', 'mastery'].forEach((k) => {
            if (store[k] && store[k][id]) { const c = { ...store[k] }; delete c[id]; store[k] = c; }
        });
        persistPalace(store);
        if (addToast) addToast(t('memory_palace.build_removed') || 'Spot removed from your palace.', 'info');
    };

    // ── Save the student's own image for a locus ──
    // Persisted under memoryPalace.myMnemonics (its own sub-store, so it can never
    // clobber art or mastery) and pushed LIVE into the walking scene + the palace
    // model, so the strip, the live region and the accessible route list all carry
    // the new words without a remount — the walker keeps their position. Saving an
    // empty draft reverts to the generated line rather than blanking the locus.
    const saveOwnMnemonic = (id, text) => {
        if (!id || id === '__entry' || !persist) return;
        const MP = window.AlloModules && window.AlloModules.MemoryPalace;
        const own = String(text == null ? '' : text).trim();
        if (own && _vrCheckCrisisText(own)) {
            const crisisMsg = _alloW2T("renderers.ui.you_matter_and_help_is_available", "You matter, and help is available right now. Call or text 988 (Suicide & Crisis Lifeline), text HOME to 741741, or call 911 in an emergency. Please talk with a trusted adult.");
            if (addToast) addToast(crisisMsg, 'error');
            try { if (typeof window !== 'undefined' && window.SelHub && typeof window.SelHub.showCrisisModal === 'function') window.SelHub.showCrisisModal({ toolName: 'Memory Palace', contentSnippet: own.slice(0, 200) }); } catch (_) {}
            return;
        }
        const next = { ...((mpRef.current && mpRef.current.myMnemonics) || {}) };
        if (own) next[id] = own; else delete next[id];
        const store = { ...(mpRef.current || {}) };
        if (Object.keys(next).length) store.myMnemonics = next; else delete store.myMnemonics;
        try { if (MP && MP.applyOwnMnemonic && palaceRef.current) MP.applyOwnMnemonic(palaceRef.current, id, own); } catch (e) {}
        try { if (handleRef.current && handleRef.current.setLocusMnemonic) handleRef.current.setLocusMnemonic(id, own); } catch (e) {}
        persistPalace(Object.keys(store).length ? store : null);
        const locus = (palaceRef.current && (palaceRef.current.loci || []).find((l) => l.id === id)) || null;
        if (locus && currentRef.current && currentRef.current.id === id) {
            setCurrent((c) => (c && c.id === id ? { ...c, mnemonic: locus.mnemonic, source: locus.mnemonicSource, aiMnemonic: locus.aiMnemonic } : c));
        }
        setMnEditing(false); setMnDraft('');
        if (addToast) addToast(own ? (t('memory_palace.own_saved') || 'Saved — that image is yours now.') : (t('memory_palace.own_reverted') || 'Back to the generated image.'), 'success');
    };

    // Refine the CURRENT locus's sculpture. Manual tweaks mutate whole-object
    // transforms (scale/rotY/tint — no AI, instant); AI refine asks Gemini to edit
    // the recipe's parts. Both replace the sculpture live and persist.
    const _persistObject = (id, recipe) => {
        if (handleRef.current && handleRef.current.replaceLocusObject) handleRef.current.replaceLocusObject(id, recipe);
        persistPalace({ ...(mpRef.current || {}), objects: { ...((mpRef.current && mpRef.current.objects) || {}), [id]: recipe } });
    };
    const handleManualTweak = (kind) => {
        const cur = currentRef.current;
        if (!cur || cur.id === '__entry' || !persist) return;
        const rec = mpRef.current && mpRef.current.objects && mpRef.current.objects[cur.id];
        if (!rec) return;
        const TINTS = ['#f87171', '#fbbf24', '#34d399', '#60a5fa', '#a78bfa', '#f472b6', null];
        const next = { ...rec };
        if (kind === 'bigger') next.scale = Math.min(5, (rec.scale || 1) * 1.25);
        else if (kind === 'smaller') next.scale = Math.max(0.25, (rec.scale || 1) * 0.8);
        else if (kind === 'rotate') next.rotY = (((rec.rotY || 0) + 45) % 360);
        else if (kind === 'recolor') { const i = TINTS.indexOf(rec.tint || null); next.tint = TINTS[(i + 1) % TINTS.length]; }
        _persistObject(cur.id, next);
    };
    const handleAiRefine = () => {
        const MP = window.AlloModules && window.AlloModules.MemoryPalace;
        const P3D = window.AlloModules && window.AlloModules.Prim3D;
        const cur = currentRef.current;
        if (!MP || !P3D || !cur || cur.id === '__entry' || !persist || refineBusy || !_alloRuntimeAiAvailable()) return;
        const rec = mpRef.current && mpRef.current.objects && mpRef.current.objects[cur.id];
        const instr = refinePrompt.trim();
        if (!rec || !instr || rec.glbItem) return;   // library items have no editable parts
        if (_vrCheckStudentPromptSafety(instr, 'memory_palace_refine', addToast, onSafetyFlag)) return;
        const job = _beginArtJob('refine', cur);
        if (!job) return;
        const target = _artTarget(cur);
        setRefineBusy(true);
        Promise.resolve().then(() => window.callGemini(MP.buildRefinePrompt(rec, instr), true))
            .then((res) => {
                if (!_artTargetValid(target)) { _artDiscarded(); return; }
                const text = (typeof res === 'string') ? res : ((res && (res.text || res.output || res.response)) || '');
                const newRec = P3D.parseRecipe(text);
                if (newRec) {
                    // keep the student's manual scale/spin/tint on top of the AI's new parts
                    _persistObject(cur.id, { ...newRec, scale: rec.scale, rotY: rec.rotY, tint: rec.tint });
                    setRefinePrompt('');
                    if (addToast) addToast(t('memory_palace.refine_done') || '✨ Refined!', 'success');
                } else if (addToast) addToast(t('memory_palace.refine_failed') || 'Could not refine — try rephrasing.', 'error');
            })
            .catch(() => { if (aliveRef.current && addToast) addToast(t('memory_palace.refine_failed') || 'Could not refine — try rephrasing.', 'error'); })
            .finally(() => { _endArtJob(job); if (aliveRef.current) setRefineBusy(false); });
    };

    const handleFurnish = () => {
        const MP = window.AlloModules && window.AlloModules.MemoryPalace;
        if (!MP || !canImagen || !persist || furnishing || sculpting) return;
        const palace = MP.buildPalace(data || {});
        // Relief mode also targets loci that HAVE a flat image but no depth map yet
        // (upgrade-in-place: only the depth map is generated for those).
        const wantRelief = reliefOn && typeof MP.buildDepthPrompt === 'function';
        const targets = palace.loci.filter((l) => l.id !== '__entry' && (!images[l.id] || (wantRelief && !depths[l.id])));
        if (!targets.length) { if (addToast) addToast(t('memory_palace.furnish_done_already') || 'Every locus already has an image.', 'info'); return; }
        const job = _beginArtJob('image', null);
        if (!job) return;
        genCancelRef.current = false; setStopRequested(false);
        setFurnishing({ done: 0, total: targets.length });
        let done = 0, failures = 0;
        const step = (i) => {
            if (i >= targets.length || genCancelRef.current || !aliveRef.current || job.scope !== artScopeRef.current) {
                _endArtJob(job);
                if (aliveRef.current) setFurnishing(null);
                if (addToast && aliveRef.current) {
                    if (job.scope !== artScopeRef.current) _artDiscarded();
                    else if (genCancelRef.current) addToast((t('memory_palace.gen_stopped') || 'Stopped — {ok} made so far.').replace('{ok}', String(done)), 'info');
                    else if (failures) addToast((t('memory_palace.furnish_partial') || 'Furnished {ok} loci; {fail} could not be generated.').replace('{ok}', String(done)).replace('{fail}', String(failures)), 'info');
                    else addToast(t('memory_palace.furnish_done') || '🖼 Palace furnished! Walk the route to lock the images in.', 'success');
                }
                return;
            }
            const l = targets[i];
            if (mpRef.current?.images?.[l.id] && (!wantRelief || mpRef.current?.depths?.[l.id])) { step(i + 1); return; }
            const target = _artTarget(l);
            const subject = l.mnemonic || l.label;
            const haveImg = (mpRef.current && mpRef.current.images && mpRef.current.images[l.id]) || null;
            const finishWith = (base64, depthB64) => {
                if (!_artTargetValid(target)) { failures += 1; return; }
                // depth-upgrade-only target that got no depth = a failure; a fresh image
                // without depth still counts (flat frame, exactly as before relief mode).
                if (haveImg && !depthB64) { failures += 1; return; }
                done += 1;
                if (handleRef.current) {
                    if (depthB64 && handleRef.current.setLocusRelief) handleRef.current.setLocusRelief(l.id, base64, depthB64);
                    else if (!haveImg && handleRef.current.setLocusImage) handleRef.current.setLocusImage(l.id, base64);
                }
                const nx = { ...(mpRef.current || {}), images: { ...((mpRef.current && mpRef.current.images) || {}), [l.id]: base64 } };
                if (depthB64) nx.depths = { ...((mpRef.current && mpRef.current.depths) || {}), [l.id]: depthB64 };
                if (!haveImg && nx.covered?.[l.id]) { nx.covered = { ...nx.covered }; delete nx.covered[l.id]; }
                if (!haveImg && nx.stamps && nx.stamps[l.id]) { const s = { ...nx.stamps }; delete s[l.id]; nx.stamps = s; }   // AI image supersedes a stamp's SR name

                persistPalace(nx);
            };
            const colorP = haveImg ? Promise.resolve(haveImg)
                : Promise.resolve().then(() => callImagen('A vivid, memorable, slightly surreal illustration: ' + subject + '. Single clear subject, bright colors, centered composition, storybook style, no text, no words.', 400));
            colorP
                .then((base64) => {
                    if (!_artTargetValid(target) || !base64) { failures += 1; return; }
                    if (wantRelief) {
                        // returning the promise keeps generation sequential (depth lands before the next locus starts)
                        return Promise.resolve().then(() => callImagen(MP.buildDepthPrompt(subject), 400)).catch(() => null)
                            .then((d64) => { if (aliveRef.current) finishWith(base64, d64 || null); });
                    }
                    finishWith(base64, null);
                })
                .catch(() => { failures += 1; })
                .then(() => { if (aliveRef.current) { setFurnishing({ done: i + 1, total: targets.length }); step(i + 1); } });
        };
        step(0);
    };

    // One-click generation for exactly the approached locus. The snapshot makes
    // preview/Undo lossless across images, relief, sculptures, and named stamps.
    const _quickSnapshot = (id) => ({
        image: mpRef.current?.images?.[id],
        depth: mpRef.current?.depths?.[id],
        object: mpRef.current?.objects?.[id],
        stamp: mpRef.current?.stamps?.[id],
        covered: mpRef.current?.covered?.[id],
    });
    const _quickPreviewValid = (session) => {
        if (session?.applied && _artTargetValid(session.applied)) return true;
        quickCreateRef.current = null; setQuickCreate(null);
        _artDiscarded();
        return false;
    };
    const handleQuickCreate = (type, locus, originalPrevious) => {
        const MP = window.AlloModules && window.AlloModules.MemoryPalace;
        const P3D = window.AlloModules && window.AlloModules.Prim3D;
        if (!locus || locus.id === '__entry' || !persist || quickCreateRef.current?.status === 'generating') return;
        if (locus.applied && !_quickPreviewValid(locus)) return;
        if (type === 'image' && !canImagen) return;
        if (type === 'sculpture' && (!P3D || !_alloRuntimeAiAvailable())) return;
        const job = _beginArtJob(type, locus);
        if (!job) return;
        const target = _artTarget(locus);
        const previous = originalPrevious || _quickSnapshot(locus.id);
        const subject = locus.mnemonic || locus.label;
        const session = { ...locus, type, status: 'generating', error: null, previous, variants: Array.isArray(locus.variants) ? locus.variants : [] };
        const priorPreview = locus.applied && locus.variants?.length ? { ...locus, status: 'ready' } : null;
        quickCreateRef.current = session;
        setQuickCreate(session);
        if (handleRef.current?.setLocusBusy) handleRef.current.setLocusBusy(locus.id, true);
        const fail = () => {
            _endArtJob(job);
            if (!aliveRef.current) return;
            const recovered = priorPreview && _artTargetValid(priorPreview.applied)
                ? { ...priorPreview, error: t('memory_palace.quick_retry_failed') || 'Could not make a new version. Your saved cue, versions, and Undo are still available.' }
                : null;
            quickCreateRef.current = recovered;
            if (handleRef.current?.setLocusBusy) handleRef.current.setLocusBusy(locus.id, false);
            setQuickCreate(recovered);
            if (addToast) addToast(t('memory_palace.quick_failed') || 'Could not create that cue. Please try again.', 'error');
        };
        const finish = (value, depthValue) => {
            if (!_artTargetValid(target)) {
                if (aliveRef.current) { handleRef.current?.setLocusBusy?.(locus.id, false); setQuickCreate(null); _artDiscarded(); }
                quickCreateRef.current = null; _endArtJob(job); return;
            }
            if (!value) { fail(); return; }
            const live = handleRef.current;
            if (type === 'image') {
                _saveGeneratedImage(locus.id, value, depthValue);
            } else {
                if ((session.variants.length || mpRef.current?.objects?.[locus.id]) && live?.replaceLocusObject) live.replaceLocusObject(locus.id, value);
                else if (live?.setLocusObject) live.setLocusObject(locus.id, value);
                persistPalace({ ...(mpRef.current || {}), objects: { ...(mpRef.current?.objects || {}), [locus.id]: value } });
            }
            _endArtJob(job);
            if (live?.setLocusBusy) live.setLocusBusy(locus.id, false);
            const nextVariants = [...session.variants, { type, value, depth: depthValue || null }].slice(-3);
            const readyPreview = { ...session, status: 'ready', applied: _artTarget(locus), variants: nextVariants, selected: nextVariants.length - 1 };
            quickCreateRef.current = readyPreview;
            setQuickCreate(readyPreview);
            if (addToast) addToast((t('memory_palace.quick_saved_at') || 'Cue saved at {label}. Review it or undo the change.').replace('{label}', locus.label), 'success');
        };
        if (type === 'sculpture') {
            Promise.resolve().then(() => window.callGemini(P3D.buildRecipePrompt(subject), true))
                .then((res) => {
                    const raw = typeof res === 'string' ? res : ((res && (res.text || res.output || res.response)) || '');
                    finish(P3D.parseRecipe(raw));
                })
                .catch(fail);
            return;
        }
        const imagePrompt = 'A vivid, memorable, slightly surreal illustration: ' + subject + '. Single clear subject, bright colors, centered composition, storybook style, no text, no words.';
        Promise.resolve().then(() => callImagen(imagePrompt, 400))
            .then((base64) => {
                if (base64 && reliefOn && MP?.buildDepthPrompt && _artTargetValid(target)) {
                    return Promise.resolve().then(() => callImagen(MP.buildDepthPrompt(subject), 400)).catch(() => null)
                        .then((depth64) => finish(base64, depth64 || null));
                }
                finish(base64, null);
            })
            .catch(fail);
    };
    const handleQuickUndo = () => {
        const session = quickCreateRef.current;
        if (!session || session.status !== 'ready' || !persist || artJobRef.current || recall || !_quickPreviewValid(session)) return;
        const prev = session.previous || {};
        const nx = { ...(mpRef.current || {}) };
        [['images', prev.image], ['depths', prev.depth], ['objects', prev.object], ['stamps', prev.stamp], ['covered', prev.covered]].forEach(([key, value]) => {
            const bucket = { ...(nx[key] || {}) };
            if (value === undefined) delete bucket[session.id];
            else bucket[session.id] = value;
            nx[key] = bucket;
        });
        const live = handleRef.current;
        if (live?.clearLocus) live.clearLocus(session.id);
        if (prev.image && prev.depth && live?.setLocusRelief) live.setLocusRelief(session.id, prev.image, prev.depth);
        else if (prev.image && live?.setLocusImage) live.setLocusImage(session.id, prev.image);
        if (prev.object && live?.setLocusObject) live.setLocusObject(session.id, prev.object);
        persistPalace(nx);
        quickCreateRef.current = null; setQuickCreate(null);
        if (!prev.image && !prev.object) setNearbyEmpty({ id: session.id, label: session.label, mnemonic: session.mnemonic, idx: session.idx, total: session.total });
        if (addToast) addToast(t('memory_palace.quick_undone') || 'Undo complete. The previous locus cue is restored.', 'info');
    };
    const handleQuickVariant = (index) => {
        const session = quickCreateRef.current;
        const variant = session?.variants?.[index];
        if (!session || session.status !== 'ready' || !variant || !persist || artJobRef.current || recall || !_quickPreviewValid(session)) return;
        const live = handleRef.current;
        if (variant.type === 'image') {
            _saveGeneratedImage(session.id, variant.value, variant.depth);
        } else {
            if (live?.replaceLocusObject) live.replaceLocusObject(session.id, variant.value);
            persistPalace({ ...(mpRef.current || {}), objects: { ...(mpRef.current?.objects || {}), [session.id]: variant.value } });
        }
        const updated = { ...session, error: null, applied: _artTarget(session), selected: index };
        quickCreateRef.current = updated; setQuickCreate(updated);
    };
    const proximityLocus = quickCreate || nearbyEmpty;
    const progressPalace = palaceRef.current;
    const progressStops = progressPalace
        ? (progressPalace.route || []).slice(1).map((id) => (progressPalace.loci || []).find((l) => l.id === id)).filter(Boolean)
        : [];
    const tourConfig = _mpTourPaces[tourPace] || _mpTourPaces.standard;
    const tourStopIndex = current && !current.entry ? progressStops.findIndex((locus) => locus.id === current.id) : -1;
    const tourLocus = tourStopIndex >= 0 ? progressStops[tourStopIndex] : null;
    const tourRoom = tourLocus ? progressPalace?.rooms?.[tourLocus.roomIdx] : null;
    const tourRoomGroups = progressStops.reduce((groups, locus) => {
        let group = groups.find((entry) => entry.roomIdx === locus.roomIdx);
        if (!group) {
            const room = progressPalace?.rooms?.[locus.roomIdx];
            group = { roomIdx: locus.roomIdx, label: room?.label || (t('memory_palace.room') || 'Room'), color: room?.color || '#22d3ee', stops: [] };
            groups.push(group);
        }
        group.stops.push(locus.id);
        return groups;
    }, []);
    const tourRoomPosition = tourLocus ? tourRoomGroups.findIndex((group) => group.roomIdx === tourLocus.roomIdx) : -1;

    const clearTourTimer = () => {
        if (!tourTimerRef.current) return;
        try { clearTimeout(tourTimerRef.current); } catch (e) {}
        tourTimerRef.current = null;
    };
    const clearTourChapter = () => {
        if (tourChapterTimerRef.current) { try { clearTimeout(tourChapterTimerRef.current); } catch (e) {} tourChapterTimerRef.current = null; }
        setTourChapter(null);
    };
    const stopTourSpeech = () => {
        const spoken = tourSpeechTextRef.current;
        if (!spoken) return;
        const player = window.AlloSpeechPlayer;
        if (player?.getCurrentText?.() === spoken) { try { player.stop(); } catch (e) {} }
        tourSpeechTextRef.current = '';
    };
    const pauseCinematicTour = (reason = 'manual') => {
        clearTourTimer();
        clearTourChapter();
        stopTourSpeech();
        tourPlayingRef.current = false;
        setTourPlaying(false);
        setTourAnnouncement(reason === 'interaction'
            ? (t('memory_palace.tour_paused_interaction') || 'Tour paused because you interacted with the palace.')
            : (t('memory_palace.tour_paused') || 'Cinematic tour paused.'));
    };
    const startCinematicTour = () => {
        if (!progressStops.length || !handleRef.current) return;
        clearTourTimer();
        stopTourSpeech();
        tourOpenRef.current = true;
        tourPlayingRef.current = true;
        setTourOpen(true);
        setTourPlaying(true);
        setTourCompleted(false);
        setTourChapter(null);
        tourLastRoomRef.current = null;
        setNearbyEmpty(null); setQuickCreate(null); setCustomizeOpen(false);
        if (tourStopIndex < 0 || tourStopIndex === progressStops.length - 1) handleRef.current.goTo(1);
        setTourAnnouncement(tourStopIndex > 0 && tourStopIndex < progressStops.length - 1
            ? (t('memory_palace.tour_resumed') || 'Cinematic tour resumed.')
            : (t('memory_palace.tour_started') || 'Cinematic tour started.'));
    };
    const closeCinematicTour = () => {
        pauseCinematicTour('manual');
        tourOpenRef.current = false;
        setTourOpen(false);
        setTourCompleted(false);
        tourLastRoomRef.current = null;
    };
    const seekCinematicTour = (direction) => {
        if (!progressStops.length || !handleRef.current) return;
        pauseCinematicTour('manual');
        setTourCompleted(false);
        const base = tourStopIndex >= 0 ? tourStopIndex : (direction > 0 ? -1 : 0);
        const target = Math.max(0, Math.min(progressStops.length - 1, base + direction));
        handleRef.current.goTo(target + 1);
    };
    const handleTourInteraction = (event) => {
        if (!tourPlayingRef.current) return;
        const target = event && event.target;
        if (target?.closest?.('[data-palace-tour-control="true"]')) return;
        pauseCinematicTour('interaction');
    };

    React.useEffect(() => {
        try { handleRef.current?.setTourPace?.(tourConfig.camera); } catch (e) {}
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [tourPace, ready, failed, dataKey]);

    React.useEffect(() => {
        if (!tourPlaying || !progressStops.length || !handleRef.current) return undefined;
        clearTourTimer();
        stopTourSpeech();
        const stopIndex = current && !current.entry ? progressStops.findIndex((locus) => locus.id === current.id) : -1;
        if (stopIndex < 0) {
            handleRef.current.goTo(1);
            return undefined;
        }
        const locus = progressStops[stopIndex];
        const room = progressPalace?.rooms?.[locus.roomIdx];
        const roomPosition = tourRoomGroups.findIndex((group) => group.roomIdx === locus.roomIdx);
        const roomGroup = roomPosition >= 0 ? tourRoomGroups[roomPosition] : null;
        if (tourLastRoomRef.current !== locus.roomIdx) {
            if (tourChapterTimerRef.current) { try { clearTimeout(tourChapterTimerRef.current); } catch (e) {} }
            tourLastRoomRef.current = locus.roomIdx;
            setTourChapter({
                roomIdx: locus.roomIdx,
                label: roomGroup?.label || room?.label || (t('memory_palace.room') || 'Room'),
                color: roomGroup?.color || room?.color || '#22d3ee',
                position: roomPosition + 1,
                total: tourRoomGroups.length,
                stopCount: roomGroup?.stops?.length || 1,
            });
            const chapterDuration = Math.min(2400, Math.max(1500, Math.round(tourConfig.dwell * 0.38)));
            tourChapterTimerRef.current = setTimeout(() => { tourChapterTimerRef.current = null; setTourChapter(null); }, chapterDuration);
        }
        try { handleRef.current.setTourPace?.(tourConfig.camera); } catch (e) {}
        setTourAnnouncement((t('memory_palace.tour_now_showing') || 'Tour stop {current} of {total}: {label}.')
            .replace('{current}', String(stopIndex + 1)).replace('{total}', String(progressStops.length)).replace('{label}', locus.label));
        if (tourNarration) {
            const spokenText = [
                room?.label ? (t('memory_palace.room') || 'Room') + ': ' + room.label + '.' : '',
                (t('memory_palace.tour_stop_spoken') || 'Stop {current} of {total}: {label}.')
                    .replace('{current}', String(stopIndex + 1)).replace('{total}', String(progressStops.length)).replace('{label}', locus.label),
                locus.mnemonic ? (t('memory_palace.picture_this') || 'Picture this:') + ' ' + locus.mnemonic : '',
            ].filter(Boolean).join(' ');
            const appRate = typeof window.__alloPlaybackRate === 'number' ? window.__alloPlaybackRate : 0.95;
            const speechRate = Math.max(0.5, Math.min(2, appRate * tourConfig.speech));
            const player = window.AlloSpeechPlayer;
            if (player?.speak) {
                tourSpeechTextRef.current = spokenText;
                try {
                    const pending = player.speak(spokenText, { rate: speechRate });
                    if (pending?.catch) pending.catch(() => {});
                } catch (e) { tourSpeechTextRef.current = ''; }
            }
        }
        tourTimerRef.current = setTimeout(() => {
            tourTimerRef.current = null;
            if (stopIndex >= progressStops.length - 1) {
                tourPlayingRef.current = false;
                setTourPlaying(false);
                setTourCompleted(true);
                setTourAnnouncement(t('memory_palace.tour_complete') || 'Cinematic tour complete. You reached the final locus.');
                return;
            }
            handleRef.current?.goTo(stopIndex + 2);
        }, tourConfig.dwell);
        return () => { clearTourTimer(); stopTourSpeech(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [tourPlaying, tourPace, tourNarration, current?.id, progressStops.length]);

    React.useEffect(() => {
        if (recall && tourPlayingRef.current) pauseCinematicTour('interaction');
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [recall]);

    const _visualStatus = (id) => {
        if (quickCreate?.id === id && quickCreate.status === 'generating') return 'generating';
        const hasImage = !!images[id];
        const hasObject = !!objects3d[id];
        return hasImage && hasObject ? 'mixed' : hasImage ? 'image' : hasObject ? 'sculpture' : 'empty';
    };
    const customizedCount = progressStops.filter((l) => _visualStatus(l.id) !== 'empty' && _visualStatus(l.id) !== 'generating').length;
    const progressPercent = progressStops.length ? Math.round((customizedCount / progressStops.length) * 100) : 0;
    const progressColors = {
        empty: 'bg-slate-300 border-slate-500',
        generating: 'bg-indigo-500 border-indigo-700 motion-safe:animate-pulse',
        image: 'bg-sky-500 border-sky-700',
        sculpture: 'bg-violet-500 border-violet-700',
        mixed: 'bg-emerald-500 border-emerald-700',
    };
    const masteryRecords = data?.memoryPalace?.mastery || {};
    const hasMasteryRings = progressStops.some((locus) => typeof masteryRecords[locus.id]?.strength === 'number');
    const _masteryLabel = (id) => {
        const strength = masteryRecords[id]?.strength;
        if (typeof strength !== 'number') return null;
        return strength >= 0.8
            ? (t('memory_palace.mastery_strong') || 'strong')
            : strength >= 0.5
                ? (t('memory_palace.mastery_developing') || 'developing')
                : (t('memory_palace.mastery_practice') || 'needs practice');
    };

    // Route arrangement never mutates the source branches. It stores a stable list
    // of locus ids in memoryPalace.routeOrder, previews it through the same engine,
    // and lets users restore the prior order without touching art or mastery data.
    const _sameRoute = (a, b) => Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((id, index) => id === b[index]);
    const routeDefaultOrder = progressPalace
        ? (progressPalace.loci || []).filter((locus) => locus.id !== '__entry').slice().sort((a, b) => (a.branchIdx - b.branchIdx) || (a.itemIdx - b.itemIdx)).map((locus) => locus.id)
        : [];
    const routeSavedOrder = (() => {
        const MP = window.AlloModules && window.AlloModules.MemoryPalace;
        if (!routeDefaultOrder.length) return [];
        if (MP?.normalizeRouteOrder) return MP.normalizeRouteOrder(['__entry', ...routeDefaultOrder], data?.memoryPalace?.routeOrder || []).slice(1);
        return progressStops.map((locus) => locus.id);
    })();
    const routeHasMastery = Object.keys(masteryRecords).length > 0;
    const routeHasChanges = routeDraft.length > 0 && !_sameRoute(routeDraft, routeSavedOrder);
    const routeIsPreviewing = Array.isArray(routePreview) && _sameRoute(routePreview, routeDraft);
    const routeLocus = (id) => (progressPalace?.loci || []).find((locus) => locus.id === id);

    const beginRouteEdit = () => {
        const order = routeSavedOrder.length ? routeSavedOrder : progressStops.map((locus) => locus.id);
        setRouteDraft(order);
        setRoutePreview(null);
        setRouteMasteryAck(false);
        setRouteEditing(true);
        setNearbyEmpty(null); setQuickCreate(null); setDirectMode(false); setDecorMode(false); setCustomizeOpen(false);
        setRouteAnnouncement(t('memory_palace.route_edit_started') || 'Route arrangement opened.');
    };
    const moveRouteItem = (fromIndex, toIndex) => {
        if (fromIndex === toIndex || fromIndex < 0 || toIndex < 0 || fromIndex >= routeDraft.length || toIndex >= routeDraft.length) return;
        const movedId = routeDraft[fromIndex];
        const next = routeDraft.slice();
        next.splice(fromIndex, 1); next.splice(toIndex, 0, movedId);
        setRouteDraft(next);
        setRoutePreview(null);
        const locus = routeLocus(movedId);
        setRouteAnnouncement((t('memory_palace.route_moved') || '{label} moved to position {position}.')
            .replace('{label}', locus?.label || movedId).replace('{position}', String(toIndex + 1)));
    };
    const handleRouteDrop = (targetIndex) => {
        const sourceId = routeDragRef.current;
        routeDragRef.current = null;
        const sourceIndex = routeDraft.indexOf(sourceId);
        if (sourceIndex >= 0) moveRouteItem(sourceIndex, targetIndex);
    };
    const previewRouteDraft = () => {
        if (!routeHasChanges) return;
        setRoutePreview(routeDraft.slice());
        setRouteAnnouncement(t('memory_palace.route_previewing') || 'Previewing the draft route in the palace. Walk it before saving.');
    };
    const cancelRouteEdit = () => {
        setRoutePreview(null); setRouteEditing(false); setRouteMasteryAck(false); setRouteAnnouncement('');
    };
    const resetRouteDraft = () => {
        setRouteDraft(routeDefaultOrder.slice()); setRoutePreview(null); setRouteMasteryAck(false);
        setRouteAnnouncement(t('memory_palace.route_reset_draft') || 'Draft restored to the original source order. Preview it before saving.');
    };
    const saveRouteDraft = () => {
        if (!persist || !routeHasChanges || !routeIsPreviewing || (routeHasMastery && !routeMasteryAck)) return;
        const previous = mpRef.current?.routeOrder;
        setRouteUndo({ hadOrder: Array.isArray(previous), order: Array.isArray(previous) ? previous.slice() : [] });
        const nextStore = { ...(mpRef.current || {}) };
        if (_sameRoute(routeDraft, routeDefaultOrder)) delete nextStore.routeOrder;
        else nextStore.routeOrder = routeDraft.slice();
        persistPalace(Object.keys(nextStore).length ? nextStore : null);
        setRoutePreview(null); setRouteEditing(false); setRouteMasteryAck(false); setNonce((n) => n + 1);
        if (addToast) addToast(t('memory_palace.route_saved') || 'Walking route saved. Frame numbers now match the new order.', 'success');
    };
    const undoRouteChange = () => {
        if (!persist || !routeUndo) return;
        const nextStore = { ...(mpRef.current || {}) };
        if (routeUndo.hadOrder) nextStore.routeOrder = routeUndo.order.slice();
        else delete nextStore.routeOrder;
        persistPalace(Object.keys(nextStore).length ? nextStore : null);
        setRouteUndo(null); setRoutePreview(null); setRouteEditing(false); setNonce((n) => n + 1);
        if (addToast) addToast(t('memory_palace.route_undone') || 'Previous walking route restored.', 'info');
    };

    return (
        <div ref={presentationRef} data-help-key="memory_palace_panel" onPointerDownCapture={handleTourInteraction} onKeyDownCapture={handleTourInteraction} className={presenting ? 'fixed inset-0 z-[9999] flex h-[100dvh] max-w-none flex-col overflow-hidden bg-slate-950 p-2 sm:p-4 focus:outline-none focus:ring-2 focus:ring-cyan-300 focus:ring-offset-2 focus:ring-offset-slate-950' : 'max-w-6xl mx-auto'} role={presenting ? 'dialog' : undefined} aria-modal={presenting ? 'true' : undefined} tabIndex={presenting ? -1 : undefined} aria-label={presenting ? (t('memory_palace.presentation_aria') || 'Memory Palace presentation') : undefined}>
            <div className={(presenting ? 'hidden ' : 'flex ') + 'items-center justify-between gap-3 mb-3 flex-wrap rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-50 to-indigo-50/40 p-3 sm:p-4'}>
                <div className="w-full text-xs leading-relaxed text-slate-600">
                    <div className="mb-1 flex items-center gap-2 text-sm font-extrabold text-slate-900"><span className="h-2 w-2 rounded-full bg-indigo-500" aria-hidden="true" />{recall ? (t('memory_palace.practice_heading') || 'Recall practice') : (t('memory_palace.study_heading') || 'Explore, picture, remember')}</div>
                    {recall
                        ? (recall.mode === 'self'
                            ? (t('memory_palace.self_check_steps') || 'Picture the cue and recall the fact privately. Reveal the answer, then rate whether you remembered it.')
                            : (t('memory_palace.recall_help_steps') || 'Use the image to recall the fact at each stop. After two misses, your memory cue appears. You can reveal an answer whenever you need help.'))
                        : (t('memory_palace.hint') || 'A memory palace works through repetition: walk the route, picture each mnemonic vividly, then walk it again from memory.')}
                    {recall && recall.direction && recall.direction !== 'forward' && (
                        <span className="ms-2 inline-block rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-bold text-emerald-800">
                            {recall.direction === 'backward'
                                ? ('↩ ' + (t('memory_palace.order_backward') || 'Backwards'))
                                : ('🔀 ' + (t('memory_palace.order_shuffle') || 'Shuffled'))}
                        </span>
                    )}
                </div>
                <div className={(recall ? 'flex flex-wrap ' : 'grid sm:grid-cols-2 ') + 'w-full min-w-0 gap-3 [&_button]:min-h-[44px] [&_button]:rounded-xl [&_button]:justify-center [&_button]:focus-visible:outline [&_button]:focus-visible:outline-2 [&_button]:focus-visible:outline-offset-2 [&_button]:focus-visible:outline-indigo-600'} data-palace-toolbar="true" ref={recallToolbarRef} onClickCapture={(event) => { recallKeyboardRef.current = event.detail === 0; recallEntryFocusRef.current = event.detail === 0 && !!event.target.closest('[data-recall-mode]'); }}>
                    {recall ? (
                        <>
                            <span className="text-xs font-bold text-indigo-700 bg-indigo-50 border border-indigo-200 px-3 py-1.5 rounded-full tabular-nums">
                                ⏱ {fmtTime(elapsed)} · {(t('memory_palace.review_progress') || '{done}/{total} reviewed')
                                    .replace('{done}', String(answered)).replace('{total}', String(recallOrderRef.current.length || (palaceRef.current?.route?.length || 1) - 1))}
                            </span>
                            {finished && (
                                <button type="button"
                                    onClick={() => retryRecall()}
                                    className="flex items-center gap-1 bg-white text-slate-600 border border-slate-300 px-3 py-1.5 rounded-full text-xs font-bold hover:bg-slate-50 transition-colors"
                                >
                                    ↺ {t('memory_palace.recall_retry') || 'Walk it again'}
                                </button>
                            )}
                            <button type="button"
                                onClick={(event) => { recallReturnModeRef.current = event.detail === 0 ? (recall.choiceFallback ? 'bank' : recall.mode) : null; exitRecall(); }}
                                className="flex items-center gap-1 bg-white text-slate-600 border border-slate-300 px-3 py-1.5 rounded-full text-xs font-bold hover:bg-slate-50 transition-colors"
                            >
                                {t('memory_palace.recall_exit') || 'Exit recall'}
                            </button>
                            {!finished && <div className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2" data-palace-recall-pace="true" data-help-key="memory_palace_recall_pace">
                                <label className="flex min-h-[44px] cursor-pointer items-center gap-3 text-xs font-bold text-slate-800">
                                    <input type="checkbox" checked={recallAutoAdvance} onChange={(event) => _setRecallPace(event.target.checked)} className="h-4 w-4 shrink-0 accent-indigo-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-indigo-600" />
                                    {t('memory_palace.auto_advance') || 'Move on automatically'}
                                </label>
                                <p className="pb-1 text-xs leading-relaxed text-slate-600">{recallAutoAdvance
                                    ? (t('memory_palace.auto_advance_help') || 'After correct answers and self-ratings. Revealed answers wait for you.')
                                    : (t('memory_palace.manual_advance_help') || 'Use Continue review after each response, including the last stop.')}</p>
                            </div>}

                        </>
                    ) : (
                        <>
                            {hasContent && !failed && (<section className="min-w-0 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm" role="group" aria-label={t('memory_palace.controls_explore') || 'Explore'}>
                                <div className="mb-2 text-xs font-extrabold uppercase tracking-wider text-slate-600">{t('memory_palace.controls_explore') || 'Explore'}</div>
                                <div className="flex flex-wrap gap-2">                            {hasContent && !failed && !noWalk && (
                                <button
                                    type="button"
                                    data-palace-tour-control="true"
                                    data-help-key="memory_palace_cinematic_tour"
                                    onClick={() => {
                                        if (tourOpen) closeCinematicTour();
                                        else { tourOpenRef.current = true; setTourOpen(true); setNearbyEmpty(null); setQuickCreate(null); }
                                    }}
                                    aria-expanded={tourOpen ? 'true' : 'false'}
                                    disabled={routeEditing}
                                    className={'flex items-center gap-1 border px-3 py-1.5 rounded-full text-xs font-bold shadow-sm transition-colors disabled:cursor-not-allowed disabled:opacity-40 ' + (tourOpen ? 'border-cyan-400 bg-cyan-700 text-white' : 'border-cyan-300 bg-white text-cyan-800 hover:bg-cyan-50')}
                                    title={t('memory_palace.tour_tooltip') || 'Automatically travel through every locus with adjustable pacing and optional narration'}
                                >
                                    🎬 {t('memory_palace.tour') || 'Cinematic tour'}
                                </button>
                            )}
                            {hasContent && !failed && (
                                <button type="button"
                                    data-help-key="memory_palace_study_sheet"
                                    onClick={handlePrintStudySheet}
                                    className="flex items-center gap-1 bg-white text-slate-700 border border-slate-300 px-3 py-1.5 rounded-full text-xs font-bold hover:bg-slate-50 transition-colors"
                                    title={t('memory_palace.sheet_tooltip') || 'Open a printable study sheet: the route, loci and mnemonics in walking order'}
                                >
                                    📄 {t('memory_palace.sheet') || 'Study sheet'}
                                </button>
                            )}
                            {hasContent && !failed && (
                                <button type="button"
                                    data-help-key="memory_palace_present"
                                    onClick={handlePresentation}
                                    disabled={routeEditing}
                                    className="flex items-center gap-1 bg-slate-900 text-white border border-slate-700 px-3 py-1.5 rounded-full text-xs font-bold hover:bg-slate-800 transition-colors disabled:cursor-not-allowed disabled:opacity-40"
                                    title={t('memory_palace.presentation_tooltip') || 'Open a distraction-free palace view for projection or independent study'}
                                >
                                    ⛶ {t('memory_palace.presentation') || 'Present palace'}
                                </button>
                            )}
                            {hasContent && !failed && !noWalk && persist && (
                                <button type="button"
                                    data-help-key="memory_palace_customize_toggle"
                                    onClick={() => setCustomizeOpen((o) => !o)}
                                    aria-expanded={customizeOpen ? 'true' : 'false'}
                                    className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold transition-colors border ${customizeOpen ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-indigo-700 border-indigo-300 hover:bg-indigo-50'}`}
                                    title={t('memory_palace.customize_tooltip') || 'Decorate the palace: AI images, sculptures, built-in decorations and relief'}
                                >
                                    🎨 {t('memory_palace.customize_art') || 'Art & customize'} <span aria-hidden="true">{customizeOpen ? '▲' : '▼'}</span>
                                </button>
                            )}
</div>
                            </section>)}
                            {hasContent && !failed && !noWalk && (<section className="min-w-0 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm" role="group" aria-label={t('memory_palace.controls_practice') || 'Practice'}>
                                <div className="mb-2 text-xs font-extrabold uppercase tracking-wider text-slate-600">{t('memory_palace.controls_practice') || 'Practice'}</div>
                                {!recallEligible && <p className="mb-2 text-xs leading-relaxed text-slate-600">{t('memory_palace.practice_minimum') || 'Add a second memory stop to unlock recall practice.'}</p>}
                                <div className="flex flex-wrap gap-2">                            {hasContent && !failed && !noWalk && recallEligible && (
                                <button type="button"
                                    data-recall-mode="bank"
                                    data-help-key="memory_palace_recall_walk"
                                    onClick={() => startRecall('bank', false)}
                                    disabled={artBusy || routeEditing || (isTeacherMode && liveRecallReadiness?.ok === false)}
                                    className="flex items-center gap-1 bg-indigo-700 text-white px-3 py-1.5 rounded-full text-xs font-bold shadow-sm hover:bg-indigo-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                                    title={t('memory_palace.recall_tooltip') || 'Practice: the labels are covered — walk the palace and recall what lives at each locus'}
                                >
                                    🧠 {t('memory_palace.recall_play') || 'Recall walk'}
                                </button>
                            )}
                            {hasContent && !failed && !noWalk && recallEligible && (
                                <button type="button"
                                    data-recall-mode="self"
                                    data-help-key="memory_palace_self_check"
                                    onClick={() => startRecall('self', false)}
                                    disabled={artBusy || routeEditing || (isTeacherMode && liveRecallReadiness?.ok === false)}
                                    className="flex items-center gap-1 bg-white text-indigo-700 border border-indigo-300 px-3 py-1.5 rounded-full text-xs font-bold hover:bg-indigo-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                    title={t('memory_palace.self_check_tooltip') || 'Move through the route, reveal each answer, then mark whether you remembered it'}
                                >
                                    ✨ {t('memory_palace.self_check') || 'Guided self-check'}
                                </button>
                            )}
                            {hasContent && !failed && recallEligible && isTeacherMode && (
                                <button type="button"
                                    data-recall-mode="type"
                                    data-help-key="memory_palace_expert_recall"
                                    onClick={() => startRecall('type', false)}
                                    disabled={artBusy || routeEditing || (isTeacherMode && liveRecallReadiness?.ok === false)}
                                    className="flex items-center gap-1 bg-white text-amber-700 border border-amber-300 px-3 py-1.5 rounded-full text-xs font-bold hover:bg-amber-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                    title={t('memory_palace.recall_expert_tooltip') || 'Expert mode: type each answer instead of picking from the bank (stronger retrieval practice; forgiving spelling)'}
                                >
                                    ⌨ {t('memory_palace.recall_expert') || 'Expert recall'}
                                </button>
                            )}
                            {isTeacherMode && liveRecallReadiness?.ok === false && (
                                <span role="status" className="max-w-xs rounded-lg border border-amber-300 bg-amber-50 px-2 py-1 text-xs font-bold text-amber-900">{_alloW2T("renderers.ui.recall_walk", "Recall walk:")} {liveRecallReadiness.message}
                                </span>
                            )}
</div>
                            </section>)}
                            {/* The "make it look good" family, collapsed behind Customize (kept open while a
                                generation runs so its progress + Stop stay visible). */}
                            {(customizeOpen || furnishing || sculpting) && (
                                <div className="col-span-full rounded-2xl border border-indigo-200 bg-indigo-50/60 p-3" role="group" aria-label={t('memory_palace.controls_create') || 'Create & personalize'}>
                                <div className="mb-2 text-xs font-extrabold uppercase tracking-wider text-indigo-800">{t('memory_palace.controls_create') || 'Create & personalize'}</div>
                                <div className="flex flex-wrap gap-2">
                            {hasContent && !failed && !noWalk && persist && _alloRuntimeAiAvailable() && (
                                <button type="button"
                                    data-help-key="memory_palace_direct_ai"
                                    onClick={() => { setDirectMode((d) => !d); setDirectEval(null); }}
                                    aria-pressed={directMode}
                                    className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold transition-colors border ${directMode ? 'bg-fuchsia-600 text-white border-fuchsia-600' : 'bg-white text-fuchsia-700 border-fuchsia-300 hover:bg-fuchsia-50'}`}
                                    title={t('memory_palace.direct_tooltip') || 'Direct the AI yourself: write the prompt for each locus and the AI checks it before creating'}
                                >
                                    ✍️ {t('memory_palace.direct_toggle') || 'Direct the AI'}
                                </button>
                            )}
                            {hasContent && !failed && !noWalk && persist && (
                                <button type="button"
                                    data-help-key="memory_palace_decorate"
                                    onClick={() => setDecorMode((d) => !d)}
                                    aria-pressed={decorMode ? 'true' : 'false'}
                                    className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold transition-colors border ${decorMode ? 'bg-emerald-700 text-white border-emerald-600' : 'bg-white text-emerald-700 border-emerald-300 hover:bg-emerald-50'}`}
                                    title={t('memory_palace.decorate_tooltip') || 'Decorate loci yourself with built-in 3D objects and stamps — instant, no AI credits needed'}
                                >
                                    🎁 {t('memory_palace.decorate_toggle') || 'Decorate'}
                                </button>
                            )}
                            {hasContent && !failed && !noWalk && persist && (
                                <button type="button"
                                    data-help-key="memory_palace_build"
                                    onClick={() => { setBuildMode((b) => !b); setPendingSpot(null); setDecorMode(false); setDirectMode(false); }}
                                    aria-pressed={buildMode ? 'true' : 'false'}
                                    className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold transition-colors border ${buildMode ? 'bg-sky-700 text-white border-sky-600' : 'bg-white text-sky-700 border-sky-300 hover:bg-sky-50'}`}
                                    title={t('memory_palace.build_tooltip') || 'Extend the palace yourself: point at a spot on any room floor and click to add a new locus there'}
                                >
                                    🧱 {t('memory_palace.build_toggle') || 'Build'}
                                </button>
                            )}
                            {hasContent && !failed && !noWalk && canImagen && persist && (
                                <button type="button"
                                    data-help-key="memory_palace_relief"
                                    onClick={() => setReliefOn((r) => !r)}
                                    disabled={artBusy}
                                    aria-pressed={reliefOn ? 'true' : 'false'}
                                    className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold transition-colors border ${reliefOn ? 'bg-stone-700 text-white border-stone-700' : 'bg-white text-stone-700 border-stone-300 hover:bg-stone-50'}`}
                                    title={t('memory_palace.relief_tooltip') || 'Relief mode: also generate a depth map per locus so furnished images become 3D bas-reliefs (two images per locus — uses more image credits and save space)'}
                                >
                                    🗿 {t('memory_palace.relief_toggle') || 'Relief'}
                                </button>
                            )}
                            {hasContent && !failed && !noWalk && canImagen && persist && (
                                <button type="button"
                                    data-help-key="memory_palace_furnish_ai"
                                    onClick={handleFurnish}
                                    disabled={artBusy}
                                    className="flex items-center gap-1 bg-gradient-to-r from-violet-600 to-indigo-600 text-white px-3 py-1.5 rounded-full text-xs font-bold shadow-sm hover:shadow-md transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                                    title={t('memory_palace.furnish_tooltip') || 'Generate one AI illustration per locus from its mnemonic (uses image credits; saved with the resource)'}
                                >
                                    🖼 {furnishing
                                        ? (t('memory_palace.furnishing') || 'Furnishing {done}/{total}…').replace('{done}', String(furnishing.done)).replace('{total}', String(furnishing.total))
                                        : (t('memory_palace.furnish') || 'Furnish with AI images')}
                                </button>
                            )}
                            {hasContent && !failed && !noWalk && persist && _alloRuntimeAiAvailable() && (
                                <button type="button"
                                    data-help-key="memory_palace_sculpt_3d"
                                    onClick={handleSculpt}
                                    disabled={artBusy || !window.AlloModules?.Prim3D}
                                    className="flex items-center gap-1 bg-gradient-to-r from-slate-600 to-slate-800 text-white px-3 py-1.5 rounded-full text-xs font-bold shadow-sm hover:shadow-md transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                                    title={t('memory_palace.sculpt_tooltip') || 'AI designs a small primitive-block sculpture of each mnemonic and places it beside the frame (saved with the resource)'}
                                >
                                    🗿 {sculpting
                                        ? (t('memory_palace.sculpting') || 'Sculpting {done}/{total}…').replace('{done}', String(sculpting.done)).replace('{total}', String(sculpting.total))
                                        : (t('memory_palace.sculpt') || 'Sculpt 3D objects')}
                                </button>
                            )}
                                                            {(furnishing || sculpting) && (
                                <button type="button"
                                    onClick={() => { genCancelRef.current = true; setStopRequested(true); }}
                                    disabled={stopRequested}
                                    className="flex items-center gap-1 bg-white text-red-800 border border-red-300 px-3 py-1.5 rounded-full text-xs font-bold hover:bg-red-50 transition-colors"
                                    title={t('memory_palace.gen_stop_tooltip') || 'Stop generating — keep what has been made so far'}
                                >
                                    ⏹ {stopRequested ? (t('memory_palace.gen_stopping') || 'Finishing current cue…') : (t('memory_palace.gen_stop_after') || 'Stop after this cue')}
                                </button>
                            )}
                            {hasContent && !failed && !noWalk && persist && (imageCount > 0 || objectCount > 0) && !artBusy && (
                                <button type="button"
                                    data-help-key="memory_palace_clear_art"
                                    onClick={() => {
                                        // Drop ONLY the generated art — keep the spaced-repetition mastery
                                        // (which also lives in this store), so clearing images doesn't wipe review progress.
                                        const keep = { ...(mpRef.current || {}) };
                                        delete keep.images; delete keep.objects; delete keep.depths; delete keep.stamps; delete keep.covered; delete keep.generatedAt;
                                        persistPalace(Object.keys(keep).length ? keep : null);
                                        setNonce((n) => n + 1);
                                    }}
                                    className="flex items-center gap-1 bg-white text-slate-600 border border-slate-300 px-3 py-1.5 rounded-full text-xs font-bold hover:bg-slate-50 transition-colors"
                                    title={t('memory_palace.clear_generated_tooltip') || 'Remove the generated images and sculptures from this palace'}
                                >
                                    ↺ {t('memory_palace.clear_generated') || 'Clear generated art'}
                                </button>
                            )}

                                </div></div>
                            )}

                            {hasContent && !failed && !noWalk && persist && (<div className="col-span-full flex flex-wrap items-center gap-3 px-1" data-palace-setting-row="true" data-help-key="memory_palace_theme_setting"><span className="text-xs font-extrabold uppercase tracking-wider text-slate-600">{t('memory_palace.theme_label') || 'Palace setting'}</span>                            {hasContent && !failed && !noWalk && persist && (
                                <div className="grid w-full grid-cols-3 items-center gap-1 rounded-xl border border-slate-200 bg-slate-100 p-1 sm:flex sm:w-auto" role="group" aria-label={t('memory_palace.theme_label') || 'Palace setting'}>
                                    {((window.AlloModules && window.AlloModules.MemoryPalace && window.AlloModules.MemoryPalace.THEME_KEYS) || ['gallery', 'pasture', 'space']).map((thm) => {
                                        const on = paletteTheme === thm;
                                        const icon = thm === 'gallery' ? '🏛' : thm === 'pasture' ? '🌿' : '🪐';
                                        const label = thm === 'gallery' ? (t('memory_palace.theme_gallery') || 'Gallery') : thm === 'pasture' ? (t('memory_palace.theme_pasture') || 'Pasture') : (t('memory_palace.theme_space') || 'Space');
                                        return (
                                            <button type="button" key={thm} onClick={() => handleSetTheme(thm)} aria-pressed={on ? 'true' : 'false'} title={label}
                                                className={`flex min-w-0 flex-col items-center gap-1 px-1 py-2 text-xs font-bold transition-colors sm:flex-row sm:px-3 ${on ? 'bg-white text-indigo-800 shadow-sm ring-1 ring-slate-200' : 'text-slate-600 hover:bg-white/70'}`}>
                                                <span aria-hidden="true">{icon}</span><span>{label}</span>
                                            </button>
                                        );
                                    })}
                                </div>
                            )}
</div>)}
                        </>
                    )}
                </div>
            </div>
            {!presenting && !recall && !noWalk && customizeOpen && persist && (
                <div className="mb-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm leading-relaxed text-slate-800" data-palace-art-guide="true">
                    <p>{t('memory_palace.art_guide') || 'One stop: choose a numbered frame, then create an image or sculpture, write an advanced prompt, or use built-in cues. Furnish and Sculpt fill missing cues throughout the palace.'}</p>
                    <p className="mt-1 text-xs text-indigo-800">{t('memory_palace.art_relief_guide') || 'Relief adds raised depth to images and requests an extra image per stop. Built-in cues need no generation.'}</p>
                    {!canImagen && <p className="mt-1 text-xs font-semibold">{t('memory_palace.art_images_unavailable') || 'Image generation is unavailable here. Try a sculpture or built-in cue.'}</p>}
                </div>
            )}
            {!presenting && !recall && artJob && (
                <div className="mt-3 rounded-xl border border-indigo-300 bg-indigo-50 px-4 py-3 text-sm text-indigo-950" role="status" aria-live="polite" aria-atomic="true">
                    {artJob.label
                        ? (t('memory_palace.art_working_at') || 'Working on the cue for {label}. You can keep walking; it will be saved at that stop.').replace('{label}', artJob.label)
                        : (t('memory_palace.art_batch_progress') || '{done} of {total} stops processed. Completed cues are saved as they finish.').replace('{done}', String((furnishing || sculpting)?.done || 0)).replace('{total}', String((furnishing || sculpting)?.total || 0))}
                </div>
            )}
            {!presenting && noWalk && (
                <div className="mt-3 rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-700" role="status">
                    🖥 {t('memory_palace.no_walk_notice') || 'This device cannot show the 3D palace, so the walking route is listed below instead. Making art, decorating, building and the recall walk all need the 3D walk and are turned off here — the printable study sheet still works.'}
                </div>
            )}
            {!presenting && !recall && staleIds.length > 0 && (
                <div className="mt-3 flex flex-wrap items-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900" role="status">
                    <span>
                        ⚠️ {(t('memory_palace.stale_notice') || '{count} spot(s) now hold different facts than when you worked on them, so that work is being held back rather than shown on the wrong locus.').replace('{count}', String(staleIds.length))}
                    </span>
                    {persist && (
                        <button
                            type="button"
                            onClick={clearStaleWork}
                            className="rounded-full border border-amber-400 bg-white px-3 py-1 text-xs font-bold text-amber-900 transition-colors hover:bg-amber-100"
                        >
                            {t('memory_palace.stale_clear') || 'Clear it'}
                        </button>
                    )}
                </div>
            )}
            {!presenting && recallContentChanged && !recall && (
                <div className="mb-3 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-3 text-sm text-indigo-950" role="status">
                    <p className="font-bold">{t('memory_palace.content_changed_heading') || 'The palace has changed'}</p>
                    <p className="mt-1 leading-relaxed">{t('memory_palace.content_changed_help') || 'The previous review ended because its facts or stops changed. Its unfinished results were not scored. Start a new review when you are ready.'}</p>
                </div>
            )}
            {!presenting && !recall && dueInfo && dueInfo.dueCount > 0 && (
                <div className="mb-3 flex flex-wrap items-center justify-between gap-3 bg-amber-50 border border-amber-200 rounded-xl px-4 py-2.5" role="status">
                    <div className="text-sm text-amber-900">
                        <span className="font-bold">🔁 {(t('memory_palace.review_due') || '{count} loci are ready for review').replace('{count}', String(dueInfo.dueCount))}</span>
                        {' '}<span className="text-amber-800">{t('memory_palace.review_due_why') || '— walk the palace again to strengthen the ones fading from memory.'}</span>
                    </div>
                    {recallEligible && (
                        <button type="button"
                            data-help-key="memory_palace_spaced_review"
                            onClick={() => startRecall('bank', false, 'forward', (dueInfo.due || []).concat(dueInfo.newIds || []))}
                            className="min-h-[44px] flex-shrink-0 flex items-center gap-1 bg-amber-700 text-white px-3 py-1.5 rounded-xl text-xs font-bold shadow-sm hover:bg-amber-800 transition-colors"
                        >
                            🔁 {t('memory_palace.review_now') || 'Review now'}
                        </button>
                    )}
                </div>
            )}
            {!presenting && !recall && progressStops.length > 0 && (
                <section className="mb-3 rounded-2xl border border-slate-200 bg-white px-3 py-2.5 shadow-sm" aria-label={t('memory_palace.progress_map_aria') || 'Visual palace progress map'}>
                    <div className="flex items-center justify-between gap-3">
                        <div>
                            <div className="text-xs font-extrabold text-slate-800">
                                {(t('memory_palace.customized_count') || '{done} of {total} loci customized')
                                    .replace('{done}', String(customizedCount)).replace('{total}', String(progressStops.length))}
                            </div>
                            <div className="mt-1 h-1.5 w-36 max-w-[38vw] overflow-hidden rounded-full bg-slate-200"
                                role="progressbar" aria-label={t('memory_palace.art_progress_aria') || 'Stops with visual cues'} aria-valuemin="0" aria-valuemax={progressStops.length} aria-valuenow={customizedCount}>
                                <div className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-emerald-500 transition-[width] motion-reduce:transition-none" style={{ width: progressPercent + '%' }} />
                            </div>
                        </div>
                        <div className="hidden sm:flex items-center gap-2 text-xs font-bold text-slate-600" aria-hidden="true">
                            <span><i className="me-1 inline-block h-2.5 w-2.5 rounded-full bg-slate-300 border border-slate-500" />{t('memory_palace.status_empty') || 'Empty'}</span>
                            <span><i className="me-1 inline-block h-2.5 w-2.5 rounded-full bg-sky-500" />{t('memory_palace.status_image') || 'Image'}</span>
                            <span><i className="me-1 inline-block h-2.5 w-2.5 rounded-full bg-violet-500" />{t('memory_palace.status_sculpture') || '3D'}</span>
                            <span><i className="me-1 inline-block h-2.5 w-2.5 rounded-full bg-emerald-500" />{t('memory_palace.status_both') || 'Both'}</span>
                        </div>
                    </div>
                    <p className="mt-2 text-xs text-slate-600">{t('memory_palace.art_practice_note') || 'Artwork is optional. To practice remembering, picture each cue in its place, then try Guided self-check with the labels hidden.'}</p>
                    {(persist && progressStops.length > 1) && (
                        <div className="mt-2 flex flex-wrap items-center gap-2">
                            {!routeEditing && (
                                <button type="button" data-help-key="memory_palace_route_editor" onClick={beginRouteEdit} disabled={!!furnishing || !!sculpting || !!directBusy || quickCreate?.status === 'generating'}
                                    className="min-h-11 rounded-xl border border-indigo-300 bg-indigo-50 px-3 py-2 text-xs font-extrabold text-indigo-800 hover:bg-indigo-100 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-700">
                                    ↕ {t('memory_palace.route_arrange') || 'Arrange walking route'}
                                </button>
                            )}
                            {routeUndo && !routeEditing && (
                                <button type="button" onClick={undoRouteChange}
                                    className="min-h-11 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-extrabold text-slate-700 hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-700">
                                    ↶ {t('memory_palace.route_undo') || 'Undo route change'}
                                </button>
                            )}
                        </div>
                    )}
                    {routeEditing && (
                        <div className="mt-2 rounded-2xl border-2 border-indigo-200 bg-indigo-50/70 p-3" role="region" aria-label={t('memory_palace.route_editor_aria') || 'Arrange the Memory Palace walking route'}>
                            <div className="flex flex-wrap items-start justify-between gap-2">
                                <div>
                                    <div className="text-sm font-extrabold text-indigo-950">{t('memory_palace.route_editor_title') || 'Shape your walking route'}</div>
                                    <div className="mt-0.5 text-xs text-indigo-800">{t('memory_palace.route_editor_help') || 'Drag stops, or use the arrow buttons. Room labels stay visible. Preview the route in 3D before saving.'}</div>
                                </div>
                                <button type="button" onClick={cancelRouteEdit}
                                    className="min-h-11 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50">
                                    {t('common.cancel') || 'Cancel'}
                                </button>
                            </div>
                            {routeHasMastery && routeHasChanges && (
                                <div className="mt-2 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-950" role="note">
                                    <span className="font-extrabold">⚠ {t('memory_palace.route_mastery_warning_title') || 'This palace has recall history.'}</span>
                                    {' '}{t('memory_palace.route_mastery_warning') || 'Changing the route keeps every mastery score, but the new spatial sequence may feel unfamiliar at first.'}
                                </div>
                            )}
                            <div className="mt-3 max-h-80 space-y-2 overflow-y-auto pe-1" role="list" aria-label={t('memory_palace.route_draft_aria') || 'Draft walking order'}>
                                {routeDraft.map((id, index) => {
                                    const locus = routeLocus(id);
                                    if (!locus) return null;
                                    const prior = index > 0 ? routeLocus(routeDraft[index - 1]) : null;
                                    const startsRoom = !prior || prior.roomIdx !== locus.roomIdx;
                                    const room = progressPalace?.rooms?.[locus.roomIdx];
                                    return (
                                        <React.Fragment key={id}>
                                            {startsRoom && (
                                                <div className="pt-1 text-xs font-extrabold uppercase tracking-widest text-indigo-700">
                                                    {t('memory_palace.room') || 'Room'}: {room?.label || locus.roomIdx}
                                                </div>
                                            )}
                                            <div role="listitem" draggable
                                                onDragStart={(event) => { routeDragRef.current = id; event.dataTransfer.effectAllowed = 'move'; event.dataTransfer.setData('text/plain', id); }}
                                                onDragOver={(event) => { event.preventDefault(); event.dataTransfer.dropEffect = 'move'; }}
                                                onDrop={(event) => { event.preventDefault(); handleRouteDrop(index); }}
                                                onDragEnd={() => { routeDragRef.current = null; }}
                                                className="flex items-center gap-2 rounded-xl border border-indigo-200 bg-white p-2 shadow-sm cursor-grab active:cursor-grabbing">
                                                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-700 text-xs font-black text-white" aria-hidden="true">{index + 1}</span>
                                                <span className="min-w-0 flex-1">
                                                    <span className="block truncate text-xs font-extrabold text-slate-900">{locus.label}</span>
                                                    <span className="block truncate text-xs text-slate-600">{room?.label || (t('memory_palace.room') || 'Room')}</span>
                                                </span>
                                                <span className="flex shrink-0 gap-1" role="group" aria-label={(t('memory_palace.route_move_aria') || 'Move {label}').replace('{label}', locus.label)}>
                                                    <button type="button" onClick={() => moveRouteItem(index, index - 1)} disabled={index === 0}
                                                        aria-label={(t('memory_palace.route_move_earlier') || 'Move {label} earlier').replace('{label}', locus.label)}
                                                        className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-300 bg-white text-lg font-black text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-35">↑</button>
                                                    <button type="button" onClick={() => moveRouteItem(index, index + 1)} disabled={index === routeDraft.length - 1}
                                                        aria-label={(t('memory_palace.route_move_later') || 'Move {label} later').replace('{label}', locus.label)}
                                                        className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-300 bg-white text-lg font-black text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-35">↓</button>
                                                </span>
                                            </div>
                                        </React.Fragment>
                                    );
                                })}
                            </div>
                            {routeHasMastery && routeHasChanges && (
                                <label className="mt-3 flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-amber-300 bg-white px-3 py-2 text-xs font-bold text-amber-950">
                                    <input type="checkbox" checked={routeMasteryAck} onChange={(event) => setRouteMasteryAck(event.target.checked)} className="h-5 w-5 accent-amber-600" />
                                    {t('memory_palace.route_mastery_ack') || 'I understand that changing an established spatial route may require another practice walk.'}
                                </label>
                            )}
                            <div className="mt-3 flex flex-wrap gap-2">
                                <button type="button" onClick={previewRouteDraft} disabled={!routeHasChanges || routeIsPreviewing}
                                    className="min-h-11 rounded-xl bg-indigo-700 px-4 py-2 text-xs font-extrabold text-white hover:bg-indigo-800 disabled:cursor-not-allowed disabled:opacity-40">
                                    ▶ {routeIsPreviewing ? (t('memory_palace.route_preview_active') || 'Preview active') : (t('memory_palace.route_preview') || 'Preview route in 3D')}
                                </button>
                                <button type="button" onClick={saveRouteDraft} disabled={!routeHasChanges || !routeIsPreviewing || (routeHasMastery && !routeMasteryAck)}
                                    title={!routeIsPreviewing ? (t('memory_palace.route_preview_first') || 'Preview this route before saving') : undefined}
                                    className="min-h-11 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-extrabold text-white hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-40">
                                    ✓ {t('memory_palace.route_save') || 'Save walking route'}
                                </button>
                                <button type="button" onClick={resetRouteDraft} disabled={_sameRoute(routeDraft, routeDefaultOrder)}
                                    className="min-h-11 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-40">
                                    ↺ {t('memory_palace.route_original') || 'Original order'}
                                </button>
                            </div>
                            <div className="sr-only" role="status" aria-live="polite">{routeAnnouncement}</div>
                        </div>
                    )}
                    <div className="mt-2 flex items-center gap-1.5 overflow-x-auto pb-1" role="list" aria-label={t('memory_palace.progress_route_aria') || 'Loci in walking order; choose one to navigate'}>
                        {progressStops.map((locus, i) => {
                            const status = _visualStatus(locus.id);
                            const room = progressPalace.rooms?.[locus.roomIdx];
                            const prior = i > 0 ? progressStops[i - 1] : null;
                            const startsRoom = !prior || prior.roomIdx !== locus.roomIdx;
                            const isCurrent = current?.id === locus.id;
                            const statusLabel = status === 'mixed' ? 'image and sculpture' : status;
                            const strengthLabel = _masteryLabel(locus.id);
                            return (
                                <React.Fragment key={locus.id}>
                                    {startsRoom && (
                                        <span className="ms-1 me-1 shrink-0 text-xs font-extrabold uppercase tracking-wide text-slate-600">
                                            {room?.label || (t('memory_palace.room') || 'Room')}
                                        </span>
                                    )}
                                    <button
                                        type="button"
                                        role="listitem"
                                        onClick={() => handleRef.current?.goTo(i + 1)}
                                        aria-current={isCurrent ? 'step' : undefined}
                                        aria-label={(i + 1) + '. ' + locus.label + '; ' + statusLabel + (strengthLabel ? (_alloW2T("renderers.ui.memory_strength", "; memory strength") + " ") + strengthLabel : '')}
                                        title={(room?.label || '') + ': ' + locus.label + ' — ' + statusLabel + (strengthLabel ? (" " + _alloW2T("renderers.ui.memory_strength_2", "· memory strength") + " ") + strengthLabel : '')}
                                        className={'relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 text-xs font-black text-slate-900 shadow-sm transition-transform hover:scale-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 motion-reduce:transition-none ' + progressColors[status] + (isCurrent ? ' ring-2 ring-amber-400 ring-offset-2' : '')}
                                    >
                                        {i + 1}
                                        {status === 'generating' && <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-white border-2 border-indigo-600" aria-hidden="true" />}
                                    </button>
                                </React.Fragment>
                            );
                        })}
                    </div>
                    {hasMasteryRings && (
                        <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-bold text-slate-600">
                            <span>{t('memory_palace.mastery_rings') || 'Memory rings:'}</span>
                            <span><i className="me-1 inline-block h-2.5 w-2.5 rounded-full border-2 border-red-500 align-[-1px]" />{t('memory_palace.mastery_practice') || 'Needs practice'}</span>
                            <span><i className="me-1 inline-block h-2.5 w-2.5 rounded-full border-2 border-amber-500 align-[-1px]" />{t('memory_palace.mastery_developing') || 'Developing'}</span>
                            <span><i className="me-1 inline-block h-2.5 w-2.5 rounded-full border-2 border-emerald-500 align-[-1px]" />{t('memory_palace.mastery_strong') || 'Strong'}</span>
                        </div>
                    )}
                </section>
            )}
            <div className={'relative overflow-hidden border-2 border-slate-700 ' + (presenting ? 'min-h-0 flex-1 rounded-xl shadow-none' : 'rounded-2xl shadow-xl')} style={{ background: '#0b1020', height: presenting ? '100%' : 'min(64vh, 560px)', minHeight: presenting ? 0 : '380px' }}>
                {presenting && (
                    <div className="pointer-events-none absolute start-3 top-3 z-30 flex max-w-[calc(100%_-_1.5rem)] items-center gap-2 rounded-full border border-slate-600 bg-slate-950/90 p-1.5 pe-3 text-white shadow-xl backdrop-blur">
                        <button type="button" onClick={handlePresentation}
                            className="pointer-events-auto min-h-11 rounded-full bg-white px-4 py-2 text-xs font-extrabold text-slate-900 hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
                            ✕ {t('memory_palace.presentation_exit') || 'Exit presentation'}
                        </button>
                        <span className="hidden truncate text-xs font-bold text-slate-200 sm:block">{data?.main || title || (t('memory_palace.title') || 'Memory Palace')}</span>
                        <span className="hidden text-xs text-slate-600 md:inline">{t('memory_palace.presentation_escape') || 'Esc also exits'}</span>
                    </div>
                )}
                {tourChapter && tourOpen && tourPlaying && !recall && (
                    <div className="pointer-events-none absolute left-1/2 top-3 z-40 w-[calc(100%_-_1.5rem)] max-w-md -translate-x-1/2 overflow-hidden rounded-2xl border-2 bg-slate-950/95 text-center text-white shadow-2xl backdrop-blur-md"
                        style={{ borderColor: tourChapter.color, boxShadow: `0 18px 50px ${tourChapter.color}33` }} aria-hidden="true">
                        <div className="h-1.5" style={{ backgroundColor: tourChapter.color }} />
                        <div className="px-5 py-3 sm:py-4">
                            <div className="text-xs font-black uppercase tracking-[0.22em] text-slate-300">
                                {(t('memory_palace.tour_room_of') || 'Room {current} of {total}')
                                    .replace('{current}', String(tourChapter.position)).replace('{total}', String(tourChapter.total))}
                            </div>
                            <div className="mt-0.5 text-xl font-black tracking-tight text-white sm:text-2xl">{tourChapter.label}</div>
                            <div className="mt-1 text-xs font-bold text-slate-300">
                                {(t('memory_palace.tour_room_stops') || '{count} memory stops in this room').replace('{count}', String(tourChapter.stopCount))}
                            </div>
                        </div>
                    </div>
                )}
                {tourOpen && !recall && hasContent && !failed && (
                    <aside data-palace-tour-control="true"
                        className="absolute bottom-20 start-3 z-30 max-h-[calc(100%_-_5.5rem)] w-[calc(100%_-_1.5rem)] max-w-sm overflow-y-auto rounded-2xl border border-cyan-300/80 bg-slate-950/95 text-white shadow-2xl backdrop-blur-md"
                        aria-label={t('memory_palace.tour_controls_aria') || 'Cinematic tour controls'}>
                        <div className="flex items-start gap-3 border-b border-slate-700 px-3 py-3">
                            <div className={'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-lg shadow-inner ' + (tourPlaying ? 'bg-cyan-500 motion-safe:animate-pulse' : 'bg-slate-700')} aria-hidden="true">🎬</div>
                            <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-2">
                                    <span className="text-xs font-black uppercase tracking-[0.18em] text-cyan-300">{t('memory_palace.tour') || 'Cinematic tour'}</span>
                                    {tourPlaying && <span className="rounded-full bg-emerald-400/20 px-2 py-0.5 text-xs font-extrabold text-emerald-200">{t('memory_palace.tour_live') || 'Playing'}</span>}
                                </div>
                                <div className="mt-0.5 truncate text-sm font-extrabold text-white">
                                    {tourLocus?.label || (t('memory_palace.tour_ready') || 'Ready for the first locus')}
                                </div>
                                <div className="truncate text-xs font-semibold text-slate-300">
                                    {tourRoomPosition >= 0
                                        ? (t('memory_palace.tour_room_short') || 'Room {current}/{total}: {label}')
                                            .replace('{current}', String(tourRoomPosition + 1)).replace('{total}', String(tourRoomGroups.length)).replace('{label}', tourRoom?.label || '')
                                        : (t('memory_palace.tour_route_overview') || 'Route overview')}
                                    {' · '}{Math.max(0, tourStopIndex + 1)}/{progressStops.length}
                                </div>
                            </div>
                            <button type="button" onClick={closeCinematicTour} aria-label={t('common.close') || 'Close'}
                                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-xl font-bold text-slate-300 hover:bg-white/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-300">×</button>
                        </div>
                        <div className="h-1.5 bg-slate-800" role="progressbar" aria-label={t('memory_palace.tour_progress') || 'Tour progress'} aria-valuemin="0" aria-valuemax={progressStops.length} aria-valuenow={Math.max(0, tourStopIndex + 1)}>
                            <div className="h-full rounded-e-full bg-gradient-to-r from-cyan-400 to-emerald-400 transition-[width] duration-500 motion-reduce:transition-none"
                                style={{ width: (progressStops.length ? Math.max(0, ((tourStopIndex + 1) / progressStops.length) * 100) : 0) + '%' }} />
                        </div>
                        {tourRoomGroups.length > 1 && (
                            <div className="flex h-3 gap-1 bg-slate-900 px-3 pt-1.5" aria-hidden="true">
                                {tourRoomGroups.map((group, index) => (
                                    <span key={group.roomIdx} className={'h-1.5 rounded-full transition-opacity motion-reduce:transition-none ' + (index === tourRoomPosition ? 'opacity-100 ring-1 ring-white' : index < tourRoomPosition ? 'opacity-70' : 'opacity-30')}
                                        style={{ backgroundColor: group.color, flexGrow: group.stops.length, flexBasis: 0 }} />
                                ))}
                            </div>
                        )}
                        <div className="space-y-3 p-3">
                            {tourLocus?.mnemonic && !tourCompleted && (
                                <div className="rounded-xl border border-cyan-300/25 bg-white/10 px-3 py-2.5 text-xs leading-relaxed text-slate-100">
                                    <span className="font-black text-cyan-200">{t('memory_palace.picture_this') || 'Picture this:'}</span>{' '}{tourLocus.mnemonic}
                                </div>
                            )}
                            {tourCompleted && (
                                <div className="rounded-xl border border-emerald-300/40 bg-gradient-to-br from-emerald-400/20 to-cyan-400/10 p-3 text-center">
                                    <div className="text-2xl" aria-hidden="true">✓</div>
                                    <div className="mt-0.5 text-sm font-black text-emerald-100">{t('memory_palace.tour_complete_title') || 'Route complete'}</div>
                                    <p className="mt-1 text-xs leading-relaxed text-slate-200">
                                        {(t('memory_palace.tour_complete_summary') || 'You visited {stops} loci across {rooms} rooms.')
                                            .replace('{stops}', String(progressStops.length)).replace('{rooms}', String(tourRoomGroups.length))}
                                    </p>
                                    {recallEligible && (
                                        <button type="button" onClick={() => { closeCinematicTour(); startRecall('self', false); }}
                                            className="mt-2 min-h-11 rounded-xl border border-emerald-200/60 bg-emerald-300 px-3 py-2 text-xs font-black text-emerald-950 hover:bg-emerald-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
                                            ✨ {t('memory_palace.tour_try_recall') || 'Try a guided recall walk'}
                                        </button>
                                    )}
                                </div>
                            )}
                            <div className="flex gap-2">
                                <button type="button" onClick={tourPlaying ? () => pauseCinematicTour('manual') : startCinematicTour}
                                    className={'min-h-11 flex-1 rounded-xl px-4 py-2 text-xs font-black shadow-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 ' + (tourPlaying ? 'bg-amber-400 text-slate-950 hover:bg-amber-300' : tourCompleted ? 'bg-emerald-400 text-emerald-950 hover:bg-emerald-300' : 'bg-cyan-500 text-slate-950 hover:bg-cyan-400')}>
                                    {tourPlaying ? 'Ⅱ ' + (t('memory_palace.tour_pause') || 'Pause') : '▶ ' + (tourCompleted ? (t('memory_palace.tour_walk_again') || 'Walk again') : tourStopIndex >= 0 && tourStopIndex < progressStops.length - 1 ? (t('memory_palace.tour_resume') || 'Resume') : (t('memory_palace.tour_start') || 'Start tour'))}
                                </button>
                                <button type="button" onClick={() => seekCinematicTour(-1)} disabled={tourStopIndex <= 0}
                                    aria-label={t('memory_palace.tour_previous') || 'Previous tour stop'}
                                    className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-600 bg-slate-800 text-lg font-black text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-35">‹</button>
                                <button type="button" onClick={() => seekCinematicTour(1)} disabled={tourStopIndex >= progressStops.length - 1}
                                    aria-label={t('memory_palace.tour_next') || 'Next tour stop'}
                                    className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-600 bg-slate-800 text-lg font-black text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-35">›</button>
                            </div>
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex rounded-xl border border-slate-600 bg-slate-900 p-1" role="group" aria-label={t('memory_palace.tour_pace') || 'Tour pace'}>
                                    {Object.entries(_mpTourPaces).map(([key, pace]) => (
                                        <button key={key} type="button" onClick={() => setTourPace(key)} aria-pressed={tourPace === key ? 'true' : 'false'}
                                            className={'min-h-11 rounded-lg px-2.5 py-1 text-xs font-extrabold transition-colors ' + (tourPace === key ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-300 hover:bg-slate-800 hover:text-white')}>
                                            {t('memory_palace.tour_pace_' + key) || pace.label}
                                        </button>
                                    ))}
                                </div>
                                <button type="button" onClick={() => setTourNarration((enabled) => !enabled)} aria-pressed={tourNarration ? 'true' : 'false'}
                                    className={'min-h-11 rounded-xl border px-3 py-2 text-xs font-extrabold transition-colors ' + (tourNarration ? 'border-cyan-300 bg-cyan-400/20 text-cyan-100' : 'border-slate-600 bg-slate-800 text-slate-200 hover:bg-slate-700')}>
                                    🔊 {tourNarration ? (t('memory_palace.tour_narration_on') || 'Narration on') : (t('memory_palace.tour_narration_off') || 'Narration off')}
                                </button>
                            </div>
                            <p className="text-xs leading-relaxed text-slate-300">{t('memory_palace.tour_pause_help') || 'The tour pauses automatically when you interact with the palace. Reduced-motion settings use instant camera cuts.'}</p>
                            <div className="sr-only" role="status" aria-live="polite">{tourAnnouncement}</div>
                        </div>
                    </aside>
                )}
                {!hasContent ? (
                    <div className="h-full flex flex-col items-center justify-center gap-2 text-center p-8" role="status">
                        <div className="text-3xl" aria-hidden="true">🏛</div>
                        <p className="text-sm font-bold text-slate-200">{t('memory_palace.empty_title') || 'No palace to walk yet'}</p>
                        <p className="text-xs text-slate-300 max-w-sm">{t('memory_palace.empty_body') || 'Generate this organizer from a source text and the facts will become rooms and loci you can walk through.'}</p>
                    </div>
                ) : (
                    <div ref={hostRef} className="absolute inset-0" />
                )}
                {!presenting && !recall && proximityLocus && persist && !failed && (
                    <svg className="pointer-events-none absolute inset-0 z-[19] h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                        <line ref={calloutLineRef} x1="50" y1="50" x2="50" y2="82" stroke="#fbbf24" strokeWidth="0.7" strokeDasharray="2 1.5" vectorEffect="non-scaling-stroke" style={{ opacity: 0, transition: 'opacity 120ms ease' }} />
                        <circle ref={calloutDotRef} cx="50" cy="50" r="1.6" fill="#fbbf24" stroke="#ffffff" strokeWidth="0.6" vectorEffect="non-scaling-stroke" style={{ opacity: 0, transition: 'opacity 120ms ease' }} />
                    </svg>
                )}
                {!presenting && !recall && proximityLocus && persist && !failed && (
                    <div
                        className="absolute z-20 left-2 right-2 bottom-2 sm:left-3 sm:right-3 sm:bottom-3 mx-auto max-h-[58%] sm:max-h-none max-w-3xl overflow-y-auto rounded-2xl border-2 border-indigo-300 bg-white/95 supports-[backdrop-filter]:bg-white/90 backdrop-blur-md shadow-2xl px-3 sm:px-4 py-2.5 sm:py-3"
                        role="region"
                        aria-label={t('memory_palace.empty_options_aria') || 'Customization options for this gallery spot'}
                        aria-live="polite"
                        aria-busy={quickCreate?.status === 'generating' ? 'true' : 'false'}
                    >
                        <div className="flex items-start gap-3">
                            <div className={'hidden h-10 w-10 shrink-0 items-center justify-center rounded-xl text-xl text-white shadow-md sm:flex ' + (quickCreate?.status === 'ready' ? 'bg-emerald-600' : 'bg-gradient-to-br from-violet-600 to-indigo-600')} aria-hidden="true">
                                {quickCreate?.status === 'generating' ? '•••' : quickCreate?.status === 'ready' ? '✓' : '+'}
                            </div>
                            <div className="min-w-0 flex-1">
                                <div className="pe-10 text-sm font-extrabold text-slate-900 sm:pe-0">
                                    {quickCreate?.status === 'generating'
                                        ? (t('memory_palace.quick_creating') || 'Creating a {type} for {label}…').replace('{type}', quickCreate.type).replace('{label}', quickCreate.label)
                                        : quickCreate?.status === 'ready'
                                            ? (t('memory_palace.quick_saved') || 'Saved cue: {label}').replace('{label}', quickCreate.label)
                                            : (t('memory_palace.empty_nearby') || 'Empty gallery spot: {label}').replace('{label}', proximityLocus.label)}
                                </div>
                                <div className="mt-0.5 text-xs font-medium text-slate-700">
                                    {quickCreate?.status === 'generating'
                                        ? (t('memory_palace.quick_creating_help') || 'Watch the frame—the progress cue will change as soon as your new memory cue is ready.')
                                        : quickCreate?.status === 'ready'
                                            ? (quickCreate.error ? (t('memory_palace.quick_already_saved') || 'Saved automatically.') : (t('memory_palace.quick_saved_help') || 'Saved automatically. Picture this cue in its place and explain its link to the fact.'))
                                            : (t('memory_palace.empty_nearby_help') || 'Make this stop memorable with one quick cue, or open the full creative controls.')}
                                </div>
                                {quickCreate?.status === 'generating' ? (
                                    <div className="mt-2 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-indigo-50 px-3 py-2 text-xs font-extrabold text-indigo-800">
                                        <span className="motion-safe:animate-pulse" aria-hidden="true">●</span>
                                        {t('memory_palace.quick_working') || 'Creating at this locus…'}
                                    </div>
                                ) : quickCreate?.status === 'ready' ? (
                                    <div className="mt-2">
                                        {quickCreate.error && <p className="mb-2 rounded-lg border border-amber-300 bg-amber-50 p-2 text-xs text-amber-950" role="alert">{quickCreate.error}</p>}
                                        <div className="flex flex-wrap gap-2">
                                            <button type="button" onClick={() => { setQuickCreate(null); setNearbyEmpty(null); }}
                                                className="min-h-[44px] rounded-xl bg-emerald-700 px-3 py-2 text-xs font-extrabold text-white shadow-sm hover:bg-emerald-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700">
                                                ✓ {t('memory_palace.quick_done') || 'Done'}
                                            </button>
                                            <button type="button" onClick={() => handleQuickCreate(quickCreate.type, quickCreate, quickCreate.previous)} disabled={artBusy}
                                                className="min-h-[44px] rounded-xl bg-indigo-600 px-3 py-2 text-xs font-extrabold text-white shadow-sm hover:bg-indigo-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-700">
                                                ↻ {t('memory_palace.quick_regenerate') || 'Regenerate'}
                                            </button>
                                            <button type="button" onClick={handleQuickUndo} disabled={artBusy}
                                                className="min-h-[44px] rounded-xl border border-slate-400 bg-white px-3 py-2 text-xs font-extrabold text-slate-800 shadow-sm hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-700">
                                                ↶ {t('memory_palace.quick_undo') || 'Undo'}
                                            </button>
                                        </div>
                                        <button type="button" onClick={() => { const index = palaceRef.current?.route?.indexOf(quickCreate.id); if (index > 0) handleRef.current?.goTo(index); }} className="mb-2 min-h-[44px] rounded-xl border border-indigo-300 bg-white px-3 py-2 text-xs font-bold text-indigo-800">
                                            {t('memory_palace.quick_return') || 'View this stop'}
                                        </button>
                                        {quickCreate.variants?.length > 1 && (
                                            <div className="mb-2 rounded-xl border border-indigo-200 bg-indigo-50/80 p-2">
                                                <div className="mb-1.5 text-xs font-extrabold uppercase tracking-wide text-indigo-800">
                                                    {t('memory_palace.quick_variants') || 'Recent versions'}
                                                </div>
                                                <div className="flex gap-2" role="group" aria-label={t('memory_palace.quick_variants_aria') || 'Recent generated variants'}>
                                                    {quickCreate.variants.map((variant, index) => (
                                                        <button key={index} type="button" disabled={artBusy} onClick={() => handleQuickVariant(index)}
                                                            aria-pressed={quickCreate.selected === index ? 'true' : 'false'}
                                                            aria-label={(t('memory_palace.quick_use_version') || 'Use saved version {number}').replace('{number}', String(index + 1))}
                                                            className={'relative flex h-12 w-12 items-center justify-center overflow-hidden rounded-lg border-2 bg-white shadow-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 ' + (quickCreate.selected === index ? 'border-indigo-600 ring-2 ring-indigo-200' : 'border-slate-300 hover:border-indigo-400')}>
                                                            {variant.type === 'image'
                                                                ? <img src={variant.value} alt="" className="h-full w-full object-cover" />
                                                                : <span className="text-2xl" aria-hidden="true">🗿</span>}
                                                            <span className="absolute bottom-0 end-0 rounded-tl bg-slate-900/80 px-1 text-xs font-black text-white">{index + 1}</span>
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>
                                        )}

                                    </div>
                                ) : (
                                    <div className="mt-2 flex flex-wrap gap-2">
                                        {canImagen && (
                                            <button type="button" onClick={() => handleQuickCreate('image', proximityLocus)}
                                                disabled={artBusy}
                                                className="min-h-[44px] rounded-xl bg-indigo-600 px-3 py-2 text-xs font-extrabold text-white shadow-sm hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-700">
                                                🖼 {t('memory_palace.quick_image_here') || 'Quick image here'}
                                            </button>
                                        )}
                                        {_alloRuntimeAiAvailable() && !!(window.AlloModules && window.AlloModules.Prim3D) && (
                                            <button type="button" onClick={() => handleQuickCreate('sculpture', proximityLocus)}
                                                disabled={artBusy}
                                                className="min-h-[44px] rounded-xl bg-slate-800 px-3 py-2 text-xs font-extrabold text-white shadow-sm hover:bg-slate-900 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-800">
                                                🗿 {t('memory_palace.quick_sculpture_here') || 'Quick sculpture here'}
                                            </button>
                                        )}
                                        <button type="button"
                                            onClick={() => { setDecorMode(true); setDirectMode(false); setNearbyEmpty(null); setQuickCreate(null); setCustomizeOpen(true); }}
                                            className="min-h-[44px] rounded-xl bg-emerald-700 px-3 py-2 text-xs font-extrabold text-white shadow-sm hover:bg-emerald-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700">
                                            🎁 {t('memory_palace.empty_use_builtins') || 'Use built-in cues'}
                                        </button>
                                        {_alloRuntimeAiAvailable() && (
                                            <button type="button"
                                                onClick={() => { setDirectMode(true); setDecorMode(false); setDirectEval(null); setNearbyEmpty(null); setQuickCreate(null); setCustomizeOpen(true); }}
                                                className="min-h-[44px] rounded-xl border border-fuchsia-400 bg-white px-3 py-2 text-xs font-extrabold text-fuchsia-800 shadow-sm hover:bg-fuchsia-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fuchsia-700">
                                                ✍️ {t('memory_palace.empty_direct_ai') || 'Advanced prompt'}
                                            </button>
                                        )}
                                    </div>
                                )}
                            </div>
                            <button
                                type="button"
                                onClick={() => { setNearbyEmpty(null); setQuickCreate(null); }}
                                disabled={quickCreate?.status === 'generating'}
                                aria-label={t('common.close') || 'Close'}
                                className="absolute end-2 top-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-xl font-bold text-slate-600 transition sm:static hover:bg-slate-100 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-600"
                            >
                                ×
                            </button>
                        </div>
                    </div>
                )}
            </div>
            {!presenting && !recall && buildMode && hasContent && !failed && (
                <div className="mt-3 rounded-xl border border-sky-200 bg-sky-50 px-4 py-3">
                    {pendingSpot ? (
                        <form onSubmit={(e) => { e.preventDefault(); saveNewSpot(); }}>
                            <label className="mb-1 block text-xs font-bold text-sky-900" htmlFor="mp-new-spot">
                                {(t('memory_palace.build_name_label') || 'What lives at this new spot in {room}?').replace('{room}', pendingSpot.roomLabel || '')}
                            </label>
                            <div className="flex flex-wrap gap-1.5">
                                <input
                                    id="mp-new-spot"
                                    value={spotLabel}
                                    onChange={(e) => setSpotLabel(e.target.value)}
                                    autoFocus
                                    maxLength={80}
                                    placeholder={t('memory_palace.build_name_placeholder') || 'A fact, a word, a step…'}
                                    className="min-w-[12rem] flex-1 rounded-lg border border-sky-300 bg-white px-2.5 py-1.5 text-sm text-slate-900 placeholder:text-slate-600 focus:border-sky-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-600"
                                />
                                <button type="submit" disabled={!spotLabel.trim()} className="rounded-full bg-sky-700 px-3 py-1.5 text-xs font-bold text-white transition-colors hover:bg-sky-800 disabled:cursor-not-allowed disabled:opacity-40">
                                    {t('memory_palace.build_place') || 'Place it'}
                                </button>
                                <button type="button" onClick={() => { setPendingSpot(null); setSpotLabel(''); }} className="rounded-full border border-sky-300 bg-white px-3 py-1.5 text-xs font-bold text-sky-700 transition-colors hover:bg-sky-100">
                                    {t('common.cancel') || 'Cancel'}
                                </button>
                            </div>
                        </form>
                    ) : addingRoom ? (
                        <form onSubmit={(e) => { e.preventDefault(); addRoom(); }}>
                            <label className="mb-1 block text-xs font-bold text-sky-900" htmlFor="mp-new-room">
                                {t('memory_palace.build_room_label') || 'Name your new room'}
                            </label>
                            <div className="flex flex-wrap gap-1.5">
                                <input
                                    id="mp-new-room"
                                    value={roomName}
                                    onChange={(e) => setRoomName(e.target.value)}
                                    autoFocus
                                    maxLength={40}
                                    placeholder={t('memory_palace.build_room_placeholder') || 'The Attic, Grandma\u2019s kitchen…'}
                                    className="min-w-[12rem] flex-1 rounded-lg border border-sky-300 bg-white px-2.5 py-1.5 text-sm text-slate-900 placeholder:text-slate-600 focus:border-sky-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-600"
                                />
                                <button type="submit" disabled={!roomName.trim()} className="rounded-full bg-sky-700 px-3 py-1.5 text-xs font-bold text-white transition-colors hover:bg-sky-800 disabled:cursor-not-allowed disabled:opacity-40">
                                    {t('memory_palace.build_room_add') || 'Add room'}
                                </button>
                                <button type="button" onClick={() => { setAddingRoom(false); setRoomName(''); }} className="rounded-full border border-sky-300 bg-white px-3 py-1.5 text-xs font-bold text-sky-700 transition-colors hover:bg-sky-100">
                                    {t('common.cancel') || 'Cancel'}
                                </button>
                            </div>
                        </form>
                    ) : (
                        <>
                            <div className="text-sm text-sky-900">
                                🧱 {t('memory_palace.build_hint') || 'Point at the floor inside any room and click to add a new spot. Rooms you add are yours to keep — the palace grows, and nothing you already learned moves.'}
                            </div>
                            <div className="mt-2 flex flex-wrap items-center gap-1.5">
                                <button
                                    type="button"
                                    onClick={addSpotHere}
                                    disabled={!current || current.entry}
                                    title={t('memory_palace.build_here_tip') || 'Add a spot to the room you are standing in — no pointer needed'}
                                    className="rounded-full border border-sky-300 bg-white px-3 py-1 text-xs font-bold text-sky-700 transition-colors hover:bg-sky-100 disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                    ➕ {t('memory_palace.build_here') || 'Add a spot in this room'}
                                </button>
                                <button type="button" onClick={() => setAddingRoom(true)} className="rounded-full border border-sky-300 bg-white px-3 py-1 text-xs font-bold text-sky-700 transition-colors hover:bg-sky-100">
                                    ➕ {t('memory_palace.build_new_room') || 'New room'}
                                </button>
                                <span className="text-xs text-sky-800">
                                    {(t('memory_palace.build_count') || 'You have added {rooms} room(s) and {spots} spot(s).')
                                        .replace('{rooms}', String(mineRooms.length)).replace('{spots}', String(mineLoci.length))}
                                </span>
                            </div>
                        </>
                    )}
                </div>
            )}
            {!presenting && !recall && !directMode && current && !current.entry && (
                <div className="mt-3 bg-indigo-50 border border-indigo-100 rounded-xl px-4 py-3">
                    <div className="text-xs font-bold text-indigo-700 mb-0.5">
                        {(t('memory_palace.locus_of') || 'Locus {idx} of {total}').replace('{idx}', String(current.idx)).replace('{total}', String(current.total))} — {current.label}
                    </div>
                    {current.mnemonic && (
                        <div className="text-sm text-indigo-900">
                            <span className="font-bold">{t('memory_palace.picture_this') || 'Picture this:'}</span> {current.mnemonic}
                            {current.source === 'self' && (
                                <span className="ms-2 inline-block rounded-full bg-indigo-600 px-2 py-0.5 text-xs font-bold uppercase tracking-wide text-white">
                                    {t('memory_palace.own_badge') || 'Yours'}
                                </span>
                            )}
                        </div>
                    )}
                    {current.mine && persist && (
                        <button
                            type="button"
                            onClick={() => removeMineLocus(current.id)}
                            className="mt-2 ms-2 rounded-full border border-slate-300 bg-white px-2.5 py-1 text-xs font-bold text-slate-600 transition-colors hover:bg-slate-100"
                            title={t('memory_palace.build_remove_tip') || 'Remove this spot you added, along with anything placed on it'}
                        >
                            🗑 {t('memory_palace.build_remove') || 'Remove this spot'}
                        </button>
                    )}
                    {/* Writing your own image IS the technique, not a decoration on it: a
                        picture you invent is recalled better than one you were handed.
                        Zero AI, zero credits, works offline. */}
                    {persist && !mnEditing && (
                        <button
                            type="button"
                            data-help-key="memory_palace_own_mnemonic"
                            onClick={() => { setMnDraft(current.source === 'self' ? (current.mnemonic || '') : ''); setMnEditing(true); }}
                            className="mt-2 rounded-full border border-indigo-300 bg-white px-2.5 py-1 text-xs font-bold text-indigo-700 transition-colors hover:bg-indigo-100"
                            title={t('memory_palace.own_tooltip') || 'Write the picture in your own words — an image you invent yourself is easier to recall than one you were handed'}
                        >
                            ✍️ {current.source === 'self' ? (t('memory_palace.own_edit') || 'Edit my image') : (t('memory_palace.own_write') || 'Write my own image')}
                        </button>
                    )}
                    {persist && !mnEditing && <p className="mt-1 text-xs text-indigo-800">{t('memory_palace.own_connection_help') || 'In your own words: what does the cue do, and how does that action remind you of this fact? Writing here changes the memory hint, not the artwork.'}</p>}
                    {persist && mnEditing && (
                        <form className="mt-2" onSubmit={(e) => { e.preventDefault(); saveOwnMnemonic(current.id, mnDraft); }}>
                            <label className="block text-xs font-bold text-indigo-800 mb-1" htmlFor="mp-own-mnemonic">
                                {(t('memory_palace.own_label') || 'Your picture for: {label}').replace('{label}', current.label)}
                            </label>
                            <textarea
                                id="mp-own-mnemonic"
                                value={mnDraft}
                                onChange={(e) => setMnDraft(e.target.value)}
                                rows={2}
                                autoFocus
                                placeholder={t('memory_palace.own_placeholder') || 'Something you can SEE happening right here...'}
                                className="w-full rounded-lg border border-indigo-300 bg-white px-2.5 py-1.5 text-sm text-slate-900 placeholder:text-slate-600 focus:border-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-600"
                            />
                            {/* Self-rated prompts, not a machine score: whether an image is
                                vivid is the student's call, and word-list scoring would only
                                ever work in English. */}
                            <ul className="mt-1.5 flex flex-wrap gap-x-3 gap-y-0.5 text-xs text-indigo-700">
                                <li>{t('memory_palace.own_crit_action') || 'Is something MOVING in it?'}</li>
                                <li>{t('memory_palace.own_crit_sensory') || 'Can you see a colour or hear a sound?'}</li>
                                <li>{t('memory_palace.own_crit_placed') || 'Is it happening at THIS spot?'}</li>
                                <li>{t('memory_palace.own_crit_personal') || 'Does it connect to something of yours?'}</li>
                            </ul>
                            {mnFeedback && mnFeedback.echoesLabel && (
                                <div className="mt-1 text-xs font-bold text-amber-700" role="status">
                                    {t('memory_palace.own_warn_echo') || 'That is the item name again — describe a picture of it instead.'}
                                </div>
                            )}
                            {mnFeedback && mnFeedback.tooShort && !mnFeedback.echoesLabel && (
                                <div className="mt-1 text-xs font-bold text-amber-700" role="status">
                                    {t('memory_palace.own_warn_short') || 'A little more detail gives your memory something to hold on to.'}
                                </div>
                            )}
                            <div className="mt-2 flex flex-wrap items-center gap-1.5">
                                <button
                                    type="submit"
                                    disabled={!mnFeedback || mnFeedback.empty}
                                    className="rounded-full bg-indigo-600 px-3 py-1 text-xs font-bold text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                    {t('memory_palace.own_save') || 'Save my image'}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => { setMnEditing(false); setMnDraft(''); }}
                                    className="rounded-full border border-indigo-300 bg-white px-3 py-1 text-xs font-bold text-indigo-700 transition-colors hover:bg-indigo-100"
                                >
                                    {t('common.cancel') || 'Cancel'}
                                </button>
                                {current.source === 'self' && (
                                    <button
                                        type="button"
                                        onClick={() => saveOwnMnemonic(current.id, '')}
                                        className="rounded-full border border-slate-300 bg-white px-3 py-1 text-xs font-bold text-slate-600 transition-colors hover:bg-slate-100"
                                        title={current.aiMnemonic || undefined}
                                    >
                                        ↩ {t('memory_palace.own_revert') || 'Use the generated one'}
                                    </button>
                                )}
                            </div>
                        </form>
                    )}
                </div>
            )}
            {!presenting && directMode && !recall && hasContent && !failed && (
                <div className="mt-3 bg-fuchsia-50 border border-fuchsia-200 rounded-xl px-4 py-3">
                    {(!current || current.entry) ? (
                        <div className="text-sm text-fuchsia-900">{t('memory_palace.direct_at_entry') || '✍️ Walk to a locus (▶ or WASD), then direct the AI to create its image or sculpture.'}</div>
                    ) : (
                        <>
                            <div className="text-xs font-bold text-fuchsia-800 mb-1">
                                {(t('memory_palace.direct_for') || 'Direct the AI for: {label}').replace('{label}', current.label)}
                            </div>
                            {current.mnemonic && <div className="text-xs text-fuchsia-700 italic mb-2">{t('memory_palace.picture_this') || 'Picture this:'} {current.mnemonic}</div>}
                            {objects3d[current.id] && (
                                <div className="mb-3 pb-3 border-b border-fuchsia-200">
                                    <div className="text-xs font-bold text-fuchsia-800 mb-1.5">{t('memory_palace.refine_title') || 'Refine this sculpture'}</div>
                                    <div className="flex flex-wrap gap-1.5 mb-2">
                                        <button type="button" onClick={() => handleManualTweak('bigger')} className="px-2.5 py-1 rounded-full text-xs font-bold bg-white text-fuchsia-700 border border-fuchsia-300 hover:bg-fuchsia-100">🔍+ {t('memory_palace.refine_bigger') || 'Bigger'}</button>
                                        <button type="button" onClick={() => handleManualTweak('smaller')} className="px-2.5 py-1 rounded-full text-xs font-bold bg-white text-fuchsia-700 border border-fuchsia-300 hover:bg-fuchsia-100">🔍− {t('memory_palace.refine_smaller') || 'Smaller'}</button>
                                        <button type="button" onClick={() => handleManualTweak('rotate')} className="px-2.5 py-1 rounded-full text-xs font-bold bg-white text-fuchsia-700 border border-fuchsia-300 hover:bg-fuchsia-100">⟳ {t('memory_palace.refine_rotate') || 'Rotate'}</button>
                                        <button type="button" onClick={() => handleManualTweak('recolor')} className="px-2.5 py-1 rounded-full text-xs font-bold bg-white text-fuchsia-700 border border-fuchsia-300 hover:bg-fuchsia-100">🎨 {t('memory_palace.refine_recolor') || 'Recolor'}</button>
                                    </div>
                                    {!objects3d[current.id].glbItem && (
                                        <form onSubmit={(e) => { e.preventDefault(); handleAiRefine(); }} className="flex gap-2">
                                            <input
                                                value={refinePrompt}
                                                onChange={(e) => setRefinePrompt(e.target.value)}
                                                placeholder={t('memory_palace.refine_placeholder') || 'Tell the AI what to change… (e.g. add a red hat)'}
                                                aria-label={t('memory_palace.refine_placeholder') || 'Tell the AI what to change'}
                                                className="flex-1 text-sm p-2 rounded-lg border border-fuchsia-300 focus:ring-2 focus:ring-fuchsia-400 bg-white"
                                            />
                                            <button type="submit" disabled={!refinePrompt.trim() || artBusy} className="px-3 py-2 rounded-lg text-xs font-bold bg-fuchsia-600 text-white hover:bg-fuchsia-700 disabled:opacity-50 disabled:cursor-not-allowed">
                                                {refineBusy ? (t('memory_palace.direct_creating') || 'Creating…') : ('✨ ' + (t('memory_palace.refine_apply') || 'Refine'))}
                                            </button>
                                        </form>
                                    )}
                                </div>
                            )}
                            <div className="flex items-center gap-2 mb-2">
                                <span className="text-xs font-bold text-fuchsia-800">{t('memory_palace.direct_make') || 'Make:'}</span>
                                <button type="button" disabled={artBusy || !canImagen} aria-pressed={directType === 'image'} onClick={() => { setDirectType('image'); setDirectEval(null); }} className={`px-2.5 py-1 rounded-full text-xs font-bold border ${directType === 'image' ? 'bg-fuchsia-600 text-white border-fuchsia-600' : 'bg-white text-fuchsia-700 border-fuchsia-300'}`}>🖼 {t('memory_palace.direct_image') || 'Image'}</button>
                                <button type="button" disabled={artBusy || !window.AlloModules?.Prim3D} aria-pressed={directType === 'sculpture'} onClick={() => { setDirectType('sculpture'); setDirectEval(null); }} className={`px-2.5 py-1 rounded-full text-xs font-bold border ${directType === 'sculpture' ? 'bg-fuchsia-600 text-white border-fuchsia-600' : 'bg-white text-fuchsia-700 border-fuchsia-300'}`}>🗿 {t('memory_palace.direct_sculpture') || 'Sculpture'}</button>
                            </div>
                            <p className="mb-3 text-xs leading-relaxed text-fuchsia-800">{t('memory_palace.direct_format_draft') || 'Switch between image and sculpture without losing your prompt.'}</p>
                            {directEval && directEval.verdict === 'reject' && (
                                <div className="mb-2 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2" role="status" aria-live="polite">
                                    <span className="font-bold">{t('memory_palace.direct_rejected') || 'Let’s adjust:'}</span> {directEval.reason}
                                </div>
                            )}
                            {directEval && directEval.verdict === 'enhance' && (
                                <div className="mb-2 text-sm text-fuchsia-900 bg-white border border-fuchsia-200 rounded-lg px-3 py-2" role="status" aria-live="polite">
                                    {directEval.reason && <div className="mb-1">{directEval.reason}</div>}
                                    {directEval.enhancedPrompt && <div className="italic text-fuchsia-800 mb-2">“{directEval.enhancedPrompt}”</div>}
                                    <div className="flex gap-2 flex-wrap">
                                        <button type="button" onClick={() => handleDirectGenerate(directEval.enhancedPrompt || directPrompt)} disabled={artBusy} className="px-3 py-1.5 rounded-full text-xs font-bold bg-fuchsia-600 text-white hover:bg-fuchsia-700 disabled:opacity-50">✨ {t('memory_palace.direct_use_enhanced') || 'Use the improved version'}</button>
                                        <button type="button" onClick={() => handleDirectGenerate(directPrompt)} disabled={artBusy} className="px-3 py-1.5 rounded-full text-xs font-bold bg-white text-fuchsia-700 border border-fuchsia-300 hover:bg-fuchsia-50 disabled:opacity-50">{t('memory_palace.direct_use_mine') || 'Use mine as-is'}</button>
                                    </div>
                                </div>
                            )}
                            {(!directEval || directEval.verdict === 'reject') && (
                                <form onSubmit={(e) => { e.preventDefault(); handleDirectSubmit(); }}>
                                    <textarea
                                        disabled={artBusy}
                                        value={directPrompt}
                                        onChange={(e) => { setDirectPrompt(e.target.value); if (directEval) setDirectEval(null); }}
                                        placeholder={t('memory_palace.direct_placeholder') || 'Describe what the AI should create here…'}
                                        aria-label={t('memory_palace.direct_placeholder') || 'Describe what the AI should create here'}
                                        rows={2}
                                        className="w-full text-sm p-2 rounded-lg border border-fuchsia-300 focus:ring-2 focus:ring-fuchsia-400 bg-white"
                                    />
                                    <div className="mt-2 flex items-center gap-2 flex-wrap">
                                        <button type="submit" disabled={!directPrompt.trim() || artBusy || (directType === 'image' ? !canImagen : !window.AlloModules?.Prim3D)} className="px-4 py-2 rounded-lg text-xs font-bold bg-fuchsia-600 text-white hover:bg-fuchsia-700 disabled:opacity-50 disabled:cursor-not-allowed">
                                            {directBusy === 'evaluating' ? (t('memory_palace.direct_checking') || 'Checking…') : directBusy === 'generating' ? (t('memory_palace.direct_creating') || 'Creating…') : (t('memory_palace.direct_submit') || 'Check & create')}
                                        </button>
                                        {voiceSupported && (
                                            <button type="button" onClick={toggleVoiceDirect} disabled={artBusy}
                                                aria-pressed={voiceListening ? 'true' : 'false'}
                                                title={t('memory_palace.voice_direct_title') || 'Speak your prompt for this locus, hands-free'}
                                                className={`px-3 py-2 rounded-lg text-xs font-bold transition-colors ${voiceListening ? 'bg-rose-600 text-white animate-pulse motion-reduce:animate-none' : 'bg-white text-fuchsia-700 border border-fuchsia-300 hover:bg-fuchsia-50'}`}>
                                                {voiceListening ? ('🔴 ' + (t('memory_palace.voice_listening') || 'Listening…')) : ('🎤 ' + (t('memory_palace.voice_direct') || 'Speak'))}
                                            </button>
                                        )}
                                        <span className="text-xs text-fuchsia-600">{t('memory_palace.direct_note') || 'The AI checks your prompt fits the fact and is school-appropriate before creating.'}</span>
                                        {voiceHeard && <span className="w-full text-xs text-fuchsia-500 italic">“{voiceHeard}”</span>}
                                    </div>
                                </form>
                            )}
                        </>
                    )}
                </div>
            )}
            {!presenting && decorMode && !recall && hasContent && !failed && (
                <div className="mt-3 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3">
                    {(!current || current.entry) ? (
                        <div className="text-sm text-emerald-900">{t('memory_palace.decorate_at_entry') || '🎁 Walk to a locus (▶ or WASD), then pick a decoration for it.'}</div>
                    ) : (
                        <>
                            <div className="text-xs font-bold text-emerald-800 mb-0.5">
                                {(t('memory_palace.decorate_for') || 'Decorate: {label}').replace('{label}', current.label)}
                            </div>
                            <div className="text-xs text-emerald-700 mb-2">{t('memory_palace.decorate_note') || 'Built-in decorations — instant and free. Pick something that helps YOU picture this fact.'}</div>
                            {!!(window.AlloModules && window.AlloModules.Prim3D && window.AlloModules.Prim3D.PRESETS) && (
                                <div className="mb-2">
                                    <div className="text-xs font-bold text-emerald-800 mb-1.5">{t('memory_palace.decorate_objects') || '3D decorations (stand beside the frame)'}</div>
                                    <div className="flex flex-wrap gap-1.5">
                                        {window.AlloModules.Prim3D.PRESETS.map((p) => {
                                            const label = t('memory_palace.preset_' + p.id) || p.label;
                                            return (
                                                <button type="button" key={p.id} onClick={() => handlePlacePreset(p.id)} title={label}
                                                    className="px-2.5 py-1 rounded-full text-xs font-bold bg-white text-emerald-700 border border-emerald-300 hover:bg-emerald-100 transition-colors">
                                                    {p.emoji} {label}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}
                            {glbReady && !!(window.AlloModules && window.AlloModules.GlbLibrary) && (
                                <div className="mb-2">
                                    <div className="text-xs font-bold text-emerald-800 mb-1.5">{t('memory_palace.decorate_collectibles') || 'Collectibles (open 3D library)'}</div>
                                    <div className="flex flex-wrap gap-1.5">
                                        {window.AlloModules.GlbLibrary.listCatalog().filter((it) => it.id !== 'trophy').map((it) => {
                                            const emoji = { sprout: '🌱', boulder: '🪨', lantern: '🏮', companion: '🐾', torch: '🔥', chest_gold: '🧰', coin_stack: '🪙', candles: '🕯️', key: '🗝️', banner: '🚩', crates: '📦', barrel: '🛢️', pillar: '🏛️', table: '🪑', potion: '🧪' }[it.id] || '📦';
                                            const label = t('memory_palace.collect_' + it.id) || it.label;
                                            return (
                                                <button type="button" key={it.id} onClick={() => handlePlaceCollectible(it)} title={label}
                                                    className="px-2.5 py-1 rounded-full text-xs font-bold bg-white text-emerald-700 border border-emerald-300 hover:bg-emerald-100 transition-colors">
                                                    {emoji} {label}
                                                </button>
                                            );
                                        })}
                                    </div>
                                    <div className="text-xs text-emerald-600 mt-1">{t('memory_palace.decorate_credit') || '3D models: KayKit by Kay Lousberg (CC0)'}</div>
                                </div>
                            )}
                            <div>
                                <div className="text-xs font-bold text-emerald-800 mb-1.5">{t('memory_palace.decorate_stamps') || 'Frame stamps (fill the picture frame)'}</div>
                                <div className="flex flex-wrap gap-1.5">
                                    {_MP_STAMPS.map((s) => {
                                        const label = t('memory_palace.stamp_' + s.id) || s.label;
                                        return (
                                            <button type="button" key={s.id} onClick={() => handlePlaceStamp(s)} title={label} aria-label={label}
                                                className="w-9 h-9 flex items-center justify-center rounded-lg text-xl bg-white border border-emerald-300 hover:bg-emerald-100 transition-colors">
                                                {s.e}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                            {(images[current.id] || objects3d[current.id]) && (
                                <div className="mt-2 pt-2 border-t border-emerald-200">
                                    <button type="button" onClick={handleDecorRemove}
                                        title={t('memory_palace.decorate_remove_tooltip') || 'Clear the image and 3D object at this locus'}
                                        className="px-2.5 py-1 rounded-full text-xs font-bold bg-white text-slate-600 border border-slate-300 hover:bg-slate-50 transition-colors">
                                        ✖ {t('memory_palace.decorate_remove') || 'Remove art at this locus'}
                                    </button>
                                </div>
                            )}
                        </>
                    )}
                </div>
            )}
            {!presenting && recall && (
                <div ref={recallPanelRef} onClickCapture={(event) => { recallKeyboardRef.current = event.detail === 0; }} data-palace-recall-panel="true" data-help-key="memory_palace_recall_answer">
            {!finished && recall.choiceFallback && (
                <div className="mt-3 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-3 text-sm text-indigo-950" role="status" data-palace-choice-fallback="true">
                    <p className="font-bold">{t('memory_palace.repeated_answers_heading') || 'Guided self-check for repeated answers'}</p>
                    <p className="mt-1 leading-relaxed">{t('memory_palace.repeated_answers_help') || 'These stops share the same answer. Recall it privately, reveal it, then mark whether you remembered it.'}</p>
                </div>
            )}
            {finished && (
                <div className="mt-3 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3 text-sm text-emerald-900 [&_button]:min-h-[44px] [&_button]:rounded-xl [&_button:focus-visible]:outline [&_button:focus-visible]:outline-2 [&_button:focus-visible]:outline-offset-2" role="status">
                    <span className="font-bold rounded outline-none focus-visible:ring-2 focus-visible:ring-emerald-700" tabIndex={-1} data-recall-focus="true">
                        {_recallSummary(finished)}
                    </span>
                    {' '}· ⏱ {fmtTime(elapsed)} · {(t('memory_palace.recall_points') || '{points} points').replace('{points}', String(finished.points))}
                    {/* Say what kind of evidence this walk produced. A focused review
                        covers less than the palace, and a self-check is the student's
                        own judgement rather than a measured retrieval — presenting
                        either as a full tested result would overclaim. */}
                    {recall.focused && (
                        <div className="mt-1 text-xs text-emerald-800">
                            {(t('memory_palace.recall_scope_note') || 'Focused review: {count} selected stops.').replace('{count}', String(finished.total))}
                        </div>
                    )}
                    {finished.selfRated > 0 && (
                        <div className="mt-1 text-xs text-emerald-800">
                            {(t('memory_palace.self_rated_guidance') || 'These are your own ratings for {count} stops. Try Recall walk to check your answers against the facts.').replace('{count}', String(finished.selfRated))}
                        </div>
                    )}
                    {(() => {
                        const stops = _recallStopsToStrengthen();
                        if (!stops.length) return null;
                        return (
                            <section className="mt-4 rounded-2xl border border-amber-200 bg-white p-3 text-slate-800" aria-label={t('memory_palace.strengthen_heading') || 'Stops to strengthen'}>
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <h3 className="text-sm font-extrabold text-slate-900">{t('memory_palace.strengthen_heading') || 'Stops to strengthen'} <span className="ms-1 rounded-full bg-amber-100 px-2 py-0.5 text-xs text-amber-900">{stops.length}</span></h3>
                                    <button type="button" onClick={() => retryRecall('forward', stops.map((stop) => stop.id))} className="bg-indigo-700 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-800">
                                        {t('memory_palace.practice_selected') || 'Practice these stops'}
                                    </button>
                                </div>
                                <p className="mt-2 text-xs leading-relaxed text-slate-600">{t('memory_palace.strengthen_help') || 'Review the facts and cues below, then try these stops again from memory. Other stops keep their practice records.'}</p>
                                <details className="mt-2 rounded-xl border border-slate-200 bg-slate-50">
                                    <summary className="min-h-[44px] cursor-pointer rounded-xl px-3 py-3 text-xs font-bold text-indigo-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600">{t('memory_palace.review_facts_cues') || 'Review facts and memory cues'}</summary>
                                    <ol className="space-y-2 px-3 pb-3">
                                        {stops.map((stop) => <li key={stop.id} className="min-w-0 rounded-xl border border-slate-200 bg-white p-3">
                                            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
                                                <span className="text-slate-600">{(t('memory_palace.stop_number') || 'Stop {number}').replace('{number}', String(stop.stop))}</span>
                                                <span className="rounded-full bg-amber-50 px-2 py-1 text-amber-900">{stop.reason === 'revealed' ? (t('memory_palace.answer_revealed') || 'Answer revealed') : stop.reason === 'retried' ? (t('memory_palace.needed_retry') || 'Needed another try') : (t('memory_palace.not_yet_recalled') || 'Not yet recalled')}</span>
                                            </div>
                                            <p className="mt-2 break-words font-bold text-slate-900">{stop.label}</p>
                                            {stop.mnemonic && <p className="mt-1 break-words text-xs leading-relaxed text-slate-600">{stop.mnemonic}</p>}
                                        </li>)}
                                    </ol>
                                </details>
                            </section>
                        );
                    })()}
                    {/* Next challenge. Walking the route BACKWARDS (or from a random
                        start) is what separates a route anchored to places from a list
                        rehearsed in order — so it is offered as the step after a walk,
                        not as one more button competing at the start. */}
                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                        <span className="text-xs font-bold text-emerald-800">{t('memory_palace.order_practice') || 'Another way to practice:'}</span>
                        {recall.direction !== 'backward' && (
                            <button
                                type="button"
                                onClick={() => retryRecall('backward')}
                                className="rounded-full border border-emerald-300 bg-white px-2.5 py-1 text-xs font-bold text-emerald-800 transition-colors hover:bg-emerald-100"
                                title={t('memory_palace.order_backward_tip') || 'Walk the same palace from the last locus to the first — proof the content is stored in places, not in list order'}
                            >
                                ↩ {t('memory_palace.order_backward') || 'Backwards'}
                            </button>
                        )}
                        <button
                            type="button"
                            onClick={() => retryRecall('shuffle')}
                            className="rounded-full border border-emerald-300 bg-white px-2.5 py-1 text-xs font-bold text-emerald-800 transition-colors hover:bg-emerald-100"
                            title={t('memory_palace.order_shuffle_tip') || 'Visit the loci in a scrambled order — no running start from the locus before it'}
                        >
                            🔀 {t('memory_palace.order_shuffle') || 'Shuffled'}
                        </button>
                    </div>
                </div>
            )}

            {!finished && current && (
                !current.entry && !_inRecallScope(current.id) ? (
                    <div className="mt-3 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-3 text-sm text-indigo-950" role="status">
                        <p>{t('memory_palace.outside_review') || 'This stop is outside your focused review. Its practice record will stay unchanged.'}</p>
                        <button type="button" onClick={advanceRecall} className="mt-2 min-h-[44px] rounded-xl bg-indigo-700 px-3 py-2 text-xs font-bold text-white hover:bg-indigo-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">
                            {t('memory_palace.return_review') || 'Return to review'}
                        </button>
                    </div>
                ) : current.entry ? (
                    <div className="mt-3 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-3 text-sm text-indigo-950" role="status">
                        <p className="font-bold">{t('memory_palace.recall_entrance_heading') || 'You are at the entrance'}</p>
                        <p className="mt-1 leading-relaxed">{answered > 0 && answered === recallOrderRef.current.length
                            ? (t('memory_palace.recall_entrance_complete') || 'All review stops are complete. Continue to see your results.')
                            : (t('memory_palace.recall_entrance_help') || 'Return to the next unanswered stop in your review. Your recorded responses are kept.')}</p>
                        <button type="button" onClick={advanceRecall} className="mt-3 min-h-[44px] rounded-xl bg-indigo-700 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600">
                            {t('memory_palace.next_review_stop') || 'Continue review'}
                        </button>
                    </div>
                ) : (
                    <div className={`mt-3 rounded-xl px-4 py-3 border transition-colors [&_button]:min-h-[44px] [&_button]:rounded-xl [&_button:focus-visible]:outline [&_button:focus-visible]:outline-2 [&_button:focus-visible]:outline-offset-2 ${wrongFlash ? 'bg-red-50 border-red-300' : 'bg-amber-50 border-amber-200'}`}>
                        <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-amber-800">
                            <span>{(t('memory_palace.review_stop_of') || 'Review stop {idx} of {total}').replace('{idx}', String(recallOrderRef.current.indexOf(current.id) + 1)).replace('{total}', String(recallOrderRef.current.length || current.total))}</span>
                            <span className="rounded-lg border border-amber-200 bg-white px-2 py-1 tabular-nums text-slate-600">{(t('memory_palace.review_frame_number') || 'Palace frame {number}').replace('{number}', String(current.idx))}</span>
                        </div>
                        <h3 className="mb-3 text-sm font-bold text-slate-900">{t('memory_palace.recall_q') || 'What belongs at this locus?'}</h3>
                        {recallResultsRef.current[current.id]?.correct || recallResultsRef.current[current.id]?.revealed || recallResultsRef.current[current.id]?.selfChecked ? (
                            <div className="space-y-3 text-sm text-amber-950">
                                <div className="rounded-xl border border-amber-200 bg-white px-3 py-3" role="status">
                                    <p className="text-xs font-bold leading-relaxed text-amber-800">{_recallResultLabel(recallResultsRef.current[current.id])}</p>
                                    <p className="mt-1 break-words font-bold text-slate-900">{current.label}</p>
                                    {current.mnemonic && <p className="mt-1 break-words leading-relaxed text-slate-600">{current.mnemonic}</p>}
                                    {recallResultsRef.current[current.id]?.revealed && <p className="mt-2 text-xs leading-relaxed text-amber-900">{t('memory_palace.reveal_pause') || 'Take a moment to connect this fact with the cue. Continue when you are ready.'}</p>}
                                </div>
                                <button type="button" onClick={advanceRecall} className="px-4 py-2 bg-indigo-700 text-white font-bold text-xs hover:bg-indigo-800">{t('memory_palace.next_review_stop') || 'Continue review'}</button>
                            </div>
                        ) : recall.mode === 'self' ? (
                            selfRevealId === current.id ? (
                                <div className="space-y-2">
                                    <div className="rounded-lg border border-indigo-200 bg-white px-3 py-2 text-sm text-slate-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-600" tabIndex={-1} data-recall-focus="true" role="status" aria-live="polite">
                                        <span className="font-bold">{current.label}</span>
                                        {current.mnemonic ? <span className="block mt-1 text-xs text-slate-600">💡 {current.mnemonic}</span> : null}
                                    </div>
                                    <p className="text-sm leading-relaxed text-slate-700">{t('memory_palace.self_rate_before_reveal') || 'Before revealing the answer, did you remember it? Rate that first recall.'}</p>
                                    <div role="group" className="flex flex-wrap gap-2" aria-label={t('memory_palace.self_check_result') || 'How well did you remember this locus?'}>
                                        <button type="button"
                                            onClick={() => markSelfCheck(true)}
                                            className="min-h-11 px-4 py-2 rounded-full text-xs font-bold bg-emerald-700 text-white hover:bg-emerald-800 transition-colors"
                                        >
                                            ✓ {t('memory_palace.remembered') || 'I remembered'}
                                        </button>
                                        <button type="button"
                                            onClick={() => markSelfCheck(false)}
                                            className="min-h-11 px-4 py-2 rounded-full text-xs font-bold bg-white text-red-700 border border-red-300 hover:bg-red-50 transition-colors"
                                        >
                                            ↻ {t('memory_palace.missed') || 'I missed it'}
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <button type="button"
                                    onClick={revealSelfCheck}
                                    className="min-h-11 px-4 py-2 rounded-full text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-700 transition-colors"
                                >
                                    👁 {t('memory_palace.reveal_then_rate') || 'Reveal, then rate my recall'}
                                </button>
                            )
                        ) : recall.mode === 'bank' ? (
                            <div className="flex flex-wrap gap-2" data-palace-recall-choices="true">
                                <p className="w-full text-sm leading-relaxed text-slate-700">{t('memory_palace.recall_choice_guidance') || 'Picture the cue at this stop, then choose its answer.'}</p>
                                {recallChoices.map((chip) => (
                                    <button type="button"
                                        key={chip.id}
                                        onClick={() => submitRecallAnswer(chip.label, chip.id)}
                                        className="min-w-0 max-w-full whitespace-normal [overflow-wrap:anywhere] px-3 py-2 rounded-full text-start text-sm leading-relaxed font-bold bg-white text-amber-900 border border-amber-300 hover:bg-amber-100 transition-colors"
                                    >
                                        {chip.label}
                                    </button>
                                ))}
                            </div>
                        ) : (
                            <form className="flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); if (typedAnswer.trim()) submitRecallAnswer(typedAnswer, null); }}>
                                <p className="w-full text-sm leading-relaxed text-slate-700">{t('memory_palace.recall_type_guidance') || 'Type the answer from memory, then press Enter or choose Check.'}</p>
                                <input
                                    type="text"
                                    value={typedAnswer}
                                    onChange={(e) => {
                                        const value = e.target.value;
                                        recallDraftsRef.current.set(current.id, value);
                                        setTypedAnswer(value);
                                    }}
                                    onKeyDown={(e) => {
                                        // Enter may confirm a character before the learner submits their answer.
                                        if (e.key === 'Enter' && (e.nativeEvent.isComposing || e.nativeEvent.keyCode === 229)) e.preventDefault();
                                    }}
                                    placeholder={t('memory_palace.recall_type_placeholder') || 'Type what belongs here…'}
                                    aria-label={t('memory_palace.recall_q') || 'What belongs at this locus?'}
                                    className="min-h-11 min-w-0 basis-48 flex-1 text-base p-2 rounded-lg border border-amber-300 focus:ring-2 focus:ring-amber-400 bg-white"
                                />
                                <button
                                    type="submit"
                                    disabled={!typedAnswer.trim()}
                                    className="min-h-11 px-4 py-2 rounded-lg text-sm font-bold bg-amber-700 text-white hover:bg-amber-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-700 focus-visible:ring-offset-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {t('memory_palace.recall_submit') || 'Check'}
                                </button>
                                <p className="w-full text-xs leading-relaxed text-slate-600">{t('memory_palace.recall_draft_guidance') || 'Your draft stays at this stop during this review.'}</p>
                            </form>
                        )}
                        <div role="status" aria-live="polite" aria-atomic="true" className="mt-2 text-sm font-semibold text-amber-950">
                            {recallResultsRef.current[current.id]?.attempts > 0 && !(recallResultsRef.current[current.id]?.correct || recallResultsRef.current[current.id]?.revealed || recallResultsRef.current[current.id]?.selfChecked)
                                ? <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                                    <span>{t('memory_palace.answer_wrong') || 'Not quite — try again.'}</span>
                                    <span className="rounded-md border border-amber-300 bg-white px-2 py-1 text-xs font-semibold tabular-nums text-amber-900">{(t('memory_palace.recall_attempt') || 'Attempt {number}').replace('{number}', String(recallAttempt))}</span>
                                </div> : ''}
                        </div>
                        {recallHint && (
                            <div className="mt-2 text-sm text-amber-900" role="status" aria-live="polite">
                                💡 <span className="font-bold">{t('memory_palace.picture_this') || 'Picture this:'}</span> {recallHint}
                            </div>
                        )}
                        {recall.mode !== 'self' && !(recallResultsRef.current[current.id]?.correct || recallResultsRef.current[current.id]?.revealed || recallResultsRef.current[current.id]?.selfChecked) && (
                            <div className="mt-3 border-t border-amber-200 pt-3" data-palace-recall-help="true">
                                <p className="text-xs leading-relaxed text-slate-700">{t('memory_palace.recall_help') || 'Stuck? Reveal the answer, study its cue, then continue when you are ready.'}</p>
                                <button type="button" onClick={revealCurrent} className="mt-2 px-3 py-2 text-xs font-bold bg-white text-indigo-800 border border-indigo-300 hover:bg-indigo-50 transition-colors">
                                    {t('memory_palace.recall_reveal') || 'Reveal answer (no points)'}
                                </button>
                            </div>
                        )}
                    </div>
                )
            )}
                </div>
            )}
            <p className={presenting ? 'sr-only' : 'text-xs text-slate-600 italic text-center mt-3'}>
                {t('memory_palace.caption') || 'Method of loci: a practice strategy with strong evidence for remembering ordered material — the effect comes from walking the route repeatedly and picturing each image vividly, not from the tool itself.'}
            </p>
        </div>
    );
};

// Flow geometry belongs to this renderer; host state and actions arrive through deps.
const STYLE_POINTER_EVENTS_NONE = { pointerEvents: 'none' };
const renderFlowShape = (node, isSelected, deps) => { if (deps && typeof deps.t === 'function') _alloW2PropT = deps.t; 
    const { isMapLocked, handleNodeMouseDown, handleNodeClick, isChallengeActive, isTeacherMode, handleDeleteNode, mapContainerRef, setConceptMapNodes, t } = deps;
    const { type, x, y, text, id } = node;
    const strokeColor = isSelected ? "#6366f1" : "#94a3b8";
    const strokeWidth = isSelected ? 3 : 2;
    const onMouseDown = (e) => !isMapLocked && handleNodeMouseDown(e, id);
    const onClick = (e) => handleNodeClick(e, id);
    const onKeyDown = (e) => {
        if (e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey) return;
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleNodeClick(e, id);
            return;
        }
        if ((e.key === 'Delete' || e.key === 'Backspace') && !isChallengeActive && isTeacherMode && !isMapLocked) {
            e.preventDefault();
            e.stopPropagation();
            handleDeleteNode(id);
            return;
        }
        const delta = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
        if (!delta || isMapLocked) return;
        e.preventDefault();
        e.stopPropagation();
        const step = e.shiftKey ? 25 : 10;
        const width = mapContainerRef.current ? mapContainerRef.current.offsetWidth : 800;
        const height = mapContainerRef.current ? mapContainerRef.current.offsetHeight : 600;
        setConceptMapNodes((nodes) => nodes.map((item) => item.id === id ? {
            ...item,
            x: Math.max(0, Math.min(width, item.x + delta[0] * step)),
            y: Math.max(0, Math.min(height, item.y + delta[1] * step))
        } : item));
    };
    const gProps = {
        transform: `translate(${x},${y})`,
        role: 'button',
        tabIndex: 0,
        focusable: 'true',
        'aria-label': text,
        'aria-pressed': isSelected,
        onMouseDown,
        onClick,
        onKeyDown,
        className: `pointer-events-auto ${!isMapLocked ? "cursor-grab active:cursor-grabbing hover:opacity-90" : "cursor-default"} transition-all duration-300 group focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600`,
        key: id
    };
    let shape;
    switch (type) {
        case 'flow-start':
        case 'flow-end':
            shape = (
                <g>
                    <ellipse cx="0" cy="0" rx="60" ry="30" fill="#f0f9ff" stroke={strokeColor} strokeWidth={strokeWidth} />
                    <text x="0" y="5" textAnchor="middle" className="text-xs font-bold pointer-events-none select-none fill-slate-700 font-sans uppercase tracking-wider">{text}</text>
                </g>
            );
            break;
        case 'flow-decision':
            shape = (
                <g>
                    <polygon points="0,-50 60,0 0,50 -60,0" fill="#fefce8" stroke={strokeColor} strokeWidth={strokeWidth} />
                    <foreignObject x="-40" y="-20" width="80" height="40" style={STYLE_POINTER_EVENTS_NONE}>
                         <div className="flex items-center justify-center h-full text-center text-xs font-bold leading-tight select-none text-yellow-900 break-words px-1">
                             {text}
                         </div>
                    </foreignObject>
                </g>
            );
            break;
        case 'flow-note':
            shape = (
                <g>
                    <path d="M-50,-30 L35,-30 L50,-15 L50,30 L-50,30 Z" fill="#fff7ed" stroke={strokeColor} strokeWidth={1} strokeDasharray="4 2"/>
                    <path d="M35,-30 L35,-15 L50,-15" fill="none" stroke={strokeColor} strokeWidth={1} />
                    <foreignObject x="-45" y="-25" width="90" height="50" style={STYLE_POINTER_EVENTS_NONE}>
                         <div className="flex items-center justify-center h-full text-center text-xs text-slate-600 italic select-none px-1">
                             {text}
                         </div>
                    </foreignObject>
                </g>
            );
            break;
        case 'flow-process':
        default:
            shape = (
                <g>
                    <rect x="-75" y="-30" width="150" height="60" rx="6" fill="white" stroke={strokeColor} strokeWidth={strokeWidth} />
                    <foreignObject x="-70" y="-25" width="140" height="50" style={STYLE_POINTER_EVENTS_NONE}>
                         <div className="flex items-center justify-center h-full text-center text-xs font-bold select-none px-1 text-indigo-900 break-words line-clamp-3">
                             {text}
                         </div>
                    </foreignObject>
                </g>
            );
    }
    return (
        <g {...gProps}>
            {shape}
            {!isChallengeActive && isTeacherMode && !isMapLocked && (
               <g
                 aria-hidden="true"
                 focusable="false"
                 className="opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity cursor-pointer"
                 onClick={(e) => { e.stopPropagation(); handleDeleteNode(id); }}
                 transform="translate(45, -35)"
               >
                   <title>{t('concept_map.tooltips.delete_node')}</title>
                   <circle r="12" fill="#ef4444" stroke="white" strokeWidth="1"/>
                   <text textAnchor="middle" dy="3" fill="white" fontSize="10" fontWeight="bold">×</text>
               </g>
            )}
        </g>
    );
  };
const getElbowPath = (sourceNode, targetNode) => {
    if (!sourceNode || !targetNode) return "";
    const startX = sourceNode.x;
    const startY = sourceNode.y + (sourceNode.type === 'flow-decision' ? 50 : 30);
    const endX = targetNode.x;
    const endY = targetNode.y - (targetNode.type === 'flow-decision' ? 50 : 30);
    const midY = (startY + endY) / 2;
    return `M ${startX} ${startY} L ${startX} ${midY} L ${endX} ${midY} L ${endX} ${endY}`;
  };

const renderOutlineContent = (deps) => { if (deps && typeof deps.t === 'function') _alloW2PropT = deps.t; 
  const tr = (key, fallback) => organizerReviewText(deps.t, key, fallback);
  const resource = deps.generatedContent;
  if (!resource?.data) return renderOutlineContentCore(deps);
  const data = normalizeVisualOrganizerData(resource.data);
  const type = data.structureType;
  const remote = deps.liveOrganizer;
  const live = !deps.isTeacherMode && remote?.activityId && String(remote.resourceId || '') === String(resource.id || '');
  if (!deps.isTeacherMode && deps.activeSessionCode) {
    // A prior local preview or a flag from the preceding diagram must not
    // cover the next diagram while the host processes a stop or switch.
    deps = { ...deps };
    const games = { venn: 'Venn', tchart: 'TChart', cesort: 'CESort', pipeline: 'Pipeline',
      conceptmap: 'ConceptMapSort', outline: 'OutlineSort', fishbone: 'FishboneSort', problemsolution: 'ProblemSolutionSort',
      frayer: 'FrayerSort', seethinkwonder: 'SeeThinkWonderSort', storymap: 'StoryMapSort' };
    for (const [key, name] of Object.entries(games)) {
      deps['is' + name + 'Playing'] = false;
      if (!live || remote.type !== key) deps['isInteractive' + name] = false;
    }
    if (!live || remote.type !== 'reflection') deps.isInteractiveReflection = false;
  }
  const reflectionOpen = deps.isInteractiveReflection || (deps.isReflectionPlaying && (!live || remote.type === 'reflection'));
  const activityFlags = {
    venn: deps.isVennPlaying || (deps.isInteractiveVenn && !deps.isTeacherMode), tchart: deps.isTChartPlaying || (deps.isInteractiveTChart && !deps.isTeacherMode),
    cesort: deps.isCESortPlaying || (deps.isInteractiveCESort && !deps.isTeacherMode), pipeline: deps.isPipelinePlaying || (deps.isInteractivePipeline && !deps.isTeacherMode),
    conceptmap: deps.isConceptMapSortPlaying || (deps.isInteractiveConceptMapSort && !deps.isTeacherMode),
    outline: deps.isOutlineSortPlaying || (deps.isInteractiveOutlineSort && !deps.isTeacherMode),
    fishbone: deps.isFishboneSortPlaying || (deps.isInteractiveFishboneSort && !deps.isTeacherMode),
    problemsolution: deps.isProblemSolutionSortPlaying || (deps.isInteractiveProblemSolutionSort && !deps.isTeacherMode),
    frayer: deps.isFrayerSortPlaying || (deps.isInteractiveFrayerSort && !deps.isTeacherMode),
    seethinkwonder: deps.isSeeThinkWonderSortPlaying || (deps.isInteractiveSeeThinkWonderSort && !deps.isTeacherMode),
    storymap: deps.isStoryMapSortPlaying || (deps.isInteractiveStoryMapSort && !deps.isTeacherMode),
  };
  const reflection = () => React.createElement(OrganizerReflectionBoard, {
    resource: { ...resource, data }, learnerId: deps.organizerLearnerId, sessionCode: deps.activeSessionCode,
    activityId: live && remote.type === 'reflection' ? remote.activityId : null,
    isTeacherMode: deps.isTeacherMode, submissionMethod: deps.reflectionSubmissionMethod, reflectionRequest: deps.organizerReflectionRequest, onSubmit: deps.handleSubmitOrganizerReflection,
    onClose: reflectionOpen ? deps.closeReflection : null, t: deps.t,
  });
  const receipt = child => {
    const retryAt = Array.isArray(remote.retryUids) && remote.retryUids.includes(deps.organizerLearnerId) ? remote.retryAt : '';
    const activityKey = remote.activityId + '|' + (retryAt || '');
    return React.createElement(OrganizerMountReceipt, {
    key: activityKey, activityKey,
    onReady: () => deps.handleInteractiveOrganizerReady?.(remote.activityId),
    onFailed: () => deps.handleInteractiveOrganizerFailed?.(remote.activityId),
  }, child); };
  if (reflectionOpen) return live && remote.type === 'reflection' ? receipt(reflection()) : reflection();
  const diagram = renderOutlineContentCore(deps);
  if (live && activityFlags[remote.type]) return receipt(diagram);
  if (Object.values(activityFlags).some(Boolean)) return diagram;
  const readiness = deps.getLiveOrganizerReadiness?.('reflection', { ...resource, data }) || { ok: true };
  const reflectionLive = deps.isTeacherMode && deps.activeSessionCode && deps.interactiveOrganizerSync?.type === 'reflection' && deps.interactiveOrganizerSync?.status === 'live';
  return <>
    {diagram}
    <section data-view-renderer="true" aria-label={tr("reflection_controls_aria", "Reflection activity controls")} className="mx-auto my-4 max-w-5xl rounded-xl border border-indigo-200 bg-indigo-50 p-4">
      <p className="text-sm text-indigo-950">{_alloW2T("renderers.ui.use_the_diagram_to_explain_your", "Use the diagram to explain your thinking. Written reflections allow more than one supported answer.")}</p>
      <div className="mt-3 flex flex-wrap gap-3">
        {type !== 'KWL Chart' && <button type="button" disabled={!readiness.ok} onClick={() => deps.setIsReflectionPlaying?.(true)} className="min-h-11 rounded-lg border border-indigo-700 bg-white px-4 font-bold text-indigo-800 disabled:opacity-50">{tr("practice_reflection","Practice reflection")}</button>}
        {deps.isTeacherMode && deps.activeSessionCode && <button type="button" disabled={!readiness.ok || deps.interactiveOrganizerSync?.status === 'starting'} onClick={() => deps.broadcastInteractiveOrganizer?.('reflection')} className="min-h-11 rounded-lg bg-indigo-700 px-4 font-bold text-white disabled:opacity-50">{deps.interactiveOrganizerSync?.type === 'reflection' && deps.interactiveOrganizerSync?.status === 'starting' ? tr("starting_reflection","Starting reflection…") : tr("start_reflection","Start reflection for students")}</button>}
        {reflectionLive && <button type="button" onClick={() => deps.broadcastInteractiveOrganizer?.(null)} className="min-h-11 rounded-lg border border-red-700 bg-white px-4 font-bold text-red-800">{tr("stop_reflection","Stop reflection for students")}</button>}
      </div>
      {!readiness.ok && <p role="status" className="mt-2 text-sm">{readiness.message}</p>}
      {deps.interactiveOrganizerSync?.type === 'reflection' && <p role="status" className="mt-2 text-sm">{reflectionLive ? tr("reflection_live","Reflection is live for students.") : deps.interactiveOrganizerSync?.status === 'error' ? _alloW2T("renderers.ui.the_reflection_did_not_start_check", "The reflection did not start. Check the session connection and try again.") : ''}</p>}
    </section>
    {type === 'KWL Chart' && reflection()}
  </>;
};

const renderInteractiveMap = (deps) => { if (deps && typeof deps.t === 'function') _alloW2PropT = deps.t; 
  const { ConfettiExplosion, STYLE_TEXT_SHADOW_WHITE, VENN_ZONES, activeChallengeMode, challengeFeedback, challengeModeType, generatedContent, isChallengeActive, isCheckingChallenge, isProcessing, isTeacherMode, letterSpacing, nodeInputText, isMapLocked, connectingSourceId, conceptMapNodes, conceptMapEdges, draggedNodeId, setChallengeModeType, setConnectingSourceId, setIsInteractiveMap, setIsInteractiveVenn, setNodeInputText, mapContainerRef, addToast, handleAddManualNode, handleAutoLayout, handleCheckChallengeRouter, handleClearEdges, handleCreateChallenge, handleDeleteEdge, handleDeleteNode, handleExitChallenge, handleNodeClick, handleNodeMouseDown, handleResetLayout, handleRetryChallenge, handleSetIsConceptMapReadyToFalse, handleToggleIsMapLocked, setConceptMapNodes, t } = deps;
  const nudgeConceptNode = (node, dx, dy) => {
      if (isMapLocked || !node) return;
      const width = mapContainerRef.current ? mapContainerRef.current.offsetWidth : 800;
      const height = mapContainerRef.current ? mapContainerRef.current.offsetHeight : 600;
      const nextX = Math.max(0, Math.min(width, (Number(node.x) || 0) + dx));
      const nextY = Math.max(0, Math.min(height, (Number(node.y) || 0) + dy));
      setConceptMapNodes((nodes) => nodes.map((item) => item.id === node.id ? { ...item, x: nextX, y: nextY } : item));
      try {
          if (typeof window !== 'undefined' && typeof window.alloAnnounce === 'function') {
              window.alloAnnounce((node.text || 'Concept') + ' moved to ' + Math.round(nextX) + ', ' + Math.round(nextY), 'polite');
          }
      } catch (_) {}
  };
  const deleteConceptNodeWithFocus = (nodeId) => {
      const idx = (conceptMapNodes || []).findIndex(n => n.id === nodeId);
      const remaining = (conceptMapNodes || []).filter(n => n.id !== nodeId);
      const nextTarget = remaining[idx] || remaining[idx - 1] || null;
      handleDeleteNode(nodeId);
      try {
          requestAnimationFrame(() => {
              const container = mapContainerRef.current;
              if (!container) return;
              const nextBtn = nextTarget && container.querySelector('[data-concept-map-node="' + String(nextTarget.id).replace(/"/g, '') + '"]');
              if (nextBtn && typeof nextBtn.focus === 'function') nextBtn.focus();
              else if (typeof container.focus === 'function') container.focus();
          });
      } catch (_) {}
  };
  const handleAccessibleNodeKeyDown = (e, node) => {
      if (e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleNodeClick(e, node.id);
          return;
      }
      if ((e.key === 'Delete' || e.key === 'Backspace') && !isChallengeActive && isTeacherMode && !isMapLocked) {
          e.preventDefault();
          e.stopPropagation();
          deleteConceptNodeWithFocus(node.id);
          return;
      }
      const delta = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      if (!delta || isMapLocked) return;
      e.preventDefault();
      e.stopPropagation();
      const step = e.shiftKey ? 25 : 10;
      nudgeConceptNode(node, delta[0] * step, delta[1] * step);
  };
  try { if (window._DEBUG_VIEW_RENDERERS) console.log("[ViewRenderers] renderInteractiveMap fired"); } catch(_) {}
      const isVenn = generatedContent?.data?.structureType === 'Venn Diagram';
      // Tap path for Venn tokens (WCAG 2.5.7): a click on a token selects it
      // (connectingSourceId, the existing selection), then a click on a circle,
      // the overlap or the bank puts it there. Same bank rule as the drag drop.
      const pickedVennToken = isVenn && !isMapLocked && connectingSourceId
          ? (conceptMapNodes || []).find(n => n.id === connectingSourceId && n.type === 'venn-token') || null
          : null;
      const handleVennZoneClick = (e) => {
          if (!pickedVennToken || e.target !== e.currentTarget) return;
          const rect = e.currentTarget.getBoundingClientRect();
          const w = e.currentTarget.offsetWidth || rect.width || 800;
          const h = e.currentTarget.offsetHeight || rect.height || 800;
          let x = Math.max(0, Math.min(w, e.clientX - rect.left));
          let y = Math.max(0, Math.min(h, e.clientY - rect.top));
          const inA = Math.hypot(x - VENN_ZONES.A.x, y - VENN_ZONES.A.y) <= VENN_ZONES.A.r;
          const inB = Math.hypot(x - VENN_ZONES.B.x, y - VENN_ZONES.B.y) <= VENN_ZONES.B.r;
          if (y <= VENN_ZONES.BANK_Y && !inA && !inB) {
              x = 100 + Math.random() * 600;
              y = 530 + Math.random() * 50;
          }
          setConceptMapNodes(prev => prev.map(n => n.id === pickedVennToken.id ? { ...n, x, y } : n));
          setConnectingSourceId(null);
      };
      // With a token picked, a click on another token moves the pick to it
      // (in a Venn, linking two tokens means nothing).
      const activateMapNode = (e, node) => {
          if (pickedVennToken && node.type === 'venn-token' && node.id !== pickedVennToken.id) {
              e.stopPropagation();
              setConnectingSourceId(node.id);
              return;
          }
          handleNodeClick(e, node.id);
      };
      const handleVennResetBoard = () => {
          setConceptMapNodes(prev => prev.map(node => ({
              ...node,
              x: 100 + Math.random() * 600,
              y: 530 + Math.random() * 50
          })));
          addToast(t('concept_map.venn.toast_reset'), "info");
      };
      const handleVennScrambleBank = () => {
          setConceptMapNodes(prev => prev.map(node => {
              if (node.y > 500) {
                  return {
                      ...node,
                      x: 100 + Math.random() * 600,
                      y: 530 + Math.random() * 50
                  };
              }
              return node;
          }));
          addToast(t('concept_map.venn.toast_scramble'), "info");
      };
      _ensureViewRenderersA11yCss();
      return (
          <div data-view-renderer="true" className="flex flex-col gap-4">
              <div className="flex flex-wrap items-center gap-2 bg-slate-50 p-2 rounded-lg border border-slate-400 justify-between min-h-[50px]">
                  {isVenn ? (
                      <div className="flex items-center justify-center w-full gap-4">
                          <button type="button"
                              onClick={handleVennResetBoard}
                              disabled={isMapLocked}
                              className={`flex items-center gap-2 bg-white text-indigo-600 border border-indigo-200 px-4 py-2 rounded-full text-xs font-bold hover:bg-indigo-50 transition-colors shadow-sm ${isMapLocked ? 'opacity-50 cursor-not-allowed' : ''}`}
                          >
                              <RefreshCw size={14} /> {t('concept_map.venn.reset_board')}
                          </button>
                          <button type="button"
                              onClick={handleVennScrambleBank}
                              disabled={isMapLocked}
                              className={`flex items-center gap-2 bg-white text-slate-600 border border-slate-400 px-4 py-2 rounded-full text-xs font-bold hover:bg-slate-50 transition-colors shadow-sm ${isMapLocked ? 'opacity-50 cursor-not-allowed' : ''}`}
                          >
                              <ListOrdered size={14} /> {t('concept_map.venn.scramble_bank')}
                          </button>
                          <div className="w-px h-6 bg-slate-300 mx-2"></div>
                          <button type="button"
                              onClick={() => {
                                  setIsInteractiveMap(false);
                                  setIsInteractiveVenn(false);
                              }}
                              className="flex items-center gap-1 text-slate-600 hover:text-slate-700 px-3 py-1.5 rounded text-xs font-bold hover:bg-slate-100 transition-colors"
                          >
                              <List size={14} /> {t('concept_map.venn.return_list')}
                          </button>
                          <div className="w-px h-6 bg-slate-300 mx-2"></div>
                          <button type="button"
                              onClick={handleToggleIsMapLocked}
                              className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold transition-all shadow-sm ${isMapLocked ? 'bg-green-700 text-white hover:bg-green-700 ring-2 ring-green-200' : 'bg-white text-slate-600 border border-slate-400 hover:text-indigo-600 hover:bg-indigo-50'}`}
                              title={isMapLocked ? t('concept_map.toolbar.unlock_tooltip') : t('concept_map.toolbar.lock_tooltip')}
                          >
                              {isMapLocked ? <Lock size={14} /> : <Unlock size={14} />}
                              {isMapLocked ? t('concept_map.toolbar.locked_label') : t('concept_map.toolbar.unlocked_label')}
                          </button>
                      </div>
                  ) : (
                      <>
                          <div className="flex items-center gap-2">
                            {!isChallengeActive && (
                                <>
                                    <button type="button"
                                        onClick={handleSetIsConceptMapReadyToFalse}
                                        disabled={isMapLocked}
                                        className={`flex items-center gap-1 text-slate-600 hover:text-indigo-600 px-3 py-1.5 rounded text-xs font-bold hover:bg-indigo-50 transition-colors border border-transparent hover:border-indigo-200 ${isMapLocked ? 'opacity-50 cursor-not-allowed' : ''}`}
                                        title={t('concept_map.toolbar.return_setup_tooltip')}
                                        aria-label={t('concept_map.toolbar.return_setup_tooltip')}
                                    >
                                        <List size={14} /> <span className="hidden sm:inline">{t('concept_map.toolbar.edit_list')}</span>
                                    </button>
                                    <div className="w-px h-6 bg-slate-300 mx-1 hidden sm:block"></div>
                                </>
                            )}
                            <input aria-label={t('common.enter_node_input_text')}
                                type="text"
                                value={nodeInputText}
                                onChange={(e) => setNodeInputText(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && !e.isComposing && !e.nativeEvent?.isComposing && e.keyCode !== 229 && !e.ctrlKey && !e.metaKey && !e.altKey && !isChallengeActive && !isMapLocked && handleAddManualNode()}
                                placeholder={t('concept_map.toolbar.add_placeholder')}
                                className={`text-xs p-2 rounded border border-slate-400 focus:ring-2 focus:ring-indigo-500 w-32 sm:w-48 disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-slate-100 ${isMapLocked ? 'cursor-not-allowed' : ''}`}
                                disabled={isChallengeActive || isMapLocked}
                            />
                            <button type="button" aria-label={t('common.add')}
                                onClick={handleAddManualNode}
                                disabled={!nodeInputText.trim() || isChallengeActive || isMapLocked}
                                className="bg-indigo-600 text-white px-3 py-1.5 rounded text-xs font-bold hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"
                            >
                                <Plus size={14} /> <span className="hidden sm:inline">{t('concept_map.toolbar.add_concept')}</span>
                            </button>
                            <div className="w-px h-6 bg-slate-300 mx-1 hidden sm:block"></div>
                            <button type="button"
                                onClick={handleResetLayout}
                                disabled={isMapLocked}
                                className={`flex items-center gap-1 text-slate-600 hover:text-indigo-600 px-3 py-1.5 rounded text-xs font-bold hover:bg-indigo-50 transition-colors ${isMapLocked ? 'opacity-50 cursor-not-allowed' : ''}`}
                                title={t('concept_map.toolbar.scramble_tooltip')}
                                aria-label={t('concept_map.toolbar.scramble_tooltip')}
                            >
                                <RefreshCw size={14} /> <span className="hidden sm:inline">{t('concept_map.toolbar.scramble')}</span>
                            </button>
                            {!isChallengeActive && (() => {
                                const autoLayoutAiOff = typeof window !== 'undefined' && typeof window.__alloAiAvailable === 'function' && window.__alloAiAvailable('text') === false;
                                const autoLayoutTitle = autoLayoutAiOff
                                    ? ((t && t('sidebar.needs_ai_setup')) || 'Needs AI setup')
                                    : t('concept_map.toolbar.auto_layout_tooltip');
                                return (
                                    <button type="button"
                                        onClick={() => handleAutoLayout()}
                                        disabled={isProcessing || isMapLocked || autoLayoutAiOff}
                                        className="flex items-center gap-1 text-indigo-600 hover:text-indigo-800 bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded text-xs font-bold transition-colors disabled:opacity-50 disabled:cursor-not-allowed border border-indigo-100"
                                        title={autoLayoutTitle}
                                        aria-label={autoLayoutTitle}
                                    >
                                        {isProcessing ? <RefreshCw size={14} className="animate-spin motion-reduce:animate-none"/> : <Sparkles size={14} />}
                                        <span className="hidden sm:inline">{t('concept_map.toolbar.auto_layout')}</span>
                                    </button>
                                );
                            })()}
                            {!isChallengeActive && (
                                <button type="button"
                                    onClick={handleClearEdges}
                                    disabled={isMapLocked}
                                    className={`flex items-center gap-1 text-slate-600 hover:text-red-500 px-3 py-1.5 rounded text-xs font-bold hover:bg-red-50 transition-colors ${isMapLocked ? 'opacity-50 cursor-not-allowed' : ''}`}
                                    title={t('concept_map.toolbar.clear_links_tooltip')}
                                    aria-label={t('concept_map.toolbar.clear_links_tooltip')}
                                >
                                    <Unplug size={14} /> <span className="hidden sm:inline">{t('concept_map.toolbar.clear_links')}</span>
                                </button>
                            )}
                            <div className="w-px h-6 bg-slate-300 mx-2"></div>
                            <button type="button"
                                onClick={handleToggleIsMapLocked}
                                className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold transition-all shadow-sm ${isMapLocked ? 'bg-green-700 text-white hover:bg-green-700 ring-2 ring-green-200' : 'bg-white text-slate-600 border border-slate-400 hover:text-indigo-600 hover:bg-indigo-50'}`}
                                title={isMapLocked ? t('concept_map.toolbar.unlock_tooltip') : t('concept_map.toolbar.lock_tooltip')}
                                aria-label={isMapLocked ? t('concept_map.toolbar.unlock_tooltip') : t('concept_map.toolbar.lock_tooltip')}
                                aria-pressed={!!isMapLocked}
                            >
                                {isMapLocked ? <Lock size={14} /> : <Unlock size={14} />}
                                {isMapLocked ? t('concept_map.toolbar.locked_label') : t('concept_map.toolbar.unlocked_label')}
                            </button>
                            <button type="button"
                                onClick={() => openConceptMap3D({
                                    nodes: conceptMapNodes, edges: conceptMapEdges,
                                    structureType: generatedContent?.data?.structureType,
                                    title: generatedContent?.data?.main || generatedContent?.title || '',
                                    arrangement: (isTeacherMode ? generatedContent?.data : organizerDataWithLearnerWork(generatedContent?.data, deps.organizerLearnerWork))?.conceptSpaceLive,
                                    onArrangementChange: typeof deps.handleConceptSpacePersist === 'function' ? ((arr) => deps.handleConceptSpacePersist(arr, 'conceptSpaceLive', generatedContent?.id)) : undefined,
                                    canReset: !!isTeacherMode,
                                    t, addToast
                                })}
                                className="flex items-center gap-1 bg-white text-indigo-600 border border-indigo-200 hover:bg-indigo-50 px-3 py-1.5 rounded-full text-xs font-bold transition-colors shadow-sm"
                                title={t('concept_map.toolbar.view_3d_tooltip') || 'See this concept map as an orbitable 3D view (depth = strand)'}
                                aria-label={t('concept_map.toolbar.view_3d_tooltip') || 'View in 3D'}
                            >
                                🧊 <span className="hidden sm:inline">{t('concept_map.toolbar.view_3d') || 'View in 3D'}</span>
                            </button>
                          </div>
                          <div className="flex items-center gap-2 border-s border-slate-300 ps-2">
                              {!isChallengeActive && isTeacherMode ? (
                                  <>
                                      <select aria-label={t('common.selection')}
                                          value={challengeModeType}
                                          onChange={(e) => setChallengeModeType(e.target.value)}
                                          disabled={isMapLocked}
                                          className={`text-xs font-bold text-slate-600 bg-white border border-slate-400 rounded-lg px-2 py-1.5 focus:ring-2 focus:ring-yellow-400 cursor-pointer shadow-sm ${isMapLocked ? 'opacity-50 cursor-not-allowed' : ''}`}
                                          title={t('concept_map.tooltips.select_grading')}
                                      >
                                          <option value="strict">{t('concept_map.challenge.strict_mode')}</option>
                                          <option value="ai">{t('concept_map.challenge.ai_mode')}</option>
                                      </select>
                                      <button type="button"
                                          onClick={handleCreateChallenge}
                                          disabled={isMapLocked}
                                          className={`flex items-center gap-1 bg-yellow-700 hover:bg-yellow-800 text-white px-3 py-1.5 rounded text-xs font-bold transition-colors shadow-sm ${isMapLocked ? 'opacity-50 cursor-not-allowed' : ''}`}
                                          title={t('concept_map.tooltips.convert_challenge')}
                                          aria-label={t('concept_map.tooltips.convert_challenge')}
                                      >
                                          <Gamepad2 size={14} /> {t('concept_map.challenge.create')}
                                      </button>
                                  </>
                              ) : isChallengeActive ? (
                                  <>
                                      <div className="flex items-center gap-2">
                                          {challengeFeedback && (
                                              activeChallengeMode === 'strict' ? (
                                                  <span className={`text-xs font-black px-2 py-1 rounded ${challengeFeedback.score >= 90 ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>{_alloW2T("renderers.ui.score", "Score:")} {challengeFeedback.score}%
                                                  </span>
                                              ) : (
                                                  <div className="flex flex-col items-end gap-1 max-w-[250px]">
                                                       <span className={`text-xs font-black px-2 py-1 rounded ${challengeFeedback.score >= 90 ? 'bg-green-100 text-green-700' : challengeFeedback.score >= 70 ? 'bg-yellow-100 text-yellow-800' : 'bg-orange-100 text-orange-700'}`}>{_alloW2T("renderers.ui.ai_score", "AI Score:")} {challengeFeedback.score}%
                                                       </span>
                                                       {challengeFeedback.feedbackText && (
                                                           <div className="text-xs text-slate-600 italic text-end leading-tight bg-white/80 p-1.5 rounded border border-slate-400 shadow-sm animate-in motion-reduce:animate-none slide-in-from-right-2">
                                                               {challengeFeedback.feedbackText}
                                                           </div>
                                                       )}
                                                  </div>
                                              )
                                          )}
                                          <button type="button"
                                              onClick={handleRetryChallenge}
                                              className="flex items-center gap-1 bg-white text-slate-600 hover:text-indigo-600 border border-slate-400 hover:border-indigo-600 px-3 py-1.5 rounded text-xs font-bold transition-colors shadow-sm"
                                              title={t('concept_map.challenge.retry_tooltip')}
                                              aria-label={t('concept_map.challenge.retry_tooltip')}
                                          >
                                              <RefreshCw size={14} />
                                              <span className="hidden sm:inline">{t('concept_map.challenge.retry')}</span>
                                          </button>
                                          <button type="button"
                                              onClick={handleCheckChallengeRouter}
                                              disabled={isCheckingChallenge}
                                              className="flex items-center gap-1 bg-green-700 hover:bg-green-800 text-white px-3 py-1.5 rounded text-xs font-bold transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                                          >
                                              {isCheckingChallenge ? <RefreshCw size={14} className="animate-spin motion-reduce:animate-none"/> : <CheckCircle2 size={14} />}
                                              {isCheckingChallenge ? t('concept_map.challenge.checking') : t('concept_map.challenge.check')}
                                          </button>
                                          {isTeacherMode && (
                                              <button type="button"
                                                  onClick={handleExitChallenge}
                                                  className="flex items-center justify-center bg-slate-100 hover:bg-red-100 text-slate-600 hover:text-red-700 border border-slate-400 hover:border-red-200 w-8 h-8 rounded-full transition-colors"
                                                  title={t('concept_map.challenge.exit')}
                                                  aria-label={t('concept_map.challenge.exit')}
                                              >
                                                  <X size={16} />
                                              </button>
                                          )}
                                      </div>
                                  </>
                              ) : null}
                          </div>
                      </>
                  )}
              </div>
              <div
                  ref={mapContainerRef}
                  className={`relative w-full ${isVenn ? 'h-[800px]' : 'h-[75vh] min-h-[600px]'} bg-white border border-slate-400 rounded-xl overflow-hidden shadow-inner select-none mb-6 ${isMapLocked ? 'cursor-default' : 'cursor-crosshair'} ${isChallengeActive ? 'ring-4 ring-yellow-100' : ''}`}
                  onMouseDown={(e) => { if(e.target === e.currentTarget && !isMapLocked && !pickedVennToken) setConnectingSourceId(null); }}
                  onClick={pickedVennToken ? handleVennZoneClick : undefined}
              >
                  {/* Staggered entrance — nodes fade in on mount (opacity only, so the centring
                      transform is untouched), echoing the static KeyConceptMapView's draw-in. Class-
                      based so prefers-reduced-motion can disable it (an inline animation can't be
                      overridden by a media query); the per-node stagger delay is set inline below. */}
                  <style>{`
                      @keyframes vo-node-in { from { opacity: 0; } to { opacity: 1; } }
                      .vo-node-anim { animation: vo-node-in 0.35s ease-out both; }
                      [data-view-renderer="true"] :where(button,a,summary,[role="button"],input,select,textarea,label){touch-action:manipulation}
                      @media (forced-colors: active) { [data-view-renderer="true"] :focus-visible { outline: 2px solid Highlight !important; outline-offset: 2px !important; } }
                      @media (prefers-reduced-motion: reduce) { .vo-node-anim { animation: none; } [data-view-renderer="true"], [data-view-renderer="true"] * { animation-duration: .01ms !important; animation-iteration-count: 1 !important; transition-duration: .01ms !important; scroll-behavior: auto !important; } }
                  `}</style>
                  {!isMapLocked && <div className="absolute inset-0 bg-dot-pattern pointer-events-none z-0"></div>}
                  {/* Cause & Effect zone backgrounds */}
                  {generatedContent?.data?.structureType === 'Cause and Effect' && (
                      <div className="absolute inset-0 pointer-events-none z-0 flex">
                          <div data-vr-border-e="2" className="w-1/2 h-full bg-gradient-to-br from-orange-50/80 to-orange-100/40 border-e-2 border-dashed border-orange-200">
                              <div data-vr-start-4="true" className="absolute top-3 text-orange-700 text-xs font-black uppercase tracking-widest flex items-center gap-1.5">
                                  <div className="w-2.5 h-2.5 rounded-full bg-orange-300"></div>{_alloW2T("renderers.ui.causes", "CAUSES")}</div>
                          </div>
                          <div className="w-1/2 h-full bg-gradient-to-bl from-teal-50/80 to-teal-100/40">
                              <div data-vr-end-4="true" className="absolute top-3 text-teal-700 text-xs font-black uppercase tracking-widest flex items-center gap-1.5">{_alloW2T("renderers.ui.effects", "EFFECTS")}<div className="w-2.5 h-2.5 rounded-full bg-teal-300"></div>
                              </div>
                          </div>
                          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-slate-600">
                              <svg aria-hidden="true" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="animate-pulse motion-reduce:animate-none rtl:rotate-180">
                                  <path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>
                              </svg>
                          </div>
                      </div>
                  )}
                  {/* Problem Solution zone backgrounds */}
                  {generatedContent?.data?.structureType === 'Problem Solution' && (
                      <div className="absolute inset-0 pointer-events-none z-0 flex flex-col">
                          <div className="h-[20%] w-full bg-gradient-to-b from-red-50/70 to-transparent border-b-2 border-dashed border-red-200">
                              <div className="absolute top-3 left-4 text-red-600 text-xs font-black uppercase tracking-widest flex items-center gap-1.5">
                                  <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>{_alloW2T("renderers.ui.problem", "PROBLEM")}</div>
                          </div>
                          <div className="flex-grow w-full bg-gradient-to-b from-transparent via-green-50/30 to-transparent">
                              <div className="absolute top-[22%] left-4 text-green-700 text-xs font-black uppercase tracking-widest flex items-center gap-1.5">
                                  <div className="w-2.5 h-2.5 rounded-sm bg-green-300 rotate-45"></div>{_alloW2T("renderers.ui.solutions", "SOLUTIONS")}</div>
                          </div>
                          <div className="h-[25%] w-full bg-gradient-to-t from-blue-50/60 to-transparent border-t-2 border-dashed border-blue-200">
                              <div className="absolute bottom-3 left-4 text-blue-700 text-xs font-black uppercase tracking-widest flex items-center gap-1.5">
                                  <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>{_alloW2T("renderers.ui.outcome", "OUTCOME")}</div>
                          </div>
                      </div>
                  )}
                  <svg className="absolute inset-0 w-full h-full pointer-events-none z-0" aria-hidden={isVenn ? true : undefined}>
                      {isVenn ? (
                          <g>
                              <defs>
                                  <linearGradient id="vennGradientA" x1="0%" y1="0%" x2="100%" y2="100%">
                                      <stop offset="0%" stopColor="rgba(244, 63, 94, 0.15)" />
                                      <stop offset="100%" stopColor="rgba(244, 63, 94, 0.05)" />
                                  </linearGradient>
                                  <linearGradient id="vennGradientB" x1="0%" y1="0%" x2="100%" y2="100%">
                                      <stop offset="0%" stopColor="rgba(59, 130, 246, 0.15)" />
                                      <stop offset="100%" stopColor="rgba(59, 130, 246, 0.05)" />
                                  </linearGradient>
                                  <radialGradient id="vennGradientShared" cx="50%" cy="50%" r="50%">
                                      <stop offset="0%" stopColor="rgba(168, 85, 247, 0.2)" />
                                      <stop offset="100%" stopColor="rgba(168, 85, 247, 0)" />
                                  </radialGradient>
                                  <filter id="vennShadow" x="-20%" y="-20%" width="140%" height="140%">
                                      <feDropShadow dx="0" dy="4" stdDeviation="6" floodColor="rgba(0,0,0,0.08)"/>
                                  </filter>
                              </defs>
                              <circle
                                  cx={VENN_ZONES.A.x}
                                  cy={VENN_ZONES.A.y}
                                  r={VENN_ZONES.A.r}
                                  fill="url(#vennGradientA)"
                                  stroke="#fda4af"
                                  strokeWidth="3"
                                  filter="url(#vennShadow)"
                              />
                              <text x="170" y="100" textAnchor="middle" fill="#be123c" fontSize="18" fontWeight="900" opacity="0.9" style={STYLE_TEXT_SHADOW_WHITE}>
                                  {generatedContent?.data.branches?.[0]?.title || _alloW2T("renderers.ui.set_a", "Set A")}
                              </text>
                              <circle
                                  cx={VENN_ZONES.B.x}
                                  cy={VENN_ZONES.B.y}
                                  r={VENN_ZONES.B.r}
                                  fill="url(#vennGradientB)"
                                  stroke="#93c5fd"
                                  strokeWidth="3"
                                  filter="url(#vennShadow)"
                              />
                              <text x="630" y="100" textAnchor="middle" fill="#1d4ed8" fontSize="18" fontWeight="900" opacity="0.9" style={STYLE_TEXT_SHADOW_WHITE}>
                                  {generatedContent?.data.branches?.[1]?.title || _alloW2T("renderers.ui.set_b", "Set B")}
                              </text>
                              <circle cx="400" cy="250" r="100" fill="url(#vennGradientShared)" />
                              <text x="400" y="250" textAnchor="middle" fill="#6b21a8" fontSize="14" fontWeight="bold" opacity="0.8" style={{ textShadow: '0 1px 2px rgba(255,255,255,0.8)' }}>
                                  {generatedContent?.data.branches?.[2]?.title || _alloW2T("renderers.ui.shared", "Shared")}
                              </text>
                              <line x1="0" y1="500" x2="100%" y2="500" stroke="#cbd5e1" strokeWidth="2" strokeDasharray="6,6" />
                              <text x="40" y="525" fill="#94a3b8" fontSize="12" fontWeight="bold" letterSpacing="1">{t('concept_map.venn.item_bank')}</text>
                          </g>
                      ) : (
                          (challengeFeedback ? (challengeFeedback.checkedEdges || []) : (conceptMapEdges || [])).map(edge => {
                              const fromNode = conceptMapNodes.find(n => n.id === edge.fromId);
                              const toNode = conceptMapNodes.find(n => n.id === edge.toId);
                              if (!fromNode || !toNode) return null;
                              // Neutral structural connectors use a soft indigo tuned to the
                              // concept map's connector colour (key_concept_map_source.jsx) so
                              // the interactive canvas and the static map read as one system.
                              // Semantic status (correct=green / incorrect=red) and dashed-
                              // tentative (slate) intentionally override this just below.
                              let strokeColor = "#818cf8";
                              let strokeWidth = "2";
                              if (edge.status === 'correct') {
                                  strokeColor = "#22c55e";
                                  strokeWidth = "4";
                              } else if (edge.status === 'incorrect') {
                                  strokeColor = "#ef4444";
                                  strokeWidth = "3";
                              }
                              const isFlowChart = fromNode.type && fromNode.type.startsWith('flow-');
                              const pathD = isFlowChart ? getElbowPath(fromNode, toNode) : null;
                              // Non-flow edges curve like the static KeyConceptMapView (horizontal-pull
                              // cubic Bézier): control points pull to the midpoint x, so edges that spread
                              // across (root→branches) read as graceful S-curves, while near-vertical edges
                              // (branch→item) stay almost straight. Anchored at node centres (same points
                              // the old straight lines used). Flow charts keep their right-angle elbows.
                              const _emidX = (fromNode.x + toNode.x) / 2;
                              const curvePathD = `M ${fromNode.x} ${fromNode.y} C ${_emidX} ${fromNode.y}, ${_emidX} ${toNode.y}, ${toNode.x} ${toNode.y}`;
                              return (
                                  <g
                                    key={edge.id}
                                    role={!isMapLocked ? "button" : undefined}
                                    tabIndex={!isMapLocked ? 0 : undefined}
                                    focusable={!isMapLocked ? "true" : "false"}
                                    aria-label={!isMapLocked ? (t('concept_map.tooltips.delete_edge') || 'Delete connection') + ': ' + fromNode.text + (" " + _alloW2T("renderers.ui.to", "to") + " ") + toNode.text : undefined}
                                    className={!isMapLocked ? "pointer-events-auto cursor-pointer hover:opacity-70 group focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600" : ""}
                                    onClick={() => !isMapLocked && handleDeleteEdge(edge.id)}
                                    onKeyDown={(e) => { if (!isMapLocked && !e.isComposing && !e.nativeEvent?.isComposing && e.keyCode !== 229 && !e.ctrlKey && !e.metaKey && !e.altKey && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); e.stopPropagation(); handleDeleteEdge(edge.id); } }}
                                  >
                                      <title>{t('concept_map.tooltips.delete_edge')}</title>
                                      {isFlowChart ? (
                                          <>
                                            <path d={pathD} stroke="transparent" strokeWidth="24" fill="none" />
                                            <path
                                                d={pathD}
                                                stroke={strokeColor}
                                                strokeWidth={strokeWidth}
                                                fill="none"
                                                strokeOpacity={edge.status ? "1" : "0.6"}
                                                strokeDasharray={edge.status === 'incorrect' || edge.style === 'dashed' ? "5,5" : "none"}
                                                markerEnd="url(#arrowhead)"
                                            />
                                          </>
                                      ) : (
                                          <>
                                            <path d={curvePathD} stroke="transparent" strokeWidth="24" fill="none" />
                                            {/* Soft colour halo beneath accent-coded concept-map edges — echoes the
                                                static KeyConceptMapView's glowing curves. Scoped to edges that carry an
                                                accent (concept maps) with no status, so flow / feedback edges stay crisp. */}
                                            {edge.color && !edge.status && (
                                                <path
                                                    d={curvePathD}
                                                    stroke={edge.color}
                                                    strokeWidth="6"
                                                    fill="none"
                                                    strokeOpacity="0.18"
                                                    strokeLinecap="round"
                                                    filter="url(#vo-edge-glow)"
                                                />
                                            )}
                                            <path
                                                d={curvePathD}
                                                stroke={edge.style === 'dashed' ? '#94a3b8' : (edge.status ? strokeColor : (edge.color || strokeColor))}
                                                strokeWidth={strokeWidth}
                                                fill="none"
                                                strokeOpacity={edge.status ? "1" : "0.6"}
                                                strokeLinecap="round"
                                                strokeDasharray={edge.status === 'incorrect' || edge.style === 'dashed' ? "5,5" : "none"}
                                                markerEnd={(fromNode.type?.startsWith('cause-') || fromNode.type?.startsWith('ce-') || fromNode.type?.startsWith('ps-') || fromNode.type?.startsWith('chain-')) ? 'url(#arrowhead)' : undefined}
                                            />
                                          </>
                                      )}
                                      {!isChallengeActive && !isMapLocked && (
                                          <g className="opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity">
                                              <circle cx={(fromNode.x + toNode.x)/2} cy={(fromNode.y + toNode.y)/2} r="8" fill="#ef4444" />
                                              <text x={(fromNode.x + toNode.x)/2} y={(fromNode.y + toNode.y)/2} dy="3" textAnchor="middle" fill="white" fontSize="10" fontWeight="bold">×</text>
                                          </g>
                                      )}
                                  </g>
                              );
                          })
                      )}
                      <defs>
                          <filter id="vo-edge-glow" x="-50%" y="-50%" width="200%" height="200%">
                              <feGaussianBlur stdDeviation="2" />
                          </filter>
                          <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
                              <polygon points="0 0, 10 3.5, 0 7" fill="#818cf8" />
                          </marker>
                      </defs>
                      {!isVenn && (conceptMapNodes || [])
                        .filter(node => node.type && node.type.startsWith('flow-'))
                        .map(node => <React.Fragment key={node.id}>{renderFlowShape(node, connectingSourceId === node.id, deps)}</React.Fragment>)
                      }
                      {!isVenn && connectingSourceId && (
                          <rect x="0" y="0" width="100%" height="100%" fill="rgba(99, 102, 241, 0.05)" className="pointer-events-none animate-pulse motion-reduce:animate-none" />
                      )}
                  </svg>
                  {(conceptMapNodes || [])
                    .filter(node => !node.type || !node.type.startsWith('flow-'))
                    .map((node, _nodeIdx) => (
                      <div
                          key={node.id}
                          style={{
                              left: node.x,
                              top: node.y,
                              transform: 'translate(-50%, -50%)',
                              transition: draggedNodeId === node.id ? 'none' : 'left 0.3s ease-out, top 0.3s ease-out, transform 0.2s ease-out',
                              // The concept-map centre node gets the static KeyConceptMapView bubble's
                              // radial gradient + glow, so the two renderings of the hub read the same.
                              ...(node.type === 'main' ? {
                                  background: 'radial-gradient(circle at 30% 30%, #818cf8 0%, #6366f1 45%, #4338ca 100%)',
                                  boxShadow: '0 0 45px rgba(99,102,241,0.4), 0 8px 24px rgba(67,56,202,0.22), inset 0 -8px 24px rgba(30,27,75,0.22)'
                              } : {}),
                              // Per-node entrance stagger (bounded by % so a late-added node never waits
                              // long). Pairs with the .vo-node-anim class + keyframe above.
                              animationDelay: ((_nodeIdx % 10) * 35) + 'ms'
                          }}
                          className={`
                              vo-node-anim absolute z-10 flex items-center justify-center text-center font-bold shadow-md group
                              ${!isMapLocked ? 'cursor-grab active:cursor-grabbing' : 'cursor-default'}
                              ${node.type === 'main' ? 'text-white w-40 h-40 rounded-full border-4 border-white text-sm transition-all' :
                                node.type === 'branch' ? `bg-white text-${node.colorVariant || 'indigo'}-900 w-32 h-32 rounded-full border-2 border-${node.colorVariant || 'indigo'}-300 text-xs shadow-sm transition-all hover:shadow-md` :
                                node.type === 'venn-token' ? `bg-${node.colorVariant || 'slate'}-50 text-slate-800 px-4 py-2 rounded-xl border-b-4 border-${node.colorVariant || 'slate'}-200 text-xs hover:border-${node.colorVariant || 'slate'}-400 shadow-sm min-w-[80px] max-w-[150px] hover:scale-105 hover:shadow-lg hover:-translate-y-1 active:border-b-0 active:translate-y-0 transition-all` :
                                node.type === 'flow-start' || node.type === 'flow-end' ? 'bg-slate-800 text-white px-6 py-3 rounded-full border-2 border-slate-600 text-xs uppercase tracking-wider' :
                                node.type === 'flow-process' ? 'bg-white text-indigo-900 w-48 h-20 rounded-lg border-2 border-indigo-200 text-xs shadow-sm flex items-center justify-center px-4' :
                                node.type === 'flow-decision' ? 'bg-yellow-50 text-yellow-900 w-32 h-32 rotate-45 border-2 border-yellow-400 text-xs shadow-sm flex items-center justify-center' :
                                node.type === 'flow-note' ? 'bg-yellow-100 text-yellow-800 px-3 py-2 text-xs border border-yellow-200 shadow-sm max-w-[150px] rounded-bl-none' :
                                node.type === 'outline-main' ? 'bg-slate-900 text-white w-60 py-4 px-6 rounded-xl border-2 border-slate-700 shadow-xl text-sm z-20' :
                                node.type === 'outline-branch' ? 'bg-white text-indigo-900 w-48 py-3 px-4 rounded-lg border-s-8 border-s-indigo-600 border-y border-e border-slate-200 text-xs shadow-md z-10' :
                                node.type === 'outline-item' ? 'bg-slate-50 text-slate-700 w-40 py-2 px-3 rounded border border-slate-400 text-xs shadow-sm hover:bg-white z-0' :
                                node.type === 'ce-main' ? 'bg-slate-800 text-white w-56 py-4 px-6 rounded-xl border-2 border-slate-600 shadow-xl text-sm z-20' :
                                node.type === 'cause-node' ? 'bg-orange-50 text-orange-900 w-48 py-3 px-4 rounded-xl border-s-[6px] border-s-orange-400 border-y border-e border-orange-200 text-xs shadow-md hover:shadow-lg hover:border-orange-300 transition-all' :
                                node.type === 'effect-node' ? 'bg-teal-50 text-teal-900 w-48 py-3 px-4 rounded-xl border-e-[6px] border-e-teal-400 border-y border-s border-teal-200 text-xs shadow-md hover:shadow-lg hover:border-teal-300 transition-all' :
                                node.type === 'chain-node' ? 'bg-purple-50 text-purple-900 w-44 py-3 px-4 rounded-lg border-2 border-purple-300 text-xs shadow-md hover:shadow-lg transition-all' :
                                node.type === 'ps-problem' ? 'bg-red-600 text-white w-64 py-5 px-6 rounded-2xl border-4 border-red-300 text-sm shadow-xl shadow-red-200 z-20' :
                                node.type === 'ps-solution' ? 'bg-white text-green-900 w-48 py-3 px-4 rounded-xl border-t-[6px] border-t-green-500 border-x border-b border-green-200 text-xs shadow-lg hover:shadow-xl hover:scale-105 transition-all' :
                                node.type === 'ps-solution-item' ? 'bg-green-50 text-green-800 w-40 py-2 px-3 rounded-lg border border-green-300 text-xs shadow-sm hover:bg-green-100 transition-colors' :
                                node.type === 'ps-outcome' ? 'bg-blue-600 text-white w-56 py-4 px-5 rounded-2xl border-4 border-blue-300 text-sm shadow-xl shadow-blue-200 z-20' :
                                node.type === 'ps-outcome-item' ? 'bg-blue-50 text-blue-800 w-40 py-2 px-3 rounded-lg border border-blue-300 text-xs shadow-sm hover:bg-blue-100 transition-colors' :
                                node.type === 'item' ? `bg-${node.colorVariant || 'slate'}-50 text-${node.colorVariant || 'slate'}-900 w-28 h-28 rounded-full border border-${node.colorVariant || 'slate'}-300 text-xs shadow-sm hover:bg-white hover:shadow-md transition-all` :
                                'bg-slate-50 text-slate-700 w-28 h-28 rounded-full border border-slate-400 text-xs hover:bg-white'}
                              ${connectingSourceId === node.id ? 'ring-4 ring-yellow-400 ring-offset-2 scale-105' : ''}
                          `}
                          onMouseDown={(e) => !isMapLocked && handleNodeMouseDown(e, node.id)}
                          onClick={(e) => activateMapNode(e, node)}
                      >
                          <div
                              role="button"
                              tabIndex={0}
                              data-concept-map-node={node.id}
                              aria-label={node.text}
                              aria-pressed={connectingSourceId === node.id}
                              onKeyDown={(e) => handleAccessibleNodeKeyDown(e, node)}
                              className={`w-full h-full px-2 flex items-center justify-center line-clamp-4 select-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 ${node.type === 'flow-decision' ? '-rotate-45' : ''}`}
                          >
                              {node.text}
                          </div>
                          {!isVenn && !isMapLocked && connectingSourceId === node.id && (
                              <div
                                  role="group"
                                  data-concept-map-nudge-group={node.id}
                                  aria-label={(t('concept_map.move_node_group') || 'Move concept') + ': ' + node.text}
                                  onMouseDown={(e) => e.stopPropagation()}
                                  onKeyDown={(e) => {
                                      if (e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229 || e.altKey || e.ctrlKey || e.metaKey) return;
                                      if (e.key === 'Escape') {
                                          e.preventDefault();
                                          e.stopPropagation();
                                          const nodeBtn = e.currentTarget.parentElement?.querySelector?.('[data-concept-map-node]');
                                          if (typeof setConnectingSourceId === 'function') setConnectingSourceId(null);
                                          if (nodeBtn && typeof nodeBtn.focus === 'function') { try { nodeBtn.focus(); } catch (_) {} }
                                          return;
                                      }
                                      if (e.key === 'Home' || e.key === 'End') {
                                          const btns = Array.from(e.currentTarget.querySelectorAll('button:not([disabled])'));
                                          if (btns.length >= 2) {
                                              e.preventDefault();
                                              e.stopPropagation();
                                              try { (e.key === 'Home' ? btns[0] : btns[btns.length - 1]).focus(); } catch (_) {}
                                          }
                                      }
                                  }}
                                  className={`absolute -bottom-9 left-1/2 -translate-x-1/2 flex items-center gap-0.5 bg-white border border-indigo-300 rounded-lg shadow-md px-1 py-0.5 z-30 ${node.type === 'flow-decision' ? '-rotate-45' : ''}`}
                              >
                                  <button type="button" onClick={(e) => { e.stopPropagation(); nudgeConceptNode(node, -25, 0); }} aria-label={(t('concept_map.move_left') || 'Move left') + ': ' + node.text} className="min-w-6 min-h-6 rounded hover:bg-indigo-100 text-indigo-800 text-xs font-bold focus-visible:outline-2 focus-visible:outline-indigo-600">←</button>
                                  <button type="button" onClick={(e) => { e.stopPropagation(); nudgeConceptNode(node, 0, -25); }} aria-label={(t('concept_map.move_up') || 'Move up') + ': ' + node.text} className="min-w-6 min-h-6 rounded hover:bg-indigo-100 text-indigo-800 text-xs font-bold focus-visible:outline-2 focus-visible:outline-indigo-600">↑</button>
                                  <button type="button" onClick={(e) => { e.stopPropagation(); nudgeConceptNode(node, 0, 25); }} aria-label={(t('concept_map.move_down') || 'Move down') + ': ' + node.text} className="min-w-6 min-h-6 rounded hover:bg-indigo-100 text-indigo-800 text-xs font-bold focus-visible:outline-2 focus-visible:outline-indigo-600">↓</button>
                                  <button type="button" onClick={(e) => { e.stopPropagation(); nudgeConceptNode(node, 25, 0); }} aria-label={(t('concept_map.move_right') || 'Move right') + ': ' + node.text} className="min-w-6 min-h-6 rounded hover:bg-indigo-100 text-indigo-800 text-xs font-bold focus-visible:outline-2 focus-visible:outline-indigo-600">→</button>
                              </div>
                          )}
                          {!isChallengeActive && !isMapLocked && (
                              <button type="button" aria-label={(t('concept_map.tooltips.delete_node') || 'Delete concept') + ': ' + node.text}
                                  onClick={(e) => { e.stopPropagation(); deleteConceptNodeWithFocus(node.id); }}
                                  className={`no-print print:hidden absolute -top-1 -end-1 min-w-6 min-h-6 bg-red-700 text-white rounded-full p-1 shadow-sm hover:bg-red-600 transition-colors motion-reduce:transition-none z-20 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 hover:scale-110 focus-visible:opacity-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700 ${node.type === 'flow-decision' ? '-rotate-45 -translate-y-2 translate-x-2' : ''}`}
                                  title={t('concept_map.tooltips.delete_node')}
                              >
                                  <X size={12} aria-hidden="true" />
                              </button>
                          )}
                      </div>
                  ))}
                  <div className="no-print print:hidden absolute bottom-4 start-4 bg-white/80 backdrop-blur-sm px-3 py-1 rounded-full text-xs text-slate-600 pointer-events-none border border-slate-400 shadow-sm">
                      {isVenn
                          ? t('concept_map.overlay.venn_instructions_tap')
                          : (isChallengeActive ? t('concept_map.overlay.challenge_instructions') : t('concept_map.overlay.standard_instructions'))
                      }
                  </div>
                  {isChallengeActive && challengeFeedback && challengeFeedback.score === 100 && (
                      <div className="absolute inset-0 pointer-events-none flex items-center justify-center z-50">
                          <ConfettiExplosion />
                      </div>
                  )}
              </div>
          </div>
      );
};

// ── Table and chart authoring (Adapted Text and Analyze Source editors) ──
// The tools write the markdown renderFormattedText reads: a "Table: caption" line over a pipe
// table, or one [[CHART: {...}]] line. The host t() returns the key, or nothing, when a string is missing.
function _tcText(t, key, fallback, vars) {
  let value = '';
  try { value = typeof t === 'function' ? t(key) : ''; } catch (_) {}
  let text = typeof value === 'string' && value.trim() && value !== key ? value : fallback;
  Object.keys(vars || {}).forEach(name => { text = text.split('{' + name + '}').join(String(vars[name])); });
  return text;
}
const _tcCell = value => String(value == null ? '' : value).replace(/\|/g, '/').replace(/\s*\n\s*/g, ' ').trim();
const _tcClamp = (value, low, high, fallback) => { const n = Math.round(Number(value)); return Number.isFinite(n) ? Math.min(high, Math.max(low, n)) : fallback; };
const _tcRow = cells => '| ' + cells.map(cell => _tcCell(cell) || ' ').join(' | ') + ' |';
function buildMarkdownTable(options, labels) {
  const columns = _tcClamp(options.columns, 1, 8, 3), rows = _tcClamp(options.rows, 1, 30, 3);
  const rowHeaders = !!options.rowHeaders && columns > 1;
  const header = Array.from({ length: columns }, (_, i) => rowHeaders && i === 0 ? '' : labels.column(i + 1));
  const lines = [];
  const caption = _tcCell(options.caption);
  if (caption) lines.push('Table: ' + caption);
  lines.push(_tcRow(header), '|' + header.map(() => '---').join('|') + '|');
  for (let r = 0; r < rows; r++) lines.push(_tcRow(Array.from({ length: columns }, (_, i) => rowHeaders && i === 0 ? labels.row(r + 1) : '')));
  return lines.join('\n');
}
function _tcLineBounds(text, position) {
  const start = position > 0 ? text.lastIndexOf('\n', position - 1) + 1 : 0;
  const end = text.indexOf('\n', position);
  return { start, end: end < 0 ? text.length : end };
}
// The table (and its "Table:" caption line) around a caret position, or null.
function findTableAt(text, position) {
  const lines = text.split('\n');
  let offset = 0, index = 0;
  for (; index < lines.length; index++) { if (position <= offset + lines[index].length) break; offset += lines[index].length + 1; }
  if (index >= lines.length) return null;
  const isRow = i => i >= 0 && i < lines.length && lines[i].trim().startsWith('|');
  let first = index;
  if (!isRow(first) && /^Table:\s+/i.test(lines[first].trim()) && isRow(first + 1)) first += 1;
  if (!isRow(first)) return null;
  while (isRow(first - 1)) first--;
  let last = first;
  while (isRow(last + 1)) last++;
  const captionLine = first > 0 && /^Table:\s+(.+)$/i.test(lines[first - 1].trim()) ? first - 1 : -1;
  const startLine = captionLine >= 0 ? captionLine : first;
  const start = lines.slice(0, startLine).reduce((sum, line) => sum + line.length + 1, 0);
  const end = start + lines.slice(startLine, last + 1).join('\n').length;
  const caption = captionLine >= 0 ? lines[captionLine].trim().replace(/^Table:\s+/i, '') : '';
  return { start, end, caption, rows: lines.slice(first, last + 1) };
}
const _tcSplitRow = line => line.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(cell => cell.trim());
function editMarkdownTable(table, change, labels) {
  const rows = table.rows.map(_tcSplitRow);
  const width = Math.max(...rows.map(cells => cells.length));
  const isSeparator = cells => cells.every(cell => /^[-:\s]+$/.test(cell) && cell.includes('-'));
  let out = rows.map(cells => cells.concat(Array(width - cells.length).fill(isSeparator(cells) ? '---' : '')));
  if (change.addColumn) out = out.map((cells, i) => cells.concat(isSeparator(cells) ? '---' : i === 0 ? labels.column(width + 1) : ''));
  if (change.addRow) out.push(Array(out[0].length).fill(''));
  const caption = _tcCell(change.caption != null ? change.caption : table.caption);
  const lines = out.map(cells => isSeparator(cells) ? '|' + cells.map(() => '---').join('|') + '|' : _tcRow(cells));
  return (caption ? 'Table: ' + caption + '\n' : '') + lines.join('\n');
}
function parseChartLine(line) {
  const match = String(line || '').trim().match(/^\[\[CHART:\s*({.*})\]\]$/);
  if (!match) return null;
  try { const data = JSON.parse(match[1], _vrSafeJsonReviver); return data && (data.type === 'bar' || data.type === 'donut') ? data : null; } catch (_) { return null; }
}
// "Label: value" (or "Label, value") per line. Returns { data, bad } where bad lists unreadable lines.
function parseChartRows(text) {
  const data = [], bad = [];
  String(text || '').split('\n').map(line => line.trim()).filter(Boolean).forEach(line => {
    const match = line.match(/^(.+?)\s*[:,]\s*(-?\d+(?:\.\d+)?)\s*%?$/);
    if (match && match[1].trim()) data.push({ label: match[1].trim(), value: Number(match[2]) }); else bad.push(line);
  });
  return { data, bad };
}
function buildChartLine(chart) {
  const out = { type: chart.type, title: String(chart.title || '').trim() };
  if (chart.type === 'bar') out.data = chart.data; else { out.percentage = chart.percentage; out.label = String(chart.label || '').trim() || chart.percentage + '%'; }
  out.description = String(chart.description || '').replace(/\s*\n\s*/g, ' ').trim();
  return '[[CHART: ' + JSON.stringify(out) + ']]';
}
// Put a block on its own lines (blank line before and after) at [start, end).
function insertMarkdownBlock(text, start, end, block) {
  const before = text.slice(0, start), after = text.slice(end);
  const lead = !before || before.endsWith('\n\n') ? '' : before.endsWith('\n') ? '\n' : '\n\n';
  const trail = !after ? '' : after.startsWith('\n\n') ? '' : after.startsWith('\n') ? '\n' : '\n\n';
  const head = before + lead + block;
  return { text: head + trail + after, caret: head.length };
}
function TableChartTools(props) { if (props && typeof props.t === 'function') _alloW2PropT = props.t; 
  const t = props.t;
  const tx = (key, fallback, vars) => _tcText(t, key, fallback, vars);
  const labels = { column: n => tx('table_chart.column_n', 'Column {n}', { n }), row: n => tx('table_chart.row_n', 'Row {n}', { n }) };
  const [panel, setPanel] = React.useState(null);
  const [form, setForm] = React.useState({});
  const [error, setError] = React.useState('');
  const [status, setStatus] = React.useState('');
  const idRef = React.useRef('allo-tc-' + Math.random().toString(36).slice(2, 9));
  const tableButtonRef = React.useRef(null), chartButtonRef = React.useRef(null), firstFieldRef = React.useRef(null);
  const id = suffix => idRef.current + '-' + suffix;
  const readEditor = () => {
    const text = String((typeof props.getText === 'function' ? props.getText() : '') || '');
    const el = props.textareaRef && props.textareaRef.current;
    const caret = el && typeof el.selectionStart === 'number' ? Math.min(el.selectionStart, text.length) : text.length;
    const caretEnd = el && typeof el.selectionEnd === 'number' ? Math.min(el.selectionEnd, text.length) : caret;
    return { text, caret, caretEnd, el };
  };
  React.useEffect(() => { _ensureViewRenderersA11yCss(); }, []);
  React.useEffect(() => { if (panel && firstFieldRef.current) firstFieldRef.current.focus(); }, [panel]);
  if (typeof props.onChange !== 'function') return null;
  const set = patch => setForm(previous => ({ ...previous, ...patch }));
  const close = () => { const back = panel === 'chart' ? chartButtonRef.current : tableButtonRef.current; setPanel(null); setError(''); if (back) back.focus(); };
  const open = kind => {
    setError(''); setStatus('');
    if (panel === kind) { setPanel(null); return; }
    const { text, caret } = readEditor();
    if (kind === 'table') {
      const table = findTableAt(text, caret);
      setForm(table ? { mode: 'edit', caption: table.caption } : { mode: 'new', caption: '', columns: 3, rows: 3, rowHeaders: false });
    } else {
      const bounds = _tcLineBounds(text, caret);
      const chart = parseChartLine(text.slice(bounds.start, bounds.end));
      setForm(chart ? { mode: 'edit', type: chart.type, title: chart.title || '', description: chart.description || '', rowsText: chart.type === 'bar' && Array.isArray(chart.data) ? chart.data.map(row => row.label + ': ' + row.value).join('\n') : '', percentage: chart.type === 'donut' ? String(chart.percentage == null ? '' : chart.percentage) : '', label: chart.type === 'donut' ? chart.label || '' : '' }
        : { mode: 'new', type: 'bar', title: '', description: '', rowsText: '', percentage: '', label: '' });
    }
    setPanel(kind);
  };
  const commit = (next, message) => {
    props.onChange(next.text);
    setPanel(null); setError(''); setStatus(message);
    const el = props.textareaRef && props.textareaRef.current;
    const place = () => { try { if (el) { el.focus(); el.setSelectionRange(next.caret, next.caret); } } catch (_) {} };
    if (typeof requestAnimationFrame === 'function') requestAnimationFrame(place); else setTimeout(place, 0);
  };
  const applyTable = change => {
    const { text, caret, caretEnd } = readEditor();
    const table = findTableAt(text, caret);
    if (change) {
      if (!table) { setError(tx('table_chart.no_table_here', 'Put the cursor inside the table in the editor, then try again.')); return; }
      const block = editMarkdownTable(table, change, labels);
      commit({ text: text.slice(0, table.start) + block + text.slice(table.end), caret: table.start + block.length }, change.addRow ? tx('table_chart.row_added', 'Row added.') : change.addColumn ? tx('table_chart.column_added', 'Column added.') : tx('table_chart.caption_saved', 'Caption saved.'));
      return;
    }
    if (!_tcCell(form.caption)) { setError(tx('table_chart.caption_required', 'Add a caption that says what the table shows.')); return; }
    commit(insertMarkdownBlock(text, caretEnd, caretEnd, buildMarkdownTable(form, labels)), tx('table_chart.table_inserted', 'Table inserted. Replace the placeholder cells with your content.'));
  };
  const applyChart = () => {
    const description = String(form.description || '').trim();
    let chart;
    if (form.type === 'bar') {
      const parsed = parseChartRows(form.rowsText);
      if (parsed.bad.length) { setError(tx('table_chart.bad_rows', 'These lines need a label and a number, like "Apples: 12": {lines}', { lines: parsed.bad.join('; ') })); return; }
      if (!parsed.data.length) { setError(tx('table_chart.need_rows', 'Add at least one line of data, like "Apples: 12".')); return; }
      chart = { type: 'bar', title: form.title, data: parsed.data, description };
    } else {
      const percentage = Number(form.percentage);
      if (String(form.percentage).trim() === '' || !Number.isFinite(percentage) || percentage < 0 || percentage > 100) { setError(tx('table_chart.bad_percentage', 'Enter a percentage from 0 to 100.')); return; }
      chart = { type: 'donut', title: form.title, percentage, label: form.label, description };
    }
    if (!description) { setError(tx('table_chart.description_required', 'Add a description that says what the chart shows, for readers who cannot see it.')); return; }
    const { text, caret, caretEnd } = readEditor();
    const line = buildChartLine(chart);
    const bounds = _tcLineBounds(text, caret);
    if (form.mode === 'edit' && parseChartLine(text.slice(bounds.start, bounds.end))) {
      commit({ text: text.slice(0, bounds.start) + line + text.slice(bounds.end), caret: bounds.start + line.length }, tx('table_chart.chart_updated', 'Chart updated.'));
    } else {
      commit(insertMarkdownBlock(text, caretEnd, caretEnd, line), tx('table_chart.chart_inserted', 'Chart inserted.'));
    }
  };
  const tone = props.tone === 'indigo' ? 'indigo' : 'orange';
  const toolButton = 'px-2 py-1 rounded text-xs font-bold transition-colors ' + (tone === 'indigo' ? 'text-indigo-800 hover:bg-indigo-200' : 'text-orange-800 hover:bg-orange-200');
  const field = 'block w-full mt-1 text-sm border border-slate-300 rounded p-1.5 bg-white text-slate-800';
  const smallLabel = 'block text-xs font-semibold text-slate-700';
  const primary = 'px-3 py-1.5 rounded bg-indigo-700 hover:bg-indigo-800 text-white text-xs font-bold';
  const secondary = 'px-3 py-1.5 rounded bg-white border border-slate-300 text-slate-700 text-xs font-bold';
  const onPanelKey = event => { if (event.key === 'Escape') { if (event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey) return; event.preventDefault(); event.stopPropagation(); close(); } };
  return <>
    <div className={'w-px h-4 mx-1 ' + (tone === 'indigo' ? 'bg-indigo-200' : 'bg-orange-200')} />
    <button type="button" data-view-renderer="true" ref={tableButtonRef} data-tc-open="table" aria-expanded={panel === 'table'} aria-controls={id('panel')} onClick={() => open('table')} className={toolButton}>{tx('table_chart.table_button', 'Table')}</button>
    <button type="button" data-view-renderer="true" ref={chartButtonRef} data-tc-open="chart" aria-expanded={panel === 'chart'} aria-controls={id('panel')} onClick={() => open('chart')} className={toolButton}>{tx('table_chart.chart_button', 'Chart')}</button>
    <span role="status" aria-live="polite" className="sr-only" data-tc-status>{status}</span>
    {panel && <div id={id('panel')} data-view-renderer="true" role="group" aria-labelledby={id('heading')} onKeyDown={onPanelKey} data-tc-panel={panel} className="basis-full w-full mt-2 rounded-lg border border-slate-300 bg-white p-3 space-y-2 text-slate-800">
      <h5 id={id('heading')} className="text-sm font-bold">{panel === 'table' ? (form.mode === 'edit' ? tx('table_chart.edit_table_heading', 'Edit this table') : tx('table_chart.insert_table_heading', 'Insert a table')) : (form.mode === 'edit' ? tx('table_chart.edit_chart_heading', 'Edit this chart') : tx('table_chart.insert_chart_heading', 'Insert a chart'))}</h5>
      {panel === 'table' && form.mode === 'new' && <>
        <label className={smallLabel} htmlFor={id('caption')}>{tx('table_chart.caption', 'Caption')}<span id={id('caption-hint')} className="block font-normal text-slate-600">{tx('table_chart.caption_hint', 'Shown above the table and read by screen readers. Say what the table shows.')}</span></label>
        <input ref={firstFieldRef} id={id('caption')} aria-describedby={id('caption-hint')} value={form.caption} onChange={e => set({ caption: e.target.value })} className={field} />
        <div className="flex gap-3 flex-wrap">
          <label className={smallLabel}>{tx('table_chart.columns', 'Columns')}<input type="number" min="1" max="8" value={form.columns} onChange={e => set({ columns: e.target.value })} className={field + ' w-20'} /></label>
          <label className={smallLabel}>{tx('table_chart.rows', 'Rows')}<input type="number" min="1" max="30" value={form.rows} onChange={e => set({ rows: e.target.value })} className={field + ' w-20'} /></label>
        </div>
        <label className="flex items-center gap-2 text-xs text-slate-700"><input type="checkbox" checked={!!form.rowHeaders} onChange={e => set({ rowHeaders: e.target.checked })} />{tx('table_chart.row_headers', 'The first column labels each row')}</label>
        <div className="flex gap-2 flex-wrap"><button type="button" data-tc-insert-table onClick={() => applyTable(null)} className={primary}>{tx('table_chart.insert_table', 'Insert table')}</button><button type="button" onClick={close} className={secondary}>{tx('common.cancel', 'Cancel')}</button></div>
      </>}
      {panel === 'table' && form.mode === 'edit' && <>
        <label className={smallLabel} htmlFor={id('caption')}>{tx('table_chart.caption', 'Caption')}</label>
        <input ref={firstFieldRef} id={id('caption')} value={form.caption} onChange={e => set({ caption: e.target.value })} className={field} />
        <div className="flex gap-2 flex-wrap">
          <button type="button" data-tc-save-caption onClick={() => applyTable({ caption: form.caption })} className={primary}>{tx('table_chart.save_caption', 'Save caption')}</button>
          <button type="button" data-tc-add-row onClick={() => applyTable({ addRow: true })} className={secondary}>{tx('table_chart.add_row', 'Add a row')}</button>
          <button type="button" data-tc-add-column onClick={() => applyTable({ addColumn: true })} className={secondary}>{tx('table_chart.add_column', 'Add a column')}</button>
          <button type="button" onClick={close} className={secondary}>{tx('common.cancel', 'Cancel')}</button>
        </div>
      </>}
      {panel === 'chart' && <>
        <label className={smallLabel}>{tx('table_chart.chart_type', 'Chart type')}<select ref={firstFieldRef} value={form.type} onChange={e => set({ type: e.target.value })} className={field}><option value="bar">{tx('table_chart.type_bar', 'Bar chart (compare values)')}</option><option value="donut">{tx('table_chart.type_donut', 'Percentage (one value out of 100)')}</option></select></label>
        <label className={smallLabel}>{tx('table_chart.chart_title', 'Title')}<input value={form.title} onChange={e => set({ title: e.target.value })} className={field} /></label>
        {form.type === 'bar'
          ? <label className={smallLabel}>{tx('table_chart.data_rows', 'Data, one per line as Label: value')}<textarea data-tc-rows rows={4} value={form.rowsText} onChange={e => set({ rowsText: e.target.value })} placeholder={_alloW2T("renderers.ui.apples_12_pears_7", "Apples: 12\nPears: 7")} className={field + ' font-mono'} /></label>
          : <div className="flex gap-3 flex-wrap">
            <label className={smallLabel}>{tx('table_chart.percentage', 'Percentage')}<input data-tc-percentage type="number" min="0" max="100" value={form.percentage} onChange={e => set({ percentage: e.target.value })} className={field + ' w-24'} /></label>
            <label className={smallLabel}>{tx('table_chart.center_label', 'Center label (optional)')}<input value={form.label} onChange={e => set({ label: e.target.value })} className={field} /></label>
          </div>}
        <label className={smallLabel} htmlFor={id('description')}>{tx('table_chart.description', 'Description')}<span id={id('description-hint')} className="block font-normal text-slate-600">{tx('table_chart.description_hint', 'Shown under the chart. Say what it shows and the main pattern, for readers who cannot see it.')}</span></label>
        <textarea data-tc-description id={id('description')} aria-describedby={id('description-hint')} rows={3} value={form.description} onChange={e => set({ description: e.target.value })} className={field} />
        <div className="flex gap-2 flex-wrap"><button type="button" data-tc-apply-chart onClick={applyChart} className={primary}>{form.mode === 'edit' ? tx('table_chart.update_chart', 'Update chart') : tx('table_chart.insert_chart', 'Insert chart')}</button><button type="button" onClick={close} className={secondary}>{tx('common.cancel', 'Cancel')}</button></div>
      </>}
      {error && <p role="alert" data-tc-error className="text-xs font-semibold text-rose-800 bg-rose-50 border border-rose-200 rounded p-2">{error}</p>}
    </div>}
  </>;
}

if (typeof window !== 'undefined') {
window.AlloModules = window.AlloModules || {};
window.AlloModules.ViewRenderers = {
  TableChartTools, buildMarkdownTable, findTableAt, editMarkdownTable, parseChartLine, parseChartRows, buildChartLine, insertMarkdownBlock,
  normalizeVisualOrganizerData,
  organizerReviewText, OrganizerReviewPanel, OrganizerLearnerFeedback, OrganizerReflectionBoard, OrganizerMountReceipt, organizerReflectionKey, organizerReflectionFields,
  organizerDataWithLearnerWork,
  renderFormattedText,
  renderOutlineContent,
  renderInteractiveMap,
  openConceptMap3D,   // exported so the static organizer view (view_outline) can open 3D without entering interactive mode
};
}
