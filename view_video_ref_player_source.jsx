/**
 * AlloFlow Video Reference Player
 *
 * Presentation and local-file playback for Video Studio `video-ref` history
 * cards. Pack JSON carries only metadata; video bytes are never uploaded or
 * stored here. The host owns the selected card and toast/translation services.
 */
const VIDEO_REF_MAX_DESCRIPTION_BYTES = 262144;
const VIDEO_REF_MAX_DESCRIPTION_COUNT = 24;
const VIDEO_REF_MAX_DESCRIPTION_LENGTH = 280;
const VIDEO_REF_MAX_DURATION_SEC = 86400;

function videoRefFormatClock(seconds, includeHours) {
  const totalMs = Math.max(0, Math.round((Number(seconds) || 0) * 1000));
  const totalSeconds = Math.floor(totalMs / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;
  if (includeHours || hours) {
    return [hours, minutes, secs]
      .map(value => String(value).padStart(2, '0'))
      .join(':') + '.' + String(totalMs % 1000).padStart(3, '0');
  }
  return minutes + ':' + String(secs).padStart(2, '0');
}

function videoRefSanitizeVisualDescriptions(raw, durationSec) {
  const list = Array.isArray(raw)
    ? raw
    : raw && Array.isArray(raw.descriptions)
      ? raw.descriptions
      : raw && Array.isArray(raw.segments)
        ? raw.segments
        : null;
  if (!list) return null;

  const suppliedDuration = Number(durationSec);
  const durationLimit = Number.isFinite(suppliedDuration) && suppliedDuration > 0
    ? Math.min(suppliedDuration, VIDEO_REF_MAX_DURATION_SEC)
    : VIDEO_REF_MAX_DURATION_SEC;
  const descriptions = [];
  for (let index = 0; index < list.length && descriptions.length < VIDEO_REF_MAX_DESCRIPTION_COUNT; index += 1) {
    const entry = list[index];
    if (!entry || typeof entry !== 'object' || entry.checked !== true) continue;
    const description = String(entry.description || '')
      .replace(/[\r\n]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, VIDEO_REF_MAX_DESCRIPTION_LENGTH);
    const rawStart = entry.start != null ? entry.start : entry.t;
    if (rawStart == null || String(rawStart).trim() === '') continue;
    let start = Number(rawStart);
    let end = Number(entry.end);
    if (!description || !Number.isFinite(start)) continue;
    start = Math.max(0, Math.min(durationLimit, start));
    end = Number.isFinite(end) ? end : start + 4;
    end = Math.min(durationLimit, Math.max(start + 0.8, end));
    if (end <= start) continue;
    descriptions.push({ start, end, description });
  }
  descriptions.sort((left, right) => left.start - right.start || left.end - right.end);
  return descriptions;
}

function videoRefParseVisualDescriptions(entry, durationSec) {
  if (!entry || !entry.data || typeof entry.data.byteLength !== 'number'
      || entry.data.byteLength > VIDEO_REF_MAX_DESCRIPTION_BYTES) {
    return { descriptions: [], invalid: true };
  }
  try {
    const parsed = JSON.parse(
      new TextDecoder().decode(entry.data),
      (k, v) => (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v
    );
    const descriptions = videoRefSanitizeVisualDescriptions(parsed, durationSec);
    return descriptions ? { descriptions, invalid: false } : { descriptions: [], invalid: true };
  } catch (_) {
    return { descriptions: [], invalid: true };
  }
}

function videoRefBuildDescriptionsVtt(descriptions) {
  const cues = (Array.isArray(descriptions) ? descriptions : []).map((entry, index) => {
    const safeText = String(entry.description || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
    return [
      'description-' + (index + 1),
      videoRefFormatClock(entry.start, true) + ' --> ' + videoRefFormatClock(entry.end, true),
      safeText
    ].join('\n');
  });
  return cues.length ? 'WEBVTT\n\n' + cues.join('\n\n') + '\n' : '';
}

function _ensureVideoRefPlayerA11yCss() {
  if (typeof document === 'undefined' || !document.head || typeof document.getElementById !== 'function' || typeof document.createElement !== 'function') return;
  if (document.getElementById('allo-video-ref-player-a11y-css')) return;
  const style = document.createElement('style');
  style.id = 'allo-video-ref-player-a11y-css';
  style.textContent = [
    '[data-video-ref-player="true"] :where(button, a, summary, input, select, textarea, label, [role="button"]) { touch-action: manipulation; }',
    '[data-video-ref-player="true"] :where(button, a, summary, input, select, textarea, [tabindex]):focus-visible { outline: 2px solid #4f46e5; outline-offset: 2px; }',
    '@media (forced-colors: active) { [data-video-ref-player="true"] .allo-docsuite { border: 1px solid CanvasText !important; } [data-video-ref-player="true"] :focus-visible { outline: 2px solid Highlight !important; outline-offset: 2px !important; } }',
    '@media (prefers-reduced-motion: reduce) { [data-video-ref-player="true"], [data-video-ref-player="true"] * { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; scroll-behavior: auto !important; } }',
    '@media print { [data-video-ref-player="true"], div.fixed:has(> [data-video-ref-player="true"]) { display: none !important; } }',
    '@media screen {',
    '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-video-ref-player="true"] .allo-docsuite, [data-video-ref-player="true"] .allo-docsuite[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) { background-color: var(--allo-rt-surface-raised, #fffaf5) !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }',
    '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-video-ref-player="true"] :where(div,section,article,aside,header,footer,details,p,code,a,label,span,li)[class*="bg-"]:not([class~="bg-indigo-600"]):not([class~="bg-indigo-700"]):not([class~="bg-violet-700"]):not([class~="bg-slate-900"]):not([class~="bg-black"]) { background-color: var(--allo-rt-surface-muted, #f6dcc9) !important; background-image: none !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }',
    '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-video-ref-player="true"] :where(h1,h2,h3,h4,p,span,strong,em,li,label,legend,summary,div) { color: var(--allo-rt-fg, #432714) !important; }',
    '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-video-ref-player="true"] :is(button,[role="button"]):not([class~="bg-indigo-600"]):not([class~="bg-indigo-700"]):not([class~="bg-violet-700"]) { background-color: var(--allo-rt-control, #fffaf5) !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }',
    '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-video-ref-player="true"] :is([class~="bg-indigo-600"],[class~="bg-indigo-700"],[class~="bg-violet-700"]), :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-video-ref-player="true"] :is([class~="bg-indigo-600"],[class~="bg-indigo-700"],[class~="bg-violet-700"]) * { color: #ffffff !important; }',
    '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-video-ref-player="true"] :is(input:not([type="checkbox"]):not([type="radio"]):not([type="range"]),textarea,select) { background-color: var(--allo-rt-control, #fffaf5) !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-video-ref-player="true"] .allo-docsuite, [data-video-ref-player="true"] .allo-docsuite[data-reading-theme="dark"] { background-color: #1e293b !important; border-color: #475569 !important; color: #f1f5f9 !important; color-scheme: dark; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-video-ref-player="true"] :where(div,section,article,aside,header,footer,details,p,code,a,label,span,li)[class*="bg-"]:not([class~="bg-indigo-600"]):not([class~="bg-indigo-700"]):not([class~="bg-violet-700"]):not([class~="bg-black"]) { background-color: #0f172a !important; background-image: none !important; border-color: #475569 !important; color: #f1f5f9 !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-video-ref-player="true"] :where(h1,h2,h3,h4,p,span,strong,em,li,label,legend,summary,div) { color: #f1f5f9 !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-video-ref-player="true"] :is([class~="bg-indigo-600"],[class~="bg-indigo-700"]) { background-color: #4338ca !important; border-color: #818cf8 !important; color: #ffffff !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-video-ref-player="true"] [class~="bg-violet-700"] { background-color: #6d28d9 !important; border-color: #a78bfa !important; color: #ffffff !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-video-ref-player="true"] :is([class~="bg-indigo-600"],[class~="bg-indigo-700"],[class~="bg-violet-700"]) * { color: #ffffff !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-video-ref-player="true"] :is(button,[role="button"]):not([class~="bg-indigo-600"]):not([class~="bg-indigo-700"]):not([class~="bg-violet-700"]) { background-color: #0f172a !important; border-color: #64748b !important; color: #f8fafc !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-video-ref-player="true"] :is(button,[role="button"]):not([class~="bg-indigo-600"]):not([class~="bg-indigo-700"]):not([class~="bg-violet-700"]) * { color: #f8fafc !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-video-ref-player="true"] :is(input:not([type="checkbox"]):not([type="radio"]):not([type="range"]),textarea,select) { background-color: #0f172a !important; border-color: #64748b !important; color: #f8fafc !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-video-ref-player="true"] :focus-visible { outline: 3px solid #93c5fd !important; outline-offset: 2px !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-video-ref-player="true"] .allo-docsuite, [data-video-ref-player="true"] .allo-docsuite[data-reading-theme="highContrast"] { background-color: #000000 !important; border: 2px solid #ffff00 !important; color: #ffffff !important; color-scheme: dark; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-video-ref-player="true"] :where(div,section,article,aside,header,footer,details,p,code,a,label,span,li)[class*="bg-"]:not([class~="bg-indigo-600"]):not([class~="bg-indigo-700"]):not([class~="bg-violet-700"]) { background-color: #000000 !important; background-image: none !important; border: 2px solid #ffffff !important; color: #ffffff !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-video-ref-player="true"] :where(h1,h2,h3,h4,p,span,strong,em,li,label,legend,summary,div) { color: #ffffff !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-video-ref-player="true"] :where(h1,h2,h3,h4,legend,summary) { color: #ffff00 !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-video-ref-player="true"] :is([class~="bg-indigo-600"],[class~="bg-indigo-700"],[class~="bg-violet-700"]) { background-color: #ffff00 !important; border: 2px solid #ffff00 !important; color: #000000 !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-video-ref-player="true"] :is([class~="bg-indigo-600"],[class~="bg-indigo-700"],[class~="bg-violet-700"]) * { color: #000000 !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-video-ref-player="true"] :is(button,[role="button"]):not([class~="bg-indigo-600"]):not([class~="bg-indigo-700"]):not([class~="bg-violet-700"]) { background-color: #000000 !important; border: 2px solid #ffff00 !important; color: #ffff00 !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-video-ref-player="true"] :is(button,[role="button"]):not([class~="bg-indigo-600"]):not([class~="bg-indigo-700"]):not([class~="bg-violet-700"]) * { color: #ffff00 !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-video-ref-player="true"] :is(input:not([type="checkbox"]):not([type="radio"]):not([type="range"]),textarea,select) { background-color: #000000 !important; border: 2px solid #ffffff !important; color: #ffffff !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-video-ref-player="true"] :where(button, a, summary, input, select, textarea, [tabindex]):focus-visible { outline: 3px solid #ffff00 !important; outline-offset: 2px !important; }',
    '}'
  ].join('\n');
  document.head.appendChild(style);
}
_ensureVideoRefPlayerA11yCss();

function VideoRefPlayerOverlay({ item, onClose, addToast, t }) {
  const _w = typeof window !== 'undefined' ? window : {};
  const _icons = _w.AlloIcons || {};
  const MonitorPlay = _icons.MonitorPlay || _w.MonitorPlay || (() => null);
  const ExternalLink = _icons.ExternalLink || _w.ExternalLink || (() => null);
  const tr = (k) => (typeof t === 'function' ? t(k) : '');
  const notify = typeof addToast === 'function' ? addToast : () => {};
  const isGlobalMuted = () => {
    if (typeof window === 'undefined') return false;
    try {
      if (window.__alloMuted === true || window._alloGlobalMute === true || window._alloGlobalMuted === true) return true;
      if (typeof window.__alloIsGlobalMuted === 'function' && window.__alloIsGlobalMuted()) return true;
    } catch (_) {}
    return false;
  };
  const ref = (item && item.data) || {};
  const [videoUrl, setVideoUrl] = React.useState(null);
  const [vttUrl, setVttUrl] = React.useState(null);
  const [descriptionVttUrl, setDescriptionVttUrl] = React.useState(null);
  const [visualDescriptions, setVisualDescriptions] = React.useState([]);
  const [activeDescriptionText, setActiveDescriptionText] = React.useState('');
  const [verify, setVerify] = React.useState(null); // null | 'match' | 'mismatch' | 'unknown'
  const [busy, setBusy] = React.useState(false);
  const [playbackRate, setPlaybackRate] = React.useState(1);
  const urlsRef = React.useRef([]);
  const helperPollTimerRef = React.useRef(null);
  const mountedRef = React.useRef(true);
  const rootRef = React.useRef(null);
  const videoRef = React.useRef(null);
  const mutedByAppRef = React.useRef(null);
  const attachInputRef = React.useRef(null);
  const onCloseRef = React.useRef(onClose);
  onCloseRef.current = onClose;

  const revokeObjectUrls = (urls) => {
    (Array.isArray(urls) ? urls : []).forEach(url => {
      try { URL.revokeObjectURL(url); } catch (_) {}
    });
  };

  const replaceObjectUrls = (nextUrls) => {
    const previous = urlsRef.current.splice(0);
    urlsRef.current.push(...nextUrls);
    revokeObjectUrls(previous);
  };

  React.useEffect(() => {
    _ensureVideoRefPlayerA11yCss();
    const dialog = rootRef.current;
    if (!dialog || typeof document === 'undefined') return undefined;
    mountedRef.current = true;
    const previousFocus = document.activeElement;
    const trap = { root: dialog };
    const trapStack = typeof window !== 'undefined' ? (window.__alloFocusTrapStack = window.__alloFocusTrapStack || []) : null;
    if (trapStack) trapStack.push(trap);
    const isolated = [];
    const seenSiblings = new Set();
    let cursor = dialog;
    while (cursor && cursor.parentElement) {
      const parent = cursor.parentElement;
      Array.from(parent.children).forEach((sibling) => {
        if (!sibling || sibling === cursor || seenSiblings.has(sibling) || !sibling.tagName || /^(SCRIPT|STYLE|LINK|TEMPLATE)$/i.test(sibling.tagName) || (typeof sibling.matches === 'function' && sibling.matches('[aria-live], [role="status"], [role="alert"], [data-toast-region], [data-allo-reading-settings]'))) return;
        seenSiblings.add(sibling);
        isolated.push({
          sibling,
          hadInert: sibling.hasAttribute('inert'),
          prevInert: sibling.inert,
          ariaHidden: sibling.getAttribute('aria-hidden'),
        });
        try { sibling.inert = true; } catch (_) {}
        try { sibling.setAttribute('inert', ''); } catch (_) {}
        try { sibling.setAttribute('aria-hidden', 'true'); } catch (_) {}
      });
      if (parent === document.body) break;
      cursor = parent;
    }
    const body = document.body;
    const scrollLock = typeof window !== 'undefined' ? (window.__alloScrollLockState || (window.__alloScrollLockState = { count: 0, prev: '', overflow: '' })) : null;
    let scrollLocked = false;
    try {
      if (body && scrollLock) {
        scrollLocked = true;
        if (++scrollLock.count === 1) { scrollLock.prev = body.style.overflow; scrollLock.overflow = scrollLock.prev; body.style.overflow = 'hidden'; }
      }
    } catch (_) {}
    const getFocusable = () => Array.from(dialog.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), summary, video[controls], audio[controls], [tabindex]:not([tabindex="-1"])'))
      .filter((el) => {
        if (!el || el.hidden || el.closest('[hidden], [inert], [aria-hidden="true"]')) return false;
        let ancestor = el.parentElement;
        while (ancestor && ancestor !== dialog) {
          if (ancestor.matches && ancestor.matches('details:not([open])')) {
            const directSummary = ancestor.querySelector(':scope > summary');
            if (el !== directSummary) return false;
          }
          try {
            const aSt = typeof window !== 'undefined' && window.getComputedStyle ? window.getComputedStyle(ancestor) : null;
            if (aSt && (aSt.display === 'none' || aSt.visibility === 'hidden')) return false;
          } catch (_) {}
          ancestor = ancestor.parentElement;
        }
        try {
          const st = typeof window !== 'undefined' && window.getComputedStyle ? window.getComputedStyle(el) : null;
          if (st && (st.display === 'none' || st.visibility === 'hidden')) return false;
        } catch (_) {}
        return true;
      });
    try { (getFocusable()[0] || dialog).focus(); } catch (_) {}
    const onKey = (event) => {
      if (event.target && typeof event.target.closest === 'function' && event.target.closest('[data-allo-reading-settings]')) return;
      if (!dialog.isConnected || event.defaultPrevented) return;
      const topTrap = trapStack && trapStack[trapStack.length - 1];
      if (topTrap && topTrap !== trap && !(topTrap.root && typeof topTrap.root.contains === 'function' && topTrap.root.contains(dialog))) return;
      if (event.key === 'Escape') {
        if (event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey) return;
        if (typeof document !== 'undefined' && document.querySelector('[data-allo-reading-settings]')) return;
        const activeEl = document.activeElement;
        if (activeEl && activeEl.tagName === 'SELECT') {
          try { if (typeof activeEl.matches === 'function' && activeEl.matches(':open')) return; } catch (_) {}
        }
        const openDetails = Array.from(dialog.querySelectorAll('details[open]'));
        if (openDetails.length > 0) {
          const targetDet = (activeEl && typeof activeEl.closest === 'function' && activeEl.closest('details[open]')) || openDetails[openDetails.length - 1];
          if (targetDet && dialog.contains(targetDet)) {
            targetDet.open = false;
            const summary = targetDet.querySelector(':scope > summary') || targetDet.querySelector('summary');
            if (summary && typeof summary.focus === 'function') { try { summary.focus(); } catch (_) {} }
            event.preventDefault();
            event.stopPropagation();
            return;
          }
        }
        event.preventDefault();
        event.stopPropagation();
        if (typeof stopVideoSpeechRef.current === 'function') stopVideoSpeechRef.current();
        if (typeof onCloseRef.current === 'function') onCloseRef.current();
        return;
      }
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.key !== 'Tab') return;
      const focusable = getFocusable();
      if (!focusable.length) {
        event.preventDefault();
        try { dialog.focus(); } catch (_) {}
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;
      if (!dialog.contains(active) || active === dialog) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      } else if (event.shiftKey && active === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      try {
        if (scrollLocked && body && scrollLock) {
          scrollLock.count = Math.max(0, scrollLock.count - 1);
          if (scrollLock.count === 0) body.style.overflow = scrollLock.prev ?? scrollLock.overflow ?? '';
        }
      } catch (_) {}
      isolated.forEach(({ sibling, hadInert, prevInert, ariaHidden }) => {
        if (!sibling || !sibling.isConnected) return;
        if (!hadInert) {
          try { sibling.inert = false; } catch (_) {}
          try { sibling.removeAttribute('inert'); } catch (_) {}
        } else {
          /* already inert when this dialog opened: leave it as it is now */
        }
        if (ariaHidden == null) { try { sibling.removeAttribute('aria-hidden'); } catch (_) {} }
        else { try { if (ariaHidden !== 'true') sibling.setAttribute('aria-hidden', ariaHidden); } catch (_) {} }
      });
      let wasTopTrap = true;
      if (trapStack) {
        for (let i = trapStack.length - 1; i >= 0 && trapStack[i] !== trap; i--) {
          const other = trapStack[i] && trapStack[i].root;
          if (!other || !(other === dialog || (typeof other.contains === 'function' && (other.contains(dialog) || dialog.contains(other))))) { wasTopTrap = false; break; }
        }
        const idx = trapStack.lastIndexOf(trap);
        if (idx >= 0) trapStack.splice(idx, 1);
      }
      mountedRef.current = false;
      helperPollTimerRef.current?.();
      try { videoRef.current?.pause(); } catch (_) {}
      revokeObjectUrls(urlsRef.current.splice(0));
      if (wasTopTrap && previousFocus && previousFocus !== document.body && previousFocus !== document.documentElement && previousFocus.isConnected && typeof previousFocus.focus === 'function') {
        try { previousFocus.focus(); } catch (_) {}
      }
    };
  }, []);

  const loadStudioHelpers = () => new Promise((resolve, reject) => {
    try { if (window.__alloLazyVideoStudio) window.__alloLazyVideoStudio(); } catch (_) {}
    const loadedApi = window.AlloModules && window.AlloModules.VideoStudio;
    if (loadedApi && typeof loadedApi.vsReadZip === 'function') {
      resolve(loadedApi);
      return;
    }
    let waited = 0;
    helperPollTimerRef.current?.();
    const finish = (error, api) => {
      clearInterval(timer);
      helperPollTimerRef.current = null;
      if (error) reject(error);
      else resolve(api);
    };
    const timer = setInterval(() => {
      const moduleApi = window.AlloModules && window.AlloModules.VideoStudio;
      if (moduleApi && typeof moduleApi.vsReadZip === 'function') {
        finish(null, moduleApi);
      } else if ((waited += 200) > 12000) {
        finish(new Error('Video Studio helpers did not load'));
      }
    }, 200);
    helperPollTimerRef.current = () => finish(new Error('Video player closed'));
  });

  const handleFile = async (file) => {
    if (!file || busy) return;
    const isPack = /\.allopack$/i.test(file.name);
    const videoType = !isPack && /^video\//i.test(file.type || '') ? file.type : '';
    if (!isPack && !videoType && !/\.(webm|mp4|mov|m4v|mkv)$/i.test(file.name)) {
      notify(vrSafeT('toasts.unsupported_file_type', 'Unsupported file type.'), 'error');
      return;
    }
    setBusy(true);
    let createdUrls = [];
    try {
      let bytes = new Uint8Array(await file.arrayBuffer());
      if (!mountedRef.current) return;
      let vttText = null;
      let descriptions = [];
      let descriptionsInvalid = false;
      let videoName = file.name;
      if (isPack) {
        const moduleApi = await loadStudioHelpers();
        if (!mountedRef.current) return;
        const entries = (moduleApi.vsReadZip(bytes) || []).filter(entry => entry && typeof entry === 'object' && entry.data && typeof entry.data.length === 'number');
        const video = entries
          .filter(entry => /\.(webm|mp4|mov|m4v|mkv)$/i.test(String(entry.name || '')))
          .sort((a, b) => b.data.length - a.data.length)[0];
        if (!video) throw new Error('no video file inside this .allopack');
        // Studio exports a same-name VTT, even for lessons such as "Visual Fractions".
        const entryPath = entry => String(entry.name || '').replace(/\\/g, '/').toLowerCase();
        const captionPath = entryPath(video).replace(/\.[^.]+$/, '.vtt');
        const trackName = entry => entryPath(entry).split('/').pop();
        const vttEntries = entries.filter(entry => entryPath(entry).endsWith('.vtt'));
        const vtt = vttEntries.find(entry => entryPath(entry) === captionPath)
          || vttEntries.find(entry => /caption|subtitle/.test(trackName(entry)) && !/description/.test(trackName(entry)))
          || vttEntries.find(entry => !/description|visual/.test(trackName(entry)));
        if (vtt) vttText = new TextDecoder().decode(vtt.data);
        const descriptionEntry = entries.find(entry => /(?:^|[\\/])visual_descriptions\.json$/i.test(String(entry.name || '')));
        if (descriptionEntry) {
          const parsedDescriptions = videoRefParseVisualDescriptions(descriptionEntry, ref.durationSec);
          descriptions = parsedDescriptions.descriptions;
          descriptionsInvalid = parsedDescriptions.invalid;
        }
        bytes = video.data;
        videoName = video.name;
      }
      if (!bytes.length) {
        notify(vrSafeT('toasts.re_attach_failed_empty_file', 'This file is empty.'), 'error');
        return;
      }

      let verdict = 'unknown';
      if (ref.sha256 && window.crypto && window.crypto.subtle) {
        const digest = await window.crypto.subtle.digest('SHA-256', bytes);
        if (!mountedRef.current) return;
        const hex = Array.from(new Uint8Array(digest))
          .map(byte => byte.toString(16).padStart(2, '0'))
          .join('');
        verdict = hex.toLowerCase() === String(ref.sha256).trim().toLowerCase() ? 'match' : 'mismatch';
      }

      const mime = videoType || (/\.(mp4|m4v)$/i.test(videoName)
        ? 'video/mp4'
        : /\.mov$/i.test(videoName)
          ? 'video/quicktime'
          : /\.mkv$/i.test(videoName) ? 'video/x-matroska' : 'video/webm');
      const nextVideoUrl = URL.createObjectURL(new Blob([bytes], { type: mime }));
      createdUrls.push(nextVideoUrl);
      const nextVttUrl = vttText
        ? URL.createObjectURL(new Blob([vttText], { type: 'text/vtt;charset=utf-8' }))
        : null;
      if (nextVttUrl) createdUrls.push(nextVttUrl);
      const descriptionsVtt = videoRefBuildDescriptionsVtt(descriptions);
      const nextDescriptionVttUrl = descriptionsVtt
        ? URL.createObjectURL(new Blob([descriptionsVtt], { type: 'text/vtt;charset=utf-8' }))
        : null;
      if (nextDescriptionVttUrl) createdUrls.push(nextDescriptionVttUrl);

      if (!mountedRef.current) {
        revokeObjectUrls(createdUrls);
        createdUrls = [];
        return;
      }

      stopVideoSpeechRef.current();
      replaceObjectUrls(createdUrls);
      createdUrls = [];
      setVideoUrl(nextVideoUrl);
      setVttUrl(nextVttUrl);
      setDescriptionVttUrl(nextDescriptionVttUrl);
      setVisualDescriptions(descriptions);
      setActiveDescriptionText('');
      setVerify(verdict);
      if (descriptionsInvalid) {
        notify(
          tr('video_ref.descriptions_ignored')
            || 'Video opened, but its visual descriptions were ignored because that file was not valid.',
          'warning'
        );
      }
    } catch (error) {
      revokeObjectUrls(createdUrls);
      if (mountedRef.current) {
        notify(
          (tr('video_ref.attach_failed') || 'Could not open that file: ')
            + String((error && error.message) || error).slice(0, 120),
          'error'
        );
      }
    } finally {
      if (mountedRef.current) setBusy(false);
    }
  };

  const syncActiveDescription = (event) => {
    const currentTime = Number(event && event.currentTarget && event.currentTarget.currentTime);
    const nextText = Number.isFinite(currentTime)
      ? visualDescriptions
        .filter(entry => currentTime >= entry.start && currentTime < entry.end)
        .map(entry => entry.description)
        .join(' ')
      : '';
    setActiveDescriptionText(previous => previous === nextText ? previous : nextText);
  };

  const seekToDescription = (entry) => {
    const video = videoRef.current;
    if (!video) return;
    try {
      video.currentTime = entry.start;
      setActiveDescriptionText(entry.description);
      video.focus();
    } catch (_) {}
  };

  const jumpVideoSeconds = (delta) => {
    const video = videoRef.current || (rootRef.current && rootRef.current.querySelector('video'));
    if (!video) return;
    try {
      const current = Number(video.currentTime) || 0;
      const duration = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : Infinity;
      video.currentTime = Math.max(0, Math.min(duration, current + delta));
      syncActiveDescription({ currentTarget: video });
    } catch (_) {}
  };

  React.useEffect(() => {
    setPlaybackRate(1);
  }, [videoUrl]);

  React.useEffect(() => {
    const video = videoRef.current || (rootRef.current && rootRef.current.querySelector('video'));
    if (!video) return;
    try { video.playbackRate = playbackRate; } catch (_) {}
  }, [videoUrl, playbackRate]);

  React.useEffect(() => {
    const video = rootRef.current && rootRef.current.querySelector('video');
    if (!video) return undefined;
    videoRef.current = video;
    video.tabIndex = 0;
    const onMuteChanged = () => {
      try {
        if (isGlobalMuted()) {
          if (!video.muted) {
            mutedByAppRef.current = video;
            video.muted = true;
          }
        } else if (mutedByAppRef.current === video) {
          mutedByAppRef.current = null;
          video.muted = false;
        }
      } catch (_) {}
    };
    onMuteChanged();
    video.addEventListener('volumechange', onMuteChanged);
    if (typeof window !== 'undefined') window.addEventListener('alloflow-mute-changed', onMuteChanged);
    const sync = () => syncActiveDescription({ currentTarget: video });
    ['timeupdate', 'seeked', 'loadedmetadata'].forEach(name => video.addEventListener(name, sync));
    const clear = () => setActiveDescriptionText('');
    const onVideoPlay = () => { if (typeof stopVideoSpeechRef.current === 'function') stopVideoSpeechRef.current(); };
    video.addEventListener('ended', clear);
    video.addEventListener('play', onVideoPlay);
    video.setAttribute('aria-label', String(ref.title || (item && item.title) || tr('video_ref.player_title') || 'Video reference'));
    if (visualDescriptions.length) video.setAttribute('aria-describedby', 'video-ref-description-summary');
    else video.removeAttribute('aria-describedby');

    let track = null;
    if (descriptionVttUrl) {
      track = document.createElement('track');
      track.kind = 'descriptions';
      track.src = descriptionVttUrl;
      track.label = tr('video_ref.descriptions_track') || 'Visual descriptions';
      video.appendChild(track);
    }
    return () => {
      if (typeof window !== 'undefined') window.removeEventListener('alloflow-mute-changed', onMuteChanged);
      video.removeEventListener('volumechange', onMuteChanged);
      ['timeupdate', 'seeked', 'loadedmetadata'].forEach(name => video.removeEventListener(name, sync));
      video.removeEventListener('ended', clear);
      video.removeEventListener('play', onVideoPlay);
      try { video.pause(); } catch (_) {}
      if (track && track.parentNode === video) video.removeChild(track);
      if (videoRef.current === video) videoRef.current = null;
    };
  }, [videoUrl, descriptionVttUrl, visualDescriptions]);

  const badges = [
    ref.hasCaptions && (tr('video_ref.badge_captions') || 'captions'),
    ref.hasChapters && (tr('video_ref.badge_chapters') || 'chapters'),
    ref.hasVisualDescriptions && (tr('video_ref.badge_descriptions') || 'visual descriptions'),
    ref.hasLocalizations && (tr('video_ref.badge_localizations') || 'localizations')
  ].filter(Boolean).join(' · ');
  const _totalSec = Math.floor(Math.max(0, Number(ref.durationSec) || 0));
  const durationLabel = `${Math.floor(_totalSec / 60)}:${String(_totalSec % 60).padStart(2, '0')}`;
  const hostedUrl = (() => {
    if (typeof ref.hostedUrl !== 'string') return '';
    const raw = ref.hostedUrl.trim();
    if (!raw) return '';
    try {
      const parsed = new URL(raw);
      if ((parsed.protocol === 'https:' || parsed.protocol === 'http:') && !parsed.username && !parsed.password && parsed.hostname) {
        return parsed.href;
      }
    } catch (_) {}
    return '';
  })();
  const safeThumb = (() => {
    if (typeof ref.thumb !== 'string') return '';
    const trimmed = ref.thumb.trim();
    if (/^data:image\/(?:png|jpe?g|webp|gif);base64,[A-Za-z0-9+/=\s]+$/i.test(trimmed)) return trimmed;
    if (/^blob:/i.test(trimmed)) return trimmed;
    return '';
  })();
  const safeTitle = String(ref.title || (item && item.title) || 'Teacher video');
  const vrSafeT = (k, fb) => { const v = tr(k); return v && v !== k ? v : fb; };
  const bionicOn = (typeof window !== 'undefined' && typeof window.__alloUseBionic === 'function') ? window.__alloUseBionic() : false;
  const bt = str => (bionicOn && typeof window !== 'undefined' && typeof window.__alloBionicReact === 'function' && typeof str === 'string') ? window.__alloBionicReact(str) : str;
  const [readingTheme, setReadingTheme] = React.useState(() => {
    try {
      return (typeof window !== 'undefined' && window.__alloReadingSettings && typeof window.__alloReadingSettings.get === 'function')
        ? ((window.__alloReadingSettings.get() || {}).readingTheme || 'default')
        : 'default';
    } catch (_) { return 'default'; }
  });
  const [rsReady, setRsReady] = React.useState(() => {
    try {
      return typeof window !== 'undefined' && (
        (typeof window.__alloOpenReadingSettings === 'function' && !!(window.__alloReadingSettings && typeof window.__alloReadingSettings.get === 'function')) ||
        !!(window.AlloModules && window.AlloModules.UIFontLibrary && typeof window.AlloModules.UIFontLibrary.readingSettingsAvailable === 'function' && window.AlloModules.UIFontLibrary.readingSettingsAvailable())
      );
    } catch (_) { return false; }
  });
  const [isSpeaking, setIsSpeaking] = React.useState(false);
  const speakingRef = React.useRef(null);
  const finishVideoSpeech = React.useCallback((reading) => {
    if (!reading || speakingRef.current !== reading) return;
    speakingRef.current = null;
    if (mountedRef.current) setIsSpeaking(false);
  }, []);
  const stopVideoSpeech = React.useCallback(() => {
    const reading = speakingRef.current;
    if (!reading) return;
    finishVideoSpeech(reading);
    try {
      if (reading.player) {
        if (reading.id == null || reading.player.getCurrentId?.() === reading.id) reading.player.stop?.();
      } else {
        window.speechSynthesis?.cancel();
      }
    } catch (_) {}
  }, [finishVideoSpeech]);
  const stopVideoSpeechRef = React.useRef(stopVideoSpeech);
  stopVideoSpeechRef.current = stopVideoSpeech;
  React.useEffect(() => {
    const syncRs = () => {
      try {
        if (typeof window !== 'undefined' && window.__alloReadingSettings && typeof window.__alloReadingSettings.get === 'function') {
          setReadingTheme((window.__alloReadingSettings.get() || {}).readingTheme || 'default');
        }
        const avail = typeof window !== 'undefined' && (
          (typeof window.__alloOpenReadingSettings === 'function' && !!(window.__alloReadingSettings && typeof window.__alloReadingSettings.get === 'function')) ||
          !!(window.AlloModules && window.AlloModules.UIFontLibrary && typeof window.AlloModules.UIFontLibrary.readingSettingsAvailable === 'function' && window.AlloModules.UIFontLibrary.readingSettingsAvailable())
        );
        setRsReady(avail);
      } catch (_) {}
    };
    const onMute = () => { if (isGlobalMuted()) stopVideoSpeech(); };
    const onSpeechState = ev => {
      const reading = speakingRef.current;
      const state = ev?.detail;
      if (reading?.player && state && (state.isPlaying === false || state.speaking === false
          || state.status === 'idle' || state.status === 'stopped'
          || (reading.id != null && state.currentId != null && state.currentId !== reading.id))) {
        finishVideoSpeech(reading);
      }
    };
    syncRs();
    if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
      window.addEventListener('alloflow:reading-settings-changed', syncRs);
      window.addEventListener('alloflow:module-registry-changed', syncRs);
      window.addEventListener('alloflow-mute-changed', onMute);
      window.addEventListener('allo-speech-state', onSpeechState);
    }
    return () => {
      if (typeof window !== 'undefined' && typeof window.removeEventListener === 'function') {
        window.removeEventListener('alloflow:reading-settings-changed', syncRs);
        window.removeEventListener('alloflow:module-registry-changed', syncRs);
        window.removeEventListener('alloflow-mute-changed', onMute);
        window.removeEventListener('allo-speech-state', onSpeechState);
      }
      if (speakingRef.current) stopVideoSpeech();
    };
  }, [stopVideoSpeech, finishVideoSpeech]);
  const openVideoReadingSettings = () => {
    try {
      if (typeof window !== 'undefined' && typeof window.__alloOpenReadingSettings === 'function') { window.__alloOpenReadingSettings(); return; }
      if (typeof window !== 'undefined' && window.AlloModules && window.AlloModules.UIFontLibrary && typeof window.AlloModules.UIFontLibrary.openReadingSettings === 'function') window.AlloModules.UIFontLibrary.openReadingSettings();
    } catch (_) {}
  };
  const toggleVideoSpeech = () => {
    if (speakingRef.current) { stopVideoSpeech(); return; }
    if (isGlobalMuted()) return;
    // Pause video before speaking so read-aloud never talks over video playback.
    try { if (videoRef.current && typeof videoRef.current.pause === 'function') videoRef.current.pause(); } catch (_) {}
    // Never speak raw local filename or external URL.
    const descSummary = visualDescriptions.length > 0
      ? visualDescriptions.slice(0, 6).map(d => String(d && d.description || '').trim()).filter(Boolean).join(' ')
      : vrSafeT('video_ref.listen_guide', 'Load your local video file or open the linked video. Nothing is uploaded; playback controls include rewind, skip forward, and speed options.');
    const text = [
      safeTitle + '.',
      badges ? (vrSafeT('video_ref.listen_includes', 'Includes') + ': ' + badges + '.') : '',
      descSummary,
    ].filter(Boolean).join(' ');
    const reading = {};
    const finish = () => finishVideoSpeech(reading);
    speakingRef.current = reading;
    setIsSpeaking(true);
    try {
      if (typeof window !== 'undefined' && window.AlloSpeechPlayer && typeof window.AlloSpeechPlayer.speak === 'function') {
        const player = window.AlloSpeechPlayer;
        // Starting a new clip can first emit an idle event for the previous reader.
        const result = player.speak(text, { onEnd: finish, onError: finish });
        reading.player = player;
        reading.id = player.getCurrentId?.();
        // A playback ID means speech has started. The idle event signals its end.
        Promise.resolve(result).then(id => { if (id === null || id === false) finish(); }, finish);
        return;
      }
      if (typeof window !== 'undefined' && window.speechSynthesis && typeof window.SpeechSynthesisUtterance === 'function') {
        window.speechSynthesis.cancel();
        const u = new window.SpeechSynthesisUtterance(text);
        u.onend = u.onerror = finish;
        (function(_u){try{if(typeof window!=="undefined"){if((typeof window.__alloIsGlobalMuted==="function"&&window.__alloIsGlobalMuted())||window._alloGlobalMute===true||window._alloGlobalMuted===true||window.__alloFlowMuted===true||window.__alloSoundMuted===true||(typeof window.__alloIsTtsOff==="function"&&window.__alloIsTtsOff())||(typeof window.__alloIsTtsDisabled==="function"&&window.__alloIsTtsDisabled())){try{if(_u&&typeof _u.onend==="function")_u.onend();}catch(_){}return;}try{var _rc=window.localStorage&&window.localStorage.getItem("alloflow_ai_config");if(_rc){var _pc=JSON.parse(_rc,function(k,v){return(k==="__proto__"||k==="constructor"||k==="prototype")?undefined:v;});if(_pc&&_pc.ttsProvider==="off"){try{if(_u&&typeof _u.onend==="function")_u.onend();}catch(_){}return;}}}catch(_){}if(_u){if(!_u.lang||!/^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/i.test(String(_u.lang))){var _dl=(typeof document!=="undefined"&&document.documentElement&&document.documentElement.lang)||"en";_u.lang=/^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/i.test(_dl)?_dl:"en";}if(typeof window.__alloVoiceVolume==="number"&&isFinite(window.__alloVoiceVolume))_u.volume=Math.max(0,Math.min(1,window.__alloVoiceVolume));if(typeof window.__alloPlaybackRate==="number"&&isFinite(window.__alloPlaybackRate)&&window.__alloPlaybackRate>0)_u.rate=Math.max(0.5,Math.min(2,window.__alloPlaybackRate));}}}catch(_){}window.speechSynthesis.speak(_u);})(u);
        return;
      }
    } catch (_) {}
    finish();
  };
  const canOpenVideoReadingSettings = rsReady || (typeof window !== 'undefined' && (typeof window.__alloOpenReadingSettings === 'function' || !!(window.AlloModules && window.AlloModules.UIFontLibrary && typeof window.AlloModules.UIFontLibrary.readingSettingsAvailable === 'function' && window.AlloModules.UIFontLibrary.readingSettingsAvailable())));
  const handleVideoClose = () => { stopVideoSpeech(); if (typeof onClose === 'function') onClose(); };
  const handleVideoRefGroupKeyDown = (e, itemSelector, orientation) => {
    if (e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229 || e.altKey || e.ctrlKey || e.metaKey) return;
    const key = e.key;
    const allowH = orientation !== 'vertical';
    const allowV = orientation !== 'horizontal';
    if (key !== 'Home' && key !== 'End'
      && !(allowH && (key === 'ArrowRight' || key === 'ArrowLeft'))
      && !(allowV && (key === 'ArrowDown' || key === 'ArrowUp'))) return;
    const container = e.currentTarget;
    const items = Array.from(container.querySelectorAll(itemSelector)).filter((el) => !el.disabled && !el.closest('[hidden], [inert], [aria-hidden="true"]'));
    if (items.length < 2) return;
    const current = e.target?.closest?.(itemSelector);
    const idx = items.indexOf(current);
    if (idx < 0) return;
    let isRtl = false;
    try {
      isRtl = (typeof window !== 'undefined' && typeof window.getComputedStyle === 'function' && window.getComputedStyle(container).direction === 'rtl')
        || (typeof document !== 'undefined' && (document.documentElement?.dir === 'rtl' || document.body?.dir === 'rtl'));
    } catch (_) {}
    const hNext = isRtl ? 'ArrowLeft' : 'ArrowRight';
    const hPrev = isRtl ? 'ArrowRight' : 'ArrowLeft';
    let nextIdx = idx;
    if ((allowH && key === hNext) || (allowV && key === 'ArrowDown')) nextIdx = (idx + 1) % items.length;
    else if ((allowH && key === hPrev) || (allowV && key === 'ArrowUp')) nextIdx = (idx - 1 + items.length) % items.length;
    else if (key === 'Home') nextIdx = 0;
    else if (key === 'End') nextIdx = items.length - 1;
    else return;
    e.preventDefault();
    try { items[nextIdx].focus(); } catch (_) {}
  };

  return (
    <div data-video-ref-player="true" className="no-print print:hidden fixed inset-0 z-[210] flex items-center justify-center p-4" style={{ background: 'rgba(15,23,42,0.72)' }} role="dialog" aria-modal="true" aria-labelledby="video-ref-player-title">
      <div ref={rootRef} tabIndex={-1} data-help-key="video_ref_player_panel" data-reading-theme={readingTheme && readingTheme !== 'default' ? readingTheme : undefined} className="allo-docsuite bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
        <div className="flex items-center justify-between gap-2 px-5 py-3 border-b border-slate-200 bg-gradient-to-r from-indigo-50 to-violet-50">
          <div className="flex items-center gap-2 min-w-0">
            <MonitorPlay size={20} className="text-violet-700 shrink-0" aria-hidden="true" />
            <h2 id="video-ref-player-title" className="font-bold text-slate-800 text-base truncate">{bt(safeTitle)}</h2>
          </div>
          <div
            data-video-ref-header-actions="true"
            onKeyDown={(e) => handleVideoRefGroupKeyDown(e, 'button', 'horizontal')}
            className="flex items-center gap-1.5 shrink-0"
          >
            <button type="button" onClick={handleVideoClose} data-alloflow-close-on-escape="true" className="order-last min-h-11 min-w-11 inline-flex items-center justify-center rounded-lg text-slate-600 hover:text-slate-900 text-2xl leading-none px-2 py-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 focus-visible:ring-2 focus-visible:ring-indigo-600" aria-label={tr('video_ref.close') || 'Close video card'}>×</button>
            {canOpenVideoReadingSettings && (
              <button type="button" data-video-ref-reading-settings="true" data-help-key="video_ref_reading_settings" aria-haspopup="dialog" onClick={openVideoReadingSettings} aria-label={vrSafeT('reading_settings.title', 'Reading settings')} title={vrSafeT('reading_settings.title', 'Reading settings')} className="min-w-11 min-h-11 px-2.5 inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white text-xs font-bold text-slate-700 hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-indigo-600"><span aria-hidden="true">Aa</span></button>
            )}
            <button type="button" data-video-ref-listen="true" data-help-key="video_ref_listen" aria-pressed={isSpeaking} onClick={toggleVideoSpeech} className={'min-h-11 px-3 inline-flex items-center justify-center rounded-lg border text-xs font-bold focus-visible:ring-2 focus-visible:ring-indigo-600 ' + (isSpeaking ? 'border-indigo-700 bg-indigo-600 text-white' : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100')}>{isSpeaking ? vrSafeT('common.stop', 'Stop') : vrSafeT('common.listen', 'Listen')}</button>
          </div>
        </div>
        <div className="p-5 overflow-y-auto flex-1">
          <p className="text-xs text-slate-600 mb-3">
            {durationLabel}{ref.sizeBytes ? ` · ${(ref.sizeBytes / 1048576).toFixed(1)} MB` : ''}{badges ? ` · ${badges}` : ''}{ref.fileName ? ` · ${ref.fileName}` : ''}
          </p>
          {videoUrl ? (
            <div className="mb-3">
              <video src={videoUrl} controls playsInline className="w-full rounded-xl bg-black" style={{ maxHeight: '52vh' }} crossOrigin="anonymous">
                {vttUrl && <track kind="captions" src={vttUrl} default label={tr('video_ref.captions_track') || 'Captions'} />}
              </video>
              <div data-video-ref-controls="true" className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
                <div
                  className="flex flex-wrap items-center gap-1.5"
                  role="group"
                  data-video-ref-skip-group="true"
                  aria-label={tr('video_ref.skip_controls_group') || 'Skip playback time'}
                  onKeyDown={(e) => handleVideoRefGroupKeyDown(e, 'button', 'horizontal')}
                >
                  <button
                    type="button"
                    data-video-ref-rewind="true"
                    onClick={() => jumpVideoSeconds(-10)}
                    aria-label={tr('video_ref.rewind_10s_aria') || 'Rewind 10 seconds'}
                    className="min-h-11 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-800 hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-indigo-600"
                  >
                    ↺ 10s
                  </button>
                  <button
                    type="button"
                    data-video-ref-forward="true"
                    onClick={() => jumpVideoSeconds(10)}
                    aria-label={tr('video_ref.forward_10s_aria') || 'Skip forward 10 seconds'}
                    className="min-h-11 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-800 hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-indigo-600"
                  >
                    10s ↻
                  </button>
                </div>
                <div
                  className="flex flex-wrap items-center gap-1.5"
                  role="group"
                  data-video-ref-speed-group="true"
                  aria-label={tr('video_ref.playback_speed_group') || 'Playback speed'}
                  onKeyDown={(e) => handleVideoRefGroupKeyDown(e, 'button', 'horizontal')}
                >
                  <span className="text-xs font-semibold text-slate-700">{tr('video_ref.speed_label') || 'Speed:'}</span>
                  {[0.75, 1, 1.25, 1.5].map((rate) => {
                    const active = playbackRate === rate;
                    return (
                      <button
                        key={rate}
                        type="button"
                        data-video-ref-speed={String(rate)}
                        aria-pressed={active}
                        aria-label={(tr('video_ref.speed_aria') || 'Playback speed {rate}x').replace('{rate}', String(rate))}
                        onClick={() => setPlaybackRate(rate)}
                        className={'min-h-11 min-w-11 rounded-lg border px-2.5 py-1.5 text-xs font-bold transition-colors motion-reduce:transition-none focus-visible:ring-2 focus-visible:ring-indigo-600 ' + (active ? 'border-indigo-700 bg-indigo-700 text-white' : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-100')}
                      >
                        {rate}×
                      </button>
                    );
                  })}
                </div>
              </div>
              {visualDescriptions.length > 0 && (
                <section className='mt-3 rounded-xl border border-violet-200 bg-violet-50 p-3' aria-labelledby='video-ref-visual-descriptions-title'>
                  <h3 id='video-ref-visual-descriptions-title' className='text-sm font-bold text-violet-950'>
                    {tr('video_ref.descriptions_title') || 'Reviewed visual descriptions'}
                  </h3>
                  <p id='video-ref-description-summary' className='text-xs text-violet-800 mt-1'>
                    {tr('video_ref.descriptions_summary')
                      || 'Descriptions are separate from captions. They appear at their reviewed timestamps; choose a time to move the video there.'}
                  </p>
                  <div
                    role='status'
                    aria-live='polite'
                    aria-atomic='true'
                    className={activeDescriptionText ? 'mt-2 rounded-lg bg-white px-3 py-2 text-sm text-slate-800' : 'sr-only'}
                  >
                    {activeDescriptionText && (
                      <>
                        <span className='sr-only'>{tr('video_ref.current_description') || 'Current visual description: '}</span>
                        {activeDescriptionText}
                      </>
                    )}
                  </div>
                  <ol
                    data-video-ref-descriptions-list='true'
                    onKeyDown={(e) => handleVideoRefGroupKeyDown(e, 'button', 'vertical')}
                    className='mt-2 space-y-1'
                  >
                    {visualDescriptions.map((entry, index) => (
                      <li key={entry.start + '-' + entry.end + '-' + index}>
                        <button
                          type='button'
                          onClick={() => seekToDescription(entry)}
                          className='min-h-11 w-full rounded-lg px-3 py-2 text-start text-sm text-slate-800 hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600'
                        >
                          <time className='font-mono font-semibold text-violet-800' dateTime={'PT' + entry.start + 'S'}>
                            {videoRefFormatClock(entry.start, false)}–{videoRefFormatClock(entry.end, false)}
                          </time>
                          <span className='ms-2'>{entry.description}</span>
                        </button>
                      </li>
                    ))}
                  </ol>
                </section>
              )}
              {verify === 'match' && <p className="text-xs text-emerald-700 mt-2">✓ {tr('video_ref.verified') || 'File verified — matches the checksum saved with this card.'}</p>}
              {verify === 'mismatch' && <p className="text-xs text-amber-700 mt-2">⚠ {tr('video_ref.mismatch') || 'This file does not match the saved checksum. It may be a different export of the same lesson — check before sharing.'}</p>}
            </div>
          ) : (
            safeThumb && <img src={safeThumb} alt={tr('video_ref.thumb_alt') || 'Video thumbnail'} className="w-full max-h-64 object-contain rounded-xl bg-slate-900 mb-3" />
          )}
          {hostedUrl && (
            <a href={hostedUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 min-h-11 px-4 py-2 rounded-lg bg-violet-700 text-white text-sm font-semibold hover:bg-violet-600 mb-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2">
              <span aria-hidden="true" className="inline-block rtl:rotate-180">▶</span> {tr('video_ref.watch_hosted') || 'Watch hosted video'} <ExternalLink size={14} aria-hidden="true" />
            </a>
          )}
          <div
            className="border-2 border-dashed border-slate-300 rounded-xl p-4 text-center text-sm text-slate-600"
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => {
              event.preventDefault();
              handleFile(event.dataTransfer && event.dataTransfer.files && event.dataTransfer.files[0]);
            }}
          >
            <p className="mb-2" aria-live="polite">{busy
              ? (tr('video_ref.attach_busy') || 'Opening the file…')
              : (tr('video_ref.attach_hint') || 'Have the downloaded file? Drop the .webm/.mp4 or .allopack here to play it on this device — nothing is uploaded.')}</p>
            <button
              type="button"
              data-video-ref-choose-file="true"
              disabled={busy}
              className="inline-flex items-center min-h-11 px-3 py-1.5 rounded-lg border border-slate-300 text-slate-700 text-xs font-semibold hover:bg-slate-50 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
              onClick={() => {
                try { attachInputRef.current?.click(); } catch (_) {}
              }}
            >
              {tr('video_ref.attach_btn') || 'Choose file…'}
            </button>
            <input ref={attachInputRef} type="file" accept="video/*,.webm,.mp4,.mov,.m4v,.mkv,.allopack" hidden onClick={(event) => event.stopPropagation()} onChange={(event) => {
              handleFile(event.target.files && event.target.files[0]);
              event.target.value = '';
            }} />
          </div>
          {!hostedUrl && !videoUrl && (
            <p className="text-xs text-slate-600 mt-3">{tr('video_ref.no_hosted_hint') || 'Tip: in Video Studio’s gallery you can paste a hosted link (YouTube/Drive/LMS) so colleagues can watch without the file.'}</p>
          )}
        </div>
      </div>
    </div>
  );
}
