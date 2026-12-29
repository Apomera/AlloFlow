/**
 * AlloFlow — Student Join Panel Module
 *
 * Sidebar panel shown to students who are NOT yet in a session. Collapsed
 * by default (one-line "Join" pill); expands to a 5-character code entry form
 * plus optional host-ID override input.
 *
 * Extracted from AlloFlowANTI.txt lines 21356-21424 (May 2026).
 *
 * Required props (12):
 *   appId, handleSetIsJoinPanelExpandedToFalse,
 *   handleSetIsJoinPanelExpandedToTrue, isJoinPanelExpanded,
 *   joinAppIdInput, joinClassSession, joinCodeInput, setJoinAppIdInput,
 *   setJoinCodeInput, t
 *
 * Icons (from window globals): Minimize, Wifi, ArrowRight
 */
const StudentJoinThemeFallbackContext = (window.React && window.React.createContext)
  ? window.React.createContext({ theme: 'light', colorOverlay: 'none' })
  : null;

const cx = (...parts) => parts.filter(Boolean).join(' ');

const normalizeJoinCode = (value) => {
  const raw = String(value || '').trim();
  if (!raw) return '';
  const urlMatch = raw.match(/(?:[?&#](?:join|code|room|session)=|\/join\/)([A-Za-z0-9]{5})\b/i);
  if (urlMatch && urlMatch[1]) return urlMatch[1].toUpperCase();
  if (/[\s:/=?#&]/.test(raw)) {
    const tokens = raw.split(/[^A-Za-z0-9]+/).filter(Boolean);
    const fiveWithDigit = tokens.find((tok) => tok.length === 5 && /\d/.test(tok));
    if (fiveWithDigit) return fiveWithDigit.toUpperCase();
    const lastFive = [...tokens].reverse().find((tok) => tok.length === 5 && !/^(?:HTTPS|CLASS|ENTER|CODES?)$/i.test(tok));
    if (lastFive) return lastFive.toUpperCase();
  }
  return raw.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5);
};

function getStudentJoinThemeStyles(themeContext = {}) {
  const theme = themeContext.theme || 'light';
  const colorOverlay = themeContext.colorOverlay || 'none';
  if (theme === 'contrast') {
    return {
      panel: 'bg-black text-white border-4 border-yellow-400 shadow-none',
      hoverPanel: 'hover:bg-yellow-400 hover:text-black',
      icon: 'bg-black text-yellow-400 border-2 border-yellow-400',
      title: 'text-yellow-400',
      text: 'text-white',
      muted: 'text-yellow-400',
      input: 'bg-black border-yellow-400 text-yellow-400 placeholder:text-yellow-200 focus-visible:border-yellow-400 focus-visible:ring-yellow-400',
      primary: 'bg-yellow-400 hover:bg-yellow-300 text-black shadow-none focus-visible:ring-yellow-400',
      focusOffset: 'focus-visible:ring-offset-black',
      arrow: 'bg-yellow-400 text-black',
      slotFilled: 'bg-yellow-400 border-yellow-400',
      slotEmpty: 'bg-black border-yellow-400/60',
      readyText: 'text-yellow-400',
    };
  }
  if (theme === 'dark') {
    return {
      panel: 'bg-slate-900 text-slate-100 border border-slate-700 shadow-2xl shadow-slate-950/50',
      hoverPanel: 'hover:bg-slate-800',
      icon: 'bg-indigo-950 text-indigo-200 border border-indigo-700',
      title: 'text-slate-100',
      text: 'text-slate-300',
      muted: 'text-slate-400',
      input: 'bg-slate-950 border-slate-600 text-slate-100 placeholder:text-slate-400 focus-visible:border-indigo-400 focus-visible:ring-indigo-500',
      primary: 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-none focus-visible:ring-indigo-400',
      focusOffset: 'focus-visible:ring-offset-slate-900',
      arrow: 'bg-indigo-600 text-white',
      slotFilled: 'bg-indigo-400 border-indigo-400',
      slotEmpty: 'bg-slate-800 border-slate-600',
      readyText: 'text-emerald-300',
    };
  }
  const overlayPanel = colorOverlay === 'blue' ? 'bg-blue-50 border-blue-200 shadow-blue-500/10'
    : colorOverlay === 'peach' ? 'bg-orange-50 border-orange-200 shadow-orange-500/10'
    : colorOverlay === 'yellow' ? 'bg-yellow-50 border-yellow-300 shadow-yellow-500/10'
    : 'bg-white border-slate-400 shadow-indigo-500/10';
  const overlayIcon = colorOverlay === 'blue' ? 'bg-blue-100 text-blue-700 border-blue-200'
    : colorOverlay === 'peach' ? 'bg-orange-100 text-orange-700 border-orange-200'
    : colorOverlay === 'yellow' ? 'bg-yellow-100 text-yellow-800 border-yellow-300'
    : 'bg-indigo-50 text-indigo-600 border-indigo-100';
  return {
    panel: overlayPanel,
    hoverPanel: colorOverlay === 'none' ? 'hover:bg-slate-50' : 'hover:bg-white/60',
    icon: overlayIcon,
    title: 'text-slate-800',
    text: 'text-slate-600',
    muted: 'text-slate-600',
    input: 'bg-white border-slate-400 text-slate-700 placeholder:text-slate-600 focus-visible:border-indigo-500 focus-visible:ring-indigo-500',
    primary: 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-200 focus-visible:ring-indigo-500',
    focusOffset: 'focus-visible:ring-offset-white',
    arrow: 'bg-indigo-600 text-white',
    slotFilled: 'bg-indigo-600 border-indigo-600',
    slotEmpty: 'bg-slate-100 border-slate-300',
    readyText: 'text-emerald-700',
  };
}

const _STUDENT_JOIN_PANEL_A11Y_CSS = `
[data-student-join-panel="true"] :where(button, a, summary, input, select, textarea, label) {
  touch-action: manipulation;
}
[data-student-join-panel="true"] :where(button, a, summary, input, select, textarea, [tabindex]):focus-visible {
  outline: 2px solid #4f46e5;
  outline-offset: 2px;
}
@media (forced-colors: active) {
  [data-student-join-panel="true"] :focus-visible {
    outline: 2px solid Highlight !important;
    outline-offset: 2px !important;
  }
}
@media (prefers-reduced-motion: reduce) {
  [data-student-join-panel="true"],
  [data-student-join-panel="true"] * {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
@media print {
  [data-student-join-panel="true"],
  div.fixed:has(> [data-student-join-panel="true"]) {
    display: none !important;
  }
}
@media screen {
  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-student-join-panel="true"],
  [data-student-join-panel="true"][data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) {
    background-color: var(--allo-rt-surface-raised, #fffaf5) !important;
    color: var(--allo-rt-fg, #432714) !important;
    border-color: var(--allo-rt-border, #a85b2f) !important;
  }
  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-student-join-panel="true"] :where(div,section,article)[class*="bg-"]:not([class*="bg-indigo-600"]):not([class*="bg-indigo-700"]):not([class*="bg-emerald-700"]) {
    background-color: var(--allo-rt-surface-muted, #f6dcc9) !important;
    border-color: var(--allo-rt-border, #a85b2f) !important;
    color: var(--allo-rt-fg, #432714) !important;
  }
  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-student-join-panel="true"] :where(h1,h2,h3,h4,p,span,strong,em,li,label,summary,div) {
    color: var(--allo-rt-fg, #432714) !important;
  }
  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-student-join-panel="true"] :is(input,select,textarea,button:not([class*="bg-indigo-600"]):not([class*="bg-indigo-700"]):not([class*="bg-emerald-700"])) {
    background-color: var(--allo-rt-control, #fffaf5) !important;
    border-color: var(--allo-rt-border, #a85b2f) !important;
    color: var(--allo-rt-fg, #432714) !important;
  }
  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-student-join-panel="true"] :is([class*="bg-indigo-600"],[class*="bg-indigo-700"],[class*="bg-emerald-700"]),
  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-student-join-panel="true"] :is([class*="bg-indigo-600"],[class*="bg-indigo-700"],[class*="bg-emerald-700"]) * {
    color: #ffffff !important;
  }
  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-student-join-panel="true"],
  [data-student-join-panel="true"][data-reading-theme="dark"] {
    background-color: #1e293b !important;
    border-color: #475569 !important;
    color: #f1f5f9 !important;
    color-scheme: dark;
  }
  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-student-join-panel="true"] :where(div,section,article)[class*="bg-"]:not([class*="bg-indigo-600"]):not([class*="bg-indigo-700"]):not([class*="bg-emerald-700"]) {
    background-color: #0f172a !important;
    border-color: #475569 !important;
    color: #f1f5f9 !important;
  }
  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-student-join-panel="true"] :where(h1,h2,h3,h4,p,span,strong,em,li,label,summary,div) {
    color: #f1f5f9 !important;
  }
  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-student-join-panel="true"] :is([class*="bg-indigo-600"],[class*="bg-indigo-700"]) {
    background-color: #4338ca !important;
    border-color: #818cf8 !important;
    color: #ffffff !important;
  }
  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-student-join-panel="true"] :is([class*="bg-indigo-600"],[class*="bg-indigo-700"],[class*="bg-emerald-700"]) * {
    color: #ffffff !important;
  }
  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-student-join-panel="true"] :is(input,select,textarea,button:not([class*="bg-indigo-600"]):not([class*="bg-indigo-700"]):not([class*="bg-emerald-700"])) {
    background-color: #0f172a !important;
    border-color: #64748b !important;
    color: #f8fafc !important;
  }
  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-student-join-panel="true"] :focus-visible {
    outline: 3px solid #93c5fd !important;
    outline-offset: 2px !important;
  }
  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-student-join-panel="true"],
  [data-student-join-panel="true"][data-reading-theme="highContrast"] {
    background-color: #000000 !important;
    border: 2px solid #ffff00 !important;
    color: #ffffff !important;
    color-scheme: dark;
  }
  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-student-join-panel="true"] :where(div,section,article)[class*="bg-"]:not([class*="bg-indigo-600"]):not([class*="bg-indigo-700"]):not([class*="bg-emerald-700"]) {
    background-color: #000000 !important;
    border: 2px solid #ffffff !important;
    color: #ffffff !important;
  }
  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-student-join-panel="true"] :where(h1,h2,h3,h4,p,span,strong,em,li,label,summary,div) {
    color: #ffffff !important;
  }
  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-student-join-panel="true"] :where(h1,h2,h3,h4) {
    color: #ffff00 !important;
  }
  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-student-join-panel="true"] :is([class*="bg-indigo-600"],[class*="bg-indigo-700"],[class*="bg-emerald-700"]) {
    background-color: #ffff00 !important;
    border: 2px solid #ffff00 !important;
    color: #000000 !important;
  }
  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-student-join-panel="true"] :is([class*="bg-indigo-600"],[class*="bg-indigo-700"],[class*="bg-emerald-700"]) * {
    color: #000000 !important;
  }
  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-student-join-panel="true"] button:not([class*="bg-indigo-600"]):not([class*="bg-indigo-700"]):not([class*="bg-emerald-700"]) {
    background-color: #000000 !important;
    border: 2px solid #ffff00 !important;
    color: #ffff00 !important;
  }
  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-student-join-panel="true"] :is(input,select,textarea) {
    background-color: #000000 !important;
    border: 2px solid #ffffff !important;
    color: #ffffff !important;
  }
  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-student-join-panel="true"] :focus-visible,
  [data-student-join-panel="true"][data-reading-theme="highContrast"] :focus-visible {
    outline: 3px solid #ffff00 !important;
    outline-offset: 2px !important;
  }
}
`;
function _ensureStudentJoinPanelA11yCss() {
  if (typeof document === 'undefined' || !document.head || typeof document.getElementById !== 'function' || typeof document.createElement !== 'function') return;
  if (document.getElementById('allo-student-join-panel-a11y-css')) return;
  const s = document.createElement('style');
  s.id = 'allo-student-join-panel-a11y-css';
  s.textContent = _STUDENT_JOIN_PANEL_A11Y_CSS;
  document.head.appendChild(s);
}
_ensureStudentJoinPanelA11yCss();

function StudentJoinPanel({
  appId,
  handleSetIsJoinPanelExpandedToFalse,
  handleSetIsJoinPanelExpandedToTrue,
  isJoinPanelExpanded,
  joinAppIdInput,
  joinClassSession,
  joinCodeInput,
  setJoinAppIdInput,
  setJoinCodeInput,
  t,
}) {
  const noop = () => null;
  const Minimize = window.Minimize || noop;
  const Wifi = window.Wifi || noop;
  const ArrowRight = window.ArrowRight || noop;
  const titleId = 'student-join-panel-title';
  const collapsedTitleId = 'student-join-panel-collapsed-title';
  const instructionsId = 'student-join-panel-instructions';
  const hostInputId = 'student-join-host-id';
  const codeInputId = 'student-join-code';
  const cleanJoinCode = normalizeJoinCode(joinCodeInput);
  const canJoin = cleanJoinCode.length >= 5;
  const themeContext = React.useContext(window.AlloThemeContext || StudentJoinThemeFallbackContext);
  const styles = getStudentJoinThemeStyles(themeContext);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [isOffline, setIsOffline] = React.useState(() => (typeof navigator !== 'undefined' && navigator.onLine === false));
  const submittingRef = React.useRef(false);
  const mountedRef = React.useRef(true);
  const codeInputRef = React.useRef(null);
  const collapsedBtnRef = React.useRef(null);
  const prevExpandedRef = React.useRef(isJoinPanelExpanded);
  React.useEffect(() => {
    _ensureStudentJoinPanelA11yCss();
    mountedRef.current = true;
    const onOnline = () => setIsOffline(false);
    const onOffline = () => setIsOffline(true);
    if (typeof window !== 'undefined') {
      window.addEventListener('online', onOnline);
      window.addEventListener('offline', onOffline);
    }
    return () => {
      mountedRef.current = false;
      if (typeof window !== 'undefined') {
        window.removeEventListener('online', onOnline);
        window.removeEventListener('offline', onOffline);
      }
    };
  }, []);
  React.useEffect(() => {
    if (prevExpandedRef.current !== isJoinPanelExpanded) {
      prevExpandedRef.current = isJoinPanelExpanded;
      const target = isJoinPanelExpanded ? codeInputRef.current : collapsedBtnRef.current;
      if (target && typeof target.focus === 'function') {
        try { target.focus({ preventScroll: true }); } catch (_) {}
      }
    }
  }, [isJoinPanelExpanded]);
  const triggerJoin = () => {
    if (!canJoin || submittingRef.current) return;
    submittingRef.current = true;
    setIsSubmitting(true);
    let pending;
    try {
      pending = joinClassSession(cleanJoinCode);
    } catch (err) {
      pending = Promise.reject(err);
    }
    Promise.resolve(pending)
      .catch(() => {})
      .finally(() => {
        submittingRef.current = false;
        if (mountedRef.current) setIsSubmitting(false);
      });
  };
  const handleJoinSubmit = (e) => {
    e.preventDefault();
    triggerJoin();
  };

  const tx = (key, fallback) => {
    try {
      const value = typeof t === 'function' ? t(key) : '';
      return typeof value === 'string' && value && value !== key ? value : fallback;
    } catch (_) {
      return fallback;
    }
  };
  const bionicHookRef = React.useRef(typeof window !== 'undefined' && typeof window.__alloUseBionic === 'function' ? window.__alloUseBionic : () => false);
  const bionicOn = bionicHookRef.current();
  const bt = (s) => (bionicOn && typeof s === 'string' && typeof window !== 'undefined' && typeof window.__alloBionicReact === 'function')
    ? window.__alloBionicReact(s)
    : s;
  const panelRef = React.useRef(null);
  const [readingTheme, setReadingTheme] = React.useState(() => {
    try { return (typeof window !== 'undefined' && window.__alloReadingSettings && typeof window.__alloReadingSettings.get === 'function' && window.__alloReadingSettings.get()?.readingTheme) || ''; } catch (_) { return ''; }
  });
  const canOpenReadingSettings = () => typeof window !== 'undefined' && (
    (typeof window.__alloOpenReadingSettings === 'function' && !!(window.__alloReadingSettings && typeof window.__alloReadingSettings.get === 'function')) ||
    !!(window.AlloModules && window.AlloModules.UIFontLibrary && typeof window.AlloModules.UIFontLibrary.readingSettingsAvailable === 'function' && window.AlloModules.UIFontLibrary.readingSettingsAvailable())
  );
  const [rsReady, setRsReady] = React.useState(canOpenReadingSettings);
  const [isSpeakingJoin, setIsSpeakingJoin] = React.useState(false);
  const speakingJoinRef = React.useRef(false);
  const spokeJoinSynthRef = React.useRef(false);
  const isJoinGlobalMuted = () => {
    if (typeof window === 'undefined') return false;
    try {
      if (window.__alloMuted === true || window._alloGlobalMute === true || window._alloGlobalMuted === true) return true;
      if (typeof window.__alloIsGlobalMuted === 'function' && window.__alloIsGlobalMuted()) return true;
    } catch (_) {}
    return false;
  };
  const canSpeakJoin = Boolean(
    typeof window !== 'undefined' && (
      (window.AlloSpeechPlayer && typeof window.AlloSpeechPlayer.speak === 'function') ||
      (window.speechSynthesis && typeof window.SpeechSynthesisUtterance === 'function')
    )
  );
  const stopJoinSpeech = () => {
    speakingJoinRef.current = false;
    setIsSpeakingJoin(false);
    try { if (typeof window !== 'undefined' && window.AlloSpeechPlayer && typeof window.AlloSpeechPlayer.stop === 'function') window.AlloSpeechPlayer.stop(); } catch (_) {}
    if (spokeJoinSynthRef.current && typeof window !== 'undefined' && window.speechSynthesis && typeof window.speechSynthesis.cancel === 'function') {
      try { window.speechSynthesis.cancel(); } catch (_) {}
      spokeJoinSynthRef.current = false;
    }
  };
  const toggleJoinSpeech = () => {
    if (speakingJoinRef.current) { stopJoinSpeech(); return; }
    if (isJoinGlobalMuted()) { stopJoinSpeech(); return; }
    const spoken = [
      tx('session.join_panel_title', 'Join Class Session') + '.',
      tx('session.join_instructions', 'Enter your 5-character class code.'),
    ].filter(Boolean).join(' ');
    try {
      if (typeof window !== 'undefined' && window.AlloSpeechPlayer && typeof window.AlloSpeechPlayer.speak === 'function') {
        speakingJoinRef.current = true;
        setIsSpeakingJoin(true);
        Promise.resolve(window.AlloSpeechPlayer.speak(spoken)).catch(() => {
          if (speakingJoinRef.current) { speakingJoinRef.current = false; setIsSpeakingJoin(false); }
        });
        return;
      }
      if (typeof window !== 'undefined' && window.speechSynthesis && typeof window.SpeechSynthesisUtterance === 'function') {
        window.speechSynthesis.cancel();
        const utter = new window.SpeechSynthesisUtterance(spoken);
        speakingJoinRef.current = true;
        spokeJoinSynthRef.current = true;
        setIsSpeakingJoin(true);
        utter.onend = () => { spokeJoinSynthRef.current = false; speakingJoinRef.current = false; setIsSpeakingJoin(false); };
        utter.onerror = () => { spokeJoinSynthRef.current = false; speakingJoinRef.current = false; setIsSpeakingJoin(false); };
        (function(_u){try{if(typeof window!=="undefined"){if((typeof window.__alloIsGlobalMuted==="function"&&window.__alloIsGlobalMuted())||window._alloGlobalMute===true||window._alloGlobalMuted===true||window.__alloFlowMuted===true||window.__alloSoundMuted===true||(typeof window.__alloIsTtsOff==="function"&&window.__alloIsTtsOff())||(typeof window.__alloIsTtsDisabled==="function"&&window.__alloIsTtsDisabled())){try{if(_u&&typeof _u.onend==="function")_u.onend();}catch(_){}return;}try{var _rc=window.localStorage&&window.localStorage.getItem("alloflow_ai_config");if(_rc){var _pc=JSON.parse(_rc,function(k,v){return(k==="__proto__"||k==="constructor"||k==="prototype")?undefined:v;});if(_pc&&_pc.ttsProvider==="off"){try{if(_u&&typeof _u.onend==="function")_u.onend();}catch(_){}return;}}}catch(_){}if(_u){if(!_u.lang||!/^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/i.test(String(_u.lang))){var _dl=(typeof document!=="undefined"&&document.documentElement&&document.documentElement.lang)||"en";_u.lang=/^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/i.test(_dl)?_dl:"en";}if(typeof window.__alloVoiceVolume==="number"&&isFinite(window.__alloVoiceVolume))_u.volume=Math.max(0,Math.min(1,window.__alloVoiceVolume));if(typeof window.__alloPlaybackRate==="number"&&isFinite(window.__alloPlaybackRate)&&window.__alloPlaybackRate>0)_u.rate=Math.max(0.5,Math.min(2,window.__alloPlaybackRate));}}}catch(_){}window.speechSynthesis.speak(_u);})(utter);
      }
    } catch (_) { spokeJoinSynthRef.current = false; speakingJoinRef.current = false; setIsSpeakingJoin(false); }
  };
  React.useEffect(() => {
    if (!isJoinPanelExpanded && (speakingJoinRef.current || spokeJoinSynthRef.current)) stopJoinSpeech();
  }, [isJoinPanelExpanded]);
  React.useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const syncReading = (e) => {
      setRsReady(canOpenReadingSettings());
      try {
        const nextTheme = (e && e.detail && typeof e.detail.readingTheme === 'string')
          ? e.detail.readingTheme
          : ((window.__alloReadingSettings && typeof window.__alloReadingSettings.get === 'function' && window.__alloReadingSettings.get()?.readingTheme) || '');
        setReadingTheme(nextTheme || '');
      } catch (_) {}
    };
    const onMute = () => { if (isJoinGlobalMuted() && speakingJoinRef.current) stopJoinSpeech(); };
    const onSpeechState = (e) => {
      const d = e && e.detail;
      if (d && (d.playing === false || d.isPlaying === false || d.status === 'idle' || d.status === 'stopped')) {
        speakingJoinRef.current = false;
        setIsSpeakingJoin(false);
      }
    };
    syncReading();
    window.addEventListener('alloflow:reading-settings-changed', syncReading);
    window.addEventListener('alloflow:module-registry-changed', syncReading);
    window.addEventListener('alloflow-mute-changed', onMute);
    window.addEventListener('allo-speech-state', onSpeechState);
    return () => {
      window.removeEventListener('alloflow:reading-settings-changed', syncReading);
      window.removeEventListener('alloflow:module-registry-changed', syncReading);
      window.removeEventListener('alloflow-mute-changed', onMute);
      window.removeEventListener('allo-speech-state', onSpeechState);
      if (speakingJoinRef.current || spokeJoinSynthRef.current) stopJoinSpeech();
    };
  }, []);
  const clearJoinCode = () => {
    setJoinCodeInput('');
    if (codeInputRef.current && typeof codeInputRef.current.focus === 'function') {
      try { codeInputRef.current.focus({ preventScroll: true }); } catch (_) {}
    }
  };

  const handleJoinHeaderRovingKeyDown = (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const isRtl = typeof document !== 'undefined' && ((document.documentElement && document.documentElement.dir === 'rtl') || (event.currentTarget && typeof window !== 'undefined' && typeof window.getComputedStyle === 'function' && window.getComputedStyle(event.currentTarget).direction === 'rtl'));
    const nextKey = isRtl ? 'ArrowLeft' : 'ArrowRight';
    const prevKey = isRtl ? 'ArrowRight' : 'ArrowLeft';
    if (event.key !== nextKey && event.key !== prevKey && event.key !== 'Home' && event.key !== 'End') return;
    const items = Array.from(event.currentTarget.querySelectorAll('button:not([disabled])'));
    const idx = items.indexOf(document.activeElement);
    if (items.length < 2 || idx === -1) return;
    event.preventDefault();
    if (event.key === 'Home') items[0].focus();
    else if (event.key === 'End') items[items.length - 1].focus();
    else items[(idx + (event.key === nextKey ? 1 : -1) + items.length) % items.length].focus();
  };

  const handleJoinPanelKeyDown = (event) => {
    if (!isJoinPanelExpanded || event.defaultPrevented || event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.key !== 'Escape') return;
    if (speakingJoinRef.current) {
      event.preventDefault();
      event.stopPropagation();
      stopJoinSpeech();
      return;
    }
    const openDetails = event.target && typeof event.target.closest === 'function' ? event.target.closest('details[open]') : null;
    if (openDetails) {
      event.preventDefault();
      event.stopPropagation();
      openDetails.open = false;
      const summary = openDetails.querySelector('summary');
      if (summary && typeof summary.focus === 'function') summary.focus();
    }
  };

  return (
    <div
      ref={panelRef}
      data-student-join-panel="true"
      data-help-key="student_join_panel"
      data-reading-theme={readingTheme && readingTheme !== 'default' ? readingTheme : undefined}
      onKeyDown={handleJoinPanelKeyDown}
      className={cx(styles.panel, 'no-print print:hidden rounded-3xl shadow-xl mb-4 shrink-0 animate-in slide-in-from-left-4 motion-reduce:animate-none duration-500 overflow-hidden transition-all motion-reduce:transition-none', isJoinPanelExpanded ? 'p-6' : 'p-2')}
      role="region"
      aria-labelledby={isJoinPanelExpanded ? titleId : collapsedTitleId}
    >
      {isJoinPanelExpanded ? (
        <div className="text-center relative">
          <div data-student-join-header-actions="true" onKeyDown={handleJoinHeaderRovingKeyDown} className="flex items-center justify-end gap-1 mb-1">
            {rsReady && (
              <button
                type="button"
                data-student-join-reading-settings="true"
                aria-haspopup="dialog"
                aria-label={tx('reading_settings.title', 'Reading & Display Settings')}
                title={tx('reading_settings.title', 'Reading & Display Settings')}
                onClick={(e) => {
                  const opts = { opener: e.currentTarget, container: panelRef.current, t };
                  if (typeof window.__alloOpenReadingSettings === 'function') window.__alloOpenReadingSettings(opts);
                  else if (window.AlloModules?.UIFontLibrary?.openReadingSettings) window.AlloModules.UIFontLibrary.openReadingSettings(opts);
                }}
                className={cx('min-w-11 min-h-11 inline-flex items-center justify-center px-2 text-xs font-black transition-colors motion-reduce:transition-none rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2', styles.muted, styles.hoverPanel, styles.focusOffset)}
              >
                <span aria-hidden="true">Aa</span>
              </button>
            )}
            {canSpeakJoin && (
              <button
                type="button"
                data-student-join-listen="true"
                aria-pressed={isSpeakingJoin}
                aria-label={isSpeakingJoin ? tx('common.stop', 'Stop') : tx('common.listen', 'Listen')}
                title={isSpeakingJoin ? tx('common.stop', 'Stop') : tx('common.listen', 'Listen')}
                onClick={toggleJoinSpeech}
                className={cx('min-w-11 min-h-11 inline-flex items-center justify-center px-2 text-xs font-bold transition-colors motion-reduce:transition-none rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2', styles.muted, styles.hoverPanel, styles.focusOffset)}
              >
                <span aria-hidden="true">{isSpeakingJoin ? '⏹' : '🔊'}</span>
              </button>
            )}
            <button
              type="button"
              aria-label={tx('common.minimize', 'Minimize')}
              onClick={handleSetIsJoinPanelExpandedToFalse}
              className={cx('min-w-11 min-h-11 inline-flex items-center justify-center p-2 transition-colors motion-reduce:transition-none rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2', styles.muted, styles.hoverPanel, styles.focusOffset)}
              title={tx('common.minimize', 'Minimize')}
            >
              <Minimize size={16} aria-hidden="true" />
            </button>
          </div>
          <div className={cx('w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4', styles.icon)} aria-hidden="true">
            <Wifi size={32} />
          </div>
          <h2 id={titleId} className={cx('text-xl font-black mb-2 tracking-tight', styles.title)}>{tx('session.join_panel_title', 'Join Class Session')}</h2>
          <p id={instructionsId} className={cx('text-sm mb-6 font-medium', styles.text)}>{bt(tx('session.join_instructions', 'Enter your 5-character class code.'))}</p>
          <form className="flex flex-col gap-3 max-w-xs mx-auto" onSubmit={handleJoinSubmit} aria-describedby={instructionsId}>
            <label htmlFor={codeInputId} className="sr-only">{tx('common.enter_join_code_input', 'Enter class code')}</label>
            <div className="relative">
              <input
                ref={codeInputRef}
                id={codeInputId}
                data-help-key="student_join_code_input"
                aria-label={tx('common.enter_join_code_input', 'Enter class code')}
                aria-describedby={instructionsId}
                type="text"
                value={joinCodeInput}
                onChange={(e) => setJoinCodeInput(normalizeJoinCode(e.target.value))}
                onPaste={(e) => {
                  try {
                    const pasted = e.clipboardData && e.clipboardData.getData('text');
                    if (pasted) {
                      const extracted = normalizeJoinCode(pasted);
                      if (extracted) {
                        e.preventDefault();
                        setJoinCodeInput(extracted);
                      }
                    }
                  } catch (_) {}
                }}
                onKeyDown={(e) => {
                  if (e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey) return;
                  if (e.key === 'Enter' && !e.shiftKey && canJoin) {
                    e.preventDefault();
                    triggerJoin();
                  } else if (e.key === 'Escape') {
                    e.preventDefault();
                    e.stopPropagation();
                    if (speakingJoinRef.current) stopJoinSpeech();
                    else if (cleanJoinCode.length > 0) clearJoinCode();
                    else if (typeof handleSetIsJoinPanelExpandedToFalse === 'function') handleSetIsJoinPanelExpandedToFalse();
                  }
                }}
                placeholder={tx('session.code_placeholder', 'ABCDE')}
                maxLength={12}
                autoComplete="one-time-code"
                inputMode="text"
                className={cx('w-full min-h-11 text-center font-mono font-black text-3xl tracking-[0.35em] sm:tracking-[0.5em] border-2 rounded-2xl py-4 px-12 focus-visible:outline-none focus-visible:ring-4 uppercase transition-all motion-reduce:transition-none', styles.input)}
              />
              {cleanJoinCode.length > 0 && !isSubmitting && (
                <button
                  type="button"
                  onClick={clearJoinCode}
                  aria-label={tx('session.clear_code', 'Clear join code')}
                  title={tx('session.clear_code', 'Clear join code')}
                  className={cx('absolute end-1.5 top-1/2 -translate-y-1/2 min-w-11 min-h-11 inline-flex items-center justify-center rounded-xl text-base font-black transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2', styles.muted, styles.hoverPanel, styles.focusOffset)}
                >
                  <span aria-hidden="true">×</span>
                </button>
              )}
            </div>
            <div data-testid="student-join-code-progress" className="flex flex-col items-center gap-1.5">
              <div className="flex items-center justify-center gap-2 w-full" aria-hidden="true">
                {[0, 1, 2, 3, 4].map((slot) => (
                  <span
                    key={slot}
                    className={cx('h-2 flex-1 rounded-full border transition-colors motion-reduce:transition-none', slot < cleanJoinCode.length ? styles.slotFilled : styles.slotEmpty)}
                  />
                ))}
              </div>
              <p role="status" aria-live="polite" className={cx('text-xs font-bold', canJoin ? styles.readyText : styles.muted)}>
                {canJoin
                  ? tx('session.code_ready', '✓ 5-character code ready')
                  : `${cleanJoinCode.length} / 5 ${tx('session.characters_entered', 'characters')}`}
              </p>
            </div>
            {isOffline && (
              <p role="status" aria-live="polite" data-student-join-offline="true" className={cx('rounded-xl border px-3 py-2 text-xs font-bold', styles.muted)}>
                {tx('session.offline_join_notice', 'You appear to be offline. Reconnect to Wi-Fi to join a live class, or keep practicing offline.')}
              </p>
            )}
            <button
              type="submit"
              disabled={!canJoin || isSubmitting}
              aria-disabled={!canJoin || isSubmitting}
              aria-busy={isSubmitting || undefined}
              className={cx('w-full min-h-11 font-bold text-lg py-3 rounded-2xl transition-all motion-reduce:transition-none transform hover:scale-[1.02] active:scale-95 motion-reduce:transform-none disabled:opacity-60 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2', styles.primary, styles.focusOffset)}
            >
              {isSubmitting ? tx('session.joining', 'Joining…') : tx('session.join_action', 'Join')} <ArrowRight size={20} className="rtl:rotate-180" aria-hidden="true"/>
            </button>
            <details data-help-key="student_join_host_id" className="text-start mt-1 rounded-xl">
              <summary className={cx('min-h-11 inline-flex items-center gap-1.5 cursor-pointer select-none text-xs font-bold px-2 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2', styles.muted, styles.hoverPanel, styles.focusOffset)}>
                {tx('session.advanced_host_options', 'Advanced: Custom class server')}
              </summary>
              <div className="pt-2">
                <label htmlFor={hostInputId} className={cx('block text-xs font-bold mb-1 uppercase tracking-wider', styles.muted)}>{t('session.host_id_optional')}</label>
                <input
                  id={hostInputId}
                  type="text"
                  value={joinAppIdInput}
                  onChange={(e) => setJoinAppIdInput(e.target.value)}
                  placeholder={`${t('session.default_prefix') || 'Default:'} ${appId}`}
                  className={cx('w-full min-h-11 text-xs border rounded-xl px-3 py-2 focus-visible:outline-none focus-visible:ring-2 font-mono', styles.input)}
                />
              </div>
            </details>
          </form>
        </div>
      ) : (
        <button
          ref={collapsedBtnRef}
          type="button"
          onClick={handleSetIsJoinPanelExpandedToTrue}
          className={cx('w-full min-h-11 flex items-center justify-between p-2 rounded-2xl transition-colors motion-reduce:transition-none group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2', styles.hoverPanel, styles.focusOffset)}
        >
          <div className="flex items-center gap-3">
            <div className={cx('w-10 h-10 rounded-full flex items-center justify-center group-hover:scale-110 motion-reduce:transform-none transition-transform motion-reduce:transition-none', styles.icon)} aria-hidden="true">
              <Wifi size={20} />
            </div>
            <div className="text-start">
              <span id={collapsedTitleId} className={cx('block font-bold text-sm', styles.title)}>{tx('session.join', 'Join Class')}</span>
              <span className={cx('block text-xs', styles.text)}>{bt(tx('session.sync_desc', 'Enter a class code to join'))}</span>
            </div>
          </div>
          <div className={cx('p-2 rounded-full opacity-75 group-hover:opacity-100 group-focus:opacity-100 group-focus-within:opacity-100 transition-opacity motion-reduce:transition-none shadow-sm', styles.arrow)} aria-hidden="true">
            <ArrowRight size={16} className="rtl:rotate-180" />
          </div>
        </button>
      )}
    </div>
  );
}
