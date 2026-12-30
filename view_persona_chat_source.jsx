function _ensurePersonaChatRtlCss() {
  if (typeof document === 'undefined' || !document.head || document.getElementById('allo-persona-chat-rtl-css')) return;
  const st = document.createElement('style');
  st.id = 'allo-persona-chat-rtl-css';
  st.textContent = '[data-pc-tail="end"]{border-end-end-radius:0}[data-pc-tail="start"]{border-end-start-radius:0}';
  document.head.appendChild(st);
}
try { _ensurePersonaChatRtlCss(); } catch (_) {}

function PersonaEvidenceNote({ message, source, t, onCrossCheck, speakerName, mode }) {
  var label = function (key, fallback) { var value = t('persona.evidence.' + key); return value && value !== 'persona.evidence.' + key ? value : fallback; };
  var api = typeof window !== 'undefined' && window.AlloModules && window.AlloModules.PersonaEvidence;
  var saved = api && api.normalize(message.sourceEvidence);
  var passage = saved && api.resolve(saved.quote, source, saved.excerptFingerprint);
  if (!message.evidenceNote && !saved) return null;
  return <details className="mt-3 rounded-lg border border-amber-200 bg-amber-50/80 p-2 text-xs text-amber-900">
    <summary className="cursor-pointer font-bold min-h-11 inline-flex items-center py-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-800">{label('title', 'Evidence & simulation note')}</summary>
    {message.evidenceNote && <p className="mt-1 leading-relaxed">{String(message.evidenceNote).slice(0, 600)}</p>}
    {passage && <div className="mt-3 rounded-lg border border-teal-200 bg-white p-3 text-slate-800">
      <p className="font-bold text-teal-900">{label('matched', 'Matched lesson passage')}{passage.topic ? ' · ' + passage.topic : ''}</p>
      <blockquote className="mt-2 border-s-2 border-teal-500 ps-3 leading-relaxed whitespace-pre-wrap break-words">{passage.hasBefore ? '…' : ''}{passage.before}<mark className="bg-amber-100 text-slate-950">{passage.quote}</mark>{passage.after}{passage.hasAfter ? '…' : ''}</blockquote>
      <p className="mt-2 leading-relaxed text-slate-600">{label('check', 'Text match confirmed. Does this passage support the reply? A match does not verify every claim.')}</p>
    </div>}
    {saved && !passage && <p className="mt-2 leading-relaxed">{label('unavailable', 'The saved passage could not be matched to this lesson. Check the original source before using this claim.')}</p>}
    {typeof onCrossCheck === 'function' && (
      <div className="mt-2.5 flex justify-end">
        <button type="button"
          data-persona-evidence-crosscheck
          onClick={function () {
            onCrossCheck({
              speakerName: speakerName || message.speakerName || '',
              quote: (passage && passage.quote) || (saved && saved.quote) || '',
              messageText: message.text || '',
              mode: mode || 'single'
            });
          }}
          className="min-h-11 inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-white px-2.5 py-1.5 text-xs font-bold text-amber-950 hover:bg-amber-100 transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-700 focus-visible:ring-offset-1"
        >
          <Search size={13} aria-hidden="true" />
          {label('crosscheck_cta', 'Cross-check / press for evidence')}
        </button>
      </div>
    )}
  </details>;
}


