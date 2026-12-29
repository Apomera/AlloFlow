/**
 * AlloFlow View - Project Settings Modal
 * Progressive-disclosure teacher controls with Guided, Balanced, and Open
 * presets; four everyday learner-support choices; and advanced identity,
 * tutor-guidance, XP, Adventure permission, privacy, and locking controls.
 * Backdrop click + Escape both dismiss; settings update the host state directly.
 */
(function() {
  'use strict';
  if (typeof window === 'undefined') return;
  if (window.AlloModules && window.AlloModules.ProjectSettingsView) {
    console.log('[CDN] ViewProjectSettingsModule already loaded, skipping'); return;
  }
  var React = window.React;
  if (!React) { console.error('[ViewProjectSettingsModule] React not found'); return; }
  var Fragment = React.Fragment;

  var _lazyIcon = function (name) {
    return function (props) {
      var I = typeof window !== 'undefined' && window.AlloIcons && window.AlloIcons[name];
      return I ? React.createElement(I, props) : null;
    };
  };
  var X = _lazyIcon('X');
  var Settings2 = _lazyIcon('Settings2');
  var MapIcon = _lazyIcon('MapIcon');
  var Trophy = _lazyIcon('Trophy');
  var Lock = _lazyIcon('Lock');
  var CircleHelp = _lazyIcon('CircleHelp');

  // Keep dialogs independent. A late portal event must use the language of
// the settings view it belongs to, including after a language switch.
function settingsText(translate) {
  return (key, fallback) => {
    const lookup = typeof translate === 'function' ? translate : typeof window !== 'undefined' && window.__alloT;
    let text;
    try {
      if (typeof lookup === 'function') text = lookup(key);
    } catch (_) {}
    return typeof text === 'string' && text.trim() && text !== key ? text : fallback;
  };
}

// Keep emphasis, numbers and literal paths out of the translated text.
// A partial or outdated pack must never drop a step or a contact number.
function settingsMessage(tx, key, fallback, fields) {
  const template = tx(key, fallback);
  const names = (template.match(/\{\w+\}/g) || []).sort().join('');
  const expected = Object.keys(fields).map(name => '{' + name + '}').sort().join('');
  const text = names === expected ? template : fallback;
  return text.split(/\{(\w+)\}/).map((part, index) => index % 2 ? /*#__PURE__*/React.createElement(React.Fragment, {
    key: part
  }, fields[part]) : part);
}
var _PS_CRISIS_RE = /\b(?:kill\s+myself|end\s+my\s+life|commit\s+suicide|suicid(?:e|al)|want\s+to\s+die|hurt\s+myself|self[\s-]?harm|cut\s+myself|overdose\s+on)\b/i;
function _psSafePortalUrl(raw) {
  var value = String(raw || '').trim();
  if (!value || /[\u0000-\u001F\u007F]/.test(value)) return '';
  try {
    var parsed = new URL(value);
    if (parsed.protocol !== 'https:' || parsed.username || parsed.password) return '';
    return parsed.href;
  } catch (_) {
    return '';
  }
}
function _psSanitizeQrSvg(svg) {
  var raw = String(svg || '').trim();
  if (!raw) return '';
  if (typeof window !== 'undefined' && typeof window.sanitizeSvgGraph === 'function') {
    try {
      var cleaned = window.sanitizeSvgGraph(raw);
      return typeof cleaned === 'string' && cleaned.trim() ? cleaned : '';
    } catch (_) {
      return '';
    }
  }
  if (!/^<svg[\s>]/i.test(raw)) return '';
  if (/<(?:script|foreignObject|iframe|object|embed|style|link|meta)\b/i.test(raw)) return '';
  if (/\son[a-z]+\s*=/i.test(raw) || /(?:javascript|vbscript|data\s*:\s*text\/html)\s*:/i.test(raw)) return '';
  return raw;
}
function _psIsQrStudentMode() {
  return typeof window !== 'undefined' && Boolean(window.__alloQrStudentMode);
}
function _psManagedAiBlocked() {
  if (typeof window === 'undefined') return false;
  if (window.__alloOfflineOnly === true || window.__alloAiSecretsLocked === true) return true;
  if (window.ALLOFLOW_MANAGED_AI_POLICY && window.ALLOFLOW_MANAGED_AI_POLICY.enabled === false) return true;
  return false;
}
function _psScreenCrisis(text) {
  var sample = String(text || '').trim();
  if (!sample) return false;
  try {
    if (typeof window !== 'undefined' && window.SafetyContentChecker && typeof window.SafetyContentChecker.checkContent === 'function') {
      var res = window.SafetyContentChecker.checkContent(sample);
      if (res && (res.flagged || res.isSelfHarm || res.detected || res.matched || res.crisis)) return true;
    }
  } catch (_) {}
  return _PS_CRISIS_RE.test(sample);
}
function EvaluationPortalQr(props) {
  const _alloS2T = settingsText(props.t);
  var url = _psSafePortalUrl(props && props.url);
  const t = _alloS2T;
  var _state = React.useState({
    status: 'loading',
    svg: '',
    error: ''
  });
  var state = _state[0];
  var setState = _state[1];
  var _copyMsg = React.useState('');
  var copyMsg = _copyMsg[0];
  var setCopyMsg = _copyMsg[1];
  var mountedRef = React.useRef(true);
  React.useEffect(function () {
    mountedRef.current = true;
    return function () {
      mountedRef.current = false;
    };
  }, []);
  React.useEffect(function () {
    if (!url) return undefined;
    var cancelled = false;
    var timer = null;
    var attempts = 0;
    var build = function () {
      if (cancelled) return;
      var makeQr = typeof window !== 'undefined' ? window.__alloMakeQrSvg : null;
      if (typeof makeQr !== 'function') {
        if (attempts++ < 20) {
          timer = setTimeout(build, 250);
        } else if (!cancelled) {
          setState({
            status: 'error',
            svg: '',
            error: 'unavailable'
          });
        }
        return;
      }
      Promise.resolve().then(() => makeQr(url, t('project_settings.portal_qr_aria', 'Educator Evaluation district portal QR code'))).then(function (svg) {
        if (cancelled) return;
        var safeSvg = _psSanitizeQrSvg(svg);
        if (!safeSvg) {
          setState({
            status: 'error',
            svg: '',
            error: 'unsafe'
          });
        } else {
          setState({
            status: 'ready',
            svg: safeSvg,
            error: ''
          });
        }
      }).catch(function () {
        if (!cancelled) setState({
          status: 'error',
          svg: '',
          error: 'failed'
        });
      });
    };
    setState({
      status: 'loading',
      svg: '',
      error: ''
    });
    build();
    return function () {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [url]);
  if (!url) return null;
  var copyPortalLink = function () {
    var notify = function (ok) {
      if (!mountedRef.current) return;
      setCopyMsg(ok ? 'copied' : 'failed');
    };
    var input = null;
    try {
      if (typeof window !== 'undefined' && typeof window.alloCopyText === 'function') {
        Promise.resolve(window.alloCopyText(url)).then(function (ok) {
          if (ok) {
            notify(true);
            return;
          }
          if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
            Promise.resolve(navigator.clipboard.writeText(url)).then(function () {
              notify(true);
            }, function () {
              notify(false);
            });
          } else notify(false);
        }, function () {
          notify(false);
        });
        return;
      }
      if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
        Promise.resolve(navigator.clipboard.writeText(url)).then(function () {
          notify(true);
        }, function () {
          notify(false);
        });
        return;
      }
      if (typeof document === 'undefined' || !document.body) {
        notify(false);
        return;
      }
      input = document.createElement('textarea');
      input.value = url;
      input.setAttribute('readonly', '');
      input.style.position = 'fixed';
      input.style.opacity = '0';
      document.body.appendChild(input);
      input.select();
      var ok = document.execCommand('copy');
      notify(ok !== false);
    } catch (_) {
      notify(false);
    } finally {
      try {
        if (input && input.parentNode) input.remove();
      } catch (_) {}
    }
  };
  return /*#__PURE__*/React.createElement("div", {
    className: "mt-4 grid gap-4 rounded-2xl border border-violet-200 bg-violet-50/60 p-4 sm:grid-cols-[auto,1fr] sm:items-center"
  }, /*#__PURE__*/React.createElement("div", {
    "data-allo-qr-preserve": "true",
    className: "flex min-h-44 min-w-44 items-center justify-center rounded-xl border-2 border-violet-200 bg-white p-3",
    style: {
      backgroundColor: '#ffffff',
      color: '#0f172a',
      forcedColorAdjust: 'none'
    }
  }, state.status === 'ready' && state.svg ? /*#__PURE__*/React.createElement("div", {
    role: "img",
    "aria-label": t('project_settings.portal_qr_aria', "Educator Evaluation district portal QR code"),
    className: "h-40 w-40 [&_svg]:h-full [&_svg]:w-full",
    style: {
      backgroundColor: '#ffffff',
      color: '#000000',
      filter: 'none'
    },
    dangerouslySetInnerHTML: {
      __html: state.svg
    }
  }) : /*#__PURE__*/React.createElement("span", {
    role: state.status === 'error' ? 'alert' : 'status',
    "aria-live": "polite",
    "aria-atomic": "true",
    className: "px-3 text-center text-xs font-bold text-violet-800"
  }, state.status === 'error' ? _alloS2T("project_settings.ui.qr_unavailable", "QR unavailable") : _alloS2T("project_settings.ui.preparing_qr_code", "Preparing QR code…"))), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("p", {
    className: "text-xs font-black uppercase tracking-wider text-violet-700"
  }, t('project_settings.portal_qr_label', "Portal QR code")), /*#__PURE__*/React.createElement("h5", {
    className: "mt-1 text-sm font-black text-slate-900"
  }, t('project_settings.portal_qr_title', "Open the district evaluation portal on another device")), /*#__PURE__*/React.createElement("p", {
    className: "mt-1 text-xs leading-relaxed text-slate-600"
  }, _alloS2T("project_settings.ui.scanning_opens_the_same_authenticated_distri", "Scanning opens the same authenticated district portal. Google sign-in and server-side assignments still control access; the QR code does not grant permission by itself.")), state.error && /*#__PURE__*/React.createElement("p", {
    role: "alert",
    className: "mt-2 text-xs font-bold text-rose-700"
  }, state.error === 'unavailable' ? t('project_settings.qr_unavailable_build', 'The QR generator is not available in this build.') : state.error === 'unsafe' ? t('project_settings.ui.the_qr_code_could_not_be', 'The QR code could not be generated safely.') : t('project_settings.portal_qr_failed', 'The QR code could not be generated.')), /*#__PURE__*/React.createElement("div", {
    className: "mt-3 flex flex-wrap items-center gap-2"
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: copyPortalLink,
    className: "min-h-11 rounded-xl border border-violet-300 bg-white px-3 py-2 text-xs font-black text-violet-800 hover:bg-violet-100 transition-colors motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-violet-700 focus-visible:outline-offset-2 focus-visible:ring-2 focus-visible:ring-violet-700 focus-visible:ring-offset-2"
  }, _alloS2T("project_settings.ui.copy_portal_link", "Copy portal link")), /*#__PURE__*/React.createElement("span", {
    role: "status",
    "aria-live": "polite",
    "aria-atomic": "true",
    className: "text-xs font-bold text-violet-900"
  }, copyMsg && (copyMsg === 'copied' ? t('project_settings.portal_link_copied', 'Portal link copied.') : t('project_settings.portal_link_copy_failed', 'Could not copy portal link.'))))));
}
function ProjectSettingsDisclosure(props) {
  var pair = React.useState(Boolean(props.defaultOpen));
  var open = pair[0];
  var setOpen = pair[1];
  return /*#__PURE__*/React.createElement("details", {
    open: open,
    onToggle: function (event) {
      setOpen(Boolean(event.currentTarget && event.currentTarget.open));
    },
    className: props.className
  }, props.children);
}
function _ensureProjectSettingsA11yCss() {
  if (typeof document === 'undefined' || !document.head || typeof document.getElementById !== 'function' || typeof document.createElement !== 'function') return;
  if (document.getElementById('allo-project-settings-a11y-css')) return;
  var style = document.createElement('style');
  style.id = 'allo-project-settings-a11y-css';
  style.textContent = ['[data-project-settings="true"] :where(button, a, summary, input, select, textarea, label) { touch-action: manipulation; }', '[data-project-settings="true"] :where(button, a, summary, input, select, textarea, [tabindex]):focus-visible { outline: 2px solid #4f46e5; outline-offset: 2px; }', '@media (forced-colors: active) { [data-project-settings="true"] [role="dialog"] { border: 1px solid CanvasText !important; } [data-project-settings="true"] :focus-visible { outline: 2px solid Highlight !important; outline-offset: 2px !important; } }', '@media (prefers-reduced-motion: reduce) { [data-project-settings="true"], [data-project-settings="true"] * { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; scroll-behavior: auto !important; } }', '@media print { [data-project-settings="true"], div.fixed:has(> [data-project-settings="true"]) { display: none !important; } }', '@media screen {', '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-project-settings="true"] :where([role="dialog"],div,section,article,aside,header,footer,details,label,span,li)[class*="bg-"]:not([data-allo-qr-preserve="true"]):not([class*="bg-indigo-600"]):not([class*="bg-indigo-700"]):not([class*="bg-emerald-700"]):not([class*="bg-rose-700"]):not([class*="bg-amber-700"]):not([class*="bg-slate-900"]):not([class*="from-indigo-600"]):not([class*="from-indigo-700"]) { background-color: var(--allo-rt-surface-raised, #fffaf5) !important; background-image: none !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }', '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-project-settings="true"] :where([class*="bg-slate-50"],[class*="bg-slate-100"],[class*="bg-indigo-50"],[class*="bg-indigo-100"],[class*="bg-amber-50"],[class*="bg-emerald-50"],[class*="bg-rose-50"]):not(button):not(input):not(textarea):not(select):not([data-allo-qr-preserve="true"]) { background-color: var(--allo-rt-surface-muted, #f6dcc9) !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }', '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-project-settings="true"] :where(h1,h2,h3,h4,p,span,strong,em,li,label,summary,div,legend) { color: var(--allo-rt-fg, #432714) !important; }', '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-project-settings="true"] #project-settings-dialog button:not(:disabled):not([aria-pressed="true"]):not([class*="bg-indigo-600"]):not([class*="bg-indigo-700"]):not([class*="bg-emerald-700"]):not([class*="bg-rose-700"]):not([class*="bg-amber-700"]):not([class*="from-indigo-600"]):not([class*="from-indigo-700"]) { background-color: var(--allo-rt-control, #fffaf5) !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }', '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-project-settings="true"] #project-settings-dialog button[aria-pressed="true"]:not(:disabled) { background-color: var(--allo-rt-surface-muted, #f6dcc9) !important; border: 2px solid var(--allo-rt-link, #1d4ed8) !important; box-shadow: inset 0 0 0 1px var(--allo-rt-link, #1d4ed8) !important; color: var(--allo-rt-fg, #432714) !important; }', '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-project-settings="true"] #project-settings-dialog :is([class*="bg-indigo-600"],[class*="bg-indigo-700"],[class*="bg-emerald-700"],[class*="bg-rose-700"],[class*="bg-amber-700"],[class*="from-indigo-600"],[class*="from-indigo-700"]):not(:disabled) { background-color: var(--allo-rt-link, #1d4ed8) !important; background-image: none !important; border-color: var(--allo-rt-link, #1d4ed8) !important; color: #ffffff !important; }', '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-project-settings="true"] #project-settings-dialog :is([class*="bg-indigo-600"],[class*="bg-indigo-700"],[class*="bg-emerald-700"],[class*="bg-rose-700"],[class*="bg-amber-700"],[class*="from-indigo-600"],[class*="from-indigo-700"]):not(:disabled) * { color: #ffffff !important; }', '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-project-settings="true"] #project-settings-dialog :is(button:disabled, label[data-disabled="true"], input:disabled, textarea:disabled, select:disabled) { background-color: var(--allo-rt-surface-muted, #f6dcc9) !important; border: 1.5px dashed var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-muted, #6b4423) !important; opacity: 1 !important; cursor: not-allowed !important; }', '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-project-settings="true"] #project-settings-dialog :is(button:disabled, label[data-disabled="true"]) * { color: var(--allo-rt-muted, #6b4423) !important; }', '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-project-settings="true"] :is(input:not([type="checkbox"]):not([type="radio"]):not([type="range"]),textarea,select) { background-color: var(--allo-rt-control, #fffaf5) !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }', '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-project-settings="true"] :where([role="dialog"],div,section,article,aside,header,footer,details,label,span,li)[class*="bg-"]:not([data-allo-qr-preserve="true"]):not([class*="bg-indigo-600"]):not([class*="bg-indigo-700"]):not([class*="bg-emerald-700"]):not([class*="bg-rose-700"]):not([class*="bg-amber-700"]):not([class*="from-indigo-600"]):not([class*="from-indigo-700"]) { background-color: #1e293b !important; background-image: none !important; border-color: #475569 !important; color: #f1f5f9 !important; }', '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-project-settings="true"] :where([class*="bg-slate-50"],[class*="bg-slate-100"],[class*="bg-indigo-50"],[class*="bg-indigo-100"],[class*="bg-amber-50"],[class*="bg-emerald-50"],[class*="bg-rose-50"]):not(button):not(input):not(textarea):not(select):not([data-allo-qr-preserve="true"]) { background-color: #0f172a !important; border-color: #475569 !important; color: #f1f5f9 !important; }', '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-project-settings="true"] :where(h1,h2,h3,h4,p,span,strong,em,li,label,summary,div,legend) { color: #f1f5f9 !important; }', '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-project-settings="true"] #project-settings-dialog :is([class*="bg-indigo-600"],[class*="bg-indigo-700"],[class*="from-indigo-600"],[class*="from-indigo-700"]):not(:disabled) { background-color: #4338ca !important; background-image: none !important; border-color: #818cf8 !important; color: #ffffff !important; }', '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-project-settings="true"] #project-settings-dialog :is([class*="bg-indigo-600"],[class*="bg-indigo-700"],[class*="bg-emerald-700"],[class*="bg-rose-700"],[class*="bg-amber-700"],[class*="from-indigo-600"],[class*="from-indigo-700"]):not(:disabled) * { color: #ffffff !important; }', '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-project-settings="true"] #project-settings-dialog button[aria-pressed="true"]:not(:disabled) { background-color: #312e81 !important; border: 2px solid #818cf8 !important; color: #ffffff !important; }', '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-project-settings="true"] #project-settings-dialog button[aria-pressed="true"]:not(:disabled) * { color: #ffffff !important; }', '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-project-settings="true"] #project-settings-dialog button:not(:disabled):not([aria-pressed="true"]):not([class*="bg-indigo-600"]):not([class*="bg-indigo-700"]):not([class*="bg-emerald-700"]):not([class*="bg-rose-700"]):not([class*="bg-amber-700"]):not([class*="from-indigo-600"]):not([class*="from-indigo-700"]) { background-color: #0f172a !important; border-color: #64748b !important; color: #f8fafc !important; }', '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-project-settings="true"] #project-settings-dialog button:not(:disabled):not([aria-pressed="true"]):not([class*="bg-indigo-600"]):not([class*="bg-indigo-700"]):not([class*="bg-emerald-700"]):not([class*="bg-rose-700"]):not([class*="bg-amber-700"]):not([class*="from-indigo-600"]):not([class*="from-indigo-700"]) * { color: #f8fafc !important; }', '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-project-settings="true"] #project-settings-dialog :is(button:disabled, label[data-disabled="true"], input:disabled, textarea:disabled, select:disabled) { background-color: #0f172a !important; border: 1px dashed #475569 !important; color: #94a3b8 !important; opacity: 1 !important; cursor: not-allowed !important; }', '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-project-settings="true"] #project-settings-dialog :is(button:disabled, label[data-disabled="true"]) * { color: #94a3b8 !important; }', '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-project-settings="true"] :is(input:not([type="checkbox"]):not([type="radio"]):not([type="range"]),textarea,select) { background-color: #0f172a !important; border-color: #64748b !important; color: #f8fafc !important; color-scheme: dark; }', '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-project-settings="true"] :focus-visible { outline: 3px solid #fbbf24 !important; outline-offset: 2px !important; }', '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-project-settings="true"] :where([role="dialog"],div,section,article,aside,header,footer,details,label,span,li)[class*="bg-"]:not([data-allo-qr-preserve="true"]):not([class*="bg-indigo-600"]):not([class*="bg-indigo-700"]):not([class*="bg-emerald-700"]):not([class*="bg-rose-700"]):not([class*="bg-amber-700"]):not([class*="from-indigo-600"]):not([class*="from-indigo-700"]) { background-color: #000000 !important; background-image: none !important; border: 2px solid #ffffff !important; color: #ffffff !important; }', '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-project-settings="true"] #project-settings-dialog :where(h1,h2,h3,h4,p,span,strong,em,li,label,summary,div,legend) { color: #ffffff !important; }', '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-project-settings="true"] #project-settings-dialog :where(h1,h2,h3,h4,summary,legend) { color: #ffff00 !important; }', '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-project-settings="true"] #project-settings-dialog :is(button[aria-pressed="true"], [class*="bg-indigo-600"],[class*="bg-indigo-700"],[class*="bg-emerald-700"],[class*="bg-rose-700"],[class*="bg-amber-700"],[class*="from-indigo-600"],[class*="from-indigo-700"]):not(:disabled) { background-color: #ffff00 !important; background-image: none !important; border: 2px solid #ffff00 !important; color: #000000 !important; }', '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-project-settings="true"] #project-settings-dialog :is(button[aria-pressed="true"], [class*="bg-indigo-600"],[class*="bg-indigo-700"],[class*="bg-emerald-700"],[class*="bg-rose-700"],[class*="bg-amber-700"],[class*="from-indigo-600"],[class*="from-indigo-700"]):not(:disabled) * { color: #000000 !important; }', '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-project-settings="true"] #project-settings-dialog :is(button[aria-pressed="true"], [class*="bg-indigo-600"],[class*="bg-indigo-700"],[class*="bg-emerald-700"],[class*="bg-rose-700"],[class*="bg-amber-700"],[class*="from-indigo-600"],[class*="from-indigo-700"]):not(:disabled) svg { stroke: #000000 !important; }', '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-project-settings="true"] #project-settings-dialog button[aria-pressed="true"]:not(:disabled) span[class*="rounded-full"] { background-color: #000000 !important; border: 1.5px solid #000000 !important; color: #ffff00 !important; }', '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-project-settings="true"] #project-settings-dialog button:not(:disabled):not([aria-pressed="true"]):not([class*="bg-indigo-600"]):not([class*="bg-indigo-700"]):not([class*="bg-emerald-700"]):not([class*="bg-rose-700"]):not([class*="bg-amber-700"]):not([class*="from-indigo-600"]):not([class*="from-indigo-700"]) { background-color: #000000 !important; border: 2px solid #ffff00 !important; color: #ffff00 !important; }', '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-project-settings="true"] #project-settings-dialog button:not(:disabled):not([aria-pressed="true"]):not([class*="bg-indigo-600"]):not([class*="bg-indigo-700"]):not([class*="bg-emerald-700"]):not([class*="bg-rose-700"]):not([class*="bg-amber-700"]):not([class*="from-indigo-600"]):not([class*="from-indigo-700"]) * { color: #ffff00 !important; }', '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-project-settings="true"] #project-settings-dialog :is(button:disabled, label[data-disabled="true"], input:disabled, textarea:disabled, select:disabled) { background-color: #000000 !important; border: 2px dashed #94a3b8 !important; color: #cbd5e1 !important; opacity: 1 !important; cursor: not-allowed !important; }', '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-project-settings="true"] #project-settings-dialog :is(button:disabled, label[data-disabled="true"]) * { color: #cbd5e1 !important; }', '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-project-settings="true"] #project-settings-dialog button:disabled svg { stroke: #cbd5e1 !important; }', '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-project-settings="true"] :is(input:not([type="checkbox"]):not([type="radio"]):not([type="range"]),textarea,select) { background-color: #000000 !important; border: 2px solid #ffffff !important; color: #ffffff !important; color-scheme: dark; }', '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-project-settings="true"] :focus-visible { outline: 3px solid #ffff00 !important; outline-offset: 2px !important; }', '  [data-project-settings="true"] [data-allo-qr-preserve="true"] { background-color: #ffffff !important; color: #0f172a !important; }', '}'].join('\n');
  document.head.appendChild(style);
}
_ensureProjectSettingsA11yCss();
function ProjectSettingsDialogFocusManager(props) {
  var onCloseRef = React.useRef(props.onClose);
  onCloseRef.current = props.onClose;
  React.useEffect(function () {
    _ensureProjectSettingsA11yCss();
    if (typeof document === 'undefined' || typeof window === 'undefined') return undefined;
    var root = document.getElementById(props.dialogId);
    if (!root) return undefined;
    var previouslyFocused = document.activeElement;
    var isolatedSiblings = [];
    var node = root.parentElement || root;
    while (node && node.parentElement && node !== document.body) {
      var parent = node.parentElement;
      Array.from(parent.children).forEach(function (sibling) {
        if (sibling === node || /^(SCRIPT|STYLE|LINK|TEMPLATE)$/i.test(sibling.tagName)) return;
        if (typeof sibling.matches === 'function' && sibling.matches('[aria-live], [role="status"], [role="alert"], [data-toast-region]')) return;
        isolatedSiblings.push({
          el: sibling,
          hadInert: sibling.hasAttribute('inert'),
          prevAriaHidden: sibling.getAttribute('aria-hidden')
        });
        sibling.inert = true;
        sibling.setAttribute('inert', '');
        sibling.setAttribute('aria-hidden', 'true');
      });
      node = parent;
    }
    var alloScrollLock = window.__alloScrollLockState || (window.__alloScrollLockState = {
      count: 0,
      prev: ''
    });
    var alloScrollLocked = Boolean(document.body);
    if (alloScrollLocked && ++alloScrollLock.count === 1) {
      alloScrollLock.prev = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
    }
    var trapStack = window.__alloFocusTrapStack || (window.__alloFocusTrapStack = []);
    var trap = {
      root: root
    };
    trapStack.push(trap);
    var isTopTrap = function () {
      return trapStack[trapStack.length - 1] === trap;
    };
    var getFocusableElements = function () {
      return Array.from(root.querySelectorAll('button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), summary, [contenteditable="true"], [tabindex]:not([tabindex="-1"])')).filter(function (element) {
        if (element.closest('[hidden], [inert], [aria-hidden="true"]')) return false;
        // A summary stays focusable; controls inside any closed disclosure do not.
        var ancestor = element.parentElement;
        while (ancestor && ancestor !== root) {
          if (ancestor.tagName === 'DETAILS' && !ancestor.open) {
            var summary = ancestor.querySelector(':scope > summary');
            if (!summary || !summary.contains(element)) return false;
          }
          if (typeof window.getComputedStyle === 'function') {
            var aStyle = window.getComputedStyle(ancestor);
            if (aStyle && (aStyle.display === 'none' || aStyle.visibility === 'hidden')) return false;
          }
          ancestor = ancestor.parentElement;
        }
        var style = typeof window.getComputedStyle === 'function' ? window.getComputedStyle(element) : null;
        if (style && (style.display === 'none' || style.visibility === 'hidden')) return false;
        var hasLayout = typeof root.getBoundingClientRect === 'function' && (root.getBoundingClientRect().width > 0 || root.getBoundingClientRect().height > 0);
        if (hasLayout && typeof element.getClientRects === 'function' && element.getClientRects().length === 0) return false;
        return true;
      });
    };
    var handleKeyDown = function (event) {
      if (event.defaultPrevented || event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229) return;
      if (!root.isConnected || !isTopTrap()) return;
      var activeEl = document.activeElement;
      if (activeEl && activeEl !== document.body && activeEl !== document.documentElement && !root.contains(activeEl)) return;
      if (event.key === 'Escape' && !event.ctrlKey && !event.metaKey && !event.altKey && typeof onCloseRef.current === 'function') {
        if (document.querySelector('[data-allo-reading-settings]')) return;
        try {
          if (activeEl && activeEl.tagName === 'SELECT' && typeof activeEl.matches === 'function' && activeEl.matches(':open')) return;
        } catch (_) {}
        var openDetails = activeEl && typeof activeEl.closest === 'function' && activeEl.closest('details[open]') || event.target && typeof event.target.closest === 'function' && event.target.closest('details[open]');
        if (openDetails && root.contains(openDetails)) {
          event.preventDefault();
          event.stopPropagation();
          if (typeof event.stopImmediatePropagation === 'function') event.stopImmediatePropagation();
          openDetails.open = false;
          try {
            openDetails.dispatchEvent(new Event('toggle'));
          } catch (_) {}
          var summary = openDetails.querySelector(':scope > summary');
          if (summary && typeof summary.focus === 'function') {
            try {
              summary.focus();
            } catch (_) {}
          }
          return;
        }
        event.preventDefault();
        event.stopPropagation();
        onCloseRef.current();
        return;
      }
      if (event.key !== 'Tab' || event.ctrlKey || event.metaKey || event.altKey) return;
      var focusableElements = getFocusableElements();
      if (!focusableElements.length) {
        event.preventDefault();
        try {
          root.focus();
        } catch (_) {}
        return;
      }
      var first = focusableElements[0];
      var last = focusableElements[focusableElements.length - 1];
      var activeIndex = focusableElements.indexOf(document.activeElement);
      if (event.shiftKey && (activeIndex <= 0 || !root.contains(document.activeElement))) {
        event.preventDefault();
        try {
          last.focus();
        } catch (_) {}
      } else if (!event.shiftKey && (activeIndex === -1 || activeIndex === focusableElements.length - 1)) {
        event.preventDefault();
        try {
          first.focus();
        } catch (_) {}
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    try {
      root.focus();
    } catch (_) {}
    return function () {
      document.removeEventListener('keydown', handleKeyDown);
      if (alloScrollLocked) {
        alloScrollLock.count = Math.max(0, alloScrollLock.count - 1);
        if (alloScrollLock.count === 0 && document.body) document.body.style.overflow = alloScrollLock.prev;
      }
      isolatedSiblings.forEach(function (item) {
        if (!item.el || !item.el.isConnected) return;
        if (!item.hadInert) {
          item.el.inert = false;
          item.el.removeAttribute('inert');
        }
        if (item.prevAriaHidden === null) item.el.removeAttribute('aria-hidden');else if (item.prevAriaHidden !== 'true') item.el.setAttribute('aria-hidden', item.prevAriaHidden);
      });
      var wasTopTrap = isTopTrap();
      var trapIndex = trapStack.indexOf(trap);
      if (trapIndex !== -1) trapStack.splice(trapIndex, 1);
      if (wasTopTrap && previouslyFocused && previouslyFocused !== document.body && previouslyFocused !== document.documentElement && previouslyFocused.isConnected && typeof previouslyFocused.focus === 'function') {
        try {
          previouslyFocused.focus();
        } catch (_) {}
      }
    };
  }, [props.dialogId]);
  return null;
}
function PortalUrlConnectionForm(props) {
  const _alloS2T = settingsText(props.t);
  var savedUrl = String(props.savedUrl || '');
  var isConnected = props.isConnected === true;
  var _draftState = React.useState(savedUrl);
  var urlDraft = _draftState[0],
    setUrlDraft = _draftState[1];
  var _openState = React.useState(!isConnected);
  var detailsOpen = _openState[0],
    setDetailsOpen = _openState[1];
  var _confirmState = React.useState(false);
  var confirmingDisconnect = _confirmState[0],
    setConfirmingDisconnect = _confirmState[1];
  var prevConnectedRef = React.useRef(isConnected);
  React.useEffect(function () {
    setUrlDraft(savedUrl);
  }, [savedUrl]);
  React.useEffect(function () {
    if (prevConnectedRef.current && !isConnected) {
      setDetailsOpen(true);
      setConfirmingDisconnect(false);
    } else if (!prevConnectedRef.current && isConnected) {
      setConfirmingDisconnect(false);
    }
    prevConnectedRef.current = isConnected;
  }, [isConnected]);
  var submitUrl = function (nextValue) {
    if (typeof props.onSave !== 'function') return;
    var result = props.onSave(nextValue);
    if (result && result.ok !== false && typeof result.url === 'string') {
      setUrlDraft(result.url);
    }
    return result;
  };
  var accent = props.accent === 'emerald' ? {
    summary: 'text-emerald-800 focus-visible:ring-emerald-700',
    borderTop: 'border-emerald-100',
    inputFocus: 'focus-visible:border-emerald-600 focus-visible:ring-emerald-600',
    submitBtn: 'border-emerald-700 text-emerald-800 hover:bg-emerald-50 focus-visible:ring-emerald-600',
    neutralFocus: 'focus-visible:ring-emerald-600'
  } : {
    summary: 'text-indigo-800 focus-visible:ring-indigo-600',
    borderTop: 'border-indigo-100',
    inputFocus: 'focus-visible:border-indigo-600 focus-visible:ring-indigo-600',
    submitBtn: 'border-indigo-600 text-indigo-700 hover:bg-indigo-50 focus-visible:ring-indigo-600',
    neutralFocus: 'focus-visible:ring-indigo-600'
  };
  return /*#__PURE__*/React.createElement("details", {
    open: detailsOpen,
    onToggle: function (event) {
      setDetailsOpen(Boolean(event.currentTarget && event.currentTarget.open));
    },
    className: "mt-4"
  }, /*#__PURE__*/React.createElement("summary", {
    className: `min-h-11 cursor-pointer rounded-lg px-2 py-3 text-xs font-bold focus-visible:outline-none focus-visible:ring-2 ${accent.summary}`
  }, props.summaryLabel), /*#__PURE__*/React.createElement("form", {
    className: `mt-2 border-t ${accent.borderTop} pt-4`,
    onSubmit: function (event) {
      event.preventDefault();
      submitUrl(urlDraft);
    }
  }, /*#__PURE__*/React.createElement("label", {
    htmlFor: props.inputId,
    className: "block text-xs font-black text-slate-700"
  }, props.fieldLabel), /*#__PURE__*/React.createElement("div", {
    className: "mt-2 flex flex-col gap-2 sm:flex-row"
  }, /*#__PURE__*/React.createElement("input", {
    id: props.inputId,
    type: "url",
    dir: "ltr",
    inputMode: "url",
    autoComplete: "off",
    spellCheck: false,
    value: urlDraft,
    onChange: function (event) {
      setUrlDraft(event.target.value);
    },
    "aria-describedby": props.helpId,
    placeholder: "https://script.google.com/macros/s/…/exec",
    className: `min-h-11 min-w-0 flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-inner focus-visible:outline-none focus-visible:ring-2 ${accent.inputFocus}`
  }), /*#__PURE__*/React.createElement("button", {
    type: "submit",
    className: `min-h-11 rounded-xl border bg-white px-4 py-2 text-sm font-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${accent.submitBtn}`
  }, isConnected ? _alloS2T("project_settings.ui.update_connection", "Update connection") : _alloS2T("project_settings.ui.connect_portal", "Connect portal")), isConnected && !confirmingDisconnect && /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: function () {
      setConfirmingDisconnect(true);
    },
    className: `min-h-11 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${accent.neutralFocus}`
  }, _alloS2T("project_settings.ui.disconnect", "Disconnect")), isConnected && confirmingDisconnect && /*#__PURE__*/React.createElement("div", {
    className: "flex flex-wrap items-center gap-2",
    role: "group",
    "aria-label": _alloS2T("project_settings.ui.confirm_portal_disconnect", "Confirm portal disconnect")
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: function () {
      setConfirmingDisconnect(false);
      setUrlDraft('');
      submitUrl('');
    },
    className: "min-h-11 rounded-xl border border-rose-700 bg-rose-700 px-3 py-2 text-sm font-black text-white hover:bg-rose-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-700 focus-visible:ring-offset-2"
  }, _alloS2T("project_settings.ui.confirm_disconnect", "Confirm disconnect")), /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: function () {
      setConfirmingDisconnect(false);
    },
    className: `min-h-11 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${accent.neutralFocus}`
  }, _alloS2T("project_settings.ui.cancel", "Cancel")))), /*#__PURE__*/React.createElement("p", {
    id: props.helpId,
    className: "mt-2 text-xs leading-relaxed text-slate-600"
  }, props.helpText)), props.children);
}
function ProjectSettingsView(props) {
  const _alloS2T = settingsText(props.t);
  const tx = _alloS2T;
  var studentProjectSettings = props.studentProjectSettings || {};
  var setStudentProjectSettings = props.setStudentProjectSettings;
  var qrStudentModeActive = _psIsQrStudentMode();
  var managedAiBlocked = _psManagedAiBlocked();
  var isTeacherMode = Boolean(props.isTeacherMode) && !qrStudentModeActive;
  var canEditTeacherSettings = !qrStudentModeActive;
  // Family mode and independent mode both run with isTeacherMode true, so
  // "is this a school user?" is isTeacherMode AND neither of these. Anything
  // school-only in this modal has to test isSchoolRole, not isTeacherMode.
  var isParentMode = props.isParentMode === true;
  var isIndependentMode = props.isIndependentMode === true;
  var isSchoolRole = isTeacherMode && !isParentMode && !isIndependentMode;
  var handleSetIsProjectSettingsOpenToFalse = typeof props.handleSetIsProjectSettingsOpenToFalse === 'function' ? props.handleSetIsProjectSettingsOpenToFalse : function () {};
  var onOpenPrincipalEvaluation = props.onOpenPrincipalEvaluation;
  var evaluationPortalUrl = props.evaluationPortalUrl || '';
  var isEvaluationPortalConnected = props.isEvaluationPortalConnected === true;
  var onSaveEvaluationPortalUrl = props.onSaveEvaluationPortalUrl;
  var rewardsStorageKey = 'allo_school_rewards_portal_url_v1';
  var normalizeRewardsPortalUrl = function (value) {
    try {
      var url = new URL(String(value || '').trim());
      if (url.protocol !== 'https:' || url.hostname !== 'script.google.com' || url.port || url.username || url.password || url.search || url.hash) return '';
      if (!/^\/(?:a\/macros\/[A-Za-z0-9.-]+\/|macros\/)s\/[A-Za-z0-9_-]+\/exec$/.test(url.pathname)) return '';
      return url.origin + url.pathname;
    } catch (_) {
      return '';
    }
  };
  var locallySavedRewardsUrl = '';
  try {
    locallySavedRewardsUrl = normalizeRewardsPortalUrl(window.localStorage.getItem(rewardsStorageKey));
  } catch (_) {}
  var rewardsPortalUrl = props.rewardsPortalUrl || locallySavedRewardsUrl;
  var isRewardsPortalConnected = props.isRewardsPortalConnected === true || Boolean(rewardsPortalUrl);
  var notifyWarning = function (msg) {
    if (typeof props.addToast === 'function') {
      try {
        props.addToast(msg, 'warning');
        return;
      } catch (_) {}
    }
    try {
      if (typeof document !== 'undefined' && document.body) {
        var id = 'allo-project-settings-warning-toast';
        var el = document.getElementById(id);
        if (!el) {
          el = document.createElement('div');
          el.id = id;
          el.setAttribute('role', 'alert');
          el.setAttribute('aria-live', 'assertive');
          el.style.cssText = 'position:fixed;bottom:20px;inset-inline-end:20px;z-index:99999;max-width:420px;background:#fef3c7;color:#78350f;border:2px solid #d97706;border-radius:10px;padding:12px 16px;font:600 13px/1.4 system-ui,-apple-system,sans-serif;box-shadow:0 8px 24px rgba(15,23,42,.2)';
          document.body.appendChild(el);
        }
        el.textContent = String(msg || '');
        if (el._hideTimer) clearTimeout(el._hideTimer);
        el._hideTimer = setTimeout(function () {
          try {
            if (el.parentNode) el.parentNode.removeChild(el);
          } catch (_) {}
        }, 6000);
      }
    } catch (_) {}
  };
  var onSaveRewardsPortalUrl = props.onSaveRewardsPortalUrl || function (value) {
    var raw = String(value || '').trim();
    var normalized = raw ? normalizeRewardsPortalUrl(raw) : '';
    if (raw && !normalized) {
      notifyWarning(tx('project_settings.portal_url_format', "Use the HTTPS Apps Script deployment URL ending in {path}.").replace('{path}', '/macros/s/{deployment}/exec'));
      return {
        ok: false,
        error: _alloS2T("project_settings.ui.invalid_apps_script_deployment_url", "Invalid Apps Script deployment URL.")
      };
    }
    try {
      if (normalized) window.localStorage.setItem(rewardsStorageKey, normalized);else window.localStorage.removeItem(rewardsStorageKey);
    } catch (_) {
      return {
        ok: false,
        error: _alloS2T("project_settings.ui.this_browser_could_not_save_the", "This browser could not save the launcher URL.")
      };
    }
    return {
      ok: true,
      url: normalized,
      connected: Boolean(normalized)
    };
  };
  var onOpenSchoolRewards = props.onOpenSchoolRewards || function () {
    var url = normalizeRewardsPortalUrl(rewardsPortalUrl || locallySavedRewardsUrl);
    if (!url) {
      notifyWarning(tx('project_settings.rewards_connect_first', "Connect the school or district School Rewards portal below first."));
      return;
    }
    try {
      var popup = window.open(url, '_blank', 'noopener,noreferrer');
      if (popup) popup.opener = null;
    } catch (_) {}
  };
  // This view intentionally remains hook-free because it is also invoked by
  // project export/test renderers. The uncontrolled input updates this
  // render-closure draft; the host owns persistence, validation, and toasts.
  var portalUrlDraft = evaluationPortalUrl;
  var applyEvaluationPortalUrl = function (value) {
    if (typeof onSaveEvaluationPortalUrl !== 'function') return;
    var result = onSaveEvaluationPortalUrl(value);
    if (result && result.ok !== false && typeof result.url === 'string') portalUrlDraft = result.url;
    return result;
  };
  var rewardsPortalUrlDraft = rewardsPortalUrl;
  var applyRewardsPortalUrl = function (value) {
    if (typeof onSaveRewardsPortalUrl !== 'function') return;
    var result = onSaveRewardsPortalUrl(value);
    if (result && result.ok !== false && typeof result.url === 'string') {
      rewardsPortalUrlDraft = result.url;
      rewardsPortalUrl = result.url;
      locallySavedRewardsUrl = result.url;
    }
    return result;
  };
  var permissions = studentProjectSettings.adventurePermissions || {};
  var updateSetting = function (key, value) {
    if (!canEditTeacherSettings || typeof setStudentProjectSettings !== 'function') return;
    if (managedAiBlocked && (key === 'allowStudentByokAi' || key === 'studentByokAdultsConfirmed')) return;
    if (managedAiBlocked && key === 'hideStudentAiFeatures' && !value) return;
    setStudentProjectSettings(function (prev) {
      var safePrev = prev && typeof prev === 'object' ? prev : {};
      var next = {
        ...safePrev,
        [key]: value
      };
      if (key === 'allowStudentByokAi' && !value) next.studentByokAdultsConfirmed = false;
      return next;
    });
  };
  var updatePermission = function (key, value) {
    if (!canEditTeacherSettings || typeof setStudentProjectSettings !== 'function') return;
    setStudentProjectSettings(function (prev) {
      var safePrev = prev && typeof prev === 'object' ? prev : {};
      return {
        ...safePrev,
        adventurePermissions: {
          ...(safePrev.adventurePermissions || {}),
          [key]: value
        }
      };
    });
  };
  var presets = {
    guided: {
      hideStudentAiFeatures: false,
      allowDictation: true,
      allowSocraticTutor: true,
      allowFreeResponse: false,
      allowPersonaFreeResponse: false,
      adventurePermissions: {
        allowDifficultySwitch: false,
        allowModeSwitch: false,
        allowCustomInstructions: false,
        allowLanguageSwitch: false,
        allowVisualsToggle: false,
        lockAllSettings: true
      }
    },
    balanced: {
      hideStudentAiFeatures: false,
      allowDictation: true,
      allowSocraticTutor: true,
      allowFreeResponse: true,
      allowPersonaFreeResponse: true,
      adventurePermissions: {
        allowDifficultySwitch: true,
        allowModeSwitch: false,
        allowCustomInstructions: false,
        allowLanguageSwitch: true,
        allowVisualsToggle: true,
        lockAllSettings: false
      }
    },
    open: {
      hideStudentAiFeatures: false,
      allowDictation: true,
      allowSocraticTutor: true,
      allowFreeResponse: true,
      allowPersonaFreeResponse: true,
      adventurePermissions: {
        allowDifficultySwitch: true,
        allowModeSwitch: true,
        allowCustomInstructions: true,
        allowLanguageSwitch: true,
        allowVisualsToggle: true,
        lockAllSettings: false
      }
    }
  };
  var presetMatches = function (name) {
    var preset = presets[name];
    var settingDefaults = {
      hideStudentAiFeatures: false,
      allowDictation: true,
      allowSocraticTutor: true,
      allowFreeResponse: true,
      allowPersonaFreeResponse: true
    };
    var permissionDefaults = {
      allowDifficultySwitch: true,
      allowModeSwitch: false,
      allowCustomInstructions: false,
      allowLanguageSwitch: true,
      allowVisualsToggle: true,
      lockAllSettings: false
    };
    var settingKeys = Object.keys(settingDefaults);
    var permissionKeys = Object.keys(preset.adventurePermissions);
    return settingKeys.every(function (key) {
      var actual = studentProjectSettings[key] === undefined ? settingDefaults[key] : Boolean(studentProjectSettings[key]);
      return actual === preset[key];
    }) && permissionKeys.every(function (key) {
      var actual = permissions[key] === undefined ? Boolean(permissionDefaults[key]) : Boolean(permissions[key]);
      return actual === preset.adventurePermissions[key];
    });
  };
  var applyPreset = function (name) {
    if (!canEditTeacherSettings || typeof setStudentProjectSettings !== 'function') return;
    var preset = presets[name];
    if (!preset) return;
    setStudentProjectSettings(function (prev) {
      var safePrev = prev && typeof prev === 'object' ? prev : {};
      return {
        ...safePrev,
        hideStudentAiFeatures: managedAiBlocked ? true : preset.hideStudentAiFeatures,
        allowDictation: preset.allowDictation,
        allowSocraticTutor: preset.allowSocraticTutor,
        allowFreeResponse: preset.allowFreeResponse,
        allowPersonaFreeResponse: preset.allowPersonaFreeResponse,
        adventurePermissions: {
          ...(safePrev.adventurePermissions || {}),
          ...preset.adventurePermissions
        }
      };
    });
  };
  var renderFeatureToggle = function (id, settingKey, label, description, defaultValue) {
    var checked = studentProjectSettings[settingKey];
    if (checked === undefined) checked = defaultValue;
    var isByokKey = settingKey === 'allowStudentByokAi' || settingKey === 'studentByokAdultsConfirmed';
    var disabled = !canEditTeacherSettings || managedAiBlocked && (isByokKey || settingKey === 'hideStudentAiFeatures');
    if (managedAiBlocked && settingKey === 'hideStudentAiFeatures') checked = true;
    if (managedAiBlocked && isByokKey) checked = false;
    return /*#__PURE__*/React.createElement("label", {
      htmlFor: id,
      "data-disabled": disabled ? 'true' : undefined,
      className: `flex min-h-[88px] items-start gap-3 rounded-xl border p-3 transition-colors motion-reduce:transition-none ${disabled ? 'cursor-not-allowed opacity-65' : 'cursor-pointer'} ${checked ? 'border-indigo-200 bg-indigo-50' : 'border-slate-200 bg-white hover:border-slate-300'}`
    }, /*#__PURE__*/React.createElement("input", {
      id: id,
      type: "checkbox",
      disabled: disabled,
      checked: Boolean(checked),
      onChange: event => updateSetting(settingKey, event.target.checked),
      className: "mt-0.5 h-5 w-5 flex-none cursor-pointer rounded border-slate-300 text-indigo-600 disabled:cursor-not-allowed focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-1"
    }), /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("span", {
      className: "block text-sm font-bold text-slate-800"
    }, label), /*#__PURE__*/React.createElement("span", {
      className: "mt-1 block text-xs leading-relaxed text-slate-600"
    }, description)));
  };
  var renderPermissionToggle = function (id, permissionKey, label, description, defaultValue, tone) {
    var checked = permissions[permissionKey];
    if (checked === undefined) checked = defaultValue;
    var danger = tone === 'danger';
    var disabled = !canEditTeacherSettings;
    return /*#__PURE__*/React.createElement("label", {
      htmlFor: id,
      "data-disabled": disabled ? 'true' : undefined,
      className: `flex items-start justify-between gap-4 rounded-lg border p-3 transition-colors motion-reduce:transition-none ${disabled ? 'cursor-not-allowed opacity-65' : 'cursor-pointer'} ${danger ? 'border-rose-200 bg-rose-50' : 'border-slate-200 bg-white'}`
    }, /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("span", {
      className: `block text-sm font-bold ${danger ? 'text-rose-800' : 'text-slate-800'}`
    }, label), description && /*#__PURE__*/React.createElement("span", {
      className: `mt-0.5 block text-xs leading-relaxed ${danger ? 'text-rose-700' : 'text-slate-600'}`
    }, description)), /*#__PURE__*/React.createElement("input", {
      id: id,
      type: "checkbox",
      disabled: disabled,
      checked: Boolean(checked),
      onChange: event => updatePermission(permissionKey, event.target.checked),
      className: `mt-0.5 h-5 w-5 flex-none cursor-pointer rounded border-slate-300 disabled:cursor-not-allowed focus-visible:ring-2 focus-visible:ring-offset-1 ${danger ? 'text-rose-600 focus-visible:ring-rose-600' : 'text-indigo-600 focus-visible:ring-indigo-600'}`
    }));
  };
  var activePresetLabel = presetMatches('guided') ? tx('project_settings.preset_guided', 'Guided') : presetMatches('balanced') ? tx('project_settings.preset_balanced', 'Balanced') : presetMatches('open') ? tx('project_settings.preset_open', 'Open exploration') : tx('project_settings.preset_custom', 'Custom');
  var studentAiHidden = Boolean(studentProjectSettings.hideStudentAiFeatures);
  var enabledSupportsCount = ['allowDictation', 'allowSocraticTutor', 'allowFreeResponse', 'allowPersonaFreeResponse'].filter(function (key) {
    return studentProjectSettings[key] !== false;
  }).length;
  var adventureEnabledFlag = studentProjectSettings.adventureEnabled !== false;
  var adventureLockedFlag = Boolean(permissions.lockAllSettings);
  var advancedSummaryTags = [];
  if (!adventureEnabledFlag) advancedSummaryTags.push(tx('project_settings.tag_adv_off', 'Adventure off'));else if (adventureLockedFlag) advancedSummaryTags.push(tx('project_settings.tag_locked', 'Locked'));
  if (String(studentProjectSettings.socraticCustomInstructions || '').trim()) advancedSummaryTags.push(tx('project_settings.tag_tutor_notes', 'Tutor notes set'));
  if (Number(studentProjectSettings.adventureUnlockXP || 0) > 0 || Number(studentProjectSettings.adventureMinXP || 0) > 0) advancedSummaryTags.push(tx('project_settings.tag_xp_gated', 'XP milestones set'));
  if (String(studentProjectSettings.nickname || '').trim()) advancedSummaryTags.push(tx('project_settings.tag_codename', 'Codename set'));
  var presetOptions = [{
    id: 'guided',
    title: tx('project_settings.preset_guided', 'Guided'),
    description: tx('project_settings.preset_guided_desc', 'Tighter guardrails and fewer student choices.')
  }, {
    id: 'balanced',
    title: tx('project_settings.preset_balanced', 'Balanced'),
    badge: tx('project_settings.recommended', 'Recommended'),
    description: tx('project_settings.preset_balanced_desc', 'Common supports on with advanced choices limited.')
  }, {
    id: 'open',
    title: tx('project_settings.preset_open', 'Open exploration'),
    description: tx('project_settings.preset_open_desc', 'More student control and customization.')
  }];
  const [backdropDownRef] = React.useState(() => ({
    current: false
  }));
  return /*#__PURE__*/React.createElement("div", {
    role: "presentation",
    "data-project-settings": "true",
    className: "no-print print:hidden fixed inset-0 z-[300] flex items-center justify-center bg-slate-950/80 p-3 backdrop-blur-sm animate-in fade-in duration-200 motion-reduce:animate-none sm:p-6",
    onMouseDown: event => {
      backdropDownRef.current = event.target === event.currentTarget;
    },
    onClick: event => {
      const ok = backdropDownRef.current;
      backdropDownRef.current = false;
      if (ok && event.target === event.currentTarget) handleSetIsProjectSettingsOpenToFalse();
    }
  }, /*#__PURE__*/React.createElement(ProjectSettingsDialogFocusManager, {
    dialogId: "project-settings-dialog",
    onClose: handleSetIsProjectSettingsOpenToFalse
  }), /*#__PURE__*/React.createElement("section", {
    id: "project-settings-dialog",
    tabIndex: -1,
    className: "allo-docsuite flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-indigo-100 bg-white shadow-2xl",
    role: "dialog",
    "aria-modal": "true",
    "aria-labelledby": "project-settings-title",
    "aria-describedby": "project-settings-description",
    onMouseDown: event => event.stopPropagation()
  }, /*#__PURE__*/React.createElement("header", {
    style: {
      paddingInlineEnd: '4rem'
    },
    className: "relative flex flex-none items-start gap-3 border-b border-slate-200 bg-gradient-to-r from-indigo-50 via-white to-violet-50 px-5 py-4 sm:px-6"
  }, /*#__PURE__*/React.createElement("div", {
    className: "rounded-xl bg-indigo-100 p-2 text-indigo-700",
    "aria-hidden": "true"
  }, /*#__PURE__*/React.createElement(Settings2, {
    size: 22
  })), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h3", {
    id: "project-settings-title",
    className: "text-lg font-black text-slate-900"
  }, tx('project_settings.title', "Student Project Settings")), /*#__PURE__*/React.createElement("p", {
    id: "project-settings-description",
    className: "mt-1 max-w-2xl text-sm leading-relaxed text-slate-600"
  }, tx('project_settings.intro', 'Choose a starting point, then adjust only what this lesson needs.'))), /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: handleSetIsProjectSettingsOpenToFalse,
    style: {
      insetInlineEnd: '0.75rem'
    },
    className: "absolute top-3 min-h-11 min-w-11 grid place-items-center rounded-full p-2 text-slate-600 transition-colors motion-reduce:transition-none hover:bg-white hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600",
    "aria-label": tx('common.close', "Close")
  }, /*#__PURE__*/React.createElement(X, {
    size: 20,
    "aria-hidden": "true"
  }))), /*#__PURE__*/React.createElement("div", {
    className: "min-h-0 flex-1 space-y-6 overflow-y-auto px-5 py-5 sm:px-6"
  }, /*#__PURE__*/React.createElement("div", {
    "data-project-settings-summary": "true",
    className: "flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold"
  }, /*#__PURE__*/React.createElement("span", {
    className: "text-slate-600"
  }, tx('project_settings.active_posture', 'Current setup'), ":"), /*#__PURE__*/React.createElement("span", {
    className: "rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-indigo-800"
  }, activePresetLabel), /*#__PURE__*/React.createElement("span", {
    className: `rounded-full border px-2.5 py-0.5 ${studentAiHidden ? 'border-amber-300 bg-amber-50 text-amber-900' : 'border-emerald-200 bg-emerald-50 text-emerald-800'}`
  }, studentAiHidden ? tx('project_settings.posture_ai_hidden', 'Student AI hidden') : tx('project_settings.posture_ai_on', 'Student AI available')), /*#__PURE__*/React.createElement("span", {
    className: "rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-slate-700 tabular-nums"
  }, enabledSupportsCount, "/4 ", tx('project_settings.posture_supports', 'supports on')), !adventureEnabledFlag && /*#__PURE__*/React.createElement("span", {
    className: "rounded-full border border-slate-300 bg-slate-100 px-2.5 py-0.5 text-slate-700"
  }, tx('project_settings.tag_adv_off', 'Adventure off')), adventureEnabledFlag && adventureLockedFlag && /*#__PURE__*/React.createElement("span", {
    className: "rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-rose-800"
  }, tx('project_settings.posture_adv_locked', 'Adventure locked')), studentProjectSettings.workStoryEnabled === true && /*#__PURE__*/React.createElement("span", {
    className: "rounded-full border border-violet-200 bg-violet-50 px-2.5 py-0.5 text-violet-800"
  }, tx('project_settings.posture_work_story', 'Work Story ON'))), /*#__PURE__*/React.createElement("fieldset", null, /*#__PURE__*/React.createElement("legend", {
    className: "text-xs font-black uppercase tracking-wider text-slate-600"
  }, tx('project_settings.starting_point', 'Starting point')), /*#__PURE__*/React.createElement("div", {
    "data-project-settings-presets": "true",
    className: "mt-3 grid gap-2 sm:grid-cols-3",
    role: "group",
    "aria-label": tx('project_settings.starting_point', 'Starting point'),
    onKeyDown: event => {
      if (event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey) return;
      var key = event.key;
      if (key !== 'ArrowRight' && key !== 'ArrowLeft' && key !== 'Home' && key !== 'End') return;
      var btns = Array.from(event.currentTarget.querySelectorAll('button:not([disabled])'));
      var idx = btns.indexOf(document.activeElement);
      if (btns.length < 2 || idx === -1) return;
      var isRtl = typeof window !== 'undefined' && typeof window.getComputedStyle === 'function' && window.getComputedStyle(event.currentTarget).direction === 'rtl' || typeof document !== 'undefined' && document.documentElement?.dir === 'rtl';
      var nextIdx = key === 'Home' ? 0 : key === 'End' ? btns.length - 1 : key === 'ArrowRight' ? isRtl ? (idx - 1 + btns.length) % btns.length : (idx + 1) % btns.length : isRtl ? (idx + 1) % btns.length : (idx - 1 + btns.length) % btns.length;
      event.preventDefault();
      event.stopPropagation();
      try {
        btns[nextIdx].focus();
      } catch (_) {}
    }
  }, presetOptions.map(preset => {
    var selected = presetMatches(preset.id);
    return /*#__PURE__*/React.createElement("button", {
      key: preset.id,
      type: "button",
      "aria-pressed": selected,
      onClick: () => applyPreset(preset.id),
      className: `min-h-11 rounded-xl border p-3 text-start transition-all motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 ${selected ? 'border-indigo-500 bg-indigo-50 ring-1 ring-indigo-200' : 'border-slate-200 bg-white hover:border-indigo-300 hover:bg-indigo-50/50'}`
    }, /*#__PURE__*/React.createElement("span", {
      className: "flex items-center justify-between gap-2"
    }, /*#__PURE__*/React.createElement("span", {
      className: "text-sm font-black text-slate-900"
    }, preset.title), preset.badge && /*#__PURE__*/React.createElement("span", {
      className: "rounded-full bg-indigo-100 px-2 py-0.5 text-xs font-black uppercase tracking-wide text-indigo-700"
    }, preset.badge)), /*#__PURE__*/React.createElement("span", {
      className: "mt-1 block text-xs leading-relaxed text-slate-600"
    }, preset.description));
  }))), /*#__PURE__*/React.createElement("fieldset", null, /*#__PURE__*/React.createElement("legend", {
    className: "text-xs font-black uppercase tracking-wider text-slate-600"
  }, tx('project_settings.everyday_controls', 'Everyday controls')), /*#__PURE__*/React.createElement("p", {
    className: "mt-1 text-xs text-slate-600"
  }, tx('project_settings.everyday_controls_desc', 'The settings teachers change most often for a lesson.')), /*#__PURE__*/React.createElement("div", {
    className: "mt-3 grid gap-3 sm:grid-cols-2"
  }, /*#__PURE__*/React.createElement("div", {
    className: "sm:col-span-2"
  }, renderFeatureToggle('proj-hide-student-ai', 'hideStudentAiFeatures', tx('project_settings.hide_student_ai', 'Hide student AI tools'), tx('project_settings.hide_student_ai_desc', 'Remove student-facing AI controls from this project. Teacher authoring tools remain available.'), false)), renderFeatureToggle('proj-dictation', 'allowDictation', tx('project_settings.enable_dictation', "Enable Dictation in Student Mode"), tx('project_settings.dictation_desc', "Allow students to use voice-to-text input."), true), renderFeatureToggle('proj-socratic', 'allowSocraticTutor', tx('project_settings.enable_socratic', "Enable Socratic Tutor"), tx('project_settings.socratic_desc', "Allow students to ask AI for hints."), true), renderFeatureToggle('proj-free-response', 'allowFreeResponse', tx('project_settings.enable_free_response', "Allow Adventure Free Response"), tx('project_settings.free_response_desc', "Let students type actions instead of just Multiple Choice."), true), renderFeatureToggle('proj-persona-free', 'allowPersonaFreeResponse', tx('project_settings.enable_persona_free', "Allow Interview Free Response"), tx('project_settings.persona_free_desc', "Let students type questions instead of just selecting options."), true), /*#__PURE__*/React.createElement(ProjectSettingsDisclosure, {
    defaultOpen: studentProjectSettings.workStoryEnabled === true || studentProjectSettings.allowStudentByokAi === true,
    className: "sm:col-span-2 group rounded-xl border border-slate-200 bg-slate-50"
  }, /*#__PURE__*/React.createElement("summary", {
    className: "min-h-11 flex cursor-pointer list-none items-center justify-between gap-4 rounded-xl px-4 py-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-600"
  }, /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("span", {
    className: "block text-sm font-black text-slate-900"
  }, _alloS2T("project_settings.ui.work_story_adult_byok_ai_options", "Work Story & adult BYOK AI options")), /*#__PURE__*/React.createElement("span", {
    className: "mt-0.5 block text-xs text-slate-600"
  }, _alloS2T("project_settings.ui.optional_submission_process_record_and_adult", "Optional submission process record and adult-education (18+) personal AI key access."))), /*#__PURE__*/React.createElement("span", {
    className: "text-lg font-bold text-indigo-600 transition-transform motion-reduce:transition-none group-open:rotate-45",
    "aria-hidden": "true"
  }, "+")), /*#__PURE__*/React.createElement("div", {
    className: "grid gap-3 border-t border-slate-200 p-3"
  }, /*#__PURE__*/React.createElement("div", null, renderFeatureToggle('proj-work-story', 'workStoryEnabled', tx('project_settings.work_story', 'Include a Work Story with student submissions'), tx('project_settings.work_story_desc', 'Students see a plain-language record of how their work came together and choose whether to send it. You see time, revision pattern and which AlloFlow supports were used, never a score, and never what they typed.'), false)), /*#__PURE__*/React.createElement("div", null, renderFeatureToggle('proj-allow-student-byok-ai', 'allowStudentByokAi', tx('project_settings.allow_student_byok_ai_adults', 'Allow adult students (18+) to connect their own AI provider'), tx('project_settings.allow_student_byok_ai_adults_desc', 'QR and Class Mailbox links stay AI-off by default. Google Gemini API terms require users to be 18 or older, and other providers set their own conditions for minors, so AlloFlow limits this to adult education and college classes. Students must verify their own session-only key; your API key is never shared.'), false)), studentProjectSettings.allowStudentByokAi === true && /*#__PURE__*/React.createElement("div", null, renderFeatureToggle('proj-student-byok-adults-confirmed', 'studentByokAdultsConfirmed', tx('project_settings.student_byok_adults_confirmed', 'I confirm every student using this project is 18 or older'), tx('project_settings.student_byok_adults_confirmed_desc', 'Required. Until this is checked, student links stay AI-off.'), false)))))), /*#__PURE__*/React.createElement("details", {
    className: "group rounded-xl border border-slate-200 bg-slate-50"
  }, /*#__PURE__*/React.createElement("summary", {
    className: "min-h-11 flex cursor-pointer list-none items-center justify-between gap-4 rounded-xl px-4 py-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-600"
  }, /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("span", {
    className: "flex flex-wrap items-center gap-2 text-sm font-black text-slate-900"
  }, /*#__PURE__*/React.createElement(Settings2, {
    size: 16,
    "aria-hidden": "true"
  }), " ", tx('project_settings.advanced_title', 'Advanced lesson configuration'), advancedSummaryTags.length > 0 && /*#__PURE__*/React.createElement("span", {
    "data-project-settings-advanced-badge": "true",
    className: "rounded-full border border-indigo-200 bg-indigo-50 px-2 py-0.5 text-xs font-bold text-indigo-800"
  }, advancedSummaryTags.join(' · '))), /*#__PURE__*/React.createElement("span", {
    className: "mt-1 block text-xs text-slate-600"
  }, tx('project_settings.advanced_desc', 'Learner identity, tutor guidance, XP pacing, permissions, and privacy.'))), /*#__PURE__*/React.createElement("span", {
    className: "text-lg font-bold text-indigo-600 transition-transform motion-reduce:transition-none group-open:rotate-45",
    "aria-hidden": "true"
  }, "+")), /*#__PURE__*/React.createElement("div", {
    className: "space-y-6 border-t border-slate-200 bg-white p-4"
  }, /*#__PURE__*/React.createElement("section", {
    "aria-labelledby": "project-settings-profile-heading"
  }, /*#__PURE__*/React.createElement("h4", {
    id: "project-settings-profile-heading",
    className: "text-xs font-black uppercase tracking-wider text-slate-600"
  }, tx('project_settings.learner_profile', 'Learner profile')), /*#__PURE__*/React.createElement("label", {
    htmlFor: "proj-nickname",
    className: "mt-3 block text-sm font-bold text-slate-800"
  }, tx('project_settings.nickname_label', 'Preferred name or codename')), /*#__PURE__*/React.createElement("input", {
    id: "proj-nickname",
    type: "text",
    maxLength: 80,
    value: studentProjectSettings.nickname || '',
    onChange: event => updateSetting('nickname', event.target.value.slice(0, 80)),
    placeholder: tx('project_settings.nickname_placeholder', 'Optional name used in saved work'),
    className: "mt-1 min-h-11 w-full rounded-lg border-2 border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus-visible:outline-none focus-visible:border-indigo-600 focus-visible:ring-4 focus-visible:ring-indigo-600/20"
  }), /*#__PURE__*/React.createElement("p", {
    className: "mt-1 text-xs text-slate-600"
  }, tx('project_settings.nickname_desc', 'Use a codename when identifiable student information should not appear in project files.'))), isTeacherMode && studentProjectSettings.allowSocraticTutor !== false && /*#__PURE__*/React.createElement("section", {
    "aria-labelledby": "project-settings-tutor-heading"
  }, /*#__PURE__*/React.createElement("h4", {
    id: "project-settings-tutor-heading",
    className: "text-xs font-black uppercase tracking-wider text-slate-600"
  }, tx('project_settings.tutor_guidance', 'Tutor guidance')), /*#__PURE__*/React.createElement("div", {
    className: "mt-3 grid gap-3 sm:grid-cols-2"
  }, /*#__PURE__*/React.createElement("label", {
    htmlFor: "proj-socratic-rigor",
    className: "block text-sm font-bold text-slate-800"
  }, /*#__PURE__*/React.createElement("span", null, tx('project_settings.socratic_rigor_label', 'Tutor scaffolding rigor')), /*#__PURE__*/React.createElement("select", {
    id: "proj-socratic-rigor",
    "data-socratic-rigor-select": true,
    disabled: !canEditTeacherSettings,
    value: studentProjectSettings.socraticRigorMode || 'standard',
    onChange: event => updateSetting('socraticRigorMode', event.target.value),
    className: "mt-1 min-h-11 w-full rounded-lg border-2 border-slate-200 bg-white px-3 py-2 text-sm font-normal text-slate-800 disabled:opacity-60 focus-visible:outline-none focus-visible:border-indigo-600 focus-visible:ring-4 focus-visible:ring-indigo-600/20"
  }, /*#__PURE__*/React.createElement("option", {
    value: "supportive"
  }, tx('project_settings.socratic_rigor_supportive', "Supportive (K–2 / ELL)")), /*#__PURE__*/React.createElement("option", {
    value: "standard"
  }, tx('project_settings.socratic_rigor_standard', "Standard Socratic (Default)")), /*#__PURE__*/React.createElement("option", {
    value: "honors"
  }, tx('project_settings.socratic_rigor_honors', "Honors Inquiry (DOK 3–4)")))), /*#__PURE__*/React.createElement("label", {
    htmlFor: "proj-socratic-guard",
    className: "block text-sm font-bold text-slate-800"
  }, /*#__PURE__*/React.createElement("span", null, tx('project_settings.socratic_guard_label', 'Quiz & math answer guard')), /*#__PURE__*/React.createElement("select", {
    id: "proj-socratic-guard",
    "data-socratic-guard-select": true,
    disabled: !canEditTeacherSettings,
    value: studentProjectSettings.socraticAssessmentGuard || 'strict',
    onChange: event => updateSetting('socraticAssessmentGuard', event.target.value),
    className: "mt-1 min-h-11 w-full rounded-lg border-2 border-slate-200 bg-white px-3 py-2 text-sm font-normal text-slate-800 disabled:opacity-60 focus-visible:outline-none focus-visible:border-indigo-600 focus-visible:ring-4 focus-visible:ring-indigo-600/20"
  }, /*#__PURE__*/React.createElement("option", {
    value: "strict"
  }, tx('project_settings.socratic_guard_strict', "Strict No-Answer Guard (Default)")), /*#__PURE__*/React.createElement("option", {
    value: "guided"
  }, tx('project_settings.socratic_guard_guided', "Guided Worked Hints"))))), /*#__PURE__*/React.createElement("label", {
    htmlFor: "proj-socratic-instructions",
    className: "mt-3 block text-sm font-bold text-slate-800"
  }, tx('project_settings.socratic_instructions_label', "Socratic Tutor Guidance (this lesson)")), /*#__PURE__*/React.createElement("p", {
    className: "mt-1 text-xs text-slate-600"
  }, tx('project_settings.socratic_instructions_desc', "Optional. Tell the tutor what to focus on for this lesson. Your guidance adds to the tutor's rules. It still won't give away answers. Students don't see your instructions.")), /*#__PURE__*/React.createElement("textarea", {
    id: "proj-socratic-instructions",
    value: studentProjectSettings.socraticCustomInstructions || '',
    onChange: event => updateSetting('socraticCustomInstructions', event.target.value.slice(0, 600)),
    maxLength: 600,
    rows: 3,
    placeholder: tx('project_settings.socratic_instructions_placeholder', "e.g. Keep them focused on the causes of the Civil War. Nudge toward the timeline rather than dates. Keep replies to one short, concrete sentence."),
    className: "mt-2 w-full resize-y rounded-lg border-2 border-slate-200 bg-white p-3 text-sm text-slate-800 focus-visible:outline-none focus-visible:border-indigo-600 focus-visible:ring-4 focus-visible:ring-indigo-600/20"
  }), _psScreenCrisis(studentProjectSettings.socraticCustomInstructions) && /*#__PURE__*/React.createElement("div", {
    role: "alert",
    className: "mt-2 rounded-xl border-2 border-rose-300 bg-rose-50 p-3 text-xs leading-relaxed text-rose-900"
  }, /*#__PURE__*/React.createElement("strong", null, _alloS2T("project_settings.ui.safety_support_notice", "Safety support notice:")), ' ', settingsMessage(tx, 'project_settings.support_details', "Sensitive self-harm language was detected. If you or someone you know needs immediate support, call or text {lifeline} (Suicide & Crisis Lifeline), text {keyword} to {number} (Crisis Text Line), or call {emergency}.", {
    lifeline: /*#__PURE__*/React.createElement("strong", {
      dir: "ltr"
    }, "988"),
    keyword: /*#__PURE__*/React.createElement("strong", {
      dir: "ltr"
    }, "HOME"),
    number: /*#__PURE__*/React.createElement("strong", {
      dir: "ltr"
    }, "741741"),
    emergency: /*#__PURE__*/React.createElement("strong", {
      dir: "ltr"
    }, "911")
  })), /*#__PURE__*/React.createElement("div", {
    className: "mt-1 text-end text-xs font-medium text-slate-600"
  }, (studentProjectSettings.socraticCustomInstructions || '').length, "/600")), /*#__PURE__*/React.createElement("section", {
    "aria-labelledby": "project-settings-progression-heading"
  }, /*#__PURE__*/React.createElement("h4", {
    id: "project-settings-progression-heading",
    className: "text-xs font-black uppercase tracking-wider text-slate-600"
  }, tx('project_settings.progression', 'Progression and XP')), /*#__PURE__*/React.createElement("div", {
    className: "mt-3 grid gap-3 sm:grid-cols-3"
  }, /*#__PURE__*/React.createElement("label", {
    htmlFor: "proj-unlock-xp",
    className: "text-sm font-bold text-slate-800"
  }, /*#__PURE__*/React.createElement("span", {
    className: "flex items-center gap-2"
  }, /*#__PURE__*/React.createElement(MapIcon, {
    size: 16,
    className: "text-emerald-600",
    "aria-hidden": "true"
  }), " ", tx('project_settings.unlock_xp', "Global XP to Unlock Adventure")), /*#__PURE__*/React.createElement("input", {
    id: "proj-unlock-xp",
    "aria-label": tx('project_settings.unlock_xp', "Global XP to Unlock Adventure"),
    "data-help-key": "settings_unlock_xp",
    type: "number",
    min: "0",
    max: "100000",
    step: "100",
    disabled: !canEditTeacherSettings,
    value: studentProjectSettings.adventureUnlockXP ?? 0,
    onChange: event => {
      var parsed = parseInt(event.target.value, 10);
      updateSetting('adventureUnlockXP', Number.isNaN(parsed) ? 0 : Math.min(100000, Math.max(0, parsed)));
    },
    className: "mt-1 min-h-11 w-full rounded-lg border-2 border-slate-200 px-3 py-2 text-sm disabled:opacity-60 focus-visible:outline-none focus-visible:border-indigo-600 focus-visible:ring-4 focus-visible:ring-indigo-600/20"
  }), /*#__PURE__*/React.createElement("span", {
    className: "mt-1 block text-xs font-normal leading-relaxed text-slate-600"
  }, tx('project_settings.unlock_xp_desc', "Require XP from other activities (e.g. Matching, Quiz) to start."))), /*#__PURE__*/React.createElement("label", {
    htmlFor: "proj-base-xp",
    className: "text-sm font-bold text-slate-800"
  }, /*#__PURE__*/React.createElement("span", {
    className: "flex items-center gap-2"
  }, /*#__PURE__*/React.createElement(Trophy, {
    size: 16,
    className: "text-blue-600",
    "aria-hidden": "true"
  }), " ", tx('project_settings.base_xp', "Base XP Per Level")), /*#__PURE__*/React.createElement("input", {
    id: "proj-base-xp",
    "aria-label": tx('project_settings.base_xp', "Base XP Per Level"),
    "data-help-key": "settings_base_xp",
    type: "number",
    min: "10",
    max: "10000",
    step: "10",
    disabled: !canEditTeacherSettings,
    value: studentProjectSettings.baseXP ?? 100,
    onChange: event => {
      var parsed = parseInt(event.target.value, 10);
      updateSetting('baseXP', Number.isNaN(parsed) ? 100 : Math.min(10000, Math.max(10, parsed)));
    },
    className: "mt-1 min-h-11 w-full rounded-lg border-2 border-slate-200 px-3 py-2 text-sm disabled:opacity-60 focus-visible:outline-none focus-visible:border-indigo-600 focus-visible:ring-4 focus-visible:ring-indigo-600/20"
  }), /*#__PURE__*/React.createElement("span", {
    className: "mt-1 block text-xs font-normal leading-relaxed text-slate-600"
  }, tx('project_settings.base_xp_desc', "Sets the difficulty curve. (Default: 100 XP)"))), /*#__PURE__*/React.createElement("label", {
    htmlFor: "proj-adventure-xp",
    className: "text-sm font-bold text-slate-800"
  }, /*#__PURE__*/React.createElement("span", {
    className: "flex items-center gap-2"
  }, /*#__PURE__*/React.createElement(Trophy, {
    size: 16,
    className: "text-amber-600",
    "aria-hidden": "true"
  }), " ", tx('project_settings.storybook_xp', "Adventure XP to Unlock Storybook")), /*#__PURE__*/React.createElement("input", {
    id: "proj-adventure-xp",
    "aria-label": tx('project_settings.storybook_xp', "Adventure XP to Unlock Storybook"),
    "data-help-key": "settings_adventure_xp",
    type: "number",
    min: "0",
    max: "100000",
    step: "100",
    disabled: !canEditTeacherSettings,
    value: studentProjectSettings.adventureMinXP ?? 0,
    onChange: event => {
      var parsed = parseInt(event.target.value, 10);
      updateSetting('adventureMinXP', Number.isNaN(parsed) ? 0 : Math.min(100000, Math.max(0, parsed)));
    },
    className: "mt-1 min-h-11 w-full rounded-lg border-2 border-slate-200 px-3 py-2 text-sm disabled:opacity-60 focus-visible:outline-none focus-visible:border-indigo-600 focus-visible:ring-4 focus-visible:ring-indigo-600/20"
  }), /*#__PURE__*/React.createElement("span", {
    className: "mt-1 block text-xs font-normal leading-relaxed text-slate-600"
  }, tx('project_settings.storybook_xp_desc', "XP earned *inside* the Adventure required to export."))))), /*#__PURE__*/React.createElement("fieldset", null, /*#__PURE__*/React.createElement("legend", {
    className: "text-xs font-black uppercase tracking-wider text-slate-600"
  }, tx('project_settings.permissions_header', "Adventure Permissions")), /*#__PURE__*/React.createElement("p", {
    className: "mt-1 text-xs text-slate-600"
  }, tx('project_settings.permissions_desc', 'Control which Adventure setup choices students may change.')), /*#__PURE__*/React.createElement("div", {
    className: "mt-3"
  }, renderFeatureToggle('proj-adventure-enabled', 'adventureEnabled', tx('project_settings.enable_adventure', 'Include Adventure in this assignment'), tx('project_settings.enable_adventure_desc', 'Off hides the Adventure panel from students. Use this when the lesson has no adventure.'), true)), /*#__PURE__*/React.createElement("div", {
    hidden: !adventureEnabledFlag
  }, adventureEnabledFlag && /*#__PURE__*/React.createElement("div", {
    className: "mt-3"
  }, renderFeatureToggle('proj-allow-student-stories', 'allowStudentStories', tx('project_settings.allow_student_stories', 'Students can write their own adventure'), tx('project_settings.allow_student_stories_desc', 'Students write a branching story with choices and hand it in. Works without AI.'), true)), /*#__PURE__*/React.createElement("div", {
    className: "mt-3"
  }, renderPermissionToggle('proj-lock-all', 'lockAllSettings', tx('project_settings.perm_lock_all', "Lock All Adventure Settings"), tx('project_settings.perm_lock_all_desc', 'Freeze all student-facing Adventure setup controls.'), false, 'danger')), adventureLockedFlag && /*#__PURE__*/React.createElement("p", {
    className: "mt-2 text-xs text-slate-600"
  }, tx('project_settings.permissions_paused_hint', 'All student Adventure controls are locked. Your individual choices are kept if you unlock later.')), /*#__PURE__*/React.createElement("div", {
    className: adventureLockedFlag ? "hidden" : "mt-3 grid gap-2 sm:grid-cols-2"
  }, renderPermissionToggle('proj-perm-difficulty', 'allowDifficultySwitch', tx('project_settings.perm_difficulty', "Allow Difficulty Change"), tx('project_settings.perm_difficulty_desc', 'Change the challenge level.'), true), renderPermissionToggle('proj-perm-mode', 'allowModeSwitch', tx('project_settings.perm_mode', "Allow Mode Switching"), tx('project_settings.perm_mode_desc', 'Choose how responses are entered.'), false), renderPermissionToggle('proj-perm-language', 'allowLanguageSwitch', tx('project_settings.perm_language', 'Change language'), tx('project_settings.perm_language_desc', 'Choose from teacher-provided languages.'), true), renderPermissionToggle('proj-perm-custom', 'allowCustomInstructions', tx('project_settings.perm_custom', "Allow Custom Prompting"), tx('project_settings.perm_custom_desc', 'Add custom story guidance.'), false), renderPermissionToggle('proj-perm-visuals', 'allowVisualsToggle', tx('project_settings.perm_visuals', "Allow Visuals Toggle"), tx('project_settings.perm_visuals_desc', 'Change visual-generation quality settings.'), true), renderPermissionToggle('proj-perm-cloud', 'allowCloudImageStorage', tx('project_settings.perm_cloud', 'Allow cloud image storage'), tx('project_settings.perm_cloud_desc', 'Privacy-sensitive: allow generated Adventure images to be stored online.'), false)))))), isSchoolRole && /*#__PURE__*/React.createElement("details", {
    id: "project-school-connections",
    className: "rounded-xl border border-slate-200 bg-slate-50 p-3"
  }, /*#__PURE__*/React.createElement("summary", {
    className: "min-h-11 cursor-pointer rounded-lg px-1 py-2 text-sm font-bold text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
  }, tx('project_settings.school_connections', 'School connections'), /*#__PURE__*/React.createElement("span", {
    className: "mt-1 block text-xs font-normal text-slate-600"
  }, tx('project_settings.school_connections_desc', 'School Rewards and Principal Evaluation'))), /*#__PURE__*/React.createElement("div", {
    className: "mt-3 space-y-4"
  }, isSchoolRole && /*#__PURE__*/React.createElement("section", {
    "aria-labelledby": "school-rewards-title",
    className: "rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-50 via-white to-teal-50 p-4 shadow-sm sm:p-5"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("p", {
    className: `text-xs font-black uppercase tracking-wider ${isRewardsPortalConnected ? 'text-emerald-700' : 'text-amber-800'}`
  }, isRewardsPortalConnected ? _alloS2T("project_settings.ui.school_rewards_connected", "School rewards connected") : _alloS2T("project_settings.ui.google_education_setup_required", "Google Education setup required")), /*#__PURE__*/React.createElement("h4", {
    id: "school-rewards-title",
    className: "mt-1 text-base font-black text-slate-900"
  }, _alloS2T("project_settings.ui.school_rewards_store", "School Rewards & Store")), /*#__PURE__*/React.createElement("p", {
    className: "mt-1 max-w-2xl text-sm leading-relaxed text-slate-600"
  }, _alloS2T("project_settings.ui.school_rewards_desc", "A school-owned rewards ledger for staff recognition, private balance emails to managed student addresses, prize previews, and locked trimester checkout. The pilot stays separate from AlloHaven XP and can later point to a district-owned deployment without changing this launcher."))), /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: onOpenSchoolRewards,
    className: `min-h-11 shrink-0 rounded-xl px-4 py-2.5 text-sm font-black shadow-sm transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${isRewardsPortalConnected ? 'bg-emerald-700 text-white hover:bg-emerald-800 focus-visible:ring-emerald-600' : 'border border-amber-500 bg-white text-amber-800 hover:bg-amber-50 focus-visible:ring-amber-600'}`
  }, isRewardsPortalConnected ? _alloS2T("project_settings.ui.open_school_rewards", "Open School Rewards") : _alloS2T("project_settings.ui.connect_school_rewards", "Connect School Rewards"))), typeof onSaveRewardsPortalUrl === 'function' && /*#__PURE__*/React.createElement(PortalUrlConnectionForm, {
    accent: "emerald",
    savedUrl: rewardsPortalUrl,
    isConnected: isRewardsPortalConnected,
    summaryLabel: tx('project_settings.connection_setup', 'Connection setup'),
    inputId: "school-rewards-portal-url",
    t: props.t,
    fieldLabel: tx('project_settings.rewards_url_label', "School or district Apps Script web-app URL"),
    helpId: "school-rewards-portal-help",
    helpText: isRewardsPortalConnected ? tx('project_settings.rewards_url_connected', "This device opens the exact Google-hosted /exec deployment. Google sign-in and server-side roles control awards, checkout, and administration.") : settingsMessage(tx, 'project_settings.rewards_url_help', "Open School Rewards & Store from Leadership Hub for step-by-step setup. It copies the reviewed {package} package, generates the one-time setup call, and saves the /exec URL. You can also paste the URL here. AlloFlow stores only the launcher address.", {
      package: /*#__PURE__*/React.createElement("code", {
        dir: "ltr",
        className: "break-all"
      }, "apps_script/school_rewards")
    }),
    onSave: applyRewardsPortalUrl
  })), isSchoolRole && typeof onOpenPrincipalEvaluation === 'function' && /*#__PURE__*/React.createElement("section", {
    "aria-labelledby": "principal-evaluation-title",
    className: "rounded-2xl border border-indigo-200 bg-gradient-to-r from-indigo-50 via-white to-violet-50 p-4 shadow-sm sm:p-5"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("p", {
    className: `text-xs font-black uppercase tracking-wider ${isEvaluationPortalConnected ? 'text-indigo-700' : 'text-amber-800'}`
  }, isEvaluationPortalConnected ? _alloS2T("project_settings.ui.district_portal_connected", "District portal connected") : _alloS2T("project_settings.ui.on_device_workspace_portal_not_connected", "On-device workspace · portal not connected")), /*#__PURE__*/React.createElement("h4", {
    id: "principal-evaluation-title",
    className: "mt-1 text-base font-black text-slate-900"
  }, _alloS2T("project_settings.ui.principal_evaluation", "Principal Evaluation")), /*#__PURE__*/React.createElement("p", {
    className: "mt-1 max-w-2xl text-sm leading-relaxed text-slate-600"
  }, isEvaluationPortalConnected ? _alloS2T("project_settings.ui.opens_the_google_authenticated_district_port", "Opens the Google-authenticated district portal for walkthroughs, formal observations, SPM and SLO workflow, feedback, and trends. Sign-in and server-side assignments decide what each person sees.") : _alloS2T("project_settings.ui.principal_evaluation_setup_desc", "Opens the evaluator setup center for three paths: private on-device work, a principal-managed Drive share helper, or the district portal. The private path is per-device (anyone using this device can open it) and is not the official personnel record; connect your district portal for shared, authenticated records. Nothing is uploaded until you deliberately use a district-approved sharing path."))), /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: onOpenPrincipalEvaluation,
    className: `min-h-11 shrink-0 rounded-xl px-4 py-2.5 text-sm font-black shadow-sm transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${isEvaluationPortalConnected ? 'bg-indigo-700 text-white hover:bg-indigo-800 focus-visible:ring-indigo-600' : 'border border-amber-500 bg-white text-amber-800 hover:bg-amber-50 focus-visible:ring-amber-600'}`
  }, isEvaluationPortalConnected ? _alloS2T("project_settings.ui.open_district_portal", "Open district portal") : _alloS2T("project_settings.ui.open_educator_evaluation", "Open Educator Evaluation"))), /*#__PURE__*/React.createElement("p", {
    className: "mt-2 text-xs font-semibold"
  }, /*#__PURE__*/React.createElement("a", {
    href: "https://alloflow-cdn.pages.dev/educator-evaluation-manual",
    target: "_blank",
    rel: "noopener noreferrer",
    className: "min-h-11 inline-flex items-center rounded text-indigo-700 underline hover:text-indigo-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
  }, _alloS2T("project_settings.ui.read_the_user_manual", "Read the user manual")), /*#__PURE__*/React.createElement("span", {
    className: "ms-1 font-normal text-slate-600"
  }, _alloS2T("project_settings.ui.covers_the_private_principal_managed_drive", "covers the private, principal-managed Drive, and district portal paths, plus the evaluation cycle and privacy."))), !isEvaluationPortalConnected && /*#__PURE__*/React.createElement("p", {
    className: "mt-2 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs leading-relaxed text-blue-900"
  }, /*#__PURE__*/React.createElement("strong", null, _alloS2T("project_settings.ui.need_the_middle_path", "Need the middle path?")), ' ', settingsMessage(tx, 'project_settings.portal_drive_instruction', "Open Educator Evaluation, choose {setup}, then select {drive}.", {
    setup: /*#__PURE__*/React.createElement("strong", null, tx('project_settings.ui.setup', 'Setup')),
    drive: /*#__PURE__*/React.createElement("strong", null, tx('project_settings.ui.principal_managed_drive', 'Principal-managed Drive'))
  }), ' ', tx('project_settings.portal_drive_checklist', "You can resume the seven-step checklist at any time. It includes script.new, three buttons to copy source files, private deployment warnings, a helper link field and a deployment check.")), typeof onSaveEvaluationPortalUrl === 'function' && /*#__PURE__*/React.createElement(PortalUrlConnectionForm, {
    accent: "indigo",
    savedUrl: evaluationPortalUrl,
    isConnected: isEvaluationPortalConnected,
    summaryLabel: tx('project_settings.connection_setup', 'Connection setup'),
    inputId: "principal-evaluation-portal-url",
    t: props.t,
    fieldLabel: tx('project_settings.district_url_label', "District Apps Script web-app URL"),
    helpId: "principal-evaluation-portal-help",
    helpText: isEvaluationPortalConnected ? tx('project_settings.district_url_connected', "This device will open the exact district /exec deployment in a separate tab. Google sign-in and server assignments control access. Emailed links do not grant access.") : tx('project_settings.district_url_help', "Paste the district-owned HTTPS Apps Script deployment URL ending in /exec. AlloFlow stores only this launcher address on this device."),
    onSave: applyEvaluationPortalUrl
  }, /*#__PURE__*/React.createElement("details", {
    className: "mt-4 rounded-xl border border-slate-200 bg-white/70 p-3"
  }, /*#__PURE__*/React.createElement("summary", {
    className: "min-h-11 flex items-center cursor-pointer rounded-lg text-xs font-black text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
  }, _alloS2T("project_settings.ui.where_does_this_url_come_from", "Where does this URL come from?")), /*#__PURE__*/React.createElement("div", {
    className: "mt-2 space-y-2 text-xs leading-relaxed text-slate-600"
  }, /*#__PURE__*/React.createElement("p", null, /*#__PURE__*/React.createElement("strong", null, _alloS2T("project_settings.ui.this_is_not_a_self_serve", "This is not a self-serve setup.")), " ", _alloS2T("project_settings.ui.the_portal_is_a_google_apps", "The portal is a Google Apps Script web app that a district-controlled Workspace account deploys and owns. It holds personnel records, so your district has to review and approve it first.")), /*#__PURE__*/React.createElement("ol", {
    className: "ms-4 list-decimal space-y-1"
  }, /*#__PURE__*/React.createElement("li", null, _alloS2T("project_settings.ui.your_district_creates_an_apps_script", "Your district creates an Apps Script project from the AlloFlow Educator Evaluation package and reviews the source and its permissions.")), /*#__PURE__*/React.createElement("li", null, settingsMessage(tx, 'project_settings.portal_deploy_rule', "They deploy it as a web app with {owner} and {access}. Never choose “Anyone”.", {
    owner: /*#__PURE__*/React.createElement("strong", null, tx('project_settings.ui.execute_as_the_district_owner', 'Execute as: the district owner')),
    access: /*#__PURE__*/React.createElement("strong", null, tx('project_settings.ui.who_has_access_users_in_your', 'Who has access: users in your domain'))
  })), /*#__PURE__*/React.createElement("li", null, _alloS2T("project_settings.ui.they_run_the_one_time_setup", "They run the one-time setup with your school's staff list, evaluator assignments, and roles.")), /*#__PURE__*/React.createElement("li", null, settingsMessage(tx, 'project_settings.portal_address_instruction', "They give you the deployment URL ending in {suffix}. Paste it above.", {
    suffix: /*#__PURE__*/React.createElement("code", {
      dir: "ltr"
    }, "/exec")
  }))), /*#__PURE__*/React.createElement("p", null, _alloS2T("project_settings.ui.alloflow_stores_only_that_launcher_address", "AlloFlow stores only that launcher address, on this device. It never holds the records. Access is decided by Google sign-in and the assignments your district configured, so sharing the link or the QR code does not give anyone access they do not already have.")), /*#__PURE__*/React.createElement("p", null, settingsMessage(tx, 'project_settings.portal_checklist_path', "The package includes the full setup and compliance checklist at {file}.", {
    file: /*#__PURE__*/React.createElement("code", {
      dir: "ltr",
      className: "break-all"
    }, "apps_script/educator_evaluation/README.md")
  })))), /*#__PURE__*/React.createElement(EvaluationPortalQr, {
    t: props.t,
    url: isEvaluationPortalConnected ? evaluationPortalUrl : ''
  }))))), (() => {
    var repCheck = typeof window !== 'undefined' && window.AlloModules && window.AlloModules.ErrorReporter;
    if (repCheck && typeof repCheck.canReport === 'function' && !repCheck.canReport()) return null;
    return /*#__PURE__*/React.createElement("button", {
      type: "button",
      onClick: () => {
        try {
          var reporter = window.AlloModules && window.AlloModules.ErrorReporter;
          // A missing/older reporter must not bypass managed support
          // restrictions by opening the public fallback form directly.
          if (Object.prototype.hasOwnProperty.call(window, 'ALLOFLOW_SUPPORT_REPORTING_POLICY') && (!reporter || typeof reporter.getSupportReportingPolicy !== 'function')) {
            notifyWarning(_alloS2T("project_settings.ui.the_support_reporter_is_unavailable_for", "The support reporter is unavailable for this managed configuration. Reload the app or use your organization's approved support channel."));
            return;
          }
          if (reporter && (typeof reporter.openManualReport === 'function' || typeof reporter.openPanel === 'function')) {
            if (typeof reporter.openManualReport === 'function') reporter.openManualReport();else reporter.openPanel('errors');
            handleSetIsProjectSettingsOpenToFalse();
          } else if (qrStudentModeActive || window.__alloOfflineOnly === true) {
            notifyWarning(_alloS2T("project_settings.ui.external_feedback_links_are_disabled_in", "External feedback links are disabled in this classroom or offline configuration."));
          } else {
            window.open('packets-feedback.html#from-app', '_blank', 'noopener,noreferrer');
          }
        } catch (error) {
          console.warn('[Settings] Report-a-problem button failed:', error);
        }
      },
      className: "min-h-11 flex w-full items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-slate-600 transition-colors motion-reduce:transition-none hover:bg-rose-50 hover:text-rose-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
    }, /*#__PURE__*/React.createElement(CircleHelp, {
      size: 14,
      "aria-hidden": "true"
    }), tx('project_settings.feedback', 'Report a problem or send feedback'));
  })()), /*#__PURE__*/React.createElement("footer", {
    className: "flex flex-none items-center justify-between gap-4 border-t border-slate-200 bg-slate-50 px-5 py-3 sm:px-6"
  }, /*#__PURE__*/React.createElement("p", {
    className: "text-xs text-slate-600"
  }, tx('project_settings.saved_with_project', 'Changes apply immediately and are saved with student projects.'), !isParentMode && !isIndependentMode ? " " + _alloS2T("project_settings.ui.school_connections_stay_on_this_device", "School connections stay on this device.") : ''), /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-help-key": "settings_close_btn",
    onClick: handleSetIsProjectSettingsOpenToFalse,
    className: "min-h-11 flex-none rounded-xl bg-indigo-700 px-6 py-2.5 text-sm font-bold text-white shadow-md transition-colors motion-reduce:transition-none hover:bg-indigo-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2"
  }, tx('common.close', "Close")))));
}

  window.AlloModules = window.AlloModules || {};
  window.AlloModules.ProjectSettingsView = ProjectSettingsView;
  window.AlloModules.ViewProjectSettingsModule = true;
})();
