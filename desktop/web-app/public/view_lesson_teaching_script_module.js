/** Teacher-only teaching script attached to an existing lesson plan. */
(function () {
  'use strict';
  if (typeof window === 'undefined') return;
  if (window.AlloModules && window.AlloModules.LessonTeachingScriptView) return;
  var React = window.React;
  if (!React) throw new Error('[LessonTeachingScriptView] React is required');
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
function _ltsIsGlobalMuted() {
  if (typeof window === 'undefined') return false;
  try {
    if (window.__alloGlobalMuted === true || window._alloGlobalMute === true) return true;
    if (typeof window.__alloIsGlobalMuted === 'function' && window.__alloIsGlobalMuted() === true) return true;
  } catch (_) {}
  return false;
}
function _ensureTeachingScriptA11yCss() {
  if (typeof document === 'undefined' || !document.head || typeof document.getElementById !== 'function' || typeof document.createElement !== 'function') return;
  if (document.getElementById('allo-teaching-script-a11y-css')) return;
  const st = document.createElement('style');
  st.id = 'allo-teaching-script-a11y-css';
  st.textContent = ['[data-teaching-script-plan] button,[data-teaching-script-plan] a,[data-teaching-script-plan] input,[data-teaching-script-plan] select,[data-teaching-script-plan] textarea,[data-teaching-script-plan] summary,[data-spoken-directions] button,[data-spoken-directions] a,[data-spoken-directions] input,[data-spoken-directions] select,[data-spoken-directions] textarea,[data-spoken-directions] summary{touch-action:manipulation;}', '[data-teaching-script-plan] button:focus-visible,[data-teaching-script-plan] a:focus-visible,[data-teaching-script-plan] input:focus-visible,[data-teaching-script-plan] select:focus-visible,[data-teaching-script-plan] textarea:focus-visible,[data-teaching-script-plan] summary:focus-visible,[data-spoken-directions] button:focus-visible,[data-spoken-directions] a:focus-visible,[data-spoken-directions] input:focus-visible,[data-spoken-directions] select:focus-visible,[data-spoken-directions] textarea:focus-visible,[data-spoken-directions] summary:focus-visible{outline:2px solid #4f46e5;outline-offset:2px;}', '@media (forced-colors: active){[data-teaching-script-plan] :focus-visible,[data-spoken-directions] :focus-visible{outline:2px solid Highlight;outline-offset:2px;}}', '@media (prefers-reduced-motion: reduce){[data-teaching-script-plan],[data-teaching-script-plan] *,[data-teaching-script-plan] *::before,[data-teaching-script-plan] *::after,[data-spoken-directions],[data-spoken-directions] *,[data-spoken-directions] *::before,[data-spoken-directions] *::after{animation-duration:0.01ms !important;animation-iteration-count:1 !important;transition-duration:0.01ms !important;scroll-behavior:auto !important;}}', '@media screen {', '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) :is([data-teaching-script-plan],[data-spoken-directions]) :where(div,section,article,aside,header,footer,details,li)[class*="bg-"]:not([class*="bg-indigo-600"]):not([class*="bg-indigo-700"]):not([class*="bg-emerald-700"]):not([class*="bg-teal-700"]):not([class*="bg-amber-700"]):not([class*="bg-rose-700"]):not([class*="from-indigo-"]) { background-color: var(--allo-rt-surface-raised, #fffaf5) !important; background-image: none !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }', '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) :is([data-teaching-script-plan],[data-spoken-directions]) :where([class*="bg-slate-50"],[class*="bg-slate-100"],[class*="bg-indigo-50"],[class*="bg-indigo-100"],[class*="bg-emerald-50"],[class*="bg-amber-50"],[class*="bg-rose-50"],[class*="bg-teal-50"]):not(button):not(input):not(textarea):not(select) { background-color: var(--allo-rt-surface-muted, #f6dcc9) !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }', '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) :is([data-teaching-script-plan],[data-spoken-directions]) :where(h1,h2,h3,h4,p,span,strong,em,li,label,summary,div) { color: var(--allo-rt-fg, #432714) !important; }', '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) :is([data-teaching-script-plan],[data-spoken-directions]) button:not([class*="bg-indigo-600"]):not([class*="bg-indigo-700"]):not([class*="bg-emerald-700"]):not([class*="bg-teal-700"]):not([class*="bg-amber-700"]):not([class*="bg-rose-700"]):not([class*="from-indigo-"]) { background-color: var(--allo-rt-control, #fffaf5) !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }', '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) :is([data-teaching-script-plan],[data-spoken-directions]) :is([class*="bg-indigo-600"],[class*="bg-indigo-700"],[class*="bg-emerald-700"],[class*="bg-teal-700"],[class*="bg-amber-700"],[class*="bg-rose-700"],[class*="from-indigo-"]), :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) :is([data-teaching-script-plan],[data-spoken-directions]) :is([class*="bg-indigo-600"],[class*="bg-indigo-700"],[class*="bg-emerald-700"],[class*="bg-teal-700"],[class*="bg-amber-700"],[class*="bg-rose-700"],[class*="from-indigo-"]) * { color: #ffffff !important; }', '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) :is([data-teaching-script-plan],[data-spoken-directions]) :is(input:not([type="checkbox"]):not([type="radio"]):not([type="range"]),textarea,select) { background-color: var(--allo-rt-control, #fffaf5) !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }', '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) :is([data-teaching-script-plan],[data-spoken-directions]) button:disabled { border-style: dashed !important; opacity: 0.72 !important; }', '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) :is([data-teaching-script-plan],[data-spoken-directions]) { background-color: #0f172a !important; border-color: #475569 !important; color: #f1f5f9 !important; color-scheme: dark; }', '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) :is([data-teaching-script-plan],[data-spoken-directions]) :where(div,section,article,aside,header,footer,details,li)[class*="bg-"]:not([class*="bg-indigo-600"]):not([class*="bg-indigo-700"]):not([class*="bg-emerald-700"]):not([class*="bg-teal-700"]):not([class*="bg-amber-700"]):not([class*="bg-rose-700"]):not([class*="from-indigo-"]) { background-color: #1e293b !important; background-image: none !important; border-color: #475569 !important; color: #f1f5f9 !important; }', '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) :is([data-teaching-script-plan],[data-spoken-directions]) :where([class*="bg-slate-50"],[class*="bg-slate-100"],[class*="bg-indigo-50"],[class*="bg-indigo-100"],[class*="bg-emerald-50"],[class*="bg-amber-50"],[class*="bg-rose-50"],[class*="bg-teal-50"]):not(button):not(input):not(textarea):not(select) { background-color: #0f172a !important; border-color: #475569 !important; color: #f1f5f9 !important; }', '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) :is([data-teaching-script-plan],[data-spoken-directions]) :where(h1,h2,h3,h4,p,span,strong,em,li,label,summary,div) { color: #f1f5f9 !important; }', '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) :is([data-teaching-script-plan],[data-spoken-directions]) :is([class*="bg-indigo-600"],[class*="bg-indigo-700"],[class*="from-indigo-"]) { background-color: #4338ca !important; background-image: none !important; border-color: #818cf8 !important; color: #ffffff !important; }', '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) :is([data-teaching-script-plan],[data-spoken-directions]) :is([class*="bg-indigo-600"],[class*="bg-indigo-700"],[class*="bg-emerald-700"],[class*="bg-teal-700"],[class*="bg-amber-700"],[class*="bg-rose-700"],[class*="from-indigo-"]) * { color: #ffffff !important; }', '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) :is([data-teaching-script-plan],[data-spoken-directions]) button:not(:disabled):not([aria-pressed="true"]):not([class*="bg-indigo-600"]):not([class*="bg-indigo-700"]):not([class*="bg-emerald-700"]):not([class*="bg-teal-700"]):not([class*="bg-amber-700"]):not([class*="bg-rose-700"]):not([class*="from-indigo-"]) { background-color: #0f172a !important; border-color: #64748b !important; color: #f8fafc !important; }', '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) :is([data-teaching-script-plan],[data-spoken-directions]) button:not(:disabled):not([aria-pressed="true"]):not([class*="bg-indigo-600"]):not([class*="bg-indigo-700"]):not([class*="bg-emerald-700"]):not([class*="bg-teal-700"]):not([class*="bg-amber-700"]):not([class*="bg-rose-700"]):not([class*="from-indigo-"]) * { color: #f8fafc !important; }', '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) :is([data-teaching-script-plan],[data-spoken-directions]) :is(input:not([type="checkbox"]):not([type="radio"]):not([type="range"]),textarea,select) { background-color: #0f172a !important; border-color: #64748b !important; color: #f8fafc !important; }', '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) :is([data-teaching-script-plan],[data-spoken-directions]) :is(input,textarea)::placeholder { color: #94a3b8 !important; opacity: 1 !important; }', '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) :is([data-teaching-script-plan],[data-spoken-directions]) button[aria-pressed="true"]:not(:disabled) { background-color: #4338ca !important; border-color: #a5b4fc !important; color: #ffffff !important; }', '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) :is([data-teaching-script-plan],[data-spoken-directions]) button[aria-pressed="true"]:not(:disabled) * { color: #ffffff !important; }', '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) :is([data-teaching-script-plan],[data-spoken-directions]) button:disabled { background-color: #0f172a !important; border: 1px dashed #475569 !important; color: #94a3b8 !important; opacity: 1 !important; }', '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) :is([data-teaching-script-plan],[data-spoken-directions]) button:disabled * { color: #94a3b8 !important; stroke: #94a3b8 !important; }', '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) :is([data-teaching-script-plan],[data-spoken-directions]) :focus-visible { outline: 3px solid #fbbf24 !important; outline-offset: 2px !important; }', '  :is(.theme-contrast,[data-reading-theme="highContrast"]) :is([data-teaching-script-plan],[data-spoken-directions]) { background-color: #000000 !important; border: 2px solid #ffff00 !important; color: #ffffff !important; color-scheme: dark; }', '  :is(.theme-contrast,[data-reading-theme="highContrast"]) :is([data-teaching-script-plan],[data-spoken-directions]) :where(div,section,article,aside,header,footer,details,li)[class*="bg-"]:not([class*="bg-indigo-600"]):not([class*="bg-indigo-700"]):not([class*="bg-emerald-700"]):not([class*="bg-teal-700"]):not([class*="bg-amber-700"]):not([class*="bg-rose-700"]):not([class*="from-indigo-"]) { background-color: #000000 !important; background-image: none !important; border: 2px solid #ffffff !important; color: #ffffff !important; }', '  :is(.theme-contrast,[data-reading-theme="highContrast"]) :is([data-teaching-script-plan],[data-spoken-directions]) :where(h1,h2,h3,h4,p,span,strong,em,li,label,summary,div) { color: #ffffff !important; }', '  :is(.theme-contrast,[data-reading-theme="highContrast"]) :is([data-teaching-script-plan],[data-spoken-directions]) :where(h1,h2,h3,h4,summary) { color: #ffff00 !important; }', '  :is(.theme-contrast,[data-reading-theme="highContrast"]) :is([data-teaching-script-plan],[data-spoken-directions]) :is([class*="bg-indigo-600"],[class*="bg-indigo-700"],[class*="bg-emerald-700"],[class*="bg-teal-700"],[class*="bg-amber-700"],[class*="bg-rose-700"],[class*="from-indigo-"]) { background-color: #ffff00 !important; background-image: none !important; border: 2px solid #ffff00 !important; color: #000000 !important; }', '  :is(.theme-contrast,[data-reading-theme="highContrast"]) :is([data-teaching-script-plan],[data-spoken-directions]) :is([class*="bg-indigo-600"],[class*="bg-indigo-700"],[class*="bg-emerald-700"],[class*="bg-teal-700"],[class*="bg-amber-700"],[class*="bg-rose-700"],[class*="from-indigo-"]) * { color: #000000 !important; }', '  :is(.theme-contrast,[data-reading-theme="highContrast"]) :is([data-teaching-script-plan],[data-spoken-directions]) button:not(:disabled):not([aria-pressed="true"]):not([class*="bg-indigo-600"]):not([class*="bg-indigo-700"]):not([class*="bg-emerald-700"]):not([class*="bg-teal-700"]):not([class*="bg-amber-700"]):not([class*="bg-rose-700"]):not([class*="from-indigo-"]) { background-color: #000000 !important; border: 2px solid #ffff00 !important; color: #ffff00 !important; }', '  :is(.theme-contrast,[data-reading-theme="highContrast"]) :is([data-teaching-script-plan],[data-spoken-directions]) button:not(:disabled):not([aria-pressed="true"]):not([class*="bg-indigo-600"]):not([class*="bg-indigo-700"]):not([class*="bg-emerald-700"]):not([class*="bg-teal-700"]):not([class*="bg-amber-700"]):not([class*="bg-rose-700"]):not([class*="from-indigo-"]) * { color: #ffff00 !important; }', '  :is(.theme-contrast,[data-reading-theme="highContrast"]) :is([data-teaching-script-plan],[data-spoken-directions]) :is(input:not([type="checkbox"]):not([type="radio"]):not([type="range"]),textarea,select) { background-color: #000000 !important; border: 2px solid #ffffff !important; color: #ffffff !important; }', '  :is(.theme-contrast,[data-reading-theme="highContrast"]) :is([data-teaching-script-plan],[data-spoken-directions]) :is(input,textarea)::placeholder { color: #cbd5e1 !important; opacity: 1 !important; }', '  :is(.theme-contrast,[data-reading-theme="highContrast"]) :is([data-teaching-script-plan],[data-spoken-directions]) button[aria-pressed="true"]:not(:disabled) { background-color: #ffff00 !important; border: 2px solid #ffff00 !important; color: #000000 !important; }', '  :is(.theme-contrast,[data-reading-theme="highContrast"]) :is([data-teaching-script-plan],[data-spoken-directions]) button[aria-pressed="true"]:not(:disabled) * { color: #000000 !important; stroke: #000000 !important; }', '  :is(.theme-contrast,[data-reading-theme="highContrast"]) :is([data-teaching-script-plan],[data-spoken-directions]) button:disabled { background-color: #000000 !important; border: 2px dashed #94a3b8 !important; color: #cbd5e1 !important; opacity: 1 !important; }', '  :is(.theme-contrast,[data-reading-theme="highContrast"]) :is([data-teaching-script-plan],[data-spoken-directions]) button:disabled * { color: #cbd5e1 !important; stroke: #cbd5e1 !important; }', '  :is(.theme-contrast,[data-reading-theme="highContrast"]) :is([data-teaching-script-plan],[data-spoken-directions]) :focus-visible { outline: 3px solid #ffff00 !important; outline-offset: 2px !important; }', '}'].join('\n');
  document.head.appendChild(st);
}
_ensureTeachingScriptA11yCss();
function _ltsIsQrStudentMode() {
  if (typeof window === 'undefined') return false;
  try {
    const qm = window.__alloQrStudentMode;
    return qm === true || !!(qm && typeof qm === 'object' && (qm.active === true || qm.aiDisabled === true || qm.aiPolicy === 'off' || qm.allowAi === false || qm.aiEnabled === false));
  } catch (_) {
    return true;
  }
}
function _ltsHardAiBlocked() {
  if (typeof window === 'undefined') return true;
  try {
    if (window.__alloStudentAiDisabled === true || window.__alloAiSecretsLocked === true || window._alloQrBlocked === true || window.__alloOfflineOnly === true || window.hideStudentAiFeatures === true) return true;
    if (_ltsIsQrStudentMode()) return true;
    const mp = window.ALLOFLOW_MANAGED_AI_POLICY;
    if (mp && typeof mp === 'object') {
      if (mp.enabled === false || mp.disabled === true || mp.allowAi === false || mp.aiEnabled === false || mp.mode === 'disabled' || mp.mode === 'off') return true;
      if (Array.isArray(mp.allowedBackends) && mp.allowedBackends.length === 0) return true;
      if (Array.isArray(mp.connections) && mp.connections.length === 0) return true;
    }
    const sp = window.StudentPolicy || window.AlloModules && window.AlloModules.StudentPolicy;
    if (sp && typeof sp === 'object') {
      if (sp.disabled === true || sp.aiDisabled === true || sp.allowAi === false || sp.aiEnabled === false) return true;
      if (typeof sp.isAiBlocked === 'function' && sp.isAiBlocked()) return true;
      if (typeof sp.isAiHidden === 'function' && sp.isAiHidden()) return true;
      if (typeof sp.isAiAllowed === 'function' && !sp.isAiAllowed('text')) return true;
    }
    if (typeof window.__alloAiUsable === 'function' && !window.__alloAiUsable('text')) return true;
  } catch (_) {
    return true;
  }
  return false;
}
function _ltsSafeJsonParse(raw) {
  return JSON.parse(raw, (key, value) => {
    if (key === '__proto__' || key === 'constructor' || key === 'prototype') return undefined;
    return value;
  });
}
function _ltsInterpolate(template, params) {
  let out = String(template == null ? '' : template);
  if (params && typeof params === 'object') {
    Object.keys(params).forEach(k => {
      out = out.split('{' + k + '}').join(String(params[k] == null ? '' : params[k]));
    });
  }
  return out;
}
function _ltsResolveLangTag(rawLang) {
  const raw = String(rawLang || '').trim();
  if (!raw) return 'en';
  const map = {
    english: 'en',
    spanish: 'es',
    french: 'fr',
    german: 'de',
    portuguese: 'pt',
    italian: 'it',
    arabic: 'ar',
    hebrew: 'he',
    persian: 'fa',
    farsi: 'fa',
    urdu: 'ur',
    pashto: 'ps',
    yiddish: 'yi',
    chinese: 'zh',
    'mandarin chinese': 'zh',
    mandarin: 'zh',
    cantonese: 'yue',
    japanese: 'ja',
    korean: 'ko',
    russian: 'ru',
    ukrainian: 'uk',
    hindi: 'hi',
    bengali: 'bn',
    vietnamese: 'vi',
    thai: 'th',
    turkish: 'tr',
    polish: 'pl',
    dutch: 'nl',
    tagalog: 'tl',
    filipino: 'fil',
    somali: 'so',
    swahili: 'sw',
    haitian: 'ht',
    'haitian creole': 'ht',
    khmer: 'km',
    lao: 'lo',
    burmese: 'my'
  };
  const lower = raw.toLowerCase();
  if (map[lower]) return map[lower];
  if (/^[a-z]{2,3}(?:-[A-Za-z0-9]{2,8})*$/.test(raw)) return raw;
  return 'en';
}
function _ltsIsRtl(langTag, sampleText) {
  const primary = String(langTag || '').toLowerCase().split('-')[0];
  if (['ar', 'he', 'iw', 'fa', 'ur', 'ps', 'yi', 'dv', 'sd', 'ug', 'ku'].includes(primary)) return true;
  const s = String(sampleText || '');
  const rtl = (s.match(/[\u0590-\u08FF]/g) || []).length;
  const ltr = (s.match(/[A-Za-z]/g) || []).length;
  return rtl >= 6 && rtl > ltr;
}
function LessonSpokenDirections({
  planId,
  version,
  draft,
  onBack,
  createAudio,
  t,
  audioVoice,
  audioSpeed,
  audioLanguage,
  onOpenVoiceSettings,
  initialStepIndex = 0,
  onStepChange
}) {
  const tr = (key, fallback, params) => {
    const full = 'lesson_script.' + key;
    const value = t?.(full, params);
    const chosen = typeof value === 'string' && value && value !== full ? value : fallback;
    return _ltsInterpolate(chosen, params);
  };
  const runtime = typeof window !== 'undefined' ? window.AlloModules?.LessonTeachingScript : null;
  const safeSteps = Array.isArray(version?.steps) ? version.steps : [];
  const segments = runtime?.spokenSegments?.(version) || [];
  const [stepIndex, setStepIndex] = React.useState(() => Math.max(0, Math.min(Math.max(0, safeSteps.length - 1), Number.isInteger(initialStepIndex) ? initialStepIndex : 0))),
    [large, setLarge] = React.useState(false);
  const [exportScope, setExportScope] = React.useState('all');
  const exportSegments = segments.filter(segment => exportScope === 'all' || segment.stepIndex === stepIndex);
  const downloads = React.useRef(new Map());
  const playbackRevision = React.useRef(0);
  const [status, setStatus] = React.useState(''),
    [working, setWorking] = React.useState(''),
    [active, setActive] = React.useState('');
  const [summary, setSummary] = React.useState(null),
    [progress, setProgress] = React.useState(null);
  const audioController = React.useRef(null),
    request = React.useRef(null),
    player = React.useRef(null),
    surface = React.useRef(null),
    back = React.useRef(null);
  const alive = React.useRef(true);
  const ownsFullscreen = React.useRef(false);
  const onBackRef = React.useRef(onBack);
  onBackRef.current = onBack;
  const [fullscreen, setFullscreen] = React.useState(false);
  const stop = () => {
    playbackRevision.current += 1;
    request.current?.abort();
    request.current = null;
    if (player.current) {
      player.current.onended = null;
      player.current.onerror = null;
      player.current.pause();
      player.current = null;
    }
    if (alive.current) {
      setWorking('');
      setActive('');
    }
  };
  const controller = () => {
    if (draft) throw new Error(tr('audio_save_edits', 'Save script edits before preparing audio.'));
    if (!audioController.current) {
      if (typeof createAudio !== 'function') throw new Error(tr('audio_loading', 'Audio tools are still loading. Try again.'));
      audioController.current = createAudio(planId, version.id);
    }
    return audioController.current;
  };
  const refresh = () => {
    try {
      setSummary(controller().summary());
    } catch (_) {}
  };
  React.useEffect(() => {
    alive.current = true;
    const prevFocus = typeof document !== 'undefined' ? document.activeElement : null;
    const node = surface.current;
    if (node) {
      if (typeof node.showModal === 'function') {
        try {
          if (!node.open) node.showModal();
        } catch (_) {
          node.setAttribute('open', '');
        }
      } else node.setAttribute('open', '');
    }
    const stack = typeof window !== 'undefined' ? window.__alloFocusTrapStack = window.__alloFocusTrapStack || [] : [];
    const trap = node ? {
      root: node
    } : null;
    if (trap) stack.push(trap);
    back.current?.focus();
    refresh();
    const isTopTrap = () => !trap || stack.length > 0 && stack[stack.length - 1] === trap;
    const getFocusable = () => {
      if (!node || typeof node.querySelectorAll !== 'function') return [];
      return Array.from(node.querySelectorAll('button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), summary, [tabindex]:not([tabindex="-1"])')).filter(el => {
        if (el.disabled || el.hidden || el.getAttribute('aria-hidden') === 'true') return false;
        if (el.closest('[hidden], [inert], [aria-hidden="true"]')) return false;
        const closedDetails = el.closest('details:not([open])');
        if (closedDetails && !(el.tagName === 'SUMMARY' && el.parentElement === closedDetails)) return false;
        if (typeof window !== 'undefined' && typeof window.getComputedStyle === 'function') {
          for (let cur = el; cur && cur !== node.parentElement; cur = cur.parentElement) {
            const cs = window.getComputedStyle(cur);
            if (cs && (cs.display === 'none' || cs.visibility === 'hidden')) return false;
            if (cur === node) break;
          }
        }
        return true;
      });
    };
    const onDocumentKeyDown = event => {
      if (!isTopTrap()) return;
      if (event.nativeEvent?.isComposing || event.isComposing || event.keyCode === 229) return;
      if (event.key === 'Escape') {
        if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
        const activeEl = document.activeElement;
        try {
          if (activeEl && activeEl.tagName === 'SELECT' && typeof activeEl.matches === 'function' && activeEl.matches(':open')) return;
        } catch (_) {}
        const openDetails = activeEl && typeof activeEl.closest === 'function' && activeEl.closest('details[open]') || event.target && typeof event.target.closest === 'function' && event.target.closest('details[open]');
        if (openDetails && node && node.contains(openDetails)) {
          event.preventDefault();
          event.stopPropagation();
          openDetails.open = false;
          try {
            openDetails.querySelector(':scope > summary')?.focus();
          } catch (_) {}
          return;
        }
        event.preventDefault();
        event.stopPropagation();
        onBackRef.current?.();
        return;
      }
      if (event.key !== 'Tab' || !node || event.altKey || event.ctrlKey || event.metaKey) return;
      const focusable = getFocusable();
      if (!focusable.length) {
        event.preventDefault();
        node.focus?.();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!node.contains(document.activeElement)) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
        return;
      }
      if (event.shiftKey && (document.activeElement === first || document.activeElement === node)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    const onMuteChanged = event => {
      const muted = event && event.detail && event.detail.muted === true || _ltsIsGlobalMuted();
      if (muted) stop();
    };
    _ensureTeachingScriptA11yCss();
    document.addEventListener('keydown', onDocumentKeyDown);
    if (typeof window !== 'undefined') window.addEventListener('alloflow-mute-changed', onMuteChanged);
    const changed = () => {
      setFullscreen(!!document.fullscreenElement);
      if (!document.fullscreenElement) ownsFullscreen.current = false;
    };
    document.addEventListener('fullscreenchange', changed);
    return () => {
      alive.current = false;
      document.removeEventListener('keydown', onDocumentKeyDown);
      if (typeof window !== 'undefined') window.removeEventListener('alloflow-mute-changed', onMuteChanged);
      if (trap) {
        const index = stack.lastIndexOf(trap);
        if (index !== -1) stack.splice(index, 1);
      }
      downloads.current.forEach((timer, url) => {
        clearTimeout(timer);
        URL.revokeObjectURL(url);
      });
      downloads.current.clear();
      document.removeEventListener('fullscreenchange', changed);
      if (ownsFullscreen.current && document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
      stop();
      audioController.current?.dispose?.();
      audioController.current = null;
      try {
        if (node && node.open && typeof node.close === 'function') node.close();
      } catch (_) {}
      try {
        if (prevFocus && prevFocus.isConnected && typeof prevFocus.focus === 'function') prevFocus.focus();
      } catch (_) {}
    };
  }, []);
  const play = async segment => {
    stop();
    if (_ltsIsGlobalMuted()) {
      setStatus(tr('audio_muted', 'Audio is muted. Unmute to play spoken directions.'));
      return;
    }
    const pending = new AbortController();
    request.current = pending;
    setWorking('play');
    setActive(segment.id);
    setStatus(tr('audio_preparing', 'Preparing audio…'));
    try {
      const url = await controller().resolve(segment.id, {
        signal: pending.signal
      });
      if (!alive.current || request.current !== pending) return;
      const audio = new Audio(url);
      player.current = audio;
      audio.onended = () => {
        if (request.current === pending) {
          stop();
          setStatus(tr('audio_paused', 'Paused for student participation. Choose the next spoken block when ready.'));
        }
      };
      audio.onerror = async () => {
        if (request.current === pending) {
          stop();
          const revision = playbackRevision.current;
          try {
            await controller().quarantine(segment.id, {
              reason: 'The saved spoken clip could not be decoded or loaded.'
            });
          } catch (_) {}
          if (alive.current && playbackRevision.current === revision) {
            refresh();
            setStatus(tr('audio_play_failed', 'Audio could not play. Use Save TTS to rebuild missing audio, then try again.'));
          }
        }
      };
      await audio.play();
      if (!alive.current || request.current !== pending) {
        audio.pause();
        return;
      }
      setStatus(tr('audio_playing', 'Playing the highlighted spoken block.'));
    } catch (error) {
      if (alive.current && request.current === pending) {
        stop();
        setStatus(_ltsText(error?.message || error) || tr('audio_failed', 'Audio could not be prepared. Try again.'));
      }
    }
  };
  const saveAudio = async () => {
    stop();
    const pending = new AbortController();
    request.current = pending;
    setWorking('save');
    setProgress(null);
    setStatus(tr('audio_saving', 'Saving spoken audio…'));
    try {
      const result = await controller().prepareAll({
        signal: pending.signal,
        onProgress: value => {
          if (alive.current && request.current === pending) setProgress(value);
        }
      });
      if (!alive.current || request.current !== pending) return;
      setStatus(result.failed ? tr('audio_partial', 'Some audio could not be saved. Save TTS again to retry missing clips.') : tr('audio_saved', 'Spoken audio is saved with this lesson plan.'));
    } catch (error) {
      if (alive.current && request.current === pending) setStatus(_ltsText(error?.message || error) || tr('audio_failed', 'Audio could not be prepared. Try again.'));
    } finally {
      if (alive.current && request.current === pending) {
        request.current = null;
        setWorking('');
        refresh();
      }
    }
  };
  const exportSpeech = async kind => {
    if (!exportSegments.length) return;
    const draftLabel = tr('draft_export_label', 'UNSAVED DRAFT — not validated');
    const draftHint = tr('draft_export_hint', 'This text includes unfinished edits. It does not update the saved script.');
    const content = (draft ? [draftLabel, draftHint, ''] : []).concat(exportSegments.map(segment => segment.spokenText)).join('\n\n');
    try {
      if (kind === 'copy') {
        let copied = false;
        if (typeof window !== 'undefined' && typeof window.alloCopyText === 'function') {
          try {
            copied = !!(await window.alloCopyText(content));
          } catch (_) {
            copied = false;
          }
        }
        if (!copied && typeof navigator !== 'undefined' && typeof navigator.clipboard?.writeText === 'function') {
          try {
            await navigator.clipboard.writeText(content);
            copied = true;
          } catch (_) {
            copied = false;
          }
        }
        if (!copied && typeof document !== 'undefined' && document.body) {
          const area = document.createElement('textarea');
          area.value = content;
          area.setAttribute('readonly', '');
          area.setAttribute('aria-hidden', 'true');
          area.tabIndex = -1;
          area.style.position = 'fixed';
          area.style.opacity = '0';
          document.body.appendChild(area);
          try {
            area.select();
            copied = typeof document.execCommand === 'function' && !!document.execCommand('copy');
          } catch (_) {
            copied = false;
          } finally {
            area.remove();
          }
        }
        if (!copied) throw new Error(tr('copy_unavailable', 'Copy is unavailable here. Download the text instead.'));
        if (alive.current) setStatus(tr('spoken_copied', 'Spoken directions copied.'));
        return;
      }
      if (kind === 'download') {
        const url = URL.createObjectURL(new Blob([content], {
          type: 'text/plain;charset=utf-8'
        }));
        const timer = setTimeout(() => {
          URL.revokeObjectURL(url);
          downloads.current.delete(url);
        }, 1000);
        downloads.current.set(url, timer);
        const link = document.createElement('a');
        const title = _ltsText(version.title).replace(/[^\p{L}\p{N} _-]/gu, '').trim().slice(0, 100) || 'teaching-script';
        link.href = url;
        link.download = title + '-spoken' + (exportScope === 'step' ? '-step-' + (stepIndex + 1) : '') + (draft ? '-draft' : '') + '.txt';
        document.body.appendChild(link);
        try {
          link.click();
        } finally {
          link.remove();
        }
        setStatus(tr('downloaded', 'Script text downloaded.'));
        return;
      }
      const escapeHtml = value => String(value == null ? '' : value).replace(/[&<>"']/g, char => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
      })[char]);
      const sanitizeHtml = rawHtml => {
        const s = String(rawHtml == null ? '' : rawHtml);
        if (!s) return '';
        if (typeof window !== 'undefined' && typeof window.sanitizeHtml === 'function') {
          try {
            return String(window.sanitizeHtml(s) || '');
          } catch (_) {}
        }
        if (typeof DOMParser !== 'undefined') {
          try {
            const doc = new DOMParser().parseFromString('<!DOCTYPE html><body>' + s + '</body>', 'text/html');
            doc.body.querySelectorAll('script,style,iframe,frame,frameset,object,embed,form,link,meta,base,noscript,template,svg,math,foreignObject').forEach(node => node.remove());
            doc.body.querySelectorAll('*').forEach(el => {
              Array.from(el.attributes || []).forEach(attr => {
                const name = attr.name.toLowerCase();
                const compact = String(attr.value || '').replace(/[\u0000-\u0020\u007f-\u00a0]+/g, '').toLowerCase();
                const isUrlAttr = /^(?:href|xlink:href|src|action|formaction|data|poster|background|cite|lowsrc|dynsrc)$/.test(name);
                const safeDataImg = name === 'src' && /^data:image\/(?:png|jpeg|jpg|gif|webp);base64,/i.test(compact);
                if (name.startsWith('on') || name === 'srcdoc' || name === 'srcset' || name === 'autofocus' || name === 'formaction' || name === 'action') el.removeAttribute(attr.name);else if (isUrlAttr && (/^(?:javascript|vbscript):/.test(compact) || compact.startsWith('data:') && !safeDataImg)) el.removeAttribute(attr.name);else if (name === 'style' && /(?:@import|expression\s*\(|javascript:|vbscript:|url\s*\()/i.test(String(attr.value || ''))) el.removeAttribute(attr.name);
              });
            });
            return doc.body.innerHTML;
          } catch (_) {}
        }
        return escapeHtml(s);
      };
      const sections = safeSteps.map((step, index) => {
        const spoken = exportSegments.filter(segment => segment.stepIndex === index);
        return spoken.length ? '<section><h2 dir="auto">' + escapeHtml(index + 1 + '. ' + _ltsText(step?.title)) + '</h2>' + spoken.map(segment => '<p dir="auto">' + escapeHtml(segment.spokenText) + '</p>').join('') + '</section>' : '';
      }).join('');
      const safeVersionTitle = _ltsText(version.title);
      const printLang = _ltsResolveLangTag(audioLanguage || version?.inputSnapshot?.settings?.language || document.documentElement.lang);
      const isPrintRtl = _ltsIsRtl(printLang, [safeVersionTitle].concat(exportSegments.map(s => s.spokenText)).join(' '));
      const spokenPrintHtml = '<!doctype html><html lang="' + escapeHtml(printLang) + '" dir="' + (isPrintRtl ? 'rtl' : 'ltr') + '"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; object-src \'none\'; connect-src \'none\'; base-uri \'none\'; form-action \'none\';"><meta name="referrer" content="no-referrer"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + escapeHtml(safeVersionTitle) + '</title><style>:root{color-scheme:light;-webkit-print-color-adjust:exact;print-color-adjust:exact}*{box-sizing:border-box}body{font:18px/1.6 system-ui;color:#111;background:#fff;margin:0;padding:24px}main{max-width:48rem;margin:auto}p{white-space:pre-wrap;overflow-wrap:anywhere}section{break-inside:avoid}h1,h2{overflow-wrap:anywhere}h1{font-size:24px}h2{font-size:20px}@page{margin:18mm}@media print{:root{color-scheme:light}body{background:#fff!important;color:#111!important;padding:0}main{max-width:none}}</style></head><body><main><h1 dir="auto">' + escapeHtml(safeVersionTitle) + '</h1>' + (draft ? '<p><strong>' + escapeHtml(draftLabel) + '</strong><br>' + escapeHtml(draftHint) + '</p>' : '') + sanitizeHtml(sections) + '</main></body></html>';
      let popup = null;
      try {
        popup = window.open('', '_blank', 'width=800,height=700');
      } catch (_) {
        popup = null;
      }
      if (popup && popup.document) {
        try {
          popup.opener = null;
        } catch (_) {}
        popup.document.write('<!doctype html><html lang="' + escapeHtml(printLang) + '" dir="' + (isPrintRtl ? 'rtl' : 'ltr') + '">' + '<head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; object-src \'none\'; connect-src \'none\'; base-uri \'none\'; form-action \'none\';"><meta name="referrer" content="no-referrer"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + escapeHtml(safeVersionTitle) + '</title>' + '<style>:root{color-scheme:light;-webkit-print-color-adjust:exact;print-color-adjust:exact}*{box-sizing:border-box}body{font:18px/1.6 system-ui;color:#111;background:#fff;margin:0;padding:24px}main{max-width:48rem;margin:auto}p{white-space:pre-wrap;overflow-wrap:anywhere}section{break-inside:avoid}h1,h2{overflow-wrap:anywhere}h1{font-size:24px}h2{font-size:20px}@page{margin:18mm}@media print{:root{color-scheme:light}body{background:#fff!important;color:#111!important;padding:0}main{max-width:none}}</style>' + '</head><body><main><h1 dir="auto">' + escapeHtml(safeVersionTitle) + '</h1>' + (draft ? '<p><strong>' + escapeHtml(draftLabel) + '</strong><br>' + escapeHtml(draftHint) + '</p>' : '') + sanitizeHtml(sections) + '</main></body></html>');
        popup.document.close();
        try {
          popup.focus();
          popup.print();
        } catch (_) {}
        if (alive.current) setStatus(tr('print_opened', 'The script print view is open.'));
      } else {
        let framed = false;
        try {
          const frame = document.createElement('iframe');
          frame.setAttribute('aria-hidden', 'true');
          frame.style.cssText = 'position:fixed;width:0;height:0;border:0;opacity:0;pointer-events:none';
          frame.srcdoc = spokenPrintHtml;
          document.body.appendChild(frame);
          frame.onload = () => {
            try {
              frame.contentWindow.focus();
              frame.contentWindow.print();
            } catch (_) {}
            setTimeout(() => {
              try {
                if (frame.parentNode) frame.parentNode.removeChild(frame);
              } catch (_) {}
            }, 2000);
          };
          framed = true;
        } catch (_) {}
        if (!framed && typeof Blob === 'function' && typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
          const bUrl = URL.createObjectURL(new Blob([spokenPrintHtml], {
            type: 'text/html;charset=utf-8'
          }));
          const a = document.createElement('a');
          a.href = bUrl;
          a.download = 'teaching-script-spoken-print.html';
          document.body.appendChild(a);
          try {
            a.click();
          } finally {
            a.remove();
          }
          setTimeout(() => {
            try {
              URL.revokeObjectURL(bUrl);
            } catch (_) {}
          }, 1500);
        }
        if (alive.current) setStatus(tr('print_opened', 'The script print view is open.'));
      }
      return;
      popup.document.close();
      try {
        popup.focus();
        popup.print();
      } catch (_) {}
      if (alive.current) setStatus(tr('print_opened', 'The script print view is open.'));
    } catch (error) {
      if (alive.current) setStatus(_ltsText(error?.message || error) || tr('export_failed', 'The script could not be exported. Please try again.'));
    }
  };
  const button = 'min-h-11 rounded-lg border border-indigo-600 bg-white px-3 py-2 text-sm font-bold text-indigo-900 hover:bg-indigo-50 transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-1 disabled:opacity-50';
  const bionicOn = typeof window !== 'undefined' && typeof window.__alloUseBionic === 'function' ? window.__alloUseBionic() : false;
  const bt = s => bionicOn && typeof s === 'string' && typeof window !== 'undefined' && typeof window.__alloBionicReact === 'function' ? window.__alloBionicReact(s) : s;
  const step = safeSteps[stepIndex];
  const spokenLangTag = _ltsResolveLangTag(audioLanguage || version?.inputSnapshot?.settings?.language);
  const spokenIsRtl = _ltsIsRtl(spokenLangTag, [_ltsText(version?.title), _ltsText(step?.teacherSays)].join(' '));
  const move = next => {
    if (!Number.isInteger(next) || next < 0 || next >= safeSteps.length) return;
    stop();
    setStatus('');
    setStepIndex(next);
    onStepChange?.(next);
    refresh();
    const targetStep = safeSteps[next];
    const msg = tr('step_jumped_sr', 'Step {n} of {total}: {title}', {
      n: next + 1,
      total: safeSteps.length,
      title: _ltsText(targetStep?.title) || 'Step ' + (next + 1)
    });
    try {
      if (typeof window !== 'undefined' && typeof window.alloAnnounce === 'function') window.alloAnnounce(msg, 'polite');else if (typeof window !== 'undefined' && typeof window.announceToScreenReader === 'function') window.announceToScreenReader(msg);
    } catch (_) {}
  };
  const handleTeleprompterKeyDown = event => {
    if (event.nativeEvent?.isComposing || event.isComposing || event.keyCode === 229) return;
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const tag = String(event.target?.tagName || '').toLowerCase();
    const isTextControl = tag === 'input' || tag === 'textarea' || tag === 'select' || event.target?.isContentEditable;
    if (isTextControl) return;
    const nextKey = spokenIsRtl ? 'ArrowLeft' : 'ArrowRight';
    const prevKey = spokenIsRtl ? 'ArrowRight' : 'ArrowLeft';
    if (event.key === nextKey || event.key === 'PageDown') {
      event.preventDefault();
      move(stepIndex + 1);
    } else if (event.key === prevKey || event.key === 'PageUp') {
      event.preventDefault();
      move(stepIndex - 1);
    } else if (event.key === 'Home') {
      event.preventDefault();
      move(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      move(safeSteps.length - 1);
    } else if ((event.key === ' ' || event.key === 'Spacebar') && tag !== 'button' && tag !== 'a' && tag !== 'summary') {
      event.preventDefault();
      move(stepIndex + 1);
    }
  };
  const handleSpokenToolbarKeyDown = event => {
    if (event.nativeEvent?.isComposing || event.isComposing || event.keyCode === 229 || event.altKey || event.ctrlKey || event.metaKey) return;
    const key = event.key;
    if (key !== 'ArrowRight' && key !== 'ArrowLeft' && key !== 'Home' && key !== 'End') return;
    const bar = event.currentTarget;
    if (!bar) return;
    const buttons = Array.from(bar.querySelectorAll('button:not([disabled])')).filter(el => !el.hidden && el.getAttribute('aria-hidden') !== 'true');
    if (buttons.length < 2) return;
    const idx = buttons.indexOf(document.activeElement);
    if (idx === -1) return;
    const isRtl = spokenIsRtl || typeof document !== 'undefined' && document.documentElement?.dir === 'rtl';
    let nextIdx = idx;
    if (key === 'Home') nextIdx = 0;else if (key === 'End') nextIdx = buttons.length - 1;else if (key === 'ArrowRight') nextIdx = isRtl ? (idx - 1 + buttons.length) % buttons.length : (idx + 1) % buttons.length;else if (key === 'ArrowLeft') nextIdx = isRtl ? (idx + 1) % buttons.length : (idx - 1 + buttons.length) % buttons.length;
    event.preventDefault();
    event.stopPropagation();
    try {
      buttons[nextIdx].focus();
    } catch (_) {}
  };
  return /*#__PURE__*/React.createElement("dialog", {
    ref: surface,
    "data-spoken-directions": true,
    "data-spoken-shortcuts": "ArrowLeft ArrowRight PageDown PageUp Home End Space",
    "aria-modal": "true",
    onCancel: event => {
      event.preventDefault();
      onBack();
    },
    onKeyDown: handleTeleprompterKeyDown,
    style: {
      position: 'fixed',
      inset: 0,
      margin: 0,
      width: '100vw',
      maxWidth: 'none',
      height: '100dvh',
      maxHeight: 'none',
      overflowY: 'auto'
    },
    className: "min-w-0 space-y-4 border-0 bg-white p-4 text-slate-900 sm:p-6",
    "aria-label": tr('spoken_view', 'Spoken directions')
  }, /*#__PURE__*/React.createElement("div", {
    "data-spoken-toolbar": "true",
    onKeyDown: handleSpokenToolbarKeyDown,
    className: "no-print print:hidden flex flex-wrap gap-2"
  }, /*#__PURE__*/React.createElement("button", {
    ref: back,
    type: "button",
    className: button,
    onClick: onBack
  }, tr('full_script', 'Full script')), /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: button,
    "aria-pressed": large,
    onClick: () => setLarge(value => !value)
  }, tr('larger_text', 'Larger text')), /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: button,
    "aria-pressed": fullscreen,
    onClick: async () => {
      try {
        if (document.fullscreenElement) await document.exitFullscreen();else if (document.documentElement.requestFullscreen) {
          await document.documentElement.requestFullscreen();
          if (!alive.current) {
            await document.exitFullscreen();
            return;
          }
          ownsFullscreen.current = true;
        } else throw new Error(tr('fullscreen_unavailable', 'Full screen is unavailable in this browser.'));
      } catch (error) {
        if (alive.current) setStatus(_ltsText(error?.message || error) || tr('fullscreen_unavailable', 'Full screen is unavailable in this browser.'));
      }
    }
  }, fullscreen ? tr('exit_fullscreen', 'Exit full screen') : tr('fullscreen', 'Full screen')), typeof window !== 'undefined' && typeof window.__alloOpenReadingSettings === 'function' && /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-spoken-reading-settings": "true",
    className: button,
    onClick: () => {
      try {
        window.__alloOpenReadingSettings();
      } catch (_) {}
    },
    title: tr('reading_settings_tooltip', 'Adjust font, text size, line spacing, and reading theme')
  }, /*#__PURE__*/React.createElement("span", {
    "aria-hidden": "true"
  }, "Aa"), " ", tr('reading_settings', 'Reading settings'))), /*#__PURE__*/React.createElement("h3", {
    className: "break-words text-xl font-black"
  }, _ltsText(version.title)), /*#__PURE__*/React.createElement("p", {
    className: "text-sm text-slate-700"
  }, tr('spoken_hint', 'Only wording addressed to students is shown. Playback stops after each spoken block. Review older scripts for delivery notes before playing.')), /*#__PURE__*/React.createElement("div", {
    className: "flex flex-wrap items-center gap-2 text-sm text-slate-700"
  }, /*#__PURE__*/React.createElement("span", null, tr('voice_summary', 'Voice:'), " ", audioVoice || tr('voice_default', 'App default'), " · ", tr('language', 'Script language:'), " ", audioLanguage || tr('default_language_english', 'English'), " · ", audioSpeed || 1, "×"), typeof onOpenVoiceSettings === 'function' && /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: button,
    onClick: () => {
      stop();
      onBack();
      onOpenVoiceSettings();
    }
  }, tr('voice_settings', 'Voice settings'))), /*#__PURE__*/React.createElement("details", {
    className: "no-print print:hidden space-y-2"
  }, /*#__PURE__*/React.createElement("summary", {
    className: button + ' cursor-pointer'
  }, tr('spoken_export_menu', 'Export directions')), /*#__PURE__*/React.createElement("div", {
    className: "flex flex-wrap items-end gap-2"
  }, /*#__PURE__*/React.createElement("label", {
    className: "min-w-0 text-sm font-bold"
  }, tr('spoken_export_scope', 'Directions to export'), /*#__PURE__*/React.createElement("select", {
    "aria-label": tr('spoken_export_scope', 'Directions to export'),
    className: "mt-1 block min-h-11 w-full rounded-lg border border-slate-400 bg-white px-3 py-2 text-slate-900 focus-visible:ring-2 focus-visible:ring-indigo-600",
    value: exportScope,
    onChange: event => setExportScope(event.target.value)
  }, /*#__PURE__*/React.createElement("option", {
    value: "all"
  }, tr('spoken_export_all', 'All steps')), /*#__PURE__*/React.createElement("option", {
    value: "step"
  }, tr('spoken_export_step', 'Current step')))), /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: button,
    disabled: !exportSegments.length,
    onClick: () => exportSpeech('copy')
  }, tr('copy_spoken', 'Copy spoken directions')), /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: button,
    disabled: !exportSegments.length,
    onClick: () => exportSpeech('download')
  }, tr('download_spoken', 'Download spoken directions')), /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: button,
    disabled: !exportSegments.length,
    onClick: () => exportSpeech('print')
  }, tr('print_spoken', 'Print spoken directions')))), draft && /*#__PURE__*/React.createElement("p", {
    role: "status",
    className: "rounded-lg bg-amber-50 p-3 text-amber-950"
  }, tr('audio_save_edits', 'Save script edits before preparing audio.')), /*#__PURE__*/React.createElement("div", {
    className: "no-print print:hidden flex flex-wrap items-center gap-3"
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: button,
    disabled: !!draft || !!working || !segments.length,
    "aria-busy": working === 'save' ? 'true' : undefined,
    onClick: saveAudio
  }, tr('save_tts', 'Save TTS')), working && /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: button,
    onClick: () => {
      stop();
      refresh();
      setStatus(tr('audio_stopped', 'Stopped. Saved clips are kept; Save TTS resumes missing clips.'));
    }
  }, tr('stop_audio', 'Stop audio')), summary && /*#__PURE__*/React.createElement("span", {
    className: "text-sm"
  }, summary.ready, "/", summary.total, " ", tr('audio_clips_saved', 'spoken clips saved')), working === 'save' && progress && /*#__PURE__*/React.createElement("span", {
    role: "status"
  }, progress.completed, "/", progress.total)), /*#__PURE__*/React.createElement("p", {
    role: "status",
    className: "no-print print:hidden text-sm text-indigo-950"
  }, status), /*#__PURE__*/React.createElement("nav", {
    className: "no-print print:hidden flex flex-wrap items-center justify-between gap-2",
    "aria-label": tr('spoken_steps', 'Spoken step navigation')
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: button,
    disabled: stepIndex === 0,
    onClick: () => move(stepIndex - 1)
  }, tr('previous_step', 'Previous step')), /*#__PURE__*/React.createElement("span", {
    className: "font-bold"
  }, safeSteps.length ? stepIndex + 1 : 0, " / ", safeSteps.length), /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: button,
    disabled: stepIndex >= safeSteps.length - 1,
    onClick: () => move(stepIndex + 1)
  }, tr('next_step', 'Next step'))), safeSteps.length > 1 && (() => {
    const pct = Math.round((stepIndex + 1) / safeSteps.length * 100);
    return /*#__PURE__*/React.createElement("div", {
      "data-spoken-step-progress": "true",
      role: "progressbar",
      "aria-label": tr('spoken_progress', 'Spoken step progress'),
      "aria-valuemin": 1,
      "aria-valuemax": safeSteps.length,
      "aria-valuenow": stepIndex + 1,
      "aria-valuetext": tr('spoken_step_valuetext', 'Step {current} of {total} ({pct}%)', {
        current: stepIndex + 1,
        total: safeSteps.length,
        pct
      }),
      className: "h-2 w-full rounded-full bg-indigo-100 overflow-hidden"
    }, /*#__PURE__*/React.createElement("div", {
      className: "h-full rounded-full bg-indigo-600 transition-all motion-reduce:transition-none",
      style: {
        width: pct + '%'
      }
    }));
  })(), /*#__PURE__*/React.createElement("p", {
    className: "no-print print:hidden text-xs text-slate-700"
  }, tr('spoken_keyboard_hint', 'Tip: Press Left/Right arrows, PageDown/PageUp, Home/End, or Space to move between steps.')), /*#__PURE__*/React.createElement("label", {
    className: "no-print print:hidden block text-sm font-bold"
  }, tr('jump_step', 'Go to step'), /*#__PURE__*/React.createElement("select", {
    "aria-label": tr('jump_step', 'Go to step'),
    className: "mt-1 block min-h-11 w-full min-w-0 max-w-full rounded-lg border border-slate-400 bg-white p-2 text-slate-900 focus-visible:ring-2 focus-visible:ring-indigo-600",
    value: stepIndex,
    onChange: event => move(Number(event.target.value))
  }, safeSteps.map((item, index) => /*#__PURE__*/React.createElement("option", {
    key: item?.id || index,
    value: index
  }, index + 1, ". ", _ltsText(item?.title))))), /*#__PURE__*/React.createElement("h4", {
    "aria-live": "polite",
    "aria-atomic": "true",
    className: "break-words text-lg font-bold"
  }, stepIndex + 1, ". ", _ltsText(step?.title)), !segments.some(segment => segment.stepIndex === stepIndex) && /*#__PURE__*/React.createElement("p", {
    className: "rounded-lg bg-slate-100 p-3 text-slate-700"
  }, tr('spoken_step_empty', 'This step has no spoken directions. Choose another step or edit the full script.')), segments.filter(segment => segment.stepIndex === stepIndex).map(segment => /*#__PURE__*/React.createElement("div", {
    key: segment.id,
    "data-spoken-block": segment.field,
    className: 'space-y-3 rounded-xl border-2 p-4 ' + (active === segment.id ? 'border-indigo-700 bg-indigo-100' : 'border-indigo-300 bg-indigo-50')
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex flex-wrap items-center justify-between gap-2"
  }, /*#__PURE__*/React.createElement("p", {
    className: "text-sm font-bold"
  }, /*#__PURE__*/React.createElement("span", {
    "aria-hidden": "true"
  }, "❝ "), segment.field === 'checkQuestion' ? tr('ask_aloud', 'Ask aloud') : tr('say_aloud', 'Say aloud')), active === segment.id && /*#__PURE__*/React.createElement("span", {
    "data-spoken-active-badge": "true",
    className: "inline-flex items-center gap-1 rounded-full bg-indigo-700 px-2.5 py-0.5 text-xs font-bold text-white"
  }, /*#__PURE__*/React.createElement("span", {
    "aria-hidden": "true"
  }, "▶"), /*#__PURE__*/React.createElement("span", null, tr('playing_now', 'Playing')))), /*#__PURE__*/React.createElement("p", {
    dir: "auto",
    className: 'whitespace-pre-wrap break-words leading-relaxed ' + (large ? 'text-2xl' : 'text-xl')
  }, bt(segment.spokenText)), /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: button,
    disabled: !!draft || working === 'save',
    "aria-busy": working === 'play' && active === segment.id ? 'true' : undefined,
    onClick: () => play(segment),
    "aria-label": tr('play_block', 'Play spoken block') + ': ' + (segment.field === 'checkQuestion' ? tr('ask_aloud', 'Ask aloud') : tr('say_aloud', 'Say aloud'))
  }, tr('play_block', 'Play spoken block')))));
}