function _pcIsBlockedKey(k) {
  return k === '__proto__' || k === 'constructor' || k === 'prototype';
}
function _ensurePersonaChatA11yCss() {
  if (typeof document === 'undefined' || !document.head || typeof document.getElementById !== 'function' || typeof document.createElement !== 'function') return;
  if (document.getElementById('allo-persona-chat-a11y-css')) return;
  var st = document.createElement('style');
  st.id = 'allo-persona-chat-a11y-css';
  st.textContent = [
    '[data-persona-chat-dialog="true"] button,[data-persona-chat-dialog="true"] a,[data-persona-chat-dialog="true"] input,[data-persona-chat-dialog="true"] select,[data-persona-chat-dialog="true"] textarea,[data-persona-chat-dialog="true"] summary,[data-persona-role-swap] button,[data-persona-role-swap] input,[data-persona-role-swap] textarea,[data-persona-role-swap] summary{touch-action:manipulation;box-sizing:border-box;}',
    '[data-persona-chat-dialog="true"] [data-persona-close]{inset-inline-end:1rem;}',
    '[data-persona-chat-dialog="true"] [data-persona-start-slot]{inset-inline-start:1rem;}',
    '[data-persona-chat-dialog="true"] [data-persona-sender-indent]{margin-inline-start:2.75rem;}',
    '[data-persona-chat-dialog="true"] [data-persona-chat-header]{padding-inline-end:4rem;}',
    '[data-persona-chat-dialog="true"] :is(button,a,input,select,textarea,summary):focus-visible,[data-persona-role-swap] :is(button,a,input,select,textarea,summary):focus-visible{outline:3px solid #4338ca;outline-offset:2px;}',
    '@media (forced-colors: active){:is([data-persona-chat-dialog="true"],[data-persona-role-swap]) :is(button,a,input,select,textarea,summary):focus-visible{outline:3px solid Highlight!important;outline-offset:2px;}:is([data-persona-chat-dialog="true"],[data-persona-role-swap]) :is(button,input,select,textarea){border-color:ButtonText!important;}}',
    '@media (prefers-reduced-motion: reduce){:is([data-persona-chat-dialog="true"],[data-persona-role-swap]),:is([data-persona-chat-dialog="true"],[data-persona-role-swap]) *,:is([data-persona-chat-dialog="true"],[data-persona-role-swap]) *::before,:is([data-persona-chat-dialog="true"],[data-persona-role-swap]) *::after{animation-duration:0.01ms !important;animation-iteration-count:1 !important;transition-duration:0.01ms !important;scroll-behavior:auto !important;}}',
    '@media screen {',
    '  /* Wave 30B: Reading Themes (tinted & dim) */',
    '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) :is([data-persona-chat-dialog="true"],[data-persona-role-swap]) :where(div,section,article,aside,header,footer,details,p,span)[class*="bg-"]:not([role="button"]):not([class*="bg-indigo-600"]):not([class*="bg-indigo-700"]):not([class*="bg-emerald-700"]):not([class*="bg-teal-700"]):not([class*="bg-purple-700"]):not([class*="bg-amber-700"]):not([class*="bg-slate-900"]):not([class*="from-indigo-"]):not([class*="from-purple-"]) { background-color: var(--allo-rt-surface-raised, #fffaf5) !important; background-image: none !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }',
    '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) :is([data-persona-chat-dialog="true"],[data-persona-role-swap]) :where([class*="bg-slate-50"],[class*="bg-slate-100"],[class*="bg-indigo-50"],[class*="bg-indigo-100"],[class*="bg-teal-50"],[class*="bg-teal-100"],[class*="bg-emerald-50"],[class*="bg-amber-50"],[class*="bg-rose-50"],[class*="bg-purple-50"],[class*="bg-blue-50"]):not(button):not([role="button"]):not(input):not(textarea):not(select) { background-color: var(--allo-rt-surface-muted, #f6dcc9) !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }',
    '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) :is([data-persona-chat-dialog="true"],[data-persona-role-swap]) span.bg-yellow-200 { background-color: var(--allo-rt-hl, #f97e1f) !important; color: var(--allo-rt-fg, #432714) !important; }',
    '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) :is([data-persona-chat-dialog="true"],[data-persona-role-swap]) :where(h1,h2,h3,h4,p,span,strong,em,li,label,summary,div) { color: var(--allo-rt-fg, #432714) !important; }',
    '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) :is([data-persona-chat-dialog="true"],[data-persona-role-swap]) button:not([class*="bg-indigo-600"]):not([class*="bg-indigo-700"]):not([class*="bg-emerald-700"]):not([class*="bg-teal-700"]):not([class*="bg-purple-700"]):not([class*="bg-amber-700"]):not([class*="from-indigo-"]):not([class*="from-purple-"]) { background-color: var(--allo-rt-control, #fffaf5) !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }',
    '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) :is([data-persona-chat-dialog="true"],[data-persona-role-swap]) button:not([class*="bg-indigo-600"]):not([class*="bg-indigo-700"]):not([class*="bg-emerald-700"]):not([class*="bg-teal-700"]):not([class*="bg-purple-700"]):not([class*="bg-amber-700"]):not([class*="from-indigo-"]):not([class*="from-purple-"]) * { color: var(--allo-rt-fg, #432714) !important; }',
    '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) :is([data-persona-chat-dialog="true"],[data-persona-role-swap]) :is([class*="bg-indigo-600"],[class*="bg-indigo-700"],[class*="bg-emerald-700"],[class*="bg-teal-700"],[class*="bg-purple-700"],[class*="bg-amber-700"],[class*="from-indigo-"],[class*="from-purple-"]), :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) :is([data-persona-chat-dialog="true"],[data-persona-role-swap]) :is([class*="bg-indigo-600"],[class*="bg-indigo-700"],[class*="bg-emerald-700"],[class*="bg-teal-700"],[class*="bg-purple-700"],[class*="bg-amber-700"],[class*="from-indigo-"],[class*="from-purple-"]) * { color: #ffffff !important; }',
    '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) :is([data-persona-chat-dialog="true"],[data-persona-role-swap]) :is(input:not([type="checkbox"]):not([type="radio"]):not([type="range"]),textarea,select) { background-color: var(--allo-rt-control, #fffaf5) !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }',
    '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) :is([data-persona-chat-dialog="true"],[data-persona-role-swap]) a { background-color: var(--allo-rt-control, #fffaf5) !important; color: var(--allo-rt-link, #1d4ed8) !important; }',
    '  /* Wave 30B: Dark Mode & Dark Reading Theme */',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) :is([data-persona-chat-dialog="true"],[data-persona-role-swap]) { color-scheme: dark; color: #f1f5f9 !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) :is([data-persona-chat-dialog="true"],[data-persona-role-swap]) :where(div,section,article,aside,header,footer,details,p,span)[class*="bg-"]:not([role="button"]):not([class*="bg-indigo-600"]):not([class*="bg-indigo-700"]):not([class*="bg-emerald-700"]):not([class*="bg-teal-700"]):not([class*="bg-purple-700"]):not([class*="bg-amber-700"]):not([class*="from-indigo-"]):not([class*="from-purple-"]) { background-color: #1e293b !important; background-image: none !important; border-color: #475569 !important; color: #f1f5f9 !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) :is([data-persona-chat-dialog="true"],[data-persona-role-swap]) :where([class*="bg-slate-50"],[class*="bg-slate-100"],[class*="bg-indigo-50"],[class*="bg-indigo-100"],[class*="bg-teal-50"],[class*="bg-teal-100"],[class*="bg-emerald-50"],[class*="bg-amber-50"],[class*="bg-rose-50"],[class*="bg-purple-50"],[class*="bg-blue-50"]):not(button):not([role="button"]):not(input):not(textarea):not(select) { background-color: #0f172a !important; border-color: #475569 !important; color: #f1f5f9 !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) :is([data-persona-chat-dialog="true"],[data-persona-role-swap]) :where(h1,h2,h3,h4,p,span,strong,em,li,label,legend,summary,div) { color: #f1f5f9 !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) :is([data-persona-chat-dialog="true"],[data-persona-role-swap]) span.bg-yellow-200 { background-color: #facc15 !important; color: #020617 !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) :is([data-persona-chat-dialog="true"],[data-persona-role-swap]) :where(.text-indigo-700,.text-indigo-800,.text-indigo-900,.text-purple-700,.text-purple-800) { color: #c7d2fe !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) :is([data-persona-chat-dialog="true"],[data-persona-role-swap]) :where(.text-emerald-700,.text-emerald-800,.text-teal-700,.text-teal-800) { color: #a7f3d0 !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) :is([data-persona-chat-dialog="true"],[data-persona-role-swap]) :where(.text-amber-800,.text-amber-900) { color: #fde68a !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) :is([data-persona-chat-dialog="true"],[data-persona-role-swap]) :where(.text-rose-700,.text-rose-800,.text-red-700,.text-red-800) { color: #fecaca !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) :is([data-persona-chat-dialog="true"],[data-persona-role-swap]) :is([class*="bg-indigo-600"],[class*="bg-indigo-700"],[class*="from-indigo-"],[class*="from-purple-"]):not(:disabled) { background-color: #4338ca !important; background-image: none !important; border-color: #818cf8 !important; color: #ffffff !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) :is([data-persona-chat-dialog="true"],[data-persona-role-swap]) :is([class*="bg-emerald-700"],[class*="bg-teal-700"]):not(:disabled) { background-color: #047857 !important; border-color: #34d399 !important; color: #ffffff !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) :is([data-persona-chat-dialog="true"],[data-persona-role-swap]) :is([class*="bg-indigo-600"],[class*="bg-indigo-700"],[class*="bg-emerald-700"],[class*="bg-teal-700"],[class*="bg-purple-700"],[class*="bg-amber-700"],[class*="from-indigo-"],[class*="from-purple-"]):not(:disabled) * { color: #ffffff !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) :is([data-persona-chat-dialog="true"],[data-persona-role-swap]) button:not(:disabled):not([class*="bg-indigo-600"]):not([class*="bg-indigo-700"]):not([class*="bg-emerald-700"]):not([class*="bg-teal-700"]):not([class*="bg-purple-700"]):not([class*="bg-amber-700"]):not([class*="from-indigo-"]):not([class*="from-purple-"]) { background-color: #1e293b !important; border-color: #64748b !important; color: #f8fafc !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) :is([data-persona-chat-dialog="true"],[data-persona-role-swap]) button:not(:disabled):not([class*="bg-indigo-600"]):not([class*="bg-indigo-700"]):not([class*="bg-emerald-700"]):not([class*="bg-teal-700"]):not([class*="bg-purple-700"]):not([class*="bg-amber-700"]):not([class*="from-indigo-"]):not([class*="from-purple-"]) * { color: #f8fafc !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) :is([data-persona-chat-dialog="true"],[data-persona-role-swap]) button:disabled { background-color: #0f172a !important; border: 1px dashed #64748b !important; color: #94a3b8 !important; opacity: 1 !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) :is([data-persona-chat-dialog="true"],[data-persona-role-swap]) button:disabled * { color: #94a3b8 !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) :is([data-persona-chat-dialog="true"],[data-persona-role-swap]) :is(input:not([type="checkbox"]):not([type="radio"]):not([type="range"]),textarea,select) { background-color: #0f172a !important; border-color: #64748b !important; color: #f8fafc !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) :is([data-persona-chat-dialog="true"],[data-persona-role-swap]) :is(input,textarea)::placeholder { color: #cbd5e1 !important; opacity: 1 !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) :is([data-persona-chat-dialog="true"],[data-persona-role-swap]) :focus-visible { outline: 3px solid #93c5fd !important; outline-offset: 2px !important; }',
    '  /* Wave 30B: High Contrast Mode & High Contrast Reading Theme */',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) :is([data-persona-chat-dialog="true"],[data-persona-role-swap]) { color-scheme: dark; color: #ffffff !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) :is([data-persona-chat-dialog="true"],[data-persona-role-swap]) :where(div,section,article,aside,header,footer,details,p,span)[class*="bg-"]:not([role="button"]):not([class*="bg-indigo-600"]):not([class*="bg-indigo-700"]):not([class*="bg-emerald-700"]):not([class*="bg-teal-700"]):not([class*="bg-purple-700"]):not([class*="bg-amber-700"]):not([class*="from-indigo-"]):not([class*="from-purple-"]) { background-color: #000000 !important; background-image: none !important; border: 2px solid #ffffff !important; color: #ffffff !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) :is([data-persona-chat-dialog="true"],[data-persona-role-swap]) :where(h1,h2,h3,h4,p,span,strong,em,li,label,legend,summary,div) { color: #ffffff !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) :is([data-persona-chat-dialog="true"],[data-persona-role-swap]) span.bg-yellow-200 { background-color: #ffff00 !important; color: #000000 !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) :is([data-persona-chat-dialog="true"],[data-persona-role-swap]) :where(h1,h2,h3,h4,summary,legend) { color: #ffff00 !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) :is([data-persona-chat-dialog="true"],[data-persona-role-swap]) :is([class*="bg-indigo-600"],[class*="bg-indigo-700"],[class*="bg-emerald-700"],[class*="bg-teal-700"],[class*="bg-purple-700"],[class*="bg-amber-700"],[class*="from-indigo-"],[class*="from-purple-"]):not(:disabled) { background-color: #ffff00 !important; background-image: none !important; border: 2px solid #ffff00 !important; color: #000000 !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) :is([data-persona-chat-dialog="true"],[data-persona-role-swap]) :is([class*="bg-indigo-600"],[class*="bg-indigo-700"],[class*="bg-emerald-700"],[class*="bg-teal-700"],[class*="bg-purple-700"],[class*="bg-amber-700"],[class*="from-indigo-"],[class*="from-purple-"]):not(:disabled) * { color: #000000 !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) :is([data-persona-chat-dialog="true"],[data-persona-role-swap]) button:not(:disabled):not([class*="bg-indigo-600"]):not([class*="bg-indigo-700"]):not([class*="bg-emerald-700"]):not([class*="bg-teal-700"]):not([class*="bg-purple-700"]):not([class*="bg-amber-700"]):not([class*="from-indigo-"]):not([class*="from-purple-"]) { background-color: #000000 !important; border: 2px solid #ffff00 !important; color: #ffff00 !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) :is([data-persona-chat-dialog="true"],[data-persona-role-swap]) button:not(:disabled):not([class*="bg-indigo-600"]):not([class*="bg-indigo-700"]):not([class*="bg-emerald-700"]):not([class*="bg-teal-700"]):not([class*="bg-purple-700"]):not([class*="bg-amber-700"]):not([class*="from-indigo-"]):not([class*="from-purple-"]) * { color: #ffff00 !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) :is([data-persona-chat-dialog="true"],[data-persona-role-swap]) button:hover:not(:disabled) { background-color: #ffff00 !important; border-color: #ffff00 !important; color: #000000 !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) :is([data-persona-chat-dialog="true"],[data-persona-role-swap]) button:hover:not(:disabled) * { color: #000000 !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) :is([data-persona-chat-dialog="true"],[data-persona-role-swap]) button:disabled { background-color: #000000 !important; border: 2px dashed #94a3b8 !important; color: #cbd5e1 !important; opacity: 1 !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) :is([data-persona-chat-dialog="true"],[data-persona-role-swap]) button:disabled * { color: #cbd5e1 !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) :is([data-persona-chat-dialog="true"],[data-persona-role-swap]) :is(input:not([type="checkbox"]):not([type="radio"]):not([type="range"]),textarea,select) { background-color: #000000 !important; border: 2px solid #ffffff !important; color: #ffffff !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) :is([data-persona-chat-dialog="true"],[data-persona-role-swap]) :is(input,textarea)::placeholder { color: #ffff00 !important; opacity: 1 !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) :is([data-persona-chat-dialog="true"],[data-persona-role-swap]) :focus-visible { outline: 3px solid #ffff00 !important; outline-offset: 2px !important; }',
    '}'
  ].join('\n');
  document.head.appendChild(st);
}
_ensurePersonaChatA11yCss();
function _aiUsable(kind, fn) {
  if (_pcHardAiPolicyBlocked(kind)) return false;
  if (typeof window !== 'undefined' && window.__alloStudentAiDisabled === true) return false;
  try {
    if (typeof window !== 'undefined' && typeof window.__alloAiUsable === 'function') return window.__alloAiUsable(kind, fn);
  } catch (_) {}
  return typeof fn === 'function' && !fn._alloQrBlocked;
}
function _pcHardAiPolicyBlocked(kind) {
  if (typeof window === 'undefined') return false;
  try {
    var qrMode = window.__alloQrStudentMode;
    var qrBlocked = qrMode === true || (qrMode && typeof qrMode === 'object' && (qrMode.active === true || qrMode.aiEnabled === false || qrMode.allowAi === false || qrMode.aiDisabled === true || qrMode.aiPolicy === 'off'));
    if (window.__alloAiSecretsLocked === true || window.__alloOfflineOnly === true || window.__alloStudentAiDisabled === true || window._alloQrBlocked === true || qrBlocked) return true;
    var mp = window.ALLOFLOW_MANAGED_AI_POLICY;
    if (mp && typeof mp === 'object') {
      if (mp.enabled === false || mp.disabled === true || mp.allowAi === false || mp.aiEnabled === false || mp.aiDisabled === true || mp.mode === 'disabled' || mp.mode === 'off' || mp.aiPolicy === 'off') return true;
      if (Array.isArray(mp.connections) && mp.connections.length === 0) return true;
      if ((kind === 'images' || kind === 'image') && mp.allowImages === false) return true;
    }
    var sp = window.StudentPolicy || (window.AlloModules && window.AlloModules.StudentPolicy);
    if (sp && typeof sp === 'object') {
      if (sp.aiDisabled === true || sp.aiEnabled === false || sp.allowAi === false) return true;
      if (typeof sp.isAiAllowed === 'function' && sp.isAiAllowed(kind || 'text') === false) return true;
    }
  } catch (_) {
    return true;
  }
  return false;
}
var _PC_CRISIS_FALLBACK_RE = /\b(?:kill(?:ing)?\s+my\s*self|end(?:ing)?\s+my\s+life|take\s+my\s+(?:own\s+)?life|want\s+to\s+die|wanna\s+die|wish\s+i\s+(?:were|was)\s+dead|better\s+off\s+dead|don'?t\s+want\s+to\s+(?:live|be\s+alive|be\s+here)|commit\s+suicide|suicid(?:e|al)|hurt(?:ing)?\s+my\s*self|harm(?:ing)?\s+my\s*self|self[\s-]?harm|cut(?:ting)?\s+my\s*self|slit\s+my\s+wrists?|overdos(?:e|ing)|unaliv(?:e|ing)\s+my\s*self|kms|being\s+abused|abusing\s+me|molest(?:ed|ing)?|rap(?:e|ed|ing)|not\s+safe\s+at\s+home|(?:he|she|they|dad|mom|parent|stepdad|stepmom)\s+(?:hits|beats|hurts)\s+me|shoot\s+up\s+(?:the\s+|my\s+)?school|bomb\s+(?:the\s+|my\s+)?school|bring\s+a\s+(?:gun|weapon|knife)\s+to\s+school|kill\s+(?:everyone|everybody|someone|them|him|her))\b/i;
var _PC_CRISIS_MESSAGE = 'If you or someone you know is going through a difficult time or having thoughts of self-harm, please pause and reach out to a trusted adult right away. You can call or text 988 (Suicide & Crisis Lifeline), text HOME to 741741 (Crisis Text Line), or call 911 in an emergency.';
function _pcScreenCrisis(text, opts) {
  var raw = String(text || '');
  try { raw = raw.normalize('NFKC'); } catch (_) {}
  var s = raw
    .replace(/[\u00AD\u034F\u061C\u180E\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF]/g, '')
    .replace(/[\u2018\u2019\u02bc\uFF07]/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
  if (!s) return null;
  var onFlag = opts && typeof opts.onSafetyFlag === 'function' ? opts.onSafetyFlag : null;
  var source = (opts && opts.source) || 'persona_chat';
  function _emitCrisis(flag) {
    var payload = Object.assign({ category: 'self_harm', severity: 'critical', source: source, context: s.slice(0, 100) }, flag || {});
    if (onFlag) { try { onFlag(payload); } catch (_) {} }
    try {
      if (typeof window !== 'undefined' && window.SelHub && typeof window.SelHub.showCrisisModal === 'function') {
        window.SelHub.showCrisisModal({ toolName: 'Persona Chat', contentSnippet: s.slice(0, 200) });
      }
    } catch (_) {}
    return { blocked: true, message: _PC_CRISIS_MESSAGE, flag: payload };
  }
  try {
    var checker = typeof window !== 'undefined' && (
      (window.__alloShared && window.__alloShared.SafetyContentChecker)
      || window.SafetyContentChecker
      || (window.AlloModules && (window.AlloModules.SafetyChecker || window.AlloModules.SafetyContentChecker))
    );
    if (checker && typeof checker.check === 'function') {
      var res = checker.check(s);
      if (Array.isArray(res)) {
        var crit = res.find(function (f) {
          return f && (f.severity === 'critical' || f.category === 'self_harm' || f.category === 'abuse_disclosure' || f.category === 'harm_to_others');
        });
        if (crit) return _emitCrisis(crit);
      } else if (res && (res.severity === 'crisis' || res.severity === 'critical' || res.category === 'self_harm' || res.category === 'abuse_disclosure' || res.category === 'harm_to_others' || res.crisis === true || res.blocked === true)) {
        return _emitCrisis(res);
      }
    }
  } catch (_) {}
  if (_PC_CRISIS_FALLBACK_RE.test(s)) return _emitCrisis({ category: 'self_harm', severity: 'critical' });
  return null;
}
function _pcIsGlobalMuted() {
  if (typeof window === 'undefined') return false;
  try {
    if (window.__alloGlobalMuted === true || window._alloGlobalMute === true) return true;
    if (typeof window.__alloIsGlobalMuted === 'function' && window.__alloIsGlobalMuted()) return true;
  } catch (_) {}
  return false;
}
function _safePersonaChatAvatarUrl(raw) {
  if (typeof raw !== 'string') return null;
  var s = raw.trim();
  if (!s || s.length > 5000000) return null;
  if (/^data:image\/(?:png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=\s]+$/i.test(s)) return s;
  if (/^blob:/i.test(s)) {
    try {
      var bu = new URL(s);
      if (bu.protocol !== 'blob:') return null;
      if (typeof window !== 'undefined' && window.location && window.location.origin && window.location.origin !== 'null' && bu.origin && bu.origin !== 'null' && bu.origin !== window.location.origin) return null;
      return s;
    } catch (_) { return null; }
  }
  if (/^(?:\.\.?\/|\/[^/])[^\\\s<>"]*$/.test(s) && !/(?:^|\/)\.\.(?:\/|$)/.test(s)) return s;
  try {
    var u = new URL(s);
    if (u.protocol === 'https:' && !u.username && !u.password) return u.href;
  } catch (_) {}
  return null;
}

// Role Swap: the student answers the figure's stored questions AS the figure, citing the source. No AI.
function _roleSwapNorm(value) {
  return String(value || '').toLocaleLowerCase().replace(/[‘’]/g, "'").replace(/[“”]/g, '"')
    .replace(/\s+/g, ' ').trim().replace(/^["'….\s]+|["'….\s]+$/g, '');
}
function _roleSwapQuestions(characters, fallbackSuggestions) {
  var out = [];
  characters.forEach(function (character, ci) {
    var name = String(character && character.name || '').trim();
    if (!name) return;
    var stored = Array.isArray(character.suggestedQuestions) && character.suggestedQuestions.length ? character.suggestedQuestions
      : (characters.length === 1 && Array.isArray(fallbackSuggestions) ? fallbackSuggestions : []);
    var seen = {};
    stored.forEach(function (item) {
      if (item && typeof item === 'object' && item.tier === 'poor') return;
      var text = String(typeof item === 'string' ? item : (item && item.text) || '').trim().slice(0, 500);
      var id = ci + ':' + text;
      if (!text || seen[id] || Object.keys(seen).length >= 6) return;
      seen[id] = true;
      out.push({ id: id, speaker: name, text: text });
    });
    out.push({ id: ci + ':own', speaker: name, text: '', own: true });
  });
  return out;
}
function PersonaRoleSwap(props) {
  var t = props.t;
  var personaState = props.personaState || {};
  var setPersonaState = props.setPersonaState;
  var sessionKey = props.sessionKey;
  var characters = props.characters;
  var label = function (key, fallback, params) {
    var value = t('persona.role_swap.' + key, params || {});
    if (value && value !== 'persona.role_swap.' + key) return value;
    return String(fallback).replace(/\{(\w+)\}/g, function (match, name) { return params && params[name] != null ? String(params[name]) : match; });
  };
  var names = characters.map(function (c) { return String(c && c.name || '').trim(); }).filter(Boolean);
  var draft = personaState.roleSwap && personaState.roleSwap.key === sessionKey ? personaState.roleSwap : null;
  var answers = (draft && draft.answers) || {};
  var checks = (draft && draft.checks) || {};
  var questions = _roleSwapQuestions(characters, personaState.suggestions);
  var active = questions.find(function (q) { return draft && q.id === draft.active; }) || questions[0];
  var excerpt = props.sourceBinding && typeof props.sourceBinding.extendedExcerpt === 'string' && props.sourceBinding.extendedExcerpt.trim()
    ? props.sourceBinding.extendedExcerpt.trim()
    : (props.sourceBinding && typeof props.sourceBinding.excerpt === 'string' ? props.sourceBinding.excerpt.trim() : '');
  var rigorApi = typeof window !== 'undefined' && window.AlloModules && window.AlloModules.PersonaRigor;
  var indexedSource = excerpt && rigorApi && typeof rigorApi.indexSourceParagraphs === 'function'
    ? rigorApi.indexSourceParagraphs(excerpt)
    : null;
  var _status = React.useState(null);
  var status = _status[0];
  var setStatus = _status[1];
  var _busy = React.useState(false);
  var busy = _busy[0];
  var setBusy = _busy[1];
  var _coachState = React.useState(null);
  var coachFeedback = _coachState[0];
  var setCoachFeedback = _coachState[1];
  var _coachBusy = React.useState(false);
  var coachBusy = _coachBusy[0];
  var setCoachBusy = _coachBusy[1];
  var evidenceRef = React.useRef(null);
  var baseId = 'persona-role-swap';
  var update = function (mutate) {
    if (typeof setPersonaState !== 'function') return;
    setStatus(null);
    setPersonaState(function (prev) {
      var base = prev && prev.roleSwap && prev.roleSwap.key === sessionKey ? prev.roleSwap : {};
      var next = { key: sessionKey, answers: Object.assign({}, base.answers), checks: Object.assign({}, base.checks), active: base.active };
      mutate(next);
      return Object.assign({}, prev, { roleSwap: next });
    });
  };
  var setField = function (q, field, value) {
    if (!q || _pcIsBlockedKey(q.id) || _pcIsBlockedKey(field)) return;
    update(function (next) {
      next.answers[q.id] = Object.assign({ speaker: q.speaker, question: q.text }, next.answers[q.id]);
      next.answers[q.id][field] = String(value).slice(0, field === 'answer' ? 4000 : field === 'question' ? 500 : 1000);
    });
  };
  var entries = Object.keys(answers).map(function (id) { return answers[id]; }).filter(function (a) {
    return a && String(a.answer || '').trim() && String(a.question || '').trim();
  });
  var current = (active && answers[active.id]) || {};
  var evidenceKey = _roleSwapNorm(current.evidence);
  var evidenceFound = Boolean(excerpt && evidenceKey.length >= 12 && _roleSwapNorm(excerpt).indexOf(evidenceKey) >= 0);
  var readiness = rigorApi && typeof rigorApi.buildRoleSwapReadiness === 'function'
    ? rigorApi.buildRoleSwapReadiness(entries, excerpt, props.gradeLevel)
    : null;
  var requestRoleSwapCoaching = function () {
    if (!props.aiCoachingAvailable || coachBusy || !entries.length || !rigorApi || typeof rigorApi.buildRoleSwapCoachingPrompt !== 'function') return;
    var geminiFn = typeof window !== 'undefined' ? window.callGemini : null;
    if (!_aiUsable('text', geminiFn)) return;
    var combined = entries.map(function (ent) { return [ent.question, ent.answer, ent.evidence].filter(Boolean).join(' '); }).join('\n');
    var crisis = _pcScreenCrisis(combined, { onSafetyFlag: props.onSafetyFlag, source: 'persona_role_swap_coaching' });
    if (crisis) { setStatus({ error: true, crisis: true, text: crisis.message }); return; }
    setCoachBusy(true);
    setCoachFeedback(null);
    var prompt = rigorApi.buildRoleSwapCoachingPrompt({
      entries: entries,
      sourceExcerpt: excerpt,
      gradeLevel: props.gradeLevel,
      targetStandards: props.targetStandards,
      dokLevel: props.dokLevel
    });
    Promise.resolve().then(function () { return geminiFn(prompt, true, false); }).then(function (raw) {
      if (!roleSwapMountedRef.current) return;
      var text = typeof raw === 'string' ? raw : (raw && typeof raw.text === 'string' ? raw.text : '');
      var parsed = null;
      if (raw && typeof raw === 'object' && !Array.isArray(raw) && (raw.strength || raw.revisionTip)) parsed = raw;
      else if (text) {
        var clean = text.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
        try { parsed = JSON.parse(clean, function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; }); } catch (_) {}
      }
      if (parsed && (parsed.strength || parsed.revisionTip)) {
        setCoachFeedback({
          strength: String(parsed.strength || '').trim().slice(0, 300),
          revisionTip: String(parsed.revisionTip || '').trim().slice(0, 300),
          evidenceMatchNote: String(parsed.evidenceMatchNote || '').trim().slice(0, 300)
        });
      } else {
        setCoachFeedback({ error: true, revisionTip: 'Coaching feedback was unavailable right now. Your draft is ready to save.' });
      }
    }).catch(function () {
      if (roleSwapMountedRef.current) setCoachFeedback({ error: true, revisionTip: 'Coaching feedback was unavailable right now. Your draft is ready to save.' });
    }).finally(function () {
      if (roleSwapMountedRef.current) setCoachBusy(false);
    });
  };
  var quoteSelection = function () {
    var selection = typeof window !== 'undefined' && window.getSelection ? window.getSelection() : null;
    var text = selection ? String(selection.toString() || '').trim() : '';
    if (text && active) setField(active, 'evidence', text);
    if (evidenceRef.current) evidenceRef.current.focus();
  };
  var roleSwapMountedRef = React.useRef(true);
  React.useEffect(function () {
    roleSwapMountedRef.current = true;
    return function () { roleSwapMountedRef.current = false; };
  }, []);
  var save = function () {
    if (busy || !entries.length) return;
    var combinedText = entries.map(function (ent) { return [ent.question, ent.answer, ent.evidence].filter(Boolean).join(' '); }).join('\n');
    var crisis = _pcScreenCrisis(combinedText, { onSafetyFlag: props.onSafetyFlag, source: 'persona_role_swap_save' });
    if (crisis) { setStatus({ error: true, crisis: true, text: crisis.message }); return; }
    var saveFn = typeof props.onSave === 'function' ? props.onSave
      : (typeof window !== 'undefined' && window.AlloModules && window.AlloModules.PersonaRoleSwap && typeof window.AlloModules.PersonaRoleSwap.save === 'function' ? window.AlloModules.PersonaRoleSwap.save : null);
    var failed = { error: true, text: label('save_failed', 'Could not save yet. Your answers are still here, so try again.') };
    if (!saveFn) { setStatus(failed); return; }
    setBusy(true);
    Promise.resolve().then(function () {
      return saveFn({ key: sessionKey, mode: props.mode, entries: entries, checks: { inCharacter: checks.inCharacter === true, usesEvidence: checks.usesEvidence === true, accurate: checks.accurate === true } });
    }).then(function (result) {
      if (roleSwapMountedRef.current) setStatus(result ? { text: label('saved', 'Saved to your work. Your teacher will see it when you hand in your work.') } : failed);
    }).catch(function () { if (roleSwapMountedRef.current) setStatus(failed); }).finally(function () { if (roleSwapMountedRef.current) setBusy(false); });
  };
  var downloadRoleSwapPortfolio = function () {
    var rigorApi = typeof window !== 'undefined' && window.AlloModules && window.AlloModules.PersonaRigor;
    if (!entries.length || !rigorApi || typeof rigorApi.buildInquiryPortfolioHtml !== 'function') return;
    var normExcerpt = _roleSwapNorm(excerpt);
    var _evMatch = function (ev) {
      var k = _roleSwapNorm(ev);
      return Boolean(normExcerpt && k.length >= 12 && normExcerpt.indexOf(k) >= 0);
    };
    var subject = (Array.isArray(props.characters) ? props.characters : []).map(function (c) { return c && c.name; }).filter(Boolean).join(' & ') || 'Role Swap';
    var bodyText = entries.map(function (ent, idx) {
      var found = _evMatch(ent.evidence);
      return 'Q' + (idx + 1) + ' (' + (ent.speaker || 'Figure') + '): ' + (ent.question || '')
        + '\nAnswer: ' + (ent.answer || '')
        + (ent.evidence ? ('\nEvidence: "' + ent.evidence + '"' + (found ? ' [Verified in source]' : '')) : '');
    }).join('\n\n');
    var verifiedQuotes = entries
      .filter(function (ent) { return _evMatch(ent.evidence); })
      .map(function (ent) { return ent.evidence; });
    var checkSummary = [
      checks.inCharacter === true ? 'In character' : null,
      checks.usesEvidence === true ? 'Used evidence' : null,
      checks.accurate === true ? 'Checked accuracy' : null
    ].filter(Boolean);
    var activeTheme = (typeof document !== 'undefined' && document.documentElement)
      ? (((typeof window !== 'undefined' && window.__alloActiveReadingTheme && window.__alloActiveReadingTheme()) || document.documentElement.getAttribute('data-reading-theme')) || ((document.documentElement.classList.contains('theme-contrast') || (document.body && document.body.classList.contains('theme-contrast'))) ? 'highContrast' : (document.documentElement.classList.contains('theme-dark') || document.documentElement.classList.contains('dark') || (document.body && document.body.classList.contains('theme-dark'))) ? 'dark' : 'default'))
      : 'default';
    var html = rigorApi.buildInquiryPortfolioHtml({
      studentName: (typeof props.studentName === 'string' && props.studentName.trim()) ? props.studentName.trim() : 'Student',
      subjectName: 'Role Swap: ' + subject,
      reflectionPrompt: 'Answer interview questions in character using verified evidence from the lesson source.',
      reflectionText: bodyText,
      feedback: checkSummary.length ? ('Self-check completed: ' + checkSummary.join(', ') + '.') : '',
      evidenceCheck: { hasGroundedEvidence: verifiedQuotes.length > 0, citedParagraphs: [], matchedSourceQuotes: verifiedQuotes },
      targetStandards: props.targetStandards || [],
      dokLevel: props.dokLevel || '',
      readingTheme: activeTheme
    });
    var safeSlug = String(subject).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 48) || 'role-swap';
    var filename = 'role-swap-portfolio-' + safeSlug + '.html';
    try {
      var blob = new Blob([html], { type: 'text/html;charset=utf-8' });
      if (typeof window !== 'undefined' && typeof window.safeDownloadBlob === 'function') {
        window.safeDownloadBlob(blob, filename);
        return;
      }
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      try { a.click(); } finally { a.remove(); setTimeout(function () { try { URL.revokeObjectURL(url); } catch (_) {} }, 1500); }
    } catch (_) {}
  };
  var inputClass = 'block w-full min-w-0 rounded-xl border-2 border-slate-300 bg-white p-2 text-sm leading-relaxed text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2';
  var checkItems = [
    ['inCharacter', label('check_character', 'I stayed in character and wrote as they would speak.')],
    ['usesEvidence', label('check_evidence', 'I used evidence from the source.')],
    ['accurate', label('check_accurate', 'My answers fit the history in the source.')]
  ];
  return <section data-persona-role-swap aria-labelledby={baseId + '-title'} className="min-w-0 p-3 sm:p-4 bg-white text-slate-800">
    {props.note}
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h3 id={baseId + '-title'} className="flex items-center gap-2 text-sm font-black text-indigo-900"><PenTool size={16} aria-hidden="true" />{label('title', 'Role Swap: you answer as {name}', { name: names.join(' & ') })}</h3>
      {typeof props.onBack === 'function' && <button type="button" onClick={props.onBack} className="min-h-11 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2">{label('back', 'Back to interview')}</button>}
    </div>
    <p className="mt-1 text-xs leading-relaxed text-slate-600">{label('intro', 'Pick a question. Answer it the way {name} would, in their voice, and back it up with evidence from the source.', { name: names.join(' & ') })}</p>
    {excerpt && <details data-persona-role-swap-source="true" onKeyDown={function (e) { if (e.key !== 'Escape' || e.defaultPrevented || !e.currentTarget.open || e.isComposing || (e.nativeEvent && e.nativeEvent.isComposing) || e.keyCode === 229) return; e.preventDefault(); e.stopPropagation(); e.currentTarget.open = false; e.currentTarget.querySelector('summary')?.focus(); }} className="mt-2 rounded-lg border border-teal-200 bg-teal-50/60 p-2 text-xs text-slate-800">
      <summary className="cursor-pointer font-bold text-teal-900 min-h-11 flex items-center py-1">{label('source', 'Read the source passage')}{indexedSource && indexedSource.paragraphs.length > 0 ? ' (¶1–¶' + indexedSource.paragraphs.length + ')' : ''}</summary>
      <div data-persona-role-swap-passage tabIndex={0} role="region" aria-label={label('source', 'Read the source passage')} className="mt-1 max-h-48 overflow-y-auto whitespace-pre-wrap break-words leading-relaxed focus-visible:outline focus-visible:outline-2 focus-visible:outline-teal-700 space-y-2">
        {indexedSource && indexedSource.paragraphs.length > 0 ? indexedSource.paragraphs.map(function (para) {
          return <p key={para.index} className="leading-relaxed"><span className="me-1.5 inline-block rounded bg-teal-100 px-1.5 py-0.5 font-mono text-xs font-bold text-teal-900">{para.tag}</span>{para.text}</p>;
        }) : excerpt}
      </div>
    </details>}
    <div role="group" data-role-swap-question-group="true" aria-labelledby={baseId + '-title'} onKeyDown={function (e) {
      if (e.defaultPrevented || e.isComposing || (e.nativeEvent && e.nativeEvent.isComposing) || e.keyCode === 229 || e.altKey || e.ctrlKey || e.metaKey) return;
      if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(e.key)) return;
      var btns = Array.from(e.currentTarget.querySelectorAll('button:not([disabled])')).filter(function (b) { return !b.hidden && !b.closest('[hidden], [inert]'); });
      var cur = btns.indexOf(e.target);
      if (cur < 0 || btns.length < 2) return;
      var rtl = false;
      try { rtl = getComputedStyle(e.currentTarget).direction === 'rtl'; } catch (_) { rtl = false; }
      var nextIdx = cur;
      if (e.key === 'Home') nextIdx = 0;
      else if (e.key === 'End') nextIdx = btns.length - 1;
      else if ((e.key === 'ArrowRight' && !rtl) || (e.key === 'ArrowLeft' && rtl)) nextIdx = (cur + 1) % btns.length;
      else nextIdx = (cur - 1 + btns.length) % btns.length;
      e.preventDefault();
      btns[nextIdx]?.focus();
    }} className="mt-3 flex flex-wrap gap-2">
      {questions.map(function (q) {
        var done = Boolean(answers[q.id] && String(answers[q.id].answer || '').trim());
        var text = q.own ? (String((answers[q.id] || {}).question || '').trim() || label('own_question', 'Your own question')) : q.text;
        return <button type="button" key={q.id} data-role-swap-question={q.id} data-role-swap-answered={done ? 'true' : undefined} aria-pressed={active && active.id === q.id} aria-description={done ? label('answered', 'Answered') : undefined}
          onClick={function () { update(function (next) { next.active = q.id; }); }}
          className={'min-h-11 max-w-full text-start rounded-xl border px-3 py-2 text-xs font-bold [overflow-wrap:anywhere] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 ' + (active && active.id === q.id ? 'border-indigo-500 bg-indigo-100 text-indigo-950' : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50')}>
          {done && <CheckCircle2 size={12} aria-hidden="true" className="me-1 inline text-emerald-700" />}
          {names.length > 1 ? q.speaker + ': ' : ''}{text}
        </button>;
      })}
    </div>
    {active && <div className="mt-3 space-y-2">
      {active.own ? <>
        <label htmlFor={baseId + '-question'} className="block text-xs font-bold">{label('own_question', 'Your own question')}</label>
        <input id={baseId + '-question'} type="text" maxLength={500} value={current.question || ''} onChange={function (e) { setField(active, 'question', e.target.value); }} className={inputClass} />
      </> : <p className="text-sm font-bold text-slate-900 [overflow-wrap:anywhere]">{active.text}</p>}
      <label htmlFor={baseId + '-answer'} className="block text-xs font-bold">{label('answer_label', 'Your answer as {name}', { name: active.speaker })}</label>
      <textarea id={baseId + '-answer'} data-role-swap-answer rows={4} maxLength={4000} value={current.answer || ''} onChange={function (e) { setField(active, 'answer', e.target.value); }} className={inputClass + ' min-h-24 resize-y'} />
      <label htmlFor={baseId + '-evidence'} className="block text-xs font-bold">{label('evidence_label', 'Evidence from the source')}</label>
      <textarea id={baseId + '-evidence'} ref={evidenceRef} data-role-swap-evidence rows={2} maxLength={1000} value={current.evidence || ''} onChange={function (e) { setField(active, 'evidence', e.target.value); }} className={inputClass + ' resize-y'} />
      <div className="flex flex-wrap items-center gap-2">
        {excerpt && <button type="button" onMouseDown={function (e) { e.preventDefault(); }} onClick={quoteSelection} className="min-h-11 inline-flex items-center gap-1 rounded-lg border border-teal-300 bg-white px-3 py-2 text-xs font-bold text-teal-900 hover:bg-teal-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-2"><Quote size={14} aria-hidden="true" />{label('quote_selection', 'Use the text I selected')}</button>}
        {evidenceFound && <span data-role-swap-evidence-found className="text-xs font-bold text-emerald-800">{label('evidence_found', 'This quote matches the source passage.')}</span>}
      </div>
    </div>}
    <fieldset className="mt-3 rounded-xl border border-slate-200 p-2">
      <legend className="px-1 text-xs font-bold text-slate-800">{label('check_title', 'Self-check')}</legend>
      {checkItems.map(function (item) {
        return <label key={item[0]} className="flex min-h-11 items-start gap-2 text-xs leading-relaxed text-slate-800">
          <input type="checkbox" data-role-swap-check={item[0]} checked={checks[item[0]] === true} onChange={function (e) { var on = e.target.checked; update(function (next) { next.checks[item[0]] = on; }); }} className="mt-0.5 h-4 w-4" />
          <span>{item[1]}</span>
        </label>;
      })}
    </fieldset>
    {readiness && entries.length > 0 && (
      <div data-role-swap-readiness className="mt-2 rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-xs text-slate-700 space-y-1">
        <div className="flex flex-wrap items-center gap-2 font-bold">
          <span>{readiness.ready ? '✓ Ready to save' : 'Readiness check'}</span>
          <span className="rounded-full bg-white border border-slate-200 px-2 py-0.5 tabular-nums">{readiness.totalWords} words</span>
          {excerpt && <span className={'rounded-full px-2 py-0.5 border ' + (readiness.verifiedQuoteCount > 0 ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-amber-50 border-amber-200 text-amber-900')}>
            {readiness.verifiedQuoteCount > 0 ? ('✓ ' + readiness.verifiedQuoteCount + ' verified quote' + (readiness.verifiedQuoteCount === 1 ? '' : 's')) : 'Add a source quote'}
          </span>}
        </div>
        {readiness.hints.length > 0 && <p className="text-slate-600 leading-relaxed">{readiness.hints[0]}</p>}
      </div>
    )}
    {coachFeedback && (
      <div data-role-swap-coaching role="status" className={'mt-2 rounded-xl border p-3 text-xs space-y-1 ' + (coachFeedback.error ? 'border-amber-200 bg-amber-50 text-amber-900' : 'border-indigo-200 bg-indigo-50 text-indigo-950')}>
        {coachFeedback.strength && <p><strong>Strength:</strong> {coachFeedback.strength}</p>}
        {coachFeedback.evidenceMatchNote && <p><strong>Evidence check:</strong> {coachFeedback.evidenceMatchNote}</p>}
        {coachFeedback.revisionTip && <p><strong>Next step before saving:</strong> {coachFeedback.revisionTip}</p>}
      </div>
    )}
    <div className="mt-3 flex flex-wrap items-center gap-2">
      <button type="button" data-role-swap-save onClick={save} disabled={busy || !entries.length} aria-busy={busy}
        className="min-h-11 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-3 py-2 text-sm font-bold text-white hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed">
        {busy ? <RefreshCw size={16} aria-hidden="true" className="animate-spin motion-reduce:animate-none" /> : <Save size={16} aria-hidden="true" />}
        {label('save', 'Save my Role Swap')}
      </button>
      {typeof window !== 'undefined' && typeof window.AlloModules?.PersonaRigor?.buildInquiryPortfolioHtml === 'function' && (
        <button type="button" data-role-swap-download-portfolio onClick={downloadRoleSwapPortfolio} disabled={!entries.length}
          className="min-h-11 inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-800 hover:bg-slate-50 transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed">
          <Save size={14} aria-hidden="true" />
          Download portfolio
        </button>
      )}
      {props.aiCoachingAvailable && (
        <button type="button" data-role-swap-coach onClick={requestRoleSwapCoaching} disabled={coachBusy || busy || !entries.length} aria-busy={coachBusy}
          className="min-h-11 inline-flex items-center gap-1.5 rounded-lg border border-indigo-300 bg-indigo-50 px-3 py-2 text-xs font-bold text-indigo-900 hover:bg-indigo-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed">
          {coachBusy ? <RefreshCw size={14} aria-hidden="true" className="animate-spin motion-reduce:animate-none" /> : <Sparkles size={14} aria-hidden="true" />}
          {coachBusy ? 'Reviewing draft…' : 'Get AI coaching'}
        </button>
      )}
      <p role={status && status.error ? 'alert' : 'status'} aria-live={status && status.error ? 'assertive' : 'polite'} data-role-swap-status className={'text-xs leading-relaxed ' + (status && status.error ? 'text-red-800 font-semibold' : 'text-emerald-800')}>{status ? status.text : ''}</p>
    </div>
  </section>;
}

function PersonaChatView(props) {
  // State (object-bundle)
  var personaState = (props && props.personaState && typeof props.personaState === 'object') ? props.personaState : {};
  var generatedContent = props.generatedContent;
  var appId = props.appId;
  var studentNickname = props.studentNickname;
  // State reads (scalar/boolean)
  var theme = ['light', 'dark', 'contrast'].includes(props.theme) ? props.theme : 'light';
  var t = typeof props.t === 'function' ? props.t : function (k) { return k; };
  var inquiryLabel = function (key, fallback) { var value = t('persona.inquiry.' + key); return value && value !== 'persona.inquiry.' + key ? value : fallback; };
  var isPersonaFreeResponse = props.isPersonaFreeResponse;
  var showPersonaHints = props.showPersonaHints;
  var personaAutoRead = props.personaAutoRead;
  var personaInput = props.personaInput;
  var personaAutoSend = props.personaAutoSend;
  var isPersonaReflectionOpen = props.isPersonaReflectionOpen;
  var personaDefinitionData = props.personaDefinitionData;
  var reflectionFeedback = props.reflectionFeedback;
  var isGradingReflection = props.isGradingReflection;
  var personaReflectionInput = props.personaReflectionInput;
  var isPersonaDefining = props.isPersonaDefining;
  var isGeneratingReflectionPrompt = props.isGeneratingReflectionPrompt;
  var isTeacherMode = props.isTeacherMode;
  var studentProjectSettings = props.studentProjectSettings || {};
  var dynamicReflectionQuestion = props.dynamicReflectionQuestion;
  var panelTtsPending = Array.isArray(props.panelTtsPending) ? props.panelTtsPending : [];
  var personaTurnHintsViewed = props.personaTurnHintsViewed;
  var playingContentId = props.playingContentId;
  var playbackState = (props && props.playbackState && typeof props.playbackState === 'object') ? props.playbackState : {};
  // Refs
  var fallbackScrollRef = React.useRef(null);
  var personaScrollRef = props.personaScrollRef || fallbackScrollRef;
  var personaDialogRef = React.useRef(null);
  var personaPreviousFocusRef = React.useRef(null);
  var personaDefinitionDialogRef = React.useRef(null);
  var personaDefinitionReturnFocusRef = React.useRef(null);
  var personaReflectionDialogRef = React.useRef(null);
  var personaReflectionReturnFocusRef = React.useRef(null);
  var personaSummaryDialogRef = React.useRef(null);
  var personaSummaryReturnFocusRef = React.useRef(null);
  var personaArchiveReturnFocusRef = React.useRef(null);
  var personaArchiveCloseRef = React.useRef(null);
  // Setters
  var setPersonaState = props.setPersonaState;
  var setPersonaInput = props.setPersonaInput;
  var setPersonaAutoRead = props.setPersonaAutoRead;
  var setShowPersonaHints = props.setShowPersonaHints;
  var setIsPersonaFreeResponse = props.setIsPersonaFreeResponse;
  var setIsPersonaReflectionOpen = props.setIsPersonaReflectionOpen;
  var setPersonaReflectionInput = props.setPersonaReflectionInput;
  var setReflectionFeedback = props.setReflectionFeedback;
  // Handlers
  var handleClosePersonaChat = props.handleClosePersonaChat;
  var handleGenerateReflectionPrompt = props.handleGenerateReflectionPrompt;
  var handlePanelChatSubmit = props.handlePanelChatSubmit;
  var generatePanelFollowUps = props.generatePanelFollowUps;
  var generatePersonaFollowUps = props.generatePersonaFollowUps;
  var handlePersonaChatSubmit = props.handlePersonaChatSubmit;
  var handlePersonaTopicSpark = props.handlePersonaTopicSpark;
  var handleGeneratePersonaSummary = props.handleGeneratePersonaSummary;
  var handleRetryPortraitGeneration = props.handleRetryPortraitGeneration;
  var _aiConfigTickState = React.useState(0);
  var setAiConfigTick = _aiConfigTickState[1];
  var _summaryCopiedState = React.useState(false);
  var summaryCopied = _summaryCopiedState[0];
  var setSummaryCopied = _summaryCopiedState[1];
  var _transcriptCopiedState = React.useState(false);
  var transcriptCopied = _transcriptCopiedState[0];
  var setTranscriptCopied = _transcriptCopiedState[1];
  var _transcriptCopySrState = React.useState('');
  var transcriptCopySrStatus = _transcriptCopySrState[0];
  var setTranscriptCopySrStatus = _transcriptCopySrState[1];
  var transcriptCopyTimerRef = React.useRef(null);
  React.useEffect(function () {
    if (typeof window === 'undefined') return undefined;
    var bump = function () { setAiConfigTick(function (n) { return n + 1; }); };
    window.addEventListener('alloflow:ai-config-changed', bump);
    window.addEventListener('alloflow:student-ai-config-changed', bump);
    window.addEventListener('alloflow:ai-key-lock-changed', bump);
    return function () {
      window.removeEventListener('alloflow:ai-config-changed', bump);
      window.removeEventListener('alloflow:student-ai-config-changed', bump);
      window.removeEventListener('alloflow:ai-key-lock-changed', bump);
    };
  }, []);
  // Hard-deny locks (offline-only, managed policy disabled, secrets locked, QR student mode)
  // always apply regardless of isTeacherMode; student-only lockouts apply when !isTeacherMode.
  var hardTextAiOff = _pcHardAiPolicyBlocked('text');
  var hardImageAiOff = hardTextAiOff || _pcHardAiPolicyBlocked('images');
  var personaStudentTextAiOff = hardTextAiOff || (!isTeacherMode && !_aiUsable('text', typeof window !== 'undefined' ? window.callGemini : undefined));
  var personaStudentImageAiOff = hardImageAiOff || personaStudentTextAiOff || (!isTeacherMode && !_aiUsable('images', typeof window !== 'undefined' ? window.callGeminiImageEdit : undefined));
  if (personaStudentTextAiOff) {
    handlePersonaTopicSpark = null;
    handleGeneratePersonaSummary = null;
    handleGenerateReflectionPrompt = null;
    handleSaveReflection = null;
    generatePanelFollowUps = null;
    generatePersonaFollowUps = null;
  }
  if (personaStudentImageAiOff) handleRetryPortraitGeneration = null;
  var _crisisBannerState = React.useState(null);
  var personaCrisisBanner = _crisisBannerState[0];
  var setPersonaCrisisBanner = _crisisBannerState[1];
  var handleSavePersonaRoleSwap = props.handleSavePersonaRoleSwap;
  var _roleSwapOpenState = React.useState(false);
  var showRoleSwap = personaStudentTextAiOff || _roleSwapOpenState[0];
  var roleSwapToggleRef = React.useRef(null);
  var roleSwapCharacters = (personaState.mode === 'panel' ? (personaState.selectedCharacters || []).slice(0, 2) : [personaState.selectedCharacter]).filter(function (c) { return c && c.name; });
  var roleSwapTitle = (function () {
    var names = roleSwapCharacters.map(function (c) { return c.name; }).join(' & ');
    var value = t('persona.role_swap.title', { name: names });
    return value && value !== 'persona.role_swap.title' ? value : 'Role Swap: you answer as ' + names;
  })();
  var renderPersonaRoleSwap = function () {
    var roleSwapSourceBinding = (generatedContent && generatedContent.config && generatedContent.config.personaSource)
      || (generatedContent && typeof generatedContent.sourceExcerpt === 'string' && generatedContent.sourceExcerpt.trim()
        ? { excerpt: generatedContent.sourceExcerpt }
        : null);
    return <PersonaRoleSwap t={t} personaState={personaState} setPersonaState={setPersonaState} characters={roleSwapCharacters}
      studentName={studentNickname || 'Student'}
      mode={personaState.mode === 'panel' ? 'panel' : 'single'}
      sessionKey={(personaState.mode === 'panel' ? 'panel' : 'single') + ':' + roleSwapCharacters.map(function (c) { return c.name; }).join('|') + ':' + String((generatedContent && generatedContent.id) || '')}
      sourceBinding={roleSwapSourceBinding}
      gradeLevel={props.gradeLevel || (generatedContent && generatedContent.config && generatedContent.config.gradeLevel) || ''}
      targetStandards={props.targetStandards || (generatedContent && generatedContent.config && generatedContent.config.targetStandards) || []}
      dokLevel={props.dokLevel || (generatedContent && generatedContent.config && generatedContent.config.dokLevel) || ''}
      aiCoachingAvailable={!personaStudentTextAiOff}
      onSafetyFlag={props.onSafetyFlag || props.handleAiSafetyFlag || null}
      onSave={typeof handleSavePersonaRoleSwap === 'function' ? handleSavePersonaRoleSwap : null}
      note={personaStudentTextAiOff ? renderPersonaAiOffNote() : null}
      onBack={personaStudentTextAiOff ? null : function () {
        _roleSwapOpenState[1](false);
        setTimeout(function () { if (roleSwapToggleRef.current) roleSwapToggleRef.current.focus(); }, 0);
      }} />;
  };
  var _rigorApi = typeof window !== 'undefined' && window.AlloModules && window.AlloModules.PersonaRigor;
  var _personaSourceBinding = (generatedContent && generatedContent.config && generatedContent.config.personaSource)
    || (generatedContent && typeof generatedContent.sourceExcerpt === 'string' && generatedContent.sourceExcerpt.trim()
      ? { excerpt: generatedContent.sourceExcerpt.trim() } : null);
  var _personaSourceRaw = (_personaSourceBinding && typeof _personaSourceBinding.extendedExcerpt === 'string' && _personaSourceBinding.extendedExcerpt.trim())
    ? _personaSourceBinding.extendedExcerpt.trim()
    : (_personaSourceBinding && typeof _personaSourceBinding.excerpt === 'string' ? _personaSourceBinding.excerpt.trim() : '');
  var _indexedPersonaSource = _personaSourceRaw
    ? (_rigorApi && typeof _rigorApi.indexSourceParagraphs === 'function'
      ? _rigorApi.indexSourceParagraphs(_personaSourceRaw)
      : { paragraphs: _personaSourceRaw.split(/\n{2,}/).map(function (txt, idx) { return { index: idx + 1, tag: '¶' + (idx + 1), text: txt.trim() }; }).filter(function (p) { return p.text; }) })
    : { paragraphs: [] };
  var _sourceDrawerState = React.useState(false);
  var isSourceDrawerOpen = _sourceDrawerState[0];
  var setIsSourceDrawerOpen = _sourceDrawerState[1];
  var _eliminatedState = React.useState({});
  var eliminatedChoices = _eliminatedState[0];
  var setEliminatedChoices = _eliminatedState[1];
  var _teacherTierPreviewState = React.useState(false);
  var showTeacherTierPreview = _teacherTierPreviewState[0];
  var setShowTeacherTierPreview = _teacherTierPreviewState[1];
  var _coachingDismissedState = React.useState(false);
  var coachingDismissed = _coachingDismissedState[0];
  var setCoachingDismissed = _coachingDismissedState[1];
  var _suggestionsKey = JSON.stringify([
    (personaState.suggestions || []).map(function (s) { return typeof s === 'string' ? s : (s && s.text) || ''; }),
    (personaState.panelSuggestions || []).map(function (s) { return s && s.text || ''; })
  ]);
  React.useEffect(function () {
    setEliminatedChoices({});
  }, [_suggestionsKey]);
  React.useEffect(function () {
    setCoachingDismissed(false);
  }, [personaState.lastTurnCoaching]);
  var toggleEliminatedChoice = function (key) {
    setEliminatedChoices(function (prev) {
      var next = Object.assign({}, prev);
      if (next[key]) delete next[key];
      else next[key] = true;
      return next;
    });
  };
  var insertSourceCitation = function (snippet) {
    if (!snippet || typeof setPersonaInput !== 'function') return;
    var cur = typeof personaInput === 'string' ? personaInput : '';
    var sep = cur && !/\s$/.test(cur) ? ' ' : '';
    setPersonaInput((cur + sep + snippet).slice(0, 2000));
  };
  var _handleCrossCheckEvidence = function (info) {
    if (typeof setPersonaInput !== 'function') return;
    var rigorApi = typeof window !== 'undefined' ? window.AlloModules?.PersonaRigor : null;
    var quoteText = info && info.quote ? String(info.quote) : '';
    var paraTag = '';
    if (quoteText && _indexedPersonaSource && Array.isArray(_indexedPersonaSource.paragraphs)) {
      var qNeedle = quoteText.toLowerCase().slice(0, 48);
      var matchedPara = _indexedPersonaSource.paragraphs.find(function (p) {
        return p && p.text && p.text.toLowerCase().indexOf(qNeedle) >= 0;
      });
      if (matchedPara) paraTag = matchedPara.tag;
    }
    var promptQ = typeof rigorApi?.buildEvidenceCrossCheckQuestion === 'function'
      ? rigorApi.buildEvidenceCrossCheckQuestion({
          speakerName: info && info.speakerName,
          quote: quoteText,
          messageText: info && info.messageText,
          mode: info && info.mode,
          paragraphTag: paraTag
        })
      : ('What specific evidence from the lesson supports what ' + ((info && info.speakerName) || 'you') + ' just said?');
    setPersonaInput(promptQ.slice(0, 2000));
    var inputId = (info && info.mode === 'panel') ? 'persona-question-panel' : 'persona-question-single';
    try {
      var el = typeof document !== 'undefined' ? document.getElementById(inputId) : null;
      if (el && typeof el.focus === 'function') el.focus();
    } catch (_) {}
  };
  var renderSourceDrawerToggle = function () {
    if (!_indexedPersonaSource.paragraphs.length) return null;
    return <button type="button"
      data-persona-source-toggle
      aria-expanded={isSourceDrawerOpen}
      onClick={function () { setIsSourceDrawerOpen(function (open) { return !open; }); }}
      className={'min-h-11 px-3 py-2 rounded-lg border shadow-sm transition-all motion-reduce:transition-none flex items-center gap-1.5 text-xs font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2 ' + (isSourceDrawerOpen ? 'bg-teal-700 text-white border-teal-700' : 'bg-teal-50 text-teal-900 border-teal-200 hover:bg-teal-100')}
      title={'Toggle lesson source passage (¶1–¶' + _indexedPersonaSource.paragraphs.length + ')'}
      aria-label={'Toggle lesson source passage (¶1–¶' + _indexedPersonaSource.paragraphs.length + ')'}
    >
      <Quote size={14} aria-hidden="true" />
      <span className="hidden sm:inline">Source (¶1–¶{_indexedPersonaSource.paragraphs.length})</span>
    </button>;
  };
  var renderSourcePassageDrawer = function () {
    if (!isSourceDrawerOpen || !_indexedPersonaSource.paragraphs.length) return null;
    return <section data-persona-source-drawer aria-label={inquiryLabel('source_passage_aria', 'Lesson source passage')} className="shrink-0 border-b border-teal-200 bg-teal-50/90 px-4 py-3 text-xs text-slate-800 max-h-52 overflow-y-auto custom-scrollbar">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
        <span className="font-black text-teal-900 uppercase tracking-wider">Lesson Source Passage (¶1–¶{_indexedPersonaSource.paragraphs.length})</span>
        <div className="flex items-center gap-2">
          {isPersonaFreeResponse && !showRoleSwap && (
            <button type="button"
              data-persona-quote-selection
              onMouseDown={function (e) { e.preventDefault(); }}
              onClick={function () {
                var sel = typeof window !== 'undefined' && window.getSelection ? String(window.getSelection().toString() || '').trim() : '';
                if (sel) insertSourceCitation('"' + sel.slice(0, 240) + '"');
              }}
              className="rounded-md border border-teal-300 bg-white px-2 py-1 text-xs font-bold text-teal-900 hover:bg-teal-100"
            >
              Quote selected text
            </button>
          )}
          <button type="button" onClick={function () { setIsSourceDrawerOpen(false); }} className="rounded-md border border-teal-300 bg-white px-2 py-1 text-xs font-bold text-teal-900 hover:bg-teal-100">Hide</button>
        </div>
      </div>
      <div className="space-y-2">
        {_indexedPersonaSource.paragraphs.map(function (para) {
          return <div key={para.index} className="rounded-lg border border-teal-200/80 bg-white p-2 leading-relaxed">
            <div className="flex items-start justify-between gap-2">
              <p className="min-w-0 flex-1 whitespace-pre-wrap break-words"><span className="me-1.5 inline-block rounded bg-teal-100 px-1.5 py-0.5 font-mono text-xs font-bold text-teal-900">{para.tag}</span>{para.text}</p>
              {isPersonaFreeResponse && !showRoleSwap && (
                <button type="button" data-persona-cite-para={para.index} onClick={function () { insertSourceCitation('[' + para.tag + ']'); }}
                  className="shrink-0 rounded border border-teal-200 bg-teal-50 px-2 py-0.5 text-xs font-bold text-teal-900 hover:bg-teal-100">
                  Cite {para.tag}
                </button>
              )}
            </div>
          </div>;
        })}
      </div>
    </section>;
  };
  var renderLastTurnCoaching = function () {
    var tip = personaState.lastTurnCoaching;
    if (!tip || !tip.note || coachingDismissed || personaState.isLoading) return null;
    return <div data-persona-turn-coaching role="status" className="mx-3 mt-2 rounded-xl border border-indigo-200 bg-indigo-50/90 px-3 py-2 text-xs text-indigo-950 flex items-start justify-between gap-2">
      <div className="min-w-0 flex-1 leading-relaxed">
        <span className="font-black uppercase tracking-wider text-indigo-800 me-1.5">{tip.label || 'Inquiry tip'}:</span>
        <span>{tip.note}</span>
      </div>
      <button type="button" aria-label={inquiryLabel('dismiss_tip_aria', 'Dismiss tip')} onClick={function () { setCoachingDismissed(true); }} className="shrink-0 rounded px-1.5 py-0.5 text-indigo-700 hover:bg-indigo-100 font-bold">×</button>
    </div>;
  };
  var renderTeacherTierInspector = function (options) {
    if (!isTeacherMode || isPersonaFreeResponse) return null;
    var list = Array.isArray(options) ? options : [];
    var hasRanked = list.some(function (item) { return item && typeof item === 'object' && ['good', 'neutral', 'poor'].includes(item.tier); });
    if (!hasRanked) return null;
    var audit = personaState.lastChoiceAudit;
    var qualityLabel = function (val) { return val === 'good' ? 'Strong' : val === 'poor' ? 'Weak' : 'Baseline'; };
    var qualityTone = function (val) { return val === 'good' ? 'bg-emerald-100 text-emerald-900 border-emerald-300' : val === 'poor' ? 'bg-rose-100 text-rose-900 border-rose-300' : 'bg-amber-100 text-amber-900 border-amber-300'; };
    return <div data-teacher-tier-inspector className="px-4 pb-3 pt-1">
      <div className="rounded-xl border border-amber-200 bg-amber-50/80 p-2.5 text-xs text-slate-800">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button type="button" aria-expanded={showTeacherTierPreview} onClick={function () { setShowTeacherTierPreview(function (v) { return !v; }); }}
            className="font-bold text-amber-950 underline decoration-amber-400">
            {showTeacherTierPreview ? 'Hide Teacher Choice Key & Audit' : 'Teacher Only: Preview Choice Key & Rigor Audit'}
          </button>
          {audit && <span className={'rounded-full border px-2 py-0.5 text-xs font-bold ' + (audit.passed ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-amber-100 border-amber-300 text-amber-900')}>
            {audit.passed ? '✓ Haladyna parity OK' : ('Skew flagged (' + (audit.metrics && audit.metrics.lengthRatio) + 'x)')}
          </span>}
        </div>
        {showTeacherTierPreview && (
          <ul className="mt-2 space-y-1.5">
            {list.map(function (opt, idx) {
              var optTier = opt && typeof opt === 'object' ? opt.tier : null;
              var moveName = opt && opt.inquiryMove && _rigorApi && _rigorApi.MOVE_LABELS ? _rigorApi.MOVE_LABELS[opt.inquiryMove] : '';
              var flawName = opt && opt.flawType && _rigorApi && _rigorApi.FLAW_LABELS ? _rigorApi.FLAW_LABELS[opt.flawType] : '';
              return <li key={idx} className="flex flex-wrap items-center gap-1.5 rounded-lg bg-white px-2 py-1 border border-amber-100">
                <span className="font-black text-slate-700">{String.fromCharCode(65 + idx)}.</span>
                <span className={'rounded-full border px-2 py-0.5 text-xs font-bold ' + qualityTone(optTier)}>{qualityLabel(optTier)}</span>
                {(moveName || flawName) && <span className="text-xs font-semibold text-slate-600">· {moveName || flawName}</span>}
                {opt && opt.coachingTip && <span className="text-xs text-slate-600 w-full ps-4">{opt.coachingTip}</span>}
              </li>;
            })}
          </ul>
        )}
      </div>
    </div>;
  };
  var renderRoleSwapToggle = function () {
    if (personaStudentTextAiOff || !roleSwapCharacters.length) return null;
    var roleSwapShortLabel = (typeof t === 'function' && t('persona.role_swap_short') && t('persona.role_swap_short') !== 'persona.role_swap_short') ? t('persona.role_swap_short') : 'Role Swap';
    return <button type="button" ref={roleSwapToggleRef} data-persona-role-swap-toggle aria-pressed={_roleSwapOpenState[0]}
      onClick={function () { _roleSwapOpenState[1](function (open) { return !open; }); }}
      className={'min-h-11 px-3 py-2 rounded-lg border shadow-sm transition-all motion-reduce:transition-none flex items-center gap-1.5 text-xs font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 ' + (_roleSwapOpenState[0] ? 'bg-indigo-100 text-indigo-900 border-indigo-300' : 'bg-white text-indigo-700 border-slate-200 hover:bg-indigo-50')}
      title={roleSwapTitle} aria-label={roleSwapTitle}>
      <PenTool size={16} aria-hidden="true" />
      <span className="hidden sm:inline">{roleSwapShortLabel}</span>
    </button>;
  };
  var handleSavePersonaChat = props.handleSavePersonaChat;
  var handleListPersonaSessionArchive = props.handleListPersonaSessionArchive;
  var handleDownloadPersonaSessionArchive = props.handleDownloadPersonaSessionArchive;
  var handleDeletePersonaSessionArchive = props.handleDeletePersonaSessionArchive;
  var handleSaveReflection = props.handleSaveReflection;
  var handleSetIsPersonaReflectionOpenToFalse = props.handleSetIsPersonaReflectionOpenToFalse;
  var handleSetPersonaDefinitionDataToNull = props.handleSetPersonaDefinitionDataToNull;
  var _rawHandleSpeak = props.handleSpeak;
  var handleSpeak = function () {
    if (_pcIsGlobalMuted()) return;
    if (typeof _rawHandleSpeak === 'function') return _rawHandleSpeak.apply(null, arguments);
  };
  var handleTogglePersonaAutoSend = props.handleTogglePersonaAutoSend;
  var handleToggleShowPersonaHints = props.handleToggleShowPersonaHints;
  var stopPlayback = typeof props.stopPlayback === 'function' ? props.stopPlayback : function () {};
  React.useEffect(function () {
    if (typeof window === 'undefined') return undefined;
    var onMuteChanged = function () {
      if (_pcIsGlobalMuted()) {
        try { stopPlayback(); } catch (_) {}
      }
    };
    window.addEventListener('alloflow-mute-changed', onMuteChanged);
    return function () { window.removeEventListener('alloflow-mute-changed', onMuteChanged); };
  }, [stopPlayback]);
  var _panelChoicePendingState = React.useState(false);
  var panelChoicePending = _panelChoicePendingState[0];
  var setPanelChoicePending = _panelChoicePendingState[1];
  var panelChoicePendingRef = React.useRef(false);
  var _singleChoicePendingState = React.useState(false);
  var singleChoicePending = _singleChoicePendingState[0];
  var setSingleChoicePending = _singleChoicePendingState[1];
  var singleChoicePendingRef = React.useRef(false);
  var _personaSummaryOpenState = React.useState(false);
  var isPersonaSummaryOpen = _personaSummaryOpenState[0];
  var setIsPersonaSummaryOpen = _personaSummaryOpenState[1];
  var _summaryRequestPendingState = React.useState(false);
  var summaryRequestPending = _summaryRequestPendingState[0];
  var setSummaryRequestPending = _summaryRequestPendingState[1];
  var summaryRequestPendingRef = React.useRef(false);
  var _reflectionSubmitPendingState = React.useState(false);
  var reflectionSubmitPending = _reflectionSubmitPendingState[0];
  var setReflectionSubmitPending = _reflectionSubmitPendingState[1];
  var reflectionSubmitPendingRef = React.useRef(false);
  var _suggestionsRetryPendingState = React.useState(false);
  var suggestionsRetryPending = _suggestionsRetryPendingState[0];
  var setSuggestionsRetryPending = _suggestionsRetryPendingState[1];
  var suggestionsRetryPendingRef = React.useRef(false);
  var _topicSparkPendingState = React.useState(false);
  var topicSparkPending = _topicSparkPendingState[0];
  var setTopicSparkPending = _topicSparkPendingState[1];
  var topicSparkPendingRef = React.useRef(false);
  var reflectionOpenPendingRef = React.useRef(false);
  var _transcriptSavePendingState = React.useState(false);
  var transcriptSavePending = _transcriptSavePendingState[0];
  var setTranscriptSavePending = _transcriptSavePendingState[1];
  var transcriptSavePendingRef = React.useRef(false);
  var transcriptSaveResetTimerRef = React.useRef(null);
  var resumeActionPendingRef = React.useRef(false);
  var personaReflectionText = typeof personaReflectionInput === 'string' ? personaReflectionInput : '';
  var reflectionBusy = Boolean(isGradingReflection || reflectionSubmitPending);
  var summaryBusy = Boolean(personaState.isGeneratingSummary || summaryRequestPending);
  var composerLabel = function (key, fallback, params) {
    var value = t('persona.composer.' + key, params || {});
    return value && value !== 'persona.composer.' + key ? value : fallback;
  };
  var recoveryLabel = function (key, fallback) {
    var value = t('persona.recovery.' + key);
    return value && value !== 'persona.recovery.' + key ? value : fallback;
  };
  var navigationLabel = function (key, fallback) {
    var value = t('persona.navigation.' + key);
    return value && value !== 'persona.navigation.' + key ? value : fallback;
  };
  var archiveActionLabel = function (key, fallback) {
    var value = t('persona.archive_actions.' + key);
    return value && value !== 'persona.archive_actions.' + key ? value : fallback;
  };
  var _characterDetailsOpenState = React.useState(false);
  var characterDetailsOpen = _characterDetailsOpenState[0];
  var setCharacterDetailsOpen = _characterDetailsOpenState[1];
  var _conversationPositionState = React.useState({ away: false, unread: false });
  var conversationPosition = _conversationPositionState[0];
  var setConversationPosition = _conversationPositionState[1];
  var conversationHistory = personaState.chatHistory || [];
  var latestConversationMessage = conversationHistory[conversationHistory.length - 1];
  var latestReplySignature = latestConversationMessage && latestConversationMessage.role === 'model'
    ? JSON.stringify([conversationHistory.length, latestConversationMessage.text, latestConversationMessage.speakerName || '']) : null;
  var previousReplySignatureRef = React.useRef(latestReplySignature);
  React.useEffect(function () {
    if (latestReplySignature && latestReplySignature !== previousReplySignatureRef.current && personaScrollRef.current && personaScrollRef.current.__alloStickToBottom === false) {
      setConversationPosition({ away: true, unread: true });
    }
    previousReplySignatureRef.current = latestReplySignature;
  }, [latestReplySignature, personaScrollRef]);
  var handlePersonaConversationScroll = function (event) {
    var node = event.currentTarget;
    var away = node.scrollHeight - node.scrollTop - node.clientHeight >= 120;
    node.__alloStickToBottom = !away;
    setConversationPosition(function (previous) {
      var unread = away && previous.unread;
      return previous.away === away && previous.unread === unread ? previous : { away: away, unread: unread };
    });
  };
  var jumpToLatestPersonaReply = function () {
    var node = personaScrollRef.current;
    if (!node) return;
    node.__alloStickToBottom = true;
    node.scrollTop = node.scrollHeight;
    setConversationPosition({ away: false, unread: false });
    node.focus({ preventScroll: true });
  };
  var renderPersonaLatestControl = function () {
    if (!conversationPosition.away) return null;
    return <div data-persona-latest-control className="shrink-0 border-t border-indigo-100 bg-white px-3 py-2 text-center">
      <button type="button" onClick={jumpToLatestPersonaReply} className="min-h-11 rounded-lg border border-indigo-300 bg-indigo-50 px-4 py-2 text-sm font-bold text-indigo-800 hover:bg-indigo-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2">
        {conversationPosition.unread && <span>{navigationLabel('new_reply', 'New reply')} · </span>}{navigationLabel('latest', 'Jump to latest')}
      </button>
      <span className="sr-only" role="status" aria-live="polite">{conversationPosition.unread ? navigationLabel('new_reply_announcement', 'A new reply is available. Use Jump to latest to read it.') : ''}</span>
    </div>;
  };
  var renderPersonaAiOffNote = function () {
    return <p data-persona-ai-off role="status" className="m-3 rounded-xl border border-slate-300 bg-slate-50 p-3 text-center text-xs leading-relaxed text-slate-700">
      {recoveryLabel('ai_off', "This interview needs AI, which isn't available here. You can still read the greeting and the profile.")}
    </p>;
  };
  var renderPersonaTurnError = function () {
    if (!personaState.turnError || personaState.isLoading) return null;
    return <div data-persona-turn-error id="persona-turn-error" role="alert" className="m-3 rounded-xl border border-red-200 bg-red-50 p-3 text-xs leading-relaxed text-red-900">
      <p className="font-bold">{recoveryLabel('reply_failed', 'The reply could not be completed.')}</p>
      <p className="mt-1">{isPersonaFreeResponse
        ? recoveryLabel('draft_kept', 'Your question is still in the box. Select Send question when you are ready to try again.')
        : recoveryLabel('choice_kept', 'Your choices are still available. Choose a response to try again.')}</p>
      {isPersonaFreeResponse && personaAutoSend && <p className="mt-1">{recoveryLabel('auto_send_paused', 'Auto-Send is paused until you send a question.')}</p>}
    </div>;
  };
  var renderPersonaHintRecovery = function (panel) {
    if (!isPersonaFreeResponse || !showPersonaHints || personaState.isLoading) return null;
    var suggestions = panel ? personaState.panelSuggestions : personaState.suggestions;
    var error = panel ? personaState.panelSuggestionsError : personaState.suggestionsError;
    var busy = suggestionsRetryPending || (panel ? personaState.isGeneratingPanelSuggestions : personaState.isGeneratingSuggestions);
    if (Array.isArray(suggestions) && suggestions.length > 0 && !error) return null;
    return <div data-persona-hint-recovery role="status" aria-live="polite" className="mb-3 flex flex-wrap items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 p-3 text-xs leading-relaxed text-indigo-900">
      <span>{busy ? recoveryLabel('hints_loading', 'Preparing question ideas…') : error ? recoveryLabel('hints_failed', 'Some question ideas could not load. You can still write your own question.') : recoveryLabel('hints_empty', 'Need a starting point? Generate a few question ideas, or write your own.')}</span>
      {!busy && <button type="button" onClick={() => _retryPersonaChoices(panel ? 'panel' : 'single')}
        className="min-h-11 rounded-lg border border-indigo-300 bg-white px-3 py-2 font-bold text-indigo-800 hover:bg-indigo-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2">
        {recoveryLabel('hints_retry', 'Get question ideas')}
      </button>}
    </div>;
  };
  var renderPersonaComposer = function (panel) {
    var id = 'persona-question-' + (panel ? 'panel' : 'single');
    var value = typeof personaInput === 'string' ? personaInput : '';
    var busy = personaState.isLoading || panelChoicePending;
    var send = function () {
      if (busy || personaStudentTextAiOff || !value.trim()) return;
      var crisis = _pcScreenCrisis(value, { onSafetyFlag: props.onSafetyFlag || props.handleAiSafetyFlag || null, source: panel ? 'persona_panel_chat' : 'persona_single_chat' });
      if (crisis) { setPersonaCrisisBanner(crisis.message); return; }
      if (personaCrisisBanner) setPersonaCrisisBanner(null);
      if (panel) { if (typeof handlePanelChatSubmit === 'function') handlePanelChatSubmit(value); }
      else if (typeof handlePersonaChatSubmit === 'function') handlePersonaChatSubmit();
    };
    return <section data-persona-composer className="min-w-0 p-3 sm:p-4 bg-white text-slate-800">
      {personaCrisisBanner && (
        <div role="alert" data-persona-crisis-banner className="mb-3 rounded-xl border-2 border-rose-300 bg-rose-50 p-3 text-xs font-semibold leading-relaxed text-rose-950">
          {personaCrisisBanner}
        </div>
      )}
      {personaState.preflightNudge && !personaState.isLoading && (
        <div role="status" data-persona-preflight-nudge className="mb-3 rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs text-amber-950 space-y-2">
          <div className="flex items-start justify-between gap-2">
            <p className="font-bold leading-relaxed">{personaState.preflightNudge.nudge}</p>
            <button type="button" aria-label={inquiryLabel('dismiss_coaching_nudge_aria', 'Dismiss coaching nudge')} onClick={function () { if (typeof setPersonaState === 'function') setPersonaState(function (p) { return Object.assign({}, p, { preflightNudge: null }); }); try { document.getElementById(id)?.focus(); } catch (_) {} }} className="min-h-11 min-w-11 shrink-0 inline-flex items-center justify-center rounded font-bold text-amber-800 hover:bg-amber-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-700">×</button>
          </div>
          {Array.isArray(personaState.preflightNudge.stems) && personaState.preflightNudge.stems.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {personaState.preflightNudge.stems.map(function (stem, sIdx) {
                return <button type="button" key={sIdx} onClick={function () {
                  setPersonaInput(stem);
                  if (typeof setPersonaState === 'function') setPersonaState(function (p) { return Object.assign({}, p, { preflightNudge: null }); });
                  try { document.getElementById(id)?.focus(); } catch (_) {}
                }} className="min-h-11 rounded-lg border border-amber-300 bg-white px-2.5 py-1.5 text-start text-xs font-semibold text-amber-950 hover:bg-amber-100">
                  {stem}
                </button>;
              })}
            </div>
          )}
        </div>
      )}
      {renderPersonaTurnError()}
      {renderPersonaHintRecovery(panel)}
      <div className="mb-1 flex items-center justify-between gap-2">
        <label htmlFor={id} className="block text-sm font-bold">{composerLabel(panel ? 'panel_label' : 'single_label', panel ? 'Your question for the panel' : 'Your question')}</label>
        <span data-persona-composer-count className="text-xs font-medium text-slate-600 tabular-nums">{value.length} / 2000</span>
      </div>
      <p id={id + '-guide'} className="text-xs leading-relaxed text-slate-600 mb-2">{composerLabel(panel ? 'panel_guide' : 'single_guide', panel ? 'Ask both figures to compare their ideas, explain a difference, or support a claim with evidence.' : 'Ask about an idea, request an example, or follow up with evidence from the lesson.')}</p>
      {/* Read-only, not disabled, while a reply is pending: disabling the focused box dropped focus out of the dialog. */}
      <textarea id={id} rows={2} maxLength={2000} value={value} onChange={(e) => setPersonaInput(e.target.value)}
        aria-describedby={id + '-guide ' + id + '-keys' + (personaState.turnError ? ' persona-turn-error' : '')}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.shiftKey && !e.ctrlKey && !e.metaKey && !e.altKey && !e.isComposing && !(e.nativeEvent && e.nativeEvent.isComposing) && e.keyCode !== 229) {
            e.preventDefault(); send();
          }
        }}
        placeholder={panel ? (t('persona.panel_question_placeholder') || 'Ask the panel a question…') : (t('persona.character_question_placeholder', { name: personaState.selectedCharacter?.name }) || 'Ask a question…')}
        readOnly={busy}
        aria-disabled={busy || undefined}
        className={"block w-full min-w-0 min-h-20 max-h-40 resize-y rounded-xl border-2 border-slate-300 bg-white p-3 text-base leading-relaxed text-slate-900 placeholder:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2" + (busy ? ' opacity-60 cursor-wait' : '')} />
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <p id={id + '-keys'} className="text-xs leading-relaxed text-slate-600">{composerLabel('keyboard', 'Enter to send · Shift + Enter for a new line.')}</p>
          {typeof window !== 'undefined' && (window.AlloModules?.DictationButton || window.AlloDictationButton) && React.createElement(window.AlloModules?.DictationButton || window.AlloDictationButton, {
            t: t,
            disabled: busy,
            label: composerLabel('dictate', 'Dictate'),
            onTranscript: function (spoken) {
              var clean = String(spoken || '').trim();
              if (!clean) return;
              var prev = String(value || '');
              var el = typeof document !== 'undefined' ? document.getElementById(id) : null;
              var hasExplicitCaret = !personaAutoSend && el && Number.isInteger(el.selectionStart) && Number.isInteger(el.selectionEnd) && ((typeof document !== 'undefined' && document.activeElement === el) || el.selectionStart > 0 || el.selectionEnd > 0);
              var start = hasExplicitCaret ? Math.max(0, Math.min(prev.length, el.selectionStart)) : prev.length;
              var end = hasExplicitCaret ? Math.max(start, Math.min(prev.length, el.selectionEnd)) : start;
              var before = prev.slice(0, start);
              var after = prev.slice(end);
              var lead = before && !/[\s(\[“‘]$/.test(before) ? ' ' : '';
              var trail = after && !/^[\s.,?!:)\]”’،؛؟]/.test(after) ? ' ' : '';
              var merged = (before + lead + clean + trail + after).slice(0, 2000);
              setPersonaInput(merged);
              if (personaAutoSend && merged.trim() && !busy && !personaStudentTextAiOff) {
                var crisis = _pcScreenCrisis(merged, { onSafetyFlag: props.onSafetyFlag || props.handleAiSafetyFlag || null, source: panel ? 'persona_panel_dictate' : 'persona_single_dictate' });
                if (crisis) { setPersonaCrisisBanner(crisis.message); return; }
                if (panel) { if (typeof handlePanelChatSubmit === 'function') handlePanelChatSubmit(merged); }
                else if (typeof handlePersonaChatSubmit === 'function') handlePersonaChatSubmit(merged);
              } else if (el && el.isConnected && typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
                var caretPos = Math.min(merged.length, before.length + lead.length + clean.length);
                window.requestAnimationFrame(function () {
                  if (!el.isConnected) return;
                  try { el.focus(); if (typeof el.setSelectionRange === 'function') el.setSelectionRange(caretPos, caretPos); } catch (_) {}
                });
              }
            },
          })}
        </div>
        <div className="flex items-center gap-2">
          {value.trim().length > 0 && !busy && (
            <button type="button" data-persona-clear-draft onClick={() => { setPersonaInput(''); try { document.getElementById(id)?.focus(); } catch (_) {} }}
              className="min-h-11 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2">
              {composerLabel('clear', 'Clear')}
            </button>
          )}
          <button type="button" onClick={send} disabled={busy || !value.trim()} aria-busy={busy}
            className="min-h-11 inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-3 py-2 text-sm font-bold text-white hover:bg-indigo-700 transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed">
            {busy ? <RefreshCw size={16} aria-hidden="true" className="animate-spin motion-reduce:animate-none" /> : <Send size={16} aria-hidden="true" />}
            {composerLabel('send', 'Send question')}
          </button>
        </div>
      </div>
    </section>;
  };
  var _rawHandlePersonaChatSubmit = handlePersonaChatSubmit;
  var personaChatMountedRef = React.useRef(true);
  React.useEffect(function () {
    personaChatMountedRef.current = true;
    return function () {
      personaChatMountedRef.current = false;
      if (transcriptCopyTimerRef.current) {
        clearTimeout(transcriptCopyTimerRef.current);
        transcriptCopyTimerRef.current = null;
      }
    };
  }, []);
  React.useEffect(function () {
    if (transcriptCopyTimerRef.current) {
      clearTimeout(transcriptCopyTimerRef.current);
      transcriptCopyTimerRef.current = null;
    }
    setTranscriptCopied(false);
    setTranscriptCopySrStatus('');
  }, [generatedContent && generatedContent.id, personaState.mode, personaState.selectedCharacter && personaState.selectedCharacter.name]);
  handlePersonaChatSubmit = function (inputOverride, fromSuggestion) {
    if (fromSuggestion) {
      var text = typeof inputOverride === 'string' ? inputOverride : '';
      if (singleChoicePendingRef.current || singleChoicePending || personaState.isLoading || !text.trim()) return;
      singleChoicePendingRef.current = true;
      setSingleChoicePending(true);
      return Promise.resolve().then(function () { return _rawHandlePersonaChatSubmit(text, true); })
        .catch(function () {})
        .finally(function () {
          singleChoicePendingRef.current = false;
          if (personaChatMountedRef.current) setSingleChoicePending(false);
        });
    }
    return _rawHandlePersonaChatSubmit(inputOverride, fromSuggestion);
  };
  var _handlePanelChoice = function (option) {
    if (panelChoicePendingRef.current || panelChoicePending || personaState.isLoading || !option || typeof option.text !== 'string' || !option.text.trim()) return;
    panelChoicePendingRef.current = true;
    setPanelChoicePending(true);
    Promise.resolve().then(function () { return handlePanelChatSubmit(option.text, true); })
      .catch(function () {})
      .finally(function () {
        panelChoicePendingRef.current = false;
        if (personaChatMountedRef.current) setPanelChoicePending(false);
      });
  };
  var _requestPersonaSummary = function (options) {
    if (summaryRequestPendingRef.current || personaState.isGeneratingSummary || typeof handleGeneratePersonaSummary !== 'function') return Promise.resolve(null);
    summaryRequestPendingRef.current = true;
    setSummaryRequestPending(true);
    return Promise.resolve().then(function () { return handleGeneratePersonaSummary(options); })
      .catch(function () {})
      .finally(function () {
        summaryRequestPendingRef.current = false;
        if (personaChatMountedRef.current) setSummaryRequestPending(false);
      });
  };
  var _openPersonaSummary = function () {
    if (personaDefinitionData && typeof handleSetPersonaDefinitionDataToNull === 'function') handleSetPersonaDefinitionDataToNull();
    setIsPersonaSummaryOpen(true);
    if (!personaState.personaSummary && !summaryBusy) {
      _requestPersonaSummary();
    }
  };
  var _retryPersonaSummary = function () {
    if (summaryBusy || !canGeneratePersonaSummary) return;
    _requestPersonaSummary({ force: Boolean(personaState.personaSummary) });
  };
  var _submitPersonaReflection = function () {
    if (personaStudentTextAiOff || reflectionSubmitPendingRef.current || reflectionBusy || isGeneratingReflectionPrompt || !personaReflectionText.trim() || typeof handleSaveReflection !== 'function') return;
    var crisis = _pcScreenCrisis(personaReflectionText, { onSafetyFlag: props.onSafetyFlag || props.handleAiSafetyFlag || null, source: 'persona_reflection' });
    if (crisis) {
      setPersonaCrisisBanner(crisis.message);
      if (typeof setReflectionFeedback === 'function') setReflectionFeedback({ feedback: crisis.message, score: null, xpEarned: 0 });
      return;
    }
    reflectionSubmitPendingRef.current = true;
    setReflectionSubmitPending(true);
    Promise.resolve().then(function () { return handleSaveReflection(); })
      .catch(function () {})
      .finally(function () {
        reflectionSubmitPendingRef.current = false;
        if (personaChatMountedRef.current) setReflectionSubmitPending(false);
      });
  };
  var _retryPersonaChoices = function (mode) {
    var isPanel = mode === 'panel';
    var isGenerating = isPanel ? personaState.isGeneratingPanelSuggestions : personaState.isGeneratingSuggestions;
    var generator = isPanel ? generatePanelFollowUps : generatePersonaFollowUps;
    if (suggestionsRetryPendingRef.current || personaState.isLoading || isGenerating || typeof generator !== 'function') return;
    suggestionsRetryPendingRef.current = true;
    setSuggestionsRetryPending(true);
    var request = isPanel
      ? function () { return generator(personaState.chatHistory, personaState.selectedCharacters?.[0], personaState.selectedCharacters?.[1]); }
      : function () { return generator(personaState.chatHistory, personaState.selectedCharacter, 6); };
    Promise.resolve().then(request).catch(function () {}).finally(function () {
      suggestionsRetryPendingRef.current = false;
      if (personaChatMountedRef.current) setSuggestionsRetryPending(false);
    });
  };
  var _requestPersonaTopicSpark = function () {
    if (topicSparkPendingRef.current || personaState.isLoading || personaState.isGeneratingTopicSpark || Number(personaState.topicSparkCount || 0) >= 2 || typeof handlePersonaTopicSpark !== 'function') return;
    topicSparkPendingRef.current = true;
    setTopicSparkPending(true);
    Promise.resolve().then(function () { return handlePersonaTopicSpark(); }).catch(function () {}).finally(function () {
      topicSparkPendingRef.current = false;
      if (personaChatMountedRef.current) setTopicSparkPending(false);
    });
  };
  var _openPersonaReflection = function () {
    if (reflectionOpenPendingRef.current || personaState.isLoading || isGeneratingReflectionPrompt || typeof handleGenerateReflectionPrompt !== 'function') return;
    try { if (typeof window !== 'undefined') window.__alloPersonaReflectionRevision = null; } catch (_) {}
    reflectionOpenPendingRef.current = true;
    if (personaDefinitionData && typeof handleSetPersonaDefinitionDataToNull === 'function') handleSetPersonaDefinitionDataToNull();
    setIsPersonaReflectionOpen(true);
    Promise.resolve().then(function () { return handleGenerateReflectionPrompt(); }).catch(function () {}).finally(function () {
      reflectionOpenPendingRef.current = false;
    });
  };
  var _savePersonaTranscript = function () {
    if (transcriptSavePendingRef.current || personaState.isLoading || !(personaState.chatHistory || []).length || typeof handleSavePersonaChat !== 'function') return;
    transcriptSavePendingRef.current = true;
    setTranscriptSavePending(true);
    Promise.resolve().then(function () { return handleSavePersonaChat(); }).catch(function () {}).finally(function () {
      if (transcriptSaveResetTimerRef.current) window.clearTimeout(transcriptSaveResetTimerRef.current);
      transcriptSaveResetTimerRef.current = window.setTimeout(function () {
        transcriptSaveResetTimerRef.current = null;
        transcriptSavePendingRef.current = false;
        setTranscriptSavePending(false);
      }, 500);
    });
  };
  var _archiveOpenState = React.useState(false);
  var isPersonaArchiveOpen = _archiveOpenState[0];
  var setIsPersonaArchiveOpen = _archiveOpenState[1];
  var _archiveRowsState = React.useState(null);
  var personaArchiveRows = _archiveRowsState[0];
  var setPersonaArchiveRows = _archiveRowsState[1];
  var _archiveErrorState = React.useState(false);
  var personaArchiveError = _archiveErrorState[0];
  var setPersonaArchiveError = _archiveErrorState[1];
  var _archiveActionState = React.useState(null);
  var personaArchiveAction = _archiveActionState[0];
  var setPersonaArchiveAction = _archiveActionState[1];
  var personaArchiveBusyKey = personaArchiveAction && personaArchiveAction.status === 'pending' ? personaArchiveAction.key : null;
  // Lock synchronously: repeated activation can happen before React renders.
  var _archiveActionRef = React.useRef(null);
  var _archiveConfirmState = React.useState(null);
  var personaArchiveConfirmKey = _archiveConfirmState[0];
  var setPersonaArchiveConfirmKey = _archiveConfirmState[1];
  var _archiveRequestSeqRef = React.useRef(0);
  var _loadPersonaArchive = function () {
    if (typeof handleListPersonaSessionArchive !== 'function') return;
    var seq = ++_archiveRequestSeqRef.current;
    setPersonaArchiveRows(null);
    setPersonaArchiveError(false);
    Promise.resolve().then(function () { return handleListPersonaSessionArchive(); }).then(function (result) {
      if (!personaChatMountedRef.current || _archiveRequestSeqRef.current !== seq) return;
      if (result && Array.isArray(result.sessions)) {
        setPersonaArchiveRows(result);
      } else {
        setPersonaArchiveRows({ sessions: [], unreadable: [] });
        setPersonaArchiveError(true);
      }
    }).catch(function () {
      if (!personaChatMountedRef.current || _archiveRequestSeqRef.current !== seq) return;
      setPersonaArchiveRows({ sessions: [], unreadable: [] });
      setPersonaArchiveError(true);
    });
  };
  React.useEffect(function () {
    if (!isPersonaArchiveOpen) return;
    return function () {
      var previous = personaArchiveReturnFocusRef.current;
      if (previous && previous.isConnected && typeof previous.focus === 'function') previous.focus({ preventScroll: true });
      personaArchiveReturnFocusRef.current = null;
    };
  }, [isPersonaArchiveOpen]);
  var _openPersonaArchive = function (event) {
    personaArchiveReturnFocusRef.current = event && event.currentTarget ? event.currentTarget : document.activeElement;
    setIsPersonaArchiveOpen(true);
    setPersonaArchiveConfirmKey(null);
    setPersonaArchiveAction(_archiveActionRef.current);
    _loadPersonaArchive();
  };
  var _runPersonaArchiveAction = function (row, kind, request) {
    if (_archiveActionRef.current) return;
    var action = { key: row.key, kind: kind, status: 'pending' };
    _archiveActionRef.current = action;
    setPersonaArchiveConfirmKey(null);
    setPersonaArchiveAction(action);
    Promise.resolve().then(request).then(function (ok) {
      // Host handlers report storage/download failures as null as well as rejects.
      if (ok !== true) throw new Error('Persona archive action failed');
      if (!personaChatMountedRef.current) return;
      if (kind === 'delete') {
        setPersonaArchiveAction(null);
        var closeControl = personaArchiveCloseRef.current;
        if (closeControl && closeControl.isConnected) closeControl.focus({ preventScroll: true });
        _loadPersonaArchive();
      } else {
        setPersonaArchiveAction({ key: row.key, kind: kind, status: 'complete' });
      }
    }).catch(function () {
      if (personaChatMountedRef.current) setPersonaArchiveAction({ key: row.key, kind: kind, status: 'failed' });
    }).finally(function () {
      if (_archiveActionRef.current === action) _archiveActionRef.current = null;
    });
  };
  var _archiveDownload = function (row, format) {
    if (_archiveActionRef.current || !row || typeof handleDownloadPersonaSessionArchive !== 'function') return;
    _runPersonaArchiveAction(row, format, function () { return handleDownloadPersonaSessionArchive(row.key, format); });
  };
  var _archiveDelete = function (row) {
    if (_archiveActionRef.current || !row || typeof handleDeletePersonaSessionArchive !== 'function') return;
    // Two-tap arm: the first tap turns the button into a confirm control, the
    // second deletes. No window.confirm - it is blocked in embedded hosts.
    if (personaArchiveConfirmKey !== row.key) {
      setPersonaArchiveAction(null);
      setPersonaArchiveConfirmKey(row.key);
      return;
    }
    _runPersonaArchiveAction(row, 'delete', function () { return handleDeletePersonaSessionArchive(row.key); });
  };
  var personaCloseHandlerRef = React.useRef(handleClosePersonaChat);
  personaCloseHandlerRef.current = handleClosePersonaChat;

  // WCAG 2.4.3 / 2.1.1: contain focus in the modal, support Escape,
  // focus the close control on entry, and restore the invoking control.
  React.useEffect(function () {
    return function () {
      if (transcriptSaveResetTimerRef.current) window.clearTimeout(transcriptSaveResetTimerRef.current);
      transcriptSaveResetTimerRef.current = null;
      transcriptSavePendingRef.current = false;
    };
  }, []);

  React.useEffect(function () {
    var dialog = personaDialogRef.current;
    if (!dialog) return undefined;
    _ensurePersonaChatA11yCss();
    personaPreviousFocusRef.current = document.activeElement;
    var focusTimer = window.setTimeout(function () {
      var initial = dialog.querySelector('[data-persona-initial-focus]');
      if (initial && initial.isConnected && typeof initial.focus === 'function') initial.focus();
      else if (dialog.isConnected) dialog.focus();
    }, 0);
    var focusableSelector = 'button:not([disabled]), a[href], input:not([disabled]), textarea:not([disabled]), select:not([disabled]), summary, [tabindex]:not([tabindex="-1"])';
    var handleDialogKeyDown = function (event) {
      if (event.defaultPrevented || event.isComposing || (event.nativeEvent && event.nativeEvent.isComposing) || event.keyCode === 229) return;
      if (event.key === 'Escape') {
        if (event.ctrlKey || event.metaKey || event.altKey) return;
        if (event.target && typeof event.target.closest === 'function' && event.target.closest('[data-persona-definition-dialog], [data-persona-reflection-dialog], [data-persona-summary-dialog], [data-persona-archive-dialog]')) {
          return;
        }
        var openDetails = event.target && typeof event.target.closest === 'function' ? event.target.closest('details[open]') : null;
        if (openDetails) {
          event.preventDefault();
          event.stopPropagation();
          openDetails.open = false;
          openDetails.querySelector('summary')?.focus();
          return;
        }
        // Role Swap holds unsaved student writing; Escape there must not close (and erase) it.
        if (event.target && typeof event.target.closest === 'function' && event.target.closest('[data-persona-role-swap]')) return;
        // Closing erases the interview, so Escape while typing does not close it.
        if (event.target && (/^(TEXTAREA|INPUT|SELECT)$/.test(event.target.tagName || '') || event.target.isContentEditable)) return;
        event.preventDefault();
        if (typeof personaCloseHandlerRef.current === 'function') personaCloseHandlerRef.current();
        return;
      }
      if (event.key !== 'Tab') return;
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      var scope = dialog.querySelector('[data-persona-archive-dialog]')
        || dialog.querySelector('[data-persona-summary-dialog]')
        || dialog.querySelector('[data-persona-reflection-dialog]')
        || dialog.querySelector('[data-persona-definition-dialog]')
        || dialog;
      var focusable = Array.prototype.filter.call(scope.querySelectorAll(focusableSelector), function (element) {
        return element.getAttribute('aria-hidden') !== 'true' && element.getAttribute('aria-disabled') !== 'true' && !element.hasAttribute('inert') && (element.offsetParent !== null || element === document.activeElement);
      });
      if (!focusable.length) {
        event.preventDefault();
        scope.focus();
        return;
      }
      var first = focusable[0];
      var last = focusable[focusable.length - 1];
      if (event.shiftKey && (document.activeElement === first || !scope.contains(document.activeElement))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    dialog.addEventListener('keydown', handleDialogKeyDown);
    return function () {
      window.clearTimeout(focusTimer);
      dialog.removeEventListener('keydown', handleDialogKeyDown);
      var previous = personaPreviousFocusRef.current;
      if (previous && previous.isConnected && typeof previous.focus === 'function') previous.focus();
    };
  }, []);

  React.useEffect(function () {
    if (!personaDefinitionData) return undefined;
    var dialog = personaDefinitionDialogRef.current;
    if (!dialog) return undefined;
    personaDefinitionReturnFocusRef.current = document.activeElement;
    var focusTimer = window.setTimeout(function () {
      var initial = dialog.querySelector('[data-definition-initial-focus]');
      if (initial && typeof initial.focus === 'function') initial.focus();
    }, 0);
    return function () {
      window.clearTimeout(focusTimer);
      var previous = personaDefinitionReturnFocusRef.current;
      if (previous && previous.isConnected && typeof previous.focus === 'function') previous.focus();
    };
  }, [!!personaDefinitionData]);

  React.useEffect(function () {
    if (!isPersonaReflectionOpen) return undefined;
    var dialog = personaReflectionDialogRef.current;
    if (!dialog) return undefined;
    personaReflectionReturnFocusRef.current = document.activeElement;
    var focusTimer = window.setTimeout(function () {
      var initial = dialog.querySelector('textarea:not([disabled]), button:not([disabled]), [tabindex]:not([tabindex="-1"])');
      if (initial && typeof initial.focus === 'function') initial.focus();
      else dialog.focus();
    }, 0);
    return function () {
      window.clearTimeout(focusTimer);
      var previous = personaReflectionReturnFocusRef.current;
      if (previous && previous.isConnected && typeof previous.focus === 'function') previous.focus();
    };
  }, [isPersonaReflectionOpen]);

  React.useEffect(function () {
    if (!isPersonaSummaryOpen) return undefined;
    var dialog = personaSummaryDialogRef.current;
    if (!dialog) return undefined;
    personaSummaryReturnFocusRef.current = document.activeElement;
    var focusTimer = window.setTimeout(function () {
      var initial = dialog.querySelector('[data-persona-summary-initial-focus]');
      if (initial && typeof initial.focus === 'function') initial.focus();
      else dialog.focus();
    }, 0);
    return function () {
      window.clearTimeout(focusTimer);
      var previous = personaSummaryReturnFocusRef.current;
      if (previous && previous.isConnected && typeof previous.focus === 'function') previous.focus();
    };
  }, [isPersonaSummaryOpen]);

  // Pure helpers
  var bionicOn = (typeof window !== 'undefined' && typeof window.__alloUseBionic === 'function') ? window.__alloUseBionic() : false;
  var bt = function (s) { return (bionicOn && typeof s === 'string' && typeof window !== 'undefined' && typeof window.__alloBionicReact === 'function') ? window.__alloBionicReact(s) : s; };
  var splitTextToSentences = props.splitTextToSentences;
  var formatInteractiveText = props.formatInteractiveText;
  // Components
  var ErrorBoundary = props.ErrorBoundary;
  var CharacterColumn = props.CharacterColumn;
  var HarmonyMeter = props.HarmonyMeter;
  // Interview resume via the on-device storage bridge.
  // Scope every snapshot to an app, Persona resource, and student so a shared
  // browser cannot offer another project or learner's interview.
  var _personaSnapshotResourceId = generatedContent && generatedContent.type === 'persona'
    ? generatedContent.id
    : null;
  var _hashPersonaScope = function (value) { var hash = 2166136261; String(value || '').split('').forEach(function (ch) { hash ^= ch.charCodeAt(0); hash = Math.imul(hash, 16777619); }); return 'u' + (hash >>> 0).toString(36); };
  var _personaSnapshotRawStudentId = typeof studentNickname === 'string' && studentNickname.trim() ? studentNickname.trim() : (isTeacherMode ? 'teacher' : null);
  var _personaSnapshotStudentId = _personaSnapshotRawStudentId ? _hashPersonaScope(_personaSnapshotRawStudentId) : null;
  var _personaRetentionDays = 14;
  try {
    var _storedPersonaRetentionRaw = localStorage.getItem('allo_persona_resume_days');
    var _storedPersonaRetention = _storedPersonaRetentionRaw == null || String(_storedPersonaRetentionRaw).trim() === ''
      ? 14
      : Number(_storedPersonaRetentionRaw);
    _personaRetentionDays = Number.isFinite(_storedPersonaRetention) && [0, 7, 14, 30].includes(_storedPersonaRetention)
      ? _storedPersonaRetention
      : 14;
  } catch (_) {}
  var _personaSnapshotEnabled = Boolean(_personaSnapshotResourceId && _personaSnapshotStudentId && _personaRetentionDays > 0);
  var _personaSnapshotEnabledRef = React.useRef(_personaSnapshotEnabled);
  _personaSnapshotEnabledRef.current = _personaSnapshotEnabled;
  var _personaSnapshotLoadingRef = React.useRef(Boolean(personaState.isLoading));
  _personaSnapshotLoadingRef.current = Boolean(personaState.isLoading);
  var _personaSnapshotScope = [appId || 'app', _personaSnapshotResourceId || 'no-resource', _personaSnapshotStudentId || 'disabled']
    .map(function (value) { return String(value).replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 120); })
    .join(':');
  var _personaSnapshotKey = ('active:' + _personaSnapshotScope).slice(0, 500);
  var _personaSnapshotKeyRef = React.useRef(_personaSnapshotKey);
  _personaSnapshotKeyRef.current = _personaSnapshotKey;
  var _dsResumeState = React.useState(null);
  var personaResumeOffer = _dsResumeState[0];
  var setPersonaResumeOffer = _dsResumeState[1];
  var _dsCheckedKeyRef = React.useRef(null);
  var _dsSaveTimerRef = React.useRef(null);
  var _dsSaveGenerationRef = React.useRef(0);
  var _dsClosedRef = React.useRef(false);
  var _dsReadReadyState = React.useState(null);
  var _dsReadReadyKey = _dsReadReadyState[0];
  var setDsReadReadyKey = _dsReadReadyState[1];
  var _dsResumeOfferVersionRef = React.useRef(null);
  var _boundedSnapshotText = function (value, limit) {
    if (typeof value !== 'string') return '';
    var text = value.trim();
    return text.length > limit ? text.slice(0, limit) : text;
  };
  var _boundedSnapshotNumber = function (value, min, max, fallback) {
    var number = Number(value);
    if (!Number.isFinite(number)) return fallback;
    return Math.max(min, Math.min(max, Math.round(number)));
  };
  var _hasSavedRoleSwapWork = function (roleSwap) {
    if (!roleSwap || typeof roleSwap !== 'object' || Array.isArray(roleSwap)) return false;
    var answers = roleSwap.answers && typeof roleSwap.answers === 'object' && !Array.isArray(roleSwap.answers) ? roleSwap.answers : {};
    var hasAnswer = Object.keys(answers).some(function (k) {
      var entry = answers[k];
      return Boolean(entry && typeof entry === 'object' && (String(entry.answer || '').trim() || String(entry.evidence || '').trim()));
    });
    if (hasAnswer) return true;
    var checks = roleSwap.checks && typeof roleSwap.checks === 'object' && !Array.isArray(roleSwap.checks) ? roleSwap.checks : {};
    return checks.inCharacter === true || checks.usesEvidence === true || checks.accurate === true;
  };
  var _sanitizeSnapshotRoleSwap = function (rawRoleSwap) {
    if (!rawRoleSwap || typeof rawRoleSwap !== 'object' || Array.isArray(rawRoleSwap)) return null;
    var key = _boundedSnapshotText(rawRoleSwap.key, 600);
    if (!key) return null;
    var active = _boundedSnapshotText(rawRoleSwap.active, 600);
    var rawAnswers = (rawRoleSwap.answers && typeof rawRoleSwap.answers === 'object' && !Array.isArray(rawRoleSwap.answers)) ? rawRoleSwap.answers : {};
    var answers = {};
    Object.keys(rawAnswers).slice(0, 14).forEach(function (entryKey) {
      var k = _boundedSnapshotText(entryKey, 600);
      var entry = rawAnswers[entryKey];
      if (!k || _pcIsBlockedKey(k) || !entry || typeof entry !== 'object' || Array.isArray(entry)) return;
      var speaker = _boundedSnapshotText(entry.speaker, 160);
      var question = _boundedSnapshotText(entry.question, 500);
      var answer = _boundedSnapshotText(entry.answer, 4000);
      var evidence = _boundedSnapshotText(entry.evidence, 1000);
      if (!question && !answer && !evidence) return;
      answers[k] = { speaker: speaker, question: question, answer: answer, evidence: evidence };
    });
    var rawChecks = (rawRoleSwap.checks && typeof rawRoleSwap.checks === 'object' && !Array.isArray(rawRoleSwap.checks)) ? rawRoleSwap.checks : {};
    var checks = {
      ...(rawChecks.inCharacter === true ? { inCharacter: true } : {}),
      ...(rawChecks.usesEvidence === true ? { usesEvidence: true } : {}),
      ...(rawChecks.accurate === true ? { accurate: true } : {})
    };
    var clean = { key: key, ...(active ? { active: active } : {}), answers: answers, checks: checks };
    return _hasSavedRoleSwapWork(clean) ? clean : null;
  };
  var _getPersonaResumeContext = function (state) {
    var base = [
      state.mode,
      state.selectedCharacter && [state.selectedCharacter.id, state.selectedCharacter.name],
      (state.selectedCharacters || []).map(function (character) { return character && [character.id, character.name]; }),
      (state.chatHistory || []).length,
      (state.chatHistory || []).slice(-80).map(function (message) { return message && [message.role, message.text, message.speakerName]; })
    ];
    var cleanRoleSwap = _sanitizeSnapshotRoleSwap(state && state.roleSwap);
    if (cleanRoleSwap) base.push(cleanRoleSwap);
    return JSON.stringify(base);
  };
  var _dsResumeContext = _getPersonaResumeContext(personaState);
  var _dsConversationRef = React.useRef({ context: _dsResumeContext, version: 0 });
  if (_dsConversationRef.current.context !== _dsResumeContext) {
    _dsConversationRef.current = { context: _dsResumeContext, version: _dsConversationRef.current.version + 1 };
  }
  var _dsConversationVersion = _dsConversationRef.current.version;
  React.useEffect(function () {
    _dsClosedRef.current = false;
    return function () {
      _dsClosedRef.current = true;
      _dsSaveGenerationRef.current += 1;
    };
  }, []);
  React.useEffect(function () {
    if (personaResumeOffer && _dsResumeOfferVersionRef.current !== _dsConversationVersion) setPersonaResumeOffer(null);
  }, [_dsConversationVersion, personaResumeOffer]);
  var _ensureDeviceStorage = function () {
    if (typeof window === 'undefined' || typeof document === 'undefined') return Promise.reject(new Error('Device storage unavailable outside browser'));
    if (!window.__alloDeviceStoragePromise) {
      window.__alloDeviceStoragePromise = window.alloDeviceStorage
        ? Promise.resolve(window.alloDeviceStorage)
        : new Promise(function (resolve, reject) {
            if (typeof window.__alloConfigureTrustedScript !== 'function') {
              reject(new Error('Trusted script delivery is unavailable.'));
              return;
            }
            var localUrl = './allo_device_storage_module.js?v=ds6-media-removal-intent';
            var cdnUrl = 'https://alloflow-cdn.pages.dev/allo_device_storage_module.js?v=ds6-media-removal-intent';
            var attach = function (url, allowCdnFallback, allowPinnedFallback) {
              var s = document.createElement('script');
              var tryNext = function (errOrMsg) {
                if (allowCdnFallback && !window._isDesktopBundledApp) { attach(cdnUrl, false, allowPinnedFallback); return; }
                if (allowPinnedFallback && !window._isDesktopBundledApp && typeof window.__alloTrustedScriptFallbackUrl === 'function') {
                  var fb = window.__alloTrustedScriptFallbackUrl(cdnUrl);
                  if (fb && fb !== url) {
                    try { s.remove(); } catch (_) {}
                    attach(fb, false, false);
                    return;
                  }
                }
                window.__alloDeviceStoragePromise = null;
                reject(errOrMsg instanceof Error ? errOrMsg : new Error(errOrMsg));
              };
              try {
                window.__alloConfigureTrustedScript(s, url);
              } catch (err) {
                if (allowCdnFallback) { attach(cdnUrl, false, allowPinnedFallback); return; }
                tryNext(err);
                return;
              }
              s.onload = function () {
                if (window.alloDeviceStorage) resolve(window.alloDeviceStorage);
                else tryNext('device storage module missing after load');
              };
              s.onerror = function () { tryNext('device storage module failed to load'); };
              document.head.appendChild(s);
            };
            attach(localUrl, true, true);
          });
    }
    return window.__alloDeviceStoragePromise.then(function (ds) {
      return ds.ready().then(function () { return ds; });
    }).catch(function (error) {
      window.__alloDeviceStoragePromise = null;
      throw error;
    });
  };
  var _clearPersonaSnapshot = function (keyOverride) {
    // A storage bridge may become ready after the user discards or closes.
    // Invalidate already-fired saves as well as the debounce timer.
    _dsSaveGenerationRef.current += 1;
    if (_dsSaveTimerRef.current) clearTimeout(_dsSaveTimerRef.current);
    _dsSaveTimerRef.current = null;
    var snapshotKeyToClear = typeof keyOverride === 'string' && keyOverride ? keyOverride : _personaSnapshotKey;
    if (!snapshotKeyToClear) return;
    _ensureDeviceStorage().then(function (ds) {
      return ds.remove('persona_sessions', snapshotKeyToClear);
    }).catch(function () {});
  };
  var _sanitizeSnapshotCharacter = function (character) {
    if (!character || typeof character !== 'object' || Array.isArray(character)) return null;
    var requestedName = _boundedSnapshotText(character.name, 120);
    var requestedId = character.id == null ? '' : _boundedSnapshotText(String(character.id), 120);
    if (!requestedName) return null;
    // Device storage is learner-controlled. Rehydrate identity, prompt metadata,
    // voice, and teacher guardrails only from the currently active resource.
    var authoritativeCandidates = generatedContent && Array.isArray(generatedContent.data) ? generatedContent.data : [];
    var matchingCharacters = authoritativeCandidates.filter(function (candidate) {
      return candidate && typeof candidate.name === 'string' && candidate.name.trim().toLocaleLowerCase() === requestedName.toLocaleLowerCase();
    });
    var authoritativeCharacter = requestedId
      ? matchingCharacters.find(function (candidate) { return candidate.id != null && String(candidate.id) === requestedId; })
      : (matchingCharacters.length === 1 ? matchingCharacters[0] : null);
    if (!authoritativeCharacter) return null;
    var name = _boundedSnapshotText(authoritativeCharacter.name, 120);
    var avatarUrl = typeof authoritativeCharacter.avatarUrl === 'string' && authoritativeCharacter.avatarUrl.length < 300000 ? _safePersonaChatAvatarUrl(authoritativeCharacter.avatarUrl) : null;
    var resumedQuestCompletion = new Map();
    (Array.isArray(character.quests) ? character.quests : []).slice(0, 6).forEach(function (quest, index) {
      if (!quest || typeof quest !== 'object' || Array.isArray(quest)) return;
      var id = _boundedSnapshotText(String(quest.id == null ? ('q' + (index + 1)) : quest.id), 80);
      if (id) resumedQuestCompletion.set(id, quest.isCompleted === true);
    });
    var quests = (Array.isArray(authoritativeCharacter.quests) ? authoritativeCharacter.quests : []).slice(0, 6).reduce(function (list, quest, index) {
      if (!quest || typeof quest !== 'object' || Array.isArray(quest)) return list;
      var id = _boundedSnapshotText(String(quest.id == null ? ('q' + (index + 1)) : quest.id), 80);
      var text = _boundedSnapshotText(quest.text, 500);
      if (!text) return list;
      list.push({
        id: id,
        text: text,
        difficulty: _boundedSnapshotNumber(quest.difficulty, 0, 100, 20),
        isCompleted: resumedQuestCompletion.get(id) === true
      });
      return list;
    }, []);
    var suggestedQuestions = (Array.isArray(authoritativeCharacter.suggestedQuestions) ? authoritativeCharacter.suggestedQuestions : []).slice(0, 6).reduce(function (list, item) {
      var text = _boundedSnapshotText(typeof item === 'string' ? item : (item && item.text), 500);
      if (!text) return list;
      list.push(typeof item === 'object' && item ? { text: text, tier: ['neutral', 'good', 'poor'].includes(item.tier) ? item.tier : 'neutral' } : text);
      return list;
    }, []);
    return {
      id: authoritativeCharacter.id == null ? undefined : _boundedSnapshotText(String(authoritativeCharacter.id), 120),
      name: name,
      role: _boundedSnapshotText(authoritativeCharacter.role, 160) || 'Historical perspective',
      year: _boundedSnapshotText(String(authoritativeCharacter.year == null ? 'Unknown era' : authoritativeCharacter.year), 80),
      nationality: _boundedSnapshotText(authoritativeCharacter.nationality, 160),
      context: _boundedSnapshotText(authoritativeCharacter.context, 2000),
      visualDescription: _boundedSnapshotText(authoritativeCharacter.visualDescription, 2500),
      artStyle: _boundedSnapshotText(authoritativeCharacter.artStyle, 500),
      greeting: _boundedSnapshotText(authoritativeCharacter.greeting, 1000) || ('Hello, I am ' + name + '.'),
      voice: _boundedSnapshotText(authoritativeCharacter.voice, 80),
      voiceProfile: _boundedSnapshotText(authoritativeCharacter.voiceProfile, 1200),
      guardrails: _boundedSnapshotText(authoritativeCharacter.guardrails, 4000),
      guardrailsSource: authoritativeCharacter.guardrailsSource === 'teacher' ? 'teacher' : 'system',
      suggestedQuestions: suggestedQuestions,
      quests: quests,
      initialRapport: _boundedSnapshotNumber(authoritativeCharacter.initialRapport, 0, 100, 10),
      rapport: _boundedSnapshotNumber(character.rapport, 0, 100, _boundedSnapshotNumber(authoritativeCharacter.initialRapport, 0, 100, 10)),
      accumulatedXP: _boundedSnapshotNumber(character.accumulatedXP, 0, 300, 0),
      avatarUrl: avatarUrl
    };
  };
  var _normalizePersonaResumeSnapshot = function (snapshot) {
    if (!snapshot || typeof snapshot !== 'object' || Array.isArray(snapshot) || !snapshot.state || typeof snapshot.state !== 'object' || Array.isArray(snapshot.state)) return null;
    var rawState = snapshot.state;
    var chatHistory = (Array.isArray(rawState.chatHistory) ? rawState.chatHistory : []).slice(-80).reduce(function (list, message) {
      if (!message || typeof message !== 'object' || Array.isArray(message) || !['user', 'model'].includes(message.role)) return list;
      var text = _boundedSnapshotText(message.text, 12000);
      if (!text) return list;
      var normalized = { role: message.role, text: text };
      var speakerName = _boundedSnapshotText(message.speakerName, 120);
      var translation = _boundedSnapshotText(message.translation, 12000);
      var evidenceNote = _boundedSnapshotText(message.evidenceNote, 4000);
      if (speakerName) normalized.speakerName = speakerName;
      if (translation) {
        normalized.translation = translation;
        var savedTarget = _boundedSnapshotText(message.translationTarget || message.translationLanguage, 120);
        normalized.translationTarget = savedTarget && !/^(auto|off)$/i.test(savedTarget) ? savedTarget : 'English';
      }
      if (evidenceNote) normalized.evidenceNote = evidenceNote;
      var evidenceApi = typeof window !== 'undefined' && window.AlloModules && window.AlloModules.PersonaEvidence;
      var sourceEvidence = message.role === 'model' && evidenceApi && evidenceApi.normalize(message.sourceEvidence);
      if (sourceEvidence) normalized.sourceEvidence = sourceEvidence;
      list.push(normalized);
      return list;
    }, []);
    // A device can close while a response is in flight. Never restore a user
    // turn that has no following model response as if it were completed.
    while (chatHistory.length && chatHistory[chatHistory.length - 1].role === 'user') chatHistory.pop();
    var roleSwap = _sanitizeSnapshotRoleSwap(rawState.roleSwap);
    if (chatHistory.length < 2 && (!roleSwap || chatHistory.length < 1)) return null;
    var selectedCharacters = (Array.isArray(rawState.selectedCharacters) ? rawState.selectedCharacters : []).slice(0, 2).map(_sanitizeSnapshotCharacter).filter(Boolean);
    var selectedCharacter = _sanitizeSnapshotCharacter(rawState.selectedCharacter);
    if (!['single', 'panel'].includes(rawState.mode)) return null;
    if (rawState.mode === 'panel' && selectedCharacters.length !== 2) return null;
    if (rawState.mode === 'single' && !selectedCharacter) return null;
    var mode = rawState.mode;
    var suggestions = (Array.isArray(rawState.suggestions) ? rawState.suggestions : []).slice(0, 6).reduce(function (list, item) {
      var text = _boundedSnapshotText(typeof item === 'string' ? item : (item && item.text), 500);
      if (!text) return list;
      var tier = item && typeof item === 'object' && !Array.isArray(item) && ['neutral', 'good', 'poor'].includes(item.tier) ? item.tier : null;
      list.push({ text: text, tier: tier });
      return list;
    }, []);
    var panelSuggestions = (Array.isArray(rawState.panelSuggestions) ? rawState.panelSuggestions : []).slice(0, 6).reduce(function (list, item) {
      if (!item || typeof item !== 'object' || Array.isArray(item)) return list;
      var text = _boundedSnapshotText(item.text, 500);
      if (text) list.push({ text: text, tier: ['neutral', 'good', 'poor'].includes(item.tier) ? item.tier : 'neutral' });
      return list;
    }, []);
    var _rawQuestionCraft = rawState.questionCraft;
    var questionCraft = (_rawQuestionCraft && typeof _rawQuestionCraft === 'object' && !Array.isArray(_rawQuestionCraft)) ? {
      good: _boundedSnapshotNumber(_rawQuestionCraft.good, 0, 999, 0),
      neutral: _boundedSnapshotNumber(_rawQuestionCraft.neutral, 0, 999, 0),
      poor: _boundedSnapshotNumber(_rawQuestionCraft.poor, 0, 999, 0),
      coached: _boundedSnapshotNumber(_rawQuestionCraft.coached, 0, 999, 0),
      freeform: _boundedSnapshotNumber(_rawQuestionCraft.freeform, 0, 999, 0)
    } : { good: 0, neutral: 0, poor: 0, coached: 0, freeform: 0 };
    return {
      ...snapshot,
      state: {
        mode: mode,
        selectedCharacter: selectedCharacter,
        selectedCharacters: selectedCharacters,
        chatHistory: chatHistory,
        harmonyScore: _boundedSnapshotNumber(rawState.harmonyScore, 0, 100, 10),
        earnedBadges: (Array.isArray(rawState.earnedBadges) ? rawState.earnedBadges : []).slice(0, 20).map(function (badge) { return _boundedSnapshotText(badge, 80); }).filter(Boolean),
        topicSparkCount: _boundedSnapshotNumber(rawState.topicSparkCount, 0, 2, 0),
        questionCraft: questionCraft,
        suggestions: suggestions,
        panelSuggestions: panelSuggestions,
        avatarUrl: mode === 'single' && selectedCharacter ? selectedCharacter.avatarUrl : null,
        ...(roleSwap ? { roleSwap: roleSwap } : {})
      }
    };
  };
  var _dsChatLen = (personaState.chatHistory || []).length;
  var _dsRoleSwapSanitized = _sanitizeSnapshotRoleSwap(personaState.roleSwap);
  React.useEffect(function () {
    resumeActionPendingRef.current = false;
    setDsReadReadyKey(null);
    if (!_personaSnapshotEnabled) {
      setPersonaResumeOffer(null);
      if (_personaRetentionDays === 0 && _personaSnapshotResourceId && _personaSnapshotStudentId) _clearPersonaSnapshot(_personaSnapshotKey);
      return undefined;
    }
    var cancelled = false;
    var requestedKey = _personaSnapshotKey;
    _dsCheckedKeyRef.current = _personaSnapshotKey;
    setPersonaResumeOffer(null);
    var mountMsgs = _dsChatLen;
    var mountHasRoleSwap = Boolean(_dsRoleSwapSanitized);
    var requestedConversationVersion = _dsConversationVersion;
    _ensureDeviceStorage().then(function (ds) {
      // v1 used one global key for every resource/student. Remove that unsafe
      // legacy record before looking up the scoped v2 snapshot.
      return Promise.resolve(ds.remove('persona_sessions', 'active'))
        .catch(function () {})
        .then(function () { return ds.get('persona_sessions', _personaSnapshotKey); });
    }).then(function (snap) {
      if (cancelled || _dsCheckedKeyRef.current !== requestedKey) return;
      if (_dsClosedRef.current || !_personaSnapshotEnabledRef.current || _dsConversationRef.current.version !== requestedConversationVersion) return;
      var savedTime = snap && Date.parse(snap.savedAt);
      var isExpired = !Number.isFinite(savedTime) || Date.now() - savedTime > _personaRetentionDays * 86400000;
      if (isExpired) { _clearPersonaSnapshot(); return; }
      if (!snap || snap.appId !== (appId || null) || snap.resourceId !== _personaSnapshotResourceId || snap.studentId !== _personaSnapshotStudentId) { _clearPersonaSnapshot(); return; }
      var normalizedSnapshot = _normalizePersonaResumeSnapshot(snap);
      if (!normalizedSnapshot) { _clearPersonaSnapshot(); return; }
      if (normalizedSnapshot.state.chatHistory.length > mountMsgs || (Boolean(normalizedSnapshot.state.roleSwap) && !mountHasRoleSwap)) {
        _dsResumeOfferVersionRef.current = requestedConversationVersion;
        setPersonaResumeOffer(normalizedSnapshot);
      }
    }).catch(function () {}).finally(function () {
      if (!cancelled && !_dsClosedRef.current && _dsCheckedKeyRef.current === requestedKey) setDsReadReadyKey(requestedKey);
    });
    return function () { cancelled = true; };
  }, [_personaSnapshotKey, _personaSnapshotEnabled, _personaRetentionDays]);
  var _dsTopicSparkCount = _boundedSnapshotNumber(personaState.topicSparkCount, 0, 2, 0);
  var _dsSuggestionFingerprint = '';
  try {
    _dsSuggestionFingerprint = JSON.stringify([
      (Array.isArray(personaState.suggestions) ? personaState.suggestions : []).slice(0, 6),
      (Array.isArray(personaState.panelSuggestions) ? personaState.panelSuggestions : []).slice(0, 6)
    ]).slice(0, 12000);
  } catch (_) {}
  var _dsPersistenceFingerprint = '';
  try {
    _dsPersistenceFingerprint = _hashPersonaScope(JSON.stringify({
      mode: personaState.mode,
      selectedCharacter: personaState.selectedCharacter ? {
        id: personaState.selectedCharacter.id,
        name: personaState.selectedCharacter.name,
        rapport: personaState.selectedCharacter.rapport,
        accumulatedXP: personaState.selectedCharacter.accumulatedXP,
        quests: (personaState.selectedCharacter.quests || []).slice(0, 6).map(function (quest) { return [quest && quest.id, quest && quest.isCompleted]; })
      } : null,
      selectedCharacters: (personaState.selectedCharacters || []).slice(0, 2).map(function (character) {
        return [character && character.id, character && character.name, character && character.rapport, character && character.accumulatedXP, (character && character.quests || []).slice(0, 6).map(function (quest) { return [quest && quest.id, quest && quest.isCompleted]; })];
      }),
      chatHistory: (personaState.chatHistory || []).slice(-80).map(function (message) {
        return [message && message.role, _boundedSnapshotText(message && message.speakerName, 120), _boundedSnapshotText(message && message.text, 12000), _boundedSnapshotText(message && message.translation, 12000), _boundedSnapshotText(message && message.translationTarget, 120), _boundedSnapshotText(message && message.evidenceNote, 4000), _boundedSnapshotText(message && message.sourceEvidence && message.sourceEvidence.quote, 500), _boundedSnapshotText(message && message.sourceEvidence && message.sourceEvidence.excerptFingerprint, 30)];
      }),
      earnedBadges: (personaState.earnedBadges || []).slice(0, 20),
      avatarUrl: typeof personaState.avatarUrl === 'string' ? _hashPersonaScope(personaState.avatarUrl) : '',
      ...(_dsRoleSwapSanitized ? { roleSwap: _dsRoleSwapSanitized } : {})
    }));
  } catch (_) {}
  React.useEffect(function () {
    var scheduledSnapshotGeneration = ++_dsSaveGenerationRef.current;
    if (_dsSaveTimerRef.current) {
      clearTimeout(_dsSaveTimerRef.current);
      _dsSaveTimerRef.current = null;
    }
    if (!_personaSnapshotEnabled || personaState.isLoading || (_dsChatLen < 2 && !_dsRoleSwapSanitized) || personaResumeOffer) return undefined;
    // Finish the initial read before a panel greeting can replace an older conversation.
    if (_dsReadReadyKey !== _personaSnapshotKey || _dsClosedRef.current) return undefined;
    var st = personaState;
    var scheduledSnapshotKey = _personaSnapshotKey;
    var scheduledConversationVersion = _dsConversationVersion;
    _dsSaveTimerRef.current = setTimeout(function () {
      _dsSaveTimerRef.current = null;
      if (_dsClosedRef.current || _dsConversationRef.current.version !== scheduledConversationVersion || _dsSaveGenerationRef.current !== scheduledSnapshotGeneration || !_personaSnapshotEnabledRef.current || _personaSnapshotLoadingRef.current || _personaSnapshotKeyRef.current !== scheduledSnapshotKey) return;
      var avatarOk = typeof st.avatarUrl === 'string' && st.avatarUrl.length < 300000;
      var savedRoleSwap = _sanitizeSnapshotRoleSwap(st.roleSwap);
      var snap;
      try {
        snap = JSON.parse(JSON.stringify({
          v: 2,
          appId: appId || null,
          resourceId: _personaSnapshotResourceId,
          studentId: _personaSnapshotStudentId,
          savedAt: new Date().toISOString(),
          state: {
            mode: st.mode,
            selectedCharacter: _sanitizeSnapshotCharacter(st.selectedCharacter),
            selectedCharacters: (st.selectedCharacters || []).map(_sanitizeSnapshotCharacter).filter(Boolean),
            chatHistory: (st.chatHistory || []).slice(-80),
            harmonyScore: st.harmonyScore,
            earnedBadges: st.earnedBadges || [],
            topicSparkCount: _boundedSnapshotNumber(st.topicSparkCount, 0, 2, 0),
            questionCraft: (st.questionCraft && typeof st.questionCraft === 'object' && !Array.isArray(st.questionCraft)) ? st.questionCraft : null,
            suggestions: st.suggestions || [],
            panelSuggestions: st.panelSuggestions || [],
            avatarUrl: avatarOk ? st.avatarUrl : null,
            ...(savedRoleSwap ? { roleSwap: savedRoleSwap } : {})
          }
        }));
      } catch (_) { return; }
      var serializedSnapshot = '';
      try { serializedSnapshot = JSON.stringify(snap); } catch (_) { return; }
      if (serializedSnapshot.length > 750000) { _clearPersonaSnapshot(); return; }
      _ensureDeviceStorage().then(function (ds) {
        if (_dsClosedRef.current || _dsConversationRef.current.version !== scheduledConversationVersion || _dsSaveGenerationRef.current !== scheduledSnapshotGeneration || !_personaSnapshotEnabledRef.current || _personaSnapshotLoadingRef.current || _personaSnapshotKeyRef.current !== scheduledSnapshotKey) return;
        return ds.set('persona_sessions', scheduledSnapshotKey, snap);
      }).catch(function () {});
    }, 1500);
    return function () {
      _dsSaveGenerationRef.current += 1;
      if (_dsSaveTimerRef.current) clearTimeout(_dsSaveTimerRef.current);
      _dsSaveTimerRef.current = null;
    };
  }, [_personaSnapshotKey, _personaSnapshotEnabled, _personaRetentionDays, personaState.isLoading, _dsChatLen, personaState.harmonyScore, (personaState.earnedBadges || []).length, _dsTopicSparkCount, _dsSuggestionFingerprint, _dsPersistenceFingerprint, !!personaResumeOffer, _dsReadReadyKey]);
  var _resumeSnapshotName = personaResumeOffer
    ? ((personaResumeOffer.state.selectedCharacter && personaResumeOffer.state.selectedCharacter.name)
       || (personaResumeOffer.state.selectedCharacters || []).map(function (c) { return c && c.name; }).filter(Boolean).join(' & ')
       || 'your character')
    : null;
  var _handleResumeSnapshot = function () {
    if (resumeActionPendingRef.current || personaState.isLoading || personaState.isGeneratingTopicSpark || _dsClosedRef.current || !_personaSnapshotEnabledRef.current || _dsResumeOfferVersionRef.current !== _dsConversationRef.current.version) return;
    resumeActionPendingRef.current = true;
    var snap = _normalizePersonaResumeSnapshot(personaResumeOffer);
    if (!snap || snap.appId !== (appId || null) || snap.resourceId !== _personaSnapshotResourceId || snap.studentId !== _personaSnapshotStudentId) {
      resumeActionPendingRef.current = false;
      _clearPersonaSnapshot();
      setPersonaResumeOffer(null);
      return;
    }
    if (typeof stopPlayback === 'function') stopPlayback();
    if (typeof setPersonaAutoRead === 'function') setPersonaAutoRead(false);
    if (personaScrollRef.current) personaScrollRef.current.__alloStickToBottom = true;
    setConversationPosition({ away: false, unread: false });
    setPersonaState(function (prev) {
      if (prev.isLoading || _getPersonaResumeContext(prev) !== _dsResumeContext) return prev;
      return {
        ...prev,
        ...snap.state,
        isLoading: false,
        turnError: null,
        isImageLoading: false,
        avatarGenerationFailed: false,
        isGeneratingSuggestions: false,
        suggestionsError: null,
        isGeneratingPanelSuggestions: false,
        panelSuggestionsError: null,
        isGeneratingTopicSpark: false,
        topicSparkError: null,
        isGeneratingSummary: false,
        personaSummary: null,
        personaSummaryError: null,
        showReflection: false,
        reflectionText: '',
        reflectionSubmitted: false
      };
    });
    if (snap.state.roleSwap && !personaStudentTextAiOff && (snap.state.chatHistory || []).length <= 1) {
      _roleSwapOpenState[1](true);
    }
    setPersonaResumeOffer(null);
  };
  var _handleDiscardSnapshot = function () {
    if (resumeActionPendingRef.current) return;
    resumeActionPendingRef.current = true;
    _clearPersonaSnapshot();
    setPersonaResumeOffer(null);
  };
  var _handleCloseAndClearSnapshot = function () {
    _dsClosedRef.current = true;
    _clearPersonaSnapshot();
    if (typeof stopPlayback === 'function') stopPlayback();
    if (typeof setPersonaAutoRead === 'function') setPersonaAutoRead(false);
    handleClosePersonaChat();
  };
  var _handleCompleteReflection = function () {
    try { if (typeof window !== 'undefined') window.__alloPersonaReflectionRevision = null; } catch (_) {}
    _handleCloseAndClearSnapshot();
    setReflectionFeedback(null);
    setIsPersonaReflectionOpen(false);
    setPersonaReflectionInput('');
    setPersonaState(function (prev) {
      return {
        ...prev,
        selectedCharacter: null,
        chatHistory: [],
        suggestions: [],
        panelSuggestions: [],
        selectedCharacters: [],
        mode: 'single',
        harmonyScore: 10,
        earnedBadges: [],
        roleSwap: null
      };
    });
  };
  // Named for what it does: it ends and clears the interview ("Continue" did not say so).
  var finishInterviewLabel = (function () {
    var value = t('persona.finish_interview');
    return value && value !== 'persona.finish_interview' ? value : 'Finish interview';
  })();
  personaCloseHandlerRef.current = _handleCloseAndClearSnapshot;
  // The final numeric segment remains the transcript index when playback IDs
  // are generation-scoped to prevent stale TTS callbacks.
  var activePersonaMessageMatch = typeof playingContentId === 'string' ? playingContentId.match(/^persona-message-(?:.*-)?(\d+)$/) : null;
  var activePersonaMessageIndex = activePersonaMessageMatch ? parseInt(activePersonaMessageMatch[1], 10) : -1;
  var _isPersonaMessagePlaying = function (messageIndex) { return activePersonaMessageIndex === messageIndex; };
  var personaChatHistory = Array.isArray(personaState.chatHistory) ? personaState.chatHistory : [];
  var personaDisplayStartIndex = Math.max(0, personaChatHistory.length - 160);
  var personaDisplayHistory = personaChatHistory.slice(personaDisplayStartIndex);
  var personaHiddenMessageCount = personaDisplayStartIndex;
  var activePersonaMessage = activePersonaMessageIndex >= 0 ? (personaState.chatHistory || [])[activePersonaMessageIndex] : null;
  var activeSpeakerName = activePersonaMessage && activePersonaMessage.role !== 'user'
      ? (activePersonaMessage.speakerName || personaState.selectedCharacter?.name || null)
      : null;
  var _personaUserTurnCount = (Array.isArray(personaState.chatHistory) ? personaState.chatHistory : []).filter(function (m) { return m && m.role === 'user'; }).length;
  var panelTotalXp = _boundedSnapshotNumber(personaState.selectedCharacters?.[0]?.accumulatedXP, 0, 300, 0)
    + _boundedSnapshotNumber(personaState.selectedCharacters?.[1]?.accumulatedXP, 0, 300, 0);
  var panelHarmonyScore = _boundedSnapshotNumber(personaState.harmonyScore, 0, 100, 0);
  var panelConcludeReady = panelHarmonyScore >= 50 || panelTotalXp >= 100 || _personaUserTurnCount >= 3;
  var panelUnlockPct = Math.min(100, Math.round(Math.max((panelHarmonyScore / 50) * 100, (panelTotalXp / 100) * 100, (_personaUserTurnCount / 3) * 100)));
  var singleRapport = _boundedSnapshotNumber(personaState.selectedCharacter?.rapport ?? personaState.selectedCharacter?.initialRapport, 0, 100, 0);
  var singleXp = _boundedSnapshotNumber(personaState.selectedCharacter?.accumulatedXP, 0, 300, 0);
  var singleConcludeReady = singleRapport >= 50 || singleXp >= 100 || _personaUserTurnCount >= 3;
  var singleUnlockPct = Math.min(100, Math.round(Math.max((singleRapport / 50) * 100, (singleXp / 100) * 100, (_personaUserTurnCount / 3) * 100)));
  var summaryHistory = Array.isArray(personaState.chatHistory) ? personaState.chatHistory : [];
  var summaryLastUserIndex = -1;
  var summaryLastModelIndex = -1;
  summaryHistory.forEach(function (message, index) {
    if (message && message.role === 'user') summaryLastUserIndex = index;
    if (message && message.role === 'model') summaryLastModelIndex = index;
  });
  var canGeneratePersonaSummary = !personaState.isLoading && summaryLastUserIndex >= 0 && summaryLastModelIndex > summaryLastUserIndex;
  var personaSummary = personaState.personaSummary && typeof personaState.personaSummary === 'object' && !Array.isArray(personaState.personaSummary)
    ? personaState.personaSummary
    : null;
  var _boundedDisplayText = function (value, limit) {
    if (typeof value !== 'string' && typeof value !== 'number') return '';
    var text = String(value).trim();
    if (!text) return '';
    return text.length > limit ? text.slice(0, Math.max(1, limit - 1)) + '…' : text;
  };
  var _summaryItemText = function (item) {
    if (typeof item === 'string' || typeof item === 'number') return _boundedDisplayText(item, 2000);
    if (!item || typeof item !== 'object') return '';
    return _boundedDisplayText(item.text || item.question || item.step || item.strength || item.insight || item.name, 2000);
  };
  var _summaryList = function (value) {
    return Array.isArray(value) ? value.slice(0, 20).map(_summaryItemText).filter(Boolean) : [];
  };
  var summaryTitle = _boundedDisplayText(personaSummary?.title, 240)
    || t(personaState.mode === 'panel' ? 'persona.summary.title_panel' : 'persona.summary.title_single');
  var summaryParticipants = personaSummary && Array.isArray(personaSummary.participants)
    ? personaSummary.participants.slice(0, 8).map(_summaryItemText).filter(Boolean).join(' • ')
    : '';
  var summaryOverview = _boundedDisplayText(personaSummary?.overview, 12000);
  var summaryInsights = personaSummary && Array.isArray(personaSummary.keyInsights)
    ? personaSummary.keyInsights.slice(0, 20).reduce(function (list, item) {
        var text = _summaryItemText(item);
        if (!text) return list;
        list.push({
          text: text,
          evidence: item && typeof item === 'object' ? _boundedDisplayText(item.evidence, 4000) : '',
          confidence: item && typeof item === 'object' ? _boundedDisplayText(item.confidence, 80) : ''
        });
        return list;
      }, [])
    : [];
  var summaryVerificationNote = _boundedDisplayText(personaSummary?.verificationNote, 8000);
  var summaryGeneratedAtLabel = '';
  if (personaSummary && (typeof personaSummary.generatedAt === 'string' || typeof personaSummary.generatedAt === 'number')) {
    var summaryGeneratedAtMs = Date.parse(String(personaSummary.generatedAt));
    if (Number.isFinite(summaryGeneratedAtMs)) summaryGeneratedAtLabel = new Date(summaryGeneratedAtMs).toLocaleString();
  }
  var summarySections = personaSummary ? [
    { key: 'agreements', title: t('persona.summary.agreements'), items: _summaryList(personaSummary.areasOfAgreement) },
    { key: 'disagreements', title: t('persona.summary.disagreements'), items: _summaryList(personaSummary.areasOfDisagreement) },
    { key: 'questions', title: t('persona.summary.unanswered_questions'), items: _summaryList(personaSummary.unansweredQuestions) },
    { key: 'strengths', title: t('persona.summary.student_strengths'), items: _summaryList(personaSummary.studentStrengths) },
    { key: 'next', title: t('persona.summary.next_steps'), items: _summaryList(personaSummary.nextSteps) }
  ].filter(function (section) { return section.items.length > 0; }) : [];
  var hasRenderableSummaryContent = Boolean(summaryOverview || summaryInsights.length || summarySections.length || summaryVerificationNote);
  var reflectionFeedbackData = reflectionFeedback && typeof reflectionFeedback === 'object' && !Array.isArray(reflectionFeedback) ? reflectionFeedback : null;
  var reflectionFeedbackText = _boundedDisplayText(reflectionFeedbackData?.feedback, 12000);
  var reflectionFeedbackSubject = _boundedDisplayText(reflectionFeedbackData?.subjectName, 240);
  var reflectionFeedbackScore = reflectionFeedbackData && Number.isFinite(Number(reflectionFeedbackData.score))
    ? _boundedSnapshotNumber(reflectionFeedbackData.score, 0, 100, 0)
    : null;
  var reflectionFeedbackXp = reflectionFeedbackData ? _boundedSnapshotNumber(reflectionFeedbackData.xpEarned, 0, 300, 0) : 0;
  var hasRenderableReflectionFeedback = Boolean(reflectionFeedbackData && (reflectionFeedbackText || reflectionFeedbackScore !== null));
  var _handleReviseReflection = function () {
    if (!reflectionFeedbackData || typeof setReflectionFeedback !== 'function') return;
    try {
      if (typeof window !== 'undefined') {
        window.__alloPersonaReflectionRevision = {
          score: reflectionFeedbackScore,
          nextStep: reflectionFeedbackData.nextStep || '',
          revisionCount: Number(reflectionFeedbackData.revisionCount || 0) + 1,
          itemId: reflectionFeedbackData.itemId || null
        };
      }
    } catch (_) {}
    setReflectionFeedback(null);
  };
  var _handleDownloadInquiryPortfolio = function () {
    var rigorApi = typeof window !== 'undefined' ? window.AlloModules?.PersonaRigor : null;
    if (!reflectionFeedbackData || typeof rigorApi?.buildInquiryPortfolioHtml !== 'function') return;
    var subject = reflectionFeedbackSubject
      || (personaState.mode === 'panel'
        ? (personaState.selectedCharacters || []).map(function (c) { return c && c.name; }).filter(Boolean).join(' & ')
        : personaState.selectedCharacter?.name)
      || 'Persona Interview';
    var activeTheme = (typeof document !== 'undefined' && document.documentElement)
      ? (((typeof window !== 'undefined' && window.__alloActiveReadingTheme && window.__alloActiveReadingTheme()) || document.documentElement.getAttribute('data-reading-theme')) || ((document.documentElement.classList.contains('theme-contrast') || (document.body && document.body.classList.contains('theme-contrast'))) ? 'highContrast' : (document.documentElement.classList.contains('theme-dark') || document.documentElement.classList.contains('dark') || (document.body && document.body.classList.contains('theme-dark'))) ? 'dark' : 'default'))
      : 'default';
    var html = rigorApi.buildInquiryPortfolioHtml({
      studentName: (typeof studentNickname === 'string' && studentNickname.trim()) ? studentNickname.trim() : 'Student',
      subjectName: subject,
      reflectionPrompt: dynamicReflectionQuestion || '',
      reflectionText: personaReflectionText || '',
      score: reflectionFeedbackScore,
      proficiencyBand: reflectionFeedbackData.proficiencyBand || null,
      feedback: reflectionFeedbackText || '',
      nextStep: reflectionFeedbackData.nextStep || '',
      criteria: reflectionFeedbackData.criteria || null,
      evidenceCheck: reflectionFeedbackData.evidenceCheck || null,
      questionCraft: personaState.questionCraft || null,
      revisionCount: Number(reflectionFeedbackData.revisionCount || 0),
      revisionDelta: Number.isFinite(Number(reflectionFeedbackData.revisionDelta)) ? Number(reflectionFeedbackData.revisionDelta) : null,
      targetStandards: props.targetStandards || (generatedContent && generatedContent.config && generatedContent.config.targetStandards) || [],
      dokLevel: props.dokLevel || (generatedContent && generatedContent.config && generatedContent.config.dokLevel) || '',
      language: personaState.language || (generatedContent && generatedContent.config && generatedContent.config.language) || '',
      readingTheme: activeTheme
    });
    var safeSlug = String(subject).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 48) || 'persona';
    var filename = 'inquiry-portfolio-' + safeSlug + '.html';
    try {
      var blob = new Blob([html], { type: 'text/html;charset=utf-8' });
      if (typeof window !== 'undefined' && typeof window.safeDownloadBlob === 'function') {
        window.safeDownloadBlob(blob, filename);
        return;
      }
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      try { a.click(); } finally { a.remove(); setTimeout(function () { try { URL.revokeObjectURL(url); } catch (_) {} }, 1500); }
    } catch (_) {}
  };
  var _personaSummaryPayload = function () {
    return {
      title: summaryTitle,
      participants: summaryParticipants,
      overview: summaryOverview,
      insights: summaryInsights,
      sections: summarySections,
      verificationNote: summaryVerificationNote,
      generatedAtLabel: summaryGeneratedAtLabel,
      language: personaState.language || (generatedContent && generatedContent.config && generatedContent.config.language) || ''
    };
  };
  var hasTranscriptMessages = (Array.isArray(personaState.chatHistory) ? personaState.chatHistory : []).some(function (m) {
    return m && typeof m.text === 'string' && m.text.trim();
  });
  var _handleCopyPersonaTranscript = function () {
    var transcriptText = personaBuildTranscriptText(personaState.chatHistory, {
      userLabel: (t('common.you') && t('common.you') !== 'common.you') ? t('common.you') : 'You',
      defaultCharacterLabel: (personaState.selectedCharacter && personaState.selectedCharacter.name)
        || ((t('common.character') && t('common.character') !== 'common.character') ? t('common.character') : 'Character')
    });
    if (!transcriptText) return;
    var onTranscriptCopied = function () {
      if (!personaChatMountedRef.current) return;
      setTranscriptCopied(true);
      var srMsg = (t('persona.transcript_copied_sr') && t('persona.transcript_copied_sr') !== 'persona.transcript_copied_sr')
        ? t('persona.transcript_copied_sr')
        : 'Transcript copied to clipboard.';
      setTranscriptCopySrStatus(srMsg);
      if (typeof props.announceToSR === 'function') {
        try { props.announceToSR(srMsg); } catch (_) {}
      }
      var toastFn = typeof props.addToast === 'function' ? props.addToast : (typeof window !== 'undefined' && typeof window.addToast === 'function' ? window.addToast : null);
      if (toastFn) {
        try { toastFn(srMsg, 'success'); } catch (_) {}
      }
      if (transcriptCopyTimerRef.current) clearTimeout(transcriptCopyTimerRef.current);
      transcriptCopyTimerRef.current = setTimeout(function () {
        transcriptCopyTimerRef.current = null;
        if (personaChatMountedRef.current) setTranscriptCopied(false);
      }, 2000);
    };
    var fallbackCopyTranscript = function () {
      var ta = null;
      try {
        if (typeof document !== 'undefined' && document.body) {
          ta = document.createElement('textarea');
          ta.value = transcriptText;
          ta.setAttribute('readonly', '');
          ta.setAttribute('aria-hidden', 'true');
          ta.style.cssText = 'position:fixed;left:-9999px;top:-9999px;opacity:0;pointer-events:none';
          document.body.appendChild(ta);
          ta.select();
          try { ta.setSelectionRange(0, transcriptText.length); } catch (_) {}
          if (typeof document.execCommand === 'function' && document.execCommand('copy')) {
            onTranscriptCopied();
          }
        }
      } catch (_) {} finally {
        try { if (ta && ta.parentNode) ta.parentNode.removeChild(ta); } catch (_) {}
      }
    };
    if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      Promise.resolve(navigator.clipboard.writeText(transcriptText)).then(onTranscriptCopied).catch(fallbackCopyTranscript);
    } else {
      fallbackCopyTranscript();
    }
  };
  var renderCopyTranscriptButton = function () {
    var copyLabel = (t('persona.copy_transcript') && t('persona.copy_transcript') !== 'persona.copy_transcript') ? t('persona.copy_transcript') : 'Copy transcript';
    var copiedLabel = (t('common.copied') && t('common.copied') !== 'common.copied') ? t('common.copied') : 'Copied';
    return (
      <button type="button"
        data-persona-copy-transcript="true"
        onClick={_handleCopyPersonaTranscript}
        disabled={!hasTranscriptMessages}
        title={transcriptCopied ? copiedLabel : copyLabel}
        aria-label={transcriptCopied ? copiedLabel : copyLabel}
        className="min-w-11 min-h-11 inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg bg-white text-indigo-800 border border-indigo-300 shadow-sm hover:bg-indigo-50 transition-all motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {transcriptCopied
          ? <span aria-hidden="true">✓</span>
          : <svg aria-hidden="true" focusable="false" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" /></svg>}
        <span className={transcriptCopied ? 'text-xs font-bold' : 'hidden xl:inline text-xs font-bold'}>{transcriptCopied ? copiedLabel : copyLabel}</span>
      </button>
    );
  };
  var _handleCopyPersonaSummary = function () {
    if (!personaSummary || !hasRenderableSummaryContent) return;
    var text = personaBuildSummaryText(_personaSummaryPayload());
    var finish = function (ok) {
      if (!ok) return;
      setSummaryCopied(true);
      setTimeout(function () { try { setSummaryCopied(false); } catch (_) {} }, 2000);
    };
    var copyViaTextarea = function () {
      var ta = null;
      try {
        if (typeof document !== 'undefined' && document.body) {
          ta = document.createElement('textarea');
          ta.value = text;
          ta.setAttribute('readonly', '');
          ta.setAttribute('aria-hidden', 'true');
          ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0;pointer-events:none';
          document.body.appendChild(ta);
          ta.select();
          var copied = !!(typeof document.execCommand === 'function' && document.execCommand('copy'));
          finish(copied);
        }
      } catch (_) {} finally {
        try { if (ta && ta.parentNode) ta.parentNode.removeChild(ta); } catch (_) {}
      }
    };
    var tryNavigatorOrFallback = function () {
      if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        Promise.resolve(navigator.clipboard.writeText(text)).then(function () { finish(true); }).catch(copyViaTextarea);
        return;
      }
      copyViaTextarea();
    };
    try {
      if (typeof window !== 'undefined' && typeof window.alloCopyText === 'function') {
        Promise.resolve(window.alloCopyText(text)).then(function (ok) { if (ok) finish(true); else tryNavigatorOrFallback(); }).catch(tryNavigatorOrFallback);
        return;
      }
      tryNavigatorOrFallback();
    } catch (_) { copyViaTextarea(); }
  };
  var _handleDownloadPersonaSummaryHtml = function () {
    if (!personaSummary || !hasRenderableSummaryContent) return;
    var html = personaBuildSummaryHtml(_personaSummaryPayload());
    var safeSlug = String(summaryTitle || 'interview-summary').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 48) || 'interview-summary';
    var filename = 'persona-summary-' + safeSlug + '.html';
    try {
      var blob = new Blob([html], { type: 'text/html;charset=utf-8' });
      if (typeof window !== 'undefined' && typeof window.safeDownloadBlob === 'function') {
        window.safeDownloadBlob(blob, filename);
        return;
      }
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      try { a.click(); } finally { a.remove(); setTimeout(function () { try { URL.revokeObjectURL(url); } catch (_) {} }, 1500); }
    } catch (_) {}
  };
  var renderReflectionAnalyticDetails = function () {
    if (!reflectionFeedbackData) return null;
    var crit = reflectionFeedbackData.criteria && typeof reflectionFeedbackData.criteria === 'object' ? reflectionFeedbackData.criteria : null;
    var band = reflectionFeedbackData.proficiencyBand || null;
    var evCheck = reflectionFeedbackData.evidenceCheck && typeof reflectionFeedbackData.evidenceCheck === 'object' ? reflectionFeedbackData.evidenceCheck : null;
    var revDelta = Number.isFinite(Number(reflectionFeedbackData.revisionDelta)) ? Number(reflectionFeedbackData.revisionDelta) : null;
    var critRows = crit ? [
      { key: 'insight', label: 'Claim & Insight', data: crit.insight },
      { key: 'evidence', label: 'Interview & Source Evidence', data: crit.evidence },
      { key: 'perspective', label: 'Perspective & Synthesis', data: crit.perspective },
      crit.conventions ? { key: 'conventions', label: 'Writing Conventions', data: crit.conventions } : null
    ].filter(function (row) { return row && row.data && Number.isFinite(Number(row.data.score)); }) : [];
    var craftSummary = (_rigorApi && typeof _rigorApi.summarizeQuestionCraftFeedback === 'function')
      ? _rigorApi.summarizeQuestionCraftFeedback(personaState.questionCraft)
      : null;
    if (!critRows.length && !band && !reflectionFeedbackData.nextStep && !craftSummary) return null;
    return <div data-persona-reflection-rubric className="space-y-3">
      {(band || revDelta !== null || evCheck) && (
        <div className="flex flex-wrap items-center justify-center gap-2 text-xs font-bold">
          {band && <span className="rounded-full border border-indigo-300 bg-indigo-50 px-3 py-1 text-indigo-900">{band}</span>}
          {revDelta !== null && (
            <span className={'rounded-full border px-3 py-1 ' + (revDelta >= 0 ? 'border-emerald-300 bg-emerald-50 text-emerald-900' : 'border-slate-300 bg-slate-50 text-slate-700')}>
              Revision {revDelta >= 0 ? '+' + revDelta : revDelta} pts
            </span>
          )}
          {evCheck && (
            <span className={'rounded-full border px-3 py-1 ' + (evCheck.hasGroundedEvidence ? 'border-teal-300 bg-teal-50 text-teal-900' : 'border-amber-300 bg-amber-50 text-amber-900')}>
              {evCheck.hasGroundedEvidence
                ? ('✓ Grounded evidence' + (Array.isArray(evCheck.citedParagraphs) && evCheck.citedParagraphs.length ? ' (' + evCheck.citedParagraphs.map(function (n) { return '¶' + n; }).join(', ') + ')' : ''))
                : 'Add specific interview or ¶N evidence'}
            </span>
          )}
        </div>
      )}
      {critRows.length > 0 && (
        <div className="grid gap-2 sm:grid-cols-2">
          {critRows.map(function (row) {
            var sc = Math.max(0, Math.min(4, Math.round(Number(row.data.score))));
            return <div key={row.key} className="rounded-xl border border-slate-200 bg-white p-3 text-start shadow-sm">
              <div className="flex items-center justify-between gap-2 text-xs font-bold text-slate-800">
                <span>{row.label}</span>
                <span className="tabular-nums text-indigo-700">{sc}/4</span>
              </div>
              <div className="mt-1.5 h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                <div className={'h-full rounded-full ' + (sc >= 3 ? 'bg-emerald-500' : sc === 2 ? 'bg-amber-400' : 'bg-rose-400')} style={{ width: ((sc / 4) * 100) + '%' }} />
              </div>
              {row.data.note && <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">{row.data.note}</p>}
            </div>;
          })}
        </div>
      )}
      {reflectionFeedbackData.nextStep && (
        <div className="rounded-xl border border-indigo-200 bg-indigo-50/80 p-3 text-xs text-indigo-950">
          <strong className="uppercase tracking-wider text-indigo-800 me-1">Next step to strengthen:</strong>
          <span>{reflectionFeedbackData.nextStep}</span>
        </div>
      )}
      {craftSummary && (
        <div data-persona-reflection-craft-summary className="rounded-xl border border-teal-200 bg-teal-50/70 p-3 text-xs text-teal-950 space-y-1.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <strong className="uppercase tracking-wider text-teal-900">Your Inquiry Craft · {craftSummary.headline}</strong>
            <span className="font-bold text-teal-900 tabular-nums">
              {craftSummary.tieredTotal > 0 ? ('Strong ' + craftSummary.good + ' · Baseline ' + craftSummary.neutral + ' · Developing ' + craftSummary.poor) : ''}
              {craftSummary.freeform > 0 ? ((craftSummary.tieredTotal > 0 ? ' · ' : '') + 'Self-authored ' + craftSummary.freeform) : ''}
            </span>
          </div>
          {craftSummary.takeaway && <p className="text-teal-900 leading-relaxed">{craftSummary.takeaway}</p>}
        </div>
      )}
    </div>;
  };
  var renderReflectionReferenceDrawer = function () {
    var recentTurns = (Array.isArray(personaState.chatHistory) ? personaState.chatHistory : []).slice(-8);
    if (!recentTurns.length && !_indexedPersonaSource.paragraphs.length) return null;
    return <details data-persona-reflection-reference onKeyDown={function (e) { if (e.key !== 'Escape' || e.defaultPrevented || !e.currentTarget.open || e.isComposing || (e.nativeEvent && e.nativeEvent.isComposing) || e.keyCode === 229) return; e.preventDefault(); e.stopPropagation(); e.currentTarget.open = false; e.currentTarget.querySelector('summary')?.focus(); }} className="rounded-xl border border-teal-200 bg-teal-50/60 p-3 text-xs text-slate-800">
      <summary className="cursor-pointer font-bold text-teal-900 min-h-11 py-1">
        Review interview highlights &amp; source passage{_indexedPersonaSource.paragraphs.length ? ' (¶1–¶' + _indexedPersonaSource.paragraphs.length + ')' : ''}
      </summary>
      <div className="mt-2 max-h-44 overflow-y-auto space-y-2 custom-scrollbar">
        {recentTurns.length > 0 && (
          <div className="space-y-1">
            <p className="font-black uppercase tracking-wider text-slate-600">Recent interview turns</p>
            {recentTurns.map(function (m, mIdx) {
              var labelSpeaker = m.role === 'user' ? 'You' : (m.speakerName || personaState.selectedCharacter?.name || 'Speaker');
              return <p key={mIdx} className="rounded bg-white px-2 py-1 border border-slate-200 leading-relaxed"><strong>{labelSpeaker}:</strong> {String(m.text || '').slice(0, 260)}{String(m.text || '').length > 260 ? '…' : ''}</p>;
            })}
          </div>
        )}
        {_indexedPersonaSource.paragraphs.length > 0 && (
          <div className="space-y-1 pt-1">
            <p className="font-black uppercase tracking-wider text-teal-900">Source passage</p>
            {_indexedPersonaSource.paragraphs.map(function (p) {
              return <p key={p.index} className="rounded bg-white px-2 py-1 border border-teal-100 leading-relaxed"><span className="me-1.5 inline-block rounded bg-teal-100 px-1 py-0.5 font-mono text-xs font-bold text-teal-900">{p.tag}</span>{p.text}</p>;
            })}
          </div>
        )}
      </div>
    </details>;
  };
  var topicSparkCount = _boundedSnapshotNumber(personaState.topicSparkCount, 0, 2, 0);
  var topicSparkRemaining = Math.max(0, 2 - topicSparkCount);
  var _personaRs = (typeof window !== 'undefined' && window.__alloReadingSettings && typeof window.__alloReadingSettings.get === 'function') ? window.__alloReadingSettings.get() : null;
  var _personaReadingTheme = (_personaRs && _personaRs.readingTheme && _personaRs.readingTheme !== 'default') ? _personaRs.readingTheme : undefined;
  // A light reading theme owns this whole window, so the app's dark or high-contrast wrapper must not repaint parts of it.
  var _personaShellTheme = (_personaReadingTheme && _personaReadingTheme !== 'dark' && _personaReadingTheme !== 'highContrast') ? 'light' : theme;
  var _personaFontClass = (_personaRs && typeof _personaRs.fontClass === 'string') ? _personaRs.fontClass : '';
  return (
        <ErrorBoundary fallbackMessage={t('persona.interface_error')}>
        {/* Outer theme-{theme} wrapper puts .theme-dark/.theme-contrast ABOVE .allo-docsuite
            so descendant dark-mode remap rules actually match inside this body portal. */}
        <div role="presentation" className={`theme-${_personaShellTheme} fixed inset-0 z-[9999]`} style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0 }}>
        <div
            className={`allo-docsuite w-full h-full bg-slate-900/95 backdrop-blur-sm flex items-center justify-center p-1 sm:p-4 animate-in motion-reduce:animate-none fade-in duration-300 ${_personaFontClass}`}
            data-reading-theme={_personaReadingTheme}
            ref={personaDialogRef}
            data-persona-chat-dialog="true"
            role="dialog"
            aria-modal="true"
            aria-labelledby="persona-chat-title"
            tabIndex={-1}
        >
            <h1 id="persona-chat-title" className="sr-only">
                {personaState.mode === 'panel' ? (t('persona.panel_header') || 'Panel interview') : (t('persona.interview_title') || 'Character interview')}
            </h1>
            {personaResumeOffer && (
                <div role="region" aria-live="polite" aria-atomic="true" aria-label={t('persona.resume_title') || 'Resume saved interview'} className="absolute top-4 left-1/2 -translate-x-1/2 z-[10000] max-w-[94%] bg-amber-50 border-2 border-amber-300 text-amber-900 rounded-xl shadow-2xl px-4 py-2.5 flex flex-wrap items-center gap-3 animate-in motion-reduce:animate-none slide-in-from-top-2 duration-300">
                    <span className="text-sm font-medium">
                        💾 {(t('persona.resume_prompt') || 'Pick up your earlier interview with {name}?').replace('{name}', _resumeSnapshotName)}
                        <span className="opacity-70 ms-1 text-xs">
                            ({(personaResumeOffer.state.chatHistory || []).length} {t('persona.resume_messages')}{personaResumeOffer.savedAt ? ', ' + new Date(personaResumeOffer.savedAt).toLocaleString() : ''} — {t('persona.resume_device_note')}; {t('persona.resume_recent_limit', { count: 80 })})
                        </span>
                    </span>
                    <span className="flex items-center gap-2 ms-auto">
                        <button type="button" onClick={_handleResumeSnapshot} disabled={Boolean(personaState.isLoading || personaState.isGeneratingTopicSpark)} className="min-h-11 disabled:opacity-50 disabled:cursor-not-allowed text-xs font-bold bg-amber-700 hover:bg-amber-800 text-white px-4 py-2 rounded-full transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 focus-visible:ring-offset-2">
                            {t('persona.resume_btn') || 'Resume'}
                        </button>
                        <button type="button" onClick={_handleDiscardSnapshot} className="min-h-11 text-xs font-bold bg-white hover:bg-amber-100 text-amber-800 border border-amber-300 px-4 py-2 rounded-full transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 focus-visible:ring-offset-2">
                            {t('persona.resume_discard_btn') || 'Discard'}
                        </button>
                    </span>
                </div>
            )}
            <div className="bg-white rounded-xl sm:rounded-2xl shadow-2xl w-full max-w-7xl relative border-2 sm:border-4 border-yellow-200 overflow-hidden flex flex-col md:flex-row h-[calc(100dvh-0.5rem)] sm:h-[90vh] md:h-[85vh]">
                <span role="status" aria-live="polite" aria-atomic="true" className="sr-only">{transcriptCopySrStatus}</span>
                {personaState.mode === 'panel' ? (
                    <div className="bg-slate-50 w-full h-full flex flex-col overflow-hidden relative">
                        <div className="shrink-0 p-4 border-b border-indigo-100 bg-white z-20 relative flex justify-center items-center shadow-sm">
                             <div data-persona-start-slot className="absolute start-4 flex items-center gap-3">
                                 <span className="font-black text-indigo-900 text-lg uppercase tracking-tight hidden md:block">
                                     {t('persona.panel_header')}
                                 </span>
                                 <div className="flex items-center gap-1.5 bg-gradient-to-r from-yellow-50 to-amber-50 px-2 py-1 rounded-lg border border-yellow-200 hidden md:flex">
                                     <Star size={14} className="text-amber-700" aria-hidden="true" />
                                     <span className="text-xs font-black text-amber-800">
                                        {panelTotalXp}
                                     </span>
                                     <span className="text-xs text-slate-600">{t('common.xp')}</span>
                                 </div>
                             </div>
                                 <div className="w-full max-w-lg px-10 sm:px-12 md:px-0 transition-all motion-reduce:transition-none duration-500">
                                <HarmonyMeter score={panelHarmonyScore} />
                             </div>
                             <button type="button"
                                data-persona-close
                                data-help-key="persona_close" data-help-ignore
                                data-persona-initial-focus
                                onClick={_handleCloseAndClearSnapshot}
                                className="absolute end-4 min-w-11 min-h-11 inline-flex items-center justify-center p-2 text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-full transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2"
                                aria-label={t('common.close') || 'Close'}
                             >
                                <X size={20} aria-hidden="true" />
                             </button>
                        </div>
                        <div className="shrink-0 px-4 py-2 border-b border-slate-200 bg-slate-50/90 flex flex-wrap items-center justify-center gap-2">
                            {typeof window !== 'undefined' && typeof window.__alloOpenReadingSettings === 'function' && (
                                <button type="button"
                                    data-persona-reading-settings="true"
                                    onClick={(e) => window.__alloOpenReadingSettings(e.currentTarget)}
                                    aria-label={t('reading_settings.title') || 'Reading settings'}
                                    title={t('reading_settings.title') || 'Reading settings'}
                                    className="min-h-11 min-w-11 px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-800 hover:bg-slate-100 transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 text-xs font-black"
                                ><span aria-hidden="true">Aa</span></button>
                            )}
                            <button type="button"
                                aria-label={personaAutoRead ? (t('persona.auto_read_off') || 'Turn off auto-read') : (t('persona.auto_read_on') || 'Turn on auto-read')}
                                onClick={() => {
                                    const newState = !personaAutoRead;
                                    setPersonaAutoRead(newState);
                                    if (!newState) stopPlayback();
                                }}
                                className={`min-h-11 px-3 py-2 rounded-lg border transition-all motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 flex items-center gap-2 ${
                                    personaAutoRead
                                    ? 'bg-yellow-400 text-indigo-900 border-yellow-500 shadow-sm'
                                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                                }`}
                                title={personaAutoRead ? (t('persona.auto_read_off') || 'Turn off auto-read') : (t('persona.auto_read_on') || 'Turn on auto-read')}
                                data-help-key="persona_auto_read"
                                aria-pressed={personaAutoRead}
                            >
                                {personaAutoRead ? <Volume2 size={16} aria-hidden="true" /> : <VolumeX size={16} aria-hidden="true"/>}
                                <span className="text-xs font-bold">{t('persona.auto_read_label') || 'Auto-read'}</span>
                            </button>
                            {!showRoleSwap && (
                            <>
                            <button type="button"
                                data-help-key="persona_auto_send"
                                aria-label={personaAutoSend ? (t('persona.turn_off_auto_send') || 'Turn off auto-send') : (t('persona.turn_on_auto_send') || 'Turn on auto-send')}
                                aria-pressed={personaAutoSend}
                                onClick={handleTogglePersonaAutoSend}
                                className={`min-h-11 px-3 py-2 rounded-lg border transition-all motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 flex items-center gap-2 ${
                                    personaAutoSend
                                    ? 'bg-yellow-400 text-indigo-900 border-yellow-500 shadow-sm'
                                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                                }`}
                                title={personaAutoSend ? (t('persona.turn_off_auto_send') || 'Turn off auto-send') : (t('persona.turn_on_auto_send') || 'Turn on auto-send')}
                            >
                                <Zap size={16} aria-hidden="true" className={personaAutoSend ? "fill-current" : ""} />
                                <span className="text-xs font-bold hidden sm:inline">{t('persona.auto_send') || 'Auto-send'}</span>
                            </button>
                            <div className="w-px h-6 bg-slate-300 mx-1"></div>
                            {isPersonaFreeResponse && (
                                <button type="button"
                                    aria-label={showPersonaHints ? (t('persona.hints_hide_tooltip') || 'Hide question hints') : (t('persona.hints_show_tooltip') || 'Show question hints')}
                                    data-help-key="persona_show_hints"
                                    aria-pressed={showPersonaHints}
                                    onClick={handleToggleShowPersonaHints}
                                    className={`min-h-11 px-3 py-2 rounded-lg border transition-all motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 flex items-center gap-2 ${
                                        showPersonaHints
                                        ? 'bg-indigo-100 text-indigo-900 border-indigo-300 shadow-sm'
                                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                                    }`}
                                    title={showPersonaHints ? (t('persona.hints_hide_tooltip') || 'Hide question hints') : (t('persona.hints_show_tooltip') || 'Show question hints')}
                                >
                                    {showPersonaHints ? <Eye size={16} aria-hidden="true" /> : <EyeOff size={16} aria-hidden="true" />}
                                    <span className="text-xs font-bold">
                                        {showPersonaHints ? (t('persona.hints_on') || 'Hints On') : (t('persona.hints_off') || 'Hints Off')}
                                    </span>
                                </button>
                            )}
                            {(isTeacherMode || studentProjectSettings.allowPersonaFreeResponse) && (
                            <button type="button"
                                aria-label={isPersonaFreeResponse ? (t('persona.mode_switch_mc') || 'Switch to suggested choices') : (t('persona.mode_switch_free') || 'Switch to free response')}
                                data-help-key="persona_response_mode"
                                disabled={personaState.isLoading || panelChoicePending}
                                aria-pressed={isPersonaFreeResponse}
                                onClick={() => {
                                    if (personaState.isLoading || panelChoicePending) return;
                                    const newMode = !isPersonaFreeResponse;
                                    setIsPersonaFreeResponse(newMode);
                                    if (!newMode) setShowPersonaHints(true);
                                }}
                                className={`min-h-11 px-3 py-2 rounded-lg border transition-all motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 flex items-center gap-2 ${
                                    isPersonaFreeResponse
                                    ? 'bg-purple-100 text-purple-900 border-purple-300 shadow-sm ring-1 ring-purple-200'
                                    : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                                }`}
                                title={isPersonaFreeResponse ? (t('persona.mode_switch_mc') || 'Switch to suggested choices') : (t('persona.mode_switch_free') || 'Switch to free response')}
                            >
                                {isPersonaFreeResponse ? <MessageSquare size={16} aria-hidden="true" /> : <ListChecks size={16} aria-hidden="true" />}
                                <span className="text-xs font-bold">
                                    {isPersonaFreeResponse ? (t('persona.mode_free_label') || 'Free response') : (t('persona.mode_mc_label') || 'Choices')}
                                </span>
                            </button>
                            )}
                            </>
                            )}
                            {!personaStudentTextAiOff && <button type="button"
                                data-help-key="persona_topic_spark"
                                onClick={_requestPersonaTopicSpark}
                                disabled={personaState.isLoading || personaState.isGeneratingTopicSpark || topicSparkPending || topicSparkCount >= 2}
                                aria-busy={(personaState.isGeneratingTopicSpark || topicSparkPending) ? 'true' : 'false'}
                                className={`min-w-11 min-h-11 inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg border shadow-sm transition-all motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed ${
                                    topicSparkCount >= 2
                                    ? 'bg-slate-100 text-slate-600 border-slate-200 cursor-not-allowed'
                                    : 'bg-white text-indigo-600 border-slate-200 hover:bg-indigo-50 hover:border-indigo-200'
                                }`}
                                title={t(isPersonaFreeResponse ? 'persona.topic_spark_tooltip' : 'persona.topic_spark_mc_tooltip', { remaining: topicSparkRemaining }) || 'Spark a new topic'}
                                aria-label={t(isPersonaFreeResponse ? 'persona.topic_spark_tooltip' : 'persona.topic_spark_mc_tooltip', { remaining: topicSparkRemaining }) || 'Spark a new topic'}
                            >
                                <Lightbulb size={16} aria-hidden="true" className={personaState.isGeneratingTopicSpark ? 'animate-pulse motion-reduce:animate-none' : ''}/>
                                <span className="hidden xl:inline text-xs font-bold">{t('persona.spark_short') && t('persona.spark_short') !== 'persona.spark_short' ? t('persona.spark_short') : 'Spark'}</span>
                            </button>}
                            <div className="w-px h-6 bg-slate-300 mx-1"></div>
                            {renderSourceDrawerToggle()}
                            {renderRoleSwapToggle()}
                            <button type="button"
                                aria-label={t('persona.archive_button') || 'Interview archive'}
                                onClick={_openPersonaArchive}
                                className="min-w-11 min-h-11 px-2.5 py-2 rounded-lg bg-slate-100 text-slate-700 border border-slate-200 hover:bg-slate-200 transition-all motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 flex items-center justify-center gap-1.5"
                                title={t('persona.archive_button') || 'Interview archive'}
                            >
                                <FolderOpen size={16} aria-hidden="true"/>
                                <span className="hidden xl:inline text-xs font-bold">{t('persona.archive_short') && t('persona.archive_short') !== 'persona.archive_short' ? t('persona.archive_short') : 'Archive'}</span>
                            </button>
                            <button type="button"
                                aria-label={transcriptSavePending ? (t('persona.save_transcript_title_saving') || 'Saving transcript…') : (t('persona.save_transcript_title') || 'Save transcript')}
                                data-help-key="persona_save_chat"
                                onClick={_savePersonaTranscript}
                                disabled={personaState.chatHistory.length === 0 || personaState.isLoading || transcriptSavePending}
                                aria-busy={transcriptSavePending ? 'true' : 'false'}
                                className="min-w-11 min-h-11 px-2.5 py-2 rounded-lg bg-emerald-100 text-emerald-800 border border-emerald-200 hover:bg-emerald-200 transition-all motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-1.5"
                                title={transcriptSavePending ? (t('persona.save_transcript_title_saving') || 'Saving transcript…') : (t('persona.save_transcript_title') || 'Save transcript')}
                            >
                                {transcriptSavePending ? <RefreshCw size={16} aria-hidden="true" className="animate-spin motion-reduce:animate-none"/> : <Save size={16} aria-hidden="true"/>}
                                <span className="hidden xl:inline text-xs font-bold">{t('common.save') && t('common.save') !== 'common.save' ? t('common.save') : 'Save'}</span>
                            </button>
                            {renderCopyTranscriptButton()}
                            {!personaStudentTextAiOff && <button type="button"
                                onClick={_openPersonaSummary}
                                disabled={!canGeneratePersonaSummary || summaryBusy}
                                className="min-w-11 min-h-11 px-2.5 py-2 rounded-lg bg-violet-100 text-violet-800 border border-violet-200 hover:bg-violet-200 transition-all motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-1.5"
                                title={personaState.personaSummary ? (t('persona.summary.view_btn') || 'View summary') : (t('persona.summary.generate_btn') || 'Summarize interview')}
                                aria-label={personaState.personaSummary ? (t('persona.summary.view_btn') || 'View summary') : (t('persona.summary.generate_btn') || 'Summarize interview')}
                                aria-busy={summaryBusy ? 'true' : 'false'}
                            >
                                <Sparkles size={16} aria-hidden="true" className={summaryBusy ? 'animate-pulse motion-reduce:animate-none' : ''}/>
                                <span className="hidden xl:inline text-xs font-bold">{t('persona.summary_short') && t('persona.summary_short') !== 'persona.summary_short' ? t('persona.summary_short') : 'Summary'}</span>
                            </button>}
                            {!personaStudentTextAiOff && <button type="button"
                                aria-label={personaState.isLoading || isGeneratingReflectionPrompt ? (t('persona.finish_current_turn') || 'Finish current turn first') : (panelConcludeReady ? (t('persona.conclude_button') || 'Conclude & Reflect') : (t('persona.conclude_locked_progress', { percent: panelUnlockPct }) || `Conclude interview (${panelUnlockPct}% unlocked)`))}
                                data-help-key="persona_conclude"
                                onClick={_openPersonaReflection}
                                disabled={!panelConcludeReady || personaState.isLoading || isGeneratingReflectionPrompt}
                                className={`min-h-11 relative overflow-hidden flex items-center gap-2 px-3 py-2 rounded-lg border shadow-md active:scale-95 transition-all motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 text-xs font-bold ${
                                    panelConcludeReady
                                    ? 'bg-indigo-600 text-white border-indigo-500 hover:bg-indigo-700'
                                    : 'bg-slate-200 text-slate-600 border-slate-300 cursor-not-allowed'
                                }`}
                                title={personaState.isLoading || isGeneratingReflectionPrompt ? (t('persona.finish_current_turn') || 'Finish current turn first') : (panelConcludeReady ? (t('persona.conclude_tooltip') || 'Conclude interview and write a reflection') : (t('persona.conclude_locked_progress', { percent: panelUnlockPct }) || `Conclude interview (${panelUnlockPct}% unlocked)`))}
                            >
                                {panelConcludeReady
                                    ? <CheckCircle2 size={16} aria-hidden="true"/>
                                    : <Lock size={16} aria-hidden="true"/>}
                                <span className="hidden sm:inline">{t('persona.conclude_button') || 'Conclude'}</span>
                                {!panelConcludeReady && <span className="hidden lg:inline text-xs font-black opacity-80">{panelUnlockPct}%</span>}
                                {!panelConcludeReady && (
                                    <span className="absolute left-1 right-1 bottom-1 h-1 rounded-full bg-white/70 overflow-hidden">
                                        <span className="block h-full rounded-full bg-indigo-400 transition-all motion-reduce:transition-none duration-500" style={{ width: `${panelUnlockPct}%` }} />
                                    </span>
                                )}
                            </button>}
                        </div>
                        {renderSourcePassageDrawer()}
                        {(personaState.isGeneratingTopicSpark || personaState.topicSparkError) && (
                            <div className={`shrink-0 border-b px-4 py-2 text-center text-xs ${personaState.topicSparkError ? 'border-red-200 bg-red-50 text-red-800' : 'border-indigo-100 bg-indigo-50 text-indigo-700'}`} role={personaState.topicSparkError ? 'alert' : 'status'} aria-live="polite">
                                {personaState.isGeneratingTopicSpark ? (
                                    <span className="inline-flex items-center gap-2"><RefreshCw size={13} className="animate-spin motion-reduce:animate-none" /> {t('persona.topic_spark_generating')}</span>
                                ) : (
                                    <span className="inline-flex flex-wrap items-center justify-center gap-2">
                                        {t('persona.topic_spark_error')}
                                        <button type="button" onClick={_requestPersonaTopicSpark} disabled={topicSparkCount >= 2 || personaState.isGeneratingTopicSpark || topicSparkPending} aria-busy={(personaState.isGeneratingTopicSpark || topicSparkPending) ? 'true' : 'false'} className="min-h-11 rounded border border-red-300 bg-white px-3 py-1.5 font-bold hover:bg-red-100 transition-colors motion-reduce:transition-none disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600">{t('persona.topic_spark_retry')}</button>
                                    </span>
                                )}
                            </div>
                        )}
                        <div className="shrink-0 md:hidden px-3 py-2 bg-white border-b border-slate-200 flex items-start gap-2 overflow-x-auto">
                            {(personaState.selectedCharacters || []).map((char, cIdx) => {
                                const isActivePanelist = activeSpeakerName && activeSpeakerName === char?.name;
                                const rapport = _boundedSnapshotNumber(char?.rapport ?? char?.initialRapport, 0, 100, 30);
                                const xp = _boundedSnapshotNumber(char?.accumulatedXP, 0, 300, 0);
                                const quests = [...(char?.quests || [])].sort((a, b) => Number(a.isCompleted) - Number(b.isCompleted));
                                return (
                                    <details key={char?.name || cIdx} className={`group w-[min(82vw,20rem)] shrink-0 rounded-xl border text-xs transition-all motion-reduce:transition-none ${isActivePanelist ? 'bg-yellow-50 border-yellow-300 text-yellow-900 shadow-sm ring-2 ring-yellow-200' : 'bg-slate-50 border-slate-200 text-slate-700'}`}>
                                        <summary className="cursor-pointer list-none flex items-center gap-2 px-2.5 py-2 font-bold" aria-label={t('persona.expand_panelist', { name: char?.name || t('persona.character_fallback') })}>
                                            <div className={`w-8 h-8 rounded-full overflow-hidden bg-white border shrink-0 ${isActivePanelist ? 'border-yellow-400' : 'border-slate-300'}`}>
                                                {_safePersonaChatAvatarUrl(char?.avatarUrl) ? <img loading="lazy" src={_safePersonaChatAvatarUrl(char?.avatarUrl)} alt={char.name} className="w-full h-full object-cover" /> : <span className="w-full h-full flex items-center justify-center text-sm">{(char?.name || '?').slice(0, 1)}</span>}
                                            </div>
                                            <span className="min-w-0 flex-1 truncate">{char?.name || t('persona.character_fallback')}</span>
                                            <span className="font-black tabular-nums">{rapport}%</span>
                                            {isActivePanelist && <span className="inline-flex items-center gap-1 text-xs text-yellow-700"><Volume2 size={12} className="animate-pulse motion-reduce:animate-none" /> {t('persona.active_speaker')}</span>}
                                            <span className="shrink-0 text-base transition-transform motion-reduce:transition-none group-open:rotate-180" aria-hidden="true">▾</span>
                                        </summary>
                                        <div role="group" className="border-t border-current/10 px-3 py-3 space-y-3 text-start" aria-label={t('persona.panelist_details', { name: char?.name || t('persona.character_fallback') })}>
                                            <div>
                                                <div className="mb-1 flex justify-between font-bold"><span>{t('persona.rapport_label')}</span><span>{rapport}%</span></div>
                                                <div role="progressbar" aria-label={(t('persona.rapport_label') || 'Rapport') + ': ' + (char?.name || t('persona.character_fallback') || 'Character')} aria-valuemin={0} aria-valuemax={100} aria-valuenow={rapport} aria-valuetext={`${rapport}%`} className="h-2 overflow-hidden rounded-full border border-slate-300 bg-white">
                                                    <div className={`h-full ${cIdx === 0 ? 'bg-indigo-500' : 'bg-rose-500'}`} style={{ width: `${Math.max(0, Math.min(100, rapport))}%` }} />
                                                </div>
                                            </div>
                                            <div>
                                                <div className="mb-1 flex justify-between font-bold"><span>{t('common.xp') || 'XP'}</span><span>{xp}/300</span></div>
                                                <div role="progressbar" aria-label={t('persona.xp_progress', { name: char?.name, xp }) || `${char?.name || 'Character'} XP`} aria-valuemin={0} aria-valuemax={300} aria-valuenow={xp} aria-valuetext={(t('persona.xp_of_max', { xp, max: 300 }) || '{xp} of {max} XP').replace('{xp}', String(xp)).replace('{max}', '300')} className="h-2 overflow-hidden rounded-full border border-slate-300 bg-white">
                                                    <div className="h-full bg-amber-500" style={{ width: `${Math.max(0, Math.min(100, (xp / 300) * 100))}%` }} />
                                                </div>
                                            </div>
                                            <div>
                                                <h3 className="mb-2 flex items-center gap-1 font-black uppercase tracking-wide"><Search size={12} aria-hidden="true" /> {t('persona.objectives_label')}</h3>
                                                {quests.length ? (
                                                    <ul className="space-y-1.5">
                                                        {quests.map((quest, qIdx) => {
                                                            const isLocked = rapport < Number(quest.difficulty || 0);
                                                            const rawCompleted = t('common.completed') || '';
                                                            const rawLocked = t('common.locked');
                                                            const completedLabel = rawCompleted && rawCompleted !== 'common.completed' ? rawCompleted : 'Completed';
                                                            const lockedLabel = rawLocked && rawLocked !== 'common.locked' ? rawLocked : 'Locked';
                                                            return (
                                                                <li key={qIdx} className={`rounded-lg border px-2 py-1.5 ${quest.isCompleted ? 'border-green-200 bg-green-50 text-green-800' : isLocked ? 'border-slate-200 bg-slate-100 text-slate-600' : 'border-indigo-200 bg-white text-slate-800'}`}>
                                                                    <span className="flex items-start gap-1.5">
                                                                        {quest.isCompleted
                                                                            ? <CheckCircle2 size={12} aria-hidden="true" className="mt-0.5 shrink-0" />
                                                                            : isLocked
                                                                                ? <Lock size={12} aria-hidden="true" className="mt-0.5 shrink-0" />
                                                                                : <span className="mt-0.5 h-3 w-3 shrink-0 rounded-full border-2 border-indigo-400" aria-hidden="true" />}
                                                                        <span>{quest.isCompleted ? <span className="sr-only">{completedLabel}: </span> : isLocked ? <span className="sr-only">{lockedLabel}: </span> : null}{quest.text}</span>
                                                                    </span>
                                                                    {!quest.isCompleted && isLocked && <span className="mt-1 block ps-4 text-xs font-bold opacity-70">{inquiryLabel('bonus', 'Optional story bonus at rapport')} {quest.difficulty}</span>}
                                                                </li>
                                                            );
                                                        })}
                                                    </ul>
                                                ) : <p className="text-slate-600">{t('persona.no_objectives')}</p>}
                                            </div>
                                            {!char?.avatarUrl && typeof handleRetryPortraitGeneration === 'function' && (
                                                <button type="button"
                                                    onClick={() => handleRetryPortraitGeneration(char)}
                                                    disabled={Boolean(char?.isUpdating)}
                                                    aria-busy={char?.isUpdating ? 'true' : 'false'}
                                                    className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-300 bg-white px-3 py-2 font-bold text-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                                                >
                                                    <RefreshCw size={13} className={char?.isUpdating ? 'animate-spin motion-reduce:animate-none' : ''} />
                                                    {t('persona.generate_portrait')}
                                                </button>
                                            )}
                                        </div>
                                    </details>
                                );
                            })}
                        </div>
                        <div className="flex-1 flex overflow-hidden">
                            <div className={`w-1/4 min-w-[250px] border-e border-slate-200 bg-white flex flex-col p-4 overflow-hidden hidden md:flex transition-all motion-reduce:transition-none ${activeSpeakerName && activeSpeakerName === personaState.selectedCharacters?.[0]?.name ? 'ring-2 ring-yellow-200 ring-inset shadow-inner' : ''}`}>
                                <CharacterColumn character={personaState.selectedCharacters[0]} side="left" onRetryPortrait={handleRetryPortraitGeneration} />
                            </div>
                            <div className="flex-1 flex flex-col bg-slate-50/50 relative min-w-0 md:min-w-[320px]">
                                <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-600" ref={personaScrollRef} onScroll={handlePersonaConversationScroll} tabIndex={0} role="log" aria-live="polite" aria-atomic="false" aria-relevant="additions text" aria-label={t("a11y.interview_conversation")}>
                                    <div role="note" className="mx-auto max-w-2xl rounded-xl border border-amber-200 bg-amber-50 px-4 py-2 text-center text-xs text-amber-900">{t('persona.simulation_disclaimer') || 'AI-generated historical simulation. Verify important claims with lesson evidence and trusted sources.'}</div>
                      <p className="mx-auto max-w-2xl text-center text-xs leading-relaxed text-slate-600 mt-1">{inquiryLabel('access', 'Ask, question, or respectfully disagree. Lesson answers are available at every rapport level.')}</p>
                                    {personaHiddenMessageCount > 0 && (
                                        <div role="note" className="mx-auto max-w-2xl rounded-xl border border-slate-300 bg-white px-4 py-2 text-center text-xs text-slate-600">{t('persona.older_messages_hidden', { count: personaHiddenMessageCount })}</div>
                                    )}
                                    {personaDisplayHistory.map((msg, visibleIdx) => {
                                        const idx = personaDisplayStartIndex + visibleIdx;
                                        const isUser = msg.role === 'user';
                                        const isCharB = !isUser && msg.speakerName === personaState.selectedCharacters[1]?.name;
                                        const speakerLabel = isUser ? t('common.you') : msg.speakerName;
                                        const isMessagePlayingNow = _isPersonaMessagePlaying(idx);
                                        const _panelTwoLang = String(msg.text || '').split(/\*{0,2}\s*English Translation\s*:?\s*\*{0,2}/i);
                                        const panelMainText = _panelTwoLang[0].trim() || String(msg.text || '');
                                        const panelTranslationText = (msg.translation && String(msg.translation).trim()) || (_panelTwoLang.length > 1 ? _panelTwoLang.slice(1).join(' ').trim() : null) || null;
                                        return (
                                            <div key={idx} className={`flex flex-col ${isUser ? 'items-end' : isCharB ? 'items-end' : 'items-start'}`}>
                                                 <div role="group"
                                                    data-pc-tail={isUser || isCharB ? 'end' : 'start'} className={`relative overflow-hidden max-w-[85%] p-4 rounded-2xl text-sm shadow-sm leading-relaxed border transition-all motion-reduce:transition-none ${
                                                    isUser ? 'bg-indigo-100 text-indigo-900 border-indigo-200' :
                                                    isCharB ? 'bg-rose-50 text-slate-800 border-rose-200 me-2' :
                                                    'bg-white text-slate-700 border-slate-200 ms-2'
                                                    } ${isMessagePlayingNow ? 'ring-2 ring-yellow-200 border-yellow-300 shadow-md' : ''}`}
                                                    aria-label={!isUser ? (t('a11y.message_speaker_read_aloud', { name: speakerLabel }) || ('Message from ' + speakerLabel + '. Click any sentence to hear it read aloud.')) : undefined}
                                                 >
                                                    {isMessagePlayingNow && <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-yellow-300 via-amber-400 to-yellow-300 animate-pulse motion-reduce:animate-none" />}
                                                    {isUser ? (
                                                        bt(panelMainText.replace(/\*\*([^*]+)\*\*/g, '$1').replace(/\*([^*]+)\*/g, '$1'))
                                                    ) : (
                                                        (() => {
                                                            const paragraphs = panelMainText.split(/\n{2,}/);
                                                            let sentenceCounter = 0;
                                                            return paragraphs.map((para, pIdx) => {
                                                                const sentences = splitTextToSentences(para);
                                                                if (sentences.length === 0) return null;
                                                                return (
                                                                    <p key={pIdx} className="mb-2 last:mb-0">
                                                                        {sentences.map((s, sIdx) => {
                                                                            const currentGlobalIdx = sentenceCounter;
                                                                            sentenceCounter++;
                                                                            const isMessagePlaying = _isPersonaMessagePlaying(idx);
                                                                            // TTS plays multi-sentence chunks for voice consistency; chunkRanges maps chunk idx → sentence range
                                                                            const _activeRange = isMessagePlaying && playbackState.chunkRanges ? playbackState.chunkRanges[playbackState.currentIdx] : null;
                                                                            const _activeSentenceIdx = isMessagePlaying && typeof playbackState.currentSentenceIdx === 'number' ? playbackState.currentSentenceIdx : null;
                                                                            const isActive = isMessagePlaying && (_activeSentenceIdx !== null ? currentGlobalIdx === _activeSentenceIdx : (_activeRange ? (currentGlobalIdx >= _activeRange[0] && currentGlobalIdx < _activeRange[1]) : currentGlobalIdx === playbackState.currentIdx));
                                                                            const isHtmlHeader = /^<h([1-6])[^>]*>/i.test(s.trim());
                                                                            const isHeader = s.trim().startsWith('#') || isHtmlHeader;
                                                                            const cleanText = isHeader ? (isHtmlHeader ? s.trim().replace(/<\/?h[1-6][^>]*>/gi, '') : s.trim().replace(/^#+\s*/, '')) : s;
                                                                            return (
                                                                                <span
                                                                                    key={sIdx}
                                                                                    onClick={(e) => {
                                                                                        if (e.target !== e.currentTarget && e.target.closest && e.target.closest('button, a, [role="button"]')) return;
                                                                                        e.stopPropagation();
                                                                                        handleSpeak(panelMainText, `persona-message-${idx}`, currentGlobalIdx);
                                                                                    }}
                                                                                    onKeyDown={(e) => {
                                                                                        if (e.target !== e.currentTarget && e.target.closest && e.target.closest('button, a, [role="button"]')) return;
                                                                                        if (e.isComposing || (e.nativeEvent && e.nativeEvent.isComposing) || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey) return;
                                                                                        if (e.key === 'Enter' || e.key === ' ') {
                                                                                            e.preventDefault();
                                                                                            e.stopPropagation();
                                                                                            handleSpeak(panelMainText, `persona-message-${idx}`, currentGlobalIdx);
                                                                                        }
                                                                                    }}
                                                                                    role="button"
                                                                                    tabIndex={0}
                                                                                    className={`transition-colors motion-reduce:transition-none duration-200 rounded px-1 py-0.5 cursor-pointer hover:bg-yellow-100 ${isActive ? 'bg-yellow-200 text-slate-950 shadow-sm ring-1 ring-yellow-400' : ''} ${isHeader ? 'font-bold block mt-1' : ''}`}
                                                                                    title={t('common.click_to_read')}
                                                                                    aria-label={t('a11y.sentence_read_aloud', { num: currentGlobalIdx + 1 }) || `Sentence ${currentGlobalIdx + 1}. Click to read aloud.`}
                                                                                >
                                                                                    {formatInteractiveText(cleanText.replace(/\*\*([^*]+)\*\*/g, '$1').replace(/\*([^*]+)\*/g, '$1'))}
                                                                                    {" "}
                                                                                </span>
                                                                            );
                                                                        })}
                                                                    </p>
                                                                );
                                                            });
                                                        })()
                                                    )}
                                                    {!isUser && panelTranslationText && (
                                                        <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50/80 p-3">
                                                            <div className="flex items-center gap-2 mb-1">
                                                                <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
                                                                    {t('persona.translation_label') || 'Translation'}
                                                                </span>
                                                                <button type="button"
                                                                    aria-label={t('persona.speak_translation')}
                                                                    onClick={(e) => {
                                                                        e.stopPropagation();
                                                                        handleSpeak(panelTranslationText, `persona-panel-translation-${idx}`, 0);
                                                                    }}
                                                                    className="p-1.5 min-w-[28px] min-h-[28px] inline-flex items-center justify-center rounded text-indigo-700 hover:text-indigo-800 hover:bg-indigo-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 transition-colors motion-reduce:transition-none"
                                                                >
                                                                    <Volume2 size={12} aria-hidden="true"/>
                                                                </button>
                                                            </div>
                                                            <p lang={typeof window !== 'undefined' ? window.AlloFlowLang?.bcp47Full?.(msg.translationTarget || msg.translationLanguage || 'English') : undefined} dir="auto" className="text-xs text-slate-600 leading-relaxed italic">{panelTranslationText}</p>
                                                        </div>
                                                    )}
                                                    {!isUser && <PersonaEvidenceNote message={msg} source={generatedContent?.config?.personaSource} t={t} speakerName={msg.speakerName || ''} mode="panel" onCrossCheck={isPersonaFreeResponse && !showRoleSwap && !personaStudentTextAiOff ? _handleCrossCheckEvidence : null}/>}
                                                    {!isUser && <span className="mt-2 flex items-center gap-1 text-xs text-slate-600 opacity-70"><Volume2 size={11}/> {t('persona.click_sentence') || 'Click any sentence to listen'}</span>}
                                                 </div>
                                                 <span className={`text-xs mt-1 px-1 font-bold uppercase tracking-wider flex items-center gap-1 ${isMessagePlayingNow ? 'text-yellow-700' : 'text-slate-600'}`}>
                                                    {speakerLabel}
                                                    {isUser && msg.inquiryMove && msg.inquiryMove.label && (
                                                        <span data-persona-inquiry-move className="ms-1 rounded-full border border-indigo-200 bg-indigo-50 px-2 py-0.5 text-xs font-bold normal-case tracking-normal text-indigo-800">
                                                            ✓ {msg.inquiryMove.label}
                                                        </span>
                                                    )}
                                                    {isMessagePlayingNow && <Volume2 size={11} className="animate-pulse motion-reduce:animate-none" />}
                                                 </span>
                                            </div>
                                        );
                                    })}
                                    {personaState.isLoading && (
                                        <div role="status" aria-live="polite" className="flex justify-center p-4">
                                            <div className="bg-white px-4 py-2 rounded-full border border-indigo-100 shadow-sm flex items-center gap-2 text-xs font-bold text-slate-600">
                                                <RefreshCw size={12} className="animate-spin motion-reduce:animate-none text-indigo-500"/> {t('persona.status_deliberating')}
                                                <span className="flex items-center gap-0.5 ms-1" aria-hidden="true">
                                                    <span className="w-1 h-1 rounded-full bg-indigo-400 animate-pulse motion-reduce:animate-none"></span>
                                                    <span className="w-1 h-1 rounded-full bg-indigo-400 animate-pulse motion-reduce:animate-none" style={{ animationDelay: '120ms' }}></span>
                                                    <span className="w-1 h-1 rounded-full bg-indigo-400 animate-pulse motion-reduce:animate-none" style={{ animationDelay: '240ms' }}></span>
                                                </span>
                                            </div>
                                        </div>
                                    )}
                                    {panelTtsPending.length > 0 && (
                                        <div role="status" aria-live="polite" className="flex justify-center p-2">
                                            <div className="bg-violet-50 px-3 py-1.5 rounded-full border border-violet-200 flex items-center gap-2 text-xs font-medium text-violet-600 animate-pulse motion-reduce:animate-none">
                                                <Volume2 size={12} className="animate-bounce motion-reduce:animate-none"/> {t('persona.waiting_to_speak')}
                                            </div>
                                        </div>
                                    )}
                                    {personaDefinitionData && (() => {
                                        const vp = typeof window !== 'undefined' ? window.visualViewport : null;
                                        const vw = vp && vp.width > 0 ? vp.width : (typeof window !== 'undefined' ? window.innerWidth : 1024);
                                        const vh = vp && vp.height > 0 ? vp.height : (typeof window !== 'undefined' ? window.innerHeight : 768);
                                        const ox = vp && Number.isFinite(vp.offsetLeft) ? vp.offsetLeft : 0;
                                        const oy = vp && Number.isFinite(vp.offsetTop) ? vp.offsetTop : 0;
                                        let rootPx = 16;
                                        try { rootPx = parseFloat(window.getComputedStyle(document.documentElement).fontSize) || 16; } catch (_) {}
                                        const width = Math.min(Math.round(22 * rootPx), Math.max(200, Math.floor(vw - 24)));
                                        const left = Math.max(ox + 12, Math.min((Number(personaDefinitionData.x) || 0) + 10, ox + vw - width - 12));
                                        const top = Math.max(oy + 12, Math.min((Number(personaDefinitionData.y) || 0) + 10, Math.max(oy + 12, oy + vh - Math.min(260, Math.round(vh * 0.5)) - 12)));
                                        const maxHeight = Math.max(140, Math.floor(oy + vh - top - 12));
                                        return (
                                        <div
                                            data-persona-definition-dialog
                                            className="fixed z-[9999] max-h-[calc(100dvh-1rem)] overflow-y-auto bg-white rounded-xl shadow-2xl border-2 border-indigo-200 p-4 animate-in motion-reduce:animate-none zoom-in-95 duration-150"
                                            style={{
                                                width: width + 'px',
                                                maxWidth: Math.max(200, Math.floor(vw - 24)) + 'px',
                                                left: Math.round(left) + 'px',
                                                top: Math.round(top) + 'px',
                                                maxHeight: maxHeight + 'px',
                                                overflowWrap: 'anywhere'
                                            }}
                                            ref={personaDefinitionDialogRef}
                                            role="dialog"
                                            aria-modal="true"
                                            tabIndex={-1}
                                            aria-labelledby="persona-definition-title"
                                            onKeyDown={(e) => {
                                                if (e.isComposing || (e.nativeEvent && e.nativeEvent.isComposing) || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey) return;
                                                if (e.key === 'Escape') {
                                                    e.preventDefault();
                                                    e.stopPropagation();
                                                    handleSetPersonaDefinitionDataToNull();
                                                }
                                            }}
                                            onClick={(e) => e.stopPropagation()}
                                        >
                                            <div className="flex items-start justify-between gap-2 mb-2">
                                                <span id="persona-definition-title" className="min-w-0 break-words font-bold text-lg text-indigo-900">{personaDefinitionData.word}</span>
                                                <button type="button"
                                                    data-definition-initial-focus
                                                    aria-label={t('common.close_definition')}
                                                    onClick={handleSetPersonaDefinitionDataToNull}
                                                    className="min-h-11 min-w-11 shrink-0 inline-flex items-center justify-center text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-full p-2 transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                                                >
                                                    <X size={16} aria-hidden="true"/>
                                                </button>
                                            </div>
                                            {isPersonaDefining ? (
                                                <div className="flex items-center gap-2 text-slate-600 text-base">
                                                    <RefreshCw size={14} className="animate-spin motion-reduce:animate-none" aria-hidden="true"/>
                                                    {t('persona.looking_up_definition')}
                                                </div>
                                            ) : (
                                                <>
                                                    <p className="text-base text-slate-800 leading-relaxed mb-3">
                                                        {personaDefinitionData.text}
                                                    </p>
                                                    <button type="button"
                                                        aria-label={t('persona.speak_definition')}
                                                        onClick={() => handleSpeak(personaDefinitionData.text, 'persona-definition', 0)}
                                                        className="min-h-11 inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-800 hover:text-indigo-950 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 px-3.5 py-2 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                                                    >
                                                        <Volume2 size={14} aria-hidden="true"/> {t('persona.speak_definition')}
                                                    </button>
                                                </>
                                            )}
                                        </div>
                                        );
                                    })()}
                                </div>
                                {renderPersonaLatestControl()}
                                {!showRoleSwap && renderLastTurnCoaching()}
                                {!isPersonaFreeResponse && renderPersonaTurnError()}
                                {showRoleSwap ? <div className="bg-white border-t border-slate-200 max-h-[45vh] overflow-y-auto overscroll-contain">{renderPersonaRoleSwap()}</div> : (showPersonaHints || !isPersonaFreeResponse) && (personaState.panelSuggestions || []).length > 0 && !personaState.isLoading && !panelChoicePending ? (
                                    <div className="p-3 sm:p-4 bg-white border-t border-slate-200 max-h-[45vh] overflow-y-auto overscroll-contain">
                                        <p className="text-xs text-slate-600 text-center mb-3 font-medium">{t('persona.panel_choose_response')}</p>
                                        <div className="flex justify-center mb-2">
                                            <button type="button"
                                                aria-label={t('persona.speak_choices')}
                                                title={t('persona.speak_choices')}
                                                onClick={() => {
                                                    const parts = (personaState.panelSuggestions || []).map(function (option, index) {
                                                        const optionText = (option && option.text) || '';
                                                        if (!optionText) return '';
                                                        return String.fromCharCode(65 + index) + '. ' + optionText;
                                                    }).filter(Boolean);
                                                    if (parts.length) handleSpeak(parts.join(' '), 'persona-panel-choices', 0);
                                                }}
                                                className="flex items-center gap-1.5 text-xs font-medium text-indigo-600 hover:text-indigo-800 bg-indigo-50 px-3 py-1.5 rounded-full"
                                            >
                                                <Volume2 size={12} className={playingContentId === 'persona-panel-choices' ? 'animate-pulse motion-reduce:animate-none' : ''}/> {t('persona.speak_choices')}
                                            </button>
                                        </div>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-1.5">
                                            {personaState.panelSuggestions.map((opt, i) => {
                                                const elimKey = 'panel:' + i;
                                                const isElim = Boolean(eliminatedChoices[elimKey]);
                                                return <div key={i} className="relative flex items-stretch gap-1">
                                                    <button type="button"
                                                        onClick={() => _handlePanelChoice(opt)}
                                                        onContextMenu={(e) => { e.preventDefault(); toggleEliminatedChoice(elimKey); }}
                                                        disabled={panelChoicePending || personaState.isLoading}
                                                        className={`flex-1 min-h-11 text-start px-3 py-2 text-xs font-medium rounded-lg border-2 transition-all motion-reduce:transition-none duration-300 shadow-sm hover:scale-[1.01] active:scale-[0.99] ${isElim ? 'bg-slate-100 text-slate-600 border-slate-200 line-through opacity-65' : 'bg-indigo-50 text-indigo-900 border-indigo-200 hover:bg-indigo-100 hover:border-indigo-300'}`}
                                                    >
                                                        <span className="opacity-50 me-2">{String.fromCharCode(65+i)}.</span>
                                                        {opt.text}
                                                    </button>
                                                    {!isPersonaFreeResponse && (
                                                        <button type="button" data-persona-eliminate-choice={elimKey} aria-pressed={isElim} aria-label={(isElim ? 'Restore' : 'Cross out') + ' option ' + String.fromCharCode(65 + i)} title={isElim ? 'Restore option' : 'Cross out option'}
                                                            onClick={() => toggleEliminatedChoice(elimKey)}
                                                            className={'shrink-0 px-2 rounded-lg border text-xs font-bold transition-colors motion-reduce:transition-none ' + (isElim ? 'bg-slate-200 text-slate-700 border-slate-300' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100')}>
                                                            {isElim ? '↺' : '✕'}
                                                        </button>
                                                    )}
                                                </div>;
                                            })}
                                        </div>
                                        {renderTeacherTierInspector(personaState.panelSuggestions)}
                                        {!isPersonaFreeResponse && (personaState.panelSuggestions || []).length < 6 && (
                                            <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-xs text-slate-600" role="status" aria-live="polite">
                                                {personaState.isGeneratingPanelSuggestions ? (
                                                    <><RefreshCw size={14} className="animate-spin motion-reduce:animate-none text-indigo-600" /> {t('persona.choices_partial')}</>
                                                ) : (
                                                    <>
                                                        <span>{personaState.panelSuggestionsError ? t('persona.choices_generation_failed') : t('persona.choices_partial')}</span>
                                                        {typeof generatePanelFollowUps === 'function' && (
                                                            <button type="button"
                                                                onClick={() => _retryPersonaChoices('panel')}
                                                                disabled={suggestionsRetryPending}
                                                                aria-busy={suggestionsRetryPending ? 'true' : 'false'}
                                                                className="font-bold text-indigo-700 border border-indigo-300 rounded-lg px-3 py-1.5 hover:bg-indigo-50"
                                                            >
                                                                {t('persona.retry_choices')}
                                                            </button>
                                                        )}
                                                    </>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                ) : panelChoicePending || personaState.isLoading ? (
                                    <div className="p-4 bg-white border-t border-slate-200" role="status" aria-live="polite" aria-busy="true">
                                        <div className="flex items-center justify-center gap-2 text-sm font-bold text-indigo-700">
                                            <RefreshCw size={18} aria-hidden="true" className="animate-spin motion-reduce:animate-none" />
                                            {t('persona.waiting_for_response')}
                                        </div>
                                    </div>
                                ) : !isPersonaFreeResponse ? (
                                    <div className="p-4 bg-white border-t border-slate-200 flex flex-wrap items-center justify-center gap-3" role="status" aria-live="polite">
                                        <RefreshCw size={18} className={(personaState.isLoading || personaState.isGeneratingPanelSuggestions) ? 'animate-spin motion-reduce:animate-none text-indigo-600' : 'text-indigo-600'} />
                                        <span className="text-sm font-medium text-slate-700">
                                            {personaState.panelSuggestionsError
                                                ? t('persona.choices_generation_failed')
                                                : (personaState.isLoading || personaState.isGeneratingPanelSuggestions)
                                                    ? t('persona.generating_choices')
                                                    : t('persona.choices_unavailable')}
                                        </span>
                                        {!personaState.isLoading && !personaState.isGeneratingPanelSuggestions && typeof generatePanelFollowUps === 'function' && (
                                            <button type="button"
                                                onClick={() => _retryPersonaChoices('panel')}
                                                disabled={suggestionsRetryPending}
                                                aria-busy={suggestionsRetryPending ? 'true' : 'false'}
                                                className="text-xs font-bold text-indigo-700 border border-indigo-300 rounded-lg px-3 py-1.5 hover:bg-indigo-50"
                                            >
                                                {t('persona.retry_choices')}
                                            </button>
                                        )}
                                    </div>
                                ) : null}
                                {/* Keep the panel free-response composer in a stable tree slot across loading/hints transitions so focus never drops. */}
                                {!showRoleSwap && isPersonaFreeResponse && renderPersonaComposer(true)}
                            </div>
                            <div className={`w-1/4 min-w-[250px] border-s border-slate-200 bg-white flex flex-col p-4 overflow-hidden hidden md:flex transition-all motion-reduce:transition-none ${activeSpeakerName && activeSpeakerName === personaState.selectedCharacters?.[1]?.name ? 'ring-2 ring-yellow-200 ring-inset shadow-inner' : ''}`}>
                                <CharacterColumn character={personaState.selectedCharacters[1]} side="right" onRetryPortrait={handleRetryPortraitGeneration} />
                            </div>
                        </div>
                        {isPersonaReflectionOpen && (
                            <div
                                ref={personaReflectionDialogRef}
                                data-persona-reflection-dialog
                                role="dialog"
                                aria-modal="true"
                                aria-labelledby="persona-reflection-title"
                                tabIndex={-1}
                                onKeyDown={(e) => {
                                    if (e.isComposing || (e.nativeEvent && e.nativeEvent.isComposing) || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey) return;
                                    if (e.key === 'Escape' && !reflectionBusy) {
                                        const activeEl = typeof document !== 'undefined' ? document.activeElement : null;
                                        const openDet = (activeEl && typeof activeEl.closest === 'function' && activeEl.closest('details[open]')) || e.currentTarget.querySelector('details[open]');
                                        if (openDet && e.currentTarget.contains(openDet)) {
                                            openDet.open = false;
                                            const sum = openDet.querySelector(':scope > summary') || openDet.querySelector('summary');
                                            if (sum && typeof sum.focus === 'function') { try { sum.focus(); } catch (_) {} }
                                            e.preventDefault();
                                            e.stopPropagation();
                                            return;
                                        }
                                        e.preventDefault();
                                        e.stopPropagation();
                                        handleSetIsPersonaReflectionOpenToFalse();
                                    }
                                }}
                                className="absolute inset-0 bg-white/95 backdrop-blur-sm z-50 flex flex-col overflow-hidden p-3 sm:p-8 animate-in motion-reduce:animate-none fade-in duration-300"
                            >
                                {hasRenderableReflectionFeedback ? (
                                    <>
                                        <div className="text-center mb-6 relative">
                                            <div className="w-20 h-20 bg-gradient-to-br from-green-700 to-emerald-700 rounded-full flex items-center justify-center mx-auto mb-4 text-white shadow-lg animate-in motion-reduce:animate-none zoom-in duration-300">
                                                <Sparkles size={40} className="fill-current" />
                                            </div>
                                            <h2 id="persona-reflection-title" className="text-2xl font-black text-slate-800">{t('persona.reflection_complete') || 'Great Reflection!'}</h2>
                                            {reflectionFeedbackSubject && <p className="break-words text-slate-600 text-sm">{reflectionFeedbackSubject}</p>}
                                        </div>
                                        <div className="flex-1 overflow-y-auto space-y-4">
                                            {reflectionFeedbackScore !== null && (
                                            <div className="bg-gradient-to-br from-indigo-50 to-purple-50 p-6 rounded-2xl border border-indigo-100 text-center">
                                                <div className="text-5xl font-black text-indigo-700 mb-2">{reflectionFeedbackScore}<span className="text-2xl text-indigo-700">/100</span></div>
                                                <div className="text-xs font-bold text-indigo-700 uppercase tracking-wider">{t('persona.ai_quality_score') || 'AI Reflection Estimate'}</div>
                                            </div>
                                            )}
                                            <div className="bg-gradient-to-r from-yellow-50 to-amber-50 p-4 rounded-xl border border-yellow-200 flex items-center justify-center gap-3">
                                                <div className="w-12 h-12 bg-yellow-700 rounded-full flex items-center justify-center text-white shadow-md"><Star size={24} className="fill-current" /></div>
                                                <div>
                                                    <div className="text-2xl font-black text-yellow-800">+{reflectionFeedbackXp} XP</div>
                                                    <div className="text-xs text-yellow-800 font-medium">{t('persona.xp_earned') || 'Experience Earned'}</div>
                                                </div>
                                            </div>
                                            {renderReflectionAnalyticDetails()}
                                            <div className="bg-white p-4 rounded-xl border border-slate-400 shadow-sm">
                                                <h4 className="text-xs font-bold text-slate-600 uppercase tracking-wider mb-2 flex items-center gap-1"><MessageSquare size={12} /> {t('persona.ai_feedback') || 'AI Reflection Feedback'}</h4>
                                                <p className="mb-2 text-xs text-slate-600">{t('persona.ai_feedback_disclaimer') || 'AI-generated feedback may be imperfect; educators should review important conclusions.'}</p>
                                                <div className="break-words [overflow-wrap:anywhere] text-slate-700 leading-relaxed prose prose-sm prose-slate max-w-none" dangerouslySetInnerHTML={{ __html: reflectionFeedbackText.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/\*([^*]+)\*/g, '<em>$1</em>').replace(/\n/g, '<br/>') }} />
                                            </div>
                                        </div>
                                        <div className="mt-6 flex flex-col sm:flex-row flex-wrap gap-3">
                                            {typeof window !== 'undefined' && typeof window.AlloModules?.PersonaRigor?.buildInquiryPortfolioHtml === 'function' && (
                                                <button type="button" data-persona-download-portfolio onClick={_handleDownloadInquiryPortfolio} className="min-h-11 px-4 py-3.5 border-2 border-slate-300 bg-white hover:bg-slate-50 text-slate-800 font-bold rounded-xl transition-all motion-reduce:transition-none flex items-center justify-center gap-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2">
                                                    <Save size={16} aria-hidden="true" /> Download portfolio
                                                </button>
                                            )}
                                            {reflectionFeedbackData && reflectionFeedbackData.canRevise && (
                                                <button type="button" data-persona-revise-reflection onClick={_handleReviseReflection} className="flex-1 min-h-11 py-3.5 border-2 border-indigo-300 bg-indigo-50 hover:bg-indigo-100 text-indigo-900 font-bold rounded-xl transition-all motion-reduce:transition-none flex items-center justify-center gap-2 text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2">
                                                    <PenTool size={18} aria-hidden="true" /> Revise reflection
                                                </button>
                                            )}
                                            <button type="button" data-persona-finish-interview onClick={_handleCompleteReflection} className="flex-1 py-4 bg-gradient-to-r from-indigo-700 to-purple-700 hover:from-indigo-800 hover:to-purple-800 text-white font-bold rounded-xl shadow-lg transition-all motion-reduce:transition-none active:scale-95 flex items-center justify-center gap-2 text-lg">
                                                <CheckCircle2 size={22} aria-hidden="true" /> {finishInterviewLabel}
                                            </button>
                                        </div>
                                    </>
                                ) : (
                                    <>
                                        <div className="text-center mb-6 relative">
                                            <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4 text-indigo-600 shadow-sm"><PenTool size={32} aria-hidden="true" /></div>
                                            <h2 id="persona-reflection-title" className="text-2xl font-black text-slate-800">{t('persona.reflection_title') || 'Interview Reflection'}</h2>
                                            <p className="text-slate-600 text-sm">{t('persona.reflection_subtitle') || 'Share what you learned from this conversation.'}</p>
                                        </div>
                                        <div className="flex-1 overflow-y-auto">
                                            <div className="space-y-4">
                                                <div className="bg-indigo-50 p-4 rounded-xl border border-indigo-100">
                                                    <h3 className="text-xs font-bold text-indigo-800 uppercase tracking-wider mb-2">{t('persona.reflection_prompt_label') || 'Reflection Question'}</h3>
                                                    {isGeneratingReflectionPrompt ? (
                                                        <div role="status" aria-live="polite" className="flex items-center gap-2 text-indigo-700 text-sm italic"><RefreshCw size={14} aria-hidden="true" className="animate-spin motion-reduce:animate-none"/> {t('persona.status_generating_prompt') || 'Preparing reflection prompt…'}</div>
                                                    ) : (
                                                        <p className="text-slate-700 text-sm leading-relaxed">{dynamicReflectionQuestion || t('persona.default_reflection_prompt') || 'What stood out most from this discussion?'}</p>
                                                    )}
                                                </div>
                                                {renderReflectionReferenceDrawer()}
                                                <textarea id="persona-reflection-input" aria-label={t('persona.reflection_input') || 'Write your reflection'} aria-describedby="persona-reflection-count" maxLength={4000} value={personaReflectionText} onChange={(e) => setPersonaReflectionInput(e.target.value)} placeholder={t('persona.reflection_placeholder') || 'Write your reflection here…'} className="w-full h-48 p-4 border-2 border-slate-200 rounded-xl focus:ring-4 focus:ring-indigo-100 focus:border-indigo-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-indigo-600 text-sm leading-relaxed resize-none disabled:bg-slate-50 disabled:text-slate-600" disabled={reflectionBusy || isGeneratingReflectionPrompt} />
                                                <div className="mt-1 flex items-center justify-between gap-2 flex-wrap">
                                                    {typeof window !== 'undefined' && typeof window.AlloDictationButton === 'function' && React.createElement(window.AlloDictationButton, {
                                                        t,
                                                        disabled: reflectionBusy || isGeneratingReflectionPrompt,
                                                        onTranscript: (spoken) => {
                                                            const cur = String(personaReflectionText || '');
                                                            const sep = cur && !/\s$/.test(cur) ? ' ' : '';
                                                            setPersonaReflectionInput((cur + sep + spoken).slice(0, 4000));
                                                        },
                                                    })}
                                                    <p id="persona-reflection-count" className="ms-auto text-end text-xs font-medium text-slate-600 tabular-nums">{t('persona.reflection_character_count', { count: personaReflectionText.length, limit: 4000 }) || `${personaReflectionText.length} / 4000`}</p>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="mt-6 flex gap-3">
                                            <button type="button" aria-label={t('persona.back_to_chat') || 'Back to chat'} onClick={handleSetIsPersonaReflectionOpenToFalse} disabled={reflectionBusy} className="flex-1 min-h-11 py-3 text-slate-700 font-bold hover:bg-slate-100 rounded-xl transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed">{t('persona.back_to_chat') || 'Back to chat'}</button>
                                            <button type="button" aria-busy={reflectionBusy ? 'true' : 'false'} onClick={_submitPersonaReflection} disabled={!personaReflectionText.trim() || reflectionBusy || isGeneratingReflectionPrompt} className="flex-1 min-h-11 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-lg transition-all motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2">
                                                {reflectionBusy ? <RefreshCw size={18} className="animate-spin motion-reduce:animate-none" aria-hidden="true"/> : <Sparkles size={18} className="text-amber-200 fill-current" aria-hidden="true"/>}
                                                {reflectionBusy ? (t('persona.status_grading') || 'Reviewing…') : (t('persona.submit_xp') || 'Submit reflection')}
                                            </button>
                                        </div>
                                    </>
                                )}
                            </div>
                        )}
                    </div>
                ) : (
                <>
                <button type="button" data-persona-character-details aria-expanded={characterDetailsOpen} aria-controls="persona-character-profile" onClick={() => setCharacterDetailsOpen(!characterDetailsOpen)} className="md:hidden flex shrink-0 items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 px-4 py-3 text-start text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-600">
                    <span className="min-w-0"><span className="block text-sm font-bold">{personaState.selectedCharacter?.name || t('persona.character_fallback') || 'Character'}</span><span className="block text-xs text-slate-600">{navigationLabel(characterDetailsOpen ? 'hide_details' : 'show_details', characterDetailsOpen ? 'Hide character details' : 'Show character details')}</span></span>
                    <span aria-hidden="true" className="text-xl">{characterDetailsOpen ? '−' : '+'}</span>
                </button>
                <div id="persona-character-profile" className={'w-full md:w-1/3 max-h-[25vh] md:max-h-none bg-slate-50 border-b md:border-b-0 md:border-r border-slate-200 p-3 sm:p-4 md:p-6 ' + (characterDetailsOpen ? 'flex' : 'hidden') + ' md:flex flex-col items-center text-center overflow-y-auto shrink-0 z-10 relative custom-scrollbar'}>
                     <div className="w-24 h-32 sm:w-32 sm:h-48 md:w-80 md:h-[28rem] bg-yellow-100 rounded-2xl border-4 border-white shadow-xl overflow-hidden mb-3 md:mb-6 shrink-0 relative group">
                         {_safePersonaChatAvatarUrl(personaState.avatarUrl) && (
                             <img loading="lazy"
                                 src={_safePersonaChatAvatarUrl(personaState.avatarUrl)}
                                 alt={personaState.selectedCharacter?.name || t('persona.character_fallback') || 'Character'}
                                 className={`w-full h-full object-cover transition-all motion-reduce:transition-none duration-500 hover:scale-105 ${personaState.isImageLoading ? 'blur-[2px] opacity-90 scale-105' : ''}`}
                                 style={{ objectPosition: 'top center' }}
                             />
                         )}
                         {personaState.isImageLoading && (
                             <div className="absolute inset-0 flex items-center justify-center z-20 bg-black/10 backdrop-blur-[1px] transition-all motion-reduce:transition-none">
                                 <div className="bg-white/20 p-3 rounded-full backdrop-blur-md border border-white/30 shadow-lg">
                                     <RefreshCw size={32} className="text-white animate-spin motion-reduce:animate-none drop-shadow-md"/>
                                 </div>
                             </div>
                         )}
                         {!personaState.avatarUrl && !personaState.isImageLoading && (
                             <div className="w-full h-full flex flex-col items-center justify-center gap-3 p-4">
                                 <History size={64} className="text-yellow-300/50" aria-hidden="true"/>
                                 {typeof handleRetryPortraitGeneration === 'function' && personaState.selectedCharacter && <button type="button"
                                     aria-label={t('persona.generate_portrait_for', { name: personaState.selectedCharacter?.name || t('persona.character_fallback') || 'character' }) || `Generate portrait for ${personaState.selectedCharacter?.name || 'character'}`}
                                     onClick={() => handleRetryPortraitGeneration(personaState.selectedCharacter)}
                                     className="min-h-11 bg-amber-300 hover:bg-amber-400 text-slate-950 font-bold px-4 py-2 rounded-full text-sm transition-colors motion-reduce:transition-none flex items-center gap-2 shadow-md hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2"
                                 >
                                     <RefreshCw size={16} aria-hidden="true" />
                                     {t('persona.generate_portrait') || 'Generate portrait'}
                                 </button>}
                                 {personaState.avatarGenerationFailed && typeof handleRetryPortraitGeneration === 'function' && (
                                     <span className="text-xs text-amber-800 italic text-center">
                                         {t('persona.portrait_retry_hint')}
                                     </span>
                                 )}
                             </div>
                         )}
                     </div>
                     <h2 className="font-black text-2xl md:text-3xl text-slate-800 leading-tight mb-2">{personaState.selectedCharacter?.name || ''}</h2>
                     <div className="bg-yellow-100 text-yellow-900 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-6 border border-yellow-200 shadow-sm">
                        {personaState.selectedCharacter?.role || ''}{personaState.selectedCharacter?.year ? ` (${personaState.selectedCharacter.year})` : ''}
                     </div>
                     <div className="w-full bg-white p-4 rounded-xl border border-slate-400 text-sm text-slate-600 leading-relaxed font-serif italic shadow-sm relative">
                         <Quote size={16} className="absolute top-2 start-2 text-slate-600 fill-current" aria-hidden="true" />
                         "{bt(personaState.selectedCharacter?.context || '')}"
                     </div>
                     <div className="w-full mt-6">
                         <div className="flex justify-between items-end mb-1">
                             <span className="text-xs font-bold text-slate-600 uppercase tracking-widest">{t('persona.trust_rapport_label')}</span>
                             <span className={`text-xs font-bold ${
                                  singleRapport >= 70 ? 'text-green-700' :
                                  singleRapport >= 30 ? 'text-yellow-800' : 'text-red-700'
                             }`}>
                                  {singleRapport}%
                             </span>
                         </div>
                         <div role="progressbar" aria-label={t('persona.trust_rapport_label') || 'Trust and rapport'} aria-valuemin={0} aria-valuemax={100} aria-valuenow={singleRapport} aria-valuetext={`${singleRapport}%`} className="w-full h-2 bg-slate-100 rounded-full overflow-hidden border border-slate-400">
                             <div
                                 className={`h-full transition-all motion-reduce:transition-none duration-500 ease-out ${
                                      singleRapport >= 70 ? 'bg-green-500' :
                                      singleRapport >= 30 ? 'bg-yellow-400' : 'bg-red-500'
                                 }`}
                                  style={{ width: `${singleRapport}%` }}
                             ></div>
                         </div>
                     </div>
                     {personaState.selectedCharacter?.quests && personaState.selectedCharacter.quests.length > 0 && (
                         <div className="w-full mt-6 text-start">
                             <h3 className="text-xs font-bold text-slate-600 uppercase tracking-widest mb-3 flex items-center gap-1">
                                 <Search size={12} aria-hidden="true"/> {inquiryLabel('topics', 'Topics to explore')}
                             </h3>
                             <div className="space-y-2">
                                 {personaState.selectedCharacter.quests.map((quest, qIdx) => {
                                     const isQuestLocked = singleRapport < Number(quest.difficulty || 0);
                                     const rawCompleted = t('common.completed') || '';
                                     const rawLocked = t('common.locked');
                                     const completedLabel = rawCompleted && rawCompleted !== 'common.completed' ? rawCompleted : 'Completed';
                                     const lockedLabel = rawLocked && rawLocked !== 'common.locked' ? rawLocked : 'Locked';
                                     return (
                                     <div key={qIdx} className={`p-3 rounded-lg border text-xs transition-all motion-reduce:transition-none ${quest.isCompleted ? 'bg-green-50 border-green-200 text-green-800' : 'bg-white border-slate-100 text-slate-600'}`}>
                                         <div className="flex items-start gap-2">
                                             <div className={`mt-0.5 ${quest.isCompleted ? 'text-green-700' : 'text-slate-600'}`}>
                                                 {quest.isCompleted ? <CheckCircle2 size={14} aria-hidden="true"/> : <div aria-hidden="true" className="w-3.5 h-3.5 rounded-full border-2 border-current"></div>}
                                             </div>
                                             <div>
                                                 <span className={`font-bold block mb-0.5 ${quest.isCompleted ? 'line-through opacity-80' : ''}`}>
                                                     {quest.isCompleted ? <span className="sr-only">{completedLabel}: </span> : isQuestLocked ? <span className="sr-only">{lockedLabel}: </span> : null}
                                                     {quest.text}
                                                 </span>
                                                 {!quest.isCompleted && (
                                                     <span className="text-xs uppercase tracking-wider font-bold text-slate-600">
                                                         {inquiryLabel('bonus', 'Optional story bonus at rapport')} {quest.difficulty}
                                                     </span>
                                                 )}
                                             </div>
                                         </div>
                                     </div>
                                     );
                                 })}
                             </div>
                         </div>
                     )}
                </div>
                <div className="flex-1 min-h-0 flex flex-col bg-white relative min-w-0">
                    <button type="button"
                        data-persona-close
                        data-persona-initial-focus
                                onClick={_handleCloseAndClearSnapshot}
                        className="absolute top-4 end-4 min-w-11 min-h-11 inline-flex items-center justify-center p-2 rounded-full text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors motion-reduce:transition-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 z-50"
                        aria-label={t('common.close') || 'Close'}
                    >
                        <X size={24} aria-hidden="true" />
                    </button>
                    <div data-persona-chat-header className="bg-white border-b border-slate-100 p-3 pe-16 flex flex-wrap items-center justify-between gap-2 shrink-0 z-20 shadow-sm">
                        <div className="flex items-center gap-2 bg-gradient-to-r from-yellow-50 to-amber-50 px-3 py-1.5 rounded-lg border border-yellow-200">
                            <Star size={16} className="text-amber-700" aria-hidden="true" />
                            <div className="flex flex-col">
                                <span className="text-xs font-bold text-slate-600 uppercase tracking-wider">{t('common.xp') || 'XP'}</span>
                                <div className="flex items-center gap-2">
                                    <span className="text-sm font-black text-amber-800">
                                         {singleXp}
                                    </span>
                                    <span className="text-xs text-slate-600">/ 300</span>
                                </div>
                            </div>
                            <div role="progressbar" aria-label={t('common.xp') || 'Experience points'} aria-valuemin={0} aria-valuemax={300} aria-valuenow={singleXp} aria-valuetext={(t('persona.xp_of_max', { xp: singleXp, max: 300 }) || '{xp} of {max} XP').replace('{xp}', String(singleXp)).replace('{max}', '300')} className="w-16 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-gradient-to-r from-yellow-400 to-amber-500 transition-all motion-reduce:transition-none duration-500"
                                    style={{ width: `${Math.min(100, (singleXp / 300) * 100)}%` }}
                                ></div>
                            </div>
                        </div>
                        <div
                            data-persona-chat-toolbar="true"
                            role="toolbar"
                            aria-label={t('persona.chat_controls_aria') || 'Interview controls'}
                            onKeyDown={(e) => {
                                if (e.isComposing || (e.nativeEvent && e.nativeEvent.isComposing) || e.keyCode === 229 || e.altKey || e.ctrlKey || e.metaKey) return;
                                if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft' && e.key !== 'Home' && e.key !== 'End') return;
                                const btns = Array.from(e.currentTarget.querySelectorAll('button:not([disabled])')).filter(el => !el.closest('[hidden], [inert], [aria-hidden="true"]'));
                                if (btns.length < 2) return;
                                const idx = btns.indexOf(e.target?.closest?.('button'));
                                if (idx < 0) return;
                                let isRtl = false;
                                try { isRtl = (typeof window !== 'undefined' && typeof window.getComputedStyle === 'function' && window.getComputedStyle(e.currentTarget).direction === 'rtl') || (typeof document !== 'undefined' && (document.documentElement?.dir === 'rtl' || document.body?.dir === 'rtl')); } catch (_) {}
                                const nextKey = isRtl ? 'ArrowLeft' : 'ArrowRight';
                                const prevKey = isRtl ? 'ArrowRight' : 'ArrowLeft';
                                let nextIdx = idx;
                                if (e.key === nextKey) nextIdx = (idx + 1) % btns.length;
                                else if (e.key === prevKey) nextIdx = (idx - 1 + btns.length) % btns.length;
                                else if (e.key === 'Home') nextIdx = 0;
                                else if (e.key === 'End') nextIdx = btns.length - 1;
                                else return;
                                e.preventDefault();
                                try { btns[nextIdx].focus(); } catch (_) {}
                            }}
                            className="w-full xl:w-auto xl:flex-1 flex flex-wrap items-center justify-start xl:justify-end gap-1.5 min-w-0"
                        >
                        {typeof window !== 'undefined' && typeof window.__alloOpenReadingSettings === 'function' && (
                            <button type="button"
                                data-persona-reading-settings="true"
                                onClick={(e) => window.__alloOpenReadingSettings(e.currentTarget)}
                                aria-label={t('reading_settings.title') || 'Reading settings'}
                                title={t('reading_settings.title') || 'Reading settings'}
                                className="min-h-11 min-w-11 px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-800 hover:bg-slate-100 transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 text-xs font-black"
                            ><span aria-hidden="true">Aa</span></button>
                        )}
                        <button type="button"
                            aria-label={personaAutoRead ? (t('persona.auto_read_off') || 'Turn off auto-read') : (t('persona.auto_read_on') || 'Turn on auto-read')}
                            data-help-key="persona_auto_read"
                                aria-pressed={personaAutoRead}
                            onClick={() => {
                                const newState = !personaAutoRead;
                                setPersonaAutoRead(newState);
                                if (!newState) stopPlayback();
                            }}
                            className={`min-h-11 px-3 py-2 rounded-lg border transition-all motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 flex items-center gap-2 ${
                                personaAutoRead
                                ? 'bg-yellow-400 text-indigo-900 border-yellow-500 shadow-sm'
                                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                            }`}
                            title={personaAutoRead ? (t('persona.auto_read_off') || 'Turn off auto-read') : (t('persona.auto_read_on') || 'Turn on auto-read')}
                        >
                            {personaAutoRead ? <Volume2 size={16} aria-hidden="true" className="animate-pulse motion-reduce:animate-none"/> : <VolumeX size={16} aria-hidden="true"/>}
                            <span className="text-xs font-bold">{t('persona.auto_read_label') || 'Auto-read'}</span>
                        </button>
                        {!showRoleSwap && (
                        <>
                        <button type="button"
                            data-help-key="persona_auto_send"
                            aria-label={personaAutoSend ? (t('persona.turn_off_auto_send') || 'Turn off auto-send') : (t('persona.turn_on_auto_send') || 'Turn on auto-send')}
                                aria-pressed={personaAutoSend}
                            onClick={handleTogglePersonaAutoSend}
                            className={`min-h-11 px-3 py-2 rounded-lg border transition-all motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 flex items-center gap-2 ${
                                personaAutoSend
                                ? 'bg-yellow-400 text-indigo-900 border-yellow-500 shadow-sm'
                                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                            }`}
                            title={personaAutoSend ? (t('persona.turn_off_auto_send') || 'Turn off auto-send') : (t('persona.turn_on_auto_send') || 'Turn on auto-send')}
                        >
                            <Zap size={16} aria-hidden="true" className={personaAutoSend ? "fill-current" : ""} />
                            <span className="text-xs font-bold hidden sm:inline">{t('persona.auto_send') || 'Auto-send'}</span>
                        </button>
                        <div className="w-px h-6 bg-slate-300 mx-1"></div>
                        {isPersonaFreeResponse && (
                        <button type="button"
                            aria-label={showPersonaHints ? (t('persona.hints_hide_tooltip') || 'Hide question hints') : (t('persona.hints_show_tooltip') || 'Show question hints')}
                            data-help-key="persona_hints_toggle"
                            aria-pressed={showPersonaHints}
                            onClick={handleToggleShowPersonaHints}
                                className={`min-h-11 px-3 py-2 rounded-lg border transition-all motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 flex items-center gap-2 ${
                                    showPersonaHints
                                    ? 'bg-indigo-100 text-indigo-900 border-indigo-300 shadow-sm'
                                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                                }`}
                                title={showPersonaHints ? (t('persona.hints_hide_tooltip') || 'Hide question hints') : (t('persona.hints_show_tooltip') || 'Show question hints')}
                            >
                                {showPersonaHints ? <Eye size={16} aria-hidden="true" /> : <EyeOff size={16} aria-hidden="true" />}
                                <span className="text-xs font-bold">
                                    {showPersonaHints ? (t('persona.hints_on') || 'Hints On') : (t('persona.hints_off') || 'Hints Off')}
                                </span>
                            </button>
                        )}
                        {(isTeacherMode || studentProjectSettings.allowPersonaFreeResponse) && (
                        <button type="button"
                            aria-label={isPersonaFreeResponse ? (t('persona.mode_switch_mc') || 'Switch to suggested choices') : (t('persona.mode_switch_free') || 'Switch to free response')}
                            data-help-key="persona_response_mode"
                                disabled={personaState.isLoading || panelChoicePending || singleChoicePending}
                                aria-pressed={isPersonaFreeResponse}
                            onClick={() => {
                                if (personaState.isLoading || panelChoicePending || singleChoicePending) return;
                                    const newMode = !isPersonaFreeResponse;
                                setIsPersonaFreeResponse(newMode);
                                if (!newMode) setShowPersonaHints(true);
                            }}
                            className={`min-h-11 px-3 py-2 rounded-lg border transition-all motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 flex items-center gap-2 ${
                                isPersonaFreeResponse
                                ? 'bg-purple-100 text-purple-900 border-purple-300 shadow-sm ring-1 ring-purple-200'
                                : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                            }`}
                            title={isPersonaFreeResponse ? (t('persona.mode_switch_mc') || 'Switch to suggested choices') : (t('persona.mode_switch_free') || 'Switch to free response')}
                        >
                            {isPersonaFreeResponse ? <MessageSquare size={16} aria-hidden="true" /> : <ListChecks size={16} aria-hidden="true" />}
                            <span className="text-xs font-bold">
                                {isPersonaFreeResponse ? (t('persona.mode_free_label') || 'Free response') : (t('persona.mode_mc_label') || 'Choices')}
                            </span>
                        </button>
                        )}
                        </>
                        )}
                        {!personaStudentTextAiOff && <button type="button"
                            data-help-key="persona_topic_spark"
                            onClick={_requestPersonaTopicSpark}
                            disabled={personaState.isLoading || personaState.isGeneratingTopicSpark || topicSparkPending || topicSparkCount >= 2}
                            aria-busy={(personaState.isGeneratingTopicSpark || topicSparkPending) ? 'true' : 'false'}
                            className={`min-w-11 min-h-11 inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg border shadow-sm transition-all motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed ${
                                topicSparkCount >= 2
                                ? 'bg-slate-100 text-slate-600 border-slate-200 cursor-not-allowed'
                                : 'bg-white text-indigo-600 border-slate-200 hover:bg-indigo-50 hover:border-indigo-200'
                            }`}
                            title={t(isPersonaFreeResponse ? 'persona.topic_spark_tooltip' : 'persona.topic_spark_mc_tooltip', { remaining: topicSparkRemaining }) || 'Spark a new topic'}
                            aria-label={t(isPersonaFreeResponse ? 'persona.topic_spark_tooltip' : 'persona.topic_spark_mc_tooltip', { remaining: topicSparkRemaining }) || 'Spark a new topic'}
                        >
                            <Lightbulb size={16} aria-hidden="true" className={personaState.isGeneratingTopicSpark ? 'animate-pulse motion-reduce:animate-none' : ''}/>
                            <span className="hidden xl:inline text-xs font-bold">{t('persona.spark_short') && t('persona.spark_short') !== 'persona.spark_short' ? t('persona.spark_short') : 'Spark'}</span>
                        </button>}
                        {renderSourceDrawerToggle()}
                        {renderRoleSwapToggle()}
                        <button type="button"
                            aria-label={t('persona.archive_button') || 'Interview archive'}
                            onClick={_openPersonaArchive}
                            className="min-w-11 min-h-11 px-2.5 py-2 rounded-lg bg-slate-100 text-slate-700 border border-slate-200 hover:bg-slate-200 transition-all motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 flex items-center justify-center gap-1.5"
                            title={t('persona.archive_button') || 'Interview archive'}
                        >
                            <FolderOpen size={16} aria-hidden="true"/>
                            <span className="hidden xl:inline text-xs font-bold">{t('persona.archive_short') && t('persona.archive_short') !== 'persona.archive_short' ? t('persona.archive_short') : 'Archive'}</span>
                        </button>
                        <button type="button"
                            data-help-key="persona_save_chat"
                            onClick={_savePersonaTranscript}
                            disabled={personaState.chatHistory.length === 0 || personaState.isLoading || transcriptSavePending}
                            aria-busy={transcriptSavePending ? 'true' : 'false'}
                            className="min-w-11 min-h-11 inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg bg-white text-slate-600 border border-slate-400 shadow-sm hover:bg-slate-50 hover:border-indigo-200 transition-all motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
                            title={transcriptSavePending ? (t('persona.save_transcript_title_saving') || 'Saving transcript…') : (t('persona.save_transcript_title') || 'Save transcript')}
                            aria-label={transcriptSavePending ? (t('persona.save_transcript_title_saving') || 'Saving transcript…') : (t('persona.save_transcript_title') || 'Save transcript')}
                        >
                            {transcriptSavePending ? <RefreshCw size={16} aria-hidden="true" className="animate-spin motion-reduce:animate-none"/> : <Save size={16} aria-hidden="true"/>}
                            <span className="hidden xl:inline text-xs font-bold">{t('common.save') && t('common.save') !== 'common.save' ? t('common.save') : 'Save'}</span>
                        </button>
                        {renderCopyTranscriptButton()}
                        {!personaStudentTextAiOff && <button type="button"
                            onClick={_openPersonaSummary}
                            disabled={!canGeneratePersonaSummary || summaryBusy}
                            className="min-w-11 min-h-11 inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg bg-violet-50 text-violet-800 border border-violet-200 shadow-sm hover:bg-violet-100 transition-all motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
                            title={personaState.personaSummary ? (t('persona.summary.view_btn') || 'View summary') : (t('persona.summary.generate_btn') || 'Summarize interview')}
                            aria-label={personaState.personaSummary ? (t('persona.summary.view_btn') || 'View summary') : (t('persona.summary.generate_btn') || 'Summarize interview')}
                            aria-busy={summaryBusy ? 'true' : 'false'}
                        >
                            <Sparkles size={16} aria-hidden="true" className={summaryBusy ? 'animate-pulse motion-reduce:animate-none' : ''}/>
                            <span className="hidden xl:inline text-xs font-bold">{t('persona.summary_short') && t('persona.summary_short') !== 'persona.summary_short' ? t('persona.summary_short') : 'Summary'}</span>
                        </button>}
                        {!personaStudentTextAiOff && <button type="button"
                            aria-label={personaState.isLoading || isGeneratingReflectionPrompt ? (t('persona.finish_current_turn') || 'Finish current turn first') : (singleConcludeReady ? (t('persona.conclude_button') || 'Conclude & Reflect') : (t('persona.conclude_locked_progress', { percent: singleUnlockPct }) || `Conclude interview (${singleUnlockPct}% unlocked)`))}
                            data-help-key="persona_conclude"
                            onClick={_openPersonaReflection}
                            disabled={!singleConcludeReady || personaState.isLoading || isGeneratingReflectionPrompt}
                            className={`min-h-11 relative overflow-hidden flex items-center gap-2 px-3 py-2 rounded-lg border shadow-md active:scale-95 transition-all motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 text-xs font-bold ${
                                singleConcludeReady
                                ? 'bg-indigo-600 text-white border-indigo-500 hover:bg-indigo-700'
                                : 'bg-slate-200 text-slate-600 border-slate-300 cursor-not-allowed'
                            }`}
                            title={personaState.isLoading || isGeneratingReflectionPrompt
                                ? (t('persona.finish_current_turn') || 'Finish current turn first')
                                : (singleConcludeReady ? (t('persona.conclude_tooltip') || 'Conclude interview and write a reflection') : (t('persona.conclude_locked_progress', { percent: singleUnlockPct }) || `Conclude interview (${singleUnlockPct}% unlocked)`))}
                        >
                            {singleConcludeReady
                                ? <CheckCircle2 size={16} aria-hidden="true"/>
                                : <Lock size={16} aria-hidden="true"/>}
                            <span className="hidden sm:inline">{t('persona.conclude_button') || 'Conclude'}</span>
                            {!singleConcludeReady && <span className="hidden lg:inline text-xs font-black opacity-80">{singleUnlockPct}%</span>}
                            {!singleConcludeReady && (
                                <span className="absolute left-1 right-1 bottom-1 h-1 rounded-full bg-white/70 overflow-hidden">
                                    <span className="block h-full rounded-full bg-indigo-400 transition-all motion-reduce:transition-none duration-500" style={{ width: `${singleUnlockPct}%` }} />
                                </span>
                            )}
                        </button>}
                        </div>
                    </div>
                    {renderSourcePassageDrawer()}
                    {(personaState.isGeneratingTopicSpark || personaState.topicSparkError) && (
                        <div className={`shrink-0 border-b px-4 py-2 text-center text-xs ${personaState.topicSparkError ? 'border-red-200 bg-red-50 text-red-800' : 'border-indigo-100 bg-indigo-50 text-indigo-700'}`} role={personaState.topicSparkError ? 'alert' : 'status'} aria-live="polite">
                            {personaState.isGeneratingTopicSpark ? (
                                <span className="inline-flex items-center gap-2"><RefreshCw size={13} className="animate-spin motion-reduce:animate-none" /> {t('persona.topic_spark_generating')}</span>
                            ) : (
                                <span className="inline-flex flex-wrap items-center justify-center gap-2">
                                    {t('persona.topic_spark_error')}
                                    <button type="button" onClick={_requestPersonaTopicSpark} disabled={topicSparkCount >= 2 || personaState.isGeneratingTopicSpark || topicSparkPending} aria-busy={(personaState.isGeneratingTopicSpark || topicSparkPending) ? 'true' : 'false'} className="min-h-11 rounded border border-red-300 bg-white px-3 py-1.5 font-bold hover:bg-red-100 transition-colors motion-reduce:transition-none disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600">{t('persona.topic_spark_retry')}</button>
                                </span>
                            )}
                        </div>
                    )}
                    <div className="flex-1 min-h-0 overflow-y-auto p-6 space-y-6 bg-slate-50/30 custom-scrollbar focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-600" ref={personaScrollRef} onScroll={handlePersonaConversationScroll} tabIndex={0} role="log" aria-live="polite" aria-atomic="false" aria-relevant="additions text" aria-label={t('a11y.interview_conversation') || 'Interview conversation with character'}>
                        <div role="note" className="mx-auto max-w-2xl rounded-xl border border-amber-200 bg-amber-50 px-4 py-2 text-center text-xs text-amber-900">{t('persona.simulation_disclaimer') || 'AI-generated historical simulation. Verify important claims with lesson evidence and trusted sources.'}</div>
                      <p className="mx-auto max-w-2xl text-center text-xs leading-relaxed text-slate-600 mt-1">{inquiryLabel('access', 'Ask, question, or respectfully disagree. Lesson answers are available at every rapport level.')}</p>
                        {(!personaState.chatHistory || personaState.chatHistory.length === 0) && (
                            <div className="mx-auto my-10 max-w-md text-center rounded-2xl border border-dashed border-yellow-200 bg-white/80 px-6 py-8 shadow-sm">
                                <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-yellow-50 text-yellow-800 border border-yellow-200">
                                    <Quote size={22} />
                                </div>
                                <p className="text-sm font-semibold text-slate-700">
                                    {t('persona.empty_chat_instruction')}
                                </p>
                                {personaState.selectedCharacter?.name && (
                                    <p className="mt-2 text-xs text-slate-600">
                                        {t('persona.character_question_placeholder', { name: personaState.selectedCharacter.name })}
                                    </p>
                                )}
                            </div>
                        )}
                        {personaHiddenMessageCount > 0 && (
                            <div role="note" className="mx-auto max-w-2xl rounded-xl border border-slate-300 bg-white px-4 py-2 text-center text-xs text-slate-600">{t('persona.older_messages_hidden', { count: personaHiddenMessageCount })}</div>
                        )}
                        {personaDisplayHistory.map((msg, visibleIdx) => {
                             const idx = personaDisplayStartIndex + visibleIdx;
                             const isUser = msg.role === 'user';
                             const isMessagePlayingNow = _isPersonaMessagePlaying(idx);
                             let bubbleClass = 'bg-white text-slate-700 border-slate-200 font-serif text-base';
                             let speakerName = isUser ? t('common.you') : (personaState.selectedCharacter?.name || t('common.character'));
                             let avatarUrl = !isUser ? _safePersonaChatAvatarUrl(personaState.avatarUrl || personaState.selectedCharacter?.avatarUrl || null) : null;
                             if (!isUser && msg.speakerName && personaState.selectedCharacters.length > 0) {
                                 speakerName = msg.speakerName;
                                 const charIndex = personaState.selectedCharacters.findIndex(c => c.name === msg.speakerName);
                                 const charData = personaState.selectedCharacters.find(c => c.name === msg.speakerName);
                                 if (charData) avatarUrl = _safePersonaChatAvatarUrl(charData.avatarUrl);
                                 if (charIndex === 1) {
                                     bubbleClass = 'bg-rose-50 text-slate-800 border-rose-200 border';
                                 } else {
                                     bubbleClass = 'bg-white text-slate-700 border-slate-200 border font-serif';
                                 }
                             } else if (isUser) {
                                 bubbleClass = 'bg-indigo-50 text-indigo-900 border-indigo-200 border';
                             }
                             return (
                             <div key={idx} className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
                                 <div className={`flex gap-3 max-w-[85%] ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
                                     {!isUser && _safePersonaChatAvatarUrl(avatarUrl) && (
                                         <div className="flex-shrink-0 mt-1">
                                             <div className={`w-8 h-8 rounded-full overflow-hidden border shadow-sm bg-white transition-all motion-reduce:transition-none ${isMessagePlayingNow ? 'border-yellow-400 ring-2 ring-yellow-200 shadow-yellow-100' : 'border-slate-400'}`}>
                                                 <img loading="lazy" src={_safePersonaChatAvatarUrl(avatarUrl)} alt={speakerName} className="w-full h-full object-cover" />
                                             </div>
                                         </div>
                                     )}
                                     <div data-pc-tail={isUser ? 'end' : 'start'} className={`relative overflow-hidden p-4 rounded-2xl text-sm shadow-sm leading-relaxed transition-all motion-reduce:transition-none ${bubbleClass} ${isMessagePlayingNow ? 'ring-2 ring-yellow-200 border-yellow-300 shadow-md' : ''}`}>
                                         {isMessagePlayingNow && <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-yellow-300 via-amber-400 to-yellow-300 animate-pulse motion-reduce:animate-none" />}
                                         {(() => {
                                             // Keep the English translation OUT of the TTS sentence spans:
                                             // new messages carry it in msg.translation; the split also
                                             // upgrades legacy messages where the model embedded a
                                             // "**English Translation:**" block inside the text.
                                             const _twoLang = String(msg.text || '').split(/\*{0,2}\s*English Translation\s*:?\s*\*{0,2}/i);
                                             const mainText = _twoLang[0].trim() || String(msg.text || '');
                                             const translationText = (msg.translation && String(msg.translation).trim()) || (_twoLang.length > 1 ? _twoLang.slice(1).join(' ').trim() : null) || null;
                                             const paragraphs = mainText.split(/\n{2,}/);
                                             let sentenceCounter = 0;
                                             return (
                                                 <>
                                                     {isUser ? (
                                                         bt(mainText.replace(/\*\*([^*]+)\*\*/g, '$1').replace(/\*([^*]+)\*/g, '$1'))
                                                     ) : paragraphs.map((para, pIdx) => {
                                                         const sentences = splitTextToSentences(para);
                                                         if (sentences.length === 0) return null;
                                                         return (
                                                             <p key={pIdx} className="mb-2 last:mb-0">
                                                                 {sentences.map((s, sIdx) => {
                                                                     const currentGlobalIdx = sentenceCounter;
                                                                     sentenceCounter++;
                                                                     const isMessagePlaying = _isPersonaMessagePlaying(idx);
                                                                     const _activeRange = isMessagePlaying && playbackState.chunkRanges ? playbackState.chunkRanges[playbackState.currentIdx] : null;
                                                                     const _activeSentenceIdx = isMessagePlaying && typeof playbackState.currentSentenceIdx === 'number' ? playbackState.currentSentenceIdx : null;
                                                                     const isActive = isMessagePlaying && (_activeSentenceIdx !== null ? currentGlobalIdx === _activeSentenceIdx : (_activeRange ? (currentGlobalIdx >= _activeRange[0] && currentGlobalIdx < _activeRange[1]) : currentGlobalIdx === playbackState.currentIdx));
                                                                     const isHtmlHeader = /^<h([1-6])[^>]*>/i.test(s.trim());
                                                                     const isHeader = s.trim().startsWith('#') || isHtmlHeader;
                                                                     const cleanText = isHeader ? (isHtmlHeader ? s.trim().replace(/<\/?h[1-6][^>]*>/gi, '') : s.trim().replace(/^#+\s*/, '')) : s;
                                                                     return (
                                                                         <span
                                                                             key={sIdx}
                                                                             onClick={(e) => {
                                                                                 if (e.target !== e.currentTarget && e.target.closest && e.target.closest('button, a, [role="button"]')) return;
                                                                                 e.stopPropagation();
                                                                                 handleSpeak(mainText, `persona-message-${idx}`, currentGlobalIdx);
                                                                             }}
                                                                             role="button"
                                                                             tabIndex={0}
                                                                             aria-label={cleanText + '. ' + t('common.click_to_read')}
                                                                             onKeyDown={(e) => {
                                                                                 if (e.target !== e.currentTarget && e.target.closest && e.target.closest('button, a, [role="button"]')) return;
                                                                                 if (e.isComposing || (e.nativeEvent && e.nativeEvent.isComposing) || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey) return;
                                                                                 if (e.key === 'Enter' || e.key === ' ') {
                                                                                     e.preventDefault();
                                                                                     e.stopPropagation();
                                                                                     handleSpeak(mainText, `persona-message-${idx}`, currentGlobalIdx);
                                                                                 }
                                                                             }}
                                                                            className={`transition-colors motion-reduce:transition-none duration-200 rounded px-1 py-0.5 cursor-pointer hover:bg-yellow-100 ${isActive ? 'bg-yellow-200 text-slate-950 shadow-sm ring-1 ring-yellow-400' : ''} ${isHeader ? 'font-bold block mt-1' : ''}`}
                                                                             title={t('common.click_to_read')}
                                                                         >
                                                                             {formatInteractiveText(cleanText)}
                                                                             {" "}
                                                                         </span>
                                                                     );
                                                                 })}
                                                             </p>
                                                         );
                                                     })}
                                                     {!isUser && <PersonaEvidenceNote message={msg} source={generatedContent?.config?.personaSource} t={t} speakerName={msg.speakerName || personaState.selectedCharacter?.name || ''} mode="single" onCrossCheck={isPersonaFreeResponse && !showRoleSwap && !personaStudentTextAiOff ? _handleCrossCheckEvidence : null}/>}
                                                     {!isUser && translationText && (
                                                         <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50/80 p-3">
                                                             <div className="flex items-center gap-2 mb-1">
                                                                 <span className="text-xs font-bold uppercase tracking-wider text-slate-600">{t('persona.translation_label') || 'Translation'}</span>
                                                                 <button type="button"
                                                                     aria-label={t('persona.speak_translation')}
                                                                     onClick={(e) => {
                                                                         e.stopPropagation();
                                                                         handleSpeak(translationText, `persona-translation-${idx}`, 0);
                                                                     }}
                                                                     className="p-1.5 min-w-[28px] min-h-[28px] inline-flex items-center justify-center rounded text-indigo-700 hover:text-indigo-800 hover:bg-indigo-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 transition-colors motion-reduce:transition-none"
                                                                     title={t('common.click_to_read')}
                                                                 >
                                                                     <Volume2 size={12} aria-hidden="true"/>
                                                                 </button>
                                                             </div>
                                                             <p lang={typeof window !== 'undefined' ? window.AlloFlowLang?.bcp47Full?.(msg.translationTarget || msg.translationLanguage || 'English') : undefined} dir="auto" className="text-xs text-slate-600 leading-relaxed italic">{translationText}</p>
                                                         </div>
                                                     )}
                                                 </>
                                             );
                                         })()}
                                     </div>
                                 </div>
                                 <span data-persona-sender-indent={!isUser && avatarUrl ? '' : undefined} className={`text-xs mt-1 px-1 font-bold uppercase tracking-wider flex items-center gap-1 ${!isUser && avatarUrl ? 'ms-11' : ''} ${isMessagePlayingNow ? 'text-yellow-700' : 'text-slate-600'}`}>
                                     {speakerName}
                                     {isUser && msg.inquiryMove && msg.inquiryMove.label && (
                                         <span data-persona-inquiry-move className="ms-1 rounded-full border border-indigo-200 bg-indigo-50 px-2 py-0.5 text-xs font-bold normal-case tracking-normal text-indigo-800">
                                             ✓ {msg.inquiryMove.label}
                                         </span>
                                     )}
                                     {isMessagePlayingNow && <Volume2 size={11} className="animate-pulse motion-reduce:animate-none" />}
                                 </span>
                             </div>
                             );
                        })}
                        {personaState.isLoading && (
                            <div className="flex items-start" role="status" aria-live="polite">
                                <div className="flex gap-3 max-w-[85%]">
                                    {personaState.selectedCharacter?.avatarUrl && _safePersonaChatAvatarUrl(personaState.selectedCharacter.avatarUrl) && (
                                        <div className="flex-shrink-0 mt-1">
                                            <div className="w-8 h-8 rounded-full overflow-hidden border border-yellow-300 ring-2 ring-yellow-100 bg-white shadow-sm">
                                                <img loading="lazy" src={_safePersonaChatAvatarUrl(personaState.selectedCharacter.avatarUrl)} alt={personaState.selectedCharacter.name} className="w-full h-full object-cover" />
                                            </div>
                                        </div>
                                    )}
                                    <div data-pc-tail="start" className="bg-white p-3 rounded-2xl border border-yellow-200 text-xs text-slate-600 italic flex items-center gap-2 shadow-sm">
                                        <History size={14} aria-hidden="true" className="animate-spin motion-reduce:animate-none text-yellow-600"/>
                                        <span>{t('persona.status_thinking', { name: personaState.selectedCharacter?.name })}</span>
                                        <span className="flex items-center gap-0.5 ms-1" aria-hidden="true">
                                            <span className="w-1 h-1 rounded-full bg-yellow-500 animate-pulse motion-reduce:animate-none"></span>
                                            <span className="w-1 h-1 rounded-full bg-yellow-500 animate-pulse motion-reduce:animate-none" style={{ animationDelay: '120ms' }}></span>
                                            <span className="w-1 h-1 rounded-full bg-yellow-500 animate-pulse motion-reduce:animate-none" style={{ animationDelay: '240ms' }}></span>
                                        </span>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                    {renderPersonaLatestControl()}
                    <div className="bg-white border-t border-slate-100 flex flex-col shrink-0 max-h-[45vh] overflow-y-auto overscroll-contain z-20 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
                        {showRoleSwap ? renderPersonaRoleSwap() : <>
                        {renderLastTurnCoaching()}
                        {!isPersonaFreeResponse && renderPersonaTurnError()}
                        {isPersonaFreeResponse && !showPersonaHints && !personaState.isLoading && (
                            <div className="px-4 pt-2 pb-0 flex justify-center animate-in motion-reduce:animate-none slide-in-from-bottom-2 fade-in">
                                <span className={`text-xs font-bold px-3 py-1 rounded-full border shadow-sm transition-colors motion-reduce:transition-none ${!personaTurnHintsViewed ? 'bg-green-50 text-green-900 border-green-200' : 'bg-orange-50 text-orange-900 border-orange-200'}`}>
                                    {!personaTurnHintsViewed ? t('persona.hard_mode_active') : t('persona.hints_viewed_status')}
                                </span>
                            </div>
                        )}
                        {(showPersonaHints || !isPersonaFreeResponse) && (personaState.suggestions || []).length > 0 && !personaState.isLoading && (
                            <div className={`px-4 pt-3 flex gap-2 ${
                                isPersonaFreeResponse
                                ? 'overflow-x-auto no-scrollbar pb-1'
                                : 'flex-wrap pb-4 justify-center'
                            }`}>
                                <button type="button"
                                    aria-label={t('persona.speak_choices')}
                                    title={t('persona.speak_choices')}
                                    onClick={() => {
                                        const parts = (personaState.suggestions || []).map(function (option, index) {
                                            const optionText = typeof option === 'string' ? option : (option && option.text) || '';
                                            if (!optionText) return '';
                                            return isPersonaFreeResponse ? optionText : String.fromCharCode(65 + index) + '. ' + optionText;
                                        }).filter(Boolean);
                                        if (parts.length) handleSpeak(parts.join(' '), 'persona-choices', 0);
                                    }}
                                    className="self-center flex-shrink-0 p-2 rounded-full bg-indigo-100 text-indigo-700 border border-indigo-200 hover:bg-indigo-200"
                                >
                                    <Volume2 size={14} className={playingContentId === 'persona-choices' ? 'animate-pulse motion-reduce:animate-none' : ''}/>
                                </button>
                                {personaState.suggestions.map((q, i) => {
                                    const elimKey = 'single:' + i;
                                    const isElim = !isPersonaFreeResponse && Boolean(eliminatedChoices[elimKey]);
                                    return <div key={i} className={`flex items-stretch gap-1 ${isPersonaFreeResponse ? 'flex-shrink-0 max-w-[75vw] sm:max-w-sm' : 'w-full sm:w-[48%]'}`}>
                                    <button type="button"
                                        disabled={singleChoicePending || personaState.isLoading}
                                        onClick={() => handlePersonaChatSubmit(typeof q === 'string' ? q : q.text, true)}
                                        onContextMenu={(e) => { if (!isPersonaFreeResponse) { e.preventDefault(); toggleEliminatedChoice(elimKey); } }}
                                        className={`flex-1 min-h-11 whitespace-normal text-start px-3 py-2 text-xs font-bold rounded-xl border transition-colors motion-reduce:transition-none shadow-sm disabled:opacity-50 disabled:cursor-not-allowed ${
                                            isPersonaFreeResponse
                                            ? 'bg-yellow-50 text-yellow-800 border-yellow-200 hover:bg-yellow-100 [overflow-wrap:anywhere]'
                                            : (isElim ? 'bg-slate-100 text-slate-600 border-slate-200 line-through opacity-65 py-3 text-sm' : 'bg-indigo-50 text-indigo-900 border-indigo-200 hover:bg-indigo-100 py-3 text-sm')
                                        }`}
                                    >
                                        {!isPersonaFreeResponse && <span className="me-2 opacity-80">{String.fromCharCode(65+i)}.</span>}
                                        {typeof q === 'string' ? q : q.text}
                                    </button>
                                    {!isPersonaFreeResponse && (
                                        <button type="button" data-persona-eliminate-choice={elimKey} aria-pressed={isElim} aria-label={(isElim ? 'Restore' : 'Cross out') + ' option ' + String.fromCharCode(65 + i)} title={isElim ? 'Restore option' : 'Cross out option'}
                                            onClick={() => toggleEliminatedChoice(elimKey)}
                                            className={'shrink-0 px-2 rounded-xl border text-xs font-bold transition-colors motion-reduce:transition-none ' + (isElim ? 'bg-slate-200 text-slate-700 border-slate-300' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100')}>
                                            {isElim ? '↺' : '✕'}
                                        </button>
                                    )}
                                    </div>;
                                })}
                            </div>
                        )}
                        {!isPersonaFreeResponse && (personaState.suggestions || []).length > 0 && !personaState.isLoading && renderTeacherTierInspector(personaState.suggestions)}
                        {!isPersonaFreeResponse && (personaState.suggestions || []).length > 0 && (personaState.suggestions || []).length < 6 && !personaState.isLoading && (
                            <div className="px-4 pb-3 flex flex-wrap items-center justify-center gap-2 text-xs text-slate-600" role="status" aria-live="polite">
                                {personaState.isGeneratingSuggestions ? (
                                    <><RefreshCw size={14} className="animate-spin motion-reduce:animate-none text-indigo-600" /> {t('persona.choices_partial')}</>
                                ) : (
                                    <>
                                        <span>{personaState.suggestionsError ? t('persona.choices_generation_failed') : t('persona.choices_partial')}</span>
                                        {typeof generatePersonaFollowUps === 'function' && (
                                            <button type="button"
                                                onClick={() => _retryPersonaChoices('single')}
                                                disabled={suggestionsRetryPending}
                                                aria-busy={suggestionsRetryPending ? 'true' : 'false'}
                                                className="font-bold text-indigo-700 border border-indigo-300 rounded-lg px-3 py-1.5 hover:bg-indigo-50"
                                            >
                                                {t('persona.retry_choices')}
                                            </button>
                                        )}
                                    </>
                                )}
                            </div>
                        )}
                        {isPersonaFreeResponse && renderPersonaComposer(false)}
                        {!isPersonaFreeResponse && (personaState.suggestions || []).length === 0 && (
                            <div role="status" aria-live="polite" className="p-5 text-center text-slate-600 text-xs flex flex-wrap items-center justify-center gap-2">
                                <RefreshCw size={14} className={(personaState.isLoading || personaState.isGeneratingSuggestions) ? 'animate-spin motion-reduce:animate-none text-indigo-600' : 'text-indigo-600'}/>
                                <span>
                                    {personaState.suggestionsError
                                        ? t('persona.choices_generation_failed')
                                        : (personaState.isLoading || personaState.isGeneratingSuggestions)
                                            ? t('persona.generating_choices')
                                            : t('persona.choices_unavailable')}
                                </span>
                                {!personaState.isLoading && !personaState.isGeneratingSuggestions && typeof generatePersonaFollowUps === 'function' && (
                                    <button type="button"
                                        onClick={() => _retryPersonaChoices('single')}
                                        disabled={suggestionsRetryPending}
                                        aria-busy={suggestionsRetryPending ? 'true' : 'false'}
                                        className="font-bold text-indigo-700 border border-indigo-300 rounded-lg px-3 py-1.5 hover:bg-indigo-50"
                                    >
                                        {t('persona.retry_choices')}
                                    </button>
                                )}
                            </div>
                        )}
                        </>}
                    </div>
                    {isPersonaReflectionOpen && (
                            <div
                                ref={personaReflectionDialogRef}
                                data-persona-reflection-dialog
                                role="dialog"
                                aria-modal="true"
                                aria-labelledby="persona-reflection-title"
                                tabIndex={-1}
                                onKeyDown={(e) => {
                                    if (e.isComposing || (e.nativeEvent && e.nativeEvent.isComposing) || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey) return;
                                    if (e.key === 'Escape' && !reflectionBusy) {
                                        const activeEl = typeof document !== 'undefined' ? document.activeElement : null;
                                        const openDet = (activeEl && typeof activeEl.closest === 'function' && activeEl.closest('details[open]')) || e.currentTarget.querySelector('details[open]');
                                        if (openDet && e.currentTarget.contains(openDet)) {
                                            openDet.open = false;
                                            const sum = openDet.querySelector(':scope > summary') || openDet.querySelector('summary');
                                            if (sum && typeof sum.focus === 'function') { try { sum.focus(); } catch (_) {} }
                                            e.preventDefault();
                                            e.stopPropagation();
                                            return;
                                        }
                                        e.preventDefault();
                                        e.stopPropagation();
                                        handleSetIsPersonaReflectionOpenToFalse();
                                    }
                                }}
                                className="absolute inset-0 bg-white/95 backdrop-blur-sm z-50 flex flex-col overflow-hidden p-3 sm:p-8 animate-in motion-reduce:animate-none fade-in duration-300"
                            >
                            {hasRenderableReflectionFeedback ? (
                                <>
                                    <div className="text-center mb-6 relative">
                                        <div className="w-20 h-20 bg-gradient-to-br from-green-700 to-emerald-700 rounded-full flex items-center justify-center mx-auto mb-4 text-white shadow-lg animate-in motion-reduce:animate-none zoom-in duration-300">
                                            <Sparkles size={40} className="fill-current" />
                                        </div>
                                        <h2 id="persona-reflection-title" className="text-2xl font-black text-slate-800">{t('persona.reflection_complete') || 'Great Reflection!'}</h2>
                                        {reflectionFeedbackSubject && <p className="break-words text-slate-600 text-sm">{reflectionFeedbackSubject}</p>}
                                    </div>
                                    <div className="flex-1 overflow-y-auto space-y-4">
                                        {reflectionFeedbackScore !== null && (
                                        <div className="bg-gradient-to-br from-indigo-50 to-purple-50 p-6 rounded-2xl border border-indigo-100 text-center">
                                            <div className="text-5xl font-black text-indigo-700 mb-2">{reflectionFeedbackScore}<span className="text-2xl text-indigo-700">/100</span></div>
                                            <div className="text-xs font-bold text-indigo-700 uppercase tracking-wider">{t('persona.ai_quality_score') || 'AI Reflection Estimate'}</div>
                                        </div>
                                        )}
                                        <div className="bg-gradient-to-r from-yellow-50 to-amber-50 p-4 rounded-xl border border-yellow-200 flex items-center justify-center gap-3">
                                            <div className="w-12 h-12 bg-yellow-700 rounded-full flex items-center justify-center text-white shadow-md">
                                                <Star size={24} className="fill-current" />
                                            </div>
                                            <div>
                                                <div className="text-2xl font-black text-yellow-800">+{reflectionFeedbackXp} XP</div>
                                                <div className="text-xs text-yellow-800 font-medium">{t('persona.xp_earned') || 'Experience Earned'}</div>
                                            </div>
                                        </div>
                                        {renderReflectionAnalyticDetails()}
                                        <div className="bg-white p-4 rounded-xl border border-slate-400 shadow-sm">
                                            <h4 className="text-xs font-bold text-slate-600 uppercase tracking-wider mb-2 flex items-center gap-1">
                                                <MessageSquare size={12} /> {t('persona.ai_feedback') || 'AI Reflection Feedback'}
                                            </h4>
                                            <p className="mb-2 text-xs text-slate-600">{t('persona.ai_feedback_disclaimer') || 'AI-generated feedback may be imperfect; educators should review important conclusions.'}</p>
                                            <div className="break-words [overflow-wrap:anywhere] text-slate-700 leading-relaxed prose prose-sm prose-slate max-w-none" dangerouslySetInnerHTML={{ __html: reflectionFeedbackText.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/\*([^*]+)\*/g, '<em>$1</em>').replace(/\n/g, '<br/>') }} />
                                        </div>
                                    </div>
                                    <div className="mt-6 flex flex-col sm:flex-row flex-wrap gap-3">
                                        {typeof window !== 'undefined' && typeof window.AlloModules?.PersonaRigor?.buildInquiryPortfolioHtml === 'function' && (
                                            <button type="button" data-persona-download-portfolio onClick={_handleDownloadInquiryPortfolio} className="min-h-11 px-4 py-3.5 border-2 border-slate-300 bg-white hover:bg-slate-50 text-slate-800 font-bold rounded-xl transition-all motion-reduce:transition-none flex items-center justify-center gap-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2">
                                                <Save size={16} aria-hidden="true" /> Download portfolio
                                            </button>
                                        )}
                                        {reflectionFeedbackData && reflectionFeedbackData.canRevise && (
                                            <button type="button" data-persona-revise-reflection onClick={_handleReviseReflection} className="flex-1 min-h-11 py-3.5 border-2 border-indigo-300 bg-indigo-50 hover:bg-indigo-100 text-indigo-900 font-bold rounded-xl transition-all motion-reduce:transition-none flex items-center justify-center gap-2 text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2">
                                                <PenTool size={18} aria-hidden="true" /> Revise reflection
                                            </button>
                                        )}
                                        <button type="button"
                                            data-persona-finish-interview
                                            onClick={_handleCompleteReflection}
                                            className="flex-1 py-4 bg-gradient-to-r from-indigo-700 to-purple-700 hover:from-indigo-800 hover:to-purple-800 text-white font-bold rounded-xl shadow-lg transition-all motion-reduce:transition-none active:scale-95 flex items-center justify-center gap-2 text-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
                                        >
                                            <CheckCircle2 size={22} aria-hidden="true" /> {finishInterviewLabel}
                                        </button>
                                    </div>
                                </>
                            ) : (
                                <>
                                    <div className="text-center mb-6 relative">
                                        <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4 text-indigo-600 shadow-sm">
                                            <PenTool size={32} aria-hidden="true" />
                                        </div>
                                        <h2 id="persona-reflection-title" className="text-2xl font-black text-slate-800">{t('persona.reflection_title') || 'Interview Reflection'}</h2>
                                        <p className="text-slate-600 text-sm">{t('persona.reflection_subtitle') || 'Share what you learned from this conversation.'}</p>
                                    </div>
                                    <div className="flex-1 overflow-y-auto">
                                        <div className="space-y-4">
                                            <div className="bg-indigo-50 p-4 rounded-xl border border-indigo-100">
                                                <h3 className="text-xs font-bold text-indigo-800 uppercase tracking-wider mb-2">{t('persona.prompt_label') || 'Reflection Prompt'}</h3>
                                                {isGeneratingReflectionPrompt ? (
                                                    <div role="status" aria-live="polite" className="flex items-center gap-2 text-indigo-700 font-medium animate-pulse motion-reduce:animate-none">
                                                        <RefreshCw size={16} aria-hidden="true" className="animate-spin motion-reduce:animate-none"/> {t('persona.generating_question') || 'Preparing reflection prompt…'}
                                                    </div>
                                                ) : (
                                                    <p className="text-slate-700 font-medium">
                                                        {dynamicReflectionQuestion || t('persona.default_reflection_prompt_named', { name: personaState.selectedCharacter?.name || t('persona.character_fallback') || 'the speaker' }) || 'What stood out most from this conversation?'}
                                                    </p>
                                                )}
                                            </div>
                                            {renderReflectionReferenceDrawer()}
                                            <textarea
                                                id="persona-reflection-input"
                                                aria-label={t('persona.reflection_input') || 'Write your reflection'}
                                                aria-describedby="persona-reflection-count"
                                                maxLength={4000}
                                                value={personaReflectionText} data-help-key="persona_reflection_input"
                                                onChange={(e) => setPersonaReflectionInput(e.target.value)}
                                                placeholder={t('persona.reflection_placeholder') || 'Write your reflection here…'}
                                                className="w-full h-48 p-4 border-2 border-slate-200 rounded-xl focus:ring-4 focus:ring-indigo-100 focus:border-indigo-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-indigo-600 text-sm leading-relaxed resize-none disabled:bg-slate-50 disabled:text-slate-600"
                                                disabled={reflectionBusy || isGeneratingReflectionPrompt}
                                            />
                                            <div className="mt-1 flex items-center justify-between gap-2 flex-wrap">
                                                {typeof window !== 'undefined' && typeof window.AlloDictationButton === 'function' && React.createElement(window.AlloDictationButton, {
                                                    t,
                                                    disabled: reflectionBusy || isGeneratingReflectionPrompt,
                                                    onTranscript: (spoken) => {
                                                        const cur = String(personaReflectionText || '');
                                                        const sep = cur && !/\s$/.test(cur) ? ' ' : '';
                                                        setPersonaReflectionInput((cur + sep + spoken).slice(0, 4000));
                                                    },
                                                })}
                                                <p id="persona-reflection-count" className="ms-auto text-end text-xs font-medium text-slate-600 tabular-nums">{t('persona.reflection_character_count', { count: personaReflectionText.length, limit: 4000 }) || `${personaReflectionText.length} / 4000`}</p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="mt-6 flex gap-3">
                                        <button type="button"
                                            aria-label={t('persona.back_to_chat') || 'Back to chat'}
                                            onClick={handleSetIsPersonaReflectionOpenToFalse} data-help-key="persona_back_btn"
                                            disabled={reflectionBusy}
                                            className="flex-1 min-h-11 py-3 text-slate-700 font-bold hover:bg-slate-100 rounded-xl transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            {t('persona.back_to_chat') || 'Back to chat'}
                                        </button>
                                        <button type="button"
                                            aria-busy={reflectionBusy ? 'true' : 'false'}
                                            onClick={_submitPersonaReflection} data-help-key="persona_submit_btn"
                                            disabled={!personaReflectionText.trim() || reflectionBusy || isGeneratingReflectionPrompt}
                                            className="flex-1 min-h-11 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-lg transition-all motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                        >
                                            {reflectionBusy ? <RefreshCw size={18} className="animate-spin motion-reduce:animate-none" aria-hidden="true"/> : <Sparkles size={18} className="text-amber-200 fill-current" aria-hidden="true"/>}
                                            {reflectionBusy ? (t('persona.status_grading') || 'Reviewing…') : (t('persona.submit_xp') || 'Submit reflection')}
                                        </button>
                                    </div>
                                </>
                            )}
                        </div>
                    )}
                </div>
                </>
                )}
                {isPersonaArchiveOpen && (
                    <div
                        data-persona-archive-dialog
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="persona-archive-title"
                        tabIndex={-1}
                        onKeyDown={(e) => {
                            if (e.isComposing || (e.nativeEvent && e.nativeEvent.isComposing) || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey) return;
                            if (e.key === 'Escape') {
                                e.preventDefault();
                                e.stopPropagation();
                                setIsPersonaArchiveOpen(false);
                            }
                        }}
                        className="fixed inset-0 z-[260] flex items-center justify-center bg-slate-900/60 p-3 backdrop-blur-sm sm:p-6"
                    >
                        <div className="flex max-h-full w-full max-w-2xl flex-col overflow-hidden rounded-2xl border-2 border-emerald-200 bg-white shadow-2xl">
                            <header className="flex items-start gap-3 border-b border-slate-200 bg-gradient-to-r from-emerald-50 to-teal-50 px-5 py-4">
                                <div className="rounded-full bg-emerald-100 p-2 text-emerald-700"><FolderOpen size={20} /></div>
                                <div className="min-w-0 flex-1">
                                    <h2 id="persona-archive-title" className="text-xl font-black text-slate-900">{t('persona.archive_title')}</h2>
                                    <p className="mt-1 text-xs font-medium text-slate-600">{t('persona.archive_subtitle')}</p>
                                </div>
                                <button type="button"
                                    autoFocus
                                    ref={personaArchiveCloseRef}
                                    aria-label={t('common.close')}
                                    onClick={() => setIsPersonaArchiveOpen(false)}
                                    className="min-w-11 min-h-11 inline-flex items-center justify-center shrink-0 rounded-full p-2 text-slate-600 hover:bg-slate-100 hover:text-slate-800"
                                >
                                    <X size={18}/>
                                </button>
                            </header>
                            <div className="flex-1 overflow-y-auto px-5 py-4">
                                {personaArchiveRows === null ? (
                                    <p className="text-sm text-slate-600" role="status" aria-live="polite">{t('persona.archive_loading')}</p>
                                ) : personaArchiveError ? (
                                    <div className="space-y-3">
                                      <p className="text-sm text-red-700" role="alert">{t('persona.archive_list_failed')}</p>
                                      <button type="button" onClick={() => { _loadPersonaArchive(); if (personaArchiveCloseRef.current) personaArchiveCloseRef.current.focus(); }} className="min-h-11 rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-2 text-sm font-bold text-emerald-900 hover:bg-emerald-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2">
                                        {navigationLabel('archive_retry', 'Retry loading saved sessions')}
                                      </button>
                                    </div>
                                ) : personaArchiveRows.sessions.length === 0 ? (
                                    <p className="text-sm text-slate-600">{t('persona.archive_empty')}</p>
                                ) : (
                                    <ul className="space-y-3">
                                        {personaArchiveRows.sessions.map(function (row, rowIndex) {
                                            var rowBusy = personaArchiveBusyKey === row.key;
                                            var rowArmed = personaArchiveConfirmKey === row.key;
                                            var rowAction = personaArchiveAction && personaArchiveAction.key === row.key ? personaArchiveAction : null;
                                            var deletePromptId = 'persona-archive-delete-' + rowIndex;
                                            var rowCraft = row.questionCraft && typeof row.questionCraft === 'object' ? {
                                              good: Number(row.questionCraft.good) || 0,
                                              neutral: Number(row.questionCraft.neutral) || 0,
                                              poor: Number(row.questionCraft.poor) || 0,
                                              coached: Number(row.questionCraft.coached) || 0,
                                              freeform: Number(row.questionCraft.freeform) || 0
                                            } : null;
                                            var rowCraftTotal = rowCraft ? (rowCraft.good + rowCraft.neutral + rowCraft.poor + rowCraft.coached + rowCraft.freeform) : 0;
                                            return (
                                                <li key={row.key} data-persona-archive-row className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                                                    <p className="break-words [overflow-wrap:anywhere] text-sm font-bold text-slate-900">{row.title}</p>
                                                    <p className="mt-0.5 text-xs text-slate-600">{t('persona.archive_meta', { messages: row.messageCount, clips: row.audioClips })}{row.language ? ', ' + row.language : ''}</p>
                                                    {rowCraftTotal > 0 && (
                                                        <p className="mt-0.5 text-xs text-indigo-700">{t('persona.archive_craft', { good: rowCraft.good, neutral: rowCraft.neutral, poor: rowCraft.poor, coached: rowCraft.coached, freeform: rowCraft.freeform })}</p>
                                                    )}
                                                    {rowArmed && (
                                                        <p id={deletePromptId} className="mt-2 text-sm text-red-800">{archiveActionLabel('delete_prompt', 'Delete this saved session and its narration from this device? This cannot be undone.')}</p>
                                                    )}
                                                    <div className="mt-2 flex flex-wrap gap-2">
                                                        <button type="button" disabled={Boolean(personaArchiveBusyKey)} aria-busy={rowBusy && rowAction.kind === 'html' ? 'true' : 'false'}
                                                            aria-label={t('persona.archive_download_page') + ': ' + row.title}
                                                            onClick={function () { _archiveDownload(row, 'html'); }}
                                                            className="min-h-[44px] rounded-lg border border-emerald-200 bg-emerald-100 px-3 py-1.5 text-xs font-bold text-emerald-800 hover:bg-emerald-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed">
                                                            {t('persona.archive_download_page')}
                                                        </button>
                                                        <button type="button" disabled={Boolean(personaArchiveBusyKey)} aria-busy={rowBusy && rowAction.kind === 'json' ? 'true' : 'false'}
                                                            aria-label={t('persona.archive_download_file') + ': ' + row.title}
                                                            onClick={function () { _archiveDownload(row, 'json'); }}
                                                            className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed">
                                                            {t('persona.archive_download_file')}
                                                        </button>
                                                        <button type="button" data-persona-archive-delete disabled={Boolean(personaArchiveBusyKey)} aria-busy={rowBusy && rowAction.kind === 'delete' ? 'true' : 'false'}
                                                            aria-label={(rowArmed ? t('persona.archive_delete_confirm') : t('persona.archive_delete')) + ': ' + row.title}
                                                            aria-describedby={rowArmed ? deletePromptId : undefined}
                                                            onClick={function () { _archiveDelete(row); }}
                                                            className={rowArmed
                                                                ? 'min-h-[44px] rounded-lg border border-red-300 bg-red-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed'
                                                                : 'min-h-[44px] rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-bold text-red-700 hover:bg-red-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed'}>
                                                            {rowArmed ? t('persona.archive_delete_confirm') : t('persona.archive_delete')}
                                                        </button>
                                                        {rowArmed && (
                                                            <button type="button" disabled={Boolean(personaArchiveBusyKey)}
                                                                onClick={function (event) {
                                                                    var rowElement = event.currentTarget.closest('[data-persona-archive-row]');
                                                                    var deleteControl = rowElement && rowElement.querySelector('[data-persona-archive-delete]');
                                                                    setPersonaArchiveConfirmKey(null);
                                                                    if (deleteControl) deleteControl.focus({ preventScroll: true });
                                                                }}
                                                                className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed">
                                                                {archiveActionLabel('cancel_delete', 'Cancel deletion')}
                                                            </button>
                                                        )}
                                                    </div>
                                                    {rowAction && rowAction.status === 'failed' && (
                                                        <p role="alert" className="mt-2 text-sm text-red-800">{rowAction.kind === 'delete'
                                                            ? archiveActionLabel('delete_failed', 'This session could not be deleted. Try again.')
                                                            : archiveActionLabel('download_failed', 'This session could not be downloaded. Try downloading again.')}</p>
                                                    )}
                                                    {rowAction && rowAction.status !== 'failed' && (
                                                        <p role="status" aria-live="polite" className="mt-2 text-sm text-slate-700">{rowAction.status === 'complete'
                                                            ? archiveActionLabel('download_started', 'Download started.')
                                                            : rowAction.kind === 'delete'
                                                                ? archiveActionLabel('deleting', 'Deleting session…')
                                                                : archiveActionLabel('downloading', 'Preparing download…')}</p>
                                                    )}
                                                </li>
                                            );
                                        })}
                                    </ul>
                                )}
                                {personaArchiveRows && Array.isArray(personaArchiveRows.unreadable) && personaArchiveRows.unreadable.length > 0 && (
                                    <p className="mt-3 text-xs text-amber-700">{t('persona.archive_unreadable', { count: personaArchiveRows.unreadable.length })}</p>
                                )}
                            </div>
                        </div>
                    </div>
                )}
                {isPersonaSummaryOpen && (
                    <div
                        ref={personaSummaryDialogRef}
                        data-persona-summary-dialog
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="persona-summary-title"
                        tabIndex={-1}
                        onKeyDown={(e) => {
                            if (e.isComposing || (e.nativeEvent && e.nativeEvent.isComposing) || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey) return;
                            if (e.key === 'Escape') {
                                e.preventDefault();
                                e.stopPropagation();
                                setIsPersonaSummaryOpen(false);
                            }
                        }}
                        className="fixed inset-0 z-[260] flex items-center justify-center bg-slate-900/60 p-3 backdrop-blur-sm sm:p-6"
                    >
                        <div className="flex max-h-full w-full max-w-4xl flex-col overflow-hidden rounded-2xl border-2 border-violet-200 bg-white shadow-2xl">
                            <header className="flex items-start gap-3 border-b border-slate-200 bg-gradient-to-r from-violet-50 to-indigo-50 px-5 py-4">
                                <div className="rounded-full bg-violet-100 p-2 text-violet-700"><Sparkles size={20} /></div>
                                <div className="min-w-0 flex-1">
                                    <h2 id="persona-summary-title" className="break-words [overflow-wrap:anywhere] text-xl font-black text-slate-900">
                                        {summaryTitle}
                                    </h2>
                                    {summaryParticipants && (
                                        <p className="mt-1 break-words [overflow-wrap:anywhere] text-xs font-medium text-slate-600">{summaryParticipants}</p>
                                    )}
                                </div>
                                <button type="button"
                                    data-persona-summary-initial-focus
                                    autoFocus
                                    onClick={() => setIsPersonaSummaryOpen(false)}
                                    className="min-w-11 min-h-11 inline-flex items-center justify-center shrink-0 rounded-full p-2 text-slate-600 hover:bg-white hover:text-slate-900 disabled:opacity-50"
                                    aria-label={t('common.close')}
                                >
                                    <X size={20} />
                                </button>
                            </header>
                            <div className="flex-1 overflow-y-auto p-5 sm:p-6">
                                {summaryBusy && !personaSummary ? (
                                    <div role="status" aria-live="polite" className="flex min-h-[16rem] flex-col items-center justify-center gap-3 text-center text-violet-700">
                                        <RefreshCw size={32} className="animate-spin motion-reduce:animate-none" />
                                        <p className="font-bold">{t('persona.summary.generating')}</p>
                                    </div>
                                ) : personaState.personaSummaryError && !personaSummary ? (
                                    <div role="alert" className="mx-auto flex min-h-[16rem] max-w-xl flex-col items-center justify-center gap-4 rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-red-800">
                                        <p className="font-bold">{t('persona.summary.error')}</p>
                                        <button type="button" onClick={_retryPersonaSummary} disabled={summaryBusy || !canGeneratePersonaSummary} aria-busy={summaryBusy ? 'true' : 'false'} className="inline-flex items-center gap-2 rounded-lg bg-red-700 px-4 py-2 font-bold text-white hover:bg-red-800 disabled:opacity-50">
                                            <RefreshCw size={16} /> {t('persona.summary.retry')}
                                        </button>
                                    </div>
                                ) : personaSummary ? (
                                    <div className="space-y-5 break-words [overflow-wrap:anywhere]">
                                        {summaryBusy && (
                                            <div role="status" aria-live="polite" aria-busy="true" className="flex items-center gap-2 rounded-xl border border-violet-200 bg-violet-50 p-3 text-sm font-bold text-violet-800">
                                                <RefreshCw size={16} className="animate-spin motion-reduce:animate-none" /> {t('persona.summary.generating')}
                                            </div>
                                        )}
                                        {personaState.personaSummaryError && (
                                            <div role="alert" className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
                                                <span>{t('persona.summary.refresh_failed')}</span>
                                                <button type="button" onClick={_retryPersonaSummary} disabled={summaryBusy || !canGeneratePersonaSummary} className="min-h-11 rounded-lg border border-amber-300 bg-white px-3 py-2 text-xs font-bold hover:bg-amber-100 transition-colors motion-reduce:transition-none disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600">{t('persona.summary.retry')}</button>
                                            </div>
                                        )}
                                        {!hasRenderableSummaryContent && !summaryBusy && (
                                            <div role="alert" className="rounded-xl border border-amber-200 bg-amber-50 p-5 text-center text-sm text-amber-900">
                                                <p className="font-bold">{t('persona.summary.no_usable_content')}</p>
                                                <button type="button" onClick={_retryPersonaSummary} disabled={!canGeneratePersonaSummary} className="mt-3 min-h-11 rounded-lg border border-amber-300 bg-white px-4 py-2 font-bold hover:bg-amber-100 transition-colors motion-reduce:transition-none disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600">{t('persona.summary.retry')}</button>
                                            </div>
                                        )}
                                        {summaryOverview && (
                                            <section aria-labelledby="persona-summary-overview" className="rounded-xl border border-violet-100 bg-violet-50 p-4">
                                                <h3 id="persona-summary-overview" className="mb-2 text-xs font-black uppercase tracking-wider text-violet-700">{t('persona.summary.overview')}</h3>
                                                <p className="leading-relaxed text-slate-700">{summaryOverview}</p>
                                            </section>
                                        )}
                                        {summaryInsights.length > 0 && (
                                            <section aria-labelledby="persona-summary-insights">
                                                <h3 id="persona-summary-insights" className="mb-3 text-sm font-black uppercase tracking-wider text-slate-700">{t('persona.summary.key_insights')}</h3>
                                                <ol className="grid gap-3 md:grid-cols-2">
                                                    {summaryInsights.map((item, idx) => (
                                                            <li key={idx} className="rounded-xl border border-indigo-100 bg-white p-4 shadow-sm">
                                                                <p className="font-bold leading-relaxed text-slate-800">{item.text}</p>
                                                                {item.evidence && (
                                                                    <p className="mt-2 border-s-2 border-indigo-200 ps-3 text-xs leading-relaxed text-slate-600"><span className="font-bold">{t('persona.summary.evidence')}:</span> {item.evidence}</p>
                                                                )}
                                                                {item.confidence && (
                                                                    <p className="mt-2 text-xs font-bold uppercase tracking-wide text-indigo-600">{t('persona.summary.confidence', { value: item.confidence })}</p>
                                                                )}
                                                            </li>
                                                    ))}
                                                </ol>
                                            </section>
                                        )}
                                        <div className="grid gap-4 md:grid-cols-2">
                                            {summarySections.map((section) => (
                                                <section key={section.key} className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                                                    <h3 className="mb-2 text-xs font-black uppercase tracking-wider text-slate-700">{section.title}</h3>
                                                    <ul className="list-disc space-y-1.5 ps-5 text-sm leading-relaxed text-slate-700">
                                                        {section.items.map((item, idx) => <li key={idx}>{item}</li>)}
                                                    </ul>
                                                </section>
                                            ))}
                                        </div>
                                        {summaryVerificationNote && (
                                            <aside aria-label={t('persona.summary.verification_note')} className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                                                <h3 className="mb-1 text-xs font-black uppercase tracking-wider">{t('persona.summary.verification_note')}</h3>
                                                <p>{summaryVerificationNote}</p>
                                            </aside>
                                        )}
                                        {summaryGeneratedAtLabel && (
                                            <p className="text-end text-xs text-slate-600">{t('persona.summary.generated_at', { date: summaryGeneratedAtLabel })}</p>
                                        )}
                                    </div>
                                ) : (
                                    <div className="flex min-h-[16rem] flex-col items-center justify-center gap-4 text-center text-slate-600">
                                        <Sparkles size={36} aria-hidden="true" className="text-violet-400" />
                                        <p>{t('persona.summary.empty')}</p>
                                        <button type="button" onClick={_retryPersonaSummary} disabled={!canGeneratePersonaSummary || summaryBusy} className="rounded-lg bg-violet-700 px-4 py-2 font-bold text-white hover:bg-violet-800 disabled:cursor-not-allowed disabled:opacity-50">{t('persona.summary.generate_btn')}</button>
                                    </div>
                                )}
                            </div>
                            <footer className="flex flex-col gap-2 border-t border-slate-200 bg-slate-50 px-5 py-3 sm:flex-row sm:flex-wrap sm:justify-end">
                                <button type="button" onClick={() => setIsPersonaSummaryOpen(false)} className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-100 sm:w-auto">
                                    {t('persona.summary.back_to_chat')}
                                </button>
                                <button type="button" onClick={_savePersonaTranscript} disabled={(personaState.chatHistory || []).length === 0 || personaState.isLoading || transcriptSavePending} aria-busy={transcriptSavePending ? 'true' : 'false'} className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-emerald-300 bg-emerald-50 px-4 py-2 text-sm font-bold text-emerald-800 hover:bg-emerald-100 disabled:opacity-50 sm:w-auto">
                                    {transcriptSavePending ? <><RefreshCw size={15} className="animate-spin motion-reduce:animate-none" /> {t('common.save')}…</> : <><Save size={15} /> {t('persona.chat_save')}</>}
                                </button>
                                {personaSummary && hasRenderableSummaryContent && (
                                    <>
                                        <button type="button" data-persona-summary-copy onClick={_handleCopyPersonaSummary} className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-100 sm:w-auto">
                                            {summaryCopied ? '✓ ' + (t('common.copied') !== 'common.copied' ? t('common.copied') : 'Copied') : (t('persona.summary.copy') !== 'persona.summary.copy' ? t('persona.summary.copy') : 'Copy Summary')}
                                        </button>
                                        <button type="button" data-persona-summary-download-html onClick={_handleDownloadPersonaSummaryHtml} className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-indigo-300 bg-indigo-50 px-4 py-2 text-sm font-bold text-indigo-900 hover:bg-indigo-100 sm:w-auto">
                                            <Save size={15} /> {t('persona.summary.download_html') !== 'persona.summary.download_html' ? t('persona.summary.download_html') : 'Download Summary HTML'}
                                        </button>
                                    </>
                                )}
                                {personaSummary && (
                                    <button type="button" onClick={_retryPersonaSummary} disabled={summaryBusy || !canGeneratePersonaSummary} aria-busy={summaryBusy ? 'true' : 'false'} className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-violet-700 px-4 py-2 text-sm font-bold text-white hover:bg-violet-800 disabled:opacity-50 sm:w-auto">
                                        <RefreshCw size={15} className={summaryBusy ? 'animate-spin motion-reduce:animate-none' : ''} /> {summaryBusy ? t('persona.summary.generating') : t('persona.summary.regenerate')}
                                    </button>
                                )}
                            </footer>
                        </div>
                    </div>
                )}
            </div>
        </div>
        </div>
        </ErrorBoundary>
  );
}

function personaBuildTranscriptText(chatHistory, opts) {
  var list = Array.isArray(chatHistory) ? chatHistory : [];
  var cfg = opts && typeof opts === 'object' ? opts : {};
  var userLabel = String(cfg.userLabel || 'You').trim() || 'You';
  var defaultCharLabel = String(cfg.defaultCharacterLabel || 'Character').trim() || 'Character';
  var lines = [];
  list.forEach(function (msg) {
    if (!msg || typeof msg !== 'object') return;
    var rawText = typeof msg.text === 'string' ? msg.text.trim() : '';
    if (!rawText) return;
    var cleanText = rawText.replace(/\*\*([^*]+)\*\*/g, '$1').replace(/(?<!\*)\*([^*\n]+)\*(?!\*)/g, '$1').trim();
    if (!cleanText) return;
    var speaker = msg.role === 'user'
      ? userLabel
      : (typeof msg.speakerName === 'string' && msg.speakerName.trim() ? msg.speakerName.trim() : defaultCharLabel);
    lines.push(speaker + ': ' + cleanText);
  });
  return lines.join('\n\n');
}

function _pcSummaryEsc(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function _pcResolveLangDir(rawLang) {
  var fallback = (typeof document !== 'undefined' && document.documentElement && document.documentElement.lang) ? document.documentElement.lang : 'en';
  var raw = String(rawLang || fallback || 'en').trim();
  var lower = raw.toLowerCase();
  var langMap = {
    english: 'en', spanish: 'es', french: 'fr', german: 'de', italian: 'it', portuguese: 'pt',
    arabic: 'ar', hebrew: 'he', persian: 'fa', farsi: 'fa', urdu: 'ur', pashto: 'ps',
    chinese: 'zh', 'chinese (simplified)': 'zh-Hans', 'chinese (traditional)': 'zh-Hant',
    vietnamese: 'vi', korean: 'ko', japanese: 'ja', russian: 'ru', ukrainian: 'uk',
    somali: 'so', 'haitian creole': 'ht', swahili: 'sw', tagalog: 'tl', hindi: 'hi'
  };
  var code = langMap[lower] || (/^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/i.test(raw) ? raw : 'en');
  var dir = /^(?:ar|he|iw|fa|ur|ps|yi|ku|sd|dv)(?:$|[-_])/i.test(code) ? 'rtl' : 'ltr';
  return { lang: code, dir: dir };
}

function personaBuildSummaryText(opts) {
  var o = opts || {};
  var lines = [];
  if (o.title) lines.push(String(o.title).trim());
  if (o.participants) lines.push('Participants: ' + String(o.participants).trim());
  if (o.overview) lines.push('', 'Overview', String(o.overview).trim());
  if (Array.isArray(o.insights) && o.insights.length) {
    lines.push('', 'Key Insights');
    o.insights.forEach(function (item, idx) {
      if (!item || !item.text) return;
      lines.push((idx + 1) + '. ' + String(item.text).trim());
      if (item.evidence) lines.push('   Evidence: ' + String(item.evidence).trim());
      if (item.confidence) lines.push('   Confidence: ' + String(item.confidence).trim());
    });
  }
  if (Array.isArray(o.sections) && o.sections.length) {
    o.sections.forEach(function (sec) {
      if (!sec || !Array.isArray(sec.items) || !sec.items.length) return;
      lines.push('', String(sec.title || sec.key || 'Section').trim());
      sec.items.forEach(function (it) { lines.push('- ' + String(it).trim()); });
    });
  }
  if (o.verificationNote) lines.push('', 'Verification Note', String(o.verificationNote).trim());
  if (o.generatedAtLabel) lines.push('', 'Generated: ' + String(o.generatedAtLabel).trim());
  return lines.join('\n').trim();
}

function personaBuildSummaryHtml(opts) {
  var o = opts || {};
  var langInfo = _pcResolveLangDir(o.lang || o.language);
  var title = String(o.title || 'Interview Summary').trim() || 'Interview Summary';
  var participantsHtml = o.participants ? '<p class="meta">' + _pcSummaryEsc(o.participants) + '</p>' : '';
  var overviewHtml = o.overview
    ? '<section class="card overview"><h2>Overview</h2><p>' + _pcSummaryEsc(o.overview) + '</p></section>'
    : '';
  var insightsHtml = (Array.isArray(o.insights) && o.insights.length)
    ? '<section class="card"><h2>Key Insights</h2><ol class="insights">' + o.insights.map(function (item) {
        if (!item || !item.text) return '';
        return '<li><p class="insight-text">' + _pcSummaryEsc(item.text) + '</p>'
          + (item.evidence ? '<blockquote class="evidence"><strong>Evidence:</strong> ' + _pcSummaryEsc(item.evidence) + '</blockquote>' : '')
          + (item.confidence ? '<p class="confidence">Confidence: ' + _pcSummaryEsc(item.confidence) + '</p>' : '')
          + '</li>';
      }).join('') + '</ol></section>'
    : '';
  var sectionsHtml = (Array.isArray(o.sections) && o.sections.length)
    ? '<div class="grid">' + o.sections.map(function (sec) {
        if (!sec || !Array.isArray(sec.items) || !sec.items.length) return '';
        return '<section class="card"><h2>' + _pcSummaryEsc(sec.title || sec.key || 'Section') + '</h2><ul>'
          + sec.items.map(function (it) { return '<li>' + _pcSummaryEsc(it) + '</li>'; }).join('')
          + '</ul></section>';
      }).join('') + '</div>'
    : '';
  var verificationHtml = o.verificationNote
    ? '<aside class="card note-box"><h2>Verification Note</h2><p>' + _pcSummaryEsc(o.verificationNote) + '</p></aside>'
    : '';
  var footerHtml = o.generatedAtLabel
    ? '<footer>Generated ' + _pcSummaryEsc(o.generatedAtLabel) + ' · AlloFlow Persona Interview Summary</footer>'
    : '<footer>AlloFlow Persona Interview Summary</footer>';

  return '<!DOCTYPE html>\n'
    + '<html lang="' + _pcSummaryEsc(langInfo.lang) + '" dir="' + langInfo.dir + '">\n<head>\n'
    + '<meta charset="UTF-8">\n<meta name="viewport" content="width=device-width,initial-scale=1">\n'
    + '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; base-uri \'none\'; form-action \'none\'; object-src \'none\';">\n'
    + '<meta name="referrer" content="no-referrer">\n'
    + '<title>' + _pcSummaryEsc(title) + '</title>\n<style>\n'
    + '@page{margin:14mm;}\n'
    + 'body{font-family:system-ui,-apple-system,sans-serif;line-height:1.6;color:#1e293b;background:#f8fafc;max-width:820px;margin:0 auto;padding:28px 20px;}\n'
    + 'header{border-bottom:2px solid #cbd5e1;padding-bottom:14px;margin-bottom:20px;}\n'
    + 'h1{margin:0 0 6px;font-size:1.65em;color:#0f172a;}\n'
    + 'h2{margin:0 0 8px;font-size:0.88em;text-transform:uppercase;letter-spacing:.05em;color:#4338ca;}\n'
    + '.meta{margin:0;color:#475569;font-size:0.92em;}\n'
    + '.card{background:#fff;border:1px solid #cbd5e1;border-radius:12px;padding:16px 18px;margin-bottom:14px;break-inside:avoid;page-break-inside:avoid;}\n'
    + '.overview{background:#f5f3ff;border-color:#ddd6fe;}\n'
    + '.note-box{background:#fffbeb;border-color:#fde68a;}\n'
    + '.note-box h2{color:#92400e;}\n'
    + '.insights{margin:0;padding-inline-start:20px;display:grid;gap:12px;}\n'
    + '.insight-text{margin:0;font-weight:700;color:#0f172a;}\n'
    + '.evidence{margin:6px 0 0;padding-inline-start:12px;border-inline-start:3px solid #a5b4fc;font-size:0.9em;color:#475569;}\n'
    + '.confidence{margin:6px 0 0;font-size:0.78em;font-weight:700;text-transform:uppercase;letter-spacing:.04em;color:#4338ca;}\n'
    + '.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:14px;}\n'
    + 'ul{margin:0;padding-inline-start:20px;}\n'
    + 'li{margin:4px 0;}\n'
    + 'footer{margin-top:20px;font-size:0.8em;color:#64748b;text-align:center;}\n'
    + '@media print{body{background:#fff;padding:0;}.card{border-color:#94a3b8;}}\n'
    + '</style>\n</head>\n<body>\n'
    + '<header><h1>' + _pcSummaryEsc(title) + '</h1>' + participantsHtml + '</header>\n'
    + '<main>' + overviewHtml + insightsHtml + sectionsHtml + verificationHtml + '</main>\n'
    + footerHtml + '\n</body>\n</html>';
}

PersonaChatView.buildSummaryText = personaBuildSummaryText;
PersonaChatView.buildSummaryHtml = personaBuildSummaryHtml;