// Teacher-only, lesson-aware teaching script attached to a saved lesson plan. Generation and persistence belong to the host.
const _LTS_GRADES = ['Pre-K', 'Kindergarten', '1st Grade', '2nd Grade', '3rd Grade', '4th Grade', '5th Grade', '6th Grade', '7th Grade', '8th Grade', '9th Grade', '10th Grade', '11th Grade', '12th Grade', 'College', 'Graduate Level'];
const _LTS_SUBJECTS = [['mathematics', 'Mathematics'], ['reading', 'Reading and literacy'], ['writing', 'Writing'], ['science', 'Science'], ['social-studies', 'Social studies and history'], ['world-languages', 'World languages'], ['arts', 'Arts and music'], ['health-pe', 'Health and physical education'], ['technology', 'Technology and computer science'], ['other', 'Other or interdisciplinary']];
const _LTS_SCOPES = {
  segment: {
    minSteps: 3,
    maxSteps: 8,
    minMinutes: 5,
    maxMinutes: 60,
    maxStepMinutes: 30
  },
  lesson: {
    minSteps: 4,
    maxSteps: 24,
    minMinutes: 15,
    maxMinutes: 240,
    maxStepMinutes: 60
  }
};
const _LTS_PHASES = {
  hook: 'Hook',
  directInstruction: 'Direct instruction',
  guidedPractice: 'Guided practice',
  independentPractice: 'Independent practice',
  closure: 'Closure'
};
function _ltsText(value, depth = 0) {
  if (depth > 8) return '';
  if (typeof value === 'string') return value;
  if (typeof value === 'number') return Number.isFinite(value) ? String(value) : '';
  if (value && typeof value === 'object') return _ltsText(value.en || value.text || value.title, depth + 1);
  return '';
}
// Plans saved before 2026-10-29 carry "; retrieved page text offset N", a line index into the reader's copy that no teacher can look up.
function _ltsLocator(value) {
  return _ltsText(value).replace(/;\s*retrieved page text offset \d+/i, '').trim();
}
function _ltsReadableDate(value) {
  const text = _ltsText(value);
  const date = new Date(text);
  return text && Number.isFinite(date.getTime()) ? date.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  }) : text;
}
function _ltsSafeUrl(value) {
  try {
    const url = new URL(String(value || ''));
    return ['https:', 'http:'].includes(url.protocol) && !url.username && !url.password ? url.href : '';
  } catch (_) {
    return '';
  }
}
function _ltsGradeLabel(value) {
  // Pilot versions stored a bare number; show it in the app's grade vocabulary.
  const n = typeof value === 'number' ? value : /^\d{1,2}$/.test(String(value || '').trim()) ? Number(value) : NaN;
  if (Number.isInteger(n) && n >= 1 && n <= 12) return n + ({
    1: 'st',
    2: 'nd',
    3: 'rd'
  }[n % 10] && !(n >= 11 && n <= 13) ? {
    1: 'st',
    2: 'nd',
    3: 'rd'
  }[n % 10] : 'th') + ' Grade';
  return _ltsText(value);
}
function _ltsRules(version) {
  if (!version) return _LTS_SCOPES.segment;
  if (version.schemaVersion === 1) return {
    minSteps: 3,
    maxSteps: 6,
    maxStepMinutes: 20
  };
  return _LTS_SCOPES[version.scope === 'lesson' ? 'lesson' : 'segment'];
}
// Recovery is limited to this tab, teacher/workspace scope, and saved plan.
const _LTS_SESSION_LIMIT = 800000;
const _LTS_TEXT_FIELDS = ['teacherSays', 'studentDoes', 'checkQuestion', 'possibleResponse', 'ifStruggling', 'ifReady'];
const _ltsRecord = value => !!value && typeof value === 'object' && !Array.isArray(value);
const _ltsBoundedString = (value, limit) => typeof value === 'string' && value.length <= limit;
function _ltsSessionKey(scope, planId) {
  return _ltsBoundedString(scope, 2048) && scope.trim() && _ltsBoundedString(planId, 160) && planId ? 'alloflow:lesson-script-session:v1:' + encodeURIComponent(scope) + ':' + encodeURIComponent(planId) : '';
}
function _ltsSessionSettings(value) {
  return _ltsRecord(value) && [['goal', 1200], ['grade', 200], ['subject', 80], ['topic', 200], ['priorKnowledge', 2000], ['standard', 4000]].every(([key, limit]) => _ltsBoundedString(value[key], limit)) && (value.inferContext == null || _ltsRecord(value.inferContext) && ['subject', 'topic'].every(key => typeof value.inferContext[key] === 'boolean')) && ['segment', 'lesson'].includes(value.scope) && typeof value.researchEnabled === 'boolean' && (value.durationMinutes === '' || typeof value.durationMinutes === 'number' && Number.isFinite(value.durationMinutes) && Math.abs(value.durationMinutes) <= 1000000) && Array.isArray(value.materialIds) && value.materialIds.length <= 500 && value.materialIds.every(id => _ltsBoundedString(id, 160));
}
function _ltsSessionSteps(steps) {
  return Array.isArray(steps) && steps.length > 0 && steps.length <= 24 && steps.every(step => _ltsRecord(step) && _ltsBoundedString(step.id, 160) && _ltsBoundedString(step.title, 1000) && (step.phase == null || _ltsBoundedString(step.phase, 100)) && (step.minutes === '' || ['string', 'number'].includes(typeof step.minutes) && String(step.minutes).length <= 32 && Number.isFinite(Number(step.minutes))) && _LTS_TEXT_FIELDS.every(key => _ltsBoundedString(step[key], 20000)) && ['resourceIds', 'recommendationIds'].every(key => Array.isArray(step[key]) && step[key].length <= 500 && step[key].every(id => _ltsBoundedString(id, 160))));
}
function _ltsSessionStepUndo(entries, steps) {
  return entries == null || Array.isArray(entries) && entries.length <= 24 && Array.isArray(steps) && new Set(entries.map(entry => entry?.stepId)).size === entries.length && entries.every(entry => {
    if (!_ltsRecord(entry) || !_ltsBoundedString(entry.stepId, 160) || !entry.stepId || !_ltsSessionSteps([entry.previous]) || entry.kind != null && !['replacement', 'restore'].includes(entry.kind)) return false;
    const matches = steps.filter(step => step?.id === entry.stepId),
      current = matches[0];
    return matches.length === 1 && entry.previous.id === entry.stepId && (entry.previous.phase || '') === (current.phase || '') && (entry.kind === 'restore' || Number(entry.previous.minutes) === Number(current.minutes));
  });
}
const _ltsOptionalStrings = (value, keys, limit) => keys.every(key => value[key] == null || _ltsBoundedString(value[key], limit));
function _ltsSessionSource(source) {
  return _ltsRecord(source) && _ltsOptionalStrings(source, ['id', 'title', 'url', 'author', 'publishedAt', 'evidenceKind', 'scope', 'evidenceLevel', 'retrievedAt'], 4000) && (source.recommendations == null || Array.isArray(source.recommendations) && source.recommendations.length <= 100 && source.recommendations.every(item => _ltsRecord(item) && _ltsOptionalStrings(item, ['id', 'text', 'locator', 'evidenceLevel'], 20000)));
}
function _ltsSessionVersion(version) {
  const snapshot = version?.inputSnapshot,
    settings = snapshot?.settings;
  return _ltsRecord(version) && _ltsBoundedString(version.id, 160) && version.id && [1, 2].includes(version.schemaVersion) && _ltsBoundedString(version.title, 1000) && Number.isFinite(version.durationMinutes) && version.durationMinutes > 0 && version.durationMinutes <= 240 && _ltsOptionalStrings(version, ['createdAt', 'researchStatus'], 100) && (!version.scope || ['segment', 'lesson'].includes(version.scope)) && (version.sources == null || Array.isArray(version.sources) && version.sources.length <= 100 && version.sources.every(_ltsSessionSource)) && (version.warnings == null || Array.isArray(version.warnings) && version.warnings.length <= 100 && version.warnings.every(item => _ltsBoundedString(item, 20000))) && (snapshot == null || _ltsRecord(snapshot) && _ltsOptionalStrings(snapshot, ['planFingerprint'], 1000) && (settings == null || _ltsRecord(settings) && _ltsOptionalStrings(settings, ['subject'], 200) && (settings.grade == null || _ltsBoundedString(settings.grade, 200) || typeof settings.grade === 'number' && Number.isFinite(settings.grade)))) && _ltsSessionSteps(version.steps);
}
function _ltsSessionValue(value) {
  return _ltsRecord(value) && value.schemaVersion === 1 && _ltsBoundedString(value.scope, 2048) && _ltsBoundedString(value.planId, 160) && _ltsSessionSettings(value.settings) && _ltsRecord(value.defaults) && ['goal', 'grade', 'subject', 'topic', 'standard'].every(key => _ltsBoundedString(value.defaults[key], 4000)) && _ltsBoundedString(value.selectedId, 160) && (value.draft == null || _ltsRecord(value.draft) && _ltsSessionVersion(value.draft.version) && _ltsBoundedString(value.draft.baseline, _LTS_SESSION_LIMIT) && _ltsSessionSteps(_ltsSafeJsonParse(value.draft.baseline)) && _ltsSessionSteps(value.draft.steps) && _ltsSessionStepUndo(value.draft.stepUndo, value.draft.steps));
}
function _ltsReadSession(key, scope, planId) {
  if (!key || typeof window === 'undefined') return {
    value: null,
    status: 'unavailable'
  };
  let raw;
  try {
    raw = window.sessionStorage.getItem(key);
  } catch (_) {
    return {
      value: null,
      status: 'unavailable'
    };
  }
  if (!raw) return {
    value: null,
    status: ''
  };
  try {
    if (raw.length > _LTS_SESSION_LIMIT) throw new Error('Oversized recovery data');
    const value = _ltsSafeJsonParse(raw);
    // Optional undo history must not prevent recovery of the teacher's main draft.
    if (_ltsRecord(value?.draft) && !_ltsSessionStepUndo(value.draft.stepUndo, value.draft.steps)) value.draft.stepUndo = [];
    if (!_ltsSessionValue(value) || value.scope !== scope || value.planId !== planId) throw new Error('Invalid recovery data');
    return {
      value,
      status: 'restored'
    };
  } catch (_) {
    return {
      value: null,
      status: 'invalid'
    };
  }
}
function _ltsWriteSession(key, value) {
  if (!key || typeof window === 'undefined') return 'unavailable';
  try {
    if (!_ltsSessionValue(value)) return 'large';
    let raw = JSON.stringify(value);
    // The current draft takes priority over optional undo snapshots near the tab limit.
    if (raw.length > _LTS_SESSION_LIMIT && value.draft?.stepUndo?.length) raw = JSON.stringify({
      ...value,
      draft: {
        ...value.draft,
        stepUndo: []
      }
    });
    if (raw.length > _LTS_SESSION_LIMIT) return 'large';
    window.sessionStorage.setItem(key, raw);
    return '';
  } catch (_) {
    return 'unavailable';
  }
}
// A save may finish after navigation. Clear only the submitted recovery draft,
// never edits made by a newly mounted view while the request was pending.
function _ltsClearSubmittedDraft(key, scope, planId, submitted) {
  const stored = _ltsReadSession(key, scope, planId).value;
  if (!stored?.draft || JSON.stringify(stored.draft.steps) !== JSON.stringify(submitted.steps) || stored.draft.baseline !== submitted.baseline || stored.draft.version.id !== submitted.version.id) return '';
  return _ltsWriteSession(key, {
    ...stored,
    draft: null
  });
}
function LessonTeachingScriptView(props) {
  props = props && typeof props === 'object' ? props : {};
  if (!props.isTeacherMode || props.isParentMode || props.isIndependentMode || _ltsIsQrStudentMode() || !props.generatedContent?.id || props.generatedContent.type !== 'lesson-plan') return null;
  return /*#__PURE__*/React.createElement(LessonTeachingScriptPanel, _extends({
    key: JSON.stringify([props.draftScope || '', String(props.generatedContent.id)])
  }, props));
}
function LessonTeachingScriptPanel(props) {
  const {
    generatedContent: plan,
    history = [],
    capabilities = {},
    defaultSettings = {},
    scriptRun = {},
    onGenerateTeachingScript,
    onCancelTeachingScript,
    onUpdateTeachingScript,
    onOpenTeachingMaterial,
    onGetTeachingScriptRecovery,
    onDiscardTeachingScriptRecovery,
    onRegenerateTeachingStep
  } = props;
  const tr = (key, fallback, params) => {
    const full = 'lesson_script.' + key;
    const value = props.t?.(full, params);
    const chosen = typeof value === 'string' && value && value !== full ? value : fallback;
    return _ltsInterpolate(chosen, params);
  };
  const id = React.useId();
  const planId = String(plan.id);
  const draftScope = typeof props.draftScope === 'string' ? props.draftScope : '';
  const recoveryKey = _ltsSessionKey(draftScope, planId);
  const [recovery] = React.useState(() => _ltsReadSession(recoveryKey, draftScope, planId));
  const restored = recovery.value;
  const [recoveryStatus, setRecoveryStatus] = React.useState(recovery.status);
  const [showRecoveryNotice, setShowRecoveryNotice] = React.useState(!!restored);
  const savedVersions = Array.isArray(plan.data?.teachingScripts) ? plan.data.teachingScripts : [];
  const versions = savedVersions.filter(version => version && version.id && Array.isArray(version.steps) && version.steps.length && version.steps.every(step => step && typeof step === 'object' && !Array.isArray(step)));
  const hasIncompleteVersions = versions.length !== savedVersions.length;
  const runtime = typeof window !== 'undefined' ? window.AlloModules?.LessonTeachingScript : null;
  const materials = (Array.isArray(history) ? history : []).filter(item => item && item.id != null && String(item.id) !== planId);
  const materialAvailable = material => materials.filter(item => String(item.id) === String(material.id)).length === 1 && (typeof runtime?.hasTeachingMaterialText !== 'function' || runtime.hasTeachingMaterialText(material));
  const gradeOptions = Array.isArray(defaultSettings.gradeOptions) && defaultSettings.gradeOptions.length ? defaultSettings.gradeOptions.map(_ltsText) : _LTS_GRADES;
  const subjectOptions = Array.isArray(defaultSettings.subjectOptions) && defaultSettings.subjectOptions.length ? defaultSettings.subjectOptions.map(item => [String(item.id), _ltsText(item.label)]) : _LTS_SUBJECTS;
  const scopes = defaultSettings.scopes && defaultSettings.scopes.segment && defaultSettings.scopes.lesson ? defaultSettings.scopes : _LTS_SCOPES;
  const initialGrade = _ltsText(defaultSettings.grade);
  const suggested = defaultSettings.suggestedDuration || {};
  const detectedDefaults = {
    goal: ((Array.isArray(plan.data?.objectives) ? plan.data.objectives.map(_ltsText).filter(Boolean).join('; ') : _ltsText(plan.data?.objectives)) || _ltsText(plan.data?.essentialQuestion)).slice(0, 1200),
    grade: initialGrade,
    subject: subjectOptions.some(([value]) => value === defaultSettings.subject) ? defaultSettings.subject : 'other',
    topic: _ltsText(defaultSettings.topic).slice(0, 200),
    standard: _ltsText(defaultSettings.standard)
  };
  const [spokenOnly, setSpokenOnly] = React.useState(false);
  const [spokenPosition, setSpokenPosition] = React.useState(null);
  const [deleteCandidate, setDeleteCandidate] = React.useState(null);
  const [deleting, setDeleting] = React.useState(false);
  const [confirmDiscard, setConfirmDiscard] = React.useState(false);
  const discardToggle = React.useRef(null);
  const deleteToggle = React.useRef(null);
  const versionSelect = React.useRef(null);
  const restoreDeleteFocus = React.useRef(false);
  const deletingRequest = React.useRef(false);
  const editActions = React.useRef(null);
  const focusNewDraft = React.useRef(false);
  const spokenToggle = React.useRef(null);
  const [expanded, setExpanded] = React.useState(!!restored);
  const [settingsExpanded, setSettingsExpanded] = React.useState(() => restored ? !restored.draft : versions.length === 0);
  const settingsToggle = React.useRef(null);
  const panelToggle = React.useRef(null);
  const editToggle = React.useRef(null);
  const restoreEditFocus = React.useRef(false);
  const previousDefaults = React.useRef(restored?.defaults || detectedDefaults);
  const [defaultsChanged, setDefaultsChanged] = React.useState(false);
  const [, refreshDefaultsRecord] = React.useState(0);
  const [goal, setGoal] = React.useState(restored?.settings.goal ?? detectedDefaults.goal);
  const [grade, setGrade] = React.useState(restored?.settings.grade ?? initialGrade);
  const [subject, setSubject] = React.useState(() => restored?.settings.subject ?? detectedDefaults.subject);
  const [topic, setTopic] = React.useState(restored?.settings.topic ?? detectedDefaults.topic);
  // Older recovery copies predate explicit overrides. Treat their unchanged detected
  // defaults as automatic, while retaining any teacher-edited subject or topic.
  const [inferContext, setInferContext] = React.useState(() => restored?.settings.inferContext || {
    subject: !restored || restored.settings.subject === restored.defaults.subject,
    topic: !restored || restored.settings.topic === restored.defaults.topic
  });
  const [scope, setScope] = React.useState(restored?.settings.scope || 'segment');
  const [durationMinutes, setDurationMinutes] = React.useState(() => restored?.settings.durationMinutes ?? (Number(suggested.segment) || 15));
  const [priorKnowledge, setPriorKnowledge] = React.useState(restored?.settings.priorKnowledge || '');
  const [standard, setStandard] = React.useState(restored?.settings.standard ?? detectedDefaults.standard);
  const [researchEnabled, setResearchEnabled] = React.useState(restored?.settings.researchEnabled ?? true);
  const [materialIds, setMaterialIds] = React.useState(() => restored?.settings.materialIds || materials.filter(materialAvailable).slice(0, 3).map(item => String(item.id)));
  const [selectedId, setSelectedId] = React.useState(() => restored?.draft?.version.id || restored?.selectedId || String(versions[versions.length - 1]?.id || ''));
  const [draft, setDraft] = React.useState(restored?.draft?.steps || null);
  const [stepUndo, setStepUndo] = React.useState(restored?.draft?.stepUndo || []);
  const [draftSnapshot, setDraftSnapshot] = React.useState(restored?.draft?.version || null);
  const [draftBase, setDraftBase] = React.useState(restored?.draft?.baseline || '');
  const [draftVersionId, setDraftVersionId] = React.useState(restored?.draft?.version.id || '');
  const [localBusy, setLocalBusy] = React.useState(false);
  const [, refreshGenerationRecovery] = React.useState(0);
  const [saving, setSaving] = React.useState(false);
  const [localError, setLocalError] = React.useState('');
  const [notice, setNotice] = React.useState('');
  const [scriptCopied, setScriptCopied] = React.useState(false);
  const [activeStepIdx, setActiveStepIdx] = React.useState(-1);
  const [stepNavNotice, setStepNavNotice] = React.useState('');
  const scriptCopyTimerRef = React.useRef(null);
  const panelRef = React.useRef(null);
  const stepNavRef = React.useRef({
    activeIdx: -1,
    count: 0,
    jump: null
  });
  const [regenerateIndex, setRegenerateIndex] = React.useState(null);
  const [regenerateInstruction, setRegenerateInstruction] = React.useState('');
  const [regeneratingStep, setRegeneratingStep] = React.useState(null);
  const regenerateFocus = React.useRef(null);
  const latestVersion = React.useRef(null);
  const mounted = React.useRef(true);
  const requestOwner = React.useRef(0);
  const generatingRequest = React.useRef(false);
  const savingRequest = React.useRef(false);
  const downloads = React.useRef(new Map());
  const focusTimers = React.useRef(new Set());
  const scheduleFocus = fn => {
    const tId = setTimeout(() => {
      focusTimers.current.delete(tId);
      if (!mounted.current) return;
      try {
        fn();
      } catch (_) {}
    }, 0);
    focusTimers.current.add(tId);
  };
  const [, bumpAiPolicy] = React.useState(0);
  React.useEffect(() => {
    if (typeof window === 'undefined' || typeof window.addEventListener !== 'function') return;
    const onPolicyChange = () => bumpAiPolicy(n => n + 1);
    window.addEventListener('alloflow:ai-config-changed', onPolicyChange);
    window.addEventListener('alloflow:student-ai-config-changed', onPolicyChange);
    window.addEventListener('alloflow:ai-key-lock-changed', onPolicyChange);
    return () => {
      window.removeEventListener('alloflow:ai-config-changed', onPolicyChange);
      window.removeEventListener('alloflow:student-ai-config-changed', onPolicyChange);
      window.removeEventListener('alloflow:ai-key-lock-changed', onPolicyChange);
    };
  }, []);
  const previousVersions = React.useRef(versions.map(version => String(version.id)));
  const canonicalVersion = versions.find(item => String(item.id) === (draft ? draftVersionId : selectedId)) || (!draft ? versions[versions.length - 1] : null) || null;
  const version = canonicalVersion || (draft ? draftSnapshot : null);
  const hostRun = String(scriptRun.planId || '') === planId ? scriptRun : {};
  const busy = !!hostRun.busy || localBusy;
  const error = localError || _ltsText(hostRun.error?.message || hostRun.error);
  const bionicOn = typeof window !== 'undefined' && typeof window.__alloUseBionic === 'function' ? window.__alloUseBionic() : false;
  const bt = s => bionicOn && typeof s === 'string' && typeof window !== 'undefined' && typeof window.__alloBionicReact === 'function' ? window.__alloBionicReact(s) : s;
  const aiDoor = (() => {
    try {
      return typeof window !== 'undefined' && typeof window.__alloAiSetupDoorway === 'function' ? window.__alloAiSetupDoorway('text', props.t) : null;
    } catch (_) {
      return null;
    }
  })();
  const aiHardBlocked = _ltsHardAiBlocked();
  const canGenerate = capabilities.canGenerate === true && typeof onGenerateTeachingScript === 'function' && !aiHardBlocked && !aiDoor?.disabled;
  const canResearch = capabilities.canResearch === true && !aiHardBlocked;
  const rules = scopes[scope] || _LTS_SCOPES.segment;
  const durationValid = Number.isInteger(Number(durationMinutes)) && Number(durationMinutes) >= rules.minMinutes && Number(durationMinutes) <= rules.maxMinutes;
  const sourceSteps = canonicalVersion?.steps || [];
  const steps = draft || sourceSteps;
  const versionRules = _ltsRules(version);
  const timings = steps.reduce((sum, step) => {
    const m = Number(step?.minutes);
    return sum + (Number.isFinite(m) ? m : 0);
  }, 0);
  const invalidStepTiming = !!draft && draft.some(step => !Number.isInteger(Number(step.minutes)) || Number(step.minutes) < 1 || Number(step.minutes) > versionRules.maxStepMinutes);
  const invalidTiming = !!draft && (invalidStepTiming || timings !== Number(version?.durationMinutes));
  const draftTextProblems = (draft || []).map(step => ({
    incomplete: _ltsText(step.title).trim().length < 2 || _ltsText(step.title).trim().length > 240 || _LTS_TEXT_FIELDS.some(key => _ltsText(step[key]).trim().length < (key === 'teacherSays' ? 60 : 12)),
    oversized: _LTS_TEXT_FIELDS.some(key => _ltsText(step[key]).trim().length > 16000)
  }));
  const invalidDraftText = draftTextProblems.some(problem => problem.incomplete);
  const invalidDraftLength = draftTextProblems.some(problem => problem.oversized);
  const timingDifference = Number(version?.durationMinutes) - timings;
  const timingAdjustment = invalidTiming && !invalidStepTiming ? (timingDifference > 0 ? timingDifference === 1 ? tr('timing_add_one', 'Add 1 minute across steps to meet the saved teaching time.') : tr('timing_add', 'Add {count} minutes across steps to meet the saved teaching time.') : timingDifference === -1 ? tr('timing_remove_one', 'Remove 1 minute across steps to meet the saved teaching time.') : tr('timing_remove', 'Remove {count} minutes across steps to meet the saved teaching time.')).replace('{count}', String(Math.abs(timingDifference))) : '';
  const regenerationIssue = index => {
    if (invalidTiming) return timingAdjustment || tr('step_timing_blocker', 'Use positive whole minutes within the allowed range for every step before regenerating.');
    // The replacement can repair this step's wording; every untouched step must stay valid.
    const otherIssue = draftTextProblems.findIndex((problem, offset) => offset !== index && (problem.incomplete || problem.oversized));
    return otherIssue >= 0 ? tr('step_other_blocker', 'Complete the highlighted fields in step {number} before regenerating this step.').replace('{number}', String(otherIssue + 1)) : '';
  };
  const draftChanged = !!draft && JSON.stringify(draft.map(step => ({
    ...step,
    minutes: Number(step.minutes)
  }))) !== draftBase;
  const stepChanged = index => !!draft && !!sourceSteps[index] && steps[index]?.id === sourceSteps[index].id && JSON.stringify({
    ...steps[index],
    minutes: Number(steps[index].minutes)
  }) !== JSON.stringify(sourceSteps[index]);
  const staleDraft = !!draft && (!canonicalVersion || String(canonicalVersion.id) !== draftVersionId || JSON.stringify(sourceSteps) !== draftBase);
  latestVersion.current = {
    id: String(version?.id || ''),
    baseline: JSON.stringify(sourceSteps)
  };
  const selectedMaterials = materials.filter(item => materialIds.includes(String(item.id)) && materialAvailable(item));
  const unavailableMaterialIds = materialIds.filter(id => !selectedMaterials.some(item => String(item.id) === id));
  const generationSettings = {
    goal: goal.trim(),
    grade,
    subject,
    topic: topic.trim(),
    inferContext: {
      ...inferContext
    },
    scope,
    durationMinutes: Number(durationMinutes),
    priorKnowledge: priorKnowledge.trim(),
    researchEnabled,
    materialIds: selectedMaterials.map(item => item.id),
    language: _ltsText(defaultSettings.language) || 'English',
    standard: standard.trim()
  };
  let generationRecovery = null;
  try {
    const saved = onGetTeachingScriptRecovery?.(generationSettings);
    if (saved && Number.isInteger(saved.completedChunks) && Number.isInteger(saved.totalChunks) && saved.totalChunks > 0 && saved.completedChunks >= 0 && saved.completedChunks <= saved.totalChunks && (saved.completedChunks > 0 || ['generating', 'chunking'].includes(saved.stage))) generationRecovery = saved;
  } catch (_) {/* A missing checkpoint must not prevent reading or generating a script. */}
  const canFinishSaving = generationRecovery?.stage === 'ready' && generationRecovery.completedChunks === generationRecovery.totalChunks && typeof onGenerateTeachingScript === 'function';
  const canReuseResearch = !!generationRecovery && ['generating', 'chunking', 'ready'].includes(generationRecovery.stage);
  const canContinueGeneration = canFinishSaving || canGenerate && (!researchEnabled || canResearch || canReuseResearch);
  // A settings mismatch hides Resume, but must not hide generated work that a reload would lose.
  let pendingGenerationRecovery = generationRecovery;
  if (!pendingGenerationRecovery) {
    try {
      pendingGenerationRecovery = onGetTeachingScriptRecovery?.() || null;
    } catch (_) {/* Optional recovery status. */}
  }
  const memoryOnlyGeneration = pendingGenerationRecovery?.persistence === 'memory' && Number.isInteger(pendingGenerationRecovery.completedChunks) && Number.isInteger(pendingGenerationRecovery.totalChunks) && pendingGenerationRecovery.totalChunks > 0 && pendingGenerationRecovery.completedChunks >= 0 && pendingGenerationRecovery.completedChunks <= pendingGenerationRecovery.totalChunks && ['generating', 'chunking', 'ready'].includes(pendingGenerationRecovery.stage);
  let inputWarnings = [],
    planChangedSinceScript = false,
    materialStatus = null;
  try {
    if (version && typeof runtime?.getMaterialStatus === 'function') materialStatus = runtime.getMaterialStatus(version, materials);
    if (typeof runtime?.captureInputs === 'function') {
      const preview = runtime.captureInputs(plan, {
        goal,
        grade,
        subject,
        topic,
        scope,
        durationMinutes,
        standard
      }, selectedMaterials);
      if (typeof runtime.getInputWarnings === 'function') inputWarnings = runtime.getInputWarnings(preview);
      planChangedSinceScript = !!version?.inputSnapshot?.planFingerprint && preview.planFingerprint !== version.inputSnapshot.planFingerprint;
    }
  } catch (_) {/* Optional input previews must not prevent reading saved scripts while dependencies load. */}
  const sources = Array.isArray(version?.sources) ? version.sources.filter(source => source && typeof source === 'object') : [];
  const recommendationById = new Map();
  sources.forEach(source => (Array.isArray(source.recommendations) ? source.recommendations : []).filter(recommendation => recommendation && typeof recommendation === 'object').forEach(recommendation => recommendationById.set(String(recommendation.id), {
    source,
    recommendation
  })));
  const subjectLabel = value => (subjectOptions.find(([key]) => key === value) || [])[1] || _ltsText(value);
  const scopeLabel = item => item && item.schemaVersion !== 1 && item.scope === 'lesson' ? tr('scope_lesson', 'Whole lesson') : tr('scope_segment', 'Direct-instruction segment');
  const formReady = !!goal.trim() && !!grade && (inferContext.subject || !!subject) && (inferContext.topic || subject !== 'other' || !!topic.trim()) && durationValid && selectedMaterials.length > 0 && unavailableMaterialIds.length === 0;
  React.useEffect(() => {
    mounted.current = true;
    _ensureTeachingScriptA11yCss();
    return () => {
      mounted.current = false;
      requestOwner.current += 1;
      if (scriptCopyTimerRef.current) {
        clearTimeout(scriptCopyTimerRef.current);
        scriptCopyTimerRef.current = null;
      }
      focusTimers.current.forEach(tId => clearTimeout(tId));
      focusTimers.current.clear();
      downloads.current.forEach((timer, url) => {
        clearTimeout(timer);
        URL.revokeObjectURL(url);
      });
      downloads.current.clear();
    };
  }, []);
  React.useEffect(() => {
    setScriptCopied(false);
    setActiveStepIdx(-1);
    setStepNavNotice('');
    if (scriptCopyTimerRef.current) {
      clearTimeout(scriptCopyTimerRef.current);
      scriptCopyTimerRef.current = null;
    }
  }, [planId, version?.id]);
  const deliveryStorageKey = version?.id ? 'alloflow:script-done:' + planId + ':' + String(version.id) : '';
  const [completedSteps, setCompletedSteps] = React.useState(() => {
    if (!deliveryStorageKey || typeof window === 'undefined') return new Set();
    try {
      const raw = window.localStorage?.getItem(deliveryStorageKey);
      const parsed = raw ? _ltsSafeJsonParse(raw) : [];
      return Array.isArray(parsed) ? new Set(parsed.map(String)) : new Set();
    } catch (_) {
      return new Set();
    }
  });
  const prevDeliveryKeyRef = React.useRef(deliveryStorageKey);
  React.useEffect(() => {
    if (prevDeliveryKeyRef.current === deliveryStorageKey) return;
    prevDeliveryKeyRef.current = deliveryStorageKey;
    if (!deliveryStorageKey || typeof window === 'undefined') {
      setCompletedSteps(new Set());
      return;
    }
    try {
      const raw = window.localStorage?.getItem(deliveryStorageKey);
      const parsed = raw ? _ltsSafeJsonParse(raw) : [];
      setCompletedSteps(Array.isArray(parsed) ? new Set(parsed.map(String)) : new Set());
    } catch (_) {
      setCompletedSteps(new Set());
    }
  }, [deliveryStorageKey]);
  const persistCompletedSteps = nextSet => {
    if (!deliveryStorageKey || typeof window === 'undefined') return;
    try {
      if (nextSet.size === 0) window.localStorage?.removeItem(deliveryStorageKey);else window.localStorage?.setItem(deliveryStorageKey, JSON.stringify(Array.from(nextSet)));
    } catch (_) {}
  };
  const toggleStepDone = stepKey => {
    setCompletedSteps(prev => {
      const next = new Set(prev);
      if (next.has(stepKey)) next.delete(stepKey);else next.add(stepKey);
      persistCompletedSteps(next);
      return next;
    });
  };
  const resetCompletedSteps = () => {
    const empty = new Set();
    setCompletedSteps(empty);
    persistCompletedSteps(empty);
    scheduleFocus(() => {
      const firstDone = document.querySelector('[data-script-step-done="0"]');
      if (firstDone && firstDone.isConnected && typeof firstDone.focus === 'function') firstDone.focus();
    });
  };
  const [speakingStepIdx, setSpeakingStepIdx] = React.useState(null);
  const stepSpeechTokenRef = React.useRef(0);
  const stepSpeechTimerRef = React.useRef(null);
  const hasSpeechBackend = typeof window !== 'undefined' && (window.AlloSpeechPlayer && typeof window.AlloSpeechPlayer.speak === 'function' || typeof window.speechSynthesis !== 'undefined' && typeof window.SpeechSynthesisUtterance === 'function');
  const stopStepSpeech = React.useCallback(() => {
    stepSpeechTokenRef.current += 1;
    if (stepSpeechTimerRef.current) {
      clearTimeout(stepSpeechTimerRef.current);
      stepSpeechTimerRef.current = null;
    }
    try {
      if (typeof window !== 'undefined' && window.AlloSpeechPlayer && typeof window.AlloSpeechPlayer.stop === 'function') {
        window.AlloSpeechPlayer.stop();
      }
      if (typeof window !== 'undefined' && window.speechSynthesis && typeof window.speechSynthesis.cancel === 'function') {
        window.speechSynthesis.cancel();
      }
    } catch (_) {}
    if (mounted.current) setSpeakingStepIdx(null);
  }, []);
  React.useEffect(() => {
    const onSpeechState = event => {
      const st = event?.detail?.state;
      if (st === 'idle' || st === 'stopped' || st === 'ended' || st === 'error') {
        if (mounted.current) setSpeakingStepIdx(null);
      }
    };
    const onMuteChanged = event => {
      const muted = event && event.detail && event.detail.muted === true || _ltsIsGlobalMuted();
      if (muted) stopStepSpeech();
    };
    if (typeof window !== 'undefined') {
      window.addEventListener('allo-speech-state', onSpeechState);
      window.addEventListener('alloflow-mute-changed', onMuteChanged);
    }
    return () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener('allo-speech-state', onSpeechState);
        window.removeEventListener('alloflow-mute-changed', onMuteChanged);
      }
      stopStepSpeech();
    };
  }, [stopStepSpeech]);
  React.useEffect(() => {
    if (speakingStepIdx !== null && (draft || spokenOnly)) stopStepSpeech();
  }, [draft, spokenOnly, version?.id, speakingStepIdx, stopStepSpeech]);
  const toggleRehearseStep = (step, index) => {
    if (_ltsIsGlobalMuted()) {
      stopStepSpeech();
      return;
    }
    if (speakingStepIdx === index) {
      stopStepSpeech();
      return;
    }
    const speechText = [_ltsText(step.teacherSays).trim(), _ltsText(step.checkQuestion).trim()].filter(Boolean).join('. ');
    if (!speechText) return;
    if (stepSpeechTimerRef.current) {
      clearTimeout(stepSpeechTimerRef.current);
      stepSpeechTimerRef.current = null;
    }
    const token = ++stepSpeechTokenRef.current;
    const speechLang = version?.inputSnapshot?.settings?.language || plan.config?.language || defaultSettings.language || undefined;
    try {
      if (typeof window !== 'undefined' && window.AlloSpeechPlayer && typeof window.AlloSpeechPlayer.speak === 'function') {
        window.AlloSpeechPlayer.stop?.();
        setSpeakingStepIdx(index);
        const res = window.AlloSpeechPlayer.speak(speechText, speechLang ? {
          language: speechLang
        } : undefined);
        if (res && typeof res.then === 'function') {
          res.catch(() => {}).finally(() => {
            if (mounted.current && stepSpeechTokenRef.current === token) setSpeakingStepIdx(null);
          });
        }
      } else if (typeof window !== 'undefined' && window.speechSynthesis && typeof window.SpeechSynthesisUtterance === 'function') {
        window.speechSynthesis.cancel();
        const utter = new window.SpeechSynthesisUtterance(speechText);
        if (typeof speechLang === 'string' && speechLang.trim()) utter.lang = _ltsResolveLangTag(speechLang);
        const rawSpeed = Number(props.audioSpeed);
        if (Number.isFinite(rawSpeed) && rawSpeed > 0) utter.rate = Math.max(0.5, Math.min(2, rawSpeed));
        utter.volume = 1;
        const finishSpeech = () => {
          if (stepSpeechTimerRef.current) {
            clearTimeout(stepSpeechTimerRef.current);
            stepSpeechTimerRef.current = null;
          }
          if (mounted.current && stepSpeechTokenRef.current === token) setSpeakingStepIdx(null);
        };
        utter.onend = finishSpeech;
        utter.onerror = finishSpeech;
        stepSpeechTimerRef.current = setTimeout(finishSpeech, Math.min(120000, Math.max(15000, speechText.length * 120)));
        setSpeakingStepIdx(index);
        (function (_u) {
          try {
            if (typeof window !== "undefined") {
              if (typeof window.__alloIsGlobalMuted === "function" && window.__alloIsGlobalMuted() || window._alloGlobalMute === true || window._alloGlobalMuted === true || window.__alloFlowMuted === true || window.__alloSoundMuted === true || typeof window.__alloIsTtsOff === "function" && window.__alloIsTtsOff() || typeof window.__alloIsTtsDisabled === "function" && window.__alloIsTtsDisabled()) {
                try {
                  if (_u && typeof _u.onend === "function") _u.onend();
                } catch (_) {}
                return;
              }
              try {
                var _rc = window.localStorage && window.localStorage.getItem("alloflow_ai_config");
                if (_rc) {
                  var _pc = JSON.parse(_rc, function (k, v) {
                    return k === "__proto__" || k === "constructor" || k === "prototype" ? undefined : v;
                  });
                  if (_pc && _pc.ttsProvider === "off") {
                    try {
                      if (_u && typeof _u.onend === "function") _u.onend();
                    } catch (_) {}
                    return;
                  }
                }
              } catch (_) {}
              if (_u) {
                if (!_u.lang || !/^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/i.test(String(_u.lang))) {
                  var _dl = typeof document !== "undefined" && document.documentElement && document.documentElement.lang || "en";
                  _u.lang = /^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/i.test(_dl) ? _dl : "en";
                }
                if (typeof window.__alloVoiceVolume === "number" && isFinite(window.__alloVoiceVolume)) _u.volume = Math.max(0, Math.min(1, window.__alloVoiceVolume));
                if (typeof window.__alloPlaybackRate === "number" && isFinite(window.__alloPlaybackRate) && window.__alloPlaybackRate > 0) _u.rate = Math.max(0.5, Math.min(2, window.__alloPlaybackRate));
              }
            }
          } catch (_) {}
          window.speechSynthesis.speak(_u);
        })(utter);
      }
    } catch (_) {
      if (stepSpeechTimerRef.current) {
        clearTimeout(stepSpeechTimerRef.current);
        stepSpeechTimerRef.current = null;
      }
      if (mounted.current) setSpeakingStepIdx(null);
    }
  };
  const doneStepCount = !draft ? steps.reduce((acc, step, idx) => acc + (completedSteps.has(String(step.id || idx)) ? 1 : 0), 0) : 0;
  const remainingMinutes = !draft ? steps.reduce((sum, step, idx) => {
    const m = Number(step?.minutes);
    return sum + (completedSteps.has(String(step.id || idx)) ? 0 : Math.max(0, Number.isFinite(m) ? m : 0));
  }, 0) : timings;
  React.useEffect(() => {
    if (regenerateFocus.current === null || regeneratingStep !== null) return;
    const index = regenerateFocus.current;
    regenerateFocus.current = null;
    (document.getElementById(id + '-edit-' + index + '-title') || document.getElementById(id + '-regenerate-' + index))?.focus();
  }, [draft, regeneratingStep, regenerateIndex]);
  const defaultsKey = JSON.stringify(detectedDefaults);
  React.useEffect(() => {
    if (busy || saving || JSON.stringify(previousDefaults.current) === defaultsKey) return;
    const previous = previousDefaults.current;
    [[setGoal, 'goal'], [setGrade, 'grade'], [setStandard, 'standard']].forEach(([setValue, key]) => setValue(current => current === previous[key] ? detectedDefaults[key] : current));
    if (inferContext.subject) setSubject(detectedDefaults.subject);
    if (inferContext.topic) setTopic(detectedDefaults.topic);
    previousDefaults.current = detectedDefaults;
    setDefaultsChanged(true);
    refreshDefaultsRecord(revision => revision + 1);
  }, [defaultsKey, busy, saving]);
  React.useEffect(() => {
    if (!draft && restoreEditFocus.current) {
      restoreEditFocus.current = false;
      (editToggle.current || settingsToggle.current || panelToggle.current)?.focus();
    }
  }, [draft]);
  React.useEffect(() => {
    if (draft && focusNewDraft.current && !spokenOnly) {
      focusNewDraft.current = false;
      document.getElementById(id + '-edit-0-title')?.focus();
    }
  }, [!!draft, spokenOnly]);
  React.useEffect(() => {
    if (!deleteCandidate && !deleting && restoreDeleteFocus.current) {
      restoreDeleteFocus.current = false;
      (versionSelect.current || settingsToggle.current || panelToggle.current)?.focus();
    }
  }, [deleteCandidate, deleting]);
  const useCurrentDefaults = () => {
    setGoal(detectedDefaults.goal);
    setGrade(detectedDefaults.grade);
    setSubject(detectedDefaults.subject);
    setTopic(detectedDefaults.topic);
    setInferContext({
      subject: true,
      topic: true
    });
    setStandard(detectedDefaults.standard);
    setDefaultsChanged(false);
  };
  const recoveryValue = {
    schemaVersion: 1,
    scope: draftScope,
    planId,
    settings: {
      goal,
      grade,
      subject,
      topic,
      inferContext,
      scope,
      durationMinutes,
      priorKnowledge,
      standard,
      researchEnabled,
      materialIds
    },
    defaults: previousDefaults.current,
    selectedId,
    draft: draft ? {
      version: draftSnapshot,
      baseline: draftBase,
      steps: draft,
      stepUndo
    } : null
  };
  const recoveryPayload = JSON.stringify(recoveryValue);
  const initialPayload = React.useRef(recoveryPayload);
  const lastWrittenPayload = React.useRef(restored ? recoveryPayload : '');
  const hasSessionWork = !!restored || !!lastWrittenPayload.current || recoveryPayload !== initialPayload.current;
  React.useLayoutEffect(() => {
    if (!hasSessionWork || recoveryPayload === lastWrittenPayload.current) return;
    const status = _ltsWriteSession(recoveryKey, recoveryValue);
    if (!status) lastWrittenPayload.current = recoveryPayload;
    setRecoveryStatus(status);
  }, [recoveryPayload, hasSessionWork, recoveryKey]);
  React.useEffect(() => {
    if (!memoryOnlyGeneration && (!draft || !['unavailable', 'large'].includes(recoveryStatus))) return;
    const protectUnrecoverableWork = event => {
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', protectUnrecoverableWork);
    return () => window.removeEventListener('beforeunload', protectUnrecoverableWork);
  }, [!!draft, recoveryStatus, memoryOnlyGeneration]);
  const versionIds = versions.map(item => String(item.id)).join('|');
  React.useEffect(() => {
    const added = versions.filter(item => !previousVersions.current.includes(String(item.id)));
    previousVersions.current = versions.map(item => String(item.id));
    if (added.length && !draft) {
      setSelectedId(String(added[added.length - 1].id));
      setNotice(tr('added', 'Script added to this plan.'));
      setSettingsExpanded(false);
      // Keep keyboard focus visible when the generation form closes after success.
      settingsToggle.current?.focus();
    }
  }, [versionIds]);
  const toggleMaterial = resourceId => setMaterialIds(previous => previous.includes(resourceId) ? previous.filter(item => item !== resourceId) : previous.concat(resourceId));
  const chooseScope = next => {
    if (next === scope) return;
    setScope(next);
    // Each scope has its own realistic default; the teacher can still edit the minutes afterwards.
    setDurationMinutes(Number(suggested[next]) || (next === 'lesson' ? 45 : 15));
  };
  const generate = async (event, startOver = false) => {
    event?.preventDefault();
    const available = startOver ? canGenerate && (!researchEnabled || canResearch) : canContinueGeneration;
    if (generatingRequest.current || deletingRequest.current || deleting || busy || saving || draft || !available || !formReady) return;
    const owner = ++requestOwner.current;
    generatingRequest.current = true;
    setLocalBusy(true);
    setLocalError('');
    setNotice('');
    try {
      if (startOver) {
        const cleared = await onDiscardTeachingScriptRecovery?.();
        if (cleared?.ok !== true) throw new Error(_ltsText(cleared?.error?.message || cleared?.error) || tr('restart_failed', 'The saved progress could not be cleared. Try again.'));
        if (!mounted.current || owner !== requestOwner.current) return;
      }
      const result = await onGenerateTeachingScript(generationSettings);
      if (result?.ok && mounted.current && owner === requestOwner.current) {
        const resolved = result.version?.inputSnapshot?.settings;
        if (inferContext.subject && subjectOptions.some(([value]) => value === resolved?.subject)) setSubject(resolved.subject);
        if (inferContext.topic && typeof resolved?.topic === 'string') setTopic(resolved.topic);
      }
      if (result?.ok === false && mounted.current && owner === requestOwner.current) setLocalError(_ltsText(result.error?.message || result.error) || tr('generate_failed', 'The script could not be generated. Your lesson plan is still available.'));
    } catch (failure) {
      if (mounted.current && owner === requestOwner.current) setLocalError(_ltsText(failure?.message) || tr('generate_failed', 'The script could not be generated. Your lesson plan is still available.'));
    } finally {
      if (mounted.current && owner === requestOwner.current) {
        generatingRequest.current = false;
        setLocalBusy(false);
        refreshGenerationRecovery(revision => revision + 1);
      }
    }
  };
  const cancel = () => {
    requestOwner.current += 1;
    generatingRequest.current = false;
    setLocalBusy(false);
    setRegeneratingStep(null);
    setLocalError('');
    if (typeof onCancelTeachingScript === 'function') onCancelTeachingScript(plan.id);
    setNotice(regeneratingStep !== null ? tr('step_cancelled', 'Step regeneration cancelled. Your script is unchanged.') : tr('cancelled', 'Generation cancelled. Completed sections are kept so you can resume.'));
    if (regeneratingStep !== null) {
      regenerateFocus.current = regeneratingStep;
      return;
    }
    (expanded ? settingsToggle.current : panelToggle.current)?.focus();
  };
  const regenerateStep = async index => {
    if (generatingRequest.current || savingRequest.current || deletingRequest.current || !version || !canonicalVersion || !steps[index] || busy || saving || deleting || regenerationIssue(index) || staleDraft || !canGenerate || typeof onRegenerateTeachingStep !== 'function') return;
    const owner = ++requestOwner.current,
      baseline = draft ? draftBase : JSON.stringify(sourceSteps),
      versionId = String(version.id);
    const currentSteps = JSON.parse(JSON.stringify(steps)),
      target = currentSteps[index];
    const snapshot = JSON.parse(JSON.stringify(draftSnapshot || version));
    generatingRequest.current = true;
    setLocalBusy(true);
    setRegeneratingStep(index);
    setConfirmDiscard(false);
    setDeleteCandidate(null);
    setLocalError('');
    setNotice('');
    try {
      const result = await onRegenerateTeachingStep(plan.id, version.id, target.id, {
        steps: currentSteps.map(step => ({
          ...step,
          minutes: Number(step.minutes)
        })),
        instruction: regenerateInstruction.trim().slice(0, 2000),
        expectedSteps: JSON.parse(baseline, function (k, v) {
          return k === '__proto__' || k === 'constructor' || k === 'prototype' ? undefined : v;
        })
      });
      if (!mounted.current || owner !== requestOwner.current) return;
      if (latestVersion.current.id !== versionId || latestVersion.current.baseline !== baseline) throw new Error(tr('step_stale', 'This saved version changed while the step was being generated. Your existing edits are still here.'));
      if (result?.ok !== true) throw new Error(_ltsText(result?.error?.message || result?.error) || tr('step_failed', 'This step could not be regenerated. Your existing wording is still here.'));
      const replacement = result.step;
      if (!_ltsSessionSteps([replacement]) || replacement.id !== target.id || replacement.phase !== (target.phase || '') || Number(replacement.minutes) !== Number(target.minutes) || replacement.title.trim().length < 2 || replacement.title.trim().length > 240 || _LTS_TEXT_FIELDS.some(key => replacement[key].trim().length < (key === 'teacherSays' ? 60 : 12) || replacement[key].length > 16000)) {
        throw new Error(tr('step_invalid', 'The replacement step was incomplete. Your existing wording is still here.'));
      }
      setDraft(currentSteps.map((step, offset) => offset === index ? {
        ...replacement,
        minutes: Number(target.minutes)
      } : step));
      setStepUndo(previous => previous.filter(entry => entry.stepId !== target.id).concat({
        stepId: target.id,
        previous: target
      }));
      setDraftSnapshot(snapshot);
      setDraftBase(baseline);
      setDraftVersionId(versionId);
      setRegenerateIndex(null);
      setRegenerateInstruction('');
      setShowRecoveryNotice(false);
      regenerateFocus.current = index;
      setNotice(tr('step_ready', 'Replacement step added to your unsaved draft. Review it, then save or discard your edits.'));
    } catch (failure) {
      if (mounted.current && owner === requestOwner.current) setLocalError(_ltsText(failure?.message) || tr('step_failed', 'This step could not be regenerated. Your existing wording is still here.'));
    } finally {
      if (mounted.current && owner === requestOwner.current) {
        generatingRequest.current = false;
        setLocalBusy(false);
        setRegeneratingStep(null);
      }
    }
  };
  // quiet === true: opened by the lesson plan's Edit toggle, so focus stays on that button.
  const edit = quiet => {
    if (!version || busy || saving || deleting) return;
    setConfirmDiscard(false);
    setDeleteCandidate(null);
    focusNewDraft.current = quiet !== true;
    setDraft(JSON.parse(JSON.stringify(sourceSteps)));
    setStepUndo([]);
    setDraftSnapshot(JSON.parse(JSON.stringify(version)));
    setDraftBase(JSON.stringify(sourceSteps));
    setDraftVersionId(String(version.id));
    setShowRecoveryNotice(false);
    setLocalError('');
    setNotice('');
  };
  const updateStep = (index, key, value) => {
    if (generatingRequest.current || savingRequest.current) return;
    setConfirmDiscard(false);
    // Editing this step accepts its last change, so Undo never erases newer teacher wording.
    setStepUndo(previous => previous.filter(entry => entry.stepId !== steps[index]?.id));
    setDraft(previous => previous.map((step, offset) => offset === index ? {
      ...step,
      [key]: value
    } : step));
  };
  const restoreSavedStep = index => {
    if (generatingRequest.current || savingRequest.current || deletingRequest.current || busy || saving || deleting || staleDraft || !draft || !canonicalVersion || !stepChanged(index)) return;
    const target = steps[index],
      saved = sourceSteps[index];
    if (!_ltsSessionSteps([target]) || !_ltsSessionSteps([saved]) || (target.phase || '') !== (saved.phase || '')) return;
    setDraft(previous => previous.map((step, offset) => offset === index ? JSON.parse(JSON.stringify(saved)) : step));
    setStepUndo(previous => previous.filter(entry => entry.stepId !== target.id).concat({
      stepId: target.id,
      kind: 'restore',
      previous: JSON.parse(JSON.stringify(target))
    }));
    setRegenerateIndex(null);
    setRegenerateInstruction('');
    setConfirmDiscard(false);
    setLocalError('');
    regenerateFocus.current = index;
    setNotice(tr('step_restored', 'Restored this step to its saved wording and minutes in your draft. Your other edits are still here. Review the timing before saving.'));
  };
  const undoStepChange = index => {
    if (generatingRequest.current || savingRequest.current || deletingRequest.current || busy || saving || deleting || staleDraft || !draft || !canonicalVersion) return;
    const target = steps[index],
      entry = stepUndo.find(item => item.stepId === target?.id);
    if (!entry || !_ltsSessionStepUndo([entry], steps)) return;
    setDraft(previous => previous.map((step, offset) => offset === index ? JSON.parse(JSON.stringify(entry.previous)) : step));
    setStepUndo(previous => previous.filter(item => item.stepId !== target.id));
    setRegenerateIndex(null);
    setRegenerateInstruction('');
    setConfirmDiscard(false);
    setLocalError('');
    regenerateFocus.current = index;
    setNotice(entry.kind === 'restore' ? tr('step_restore_undone', 'Undid the step restore. Your previous wording and minutes are back, and your other edits are still here.') : tr('step_undone', 'Restored this step to its wording before the replacement. Your other edits are still here.'));
  };
  const discardEdits = quiet => {
    if (saving || busy || generatingRequest.current) return;
    setRegenerateIndex(null);
    setRegenerateInstruction('');
    setStepUndo([]);
    setConfirmDiscard(false);
    restoreEditFocus.current = quiet !== true;
    setDraft(null);
    setDraftSnapshot(null);
    setDraftBase('');
    setDraftVersionId('');
    setShowRecoveryNotice(false);
    setLocalError('');
  };
  const keepEditing = () => {
    setConfirmDiscard(false);
    scheduleFocus(() => {
      if (discardToggle.current?.isConnected) discardToggle.current.focus();
    });
  };
  // Resolves true once the edits are in the plan; quiet keeps focus on the plan's Done button.
  const saveOwner = React.useRef(0);
  const saveEdits = async quiet => {
    if (generatingRequest.current || busy || savingRequest.current || !draft || !version || saving || staleDraft || invalidTiming || invalidDraftText || invalidDraftLength || typeof onUpdateTeachingScript !== 'function') return false;
    const owner = ++saveOwner.current;
    savingRequest.current = true;
    setConfirmDiscard(false);
    setSaving(true);
    setLocalError('');
    setNotice('');
    const submittedDraft = {
      version: draftSnapshot,
      baseline: draftBase,
      steps: draft
    };
    try {
      const result = await onUpdateTeachingScript(plan.id, version.id, draft.map(step => ({
        ...step,
        minutes: Number(step.minutes)
      })), JSON.parse(draftBase, function (k, v) {
        return k === '__proto__' || k === 'constructor' || k === 'prototype' ? undefined : v;
      }));
      if (result?.ok === true) {
        const clearStatus = _ltsClearSubmittedDraft(recoveryKey, draftScope, planId, submittedDraft);
        if (mounted.current && clearStatus) setRecoveryStatus(clearStatus);
      }
      if (!mounted.current || owner !== saveOwner.current) return result?.ok === true;
      if (result?.ok !== true) {
        setLocalError(_ltsText(result?.error?.message || result?.error) || (result === false || result?.ok === false ? tr('save_failed', 'Edits could not be added to the plan. Your draft is still here.') : tr('save_unconfirmed', 'Saving could not be confirmed. Your draft is still here. Try saving again.')));
        return false;
      }
      restoreEditFocus.current = quiet !== true;
      setStepUndo([]);
      setDraft(null);
      setDraftSnapshot(null);
      setDraftBase('');
      setDraftVersionId('');
      setShowRecoveryNotice(false);
      setNotice(tr('edits_added', 'Script edits added to this plan.'));
      return true;
    } catch (failure) {
      if (mounted.current && owner === saveOwner.current) setLocalError(_ltsText(failure?.message) || tr('save_failed', 'Edits could not be added to the plan. Your draft is still here.'));
      return false;
    } finally {
      if (owner === saveOwner.current) {
        savingRequest.current = false;
        if (mounted.current) setSaving(false);
      }
    }
  };
  // Inside a lesson plan, the plan's Edit/Done toggle drives the script: Edit opens a draft
  // (no focus jump), Done saves a changed draft or drops an unchanged one.
  const planBridged = typeof props.planEditing === 'boolean';
  React.useEffect(() => {
    if (!planBridged) return;
    if (props.planEditing) {
      if (!draft && version && !busy && !saving && !deleting && typeof onUpdateTeachingScript === 'function') {
        setExpanded(true);
        edit(true);
      }
    } else if (draft && !draftChanged && !saving) discardEdits(true);
  }, [planBridged, props.planEditing, version?.id, busy]);
  React.useEffect(() => {
    const bridge = props.planEditBridge;
    if (!planBridged || !bridge) return undefined;
    const finish = async () => {
      if (!draft) return true;
      if (!draftChanged && !staleDraft) {
        discardEdits(true);
        return true;
      }
      if (!(staleDraft || invalidTiming || invalidDraftText || invalidDraftLength)) return saveEdits(true);
      setExpanded(true);
      setNotice(tr('finish_blocked', 'Your teaching script edits need attention before you finish editing.'));
      scheduleFocus(() => {
        if (editActions.current?.isConnected) {
          editActions.current.scrollIntoView?.({
            block: 'start'
          });
          editActions.current.focus();
        }
      });
      return false;
    };
    bridge.current = finish;
    return () => {
      if (bridge.current === finish) bridge.current = null;
    };
  });
  const exportText = async kind => {
    const runtime = typeof window !== 'undefined' ? window.AlloModules?.LessonTeachingScript : null;
    if (!version || !draft && kind !== 'copy' && kind !== 'html' && typeof runtime?.toPlainText !== 'function') {
      setLocalError(tr('export_unavailable', 'Text export is still loading. Please try again.'));
      return;
    }
    const exportVersion = draft ? {
      ...version,
      steps: draft
    } : version;
    try {
      const text = draft ? draftText() : typeof runtime?.toPlainText === 'function' ? runtime.toPlainText(exportVersion) : _ltsBuildPlainText(exportVersion);
      if (typeof text !== 'string' || !text.trim()) throw new Error(tr('export_incomplete', 'This script could not be exported because its saved data or draft is incomplete. Review the script fields and try again.'));
      if (kind === 'copy') {
        let copied = false;
        if (typeof window !== 'undefined' && typeof window.alloCopyText === 'function') {
          try {
            copied = !!(await window.alloCopyText(text));
          } catch (_) {
            copied = false;
          }
        }
        if (!copied && typeof navigator !== 'undefined' && typeof navigator.clipboard?.writeText === 'function') {
          try {
            await navigator.clipboard.writeText(text);
            copied = true;
          } catch (_) {
            copied = false;
          }
        }
        if (!copied && typeof document !== 'undefined' && document.body) {
          const area = document.createElement('textarea');
          area.value = text;
          area.setAttribute('readonly', '');
          area.setAttribute('aria-hidden', 'true');
          area.tabIndex = -1;
          area.style.cssText = 'position:fixed;left:-9999px;top:-9999px;opacity:0;pointer-events:none';
          document.body.appendChild(area);
          try {
            area.select();
            copied = typeof document.execCommand === 'function' && !!document.execCommand('copy');
          } catch (_) {
            copied = false;
          } finally {
            area.remove();
          }
        }
        if (!copied) throw new Error(tr('copy_unavailable', 'Copy is unavailable here. Download the text instead.'));
        if (mounted.current) {
          const copiedMsg = tr('copied', 'Script text copied.');
          setScriptCopied(true);
          setNotice(copiedMsg);
          try {
            if (typeof props.announceToSR === 'function') props.announceToSR(copiedMsg);else if (typeof window !== 'undefined' && typeof window.announceToScreenReader === 'function') window.announceToScreenReader(copiedMsg);
          } catch (_) {}
          try {
            const toastFn = typeof props.addToast === 'function' ? props.addToast : typeof window !== 'undefined' && typeof window.__alloAddToast === 'function' ? window.__alloAddToast : null;
            if (toastFn) toastFn(tr('copied_toast', 'Copied teaching script to clipboard.'), 'success');
          } catch (_) {}
          if (scriptCopyTimerRef.current) clearTimeout(scriptCopyTimerRef.current);
          scriptCopyTimerRef.current = setTimeout(() => {
            scriptCopyTimerRef.current = null;
            if (mounted.current) setScriptCopied(false);
          }, 2000);
        }
      } else if (kind === 'print') {
        const escapeHtml = value => String(value == null ? '' : value).replace(/[&<>"']/g, char => ({
          '&': '&amp;',
          '<': '&lt;',
          '>': '&gt;',
          '"': '&quot;',
          "'": '&#39;'
        })[char]);
        const sanitizeHtml = rawHtml => {
          const s = String(rawHtml == null ? '' : rawHtml);
          if (!s) return '';
          if (typeof window !== 'undefined' && typeof window.sanitizeHtml === 'function') {
            try {
              return String(window.sanitizeHtml(s) || '');
            } catch (_) {}
          }
          if (typeof DOMParser !== 'undefined') {
            try {
              const doc = new DOMParser().parseFromString('<!DOCTYPE html><body>' + s + '</body>', 'text/html');
              doc.body.querySelectorAll('script,style,iframe,frame,frameset,object,embed,form,link,meta,base,noscript,template,svg,math,foreignObject').forEach(node => node.remove());
              doc.body.querySelectorAll('*').forEach(el => {
                Array.from(el.attributes || []).forEach(attr => {
                  const name = attr.name.toLowerCase();
                  const compact = String(attr.value || '').replace(/[\u0000-\u0020\u007f-\u00a0]+/g, '').toLowerCase();
                  const isUrlAttr = /^(?:href|xlink:href|src|action|formaction|data|poster|background|cite|lowsrc|dynsrc)$/.test(name);
                  const safeDataImg = name === 'src' && /^data:image\/(?:png|jpeg|jpg|gif|webp);base64,/i.test(compact);
                  if (name.startsWith('on') || name === 'srcdoc' || name === 'srcset' || name === 'autofocus' || name === 'formaction' || name === 'action') el.removeAttribute(attr.name);else if (isUrlAttr && (/^(?:javascript|vbscript):/.test(compact) || compact.startsWith('data:') && !safeDataImg)) el.removeAttribute(attr.name);else if (name === 'style' && /(?:@import|expression\s*\(|javascript:|vbscript:|url\s*\()/i.test(String(attr.value || ''))) el.removeAttribute(attr.name);
                });
              });
              return doc.body.innerHTML;
            } catch (_) {}
          }
          return escapeHtml(s);
        };
        const safePrintTitle = _ltsText(version.title) || tr('title', 'Teaching script');
        const printLang = _ltsResolveLangTag(version?.inputSnapshot?.settings?.language || typeof document !== 'undefined' && document.documentElement?.lang);
        const isPrintRtl = _ltsIsRtl(printLang, text);
        const _bpApi = typeof window !== 'undefined' && window.AlloModules && window.AlloModules.BrandProfile || null;
        const _bp = _bpApi && typeof _bpApi.getActiveBrandProfile === 'function' ? _bpApi.getActiveBrandProfile() : null;
        const _brandHeader = _bp && _bpApi && typeof _bpApi.brandProfileToHeaderHTML === 'function' ? _bpApi.brandProfileToHeaderHTML(_bp) : '';
        const _brandFooter = _bp && _bpApi && typeof _bpApi.brandProfileToFooterHTML === 'function' ? _bpApi.brandProfileToFooterHTML(_bp) : '';
        const printHeading = tr('print_title', 'Full teaching script');
        const printHtml = '<!doctype html><html lang="' + escapeHtml(printLang || 'en') + '" dir="' + (isPrintRtl ? 'rtl' : 'ltr') + '"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; img-src data:; base-uri \'none\'; form-action \'none\'; object-src \'none\'; connect-src \'none\';"><meta name="referrer" content="no-referrer"><meta name="viewport" content="width=device-width, initial-scale=1"><title>' + escapeHtml(safePrintTitle) + '</title><style>:root{color-scheme:light;-webkit-print-color-adjust:exact;print-color-adjust:exact}*{box-sizing:border-box}body{font:16px/1.55 system-ui,sans-serif;color:#111;background:#fff;margin:0;padding:24px}main{max-width:50rem;margin:auto}h1{font-size:24px}pre{font:inherit;white-space:pre-wrap;overflow-wrap:anywhere}@page{margin:18mm}@media print{:root{color-scheme:light}body{background:#fff!important;color:#111!important;padding:0}main{max-width:none}}</style></head><body>' + sanitizeHtml(_brandHeader) + '<main><h1>' + escapeHtml(printHeading) + '</h1><pre dir="auto">' + escapeHtml(text) + '</pre></main>' + sanitizeHtml(_brandFooter) + '</body></html>';
        const popup = window.open('', '_blank', 'width=850,height=800');
        if (popup) {
          try {
            popup.opener = null;
          } catch (_) {}
          popup.document.write('<!doctype html><html lang="' + escapeHtml(printLang || 'en') + '" dir="' + (isPrintRtl ? 'rtl' : 'ltr') + '">' + '<head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; img-src data:; base-uri \'none\'; form-action \'none\'; object-src \'none\'; connect-src \'none\';"><meta name="referrer" content="no-referrer"><meta name="viewport" content="width=device-width, initial-scale=1"><title>' + escapeHtml(safePrintTitle) + '</title>' + '<style>:root{color-scheme:light;-webkit-print-color-adjust:exact;print-color-adjust:exact}*{box-sizing:border-box}body{font:16px/1.55 system-ui,sans-serif;color:#111;background:#fff;margin:0;padding:24px}main{max-width:50rem;margin:auto}h1{font-size:24px}pre{font:inherit;white-space:pre-wrap;overflow-wrap:anywhere}@page{margin:18mm}@media print{:root{color-scheme:light}body{background:#fff!important;color:#111!important;padding:0}main{max-width:none}}</style>' + '</head><body>' + sanitizeHtml(_brandHeader) + '<main><h1>' + escapeHtml(printHeading) + '</h1><pre dir="auto">' + escapeHtml(text) + '</pre></main>' + sanitizeHtml(_brandFooter) + '</body></html>');
          popup.document.close();
          try {
            popup.focus();
            popup.print();
          } catch (_) {}
          if (mounted.current) setNotice(tr('print_opened', 'The script print view is open.'));
        } else {
          let framed = false;
          try {
            const frame = document.createElement('iframe');
            frame.setAttribute('aria-hidden', 'true');
            frame.style.cssText = 'position:fixed;width:0;height:0;border:0;opacity:0;pointer-events:none';
            frame.srcdoc = printHtml;
            document.body.appendChild(frame);
            frame.onload = () => {
              try {
                frame.contentWindow.focus();
                frame.contentWindow.print();
              } catch (_) {}
              setTimeout(() => {
                try {
                  if (frame.parentNode) frame.parentNode.removeChild(frame);
                } catch (_) {}
              }, 2000);
            };
            framed = true;
          } catch (_) {}
          if (!framed) {
            const url = URL.createObjectURL(new Blob([printHtml], {
              type: 'text/html;charset=utf-8'
            }));
            const link = document.createElement('a');
            link.href = url;
            link.download = 'teaching-script-print.html';
            document.body.appendChild(link);
            try {
              link.click();
            } finally {
              link.remove();
            }
            setTimeout(() => {
              try {
                URL.revokeObjectURL(url);
              } catch (_) {}
            }, 1500);
          }
          if (mounted.current) setNotice(tr('print_opened', 'The script print view is open.'));
        }
      } else if (kind === 'html') {
        const activeTheme = typeof document !== 'undefined' && (typeof window !== 'undefined' && window.__alloActiveReadingTheme && window.__alloActiveReadingTheme() || document.documentElement?.getAttribute('data-reading-theme')) || (typeof document !== 'undefined' && (document.body?.classList?.contains('theme-contrast') || document.documentElement?.classList?.contains('theme-contrast')) ? 'highContrast' : typeof document !== 'undefined' && (document.body?.classList?.contains('theme-dark') || document.documentElement?.classList?.contains('theme-dark') || document.documentElement?.classList?.contains('dark')) ? 'dark' : 'default');
        const html = _ltsBuildScriptHtml(exportVersion, {
          isDraft: !!draft,
          readingTheme: activeTheme
        });
        const url = URL.createObjectURL(new Blob([html], {
          type: 'text/html;charset=utf-8'
        }));
        const timer = setTimeout(() => {
          try {
            URL.revokeObjectURL(url);
          } catch (_) {}
          downloads.current.delete(url);
        }, 1500);
        downloads.current.set(url, timer);
        const link = document.createElement('a');
        const safeFileBase = _ltsText(version.title).replace(/[^\p{L}\p{N} _-]/gu, '').trim().slice(0, 100) || 'teaching-script';
        link.href = url;
        link.download = safeFileBase + (draft ? '-draft' : '') + '.html';
        document.body.appendChild(link);
        try {
          link.click();
        } finally {
          link.remove();
        }
        if (mounted.current) setNotice(tr('html_downloaded', 'Printable HTML script downloaded.'));
      } else {
        const url = URL.createObjectURL(new Blob([text], {
          type: 'text/plain;charset=utf-8'
        }));
        const timer = setTimeout(() => {
          try {
            URL.revokeObjectURL(url);
          } catch (_) {}
          downloads.current.delete(url);
        }, 1500);
        downloads.current.set(url, timer);
        const link = document.createElement('a');
        const safeFileBase = _ltsText(version.title).replace(/[^\p{L}\p{N} _-]/gu, '').trim().slice(0, 100) || 'teaching-script';
        link.href = url;
        link.download = safeFileBase + (draft ? '-draft' : '') + '.txt';
        document.body.appendChild(link);
        try {
          link.click();
        } finally {
          link.remove();
        }
        setNotice(tr('downloaded', 'Script text downloaded.'));
      }
      if (mounted.current) setLocalError('');
    } catch (failure) {
      if (mounted.current) setLocalError(_ltsText(failure?.message) || tr('export_failed', 'The script could not be exported. Please try again.'));
    }
  };
  const keepVersion = () => {
    if (deletingRequest.current) return;
    setDeleteCandidate(null);
    scheduleFocus(() => {
      if (deleteToggle.current?.isConnected) deleteToggle.current.focus();
    });
  };
  const deleteScript = async () => {
    if (deletingRequest.current || !deleteCandidate || deleting || draft || busy || saving || typeof props.onDeleteTeachingScript !== 'function') return;
    deletingRequest.current = true;
    setDeleting(true);
    setLocalError('');
    setNotice('');
    try {
      const result = await props.onDeleteTeachingScript(plan.id, deleteCandidate.id, deleteCandidate);
      if (!mounted.current) return;
      if (result?.ok !== true) {
        setLocalError(_ltsText(result?.error?.message || result?.error) || (result === false || result?.ok === false ? tr('delete_failed', 'The version could not be deleted. Try again.') : tr('delete_unconfirmed', 'Deletion could not be confirmed. Review this version and try again.')));
        return;
      }
      restoreDeleteFocus.current = true;
      setDeleteCandidate(null);
      setNotice(tr('version_deleted', 'Script version and its saved audio deleted.'));
    } catch (error) {
      if (mounted.current) setLocalError(_ltsText(error?.message || error) || tr('delete_failed', 'The version could not be deleted. Try again.'));
    } finally {
      deletingRequest.current = false;
      if (mounted.current) setDeleting(false);
    }
  };
  const fieldClass = 'min-h-11 w-full rounded-lg border border-slate-400 bg-white px-3 py-2 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-1 disabled:bg-slate-100';
  const buttonClass = 'min-h-11 rounded-lg border border-indigo-600 px-3 py-2 text-sm font-bold text-indigo-900 hover:bg-indigo-50 transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-1 disabled:opacity-50';
  const stepFields = [['teacherSays', tr('teacher_says', 'Teacher says')], ['studentDoes', tr('student_does', 'Learners do')], ['checkQuestion', tr('check_question', 'Check for understanding')], ['possibleResponse', tr('possible_response', 'Possible learner response')], ['ifStruggling', tr('if_struggling', 'If learners need support (likely misconception)')], ['ifReady', tr('if_ready', 'If learners are ready to go further')]];
  const fieldIssue = (step, key) => {
    if (key === 'minutes') return Number.isInteger(Number(step.minutes)) && Number(step.minutes) >= 1 && Number(step.minutes) <= versionRules.maxStepMinutes ? '' : tr('field_minutes', 'Use whole minutes from 1 to {max}.').replace('{max}', String(versionRules.maxStepMinutes));
    const length = _ltsText(step[key]).trim().length;
    const min = key === 'title' ? 2 : key === 'teacherSays' ? 60 : 12,
      max = key === 'title' ? 240 : 16000;
    return length < min || length > max ? tr('field_length', 'Use {min}–{max} characters; currently {count}.').replace('{min}', String(min)).replace('{max}', String(max)).replace('{count}', String(length)) : '';
  };
  const editFieldProps = (step, index, key) => ({
    id: id + '-edit-' + index + '-' + key,
    'aria-invalid': !!fieldIssue(step, key),
    'aria-describedby': fieldIssue(step, key) ? id + '-edit-' + index + '-' + key + '-error' : undefined
  });
  const editFieldError = (step, index, key) => fieldIssue(step, key) ? /*#__PURE__*/React.createElement("span", {
    id: id + '-edit-' + index + '-' + key + '-error',
    className: "mt-1 block text-sm font-normal text-red-900"
  }, fieldIssue(step, key)) : null;
  const focusEditIssue = () => {
    const list = document.getElementById(id + '-steps');
    (list?.querySelector('[aria-invalid="true"]') || document.getElementById(id + '-edit-0-minutes'))?.focus();
  };
  const jumpToStep = value => {
    if (value === '') return;
    const index = Number(value);
    if (!Number.isInteger(index) || index < 0 || index >= steps.length) return;
    setActiveStepIdx(index);
    const target = document.getElementById(id + '-script-step-' + index);
    const reduce = typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    target?.scrollIntoView?.({
      behavior: reduce ? 'auto' : 'smooth',
      block: 'start'
    });
    target?.querySelector('[data-script-step-heading], input')?.focus();
    const stepItem = steps[index];
    const stepMsg = tr('step_jumped_sr', 'Step {n} of {total}: {title}', {
      n: index + 1,
      total: steps.length,
      title: _ltsText(stepItem?.title) || 'Step ' + (index + 1)
    });
    setStepNavNotice(stepMsg);
    try {
      if (typeof props.announceToSR === 'function') props.announceToSR(stepMsg);else if (typeof window !== 'undefined' && typeof window.announceToScreenReader === 'function') window.announceToScreenReader(stepMsg);
    } catch (_) {}
  };
  stepNavRef.current = {
    activeIdx: activeStepIdx,
    count: steps.length,
    jump: jumpToStep
  };
  React.useEffect(() => {
    if (!expanded || !version || spokenOnly || steps.length < 2 || typeof window === 'undefined' || typeof window.addEventListener !== 'function') return undefined;
    const onScriptStepNavKeyDown = event => {
      if (!event || event.defaultPrevented || !event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229 || event.nativeEvent?.keyCode === 229) return;
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight' && event.key !== 'PageDown' && event.key !== 'PageUp' && event.key !== 'Home' && event.key !== 'End') return;
      const isEditableOrDialog = node => {
        if (!node || typeof node !== 'object') return false;
        const tag = String(node.tagName || '').toUpperCase();
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
        if (node.isContentEditable || typeof node.getAttribute === 'function' && node.getAttribute('contenteditable') === 'true') return true;
        if (typeof node.closest === 'function' && node.closest('[contenteditable="true"], [role="dialog"], [role="alertdialog"], dialog[open]')) return true;
        return false;
      };
      if (isEditableOrDialog(event.target) || typeof document !== 'undefined' && isEditableOrDialog(document.activeElement)) return;
      if (panelRef.current && typeof panelRef.current.closest === 'function' && panelRef.current.closest('[aria-hidden="true"], [hidden]')) return;
      if (typeof document !== 'undefined' && typeof document.querySelectorAll === 'function') {
        const dialogs = document.querySelectorAll('[role="dialog"], [role="alertdialog"], dialog[open]');
        for (let di = 0; di < dialogs.length; di++) {
          const dlg = dialogs[di];
          if (!dlg || dlg.hidden || dlg.getAttribute('aria-hidden') === 'true') continue;
          if (dlg.style && (dlg.style.display === 'none' || dlg.style.visibility === 'hidden')) continue;
          if (typeof dlg.closest === 'function' && dlg.closest('[aria-hidden="true"], [hidden]')) continue;
          if (!panelRef.current || !dlg.contains(panelRef.current)) return;
        }
      }
      const st = stepNavRef.current;
      if (!st || st.count < 2 || typeof st.jump !== 'function') return;
      let currentIdx = st.activeIdx;
      if (typeof document !== 'undefined' && document.activeElement && typeof document.activeElement.closest === 'function') {
        const li = document.activeElement.closest('[data-teaching-step]');
        if (li && panelRef.current && panelRef.current.contains(li)) {
          const items = Array.from(panelRef.current.querySelectorAll('[data-teaching-step]'));
          const focusedIdx = items.indexOf(li);
          if (focusedIdx >= 0) currentIdx = focusedIdx;
        }
      }
      event.preventDefault();
      const nextIdx = event.key === 'Home' ? 0 : event.key === 'End' ? st.count - 1 : event.key === 'ArrowRight' || event.key === 'PageDown' ? currentIdx < 0 ? 0 : Math.min(st.count - 1, currentIdx + 1) : currentIdx <= 0 ? 0 : currentIdx - 1;
      st.jump(nextIdx);
    };
    window.addEventListener('keydown', onScriptStepNavKeyDown);
    return () => window.removeEventListener('keydown', onScriptStepNavKeyDown);
  }, [expanded, !!version, spokenOnly, steps.length]);
  const materialName = resourceId => {
    const recorded = version?.inputSnapshot?.materialTitles?.find?.(item => String(item?.id) === String(resourceId));
    const current = materials.filter(item => String(item.id) === String(resourceId));
    return _ltsText(recorded?.title) || (current.length === 1 ? _ltsText(current[0].title || current[0].data?.title) : '') || String(resourceId);
  };
  const draftText = () => {
    const snapshot = draftSnapshot || version;
    const settings = snapshot?.inputSnapshot?.settings || {};
    const lines = [tr('draft_export_label', 'UNSAVED DRAFT — not validated'), tr('draft_export_hint', 'This text includes unfinished edits. It does not update the saved script.'), _ltsText(snapshot?.title), scopeLabel(snapshot) + ' · ' + _ltsText(snapshot?.durationMinutes) + ' ' + tr('minutes', 'minutes')];
    [['goal', tr('goal', 'Learning goal')], ['priorKnowledge', tr('prior', 'Relevant prior learning')], ['standard', tr('standard', 'Standard or target')], ['language', tr('language', 'Script language:').replace(/[:：]\s*$/, '')]].forEach(([key, label]) => {
      if (_ltsText(settings[key])) lines.push(label + ': ' + _ltsText(settings[key]));
    });
    (draft || []).forEach((step, index) => {
      lines.push('', index + 1 + '. ' + _ltsText(step.title) + (step.phase ? ' · ' + (phaseLabel(step.phase) || _ltsText(step.phase)) : ''), tr('step_minutes', 'Minutes') + ': ' + _ltsText(step.minutes));
      stepFields.forEach(([key, label]) => lines.push(label + ': ' + _ltsText(step[key])));
      if (Array.isArray(step.resourceIds) && step.resourceIds.length) lines.push(tr('step_materials', 'Lesson resources:') + ' ' + step.resourceIds.map(resourceId => {
        const recorded = snapshot?.inputSnapshot?.materialTitles?.find?.(item => String(item?.id) === String(resourceId));
        return _ltsText(recorded?.title) || String(resourceId);
      }).join('; '));
      if (Array.isArray(step.recommendationIds) && step.recommendationIds.length) lines.push(tr('draft_recommendations', 'Teaching guidance IDs:') + ' ' + step.recommendationIds.map(String).join('; '));
    });
    lines.push('', tr('sources', 'Teaching sources and evidence'));
    (Array.isArray(snapshot?.sources) ? snapshot.sources : []).forEach(source => {
      if (!source || typeof source !== 'object') return;
      lines.push([_ltsText(source.id), _ltsText(source.title), _ltsSafeUrl(source.url), _ltsText(source.author), _ltsText(source.scope)].filter(Boolean).join(' · '));
      (Array.isArray(source.recommendations) ? source.recommendations : []).forEach(rec => {
        if (rec && typeof rec === 'object') lines.push([_ltsText(rec.id), _ltsText(rec.text), _ltsLocator(rec.locator)].filter(Boolean).join(' · '));
      });
    });
    (Array.isArray(snapshot?.warnings) ? snapshot.warnings : []).forEach(warning => lines.push(_ltsText(warning)));
    return lines.join('\n');
  };
  const researchLabels = {
    off: tr('research_off', 'Research turned off'),
    disabled: tr('research_off', 'Research turned off'),
    unavailable: tr('research_unavailable_status', 'Live research unavailable'),
    curated: tr('research_curated', 'Curated teaching guidance'),
    fresh: tr('research_fresh', 'Research sources retrieved'),
    completed: tr('research_fresh', 'Research sources retrieved'),
    researched: tr('research_fresh', 'Research sources retrieved'),
    retrieved: tr('research_fresh', 'Research sources retrieved')
  };
  const phaseLabel = phase => phase && Object.prototype.hasOwnProperty.call(_LTS_PHASES, phase) ? tr('phase_' + phase, _LTS_PHASES[phase]) : '';
  const detectedNote = [defaultSettings.subjectDetected ? tr('context_subject_detected', 'Subject detected from the saved plan') : tr('context_subject_ai', 'Subject could not be detected yet; AI will identify it when you generate'), defaultSettings.gradeSource === 'plan' ? tr('context_grade_plan', 'Grade from the saved plan') : tr('context_grade_missing', 'The saved plan has no grade; choose one below'), Array.isArray(defaultSettings.phases) && defaultSettings.phases.length ? tr('context_phases', 'Plan phases:') + ' ' + defaultSettings.phases.map(phaseLabel).filter(Boolean).join(', ') : ''].filter(Boolean);
  const stageMap = {
    context: tr('progress_context', 'Identifying the lesson subject and topic…'),
    research: tr('progress_research', 'Finding research for this lesson…'),
    generating: tr('progress_generating', 'Writing the teaching script…'),
    validating: tr('progress_validating', 'Checking and improving the script…'),
    ready: tr('progress_saving', 'Adding the completed script to this lesson…'),
    regeneratingStep: tr('progress_step', 'Writing the replacement step…'),
    chunking: tr('progress_chunking', 'Writing the script in smaller sections…') + (Number.isInteger(hostRun.totalChunks) && hostRun.totalChunks > 0 ? ' ' + Math.min(hostRun.totalChunks, Math.max(0, Number(hostRun.completedChunks) || 0)) + '/' + hostRun.totalChunks : '')
  };
  const stageKey = regeneratingStep !== null ? 'regeneratingStep' : hostRun.stage;
  const progressLabel = (stageKey && Object.prototype.hasOwnProperty.call(stageMap, stageKey) ? stageMap[stageKey] : '') || _ltsText(hostRun.stage) || tr('generating', 'Preparing the teaching script…');
  if (spokenOnly && version) return /*#__PURE__*/React.createElement(LessonSpokenDirections, {
    key: JSON.stringify([version.id, runtime?.spokenSegments?.({
      ...version,
      steps
    }), !!draft, props.audioProfile, version.inputSnapshot?.settings?.language, plan.config?.language]),
    initialStepIndex: spokenPosition?.versionId === String(version.id) ? spokenPosition.index : 0,
    onStepChange: index => setSpokenPosition({
      versionId: String(version.id),
      index
    }),
    planId: planId,
    version: {
      ...version,
      steps
    },
    draft: !!draft,
    createAudio: props.createTeachingScriptAudio,
    t: props.t,
    audioVoice: props.audioVoice,
    audioSpeed: props.audioSpeed,
    audioLanguage: version.inputSnapshot?.settings?.language || plan.config?.language || defaultSettings.language,
    onOpenVoiceSettings: props.onOpenVoiceSettings,
    onBack: () => {
      setSpokenOnly(false);
      scheduleFocus(() => {
        if (spokenToggle.current?.isConnected) spokenToggle.current.focus();
      });
    }
  });
  return /*#__PURE__*/React.createElement("section", {
    ref: panelRef,
    className: "rounded-xl border border-indigo-200 bg-white shadow-sm",
    "aria-labelledby": id + '-title',
    "data-teaching-script-plan": planId,
    "data-teaching-script-shortcuts": "Alt+ArrowLeft Alt+ArrowRight Alt+PageDown Alt+PageUp Alt+Home Alt+End",
    "data-help-key": "teaching_script_panel"
  }, /*#__PURE__*/React.createElement("span", {
    "aria-live": "polite",
    "aria-atomic": "true",
    className: "sr-only",
    "data-teaching-script-step-announce": "true"
  }, stepNavNotice), /*#__PURE__*/React.createElement("div", {
    className: "p-4 sm:p-5"
  }, /*#__PURE__*/React.createElement("h3", {
    id: id + '-title',
    className: "text-lg font-black text-indigo-950"
  }, /*#__PURE__*/React.createElement("button", {
    ref: panelToggle,
    type: "button",
    className: "flex min-h-11 w-full items-center justify-between gap-3 px-3 py-2 text-start focus-visible:ring-2 focus-visible:ring-indigo-600 rounded-lg",
    "aria-expanded": expanded,
    "aria-controls": id + '-panel',
    onClick: () => setExpanded(!expanded)
  }, /*#__PURE__*/React.createElement("span", null, tr('title', 'Teaching script')), /*#__PURE__*/React.createElement("span", {
    "aria-hidden": "true"
  }, expanded ? '−' : '+'))), /*#__PURE__*/React.createElement("p", {
    className: "text-sm text-slate-700"
  }, tr('tagline', 'Word-for-word teacher wording for this lesson · any subject and grade · a teaching segment or the whole lesson')), showRecoveryNotice && /*#__PURE__*/React.createElement("p", {
    role: "status",
    className: "mt-2 rounded-lg bg-indigo-50 p-3 text-sm text-indigo-950"
  }, draft ? tr('recovered_draft', 'Recovered unsaved script edits and settings from this tab. Save edits to add them to the lesson plan.') : tr('recovered_settings', 'Recovered your script settings from this tab.')), memoryOnlyGeneration && /*#__PURE__*/React.createElement("p", {
    role: "status",
    className: "mt-2 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950"
  }, tr('generation_recovery_unavailable', 'This app could not keep a recovery copy of the latest generated work. Keep it open and resume or finish saving before reloading, closing, or switching workspaces.')), (recoveryStatus === 'invalid' || hasSessionWork && ['unavailable', 'large'].includes(recoveryStatus)) && /*#__PURE__*/React.createElement("p", {
    role: "status",
    className: "mt-2 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950"
  }, recoveryStatus === 'invalid' ? tr('recovery_invalid', 'A recovery copy could not be restored. Your saved lesson and script versions are still available.') : tr('recovery_unavailable', 'This tab could not keep a recovery copy of the latest changes. Save script edits before leaving this lesson; your current edits are still on this page.')), hasIncompleteVersions && /*#__PURE__*/React.createElement("p", {
    role: "status",
    className: "mt-2 text-sm text-amber-950"
  }, tr('incomplete_saved', 'A saved script has incomplete data and could not be displayed. Your lesson plan and other script versions are still available.')), version && /*#__PURE__*/React.createElement("p", {
    className: "mt-2 break-words text-sm font-semibold text-indigo-900"
  }, tr('saved_script', 'Saved script:'), " ", _ltsText(version.title) || tr('title', 'Teaching script'), " · ", version.durationMinutes, " ", tr('minutes', 'minutes')), busy && !expanded && /*#__PURE__*/React.createElement("p", {
    role: "status",
    className: "mt-2 text-sm text-indigo-900"
  }, progressLabel), busy && !expanded && typeof onCancelTeachingScript === 'function' && /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: buttonClass + ' mt-2 no-print',
    onClick: cancel
  }, tr('cancel', 'Cancel generation')), error && !expanded && /*#__PURE__*/React.createElement("p", {
    role: "alert",
    className: "mt-2 text-sm text-red-900"
  }, error)), expanded && /*#__PURE__*/React.createElement("div", {
    id: id + '-panel',
    className: "space-y-5 border-t border-indigo-100 p-4 sm:p-5"
  }, !version && /*#__PURE__*/React.createElement("p", {
    className: "text-sm text-slate-700"
  }, tr('intro', 'Review the detected lesson context, then build a scripted teaching sequence from the resources you select. Each generated version is attached to this plan.')), /*#__PURE__*/React.createElement("div", {
    className: "no-print"
  }, /*#__PURE__*/React.createElement("button", {
    ref: settingsToggle,
    type: "button",
    className: buttonClass + ' flex w-full items-center justify-between gap-3 text-start',
    "aria-expanded": settingsExpanded,
    "aria-controls": id + '-settings',
    onClick: () => setSettingsExpanded(previous => !previous)
  }, /*#__PURE__*/React.createElement("span", null, version ? tr('create_another', 'Create another script') : tr('generation_settings', 'Script settings')), /*#__PURE__*/React.createElement("span", {
    "aria-hidden": "true"
  }, settingsExpanded ? '−' : '+')), /*#__PURE__*/React.createElement("div", {
    id: id + '-settings',
    hidden: !settingsExpanded,
    className: "mt-4"
  }, /*#__PURE__*/React.createElement("form", {
    onSubmit: generate,
    className: "space-y-4"
  }, defaultsChanged && /*#__PURE__*/React.createElement("div", {
    className: "rounded-lg border border-indigo-200 bg-indigo-50 p-3 text-sm text-indigo-950"
  }, /*#__PURE__*/React.createElement("p", {
    role: "status"
  }, tr('defaults_updated', 'The saved lesson changed. Unedited script settings were refreshed; your custom settings were kept.')), /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: buttonClass + ' mt-2',
    disabled: busy || saving,
    onClick: useCurrentDefaults
  }, tr('use_current_defaults', 'Use current lesson defaults'))), /*#__PURE__*/React.createElement("div", {
    className: "rounded-lg border border-indigo-100 bg-indigo-50/60 p-3 text-sm text-indigo-950",
    "data-teaching-context": true
  }, /*#__PURE__*/React.createElement("p", {
    className: "font-bold"
  }, tr('context_title', 'Detected lesson context')), /*#__PURE__*/React.createElement("ul", {
    className: "mt-1 list-disc space-y-0.5 ps-5"
  }, detectedNote.map((line, index) => /*#__PURE__*/React.createElement("li", {
    key: index
  }, line))), /*#__PURE__*/React.createElement("p", {
    className: "mt-2"
  }, tr('context_ai_hint', 'AI determines the subject and topic from this lesson when you generate. Edit either field below to keep your own choice.')), (!inferContext.subject || !inferContext.topic) && /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: buttonClass + ' mt-2',
    disabled: busy || saving,
    onClick: () => {
      setInferContext({
        subject: true,
        topic: true
      });
      setSubject(detectedDefaults.subject);
      setTopic(detectedDefaults.topic);
    }
  }, tr('context_use_ai', 'Use AI for subject and topic'))), /*#__PURE__*/React.createElement("div", {
    className: "grid gap-4 sm:grid-cols-2"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("label", {
    htmlFor: id + '-subject',
    className: "mb-1 block text-sm font-bold text-slate-900"
  }, tr('subject', 'Subject area')), /*#__PURE__*/React.createElement("select", {
    id: id + '-subject',
    required: true,
    className: fieldClass,
    value: subject,
    disabled: busy || saving,
    onChange: event => {
      setSubject(event.target.value);
      setInferContext(previous => ({
        ...previous,
        subject: false
      }));
    }
  }, subjectOptions.map(([value, label]) => /*#__PURE__*/React.createElement("option", {
    key: value,
    value: value
  }, tr('subject_' + value.replace(/-/g, '_'), label))))), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("label", {
    htmlFor: id + '-topic',
    className: "mb-1 block text-sm font-bold text-slate-900"
  }, tr('topic', 'Lesson topic')), /*#__PURE__*/React.createElement("input", {
    id: id + '-topic',
    maxLength: 200,
    className: fieldClass,
    value: topic,
    disabled: busy || saving,
    required: subject === 'other' && !inferContext.topic,
    onChange: event => {
      setTopic(event.target.value);
      setInferContext(previous => ({
        ...previous,
        topic: false
      }));
    },
    placeholder: tr('topic_hint', 'For example: blending CVC words, photosynthesis, causes of the French Revolution')
  }))), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("label", {
    htmlFor: id + '-goal',
    className: "mb-1 block text-sm font-bold text-slate-900"
  }, tr('goal', 'Learning goal')), /*#__PURE__*/React.createElement("textarea", {
    id: id + '-goal',
    required: true,
    maxLength: 1200,
    rows: 2,
    className: fieldClass,
    value: goal,
    disabled: busy || saving,
    onChange: event => setGoal(event.target.value)
  })), /*#__PURE__*/React.createElement("fieldset", {
    className: "space-y-2",
    disabled: busy || saving
  }, /*#__PURE__*/React.createElement("legend", {
    className: "mb-1 text-sm font-bold text-slate-900"
  }, tr('scope', 'What to script')), /*#__PURE__*/React.createElement("div", {
    className: "grid gap-2 sm:grid-cols-2"
  }, [['segment', tr('scope_segment', 'Direct-instruction segment'), tr('scope_segment_hint', 'One modelling or explanation segment inside this lesson.')], ['lesson', tr('scope_lesson', 'Whole lesson'), tr('scope_lesson_hint', 'Every phase of the saved plan, from hook to closure.')]].map(([value, label, hint]) => /*#__PURE__*/React.createElement("label", {
    key: value,
    className: 'flex min-h-11 cursor-pointer items-start gap-3 rounded-lg border p-2 ' + (scope === value ? 'border-indigo-600 bg-indigo-50' : 'border-slate-300')
  }, /*#__PURE__*/React.createElement("input", {
    type: "radio",
    name: id + '-scope',
    className: "mt-1 h-4 w-4",
    value: value,
    checked: scope === value,
    onChange: () => chooseScope(value)
  }), /*#__PURE__*/React.createElement("span", {
    className: "text-sm text-slate-900"
  }, /*#__PURE__*/React.createElement("span", {
    className: "font-bold"
  }, label), /*#__PURE__*/React.createElement("br", null), /*#__PURE__*/React.createElement("span", {
    className: "text-xs text-slate-700"
  }, hint)))))), /*#__PURE__*/React.createElement("div", {
    className: "grid gap-4 sm:grid-cols-2"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("label", {
    htmlFor: id + '-grade',
    className: "mb-1 block text-sm font-bold text-slate-900"
  }, tr('grade', 'Grade or age group')), /*#__PURE__*/React.createElement("select", {
    id: id + '-grade',
    required: true,
    className: fieldClass,
    value: grade,
    disabled: busy || saving,
    onChange: event => setGrade(event.target.value)
  }, /*#__PURE__*/React.createElement("option", {
    value: ""
  }, tr('choose_grade', 'Choose grade or age group')), (gradeOptions.includes(grade) || !grade ? gradeOptions : gradeOptions.concat(grade)).map(value => /*#__PURE__*/React.createElement("option", {
    key: value,
    value: value
  }, value)))), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("label", {
    htmlFor: id + '-duration',
    className: "mb-1 block text-sm font-bold text-slate-900"
  }, tr('duration', 'Teaching time'), " (", tr('minutes', 'minutes'), ")"), /*#__PURE__*/React.createElement("input", {
    id: id + '-duration',
    type: "number",
    inputMode: "numeric",
    min: rules.minMinutes,
    max: rules.maxMinutes,
    step: 1,
    required: true,
    className: fieldClass,
    value: durationMinutes,
    disabled: busy || saving,
    onChange: event => setDurationMinutes(event.target.value === '' ? '' : Number(event.target.value))
  }), /*#__PURE__*/React.createElement("p", {
    className: "mt-1 text-xs text-slate-600"
  }, tr('duration_hint', 'Whole minutes between'), " ", rules.minMinutes, " ", tr('and', 'and'), " ", rules.maxMinutes, "."))), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("label", {
    htmlFor: id + '-prior',
    className: "mb-1 block text-sm font-bold text-slate-900"
  }, tr('prior', 'Relevant prior learning')), /*#__PURE__*/React.createElement("textarea", {
    id: id + '-prior',
    maxLength: 2000,
    rows: 2,
    className: fieldClass,
    value: priorKnowledge,
    disabled: busy || saving,
    onChange: event => setPriorKnowledge(event.target.value),
    placeholder: tr('prior_hint', 'For example: learners can already name the parts, but confuse the two key terms.')
  })), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("label", {
    htmlFor: id + '-standard',
    className: "mb-1 block text-sm font-bold text-slate-900"
  }, tr('standard', 'Target standard (optional)')), /*#__PURE__*/React.createElement("input", {
    id: id + '-standard',
    maxLength: 1000,
    className: fieldClass,
    value: standard,
    disabled: busy || saving,
    onChange: event => setStandard(event.target.value)
  }), /*#__PURE__*/React.createElement("p", {
    className: "mt-1 text-xs text-slate-600"
  }, tr('standard_hint', 'Your standard provides context for the script. Retrieved research is matched to the subject and grade, not verified against this standard.'))), /*#__PURE__*/React.createElement("p", {
    className: "text-sm text-slate-700"
  }, tr('language', 'Script language:'), " ", _ltsText(defaultSettings.language) || tr('default_language_english', 'English')), /*#__PURE__*/React.createElement("fieldset", {
    className: "space-y-2 rounded-lg border border-slate-300 p-3",
    disabled: busy || saving
  }, /*#__PURE__*/React.createElement("legend", {
    className: "px-1 text-sm font-bold text-slate-900"
  }, tr('materials', 'Use lesson resources')), materials.length ? materials.map((material, index) => /*#__PURE__*/React.createElement("label", {
    key: String(material.id) + ':' + index,
    className: "flex min-h-11 cursor-pointer items-start gap-3 rounded-lg px-2 py-2 hover:bg-indigo-50"
  }, /*#__PURE__*/React.createElement("input", {
    type: "checkbox",
    className: "mt-1 h-4 w-4",
    disabled: !materialAvailable(material),
    checked: materialIds.includes(String(material.id)),
    onChange: () => toggleMaterial(String(material.id))
  }), /*#__PURE__*/React.createElement("span", {
    className: "text-sm text-slate-800"
  }, _ltsText(material.title || material.data?.title) || tr('untitled_resource', 'Lesson resource') + ' ' + (index + 1), " ", /*#__PURE__*/React.createElement("span", {
    className: "text-xs text-slate-600"
  }, "(", _ltsText(material.type).replace(/-/g, ' '), ")"), !materialAvailable(material) && /*#__PURE__*/React.createElement("span", {
    className: "block text-xs text-amber-950"
  }, tr('material_unusable', 'This resource has no readable teaching content or its ID is duplicated.'))))) : /*#__PURE__*/React.createElement("p", {
    className: "text-sm text-slate-600"
  }, tr('no_materials', 'No matching resources are available for this lesson. Add a relevant lesson resource before creating a script.'))), unavailableMaterialIds.length > 0 && /*#__PURE__*/React.createElement("div", {
    className: "rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950"
  }, /*#__PURE__*/React.createElement("p", {
    role: "status"
  }, tr('selected_material_unavailable', 'A selected resource was removed, changed lessons, or no longer has readable content. Review the available resources before generating.')), /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: buttonClass + ' mt-2',
    disabled: busy || saving,
    onClick: () => setMaterialIds(selectedMaterials.map(item => String(item.id)))
  }, tr('remove_unavailable', 'Remove unavailable selections'))), inputWarnings.length > 0 && /*#__PURE__*/React.createElement("ul", {
    className: "list-disc rounded-lg bg-amber-50 py-3 ps-8 pe-3 text-sm text-amber-950",
    "aria-label": tr('input_limits', 'Content supplied to the script')
  }, inputWarnings.map((warning, index) => /*#__PURE__*/React.createElement("li", {
    key: index
  }, _ltsText(warning)))), !selectedMaterials.length && materials.length > 0 && /*#__PURE__*/React.createElement("p", {
    className: "text-sm text-amber-950"
  }, tr('choose_material', 'Choose at least one lesson resource for the script.')), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("label", {
    className: "flex min-h-11 items-center gap-3 text-sm font-bold text-slate-900"
  }, /*#__PURE__*/React.createElement("input", {
    type: "checkbox",
    className: "h-4 w-4",
    checked: researchEnabled,
    disabled: busy || saving,
    onChange: event => setResearchEnabled(event.target.checked)
  }), tr('research', 'Use research to inform teaching choices')), /*#__PURE__*/React.createElement("p", {
    className: "text-xs text-slate-600"
  }, tr('research_hint', 'Public practice guides are matched to the subject, topic and grade above and read in full; if none can be verified, generation stops so you can decide.')), !researchEnabled && /*#__PURE__*/React.createElement("p", {
    className: "mt-1 text-sm text-slate-700"
  }, tr('resources_only', 'The script will use your saved lesson and selected resources without retrieved research.')), researchEnabled && !canResearch && !canReuseResearch && /*#__PURE__*/React.createElement("p", {
    className: "text-sm text-slate-700"
  }, tr('research_unavailable', 'Live research is unavailable here. Turn off research to generate from the lesson, or try again when research is available.')), researchEnabled && !canResearch && canReuseResearch && !canFinishSaving && /*#__PURE__*/React.createElement("p", {
    className: "text-sm text-slate-700"
  }, tr('research_reused', 'Resume will reuse this run’s saved research. Starting over with research requires live research access.'))), !canGenerate && !canFinishSaving && /*#__PURE__*/React.createElement("p", {
    role: "status",
    className: "rounded-lg bg-amber-50 p-3 text-sm text-amber-950"
  }, tr('ai_unavailable', 'Script generation needs an available AI connection. Saved versions remain available to read, edit and export.')), (aiHardBlocked || aiDoor?.disabled) && typeof window !== 'undefined' && typeof window.AlloAiSetupNotice === 'function' && /*#__PURE__*/React.createElement(window.AlloAiSetupNotice, {
    t: props.t,
    kind: "text"
  }), !!draft && /*#__PURE__*/React.createElement("p", {
    className: "text-sm text-indigo-900"
  }, tr('finish_edits', 'Save or discard your script edits before generating another version.')), !version && /*#__PURE__*/React.createElement("p", {
    className: "text-xs text-slate-600"
  }, tr('history_retention', 'Script versions are kept until you delete them. Deleting a version also removes its saved audio.')), generationRecovery && /*#__PURE__*/React.createElement("p", {
    role: "status",
    className: "rounded-lg bg-indigo-50 p-3 text-sm text-indigo-950"
  }, generationRecovery.completedChunks === generationRecovery.totalChunks ? tr('resume_save_progress', 'All sections are ready. Finish saving to add the completed script to this lesson.') : generationRecovery.completedChunks === 0 ? tr('resume_setup_progress', 'Your lesson setup is ready. Resume to write the script.') : tr('resume_progress', '{completed} of {total} sections are ready. Resume to finish the remaining sections.').replace('{completed}', String(generationRecovery.completedChunks)).replace('{total}', String(generationRecovery.totalChunks))), /*#__PURE__*/React.createElement("div", {
    className: "flex flex-wrap gap-2"
  }, /*#__PURE__*/React.createElement("button", {
    type: "submit",
    "aria-busy": busy ? 'true' : undefined,
    className: buttonClass + ' bg-indigo-50',
    disabled: !canContinueGeneration || busy || saving || deleting || !!draft || !formReady
  }, generationRecovery ? generationRecovery.completedChunks === generationRecovery.totalChunks ? tr('finish_saving', 'Finish saving') : tr('resume', 'Resume script') : error ? tr('retry', 'Try generating again') : tr('generate', 'Generate script')), generationRecovery && typeof onDiscardTeachingScriptRecovery === 'function' && /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: buttonClass,
    disabled: !canGenerate || researchEnabled && !canResearch || busy || saving || deleting || !!draft || !formReady,
    onClick: event => generate(event, true)
  }, tr('start_over', 'Start over')))))), /*#__PURE__*/React.createElement("div", {
    role: "status",
    "aria-live": "polite",
    className: "text-sm font-bold text-indigo-950"
  }, busy ? progressLabel : notice), busy && typeof onCancelTeachingScript === 'function' && /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: buttonClass + ' no-print',
    onClick: cancel
  }, tr('cancel', 'Cancel generation')), error && /*#__PURE__*/React.createElement("p", {
    role: "alert",
    className: "rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-900"
  }, error), version && /*#__PURE__*/React.createElement("div", {
    className: "space-y-5 border-t border-slate-200 pt-5"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex flex-wrap items-end gap-3 no-print"
  }, /*#__PURE__*/React.createElement("div", {
    className: "w-full min-w-0 sm:w-auto sm:flex-1",
    style: {
      minWidth: 'min(100%, 14rem)'
    }
  }, /*#__PURE__*/React.createElement("label", {
    htmlFor: id + '-version',
    className: "mb-1 block text-sm font-bold text-slate-900"
  }, tr('version', 'Script version')), /*#__PURE__*/React.createElement("select", {
    ref: versionSelect,
    id: id + '-version',
    className: fieldClass,
    value: String(version.id),
    disabled: !!draft || saving || busy || deleting,
    onChange: event => {
      setDeleteCandidate(null);
      setSelectedId(event.target.value);
      setRegenerateIndex(null);
      setRegenerateInstruction('');
      setNotice('');
      setLocalError('');
    }
  }, !canonicalVersion && draftSnapshot && /*#__PURE__*/React.createElement("option", {
    value: String(draftSnapshot.id)
  }, tr('recovered_version', 'Recovered draft version')), versions.map((item, index) => /*#__PURE__*/React.createElement("option", {
    key: item.id,
    value: String(item.id)
  }, [tr('version_number', 'Version') + ' ' + (index + 1), _ltsText(item.title) || tr('title', 'Teaching script'), scopeLabel(item), Number(item.durationMinutes) > 0 ? item.durationMinutes + ' ' + tr('minutes', 'minutes') : ''].filter(Boolean).join(' · '))))), !draft && typeof onUpdateTeachingScript === 'function' && (!planBridged || props.planEditing) && /*#__PURE__*/React.createElement("button", {
    ref: editToggle,
    type: "button",
    className: buttonClass,
    disabled: busy || saving || deleting,
    onClick: edit
  }, tr('edit', 'Edit script')), !draft && typeof onUpdateTeachingScript === 'function' && planBridged && !props.planEditing && /*#__PURE__*/React.createElement("div", {
    className: "flex w-full flex-wrap items-center justify-between gap-2 text-sm text-slate-700",
    "data-script-edit-with-plan": true
  }, /*#__PURE__*/React.createElement("p", null, tr('edit_with_plan', 'To change this script, press Edit at the top of the lesson plan.')), typeof props.onJumpToPlanEdit === 'function' && /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-script-jump-plan-edit": "true",
    className: buttonClass,
    onClick: props.onJumpToPlanEdit
  }, tr('jump_to_plan_edit', 'Go to Edit ↑'))), /*#__PURE__*/React.createElement("button", {
    ref: spokenToggle,
    type: "button",
    className: buttonClass,
    disabled: saving || busy || deleting,
    onClick: () => setSpokenOnly(true)
  }, tr('spoken_view', 'Spoken directions')), /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-teaching-script-copy": "true",
    title: tr('copy_teaching_script_tip', 'Copy teaching script for Google Docs or sub plans'),
    className: buttonClass + (scriptCopied ? ' border-emerald-500 bg-emerald-50 text-emerald-900' : ''),
    disabled: saving || busy,
    onClick: () => exportText('copy')
  }, scriptCopied ? '✓ ' + tr('copied_short', 'Copied') : tr('copy', 'Copy text')), /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: buttonClass,
    disabled: saving || busy,
    onClick: () => exportText('download')
  }, tr('download', 'Download text')), /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: buttonClass,
    disabled: saving || busy,
    onClick: () => exportText('print')
  }, tr('print_script', 'Print script')), /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-teaching-script-download-html": "true",
    className: buttonClass,
    disabled: saving || busy || typeof document === 'undefined' || typeof Blob !== 'function' || typeof URL === 'undefined' || typeof URL.createObjectURL !== 'function',
    onClick: () => exportText('html')
  }, "📄 Download HTML")), /*#__PURE__*/React.createElement("p", {
    className: "text-sm text-slate-700"
  }, tr('history_retention', 'Script versions are kept until you delete them. Deleting a version also removes its saved audio.')), !draft && typeof props.onDeleteTeachingScript === 'function' && /*#__PURE__*/React.createElement("div", {
    className: "no-print space-y-2"
  }, deleteCandidate ? /*#__PURE__*/React.createElement("div", {
    role: "group",
    "aria-label": tr('delete_confirm', 'Delete this script version and its saved audio?'),
    className: "rounded-lg border border-amber-300 bg-amber-50 p-3 text-amber-950",
    onKeyDown: event => {
      if (event.nativeEvent?.isComposing || event.isComposing || event.keyCode === 229 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        keepVersion();
      }
    }
  }, /*#__PURE__*/React.createElement("p", null, tr('delete_confirm', 'Delete this script version and its saved audio?'), " ", _ltsText(deleteCandidate.title)), /*#__PURE__*/React.createElement("div", {
    className: "mt-2 flex flex-wrap gap-2"
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    "aria-busy": deleting ? 'true' : undefined,
    className: buttonClass,
    disabled: deleting || busy,
    onClick: deleteScript
  }, tr('confirm_delete', 'Delete version and audio')), /*#__PURE__*/React.createElement("button", {
    autoFocus: true,
    type: "button",
    className: buttonClass,
    disabled: deleting,
    onClick: keepVersion
  }, tr('keep_version', 'Keep version')))) : /*#__PURE__*/React.createElement("button", {
    ref: deleteToggle,
    type: "button",
    className: buttonClass,
    disabled: saving || busy || deleting,
    onClick: () => {
      setLocalError('');
      setNotice('');
      setDeleteCandidate(JSON.parse(JSON.stringify(version)));
    }
  }, tr('delete_version', 'Delete this version'))), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h4", {
    className: "text-lg font-black text-slate-900"
  }, _ltsText(version.title) || tr('title', 'Teaching script')), /*#__PURE__*/React.createElement("p", {
    className: "text-sm text-slate-700"
  }, scopeLabel(version), " · ", version.durationMinutes, " ", tr('minutes', 'minutes'), version.inputSnapshot?.settings?.grade ? ' · ' + _ltsGradeLabel(version.inputSnapshot.settings.grade) : '', version.inputSnapshot?.settings?.subject ? ' · ' + subjectLabel(version.inputSnapshot.settings.subject) : '', " · ", (version.researchStatus && Object.prototype.hasOwnProperty.call(researchLabels, version.researchStatus) ? researchLabels[version.researchStatus] : '') || _ltsText(version.researchStatus).replace(/[-_]/g, ' ') || tr('research_unspecified', 'Research status not recorded')), version.editedAt && /*#__PURE__*/React.createElement("p", {
    className: "text-xs text-slate-600"
  }, tr('last_edited', 'Last edited:'), " ", /*#__PURE__*/React.createElement("time", {
    dateTime: _ltsText(version.editedAt)
  }, _ltsText(version.editedAt).replace('T', ' ').replace(/\.\d+Z$/, ' UTC'))), version.createdAt && /*#__PURE__*/React.createElement("p", {
    className: "text-xs text-slate-600"
  }, /*#__PURE__*/React.createElement("time", {
    dateTime: _ltsText(version.createdAt)
  }, _ltsText(version.createdAt).replace('T', ' ').replace(/\.\d+Z$/, ' UTC')))), materialStatus && (materialStatus.changed.length > 0 || materialStatus.missing.length > 0 || materialStatus.ambiguous.length > 0) && /*#__PURE__*/React.createElement("div", {
    role: "status",
    className: "space-y-2 break-words rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950",
    "data-script-material-warning": true
  }, /*#__PURE__*/React.createElement("p", null, tr('materials_changed', 'Materials used for this script have changed, are missing, or have duplicate IDs. Review the current resources and script before teaching, or create a new version.')), /*#__PURE__*/React.createElement("ul", {
    className: "list-disc space-y-1 ps-5"
  }, [['changed', tr('source_changed', 'Content changed')], ['missing', tr('source_missing', 'Not available')], ['ambiguous', tr('source_ambiguous', 'Duplicate resource ID')]].flatMap(([kind, label]) => materialStatus[kind].map(resourceId => /*#__PURE__*/React.createElement("li", {
    key: kind + ':' + resourceId
  }, label, ": ", materialName(resourceId)))))), materialStatus?.untracked && /*#__PURE__*/React.createElement("p", {
    className: "text-sm text-slate-700"
  }, tr('materials_untracked', 'This older script has no recorded content versions for some source materials. Review those resources before teaching.')), planChangedSinceScript && /*#__PURE__*/React.createElement("p", {
    role: "status",
    className: "rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950"
  }, tr('plan_changed', 'The saved lesson differs from the lesson content captured for this script. Review the script against the current plan, or create a new version.')), Array.isArray(version.warnings) && version.warnings.length > 0 && /*#__PURE__*/React.createElement("ul", {
    className: "list-disc space-y-1 rounded-lg bg-amber-50 py-3 ps-8 pe-3 text-sm text-amber-950"
  }, version.warnings.map((warning, index) => /*#__PURE__*/React.createElement("li", {
    key: index
  }, _ltsText(warning)))), draft && /*#__PURE__*/React.createElement("div", {
    className: "space-y-2 rounded-lg border border-indigo-300 bg-indigo-50 p-3 no-print"
  }, /*#__PURE__*/React.createElement("p", {
    className: "text-sm font-bold text-indigo-950"
  }, tr('unsaved_edits', 'Unsaved script edits')), planBridged && props.planEditing && /*#__PURE__*/React.createElement("p", {
    className: "text-sm text-indigo-950"
  }, tr('saved_on_done', 'Script changes are saved when you press Done at the top of the lesson plan.')), /*#__PURE__*/React.createElement("p", {
    className: "text-sm text-slate-700"
  }, tr('draft_export_available', 'Copy, download or print your draft text at any point, even before all fields are complete. Exports are labeled as unsaved drafts.')), /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: buttonClass,
    onClick: () => {
      editActions.current?.scrollIntoView?.({
        block: 'start'
      });
      editActions.current?.focus();
    }
  }, tr('review_save', 'Go to save and discard controls')), /*#__PURE__*/React.createElement("p", {
    className: "text-sm text-slate-800"
  }, tr('edit_timing', 'Step total:'), " ", Number.isFinite(timings) ? timings : '—', " / ", version.durationMinutes, " ", tr('minutes', 'minutes')), /*#__PURE__*/React.createElement("p", {
    role: "status",
    "aria-live": "polite",
    className: 'text-sm ' + (timingAdjustment ? 'text-red-900' : 'text-slate-700')
  }, timingAdjustment || tr('edit_timing_hint', 'Redistribute minutes between steps while keeping the saved teaching time. Regenerating a step keeps its current minutes.')), (invalidTiming || invalidDraftText || invalidDraftLength) && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("p", {
    className: "text-sm text-red-900"
  }, tr('review_fields', 'Review the highlighted fields and step timing before saving.')), /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: buttonClass,
    onClick: focusEditIssue
  }, tr('first_issue', 'Go to first issue')))), steps.length > 1 && /*#__PURE__*/React.createElement("nav", {
    className: "no-print space-y-1",
    "aria-label": tr('script_navigation', 'Script step navigation')
  }, /*#__PURE__*/React.createElement("label", {
    className: "block text-sm font-bold text-slate-900"
  }, tr('jump_script_step', 'Go to script step'), /*#__PURE__*/React.createElement("select", {
    "aria-label": tr('jump_script_step', 'Go to script step'),
    className: fieldClass + ' mt-1 min-h-11 min-w-0 max-w-full',
    value: "",
    onChange: event => jumpToStep(event.target.value)
  }, /*#__PURE__*/React.createElement("option", {
    value: ""
  }, tr('choose_step', 'Choose a step…')), steps.map((step, index) => /*#__PURE__*/React.createElement("option", {
    key: step.id || index,
    value: index
  }, index + 1, ". ", _ltsText(step.title))))), /*#__PURE__*/React.createElement("p", {
    className: "text-xs text-slate-600"
  }, tr('step_shortcuts_hint', 'Keyboard tip: Press Alt+← or Alt+→ to move between steps.'))), !draft && steps.length >= 2 && /*#__PURE__*/React.createElement("div", {
    "data-script-delivery-bar": "true",
    className: "no-print space-y-2 rounded-xl border border-indigo-200 bg-indigo-50/70 px-3 py-2 text-sm text-indigo-950"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex flex-wrap items-center justify-between gap-2"
  }, /*#__PURE__*/React.createElement("span", {
    className: "font-bold",
    "data-script-pacing-status": "true",
    "aria-live": "polite"
  }, doneStepCount === steps.length ? tr('delivery_all_done', '✓ All {total} steps delivered').replace('{total}', String(steps.length)) : tr('delivery_pacing', '✓ {done}/{total} steps · {mins} min remaining').replace('{done}', String(doneStepCount)).replace('{total}', String(steps.length)).replace('{mins}', String(remainingMinutes))), doneStepCount > 0 && /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-script-delivery-reset": "true",
    onClick: resetCompletedSteps,
    className: "min-h-11 rounded-lg border border-indigo-300 bg-white px-3 py-1.5 text-xs font-bold text-indigo-900 hover:bg-indigo-100 transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
  }, tr('delivery_reset', 'Reset pacing'))), /*#__PURE__*/React.createElement("div", {
    "data-script-delivery-progress": "true",
    role: "progressbar",
    "aria-label": tr('delivery_progress_label', 'Lesson script delivery progress'),
    "aria-valuemin": 0,
    "aria-valuemax": steps.length,
    "aria-valuenow": doneStepCount,
    "aria-valuetext": tr('delivered_steps_valuetext', '{done} of {total} steps delivered ({minutes} min remaining)', {
      done: doneStepCount,
      total: steps.length,
      minutes: remainingMinutes
    }),
    className: "h-1.5 w-full rounded-full bg-indigo-200 overflow-hidden"
  }, /*#__PURE__*/React.createElement("div", {
    className: "h-full rounded-full bg-emerald-600 transition-all motion-reduce:transition-none",
    style: {
      width: Math.round(doneStepCount / steps.length * 100) + '%'
    }
  }))), /*#__PURE__*/React.createElement("ol", {
    id: id + '-steps',
    className: "space-y-4"
  }, steps.map((step, index) => {
    const stepKey = String(step.id || index);
    const isStepDone = !draft && completedSteps.has(stepKey);
    const isStepSpeaking = !draft && speakingStepIdx === index;
    const canRehearse = hasSpeechBackend && (_ltsText(step.teacherSays).trim().length > 0 || _ltsText(step.checkQuestion).trim().length > 0);
    return /*#__PURE__*/React.createElement("li", {
      key: step.id || index,
      className: 'min-w-0 space-y-3 break-words rounded-xl border p-3 sm:p-4 ' + (isStepDone ? 'border-emerald-300 bg-emerald-50/30' : activeStepIdx === index ? 'border-indigo-500 ring-1 ring-indigo-300' : 'border-slate-300'),
      "data-teaching-step": step.id || index,
      "data-step-done": isStepDone ? 'true' : undefined,
      "data-script-step-active": activeStepIdx === index ? 'true' : undefined,
      id: id + '-script-step-' + index
    }, draft ? /*#__PURE__*/React.createElement("div", {
      className: "grid gap-3 sm:grid-cols-[1fr_8rem]"
    }, /*#__PURE__*/React.createElement("label", {
      className: "block text-sm font-bold"
    }, tr('step_title', 'Step title'), " ", index + 1, /*#__PURE__*/React.createElement("input", _extends({}, editFieldProps(step, index, "title"), {
      "aria-label": tr("step_title", "Step title") + " " + (index + 1),
      className: fieldClass + ' mt-1',
      value: step.title || '',
      maxLength: 240,
      disabled: saving || busy,
      onChange: event => updateStep(index, 'title', event.target.value)
    })), editFieldError(step, index, 'title')), /*#__PURE__*/React.createElement("label", {
      className: "block text-sm font-bold"
    }, tr('step_minutes', 'Minutes'), " ", index + 1, /*#__PURE__*/React.createElement("input", _extends({}, editFieldProps(step, index, "minutes"), {
      "aria-label": tr("step_minutes", "Minutes") + " " + (index + 1),
      className: fieldClass + ' mt-1',
      type: "number",
      min: 1,
      max: versionRules.maxStepMinutes,
      step: 1,
      value: step.minutes,
      disabled: saving || busy,
      onChange: event => updateStep(index, 'minutes', event.target.value)
    })), editFieldError(step, index, 'minutes'))) : /*#__PURE__*/React.createElement("div", {
      className: "flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2"
    }, /*#__PURE__*/React.createElement("h5", {
      "data-script-step-heading": true,
      tabIndex: -1,
      className: "min-w-0 flex-1 rounded font-black text-indigo-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-600"
    }, index + 1, ". ", _ltsText(step.title), " ", /*#__PURE__*/React.createElement("span", {
      className: "font-normal"
    }, "· ", step.minutes, " ", tr('minutes', 'minutes'), phaseLabel(step.phase) ? ' · ' + phaseLabel(step.phase) : '')), /*#__PURE__*/React.createElement("div", {
      className: "no-print flex flex-wrap items-center gap-1.5 shrink-0"
    }, /*#__PURE__*/React.createElement("button", {
      type: "button",
      "data-script-step-done": index,
      "aria-pressed": isStepDone,
      "aria-label": (isStepDone ? tr('mark_step_undone', 'Mark step {number} as not done') : tr('mark_step_done', 'Mark step {number} as done')).replace('{number}', String(index + 1)),
      onClick: () => toggleStepDone(stepKey),
      className: 'min-h-11 rounded-lg border px-2.5 py-1.5 text-xs font-bold transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 ' + (isStepDone ? 'border-emerald-500 bg-emerald-100 text-emerald-950 hover:bg-emerald-200' : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50')
    }, isStepDone ? tr('step_done_checked', '✓ Done') : tr('step_done_unchecked', 'Mark done')), canRehearse && /*#__PURE__*/React.createElement("button", {
      type: "button",
      "data-script-step-listen": index,
      "aria-pressed": isStepSpeaking,
      "aria-label": (isStepSpeaking ? tr('stop_rehearse_step', 'Stop rehearsing step {number}') : tr('rehearse_step', 'Rehearse step {number} aloud')).replace('{number}', String(index + 1)),
      onClick: () => toggleRehearseStep(step, index),
      className: 'min-h-11 rounded-lg border px-2.5 py-1.5 text-xs font-bold transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 ' + (isStepSpeaking ? 'border-indigo-700 bg-indigo-700 text-white hover:bg-indigo-800' : 'border-indigo-300 bg-indigo-50 text-indigo-900 hover:bg-indigo-100')
    }, isStepSpeaking ? tr('stop_rehearse_label', '⏹ Stop') : tr('rehearse_label', '🔊 Rehearse')))), canGenerate && typeof onRegenerateTeachingStep === 'function' && typeof onUpdateTeachingScript === 'function' && /*#__PURE__*/React.createElement("div", {
      className: "space-y-2 no-print"
    }, regenerateIndex === index ? /*#__PURE__*/React.createElement("div", {
      role: "group",
      "aria-label": tr('regenerate_step', 'Regenerate step') + ' ' + (index + 1),
      className: "space-y-2 rounded-lg border border-indigo-200 bg-indigo-50 p-3",
      onKeyDown: event => {
        if (event.nativeEvent?.isComposing || event.isComposing || event.keyCode === 229 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
        if (event.key === 'Escape' && !busy && !saving && !deleting) {
          event.preventDefault();
          event.stopPropagation();
          regenerateFocus.current = index;
          setRegenerateIndex(null);
          setRegenerateInstruction('');
        }
      }
    }, /*#__PURE__*/React.createElement("label", {
      className: "block text-sm font-bold"
    }, tr('step_instruction', 'What should change? (optional)'), " · ", index + 1, /*#__PURE__*/React.createElement("textarea", {
      autoFocus: true,
      "aria-label": tr('step_instruction', 'What should change? (optional)') + ' · ' + (index + 1),
      rows: 2,
      maxLength: 2000,
      className: fieldClass + ' mt-1',
      value: regenerateInstruction,
      disabled: busy || saving || deleting,
      onChange: event => setRegenerateInstruction(event.target.value)
    })), /*#__PURE__*/React.createElement("p", {
      className: "text-xs text-slate-700"
    }, tr('step_regenerate_hint', 'Only this step will change. Review the replacement in your draft before saving.')), /*#__PURE__*/React.createElement("div", {
      className: "flex flex-wrap gap-2"
    }, /*#__PURE__*/React.createElement("button", {
      type: "button",
      className: buttonClass,
      "aria-describedby": regenerationIssue(index) ? id + '-regenerate-issue-' + index : undefined,
      disabled: busy || saving || deleting || !!regenerationIssue(index) || staleDraft,
      onClick: () => regenerateStep(index)
    }, tr('generate_replacement', 'Generate replacement')), /*#__PURE__*/React.createElement("button", {
      type: "button",
      className: buttonClass,
      disabled: busy || saving || deleting,
      onClick: () => {
        regenerateFocus.current = index;
        setRegenerateIndex(null);
        setRegenerateInstruction('');
      }
    }, tr('keep_step', 'Keep current step')))) : /*#__PURE__*/React.createElement("button", {
      id: id + '-regenerate-' + index,
      type: "button",
      className: buttonClass,
      "aria-label": tr('regenerate_step', 'Regenerate step') + ' ' + (index + 1),
      "aria-describedby": regenerationIssue(index) ? id + '-regenerate-issue-' + index : undefined,
      disabled: busy || saving || deleting || !!regenerationIssue(index) || staleDraft,
      onClick: () => {
        setRegenerateIndex(index);
        setRegenerateInstruction('');
        setLocalError('');
        setNotice('');
      }
    }, tr('regenerate_step', 'Regenerate step')), regenerationIssue(index) && /*#__PURE__*/React.createElement("p", {
      id: id + '-regenerate-issue-' + index,
      className: "text-xs text-red-900"
    }, regenerationIssue(index))), draft && stepChanged(index) && /*#__PURE__*/React.createElement("div", {
      className: "space-y-1 no-print"
    }, /*#__PURE__*/React.createElement("button", {
      type: "button",
      className: buttonClass,
      "aria-label": tr('restore_saved_step', 'Restore saved step') + ' ' + (index + 1),
      disabled: busy || saving || deleting || staleDraft,
      onClick: () => restoreSavedStep(index)
    }, tr('restore_saved_step', 'Restore saved step')), /*#__PURE__*/React.createElement("p", {
      className: "text-xs text-slate-600"
    }, tr('restore_saved_step_hint', 'Restore this step’s saved wording and minutes. Other steps stay as edited; check the total time before saving. You can undo this restore.'))), draft && stepUndo.filter(entry => entry.stepId === step.id).map(entry => /*#__PURE__*/React.createElement("div", {
      key: entry.stepId,
      className: "space-y-1 no-print"
    }, /*#__PURE__*/React.createElement("button", {
      type: "button",
      className: buttonClass,
      "aria-label": (entry.kind === 'restore' ? tr('undo_step_restore', 'Undo step restore') : tr('undo_step_replacement', 'Undo step replacement')) + ' ' + (index + 1),
      disabled: busy || saving || deleting || staleDraft,
      onClick: () => undoStepChange(index)
    }, entry.kind === 'restore' ? tr('undo_step_restore', 'Undo step restore') : tr('undo_step_replacement', 'Undo step replacement')), /*#__PURE__*/React.createElement("p", {
      className: "text-xs text-slate-600"
    }, entry.kind === 'restore' ? tr('undo_step_restore_hint', 'Bring back the wording and minutes from before this restore. Editing this step will clear its undo option.') : tr('undo_step_hint', 'Restore the wording from before this replacement. Editing this step will clear its undo option.')))), /*#__PURE__*/React.createElement("div", {
      className: "grid gap-3 sm:grid-cols-2"
    }, stepFields.map(([key, label]) => /*#__PURE__*/React.createElement("div", {
      key: key,
      className: (key === 'teacherSays' ? 'sm:col-span-2 ' : '') + (['teacherSays', 'checkQuestion'].includes(key) ? 'rounded-lg border-s-4 border-indigo-600 bg-indigo-50 p-3' : '')
    }, ['teacherSays', 'checkQuestion'].includes(key) && /*#__PURE__*/React.createElement("p", {
      className: "mb-1 text-xs font-bold text-indigo-900"
    }, /*#__PURE__*/React.createElement("span", {
      "aria-hidden": "true"
    }, "❝ "), key === 'teacherSays' ? tr('say_aloud', 'Say aloud') : tr('ask_aloud', 'Ask aloud')), draft ? /*#__PURE__*/React.createElement("label", {
      className: "block text-sm font-bold text-slate-900"
    }, label, " · ", index + 1, /*#__PURE__*/React.createElement("textarea", _extends({}, editFieldProps(step, index, key), {
      "aria-label": label + " · " + (index + 1),
      className: fieldClass + ' mt-1',
      rows: 3,
      value: step[key] || '',
      maxLength: 16000,
      disabled: saving || busy,
      onChange: event => updateStep(index, key, event.target.value)
    })), editFieldError(step, index, key)) : /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("h6", {
      className: "text-xs font-black uppercase tracking-wide text-slate-600"
    }, label), /*#__PURE__*/React.createElement("p", {
      className: "mt-1 whitespace-pre-wrap text-sm text-slate-900"
    }, bt(_ltsText(step[key])) || '—'))))), Array.isArray(step.resourceIds) && step.resourceIds.length > 0 && /*#__PURE__*/React.createElement("div", {
      className: "flex flex-wrap items-center gap-2"
    }, /*#__PURE__*/React.createElement("span", {
      className: "text-xs font-bold text-slate-700"
    }, tr('step_materials', 'Lesson resources:')), step.resourceIds.map(resourceId => {
      const matches = materials.filter(item => String(item.id) === String(resourceId));
      const material = matches.length === 1 ? matches[0] : null;
      return material && typeof onOpenTeachingMaterial === 'function' ? /*#__PURE__*/React.createElement("button", {
        type: "button",
        key: resourceId,
        className: buttonClass + ' no-print',
        disabled: !!draft || saving || busy,
        onClick: () => onOpenTeachingMaterial(material.id)
      }, _ltsText(material.title || material.data?.title) || _ltsText(material.type)) : /*#__PURE__*/React.createElement("span", {
        key: resourceId,
        className: "text-sm text-slate-700"
      }, material ? _ltsText(material.title || material.data?.title) || _ltsText(material.type) : matches.length > 1 ? tr('source_ambiguous', 'Duplicate resource ID') + ': ' + materialName(resourceId) : tr('missing_material', 'Resource no longer available in this lesson') + ': ' + materialName(resourceId));
    })), Array.isArray(step.recommendationIds) && step.recommendationIds.length > 0 && /*#__PURE__*/React.createElement("ul", {
      className: "space-y-2 rounded-lg bg-indigo-50 p-3 text-sm text-indigo-950",
      "aria-label": tr('step_evidence', 'Teaching guidance used in this step')
    }, step.recommendationIds.map(recommendationId => {
      const entry = recommendationById.get(String(recommendationId));
      if (!entry) return /*#__PURE__*/React.createElement("li", {
        key: recommendationId
      }, tr('missing_recommendation', 'The cited teaching guidance is unavailable. Review this step.'));
      const href = _ltsSafeUrl(entry.source.url);
      return /*#__PURE__*/React.createElement("li", {
        key: recommendationId
      }, /*#__PURE__*/React.createElement("p", null, bt(_ltsText(entry.recommendation.text))), /*#__PURE__*/React.createElement("p", {
        className: "mt-1 text-xs"
      }, href ? /*#__PURE__*/React.createElement("a", {
        href: href,
        target: "_blank",
        rel: "noopener noreferrer",
        className: "font-bold underline"
      }, _ltsText(entry.source.title)) : _ltsText(entry.source.title), _ltsLocator(entry.recommendation.locator) ? ' · ' + _ltsLocator(entry.recommendation.locator) : '', entry.recommendation.evidenceLevel ? ' · ' + _ltsText(entry.recommendation.evidenceLevel) : ''));
    })));
  })), draft && /*#__PURE__*/React.createElement("div", {
    ref: editActions,
    tabIndex: -1,
    role: "region",
    "aria-label": tr('edit_actions', 'Save or discard script edits'),
    className: "space-y-3 rounded-lg border border-indigo-300 bg-indigo-50 p-3 no-print focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-600"
  }, invalidTiming && /*#__PURE__*/React.createElement("p", {
    role: "alert",
    className: "text-sm text-red-900"
  }, tr('timing_error', 'Step times must be positive whole minutes and add up to the version’s teaching time.'), " (", timings, " / ", version.durationMinutes, " ", tr('minutes', 'minutes'), ")"), invalidDraftText && /*#__PURE__*/React.createElement("p", {
    role: "alert",
    className: "text-sm text-red-900"
  }, tr('text_error', 'Give each step a title and complete every teaching field. Expand each teacher prompt into the words you will say (at least 60 characters).')), invalidDraftLength && /*#__PURE__*/React.createElement("p", {
    role: "alert",
    className: "text-sm text-red-900"
  }, tr('step_too_long', 'Keep each teaching field within 16,000 characters before saving.')), staleDraft && /*#__PURE__*/React.createElement("p", {
    role: "alert",
    className: "text-sm text-red-900"
  }, tr('stale_edits', 'This saved version changed while you were editing. Copy your draft if needed, then discard edits to review the current version.')), /*#__PURE__*/React.createElement("div", {
    className: "flex flex-wrap gap-2"
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    "aria-busy": saving ? 'true' : undefined,
    className: buttonClass,
    disabled: saving || busy || invalidTiming || invalidDraftText || invalidDraftLength || staleDraft,
    onClick: saveEdits
  }, saving ? tr('saving', 'Adding edits…') : tr('save', 'Save edits')), !confirmDiscard && /*#__PURE__*/React.createElement("button", {
    ref: discardToggle,
    type: "button",
    className: buttonClass,
    disabled: saving || busy,
    onClick: () => draftChanged ? setConfirmDiscard(true) : discardEdits()
  }, tr('discard', 'Discard edits')), confirmDiscard && /*#__PURE__*/React.createElement("div", {
    role: "group",
    "aria-label": tr('discard_question', 'Discard your unsaved script changes?'),
    className: "w-full space-y-2 rounded-lg border border-amber-300 bg-amber-50 p-3 text-amber-950",
    onKeyDown: event => {
      if (event.nativeEvent?.isComposing || event.isComposing || event.keyCode === 229 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        keepEditing();
      }
    }
  }, /*#__PURE__*/React.createElement("p", {
    className: "text-sm"
  }, tr('discard_question', 'Discard your unsaved script changes?')), /*#__PURE__*/React.createElement("div", {
    className: "flex flex-wrap gap-2"
  }, /*#__PURE__*/React.createElement("button", {
    autoFocus: true,
    type: "button",
    className: buttonClass,
    disabled: saving || busy,
    onClick: keepEditing
  }, tr('keep_editing', 'Keep editing')), /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: buttonClass,
    disabled: saving || busy,
    onClick: discardEdits
  }, tr('discard_confirm', 'Discard changes')))))), /*#__PURE__*/React.createElement("details", {
    className: "border-t border-slate-200 pt-4",
    "data-script-sources": true,
    onKeyDown: event => {
      if (event.key !== 'Escape' || event.defaultPrevented || event.nativeEvent?.isComposing || event.isComposing || event.keyCode === 229 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      const openDetails = document.activeElement && typeof document.activeElement.closest === 'function' && document.activeElement.closest('details[open]') || event.target && typeof event.target.closest === 'function' && event.target.closest('details[open]');
      if (openDetails && event.currentTarget.contains(openDetails)) {
        event.preventDefault();
        event.stopPropagation();
        openDetails.open = false;
        try {
          openDetails.querySelector(':scope > summary')?.focus();
        } catch (_) {}
      }
    }
  }, /*#__PURE__*/React.createElement("summary", {
    className: "min-h-11 cursor-pointer rounded py-2.5 font-black text-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-600"
  }, /*#__PURE__*/React.createElement("h5", {
    className: "inline"
  }, tr('sources', 'Teaching sources and evidence')), sources.length ? ' (' + sources.length + ')' : ''), /*#__PURE__*/React.createElement("div", {
    className: "mt-3 space-y-3"
  }, sources.length ? /*#__PURE__*/React.createElement("ul", {
    className: "space-y-3"
  }, sources.map((source, index) => {
    const href = _ltsSafeUrl(source.url);
    return /*#__PURE__*/React.createElement("li", {
      key: source.id || index,
      className: "rounded-lg border border-slate-200 p-3 text-sm text-slate-800"
    }, /*#__PURE__*/React.createElement("p", {
      className: "font-bold"
    }, href ? /*#__PURE__*/React.createElement("a", {
      href: href,
      target: "_blank",
      rel: "noopener noreferrer",
      className: "text-indigo-800 underline"
    }, _ltsText(source.title) || href) : _ltsText(source.title) || tr('source_unavailable', 'Source link unavailable')), /*#__PURE__*/React.createElement("p", null, [_ltsText(source.author), _ltsText(source.publishedAt), source.evidenceKind === 'general-practice' ? tr('evidence_general', 'General instructional practice') : source.evidenceKind === 'content-specific' ? tr('evidence_content', 'Content-specific guidance') : ''].filter(Boolean).join(' · ')), Array.isArray(source.recommendations) && source.recommendations.length > 0 && /*#__PURE__*/React.createElement("ul", {
      className: "mt-2 list-disc space-y-1 ps-5"
    }, source.recommendations.filter(recommendation => recommendation && typeof recommendation === 'object').map((recommendation, offset) => /*#__PURE__*/React.createElement("li", {
      key: recommendation.id || offset
    }, bt(_ltsText(recommendation.text)), _ltsLocator(recommendation.locator) ? ' (' + _ltsLocator(recommendation.locator) + ')' : ''))), (source.scope || source.evidenceLevel || source.retrievedAt) && /*#__PURE__*/React.createElement("details", {
      className: "mt-2"
    }, /*#__PURE__*/React.createElement("summary", {
      className: "min-h-11 cursor-pointer py-3 text-sm leading-5 font-bold text-indigo-800 underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-600"
    }, tr('about_source', 'About this source')), source.scope && /*#__PURE__*/React.createElement("p", {
      className: "mt-1"
    }, tr('scope_label', 'Scope:'), " ", _ltsText(source.scope)), source.evidenceLevel && /*#__PURE__*/React.createElement("p", null, tr('evidence_level', 'Evidence level:'), " ", _ltsText(source.evidenceLevel)), source.retrievedAt && /*#__PURE__*/React.createElement("p", {
      className: "text-xs text-slate-600"
    }, tr('retrieved', 'Retrieved:'), " ", /*#__PURE__*/React.createElement("time", {
      dateTime: _ltsText(source.retrievedAt)
    }, _ltsReadableDate(source.retrievedAt)))));
  })) : /*#__PURE__*/React.createElement("p", {
    className: "text-sm text-slate-700"
  }, tr('no_sources', 'No research sources are attached to this version. Review the teaching choices against your lesson and learners.')))))));
}
function _ltsEscapeHtml(value) {
  return String(value == null ? '' : value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
function _ltsExportPalette(themeKey) {
  const k = String(themeKey || 'default');
  const map = {
    default: {
      scheme: 'light',
      bg: '#f8fafc',
      fg: '#0f172a',
      h1: '#1e1b4b',
      h2: '#312e81',
      accent: '#4338ca',
      muted: '#475569',
      cardBg: '#ffffff',
      border: '#cbd5e1',
      headBorder: '#e2e8f0',
      pillBg: '#eef2ff',
      pillFg: '#3730a3',
      pillBorder: '#c7d2fe',
      label: '#334155',
      draftBg: '#fffbeb',
      draftBorder: '#d97706',
      draftFg: '#78350f',
      bw: '1px'
    },
    warm: {
      scheme: 'light',
      bg: '#fff1e6',
      fg: '#432714',
      h1: '#432714',
      h2: '#5c3419',
      accent: '#a85b2f',
      muted: '#6b3f21',
      cardBg: '#fffaf5',
      border: '#a85b2f',
      headBorder: '#d9a482',
      pillBg: '#f6dcc9',
      pillFg: '#432714',
      pillBorder: '#a85b2f',
      label: '#5c3419',
      draftBg: '#f6dcc9',
      draftBorder: '#a85b2f',
      draftFg: '#432714',
      bw: '1px'
    },
    sepia: {
      scheme: 'light',
      bg: '#f4ecd8',
      fg: '#3d2c1e',
      h1: '#3d2c1e',
      h2: '#523b28',
      accent: '#8c6b43',
      muted: '#5c4632',
      cardBg: '#faf5e8',
      border: '#8c6b43',
      headBorder: '#cbb58d',
      pillBg: '#ebe0c6',
      pillFg: '#3d2c1e',
      pillBorder: '#8c6b43',
      label: '#523b28',
      draftBg: '#ebe0c6',
      draftBorder: '#8c6b43',
      draftFg: '#3d2c1e',
      bw: '1px'
    },
    blue: {
      scheme: 'light',
      bg: '#eaf3ff',
      fg: '#172947',
      h1: '#172947',
      h2: '#1e3a66',
      accent: '#3b6ea5',
      muted: '#2c476e',
      cardBg: '#f7fbff',
      border: '#3b6ea5',
      headBorder: '#9cbde0',
      pillBg: '#d8e8fc',
      pillFg: '#172947',
      pillBorder: '#3b6ea5',
      label: '#1e3a66',
      draftBg: '#d8e8fc',
      draftBorder: '#3b6ea5',
      draftFg: '#172947',
      bw: '1px'
    },
    green: {
      scheme: 'light',
      bg: '#eaf7ee',
      fg: '#163522',
      h1: '#163522',
      h2: '#1e4a2f',
      accent: '#2f7a4d',
      muted: '#28573a',
      cardBg: '#f6fcf8',
      border: '#2f7a4d',
      headBorder: '#94c9a8',
      pillBg: '#d6eedd',
      pillFg: '#163522',
      pillBorder: '#2f7a4d',
      label: '#1e4a2f',
      draftBg: '#d6eedd',
      draftBorder: '#2f7a4d',
      draftFg: '#163522',
      bw: '1px'
    },
    rose: {
      scheme: 'light',
      bg: '#fff0f4',
      fg: '#451a2b',
      h1: '#451a2b',
      h2: '#5e233b',
      accent: '#a8476a',
      muted: '#6b2c45',
      cardBg: '#fff8fa',
      border: '#a8476a',
      headBorder: '#dea0b6',
      pillBg: '#fadce6',
      pillFg: '#451a2b',
      pillBorder: '#a8476a',
      label: '#5e233b',
      draftBg: '#fadce6',
      draftBorder: '#a8476a',
      draftFg: '#451a2b',
      bw: '1px'
    },
    dyslexia: {
      scheme: 'light',
      bg: '#fdf6e3',
      fg: '#2b261d',
      h1: '#2b261d',
      h2: '#3f3829',
      accent: '#8f7a4d',
      muted: '#4f4635',
      cardBg: '#fffdf5',
      border: '#8f7a4d',
      headBorder: '#d1c29e',
      pillBg: '#f3e8ca',
      pillFg: '#2b261d',
      pillBorder: '#8f7a4d',
      label: '#3f3829',
      draftBg: '#f3e8ca',
      draftBorder: '#8f7a4d',
      draftFg: '#2b261d',
      bw: '1px'
    },
    dim: {
      scheme: 'light',
      bg: '#e6e8ec',
      fg: '#1c2026',
      h1: '#1c2026',
      h2: '#2a3038',
      accent: '#525b68',
      muted: '#3b424d',
      cardBg: '#f1f3f5',
      border: '#667080',
      headBorder: '#b7c0cc',
      pillBg: '#d8dde4',
      pillFg: '#1c2026',
      pillBorder: '#667080',
      label: '#2a3038',
      draftBg: '#d8dde4',
      draftBorder: '#667080',
      draftFg: '#1c2026',
      bw: '1px'
    },
    dark: {
      scheme: 'dark',
      bg: '#0f172a',
      fg: '#f1f5f9',
      h1: '#e0e7ff',
      h2: '#c7d2fe',
      accent: '#818cf8',
      muted: '#cbd5e1',
      cardBg: '#1e293b',
      border: '#475569',
      headBorder: '#334155',
      pillBg: '#312e81',
      pillFg: '#e0e7ff',
      pillBorder: '#818cf8',
      label: '#cbd5e1',
      draftBg: '#451a03',
      draftBorder: '#f59e0b',
      draftFg: '#fde68a',
      bw: '1px'
    },
    highContrast: {
      scheme: 'dark',
      bg: '#000000',
      fg: '#ffffff',
      h1: '#ffff00',
      h2: '#ffff00',
      accent: '#ffff00',
      muted: '#ffffff',
      cardBg: '#000000',
      border: '#ffffff',
      headBorder: '#ffff00',
      pillBg: '#000000',
      pillFg: '#ffff00',
      pillBorder: '#ffff00',
      label: '#ffff00',
      draftBg: '#000000',
      draftBorder: '#ffff00',
      draftFg: '#ffff00',
      bw: '2px'
    }
  };
  return map[k] || map.default;
}
function _ltsBuildScriptHtml(version, opts) {
  const v = version && typeof version === 'object' ? version : {};
  const cfg = opts && typeof opts === 'object' ? opts : {};
  const p = _ltsExportPalette(cfg.readingTheme);
  const esc = _ltsEscapeHtml;
  const title = _ltsText(cfg.title || v.title) || 'Teaching Script';
  const steps = Array.isArray(v.steps) ? v.steps.filter(s => s && typeof s === 'object') : [];
  const totalMinutes = Number.isFinite(Number(v.durationMinutes)) ? Number(v.durationMinutes) : steps.reduce((sum, s) => sum + (Number.isFinite(Number(s.minutes)) ? Number(s.minutes) : 0), 0);
  const grade = _ltsText(cfg.grade || v.inputSnapshot?.settings?.grade);
  const subject = _ltsText(cfg.subject || v.inputSnapshot?.settings?.subject);
  const langTag = _ltsResolveLangTag(cfg.language || v.inputSnapshot?.settings?.language || typeof document !== 'undefined' && document.documentElement?.lang);
  const sampleText = [title].concat(steps.map(s => _ltsText(s.title) + ' ' + _ltsText(s.teacherSays))).join(' ');
  const htmlDir = _ltsIsRtl(langTag, sampleText) ? 'rtl' : 'ltr';
  const exportedDate = (() => {
    try {
      return new Date().toLocaleDateString(langTag || undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    } catch (_) {
      return '';
    }
  })();
  const stepCards = steps.length > 0 ? steps.map((step, idx) => {
    const mins = Number.isFinite(Number(step.minutes)) ? `${Number(step.minutes)} min` : '';
    const rows = [['Teacher Says', step.teacherSays], ['Learners Do', step.studentDoes], ['Check for Understanding', step.checkQuestion], ['Possible Learner Response', step.possibleResponse], ['If Learners Need Support', step.ifStruggling], ['If Learners Are Ready to Go Further', step.ifReady]].filter(([, val]) => _ltsText(val).trim());
    return `<article class="step" dir="auto">` + `<div class="step-head"><h2 dir="auto">${idx + 1}. ${esc(_ltsText(step.title) || 'Step ' + (idx + 1))}</h2>${mins ? `<span class="pill">${esc(mins)}</span>` : ''}</div>` + rows.map(([label, val]) => `<div class="field" dir="auto"><strong>${esc(label)}:</strong> <p dir="auto">${esc(_ltsText(val))}</p></div>`).join('') + `</article>`;
  }).join('') : '<p class="muted">No script steps recorded.</p>';
  const _bpApi = typeof window !== 'undefined' && window.AlloModules && window.AlloModules.BrandProfile || null;
  const _bp = cfg && cfg.brandProfile || (_bpApi && typeof _bpApi.getActiveBrandProfile === 'function' ? _bpApi.getActiveBrandProfile() : null);
  const _brandHeader = _bp && _bpApi && typeof _bpApi.brandProfileToHeaderHTML === 'function' ? _bpApi.brandProfileToHeaderHTML(_bp) : '';
  const _brandFooter = _bp && _bpApi && typeof _bpApi.brandProfileToFooterHTML === 'function' ? _bpApi.brandProfileToFooterHTML(_bp) : '';
  return `<!DOCTYPE html><html lang="${esc(langTag)}" dir="${htmlDir}"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">` + `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data:; base-uri 'none'; form-action 'none'; object-src 'none';"><meta name="referrer" content="no-referrer">` + `<title>${esc(title)}</title>` + `<style>:root{color-scheme:${p.scheme};-webkit-print-color-adjust:exact;print-color-adjust:exact}@page{margin:12mm}body{font-family:system-ui,-apple-system,sans-serif;max-width:840px;margin:0 auto;padding:22px 16px;color:${p.fg};line-height:1.55;background:${p.bg}}header{border-bottom:3px solid ${p.accent};padding-bottom:10px;margin-bottom:16px}h1{margin:0 0 6px;font-size:20px;color:${p.h1}}.meta{display:flex;flex-wrap:wrap;gap:12px;font-size:12px;color:${p.muted}}.draft{background:${p.draftBg};border:${p.bw} solid ${p.draftBorder};color:${p.draftFg};padding:8px 12px;border-radius:8px;font-weight:700;font-size:12px;margin-bottom:14px}.step{background:${p.cardBg};border:${p.bw} solid ${p.border};border-radius:10px;padding:14px 16px;margin-bottom:12px;page-break-inside:avoid;color:${p.fg}}.step-head{display:flex;justify-content:space-between;align-items:center;gap:10px;border-bottom:1px solid ${p.headBorder};padding-bottom:6px;margin-bottom:8px}.step-head h2{margin:0;font-size:15px;color:${p.h2}}.pill{font-size:11px;font-weight:800;padding:2px 8px;border-radius:999px;background:${p.pillBg};color:${p.pillFg};border:${p.bw} solid ${p.pillBorder}}.field{margin-bottom:6px;font-size:13px}.field strong{color:${p.label};font-size:11.5px;text-transform:uppercase;letter-spacing:.03em}.field p{margin:2px 0 0;white-space:pre-wrap;color:${p.fg}}.muted{color:${p.muted};font-style:italic}footer{margin-top:18px;font-size:11px;color:${p.muted};text-align:center}@media print{:root{color-scheme:light}body{background:#ffffff!important;color:#0f172a!important;padding:0}header{border-bottom-color:#4338ca!important}h1{color:#1e1b4b!important}.step{background:#ffffff!important;border:1px solid #cbd5e1!important;color:#0f172a!important}.step-head{border-bottom-color:#e2e8f0!important}.step-head h2{color:#312e81!important}.pill{background:#eef2ff!important;color:#3730a3!important;border:1px solid #c7d2fe!important}.field strong{color:#334155!important}.field p{color:#0f172a!important}.draft{background:#fffbeb!important;border:1px solid #d97706!important;color:#78350f!important}.meta,.muted,footer{color:#475569!important}}</style>` + `</head><body>` + _brandHeader + `<header><h1>${esc(title)}</h1><div class="meta">` + (totalMinutes > 0 ? `<span><strong>Total Time:</strong> ${totalMinutes} min</span>` : '') + `<span><strong>Steps:</strong> ${steps.length}</span>` + (grade ? `<span><strong>Grade:</strong> ${esc(grade)}</span>` : '') + (subject ? `<span><strong>Subject:</strong> ${esc(subject)}</span>` : '') + (exportedDate ? `<span><strong>Exported:</strong> ${esc(exportedDate)}</span>` : '') + `</div></header>` + `<main>` + (cfg.isDraft ? `<div class="draft">UNSAVED DRAFT — review and save inside AlloFlow before teaching.</div>` : '') + `${stepCards}</main>` + _brandFooter + `<footer>Generated by AlloFlow Teaching Script &bull; Offline-safe CSP HTML Export</footer>` + `</body></html>`;
}
function _ltsBuildPlainText(version, opts) {
  const v = version && typeof version === 'object' ? version : {};
  const cfg = opts && typeof opts === 'object' ? opts : {};
  const steps = Array.isArray(v.steps) ? v.steps.filter(s => s && typeof s === 'object') : [];
  if (!steps.length) return '';
  const settings = v.inputSnapshot?.settings || {};
  const title = _ltsText(cfg.title || v.title) || 'Teaching Script';
  const totalMinutes = Number.isFinite(Number(v.durationMinutes)) ? Number(v.durationMinutes) : steps.reduce((sum, s) => sum + (Number.isFinite(Number(s.minutes)) ? Number(s.minutes) : 0), 0);
  const scope = v.schemaVersion !== 1 && v.scope === 'lesson' ? 'Whole lesson' : 'Direct-instruction segment';
  const lines = [title];
  const meta = [scope, totalMinutes > 0 ? totalMinutes + ' minutes' : '', _ltsGradeLabel(cfg.grade || settings.grade)].filter(Boolean);
  if (meta.length) lines.push(meta.join(' · '));
  lines.push('Pacing overview: ' + steps.length + ' steps' + (totalMinutes > 0 ? ' · ' + totalMinutes + ' minutes total' : ''));
  if (_ltsText(settings.subject) || _ltsText(settings.topic)) {
    lines.push([_ltsText(settings.subject) ? 'Subject: ' + _ltsText(settings.subject) : '', _ltsText(settings.topic) ? 'Topic: ' + _ltsText(settings.topic) : ''].filter(Boolean).join(' · '));
  }
  if (_ltsText(settings.goal)) lines.push('Goal: ' + _ltsText(settings.goal));
  if (_ltsText(settings.standard)) lines.push('Standard: ' + _ltsText(settings.standard));
  let elapsed = 0;
  steps.forEach((step, idx) => {
    const mins = Number.isFinite(Number(step.minutes)) ? Number(step.minutes) : 0;
    const startMin = elapsed;
    elapsed += mins;
    const phase = step.phase && Object.prototype.hasOwnProperty.call(_LTS_PHASES, step.phase) ? _LTS_PHASES[step.phase] : _ltsText(step.phase);
    const headerMeta = [mins > 0 ? mins + ' min' : '', phase].filter(Boolean).join(' · ');
    const timingSpan = mins > 0 ? ' [' + startMin + '–' + elapsed + ' min]' : '';
    lines.push('', idx + 1 + '. ' + (_ltsText(step.title) || 'Step ' + (idx + 1)) + (headerMeta ? ' (' + headerMeta + ')' : '') + timingSpan);
    [['Teacher says', step.teacherSays], ['Learners do', step.studentDoes], ['Check for understanding', step.checkQuestion], ['Possible learner response', step.possibleResponse], ['If learners need support', step.ifStruggling], ['If learners are ready to go further', step.ifReady]].forEach(([label, val]) => {
      const clean = _ltsText(val).trim();
      if (clean) lines.push(label + ': ' + clean);
    });
  });
  return lines.join('\n').trim();
}
LessonTeachingScriptView.helpers = Object.freeze({
  buildScriptHtml: _ltsBuildScriptHtml,
  buildPlainText: _ltsBuildPlainText
});
  window.AlloModules = window.AlloModules || {};
  window.AlloModules.LessonTeachingScriptView = LessonTeachingScriptView;
  window.AlloModules.ViewLessonTeachingScriptModule = true;
})();
