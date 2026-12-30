// immersive_reader_source.jsx — FocusReaderOverlay, ImmersiveToolbar, PerspectiveCrawlOverlay, KaraokeReaderOverlay
// Extracted from AlloFlowANTI.txt for CDN modularization
// NOTE: FocusReaderOverlay unifies the former SpeedReaderOverlay (RSVP, chunkSize=1)
// and BionicChunkReader (chunkSize>=2 with bold-assist) into one overlay with a
// chunkSize slider. The two prior exports are still published as aliases so any
// legacy consumers keep working.

var LanguageContext = window.AlloLanguageContext;
var useState = React.useState; var useEffect = React.useEffect; var useRef = React.useRef;
var useContext = React.useContext; var useMemo = React.useMemo; var useCallback = React.useCallback;

// Use the translator belonging to this reader. Resolve placeholders in one
// pass, including when a cached pack is missing a field or a message.
function safeT(t, key, fallback, params) {
  const lookup = typeof t === 'function' ? t : window.__alloT;
  let value;
  try { if (typeof lookup === 'function') value = lookup(key); } catch (_) {}
  const label = typeof value === 'string' && value.trim() && value !== key ? value : fallback;
  if (!params) return label;
  const names = (label.match(/\{\w+\}/g) || []).sort().join('');
  const valid = names === Object.keys(params).map(name => '{' + name + '}').sort().join('');
  return (valid ? label : fallback).replace(/\{(\w+)\}/g, (_, name) => String(params[name]));
}

// Playback, microphone and timer callbacks can outlive a language switch.
// Store a message with its values and translate only when it is presented.
const readerCue = (key, fallback, params) => ({ key, fallback, params });
function readerCueText(t, cue) {
  if (!cue) return '';
  if (Array.isArray(cue)) return cue.map(part => readerCueText(t, part)).filter(Boolean).join(' ');
  return safeT(t, cue.key, cue.fallback, cue.params);
}

function readerSingleKeysEnabled() {
  try {
    const pref = localStorage.getItem('allo_single_key_shortcuts');
    return pref !== 'off' && pref !== 'false';
  } catch (_) { return true; }
}

function useReaderSingleKeys(open) {
  const [enabled, setEnabled] = useState(readerSingleKeysEnabled);
  useEffect(() => {
    if (!open) return;
    const refresh = event => {
      if (event?.type === 'storage' && event.key && event.key !== 'allo_single_key_shortcuts') return;
      const value = event?.detail?.enabled;
      setEnabled(typeof value === 'boolean' ? value : readerSingleKeysEnabled());
    };
    refresh();
    window.addEventListener('storage', refresh);
    window.addEventListener('alloflow:single-key-shortcuts-changed', refresh);
    return () => {
      window.removeEventListener('storage', refresh);
      window.removeEventListener('alloflow:single-key-shortcuts-changed', refresh);
    };
  }, [open]);
  return enabled;
}

const _DEFAULT_READER_FONT = 'Georgia, "Iowan Old Style", "Times New Roman", serif';
const _readSavedReaderFont = () => {
    try { const v = localStorage.getItem('allo_immersive_font_family'); return (v && v.trim()) ? v.trim() : ''; } catch (_) { return ''; }
};
const _resolveReaderFont = (propFont, fallback = _DEFAULT_READER_FONT) => {
    if (typeof propFont === 'string' && propFont.trim()) return propFont.trim();
    return _readSavedReaderFont() || fallback;
};
const _readSavedWideText = () => {
    try { return localStorage.getItem('allo_immersive_wide_text') === '1'; } catch (_) { return false; }
};
const _defaultOverlayTheme = (readingTheme) => {
    let rt = readingTheme;
    if (!rt && typeof window !== 'undefined' && window.__alloReadingSettings && typeof window.__alloReadingSettings.get === 'function') {
        try { rt = window.__alloReadingSettings.get()?.readingTheme; } catch (_) {}
    }
    if (rt === 'highContrast') return 'highContrast';
    if (rt === 'dark') return 'dark';
    if (rt === 'sepia') return 'sepia';
    return 'warm';
};
const _formatRemainingTime = (remainingWords, wpm, t) => {
    const words = Math.max(0, Number(remainingWords) || 0);
    if (!words) return '';
    const secs = Math.max(1, Math.round((words / Math.max(50, Number(wpm) || 250)) * 60));
  return formatReaderTime(secs, t);
};
const formatReaderTime = (secs, t) => {
  if (secs < 60) return safeT(t, 'immersive.seconds_left', "~{seconds}s left", { seconds: secs });
  const minutes = Math.floor(secs / 60);
  const seconds = secs % 60;
  return seconds ? safeT(t, 'immersive.minutes_seconds_left', "~{minutes}m {seconds}s left", { minutes, seconds })
    : safeT(t, 'immersive.minutes_left', "~{minutes}m left", { minutes });
};

const isInteractiveShortcutTarget = (target) => !!(target && target.closest && target.closest('button, input, select, textarea, summary, a[href], [contenteditable="true"]'));

const readerGraphemes = text => typeof Intl.Segmenter === 'function' ? Array.from(new Intl.Segmenter(undefined, {granularity:'grapheme'}).segment(text), part => part.segment) : Array.from(text);

const _RTL_LANG_RE = /^(ar|he|iw|fa|ur|ps|yi|sd|ug|ckb|dv|syc|syr)(?:[-_]|$)|arabic|hebrew|farsi|persian|urdu|pashto|yiddish|sindhi|uyghur|kurdish|dhivehi/i;
const _RTL_SCRIPT_RE = /[\u0591-\u07FF\uFB1D-\uFDFD\uFE70-\uFEFC]/;
const _isRtlText = (text, language) => {
    if (language && _RTL_LANG_RE.test(String(language).trim())) return true;
    return _RTL_SCRIPT_RE.test(String(text || ''));
};

const _linearizeImmersiveMath = (mathEl) => {
    if (!mathEl) return '';
    const cleanSp = (s) => String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
    const explicit = cleanSp((mathEl.getAttribute && (mathEl.getAttribute('aria-label') || mathEl.getAttribute('alttext'))) || '');
    if (explicit) return explicit;
    const mathAtom = (s) => (/^[A-Za-z0-9.]+$/.test(s) ? s : '(' + s + ')');
    const mathScript = (s) => (/^-?[A-Za-z0-9]+$/.test(s) ? s : '(' + s + ')');
    const walk = (node) => {
        if (!node) return '';
        if (node.nodeType === 3) return String(node.nodeValue || node.textContent || '');
        if (node.nodeType !== 1) return '';
        const tag = String(node.tagName || '').toLowerCase();
        if (tag === 'annotation' || tag === 'annotation-xml') return '';
        if (tag === 'mspace') return ' ';
        const ch = Array.from(node.children || []);
        if (tag === 'mfrac' && ch.length >= 2) return '(' + cleanSp(walk(ch[0])) + ')/(' + cleanSp(walk(ch[1])) + ')';
        if (tag === 'msup' && ch.length >= 2) {
            const b = cleanSp(walk(ch[0])), e = cleanSp(walk(ch[1]));
            return b ? mathAtom(b) + '^' + mathScript(e) : e;
        }
        if (tag === 'msub' && ch.length >= 2) {
            const b = cleanSp(walk(ch[0])), s = cleanSp(walk(ch[1]));
            return b ? mathAtom(b) + '_' + mathScript(s) : s;
        }
        if (tag === 'msubsup' && ch.length >= 3) {
            const b = cleanSp(walk(ch[0])), s = cleanSp(walk(ch[1])), e = cleanSp(walk(ch[2]));
            return b ? mathAtom(b) + '_' + mathScript(s) + '^' + mathScript(e) : '';
        }
        if (tag === 'msqrt') {
            const inner = cleanSp(Array.from(node.childNodes || []).map(walk).join(''));
            return inner ? 'sqrt(' + inner + ')' : '';
        }
        if (tag === 'mroot' && ch.length >= 2) {
            const b = cleanSp(walk(ch[0])), idx = cleanSp(walk(ch[1]));
            return (b && idx) ? 'root(' + idx + ', ' + b + ')' : b;
        }
        return Array.from(node.childNodes || []).map(walk).join('');
    };
    return cleanSp(walk(mathEl)) || cleanSp((mathEl.getAttribute && mathEl.getAttribute('data-allo-latex')) || '');
};

const _cleanImmersiveSourceText = (value, preserveParagraphs = false) => {
    let str = String(value || '').replace(/\[\[CHART:\s*\{[\s\S]*?\}\s*\]\]/gi, ' ');
    if (!str.trim()) return '';
    const hasMarkup = /<[a-z!/]/i.test(str) || /&(?:#\d+|#x[0-9a-f]+|[a-z][a-z0-9]+);/i.test(str);
    if (hasMarkup) {
        if (typeof DOMParser !== 'undefined') {
            try {
                const parsed = new DOMParser().parseFromString('<!DOCTYPE html><html><body>' + str + '</body></html>', 'text/html');
                const body = parsed && parsed.body;
                if (body) {
                    body.querySelectorAll('script, style, link, meta, noscript, template, .teacher-view, [data-allo-teacher-only], [data-teacher-only], .teacher-only, .answer-key, .alloflow-teacher-copy-banner, .sr-only-dup, [hidden], [aria-hidden="true"]').forEach((el) => el.remove());
                    const padInlineLabel = (node, label) => {
                        const prevRaw = node.previousSibling ? (node.previousSibling.nodeType === 3 ? node.previousSibling.nodeValue : node.previousSibling.textContent) : '';
                        const nextRaw = node.nextSibling ? (node.nextSibling.nodeType === 3 ? node.nextSibling.nodeValue : node.nextSibling.textContent) : '';
                        const prevCh = prevRaw ? prevRaw.slice(-1) : '';
                        const nextCh = nextRaw ? nextRaw.slice(0, 1) : '';
                        const lead = (!prevCh || /[\s(\[{]/.test(prevCh)) ? '' : ' ';
                        const trail = (!nextCh || /[\s.,;:!?)\]}]/.test(nextCh)) ? '' : ' ';
                        return lead + label + trail;
                    };
                    body.querySelectorAll('math').forEach((m) => {
                        if (!m.parentNode) return;
                        const textVal = _linearizeImmersiveMath(m);
                        if (textVal) m.replaceWith(parsed.createTextNode(padInlineLabel(m, textVal)));
                        else m.remove();
                    });
                    body.querySelectorAll('annotation, annotation-xml, [data-allo-latex-src]').forEach((el) => el.remove());
                    body.querySelectorAll('svg').forEach((svg) => {
                        const role = String(svg.getAttribute('role') || '').toLowerCase();
                        const decorative = role === 'presentation' || role === 'none' || !!svg.closest('.alloflow-inline-chart');
                        let label = '';
                        if (!decorative) {
                            label = String(svg.getAttribute('aria-label') || '').trim();
                            if (!label) {
                                const titleEl = Array.from(svg.children || []).find((c) => String(c.tagName || '').toLowerCase() === 'title');
                                if (titleEl) label = String(titleEl.textContent || '').trim();
                            }
                        }
                        if (label) svg.replaceWith(parsed.createTextNode(padInlineLabel(svg, label)));
                        else svg.remove();
                    });
                    body.querySelectorAll('br').forEach((br) => br.replaceWith(parsed.createTextNode(preserveParagraphs ? '\n' : ' ')));
                    body.querySelectorAll('p, div, section, article, li, h1, h2, h3, h4, h5, h6, blockquote, tr, pre, td, th').forEach((el) => {
                        const sep = preserveParagraphs && !/^(td|th)$/i.test(el.tagName || '') ? '\n\n' : ' ';
                        el.insertAdjacentText('beforebegin', sep);
                        el.insertAdjacentText('afterend', sep);
                    });
                    str = body.textContent || '';
                }
            } catch (_) {
                str = str.replace(/<(script|style|svg)\b[\s\S]*?<\/\1>/gi, ' ').replace(/<\/?[a-z][^>]*>/gi, ' ');
            }
        } else {
            str = str.replace(/<(script|style|svg)\b[\s\S]*?<\/\1>/gi, ' ').replace(/<\/?[a-z][^>]*>/gi, ' ');
        }
    }
    str = str
        .replace(/^\s{0,3}#{1,6}\s+/gm, '')
        .replace(/\[([^\]]+)\]\((?:https?:\/\/|\/)[^)]+\)/g, '$1')
        .replace(/(\*\*|__|~~)([\s\S]+?)\1/g, '$2')
        .replace(/`([^`\n]+)`/g, '$1')
        .replace(/(^|[\s([{"'\u201C\u2018])\*([^\s*](?:[^*\n]*?[^\s*])?)\*(?=$|[\s)\]}"'.,!?;:\u201D\u2019])/gm, '$1$2');
    if (preserveParagraphs) {
        return str.replace(/\r\n?/g, '\n').split('\n').map((line) => line.replace(/[ \t]+/g, ' ').trim()).join('\n').replace(/\n{3,}/g, '\n\n').trim();
    }
    return str.replace(/\s+/g, ' ').trim();
};

// Segment unspaced writing without changing familiar whitespace-delimited words.
const segmentFocusWords = (value, language) => {
    const cleaned = _cleanImmersiveSourceText(value, false);
    const unspaced = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Thai}\p{Script=Lao}\p{Script=Khmer}\p{Script=Myanmar}]/u;
    const locales = { chinese: 'zh', 'mandarin chinese': 'zh', japanese: 'ja', thai: 'th', lao: 'lo', khmer: 'km', burmese: 'my' };
    const locale = locales[String(language || '').toLowerCase()] || language || undefined;
    let segmenter;
    if (typeof Intl.Segmenter === 'function') {
        try { segmenter = new Intl.Segmenter(locale, { granularity: 'word' }); }
        catch (_) { segmenter = new Intl.Segmenter(undefined, { granularity: 'word' }); }
    }
    return cleaned.split(' ').filter(Boolean).flatMap(part => {
        if (!unspaced.test(part)) return [part];
        const pieces = segmenter ? Array.from(segmenter.segment(part), p => ({ text: p.segment, word: p.isWordLike })) : readerGraphemes(part).map(text => ({ text, word: /[\p{L}\p{N}]/u.test(text) }));
        const out = []; let prefix = '';
        pieces.forEach(piece => { if (piece.word) { out.push(prefix + piece.text); prefix = ''; } else if (out.length) out[out.length - 1] += piece.text; else prefix += piece.text; });
        if (prefix) out.push(prefix);
        return out;
    });
};

const isImeComposing = (e) => !!(e && (e.nativeEvent?.isComposing || e.isComposing || e.keyCode === 229 || e.nativeEvent?.keyCode === 229));

const _ensureImmersiveReaderA11yCss = () => {
    if (typeof document === 'undefined' || !document.head || typeof document.getElementById !== 'function' || typeof document.createElement !== 'function') return;
    if (document.getElementById('allo-immersive-reader-a11y-css')) return;
    const style = document.createElement('style');
    style.id = 'allo-immersive-reader-a11y-css';
    style.textContent =
        '[data-immersive-reader="true"] button,[data-immersive-reader="true"] a,[data-immersive-reader="true"] input,[data-immersive-reader="true"] select,[data-immersive-reader="true"] [role="button"]{touch-action:manipulation}' +
        '[data-immersive-reader="true"] :focus-visible{outline:2px solid #4f46e5;outline-offset:2px}' +
        '[data-immersive-reader="true"][data-immersive-theme-tone="dark"] :focus-visible,:is(.theme-contrast,[data-reading-theme="highContrast"]) [data-immersive-reader="true"] :focus-visible{outline:2px solid #facc15 !important;outline-offset:2px !important}' +
        '@media screen{' +
        '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) [data-immersive-reader="true"]:not([data-immersive-theme-tone="dark"]):not([data-immersive-theme-tone="high-contrast"]){background-color:var(--allo-rt-bg,#faf3e0)!important;color:var(--allo-rt-fg,#1f2937)!important}' +
        '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) [data-immersive-reader="true"]:not([data-immersive-theme-tone="dark"]):not([data-immersive-theme-tone="high-contrast"]) :where([class*="bg-white"],[class*="bg-slate-50"],[class*="bg-slate-100"],[class*="bg-indigo-50"],[class*="bg-amber-50"],[class*="bg-emerald-50"],[class*="bg-blue-50"],[data-immersive-menu]){background-color:var(--allo-rt-surface,#f4ead1)!important;background-image:none!important;color:var(--allo-rt-fg,#1f2937)!important;border-color:var(--allo-rt-border,#d6cbb3)!important}' +
        '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) [data-immersive-reader="true"]:not([data-immersive-theme-tone="dark"]):not([data-immersive-theme-tone="high-contrast"]) :where(h1,h2,h3,h4,p,span,label,li,div):not(.text-white):not([class*="bg-indigo-6"]):not([class*="bg-indigo-7"]):not([class*="bg-emerald-6"]):not([class*="bg-emerald-7"]):not([class*="bg-amber-6"]):not([class*="bg-red-6"]):not([data-focus-chunk-word] *){color:var(--allo-rt-fg,#1f2937)!important}' +
        '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) [data-immersive-reader="true"]:not([data-immersive-theme-tone="dark"]):not([data-immersive-theme-tone="high-contrast"]) :where(input:not([type="range"]):not([type="checkbox"]):not([type="radio"]),select,textarea){background-color:var(--allo-rt-surface,#faf3e0)!important;color:var(--allo-rt-fg,#1f2937)!important;border-color:var(--allo-rt-border,#94a3b8)!important}' +
        '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) [data-immersive-reader="true"]:not([data-immersive-theme-tone="dark"]):not([data-immersive-theme-tone="high-contrast"]) :where(button:not([class*="bg-indigo-6"]):not([class*="bg-indigo-7"]):not([class*="bg-emerald-6"]):not([class*="bg-emerald-7"]):not([class*="bg-red-6"]):not([class*="bg-red-7"])){color:var(--allo-rt-fg,#1f2937)!important;border-color:var(--allo-rt-border,#cbd5e1)!important}' +
        ':is(.theme-dark,html.dark,.dark,[data-reading-theme="dark"]) [data-immersive-reader="true"]:not([data-immersive-theme-tone="high-contrast"]){background-color:#0f172a!important;color:#f8fafc!important;color-scheme:dark}' +
        ':is(.theme-dark,html.dark,.dark,[data-reading-theme="dark"]) [data-immersive-reader="true"]:not([data-immersive-theme-tone="high-contrast"]) :where([class*="bg-white"],[class*="bg-slate-50"],[class*="bg-slate-100"],[class*="bg-indigo-50"],[class*="bg-amber-50"],[class*="bg-emerald-50"],[class*="bg-blue-50"],[data-immersive-menu]){background-color:#1e293b!important;background-image:none!important;color:#f8fafc!important;border-color:#334155!important}' +
        ':is(.theme-dark,html.dark,.dark,[data-reading-theme="dark"]) [data-immersive-reader="true"]:not([data-immersive-theme-tone="high-contrast"]) :where(h1,h2,h3,h4,p,span,label,li,div):not(.text-white):not([class*="bg-indigo-6"]):not([class*="bg-indigo-7"]):not([class*="bg-emerald-6"]):not([class*="bg-emerald-7"]):not([class*="bg-red-6"]):not([class*="bg-red-7"]){color:#f1f5f9!important}' +
        ':is(.theme-dark,html.dark,.dark,[data-reading-theme="dark"]) [data-immersive-reader="true"]:not([data-immersive-theme-tone="high-contrast"]) :where(input:not([type="range"]):not([type="checkbox"]):not([type="radio"]),select,textarea){background-color:#020617!important;color:#f8fafc!important;border-color:#475569!important}' +
        ':is(.theme-dark,html.dark,.dark,[data-reading-theme="dark"]) [data-immersive-reader="true"]:not([data-immersive-theme-tone="high-contrast"]) :where(button:not([class*="bg-indigo-6"]):not([class*="bg-indigo-7"]):not([class*="bg-emerald-6"]):not([class*="bg-emerald-7"]):not([class*="bg-red-6"]):not([class*="bg-red-7"])){color:#f8fafc!important;border-color:#475569!important}' +
        ':is(.theme-contrast,[data-reading-theme="highContrast"]) [data-immersive-reader="true"]{background-color:#000000!important;color:#ffffff!important;border:2px solid #ffff00!important;color-scheme:dark}' +
        ':is(.theme-contrast,[data-reading-theme="highContrast"]) [data-immersive-reader="true"] :where([class*="bg-"],[data-immersive-menu]){background-color:#000000!important;background-image:none!important;color:#ffffff!important;border-color:#ffff00!important}' +
        ':is(.theme-contrast,[data-reading-theme="highContrast"]) [data-immersive-reader="true"] :where(h1,h2,h3,h4,p,span,label,li,div){color:#ffffff!important}' +
        ':is(.theme-contrast,[data-reading-theme="highContrast"]) [data-immersive-reader="true"] :where(input:not([type="range"]):not([type="checkbox"]):not([type="radio"]),select,textarea){background-color:#000000!important;color:#ffffff!important;border:2px solid #ffff00!important}' +
        ':is(.theme-contrast,[data-reading-theme="highContrast"]) [data-immersive-reader="true"] :where(button){background-color:#000000!important;background-image:none!important;color:#ffff00!important;border:2px solid #ffff00!important}' +
        ':is(.theme-contrast,[data-reading-theme="highContrast"]) [data-immersive-reader="true"] :where(button) *{color:#ffff00!important}' +
        'html body :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-immersive-reader="true"] button:is([aria-pressed="true"],[class*="bg-indigo-6"],[class*="bg-indigo-7"],[class*="bg-emerald-6"],[class*="bg-emerald-7"]){background-color:#ffff00!important;color:#000000!important;border-color:#ffff00!important}' +
        'html body :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-immersive-reader="true"] button:is([aria-pressed="true"],[class*="bg-indigo-6"],[class*="bg-indigo-7"],[class*="bg-emerald-6"],[class*="bg-emerald-7"]) *{color:#000000!important}' +
        '}' +
        '@media (forced-colors: active){[data-immersive-reader="true"],[data-immersive-reader="true"] [data-immersive-menu]{background:Canvas !important;color:CanvasText !important;border:2px solid CanvasText !important}[data-immersive-reader="true"] :where(button,input,select,textarea){background:ButtonFace !important;color:ButtonText !important;border:2px solid ButtonText !important}[data-immersive-reader="true"] button[aria-pressed="true"]{forced-color-adjust:none;background:Highlight !important;color:HighlightText !important;border:2px solid Highlight !important}[data-immersive-reader="true"] :focus-visible{outline:3px solid Highlight !important;outline-offset:2px !important}}' +
        '@media (prefers-reduced-motion: reduce){[data-immersive-reader="true"],[data-immersive-reader="true"] *{animation-duration:0.001ms !important;animation-iteration-count:1 !important;transition-duration:0.001ms !important;scroll-behavior:auto !important}}' +
        '@media print{[data-immersive-reader="true"]{display:none !important}}';
    document.head.appendChild(style);
};
try { _ensureImmersiveReaderA11yCss(); } catch (_) {}

const isTopOverlayTrap = (dialogEl) => {
    if (typeof window === 'undefined' || !Array.isArray(window.__alloFocusTrapStack) || window.__alloFocusTrapStack.length === 0) return true;
    const top = window.__alloFocusTrapStack[window.__alloFocusTrapStack.length - 1];
    return !top || !top.root || top.root === dialogEl;
};

const useOverlayDialogFocus = (isOpen) => {
    const dialogRef = useRef(null);
    const restoreFocusRef = useRef(null);
    useEffect(() => {
        if (!isOpen) return;
        const dialog = dialogRef.current;
        if (!dialog) return;
        _ensureImmersiveReaderA11yCss();
        restoreFocusRef.current = document.activeElement;
        const backgroundState = [];
        const seenNodes = new Set();
        for (let branch = dialog; branch && branch !== document.body && branch.parentElement; branch = branch.parentElement) {
            Array.from(branch.parentElement.children).forEach((sibling) => {
                if (sibling === branch || seenNodes.has(sibling) || /^(?:SCRIPT|STYLE|LINK|TEMPLATE)$/i.test(sibling.tagName) || (typeof sibling.matches === 'function' && sibling.matches('[aria-live], [role="status"], [role="alert"], [data-toast-region]'))) return;
                seenNodes.add(sibling);
                backgroundState.push({
                    node: sibling,
                    hadInert: sibling.hasAttribute('inert'),
                    ariaHidden: sibling.getAttribute('aria-hidden'),
                });
                sibling.setAttribute('inert', '');
                sibling.setAttribute('aria-hidden', 'true');
            });
        }
        // Shared scroll-lock counter: only the last dialog to close unlocks the page.
        const alloScrollLock = window.__alloScrollLockState || (window.__alloScrollLockState = { count: 0, prev: '' });
        const alloScrollLocked = !!document.body;
        if (alloScrollLocked && ++alloScrollLock.count === 1) { alloScrollLock.prev = document.body.style.overflow; document.body.style.overflow = 'hidden'; }
        const trap = { root: dialog };
        const trapStack = typeof window !== 'undefined'
            ? (Array.isArray(window.__alloFocusTrapStack) ? window.__alloFocusTrapStack : (window.__alloFocusTrapStack = []))
            : null;
        if (trapStack) trapStack.push(trap);
        const getFocusable = () => Array.from(dialog.querySelectorAll('button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])')).filter(el => {
            if (el.tabIndex < 0 || el.disabled || el.hidden || el.getAttribute('aria-hidden') === 'true' || el.closest('[hidden], [inert], [aria-hidden="true"]')) return false;
            const closedDetails = el.closest('details:not([open])');
            if (closedDetails && !(el.tagName === 'SUMMARY' && el.parentElement === closedDetails)) return false;
            return getComputedStyle(el).display !== 'none' && getComputedStyle(el).visibility !== 'hidden';
        });
        const focusTimer = setTimeout(() => {
            const focusable = getFocusable();
            (focusable[0] || dialog).focus();
        }, 0);
        const containFocus = (e) => {
            if (!dialog.isConnected || e.key !== 'Tab' || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || isImeComposing(e)) return;
            if (trapStack && trapStack.length > 0 && trapStack[trapStack.length - 1] !== trap) return;
            const nearest = e.target?.closest?.('[role=dialog]');
            if (nearest && nearest !== dialog && dialog.contains(nearest)) return;
            const focusable = getFocusable();
            if (focusable.length === 0) {
                e.preventDefault();
                dialog.focus();
                return;
            }
            const first = focusable[0];
            const last = focusable[focusable.length - 1];
            if (e.shiftKey && (document.activeElement === first || document.activeElement === dialog || !dialog.contains(document.activeElement))) {
                e.preventDefault();
                last.focus();
            } else if (!e.shiftKey && (document.activeElement === last || document.activeElement === dialog || !dialog.contains(document.activeElement))) {
                e.preventDefault();
                first.focus();
            }
        };
        document.addEventListener('keydown', containFocus, true);
        return () => {
            clearTimeout(focusTimer);
            document.removeEventListener('keydown', containFocus, true);
            if (alloScrollLocked) { alloScrollLock.count = Math.max(0, alloScrollLock.count - 1); if (alloScrollLock.count === 0 && document.body) document.body.style.overflow = alloScrollLock.prev; }
            backgroundState.forEach(({ node, hadInert, ariaHidden }) => {
                if (!node || !node.isConnected) return;
                if (!hadInert) node.removeAttribute('inert');
                if (ariaHidden == null) node.removeAttribute('aria-hidden');
                else if (ariaHidden !== 'true') node.setAttribute('aria-hidden', ariaHidden);
            });
            let wasTop = true;
            if (trapStack) {
                const idx = trapStack.lastIndexOf(trap);
                wasTop = idx === trapStack.length - 1;
                if (idx !== -1) trapStack.splice(idx, 1);
            }
            const previous = restoreFocusRef.current;
            if (wasTop && previous && typeof previous.focus === 'function' && document.contains(previous)) previous.focus();
        };
    }, [isOpen]);
    return dialogRef;
};
var _lazyIcon = function(name) { return function(props) { var I = window.AlloIcons && window.AlloIcons[name]; return I ? React.createElement(I, props) : null; }; };
var ArrowLeft = _lazyIcon('ArrowLeft');
var ArrowRight = _lazyIcon('ArrowRight');
var ArrowUp = _lazyIcon('ArrowUp');
var BookOpen = _lazyIcon('BookOpen');
var ChevronDown = _lazyIcon('ChevronDown');
var ChevronLeft = _lazyIcon('ChevronLeft');
var ChevronRight = _lazyIcon('ChevronRight');
var ChevronUp = _lazyIcon('ChevronUp');
var Ear = _lazyIcon('Ear');
var List = _lazyIcon('List');
var Loader2 = _lazyIcon('Loader2');
var Pause = _lazyIcon('Pause');
var Play = _lazyIcon('Play');
var Settings2 = _lazyIcon('Settings2');
var Volume2 = _lazyIcon('Volume2');
var X = _lazyIcon('X');
var Zap = _lazyIcon('Zap');

// ============================================================================
// FocusReaderOverlay — unified RSVP + chunked bionic reader.
// chunkSize === 1 → single-word RSVP with crosshair and focus color.
// chunkSize >= 2 → multi-word chunks with bionic bold-assist on each word.
// Pace is expressed in words-per-minute for intuitiveness; chunk delay is
// derived as (60000 / wpm) * chunkSize so throughput stays constant when the
// user widens the window.
// ============================================================================
const FocusReaderOverlay = React.memo(({ text, language, fontFamily, wideText, readingTheme, onClose, isOpen }) => {
    const { t } = useContext(LanguageContext);
    const focusSingleKeys = useReaderSingleKeys(isOpen);
    const dialogRef = useOverlayDialogFocus(isOpen);
    const isRtlPassage = useMemo(() => _isRtlText(text, language), [text, language]);
    const [words, setWords] = useState([]);
    const [chunkIdx, setChunkIdx] = useState(0);
    const [chunkSize, setChunkSizeState] = useState(() => {
        try { const v = parseInt(localStorage.getItem('allo_focus_chunk_size'), 10); return (v >= 1 && v <= 6) ? v : 1; } catch { return 1; }
    });
    const setChunkSize = useCallback((nextOrUpdater) => {
        setChunkSizeState(prev => {
            const raw = typeof nextOrUpdater === 'function' ? nextOrUpdater(prev) : nextOrUpdater;
            const clamped = Math.max(1, Math.min(6, Math.round(Number(raw) || 1)));
            try { localStorage.setItem('allo_focus_chunk_size', String(clamped)); } catch (_) {}
            return clamped;
        });
    }, []);
    const [isPlaying, setIsPlaying] = useState(false);
    const [wpm, setWpmState] = useState(() => {
        try { const v = parseInt(localStorage.getItem('allo_focus_wpm'), 10); return (v >= 100 && v <= 900) ? v : 300; } catch { return 300; }
    });
    const setWpm = useCallback((nextOrUpdater) => {
        setWpmState(prev => {
            const raw = typeof nextOrUpdater === 'function' ? nextOrUpdater(prev) : nextOrUpdater;
            const clamped = Math.max(100, Math.min(900, Math.round(Number(raw) || 300)));
            try { localStorage.setItem('allo_focus_wpm', String(clamped)); } catch (_) {}
            return clamped;
        });
    }, []);
    const [focusSize, setFocusSize] = useState(() => {
        try { const v = parseInt(localStorage.getItem('allo_focus_size'), 10); return (v >= 80 && v <= 180) ? v : 100; } catch { return 100; }
    });
    const updateFocusSize = useCallback((nextOrUpdater) => {
        setFocusSize(prev => {
            const raw = typeof nextOrUpdater === 'function' ? nextOrUpdater(prev) : nextOrUpdater;
            const clamped = Math.max(80, Math.min(180, Math.round(Number(raw) || 100)));
            try { localStorage.setItem('allo_focus_size', String(clamped)); } catch (_) {}
            return clamped;
        });
    }, []);
    const [theme, setThemeState] = useState(() => {
        try { const v = localStorage.getItem('allo_focus_theme'); return ['warm', 'dark', 'sepia', 'highContrast'].includes(v) ? v : _defaultOverlayTheme(readingTheme); } catch { return _defaultOverlayTheme(readingTheme); }
    });
    const setTheme = useCallback((next) => {
        const val = ['warm', 'dark', 'sepia', 'highContrast'].includes(next) ? next : 'warm';
        setThemeState(val);
        try { localStorage.setItem('allo_focus_theme', val); } catch (_) {}
    }, []);
    useEffect(() => {
        try { if (localStorage.getItem('allo_focus_theme')) return; } catch (_) {}
        setThemeState(_defaultOverlayTheme(readingTheme));
    }, [readingTheme, isOpen]);
    const [focusColor, setFocusColorState] = useState(() => {
        try { const v = localStorage.getItem('allo_focus_color'); return /^#[0-9a-f]{6}$/i.test(v || '') ? v : '#dc2626'; } catch { return '#dc2626'; }
    });
    const setFocusColor = useCallback((next) => {
        const val = /^#[0-9a-f]{6}$/i.test(next || '') ? next : '#dc2626';
        setFocusColorState(val);
        try { localStorage.setItem('allo_focus_color', val); } catch (_) {}
    }, []);
    const [punctPauses, setPunctPausesState] = useState(() => {
        try { const v = localStorage.getItem('allo_focus_punct'); return v === '0' ? false : true; } catch { return true; }
    });
    const setPunctPauses = useCallback((nextOrUpdater) => {
        setPunctPausesState(prev => {
            const next = typeof nextOrUpdater === 'function' ? !!nextOrUpdater(prev) : !!nextOrUpdater;
            try { localStorage.setItem('allo_focus_punct', next ? '1' : '0'); } catch (_) {}
            return next;
        });
    }, []);
    const [countdown, setCountdown] = useState(0); // 0 = inactive; 3/2/1 = showing that number
    const [readerAnnouncement, setReaderAnnouncement] = useState('');
    const announceTimerRef = useRef(null);
    const announceReaderChange = useCallback((msg) => {
        setReaderAnnouncement(msg);
        if (announceTimerRef.current) clearTimeout(announceTimerRef.current);
        announceTimerRef.current = setTimeout(() => setReaderAnnouncement(''), 2000);
    }, []);
    useEffect(() => () => { if (announceTimerRef.current) clearTimeout(announceTimerRef.current); }, []);
    const themes = {
        warm: { bg: '#fdfbf7', strong: '#111827', light: '#6b7280', accent: '#4f46e5', accentText: '#ffffff', panel: 'rgba(255,255,255,0.85)' },
        dark: { bg: '#0f172a', strong: '#f1f5f9', light: '#94a3b8', accent: '#818cf8', accentText: '#0f172a', panel: 'rgba(15,23,42,0.85)' },
        sepia: { bg: '#f4ecd8', strong: '#3b2a1a', light: '#6b5335', accent: '#b45309', accentText: '#ffffff', panel: 'rgba(244,236,216,0.85)' },
        highContrast: { bg: '#000000', strong: '#ffff00', light: '#fef08a', accent: '#facc15', accentText: '#000000', panel: '#000000' }
    };
    const c = themes[theme] || themes.warm;
    const colorOptions = [
        { name: safeT(t, 'immersive.anchor_red', "Red"), value: '#dc2626' },
        { name: safeT(t, 'immersive.anchor_blue', "Blue"), value: '#2563eb' },
        { name: safeT(t, 'immersive.anchor_green', "Green"), value: '#16a34a' },
        { name: safeT(t, 'immersive.anchor_purple', "Purple"), value: '#9333ea' },
        { name: safeT(t, 'immersive.anchor_orange', "Orange"), value: '#ea580c' },
        { name: safeT(t, 'immersive.anchor_pink', "Pink"), value: '#db2777' },
        { name: safeT(t, 'immersive.anchor_teal', "Teal"), value: '#0d9488' },
    ];

    useEffect(() => {
        setWords(segmentFocusWords(text, language));
        setChunkIdx(0); setIsPlaying(false); setCountdown(0);
    }, [text, language]);

    useEffect(() => { if (!isOpen) { setIsPlaying(false); setCountdown(0); } }, [isOpen]);

    const chunks = useMemo(() => {
        const out = [];
        const size = Math.max(1, chunkSize);
        for (let i = 0; i < words.length; i += size) out.push(words.slice(i, i + size));
        return out;
    }, [words, chunkSize]);

    // When chunkSize changes mid-read, remap the current position so the user
    // doesn't lose their place (word index ~= chunkIdx * prevChunkSize).
    const prevChunkSizeRef = useRef(chunkSize);
    useEffect(() => {
        const prev = prevChunkSizeRef.current;
        if (prev !== chunkSize && words.length > 0) {
            const wordCursor = chunkIdx * prev;
            setChunkIdx(Math.min(Math.floor(wordCursor / chunkSize), Math.max(0, Math.ceil(words.length / chunkSize) - 1)));
        }
        prevChunkSizeRef.current = chunkSize;
    }, [chunkSize, words.length]); // eslint-disable-line react-hooks/exhaustive-deps

    // Computes a per-chunk delay. Base = wpm-normalized time for `chunkSize`
    // words. When punctPauses is on, multiply by a factor based on the trailing
    // character of the last word in the chunk — commas get a light pause,
    // sentence-ending punctuation gets a stronger one. Research on RSVP
    // comprehension (Juola, 1991; Benedetto et al., 2015) shows that honoring
    // natural prosody at punctuation substantially helps recall vs. fixed pacing.
    const chunkDelayFor = useCallback((idx) => {
        const base = (60000 / Math.max(50, wpm)) * Math.max(1, (chunks[idx] || []).length);
        if (!punctPauses) return Math.max(60, base);
        const chunk = chunks[idx] || [];
        const last = chunk[chunk.length - 1] || '';
        const trailing = last.replace(/["'\u201D\u2019\)\]]*$/, '');
        const tail = trailing.slice(-1);
        let mult = 1;
        if (/[.!?。！？]/.test(tail)) mult = 2.0;
        else if (/[,;:，、；：]/.test(tail)) mult = 1.4;
        else if (/[—–]/.test(tail)) mult = 1.3;
        return Math.max(60, base * mult);
    }, [wpm, chunkSize, punctPauses, chunks]);

    // One cancellable timer per visible chunk; state updaters stay pure.
    useEffect(() => {
        if (!isOpen || !isPlaying || countdown > 0 || !chunks.length) return;
        const timer = setTimeout(() => {
            if (chunkIdx >= chunks.length - 1) setIsPlaying(false);
            else setChunkIdx(chunkIdx + 1);
        }, chunkDelayFor(chunkIdx));
        return () => clearTimeout(timer);
    }, [isOpen, isPlaying, countdown, chunkIdx, chunks.length, chunkDelayFor]);

    // 3-2-1 countdown at the start. Fires when Play is pressed from the first
    // chunk, which is almost always "I just opened this." Skipped on mid-document
    // resumes so the reader isn't forced to wait again after a pause.
    useEffect(() => {
        if (!isOpen || !isPlaying || countdown === 0) return;
        if (countdown === 1) {
            const t2 = setTimeout(() => setCountdown(0), 650);
            return () => clearTimeout(t2);
        }
        const t1 = setTimeout(() => setCountdown(n => n - 1), 650);
        return () => clearTimeout(t1);
    }, [countdown, isPlaying, isOpen]);

    const handlePlayToggle = useCallback(() => {
        if (!isOpen || !chunks.length) return;
        if (isPlaying) { setIsPlaying(false); setCountdown(0); return; }
        const restart = chunkIdx >= chunks.length - 1;
        if (restart) setChunkIdx(0);
        const prefersReduced = !!(typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
        if ((restart || chunkIdx === 0) && !prefersReduced) setCountdown(3);
        setIsPlaying(true);
    }, [isOpen, isPlaying, chunks.length, chunkIdx]);

    const moveChunk = useCallback((direction) => {
        if (!isOpen || !chunks.length) return;
        // Manual rereading stays paused; an old countdown/timer must not move
        // the reader again immediately after they chose a word or chunk.
        setIsPlaying(false);
        setCountdown(0);
        setChunkIdx(index => Math.max(0, Math.min(chunks.length - 1, index + direction)));
    }, [isOpen, chunks.length]);

    const jumpToChunk = useCallback((targetIdx, announcement) => {
        if (!isOpen || !chunks.length) return;
        setIsPlaying(false);
        setCountdown(0);
        setChunkIdx(Math.max(0, Math.min(chunks.length - 1, targetIdx)));
        if (announcement) announceReaderChange(announcement);
    }, [isOpen, chunks.length, announceReaderChange]);

    const seekFocusProgress = useCallback((e) => {
        if (!isOpen || !chunks.length || !e || !e.currentTarget) return;
        const rect = e.currentTarget.getBoundingClientRect();
        if (!rect || rect.width <= 0) return;
        const rawRatio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
        const isRtl = typeof window !== 'undefined' && window.getComputedStyle && window.getComputedStyle(e.currentTarget).direction === 'rtl';
        const ratio = isRtl ? (1 - rawRatio) : rawRatio;
        const target = Math.min(chunks.length - 1, Math.floor(ratio * chunks.length));
        jumpToChunk(target, readerCue('immersive.chunk_position', "Chunk {position} of {total}", { position: target + 1, total: chunks.length }));
    }, [isOpen, chunks.length, jumpToChunk]);

    const handleFocusProgressKeyDown = useCallback((e) => {
        if (!isOpen || !chunks.length) return;
        const isRtl = isRtlPassage || (typeof window !== 'undefined' && window.getComputedStyle && e.currentTarget && window.getComputedStyle(e.currentTarget).direction === 'rtl');
        const fwd = isRtl ? 'ArrowLeft' : 'ArrowRight';
        const back = isRtl ? 'ArrowRight' : 'ArrowLeft';
        let next = null;
        if (e.key === fwd || e.key === 'ArrowDown') next = Math.min(chunks.length - 1, chunkIdx + 1);
        else if (e.key === back || e.key === 'ArrowUp') next = Math.max(0, chunkIdx - 1);
        else if (e.key === 'PageDown') next = Math.min(chunks.length - 1, chunkIdx + 5);
        else if (e.key === 'PageUp') next = Math.max(0, chunkIdx - 5);
        else if (e.key === 'Home') next = 0;
        else if (e.key === 'End') next = chunks.length - 1;
        if (next === null) return;
        e.preventDefault();
        e.stopPropagation();
        if (e.nativeEvent && typeof e.nativeEvent.stopPropagation === 'function') e.nativeEvent.stopPropagation();
        jumpToChunk(next, readerCue('immersive.chunk_position', "Chunk {position} of {total}", { position: next + 1, total: chunks.length }));
    }, [isOpen, chunks.length, chunkIdx, jumpToChunk, isRtlPassage]);

    useEffect(() => {
        const handler = (e) => {
            if (!isOpen || !isTopOverlayTrap(dialogRef.current)) return;
            if (e.target?.closest?.('[data-allo-reading-settings]')) return;
            if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || isImeComposing(e)) return;
            if (e.key !== 'Escape' && isInteractiveShortcutTarget(e.target)) return;
            if (e.code === 'Space') { e.preventDefault(); handlePlayToggle(); }
            else if (e.code === 'ArrowLeft') { e.preventDefault(); moveChunk(isRtlPassage ? 1 : -1); }
            else if (e.code === 'ArrowRight') { e.preventDefault(); moveChunk(isRtlPassage ? -1 : 1); }
            else if (e.code === 'PageDown') { e.preventDefault(); moveChunk(5); }
            else if (e.code === 'PageUp') { e.preventDefault(); moveChunk(-5); }
            else if (e.code === 'Home') { e.preventDefault(); jumpToChunk(0, readerCue('immersive.returned_start', "Returned to start")); }
            else if (e.code === 'End') { e.preventDefault(); jumpToChunk(chunks.length - 1, readerCue('immersive.jumped_end', "Jumped to end")); }
            else if (e.key === 'Escape') {
                try { if (e.target?.matches?.('select:open')) return; } catch (_) {}
                const openDetails = e.target?.closest?.('details[open]');
                if (openDetails && dialogRef.current?.contains(openDetails)) {
                    e.preventDefault(); e.stopPropagation();
                    openDetails.open = false;
                    openDetails.querySelector(':scope > summary')?.focus({ preventScroll: true });
                    return;
                }
                e.preventDefault(); e.stopPropagation(); onClose();
            }
            else {
                if (!focusSingleKeys) return;
                // +/- tweak WPM in 25-wpm steps (matching the slider step).
                if (e.key === '+' || e.key === '=') { setWpm(w => { const next = Math.min(900, w + 25); announceReaderChange(readerCue('immersive_reader.ui.words_per_minute', "{v1} words per minute", { v1: next })); return next; }); }
                else if (e.key === '-' || e.key === '_') { setWpm(w => { const next = Math.max(100, w - 25); announceReaderChange(readerCue('immersive_reader.ui.words_per_minute', "{v1} words per minute", { v1: next })); return next; }); }
                else if (e.key === '0') { updateFocusSize(100); announceReaderChange(readerCue('immersive.text_percent', "Text size {percent}%", { percent: 100 })); }
                // [ / ] tweak chunk size so fluent readers can widen on the fly.
                else if (e.key === '[') { setChunkSize(s => { const next = Math.max(1, s - 1); announceReaderChange(next === 1 ? readerCue('immersive_reader.ui.1_word_rsvp', "1 word (RSVP)") : readerCue('immersive_reader.ui.words_per_chunk', "{v1} words per chunk", { v1: next })); return next; }); }
                else if (e.key === ']') { setChunkSize(s => { const next = Math.min(6, s + 1); announceReaderChange(next === 1 ? readerCue('immersive_reader.ui.1_word_rsvp', "1 word (RSVP)") : readerCue('immersive_reader.ui.words_per_chunk', "{v1} words per chunk", { v1: next })); return next; }); }
                // R restarts from the first chunk.
                else if (e.key === 'r' || e.key === 'R') { e.preventDefault(); jumpToChunk(0, readerCue('immersive.returned_start', "Returned to start")); }
                // P toggles punctuation pauses.
                else if (e.key === 'p' || e.key === 'P') { setPunctPauses(v => { const next = !v; announceReaderChange(next ? readerCue('immersive.punctuation_on', "Punctuation pauses on") : readerCue('immersive.punctuation_off', "Punctuation pauses off")); return next; }); }
            }
        };
        window.addEventListener('keydown', handler);
        return () => window.removeEventListener('keydown', handler);
    }, [isOpen, onClose, chunks.length, handlePlayToggle, moveChunk, jumpToChunk, updateFocusSize, announceReaderChange, isRtlPassage, focusSingleKeys]);

    const touchSwipeRef = useRef(null);
    const suppressStageClickRef = useRef(false);

    if (!isOpen) return null;

    const customFocusFont = (typeof fontFamily === 'string' && fontFamily.trim()) ? fontFamily.trim() : _readSavedReaderFont();
    const activeFocusChunkFont = customFocusFont || _DEFAULT_READER_FONT;
    const activeWideText = typeof wideText === 'boolean' ? wideText : _readSavedWideText();

    const currentChunk = chunks[chunkIdx] || [];
    const progressPct = chunks.length > 0 ? ((chunkIdx + 1) / chunks.length) * 100 : 0;
    const remainingWords = words.length > 0 ? Math.max(0, words.length - (chunkIdx * Math.max(1, chunkSize))) : 0;
    const timeLeftLabel = _formatRemainingTime(remainingWords, wpm, t);
    const rsvp = chunkSize === 1;
    const rsvpWord = rsvp ? (currentChunk[0] || '') : '';
    const rsvpLetters = readerGraphemes(rsvpWord);
    const centerIdx = Math.floor(rsvpLetters.length / 2);

    const renderBionicWord = (w, i) => {
        const letters = readerGraphemes(w);
        const boldLen = Math.max(1, Math.ceil(letters.length * 0.4));
        return (
            <React.Fragment key={i}>
                <span data-focus-chunk-word="">
                    <span style={{ fontWeight: 900, color: c.strong }}>{letters.slice(0, boldLen).join('')}</span>
                    <span style={{ fontWeight: 400, color: c.light }}>{letters.slice(boldLen).join('')}</span>
                </span>
                {i < currentChunk.length - 1 ? ' ' : ''}
            </React.Fragment>
        );
    };

    return (
        <div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="focus-reader-dialog-title" tabIndex={-1} data-immersive-reader="true" data-immersive-theme-tone={theme === 'highContrast' ? 'high-contrast' : theme === 'dark' ? 'dark' : 'light'} className="fixed inset-0 z-[300] overflow-y-auto flex flex-col animate-in fade-in duration-200 motion-reduce:animate-none" style={{ backgroundColor: c.bg }}>
            <a href="#focus-reader-stage" onClick={(e) => { e.preventDefault(); const el = document.getElementById('focus-reader-stage'); if (el) el.focus(); }} className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-1/2 focus:-translate-x-1/2 focus:z-[350] focus:px-3 focus:py-2 focus:rounded-lg focus:bg-indigo-700 focus:text-white focus:font-bold focus:text-xs">{safeT(t, 'immersive.skip_to_reading', 'Skip to reading')}</a>
            <div className="p-4 flex justify-between items-center gap-3 flex-wrap">
                <div className="flex items-center gap-3">
                    <button type="button" onClick={onClose} aria-label={safeT(t, 'common.back', 'Back')} className="min-h-11 min-w-11 inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-full hover:bg-black/5 transition-colors motion-reduce:transition-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2" style={{ color: c.strong }}>
                        <ArrowLeft size={20} aria-hidden="true" />
                        <span className="hidden sm:inline text-xs font-bold">{safeT(t, 'common.back', 'Back')}</span>
                    </button>
                    <div className="flex flex-col">
                        <h2 id="focus-reader-dialog-title" className="font-bold text-base" style={{ color: c.strong }}>{safeT(t, 'immersive.word_pacer', 'Word Pacer')}</h2>
                        <span className="text-xs" style={{ color: c.light }}>
                            {chunks.length ? chunkIdx + 1 : 0} / {chunks.length} · {rsvp ? safeT(t, 'immersive.single_word_pace', '1 word at a time') : safeT(t, 'immersive.multi_word_pace', '{count} words at a time · bold start', { count: chunkSize })}{timeLeftLabel ? <> · <span data-focus-time-left="">{timeLeftLabel}</span></> : null}
                        </span>
                    </div>
                </div>
                <div className="flex items-center gap-4 flex-wrap text-xs font-bold" style={{ color: c.strong }}>
                    <label className="flex items-center gap-2">
                        <span style={{ color: c.light }}>{safeT(t, 'immersive.words_label', 'Words')}</span>
                        <input aria-label={safeT(t, 'immersive.words_per_chunk_aria', 'Words per chunk')} aria-valuetext={chunkSize === 1 ? safeT(t, "immersive_reader.ui.1_word_rsvp", "1 word (RSVP)") : safeT(t, "immersive_reader.ui.words_per_chunk", "{v1} words per chunk", { v1: chunkSize })} type="range" min="1" max="6" value={chunkSize} onChange={e => setChunkSize(parseInt(e.target.value))} className="w-16 accent-indigo-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2" />
                        <span className="font-mono w-4 text-end">{chunkSize}</span>
                    </label>
                    <label className="flex items-center gap-2">
                        <span style={{ color: c.light }}>{safeT(t, 'common.speed', 'Speed')}</span>
                        <input aria-label={safeT(t, 'common.speed', 'Words per minute')} aria-valuetext={safeT(t, "immersive_reader.ui.words_per_minute", "{v1} words per minute", { v1: wpm })} type="range" min="100" max="900" step="25" value={wpm} onChange={e => setWpm(parseInt(e.target.value))} className="w-28 accent-indigo-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2" />
                        <span className="font-mono w-16 text-end" title={safeT(t, "immersive_reader.ui.presentation_pace_not_a_fluency_score", "Presentation pace, not a fluency score. Word boundaries vary by language.")}>{wpm} {safeT(t, "immersive_reader.ui.wpm", "wpm")}</span>
                    </label>
                    <label className="flex items-center gap-2">
                        <span style={{ color: c.light }}>{safeT(t, 'settings.text.size', 'Size')}</span>
                        <input data-focus-size-control="" aria-label={safeT(t, 'immersive.text_size', 'Text size')} aria-valuetext={`${focusSize}%`} type="range" min="80" max="180" step="10" value={focusSize} onChange={e => updateFocusSize(parseInt(e.target.value, 10))} className="w-20 accent-indigo-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2" />
                        <span className="font-mono w-11 text-end" data-focus-size-out="">{focusSize}%</span>
                    </label>
                    <label className="flex items-center gap-2">
                        <span style={{ color: c.light }}>{safeT(t, "immersive_reader.ui.theme", "Theme")}</span>
                        <select aria-label={safeT(t, "immersive_reader.ui.theme", "Theme")} value={theme} onChange={e => setTheme(e.target.value)} className="min-h-11 text-xs rounded px-2 py-1 border focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2" style={{ borderColor: c.light, background: c.bg, color: c.strong }}>
                            <option value="warm">{safeT(t, "immersive_reader.ui.warm", "☀ Warm")}</option>
                            <option value="dark">{safeT(t, "immersive_reader.ui.dark", "🌙 Dark")}</option>
                            <option value="sepia">{safeT(t, "immersive_reader.ui.sepia", "📜 Sepia")}</option>
                            <option value="highContrast">{safeT(t, 'immersive.theme_contrast', '◐ Contrast')}</option>
                        </select>
                    </label>
                    <button type="button"
                        onClick={() => setPunctPauses(v => { const next = !v; announceReaderChange(next ? readerCue('immersive.punctuation_on', "Punctuation pauses on") : readerCue('immersive.punctuation_off', "Punctuation pauses off")); return next; })}
                        aria-pressed={punctPauses}
                        title={!focusSingleKeys ? (punctPauses ? safeT(t, 'immersive.punctuation_hint_on', "Pauses at punctuation are on. Commas slow the pace slightly. Sentences end with a longer pause.") : safeT(t, 'immersive.punctuation_hint_off', "Pauses at punctuation are off. Words appear at a steady pace."))
                        : punctPauses ? safeT(t, "immersive_reader.ui.punctuation_aware_pauses_on_p_to", "Punctuation-aware pauses on (P to toggle) — commas slow slightly, sentence ends longer") : safeT(t, "immersive_reader.ui.punctuation_pauses_off_constant_cadence_p", "Punctuation pauses off — constant cadence (P to toggle)")}
                        className="min-h-11 px-3 py-1 rounded-full text-xs transition-all motion-reduce:transition-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                        style={{ background: punctPauses ? c.accent + '22' : 'transparent', border: `1px solid ${c.light}55`, color: c.strong, opacity: punctPauses ? 1 : 0.78 }}
                    >
                        <span aria-hidden="true">‥ </span>{safeT(t, 'immersive.pause_at_punctuation', 'Pause at punctuation')}: <span data-focus-punct-state={punctPauses ? 'on' : 'off'}>{punctPauses ? safeT(t, 'common.on', 'On') : safeT(t, 'common.off', 'Off')}</span>
                    </button>
                    {rsvp && (
                        <div className="flex items-center gap-2">
                            <span style={{ color: c.light }}>{safeT(t, 'immersive.anchor_color', 'Anchor color')}</span>
                            <div className="flex gap-1" role="group" aria-label={safeT(t, 'immersive.focus_color_group', 'Anchor letter color')}>
                                {colorOptions.map(opt => (
                                    <button type="button"
                                        key={opt.value}
                                        onClick={() => setFocusColor(opt.value)}
                                        aria-pressed={focusColor === opt.value}
                                        aria-label={safeT(t, "immersive_reader.ui.focus_color", "Anchor color {v1}", { v1: opt.name })}
                                        className={`w-6 h-6 rounded-full border-2 transition-transform hover:scale-110 motion-reduce:transition-none motion-reduce:transform-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 ${focusColor === opt.value ? 'scale-110' : 'border-transparent'}`}
                                        style={{ backgroundColor: opt.value, borderColor: focusColor === opt.value ? c.strong : 'transparent' }}
                                        title={opt.name}
                                    />
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
            <div data-focus-reader-status role="status" aria-live="polite" aria-atomic="true" className="sr-only">{readerCueText(t, readerAnnouncement)}</div>
            <div id="focus-reader-stage" dir={isRtlPassage ? 'rtl' : 'auto'} className="flex-1 min-h-64 flex flex-col items-center justify-center cursor-pointer select-none px-4 md:px-8 relative overflow-hidden" onClick={() => { if (suppressStageClickRef.current) { suppressStageClickRef.current = false; return; } handlePlayToggle(); }} onTouchStart={(e) => { const pt = e.touches && e.touches[0]; if (pt) touchSwipeRef.current = { x: pt.clientX, y: pt.clientY }; }} onTouchEnd={(e) => { const start = touchSwipeRef.current; touchSwipeRef.current = null; const pt = e.changedTouches && e.changedTouches[0]; if (!start || !pt) return; const dx = pt.clientX - start.x, dy = pt.clientY - start.y; if (Math.abs(dx) >= 44 && Math.abs(dx) > Math.abs(dy) * 1.3) { suppressStageClickRef.current = true; setTimeout(() => { suppressStageClickRef.current = false; }, 350); moveChunk((dx < 0 ? 1 : -1) * (isRtlPassage ? -1 : 1)); } }} role="button" aria-pressed={isPlaying} aria-disabled={!chunks.length} tabIndex={0} onKeyDown={(e) => { if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || isImeComposing(e)) return; if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); handlePlayToggle(); } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); moveChunk((e.key === 'ArrowLeft' ? -1 : 1) * (isRtlPassage ? -1 : 1)); } }} aria-label={safeT(t, 'immersive.toggle_play_aria', 'Play or pause reading')}>
                {/* 3-2-1 countdown. Only fires at the very start of a fresh read
                    so mid-document pauses/resumes aren't penalized. */}
                {countdown > 0 && (
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none" aria-live="polite" aria-atomic="true">
                        <div
                            key={countdown}
                            className="animate-in fade-in zoom-in duration-300 motion-reduce:animate-none"
                            style={{ fontSize: 'clamp(8rem, 20vw, 16rem)', fontWeight: 900, color: c.accent, textShadow: `0 0 40px ${c.accent}44`, fontFamily: 'Georgia, "Iowan Old Style", serif' }}
                        >
                            {countdown}
                        </div>
                    </div>
                )}
                {!chunks.length ? <p role="status" style={{ color: c.strong }}>{safeT(t, 'immersive.no_text', 'No text to read. Close the reader and choose a passage.')}</p> : rsvp ? (
                    <div className="relative max-w-full font-mono font-bold" style={{ color: c.strong, fontFamily: customFocusFont || undefined, '--allo-focus-scale': String(focusSize / 100), fontSize: `clamp(${(1 * focusSize / 100).toFixed(2)}rem, ${(Math.min(12, 130 / Math.max(1, rsvpLetters.length)) * focusSize / 100).toFixed(2)}vw, ${(8 * focusSize / 100).toFixed(2)}rem)` }}>
                        <div data-focus-word className={rsvpLetters.length > 28 ? "break-all text-center" : "flex items-baseline"}>
                            <span style={{ whiteSpace: 'pre' }}>{rsvpLetters.slice(0, centerIdx).join('')}</span>
                            <span style={{ color: focusColor, whiteSpace: 'pre' }}>{rsvpLetters[centerIdx]}</span>
                            <span style={{ whiteSpace: 'pre' }}>{rsvpLetters.slice(centerIdx + 1).join('')}</span>
                        </div>
                        <div className="absolute top-0 bottom-0 left-1/2 w-0.5 -translate-x-1/2 -z-10 h-full" style={{ backgroundColor: c.light + '33' }}></div>
                        <div className="absolute left-0 right-0 top-1/2 h-0.5 -translate-y-1/2 -z-10 w-full" style={{ backgroundColor: c.light + '33' }}></div>
                    </div>
                ) : (
                    <div data-focus-chunk="" data-wide-text={activeWideText ? '1' : '0'} className="max-w-full text-center break-words" style={{ '--allo-focus-scale': String(focusSize / 100), fontSize: `clamp(${(2.5 * focusSize / 100).toFixed(2)}rem, ${(8 * focusSize / 100).toFixed(2)}vw, ${(6 * focusSize / 100).toFixed(2)}rem)`, lineHeight: activeWideText ? 1.5 : 1.25, letterSpacing: activeWideText ? '0.08em' : undefined, wordSpacing: activeWideText ? '0.28em' : '0.16em', fontFamily: activeFocusChunkFont }}>
                        {currentChunk.map((w, i) => renderBionicWord(w, i))}
                    </div>
                )}
                <div className="mt-10 text-sm flex items-center gap-2 flex-wrap justify-center max-w-3xl" style={{ color: c.light }}>
                    {!focusSingleKeys ? safeT(t, 'immersive.focus_keys_basic', "Tap or press Space to play or pause · ← → navigate · Esc closes") : isPlaying
                        ? <><Pause size={16} aria-hidden="true" /> {safeT(t, 'immersive.focus_reader_hint_playing', 'Tap to pause · ← → navigate · +/− speed · [ ] chunk size · P pause-style')}</>
                        : <><Play size={16} aria-hidden="true" /> {safeT(t, 'immersive.focus_reader_hint_paused', 'Tap or Space to play · ← → navigate · +/− speed · [ ] chunk size · P pause-style · Esc closes')}</>}
                </div>
            </div>
            <div className="flex shrink-0 flex-wrap items-center justify-center gap-3 px-4 py-3">
                <button type="button" onClick={() => moveChunk(-1)} disabled={!chunks.length || chunkIdx <= 0}
                    className="min-h-11 min-w-11 inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-2 text-sm font-bold disabled:opacity-40 disabled:cursor-not-allowed transition-colors motion-reduce:transition-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                    style={{ color: c.strong, borderColor: c.light, backgroundColor: c.panel }}>
                    <ArrowLeft size={18} aria-hidden="true" /> {safeT(t, 'common.previous', 'Previous')}
                </button>
                <button type="button" onClick={handlePlayToggle} disabled={!chunks.length} aria-pressed={isPlaying}
                    className="min-h-11 min-w-11 inline-flex items-center justify-center gap-2 rounded-xl border px-5 py-2 text-sm font-extrabold disabled:opacity-40 disabled:cursor-not-allowed transition-colors motion-reduce:transition-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                    style={{ color: c.accentText || '#ffffff', borderColor: c.accent, backgroundColor: c.accent }}>
                    {isPlaying ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />} {isPlaying ? safeT(t, 'common.pause', 'Pause') : safeT(t, 'common.play', 'Play')}
                </button>
                <button type="button" onClick={() => moveChunk(1)} disabled={!chunks.length || chunkIdx >= chunks.length - 1}
                    className="min-h-11 min-w-11 inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-2 text-sm font-bold disabled:opacity-40 disabled:cursor-not-allowed transition-colors motion-reduce:transition-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                    style={{ color: c.strong, borderColor: c.light, backgroundColor: c.panel }}>
                    {safeT(t, 'common.next', 'Next')} <ArrowRight size={18} aria-hidden="true" />
                </button>
                {chunkIdx > 0 && (
                    <button type="button" onClick={() => { setIsPlaying(false); setCountdown(0); setChunkIdx(0); announceReaderChange(readerCue('immersive.returned_start', "Returned to start")); }}
                        className="min-h-11 min-w-11 inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-sm font-bold transition-colors motion-reduce:transition-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                        style={{ color: c.strong, borderColor: c.light, backgroundColor: c.panel }}>
                        <span aria-hidden="true">↺</span> {safeT(t, 'common.activity_controls.restart', 'Restart')}
                    </button>
                )}
            </div>
            <div tabIndex={0} className="h-3 w-full shrink-0 cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400" onClick={seekFocusProgress} onKeyDown={handleFocusProgressKeyDown} title={safeT(t, 'immersive.click_to_seek', 'Click or use arrow keys to jump to any spot')} role="progressbar" aria-label={safeT(t, "a11y.reading_progress", "Reading progress")} aria-valuenow={Math.round(progressPct)} aria-valuemin={0} aria-valuemax={100} aria-valuetext={safeT(t, "immersive_reader.ui.chunk_of", "Chunk {v1} of {v2} ({v3}%)", { v1: chunks.length ? chunkIdx + 1 : 0, v2: chunks.length, v3: Math.round(progressPct) })} style={{ background: c.light + '33' }}>
                <div className="h-full transition-all duration-200 motion-reduce:transition-none" style={{ width: `${progressPct}%`, backgroundColor: c.accent }} />
            </div>
        </div>
    );
});

const ImmersiveToggleButton = React.memo(({ active, onClick, settingKey, toggleSetting, title, children, activeColor = "bg-indigo-600 text-white", inactiveClass = "bg-slate-100 text-slate-600 hover:bg-slate-200", ...props }) => (
    <button type="button"
      onClick={settingKey ? () => toggleSetting(settingKey) : onClick}
      title={title}
      aria-pressed={!!active}
      className={`min-h-11 px-2.5 py-1 text-xs font-bold rounded-full transition-all motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 disabled:opacity-60 disabled:cursor-wait ${
        active ? activeColor : inactiveClass
      }`}
      {...props}
    >
      {children}
    </button>
  ));

// Student AI-off: POS/syllable tagging needs AI; null, host-blocked fn or
// policy off all count as unusable. Falls back on older hosts.
function _irAiUsable(kind, fn) {
  try {
    if (typeof window !== 'undefined' && typeof window.__alloAiUsable === 'function') return window.__alloAiUsable(kind, fn);
  } catch (_) {}
  return typeof fn === 'function' && !fn._alloQrBlocked && !(typeof window !== 'undefined' && (window.__alloStudentAiDisabled === true || window.__alloAiSecretsLocked === true));
}

const _IMMERSIVE_THEME_FALLBACK = {
  default: { bgColor: '#ffffff', fontColor: '#1e293b', label: 'Default' },
  warm: { bgColor: '#fff1e6', fontColor: '#432714', label: 'Warm' },
  sepia: { bgColor: '#f3eadb', fontColor: '#2a1f13', label: 'Sepia' },
  dark: { bgColor: '#1a1a2e', fontColor: '#e2e8f0', label: 'Dark' },
  highContrast: { bgColor: '#000000', fontColor: '#ffff00', label: 'Contrast' },
  blue: { bgColor: '#eef5fc', fontColor: '#16304b', label: 'Blue' },
  green: { bgColor: '#eef7ec', fontColor: '#123f21', label: 'Green' },
  rose: { bgColor: '#fdf0f4', fontColor: '#561530', label: 'Rose' },
  dyslexia: { bgColor: '#fcf8e4', fontColor: '#3f3b31', label: 'Easy Read' },
  dim: { bgColor: '#adb3bd', fontColor: '#000000', label: 'Dim' },
};

const ImmersiveToolbar = React.memo(({ settings, setSettings, onClose, playbackRate, setPlaybackRate, lineHeight, setLineHeight, letterSpacing, setLetterSpacing , isSpeedReaderActive, onToggleSpeedReader, isChunkReaderActive, onToggleChunkReader, chunkReaderIdx, setChunkReaderIdx, chunkReaderAutoPlay, setChunkReaderAutoPlay, chunkReaderSpeed, setChunkReaderSpeed, totalSentences, interactionMode, setInteractionMode, isBionicReaderActive, onToggleBionicReader, isCrawlReaderActive, onToggleCrawlReader, isKaraokeOverlayActive, onToggleKaraokeOverlay, chunkReaderReadAlong, onToggleChunkReaderReadAlong, chunkReaderMood, setChunkReaderMood, onGeneratePOS, isGeneratingPOS, posReady, posOnDevice, onGenerateSyllables, isGeneratingSyllables, syllablesReady, syllablesOnDevice, isFocusReaderActive, onToggleFocusReader, picturesOnTap, onTogglePicturesOnTap, readingTheme }) => {
  // Back-compat: if the parent hasn't upgraded to the unified Word Pacer prop
  // yet, synthesize it from the two legacy props (Speed Read and Chunk Stream).
  const focusReaderActive = (typeof isFocusReaderActive === 'boolean')
    ? isFocusReaderActive
    : (!!isSpeedReaderActive || !!isBionicReaderActive);
  const toggleFocusReader = onToggleFocusReader
    || onToggleSpeedReader
    || onToggleBionicReader;
  const { t } = useContext(LanguageContext);

  const fontLib = (typeof window !== 'undefined' && window.AlloModules && window.AlloModules.UIFontLibrary) || null;
  const hasSharedReadingSettings = !!(fontLib && typeof fontLib.readingSettingsAvailable === 'function' && fontLib.readingSettingsAvailable() && typeof fontLib.openReadingSettings === 'function');
  const [openMenu, setOpenMenu] = useState(null);
  const toolbarRef = useRef(null);
  const modeBtnRef = useRef(null);
  const aidsBtnRef = useRef(null);
  const appearanceBtnRef = useRef(null);
  const readingSettingsHandleRef = useRef(null);

  useEffect(() => () => {
    try { readingSettingsHandleRef.current?.close?.(false); } catch (_) {}
    readingSettingsHandleRef.current = null;
  }, []);

  useEffect(() => {
    if (!openMenu) return undefined;
    const onPointerDown = (e) => {
      if (toolbarRef.current && !toolbarRef.current.contains(e.target)) setOpenMenu(null);
    };
    document.addEventListener('pointerdown', onPointerDown, true);
    return () => document.removeEventListener('pointerdown', onPointerDown, true);
  }, [openMenu]);

  const handlePanelKeyDown = useCallback((e, openerRef) => {
    if (e.key !== 'Escape') return;
    e.preventDefault();
    e.stopPropagation();
    setOpenMenu(null);
    try { openerRef?.current?.focus?.(); } catch (_) {}
  }, []);

  const toggleSetting = useCallback((key) => {
    if (typeof setSettings !== 'function') return;
    setSettings(prev => {
      const nextVal = !prev[key];
      if (key === 'wideText') { try { localStorage.setItem('allo_immersive_wide_text', nextVal ? '1' : '0'); } catch (_) {} }
      return { ...prev, [key]: nextVal };
    });
  }, [setSettings]);

  const _irAiOk = _irAiUsable('text', typeof window !== 'undefined' ? window.callGemini : null);
  const posAvailable = !!posReady || !!posOnDevice || _irAiOk;
  const hasGlobalSyllables = typeof window !== 'undefined' && typeof window.__alloSetSyllables === 'function';
  const syllablesAvailable = !!syllablesReady || !!syllablesOnDevice || !!posReady || _irAiOk || hasGlobalSyllables;

  const handlePosToggle = useCallback((settingKey) => {
    if (!posAvailable) return;
    if (!posReady && onGeneratePOS && !isGeneratingPOS) {
      try {
        Promise.resolve(onGeneratePOS()).catch(err => {
          console.warn('[Immersive] POS gen failed:', err);
          toggleSetting(settingKey);
        });
      } catch (err) {
        console.warn('[Immersive] POS gen failed:', err);
        return;
      }
    }
    toggleSetting(settingKey);
  }, [posAvailable, posReady, onGeneratePOS, isGeneratingPOS, toggleSetting]);

  const handleSyllableToggle = useCallback(() => {
    const nextVal = !settings.showSyllables;
    if (hasGlobalSyllables) {
      try { window.__alloSetSyllables(nextVal); } catch (_) {}
    }
    const gen = onGenerateSyllables || onGeneratePOS;
    const ready = syllablesReady || posReady;
    const busy = isGeneratingSyllables || isGeneratingPOS;
    if (nextVal && !ready && gen && !busy) {
      try {
        Promise.resolve(gen()).catch(err => {
          console.warn('[Immersive] Syllable gen failed:', err);
          if (!hasGlobalSyllables) toggleSetting('showSyllables');
        });
      } catch (err) {
        console.warn('[Immersive] Syllable gen failed:', err);
        if (!hasGlobalSyllables) return;
      }
    }
    toggleSetting('showSyllables');
  }, [settings.showSyllables, hasGlobalSyllables, onGenerateSyllables, onGeneratePOS, syllablesReady, posReady, isGeneratingSyllables, isGeneratingPOS, toggleSetting]);

  const activeModeLabel = isKaraokeOverlayActive
    ? safeT(t, 'immersive.audio_read_along', 'Audio Read-Along')
    : focusReaderActive
      ? safeT(t, 'immersive.word_pacer', 'Word Pacer')
      : isCrawlReaderActive
        ? safeT(t, 'immersive.teleprompter', 'Teleprompter')
        : isChunkReaderActive
          ? safeT(t, 'immersive.sentence_stepper', 'Sentence stepper')
          : null;

  const activeAidsCount = [
    !!settings.wideText,
    !!settings.showSyllables,
    !!settings.showNouns,
    !!settings.showVerbs,
    !!settings.showAdjectives,
    !!settings.showAdverbs,
    !!picturesOnTap,
    interactionMode === 'define' || interactionMode === 'phonics',
  ].filter(Boolean).length;

  const themePalettes = useMemo(() => {
    const shared = fontLib && fontLib.READING_THEME_PALETTES;
    const out = {};
    Object.keys(_IMMERSIVE_THEME_FALLBACK).forEach(key => {
      const fb = _IMMERSIVE_THEME_FALLBACK[key];
      const sp = shared && shared[key];
      out[key] = { bgColor: sp ? sp.bg : fb.bgColor, fontColor: sp ? sp.fg : fb.fontColor, label: safeT(t, 'header.reading_theme_' + (key === 'highContrast' ? 'contrast' : key === 'dyslexia' ? 'easy_read' : key), fb.label) };
    });
    return out;
  }, [fontLib, t]);

  const activeFallbackTheme = useMemo(() => {
    if (readingTheme && themePalettes[readingTheme]) return readingTheme;
    const matched = Object.keys(themePalettes).find(k => themePalettes[k].bgColor === settings.bgColor && themePalettes[k].fontColor === settings.fontColor);
    if (matched) return matched;
    if (settings.bgColor === '#fdfbf7') return 'warm';
    return 'default';
  }, [readingTheme, themePalettes, settings.bgColor, settings.fontColor]);

  const [globalAidSummary, setGlobalAidSummary] = useState([]);
  useEffect(() => {
    const readSummary = () => {
      const g = (typeof window !== 'undefined' && window.__alloReadingSettings && typeof window.__alloReadingSettings.get === 'function')
        ? window.__alloReadingSettings.get()
        : null;
      const items = [];
      if (g ? g.bionic : settings.bionic) items.push(safeT(t, 'settings.text.bionic', 'Bionic Reading'));
      if (g && g.readingRuler) items.push(safeT(t, 'reading_settings.ruler', 'Reading ruler'));
      if (g && g.colorOverlay && g.colorOverlay !== 'none') items.push(safeT(t, 'reading_settings.overlay', 'Color overlay'));
      setGlobalAidSummary(items);
    };
    readSummary();
    const api = typeof window !== 'undefined' ? window.__alloReadingSettings : null;
    const unsub = api && typeof api.subscribe === 'function' ? api.subscribe(readSummary) : null;
    if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
      window.addEventListener('alloflow:reading-settings-changed', readSummary);
    }
    return () => {
      if (typeof unsub === 'function') { try { unsub(); } catch (_) {} }
      if (typeof window !== 'undefined' && typeof window.removeEventListener === 'function') {
        window.removeEventListener('alloflow:reading-settings-changed', readSummary);
      }
    };
  }, [settings.bionic, t]);

  const isHighContrastToolbar = readingTheme === 'highContrast'
    || (String(settings.bgColor || '').toLowerCase() === '#000000' && String(settings.fontColor || '').toLowerCase() === '#ffff00');
  const isDarkToolbar = !isHighContrastToolbar && (readingTheme === 'dark' || (typeof _isDarkHex === 'function' && _isDarkHex(settings.bgColor)));
  const toolbarTone = isHighContrastToolbar ? 'high-contrast' : isDarkToolbar ? 'dark' : 'light';
  const barSurfaceClass = isHighContrastToolbar
    ? 'bg-black border-b-2 border-yellow-400 text-yellow-300'
    : isDarkToolbar
      ? 'bg-slate-900 border-b border-slate-700 text-slate-100'
      : 'bg-white border-b border-slate-200 text-slate-800';
  const neutralBtnClass = isHighContrastToolbar
    ? 'bg-black text-yellow-300 border border-yellow-400 hover:bg-yellow-400 hover:text-black'
    : isDarkToolbar
      ? 'bg-slate-800 text-slate-100 border border-slate-600 hover:bg-slate-700'
      : 'bg-slate-100 text-slate-700 hover:bg-slate-200';
  const titleTextClass = isHighContrastToolbar ? 'text-yellow-300' : isDarkToolbar ? 'text-slate-100' : 'text-slate-800';
  const panelDividerClass = isHighContrastToolbar ? 'border-yellow-400/70' : isDarkToolbar ? 'border-slate-700' : 'border-slate-200';
  const sectionHeadingClass = isHighContrastToolbar ? 'text-yellow-300' : isDarkToolbar ? 'text-slate-300' : 'text-slate-600';
  const cardInactiveClass = isHighContrastToolbar
    ? 'bg-black border-yellow-400 text-yellow-300 hover:bg-yellow-400/15'
    : isDarkToolbar
      ? 'bg-slate-800 border-slate-600 text-slate-100 hover:bg-slate-700'
      : 'bg-slate-50 border-slate-200 text-slate-800 hover:bg-slate-100';
  const cardDescClass = isHighContrastToolbar ? 'text-yellow-200' : isDarkToolbar ? 'text-slate-300' : 'text-slate-600';
  const selectControlClass = isHighContrastToolbar
    ? 'bg-black border-yellow-400 text-yellow-300 hover:bg-yellow-400/15'
    : isDarkToolbar
      ? 'bg-slate-800 border-slate-600 text-slate-100 hover:bg-slate-700'
      : 'bg-slate-100 border-slate-400 text-slate-700 hover:bg-slate-200';

  const handleOpenReadingSettings = useCallback((e) => {
    if (hasSharedReadingSettings) {
      setOpenMenu(null);
      readingSettingsHandleRef.current = fontLib.openReadingSettings({
        opener: e.currentTarget,
        t,
        onClose: () => { readingSettingsHandleRef.current = null; },
      });
      return;
    }
    setOpenMenu(prev => prev === 'appearance' ? null : 'appearance');
  }, [hasSharedReadingSettings, fontLib, t]);

  const activeTapModeLabel = interactionMode === 'define'
    ? safeT(t, 'immersive.word_meaning', safeT(t, 'immersive.define', 'Word meaning'))
    : interactionMode === 'phonics'
      ? safeT(t, 'immersive.word_sounds', safeT(t, 'immersive.sounds', 'Word sounds'))
      : null;

  const readingSettingsTitle = globalAidSummary.length > 0
    ? `${safeT(t, 'reading_settings.title', 'Reading settings')} (${globalAidSummary.join(', ')})`
    : safeT(t, 'reading_settings.title', 'Reading settings');

  return (
    <div ref={toolbarRef} data-immersive-toolbar data-toolbar-theme={toolbarTone} className={`sticky top-0 z-[220] px-3 py-2 shadow-sm shrink-0 transition-colors motion-reduce:transition-none no-print print:hidden ${barSurfaceClass}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={onClose}
            aria-label={safeT(t, 'immersive.back_to_text', 'Back to text')}
            title={safeT(t, 'immersive.close', 'Close Immersive Reader')}
            className={`min-h-11 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold shrink-0 transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 ${neutralBtnClass}`}
          >
            <ArrowLeft size={14} aria-hidden="true" />
            <span>{safeT(t, 'immersive.back_to_text', 'Back to text')}</span>
          </button>
          <h2 className={`font-bold text-sm truncate ${titleTextClass}`}>{safeT(t, 'immersive.title', 'Immersive Reader')}</h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {setInteractionMode && activeTapModeLabel && openMenu !== 'aids' && (
            <button
              type="button"
              data-immersive-active-tap-pill={interactionMode}
              onClick={() => setInteractionMode('read')}
              title={safeT(t, 'immersive.tap_mode_badge_reset', 'Return tap-a-word to Listen')}
              aria-label={`${activeTapModeLabel} — ${safeT(t, 'immersive.tap_mode_badge_reset', 'Return tap-a-word to Listen')}`}
              className={`min-h-11 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold shadow-sm transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 ${
                interactionMode === 'define'
                  ? 'bg-yellow-400 text-slate-950 hover:bg-yellow-300'
                  : 'bg-emerald-700 text-white hover:bg-emerald-800'
              }`}
            >
              {interactionMode === 'define' ? <BookOpen size={13} aria-hidden="true" /> : <Ear size={13} aria-hidden="true" />}
              <span>{activeTapModeLabel}</span>
              <span aria-hidden="true" className="ms-0.5 font-black">×</span>
            </button>
          )}

          {picturesOnTap && typeof onTogglePicturesOnTap === 'function' && openMenu !== 'aids' && (
            <button
              type="button"
              data-immersive-active-pictures-pill="true"
              onClick={onTogglePicturesOnTap}
              title={safeT(t, 'immersive.pictures_on_tap_badge_reset', 'Turn off Picture on tap')}
              aria-label={`${safeT(t, 'immersive.pictures_on_tap', 'Picture on tap')} — ${safeT(t, 'immersive.pictures_on_tap_badge_reset', 'Turn off Picture on tap')}`}
              className={`min-h-11 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold shadow-sm transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-2 ${
                isHighContrastToolbar
                  ? 'bg-yellow-400 text-black border border-yellow-400 hover:bg-yellow-300'
                  : 'bg-sky-700 text-white hover:bg-sky-800'
              }`}
            >
              <span>{safeT(t, 'immersive.pictures_on_tap', 'Picture on tap')}</span>
              <span aria-hidden="true" className="ms-0.5 font-black">×</span>
            </button>
          )}

          <button
            ref={modeBtnRef}
            type="button"
            data-immersive-menu="mode"
            data-help-key="immersive_reading_mode"
            onClick={() => setOpenMenu(prev => prev === 'mode' ? null : 'mode')}
            aria-expanded={openMenu === 'mode'}
            aria-controls="immersive-reading-mode-panel"
            className={`min-h-11 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 ${
              openMenu === 'mode' || activeModeLabel
                ? (isHighContrastToolbar ? 'bg-yellow-400 text-black border border-yellow-400' : 'bg-indigo-600 text-white shadow-sm')
                : neutralBtnClass
            }`}
          >
            <BookOpen size={14} aria-hidden="true" />
            <span>{activeModeLabel || safeT(t, 'immersive.reading_mode', 'Reading mode')}</span>
            {openMenu === 'mode' ? <ChevronUp size={14} aria-hidden="true" /> : <ChevronDown size={14} aria-hidden="true" />}
          </button>

          <button
            ref={aidsBtnRef}
            type="button"
            data-immersive-menu="aids"
            data-help-key="immersive_word_grammar"
            onClick={() => setOpenMenu(prev => prev === 'aids' ? null : 'aids')}
            aria-expanded={openMenu === 'aids'}
            aria-controls="immersive-word-grammar-panel"
            className={`min-h-11 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 ${
              openMenu === 'aids' || activeAidsCount > 0
                ? (isHighContrastToolbar
                    ? 'bg-yellow-400 text-black border border-yellow-400'
                    : isDarkToolbar
                      ? 'bg-indigo-900 text-indigo-100 border border-indigo-400'
                      : 'bg-indigo-50 text-indigo-800 border border-indigo-200')
                : neutralBtnClass
            }`}
          >
            <Settings2 size={14} aria-hidden="true" />
            <span>{safeT(t, 'immersive.word_grammar', 'Word & grammar')}</span>
            {activeAidsCount > 0 && (
              <span className={`inline-flex items-center justify-center min-w-[1.25rem] h-5 px-1 rounded-full text-xs font-bold tabular-nums ${isHighContrastToolbar ? 'bg-black text-yellow-300' : 'bg-indigo-600 text-white'}`}>{activeAidsCount}</span>
            )}
            {openMenu === 'aids' ? <ChevronUp size={14} aria-hidden="true" /> : <ChevronDown size={14} aria-hidden="true" />}
          </button>

          <button
            ref={appearanceBtnRef}
            type="button"
            data-immersive-reading-settings=""
            data-help-key="immersive_reading_settings"
            data-reading-settings-active-count={globalAidSummary.length || undefined}
            onClick={handleOpenReadingSettings}
            aria-haspopup={hasSharedReadingSettings ? 'dialog' : undefined}
            aria-expanded={hasSharedReadingSettings ? undefined : openMenu === 'appearance'}
            aria-controls={hasSharedReadingSettings ? undefined : 'immersive-appearance-panel'}
            title={readingSettingsTitle}
            className={`min-h-11 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 ${
              openMenu === 'appearance'
                ? (isHighContrastToolbar ? 'bg-yellow-400 text-black border border-yellow-400' : 'bg-indigo-600 text-white shadow-sm')
                : neutralBtnClass
            }`}
          >
            <span aria-hidden="true" className="font-serif font-extrabold text-sm leading-none">Aa</span>
            <span>{safeT(t, 'reading_settings.title', 'Reading settings')}</span>
            {globalAidSummary.length > 0 && (
              <span
                aria-hidden="true"
                className={`inline-flex items-center justify-center min-w-[1.25rem] h-5 px-1 rounded-full text-xs font-bold tabular-nums ${
                  isHighContrastToolbar ? 'bg-yellow-400 text-black' : 'bg-indigo-600 text-white'
                }`}
              >
                {globalAidSummary.length}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Disclosure Panel 1: Reading mode */}
      <div
        id="immersive-reading-mode-panel"
        data-immersive-panel="mode"
        hidden={openMenu !== 'mode'}
        onKeyDown={(e) => handlePanelKeyDown(e, modeBtnRef)}
        className={openMenu === 'mode' ? `mt-2 pt-2.5 pb-1 border-t ${panelDividerClass} max-h-[60vh] overflow-y-auto` : 'hidden'}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
          <button
            type="button"
            data-immersive-mode-option="full"
            aria-pressed={!isChunkReaderActive && !isKaraokeOverlayActive && !focusReaderActive && !isCrawlReaderActive}
            onClick={() => {
              if (isChunkReaderActive && typeof onToggleChunkReader === 'function') onToggleChunkReader();
              setOpenMenu(null);
            }}
            className={`min-h-11 text-start p-2.5 rounded-xl border transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 ${
              !isChunkReaderActive && !isKaraokeOverlayActive && !focusReaderActive && !isCrawlReaderActive
                ? (isHighContrastToolbar ? 'bg-yellow-400 border-yellow-400 text-black' : isDarkToolbar ? 'bg-indigo-950 border-indigo-400 text-indigo-100' : 'bg-indigo-50 border-indigo-400 text-indigo-950')
                : cardInactiveClass
            }`}
          >
            <div className="flex items-center gap-1.5 text-xs font-bold">
              <BookOpen size={14} aria-hidden="true" className="shrink-0" />
              <span>{safeT(t, 'immersive.mode_full_page', 'Full page')}</span>
            </div>
            <div className={`text-xs mt-0.5 leading-snug ${!isChunkReaderActive && !isKaraokeOverlayActive && !focusReaderActive && !isCrawlReaderActive && isHighContrastToolbar ? 'text-black' : cardDescClass}`}>{safeT(t, 'immersive.mode_full_page_desc', 'Read the whole passage with tap-a-word and grammar aids')}</div>
          </button>

          {typeof onToggleChunkReader === 'function' && (
            <button
              type="button"
              data-immersive-mode-option="stepper"
              data-help-key="immersive_chunk_reader"
              aria-pressed={!!isChunkReaderActive}
              onClick={() => {
                onToggleChunkReader();
                setOpenMenu(null);
              }}
              className={`min-h-11 text-start p-2.5 rounded-xl border transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 ${
                isChunkReaderActive
                  ? (isHighContrastToolbar ? 'bg-yellow-400 border-yellow-400 text-black' : isDarkToolbar ? 'bg-emerald-950 border-emerald-400 text-emerald-100' : 'bg-emerald-50 border-emerald-500 text-emerald-950')
                  : cardInactiveClass
              }`}
            >
              <div className="flex items-center gap-1.5 text-xs font-bold">
                <List size={14} aria-hidden="true" className="shrink-0" />
                <span>{safeT(t, 'immersive.sentence_stepper', safeT(t, 'immersive.chunk_read', 'Sentence stepper'))}</span>
              </div>
              <div className={`text-xs mt-0.5 leading-snug ${isChunkReaderActive && isHighContrastToolbar ? 'text-black' : cardDescClass}`}>{safeT(t, 'immersive.sentence_stepper_desc', 'One sentence at a time on this page — keeps grammar & word tap active')}</div>
            </button>
          )}

          {typeof onToggleKaraokeOverlay === 'function' && (
            <button
              type="button"
              data-immersive-mode-option="read-along"
              data-help-key="immersive_karaoke_overlay"
              aria-pressed={!!isKaraokeOverlayActive}
              title={safeT(t, 'immersive.focus_reader_title', 'Audio Read-Along — full-screen narrated view with sentence highlighting and practice recording')}
              onClick={() => {
                setOpenMenu(null);
                onToggleKaraokeOverlay();
              }}
              className={`min-h-11 text-start p-2.5 rounded-xl border transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-600 focus-visible:ring-offset-2 ${
                isKaraokeOverlayActive
                  ? (isHighContrastToolbar ? 'bg-yellow-400 border-yellow-400 text-black' : isDarkToolbar ? 'bg-fuchsia-950 border-fuchsia-400 text-fuchsia-100' : 'bg-fuchsia-50 border-fuchsia-500 text-fuchsia-950')
                  : cardInactiveClass
              }`}
            >
              <div className="flex items-center gap-1.5 text-xs font-bold">
                <Volume2 size={14} aria-hidden="true" className="shrink-0" />
                <span>{safeT(t, 'immersive.audio_read_along', safeT(t, 'immersive.focus_reader', 'Audio Read-Along'))}</span>
              </div>
              <div className={`text-xs mt-0.5 leading-snug ${isKaraokeOverlayActive && isHighContrastToolbar ? 'text-black' : cardDescClass}`}>{safeT(t, 'immersive.audio_read_along_desc', 'Full-screen narrated view with word highlighting and practice recording')}</div>
            </button>
          )}

          {typeof toggleFocusReader === 'function' && (
            <button
              type="button"
              data-immersive-mode-option="word-pacer"
              data-help-key="immersive_focus_mode"
              aria-pressed={!!focusReaderActive}
              title={safeT(t, 'immersive.focus_mode_title', 'Word Pacer — flash 1–6 words at your pace with an optional anchor letter')}
              onClick={() => {
                setOpenMenu(null);
                toggleFocusReader();
              }}
              className={`min-h-11 text-start p-2.5 rounded-xl border transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-2 ${
                focusReaderActive
                  ? (isHighContrastToolbar ? 'bg-yellow-400 border-yellow-400 text-black' : isDarkToolbar ? 'bg-sky-950 border-sky-400 text-sky-100' : 'bg-sky-50 border-sky-500 text-sky-950')
                  : cardInactiveClass
              }`}
            >
              <div className="flex items-center gap-1.5 text-xs font-bold">
                <Zap size={14} aria-hidden="true" className="shrink-0" />
                <span>{safeT(t, 'immersive.word_pacer', safeT(t, 'immersive.focus_mode', 'Word Pacer'))}</span>
              </div>
              <div className={`text-xs mt-0.5 leading-snug ${focusReaderActive && isHighContrastToolbar ? 'text-black' : cardDescClass}`}>{safeT(t, 'immersive.word_pacer_desc', 'Flash 1–6 words at your pace with an optional anchor letter')}</div>
            </button>
          )}

          {typeof onToggleCrawlReader === 'function' && (
            <button
              type="button"
              data-immersive-mode-option="teleprompter"
              data-help-key="immersive_perspective_crawl"
              aria-pressed={!!isCrawlReaderActive}
              title={safeT(t, 'immersive.teleprompter', safeT(t, 'immersive.cinematic_crawl', 'Teleprompter'))}
              onClick={() => {
                setOpenMenu(null);
                onToggleCrawlReader();
              }}
              className={`min-h-11 text-start p-2.5 rounded-xl border transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 focus-visible:ring-offset-2 ${
                isCrawlReaderActive
                  ? (isHighContrastToolbar ? 'bg-yellow-400 border-yellow-400 text-black' : isDarkToolbar ? 'bg-amber-950 border-amber-400 text-amber-100' : 'bg-amber-50 border-amber-500 text-amber-950')
                  : cardInactiveClass
              }`}
            >
              <div className="flex items-center gap-1.5 text-xs font-bold">
                <ArrowUp size={14} aria-hidden="true" className="shrink-0" />
                <span>{safeT(t, 'immersive.teleprompter', safeT(t, 'immersive.cinematic_crawl', 'Teleprompter'))}</span>
              </div>
              <div className={`text-xs mt-0.5 leading-snug ${isCrawlReaderActive && isHighContrastToolbar ? 'text-black' : cardDescClass}`}>{safeT(t, 'immersive.teleprompter_desc', 'Steady upward scrolling text for hands-free reading')}</div>
            </button>
          )}
        </div>
      </div>

      {/* Disclosure Panel 2: Word & grammar */}
      <div
        id="immersive-word-grammar-panel"
        data-immersive-panel="aids"
        hidden={openMenu !== 'aids'}
        onKeyDown={(e) => handlePanelKeyDown(e, aidsBtnRef)}
        className={openMenu === 'aids' ? `mt-2 pt-2.5 pb-1 border-t ${panelDividerClass} max-h-[60vh] overflow-y-auto flex flex-col gap-3` : 'hidden'}
      >
        {setInteractionMode && (
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label={safeT(t, 'immersive.tap_mode', 'Tap a word to')}>
            <span className={`text-xs font-bold uppercase tracking-wider min-w-[7rem] ${sectionHeadingClass}`}>{safeT(t, 'immersive.tap_mode', 'Tap a word to')}</span>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setInteractionMode('read')}
                aria-pressed={interactionMode !== 'define' && interactionMode !== 'phonics'}
                title={safeT(t, 'immersive.tap_speak', 'Tap a word to hear it read aloud')}
                className={`min-h-11 inline-flex items-center gap-1.5 px-3 py-1 text-xs font-bold rounded-full transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 ${interactionMode !== 'define' && interactionMode !== 'phonics' ? 'bg-indigo-600 text-white shadow-sm' : neutralBtnClass}`}
              >
                <Volume2 size={12} aria-hidden="true" /> {safeT(t, 'immersive.listen', safeT(t, 'immersive.speak', 'Listen'))}
              </button>
              <button
                type="button"
                onClick={() => setInteractionMode('define')}
                aria-pressed={interactionMode === 'define'}
                title={safeT(t, 'immersive.tap_define', 'Tap a word to see its meaning and picture')}
                className={`min-h-11 inline-flex items-center gap-1.5 px-3 py-1 text-xs font-bold rounded-full transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 ${interactionMode === 'define' ? 'bg-yellow-400 text-slate-900 shadow-sm' : neutralBtnClass}`}
              >
                <BookOpen size={12} aria-hidden="true" /> {safeT(t, 'immersive.word_meaning', safeT(t, 'immersive.define', 'Word meaning'))}
              </button>
              <button
                type="button"
                onClick={() => setInteractionMode('phonics')}
                aria-pressed={interactionMode === 'phonics'}
                title={safeT(t, 'immersive.tap_phonics', 'Tap a word to hear syllables and pronunciation')}
                className={`min-h-11 inline-flex items-center gap-1.5 px-3 py-1 text-xs font-bold rounded-full transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 ${interactionMode === 'phonics' ? 'bg-emerald-700 text-white shadow-sm' : neutralBtnClass}`}
              >
                <Ear size={12} aria-hidden="true" /> {safeT(t, 'immersive.word_sounds', safeT(t, 'immersive.sounds', 'Word sounds'))}
              </button>
              {typeof onTogglePicturesOnTap === 'function' && (
                <button
                  type="button"
                  data-pictures-on-tap-toggle
                  onClick={onTogglePicturesOnTap}
                  aria-pressed={!!picturesOnTap}
                  title={safeT(t, 'immersive.pictures_on_tap_title', 'Show an offline picture when you tap a word (no AI)')}
                  className={`min-h-11 inline-flex items-center gap-1.5 px-3 py-1 text-xs font-bold rounded-full transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 ${picturesOnTap ? 'bg-sky-700 text-white shadow-sm' : neutralBtnClass}`}
                >
                  {safeT(t, 'immersive.pictures_on_tap', 'Picture on tap')}
                </button>
              )}
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2">
          <span className={`text-xs font-bold uppercase tracking-wider min-w-[7rem] ${sectionHeadingClass}`}>{safeT(t, 'immersive.syllables', 'Syllables')} &amp; {safeT(t, 'immersive.wide_text', 'Wide spacing')}</span>
          <div className="flex flex-wrap items-center gap-1.5">
            {syllablesAvailable && (
              <ImmersiveToggleButton
                toggleSetting={toggleSetting}
                active={settings.showSyllables}
                onClick={handleSyllableToggle}
                inactiveClass={neutralBtnClass}
                title={(isGeneratingSyllables || (isGeneratingPOS && !syllablesReady)) ? safeT(t, "immersive_reader.ui.generating_syllable_markers", "Generating syllable markers…") : safeT(t, 'immersive.toggle_syllables', 'Toggle syllable breaks')}
                data-help-key="immersive_syllables"
                disabled={(isGeneratingSyllables || (isGeneratingPOS && !syllablesReady && !posReady)) && !settings.showSyllables}
              >
                {safeT(t, 'immersive.syllables', 'Syllables')}{(isGeneratingSyllables || (isGeneratingPOS && !syllablesReady && !posReady)) && settings.showSyllables ? ' …' : ''}
              </ImmersiveToggleButton>
            )}
            <ImmersiveToggleButton
              toggleSetting={toggleSetting}
              active={settings.wideText}
              settingKey="wideText"
              inactiveClass={neutralBtnClass}
              title={safeT(t, 'immersive.toggle_spacing', 'Toggle wide letter and word spacing')}
              data-help-key="immersive_wide_text"
            >
              {safeT(t, 'immersive.wide_text', 'Wide spacing')}
            </ImmersiveToggleButton>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className={`text-xs font-bold uppercase tracking-wider min-w-[7rem] ${sectionHeadingClass}`}>{safeT(t, 'immersive.grammar_label', 'Grammar')}</span>
          <div className="flex flex-wrap items-center gap-1.5">
            {posAvailable && (
              <ImmersiveToggleButton
                toggleSetting={toggleSetting}
                active={settings.showNouns}
                onClick={() => handlePosToggle('showNouns')}
                inactiveClass={neutralBtnClass}
                title={isGeneratingPOS ? safeT(t, "immersive_reader.ui.classifying_parts_of_speech", "Classifying parts of speech…") : safeT(t, 'immersive.highlight_nouns', 'Highlight nouns')}
                activeColor="bg-blue-700 text-white"
                disabled={isGeneratingPOS && !posReady && !settings.showNouns}
              >
                {safeT(t, 'immersive.nouns', 'Nouns')}{isGeneratingPOS && settings.showNouns ? ' …' : ''}
              </ImmersiveToggleButton>
            )}
            {posAvailable && (
              <ImmersiveToggleButton
                toggleSetting={toggleSetting}
                active={settings.showVerbs}
                onClick={() => handlePosToggle('showVerbs')}
                inactiveClass={neutralBtnClass}
                title={isGeneratingPOS ? safeT(t, "immersive_reader.ui.classifying_parts_of_speech", "Classifying parts of speech…") : safeT(t, 'immersive.highlight_verbs', 'Highlight verbs')}
                activeColor="bg-red-700 text-white"
                disabled={isGeneratingPOS && !posReady && !settings.showVerbs}
              >
                {safeT(t, 'immersive.verbs', 'Verbs')}{isGeneratingPOS && settings.showVerbs ? ' …' : ''}
              </ImmersiveToggleButton>
            )}
            {posAvailable && (
              <ImmersiveToggleButton
                toggleSetting={toggleSetting}
                active={settings.showAdjectives}
                onClick={() => handlePosToggle('showAdjectives')}
                inactiveClass={neutralBtnClass}
                title={isGeneratingPOS ? safeT(t, "immersive_reader.ui.classifying_parts_of_speech", "Classifying parts of speech…") : safeT(t, 'immersive.highlight_adjectives', 'Highlight adjectives')}
                activeColor="bg-green-700 text-white"
                disabled={isGeneratingPOS && !posReady && !settings.showAdjectives}
              >
                {safeT(t, 'immersive.adjectives', 'Adjectives')}{isGeneratingPOS && settings.showAdjectives ? ' …' : ''}
              </ImmersiveToggleButton>
            )}
            {posAvailable && (
              <ImmersiveToggleButton
                toggleSetting={toggleSetting}
                active={settings.showAdverbs}
                onClick={() => handlePosToggle('showAdverbs')}
                inactiveClass={neutralBtnClass}
                title={isGeneratingPOS ? safeT(t, "immersive_reader.ui.classifying_parts_of_speech", "Classifying parts of speech…") : safeT(t, 'immersive.highlight_adverbs', 'Highlight adverbs')}
                activeColor="bg-purple-700 text-white"
                disabled={isGeneratingPOS && !posReady && !settings.showAdverbs}
              >
                {safeT(t, 'immersive.adverbs', 'Adverbs')}{isGeneratingPOS && settings.showAdverbs ? ' …' : ''}
              </ImmersiveToggleButton>
            )}
            {(onGeneratePOS || onGenerateSyllables) && !posAvailable && typeof window !== 'undefined' && typeof window.AlloAiSetupNotice === 'function' && (
              React.createElement(window.AlloAiSetupNotice, { kind: 'text', t, compact: true })
            )}
          </div>
        </div>
      </div>

      {/* Disclosure Panel 3 (standalone fallback when shared Reading Settings is absent) */}
      {!hasSharedReadingSettings && (
        <div
          id="immersive-appearance-panel"
          data-immersive-panel="appearance"
          hidden={openMenu !== 'appearance'}
          onKeyDown={(e) => handlePanelKeyDown(e, appearanceBtnRef)}
          className={openMenu === 'appearance' ? `mt-2 pt-2.5 pb-1 border-t ${panelDividerClass} flex flex-wrap items-center gap-3` : 'hidden'}
        >
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <span className={`text-xs font-bold ${titleTextClass}`}>{safeT(t, 'immersive.text_size', 'Text Size')}</span>
            <div className="flex items-center gap-1.5">
              <span className={`text-xs ${sectionHeadingClass}`} aria-hidden="true">A</span>
              <input
                aria-label={safeT(t, 'immersive.text_size', 'Text size')}
                type="range"
                min="12"
                max="48"
                value={settings.textSize || 18}
                aria-valuetext={`${settings.textSize || 18}px`}
                onChange={(e) => typeof setSettings === 'function' && setSettings(prev => ({ ...prev, textSize: parseInt(e.target.value, 10) }))}
                className="w-24 h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2"
                title={safeT(t, 'immersive.text_size', 'Text size')}
              />
              <span className={`text-sm font-bold ${titleTextClass}`} aria-hidden="true">A</span>
              <span className={`text-xs font-semibold tabular-nums min-w-[2.5rem] ${sectionHeadingClass}`} aria-hidden="true">{settings.textSize || 18}px</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <span className={`text-xs font-bold ${sectionHeadingClass}`}>{safeT(t, 'immersive.font', 'Font')}</span>
            <select
              aria-label={safeT(t, 'immersive.font_family', 'Font family')}
              value={settings.fontFamily || ''}
              onChange={(e) => {
                const nextFont = e.target.value;
                try { localStorage.setItem('allo_immersive_font_family', nextFont || ''); } catch (_) {}
                if (typeof setSettings === 'function') setSettings(prev => ({ ...prev, fontFamily: nextFont }));
              }}
              className={`min-h-11 text-xs border rounded-full px-3 py-1 cursor-pointer transition-all motion-reduce:transition-none font-medium ${selectControlClass}`}
              data-help-key="immersive_font_family"
            >
              <option value="">{safeT(t, "immersive_reader.ui.default", "Default")}</option>
              <option value="'Lexend', system-ui, sans-serif">{safeT(t, 'immersive.font_lexend', 'Lexend (readable)')}</option>
              <option value="'OpenDyslexic', 'Atkinson Hyperlegible', sans-serif">{safeT(t, "immersive_reader.ui.opendyslexic", "OpenDyslexic")}</option>
              <option value="'Atkinson Hyperlegible', system-ui, sans-serif">{safeT(t, 'immersive.font_atkinson', 'Atkinson Hyperlegible')}</option>
              <option value="Georgia, 'Iowan Old Style', serif">{safeT(t, 'immersive.font_serif_georgia', 'Serif (Georgia)')}</option>
              <option value="'Inter', system-ui, sans-serif">{safeT(t, 'immersive.font_sans_inter', 'Sans (Inter)')}</option>
              <option value="'Comic Sans MS', 'Comic Neue', cursive">{safeT(t, 'immersive.font_comic_sans', 'Comic Sans')}</option>
              <option value="ui-monospace, 'SF Mono', Consolas, monospace">{safeT(t, "immersive_reader.ui.monospace", "Monospace")}</option>
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <span className={`text-xs font-bold ${sectionHeadingClass}`}>{safeT(t, 'header.reading_theme_aria', 'Reading theme')}</span>
            <select
              aria-label={safeT(t, 'header.reading_theme_aria', 'Reading theme')}
              value={activeFallbackTheme}
              onChange={(e) => {
                const nextKey = e.target.value;
                const chosen = themePalettes[nextKey];
                if (chosen && typeof setSettings === 'function') {
                  setSettings(prev => ({ ...prev, themeKey: nextKey, bgColor: chosen.bgColor, fontColor: chosen.fontColor }));
                }
                try {
                  if (typeof window !== 'undefined' && window.__alloReadingSettings && typeof window.__alloReadingSettings.set === 'function') {
                    window.__alloReadingSettings.set({ readingTheme: nextKey });
                  }
                } catch (_) {}
              }}
              className={`min-h-11 text-xs border rounded-full px-3 py-1 cursor-pointer transition-all motion-reduce:transition-none font-medium ${selectControlClass}`}
            >
              {Object.keys(themePalettes).map(key => (
                <option key={key} value={key}>{themePalettes[key].label}</option>
              ))}
            </select>
          </div>

          <button
            type="button"
            data-immersive-reset-style=""
            onClick={() => {
              try { localStorage.removeItem('allo_immersive_font_family'); localStorage.removeItem('allo_immersive_wide_text'); } catch (_) {}
              if (typeof setSettings === 'function') {
                setSettings(prev => ({ ...prev, themeKey: 'default', textSize: 18, wideText: false, lineFocus: false, fontFamily: '', bgColor: '#ffffff', fontColor: '#1e293b' }));
              }
              try {
                if (typeof window !== 'undefined' && window.__alloReadingSettings && typeof window.__alloReadingSettings.set === 'function') {
                  window.__alloReadingSettings.set({ readingTheme: 'default' });
                }
              } catch (_) {}
            }}
            title={safeT(t, 'immersive.reset_style_title', 'Reset text size, spacing, font, and colors to defaults')}
            className={`min-h-11 px-3 py-1 text-xs font-bold rounded-full transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 ${neutralBtnClass}`}
          >
            <span aria-hidden="true">↺ </span>{safeT(t, 'immersive.reset_style', 'Reset style')}
          </button>
        </div>
      )}

      {/* Contextual Row 2: Sentence stepper controls (only when Sentence stepper is active) */}
      {isChunkReaderActive && (
        <div data-immersive-stepper-bar className={`mt-2 pt-2 border-t ${panelDividerClass} flex flex-wrap items-center gap-2 min-w-0`}>
          <span className={`text-xs font-bold rounded-full px-2.5 py-1 border ${isHighContrastToolbar ? 'bg-yellow-400 text-black border-yellow-400' : isDarkToolbar ? 'bg-emerald-950 text-emerald-200 border-emerald-500' : 'text-emerald-800 bg-emerald-50 border-emerald-200'}`}>
            {safeT(t, 'immersive.sentence_stepper', 'Sentence stepper')}
          </span>
          <button
            type="button"
            aria-label={safeT(t, 'common.previous', 'Previous')}
            onClick={() => setChunkReaderIdx(Math.max(0, chunkReaderIdx - 1))}
            disabled={chunkReaderIdx <= 0}
            className={`min-h-11 min-w-11 flex items-center justify-center p-1 rounded-full disabled:opacity-30 transition-all motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 ${neutralBtnClass}`}
            title={safeT(t, 'common.previous', 'Previous') + (" " + safeT(t, "immersive_reader.ui.home", "(← / Home)"))}
          >
            <ChevronLeft size={14} aria-hidden="true" />
          </button>
          <span className={`text-xs font-bold tabular-nums min-w-[3rem] text-center ${titleTextClass}`}>{totalSentences > 0 ? chunkReaderIdx + 1 : 0} / {totalSentences}</span>
          <button
            type="button"
            aria-label={safeT(t, 'common.next', 'Next')}
            onClick={() => setChunkReaderIdx(Math.min(totalSentences - 1, chunkReaderIdx + 1))}
            disabled={chunkReaderIdx >= totalSentences - 1}
            className={`min-h-11 min-w-11 flex items-center justify-center p-1 rounded-full disabled:opacity-30 transition-all motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 ${neutralBtnClass}`}
            title={safeT(t, 'common.next', 'Next') + (" " + safeT(t, "immersive_reader.ui.end", "(→ / End)"))}
          >
            <ChevronRight size={14} aria-hidden="true" />
          </button>
          <div className={`h-4 w-px ${isDarkToolbar ? 'bg-slate-700' : isHighContrastToolbar ? 'bg-yellow-400' : 'bg-slate-200'}`} aria-hidden="true" />
          <button
            type="button"
            onClick={() => setChunkReaderAutoPlay(!chunkReaderAutoPlay)}
            aria-pressed={!!chunkReaderAutoPlay}
            aria-label={chunkReaderAutoPlay ? safeT(t, "common.pause", "Pause") : safeT(t, "common.auto_play", "Auto play")}
            className={`min-h-11 min-w-11 px-2 py-1 text-xs font-bold rounded-full transition-all motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 ${chunkReaderAutoPlay ? 'bg-emerald-700 text-white' : neutralBtnClass}`}
            title={(chunkReaderAutoPlay ? safeT(t, 'common.pause', 'Pause') : safeT(t, 'common.auto_play', 'Auto')) + (" " + safeT(t, "immersive_reader.ui.space_esc_exits_enter_skips_typewriter", "(Space) · Esc exits · Enter skips typewriter reveal"))}
          >
            {chunkReaderAutoPlay ? <Pause size={12} aria-hidden="true" className="inline" /> : <Play size={12} aria-hidden="true" className="inline" />}
          </button>
          <div className="flex items-center gap-1">
            <span className={`text-xs ${sectionHeadingClass}`} aria-hidden="true">1s</span>
            <input
              type="range"
              min="1000"
              max="8000"
              step="500"
              value={chunkReaderSpeed}
              aria-valuetext={safeT(t, "immersive_reader.ui.seconds_per_sentence", "{v1} seconds per sentence", { v1: (chunkReaderSpeed / 1000).toFixed(1) })}
              onChange={(e) => setChunkReaderSpeed(parseInt(e.target.value, 10))}
              disabled={!!chunkReaderReadAlong}
              className={`w-16 h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-emerald-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 ${chunkReaderReadAlong ? 'opacity-30' : ''}`}
              title={chunkReaderReadAlong ? safeT(t, "immersive_reader.ui.disabled_while_read_along_is_on", "Disabled while Sync audio is on — audio length drives the pace") : safeT(t, 'immersive.seconds_short', "{seconds}s", { seconds: (chunkReaderSpeed / 1000).toFixed(1) })}
              aria-label={safeT(t, 'immersive.speed', 'Chunk speed')}
            />
            <span className={`text-xs tabular-nums ${sectionHeadingClass}`}>{safeT(t, 'immersive.seconds_short', "{seconds}s", { seconds: (chunkReaderSpeed / 1000).toFixed(1) })}</span>
          </div>
          {onToggleChunkReaderReadAlong && (
            <>
              <div className={`h-4 w-px ${isDarkToolbar ? 'bg-slate-700' : isHighContrastToolbar ? 'bg-yellow-400' : 'bg-slate-200'}`} aria-hidden="true" />
              <button
                type="button"
                onClick={onToggleChunkReaderReadAlong}
                aria-pressed={!!chunkReaderReadAlong}
                title={chunkReaderReadAlong ? safeT(t, "immersive_reader.ui.read_along_off_return_to_timer", "Sync audio OFF: return to timer-based advance") : safeT(t, "immersive_reader.ui.read_along_on_play_each_sentence", "Sync audio ON: play each sentence with a colored gradient that sweeps across the text in sync with the audio")}
                className={`min-h-11 inline-flex items-center gap-1 px-3 py-1 text-xs font-bold rounded-full transition-all motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-600 focus-visible:ring-offset-2 ${chunkReaderReadAlong ? 'bg-fuchsia-600 text-white shadow-sm' : neutralBtnClass}`}
                data-help-key="immersive_chunk_read_along"
              >
                <Volume2 size={12} aria-hidden="true" className="inline" /> {safeT(t, 'immersive.sync_audio', safeT(t, 'immersive.read_along', 'Sync audio'))}
              </button>
            </>
          )}
          {setChunkReaderMood && (
            <>
              <div className={`h-4 w-px ${isDarkToolbar ? 'bg-slate-700' : isHighContrastToolbar ? 'bg-yellow-400' : 'bg-slate-200'}`} aria-hidden="true" />
              <label className="flex items-center gap-1">
                <span className={`text-xs font-bold uppercase tracking-wider ${sectionHeadingClass}`}>{safeT(t, 'immersive.reveal_style', 'Reveal style')}</span>
                <select
                  aria-label={safeT(t, 'immersive.chunk_mood', 'Sentence reveal style')}
                  value={chunkReaderMood || 'highlight'}
                  onChange={e => setChunkReaderMood(e.target.value)}
                  title={safeT(t, 'immersive.chunk_mood_tooltip', 'Reveal animation for active sentence · Enter skips typewriter reveal')}
                  className={`min-h-11 text-xs font-bold rounded-full px-3 py-1 border cursor-pointer ${isHighContrastToolbar ? 'bg-black text-yellow-300 border-yellow-400' : isDarkToolbar ? 'bg-slate-800 text-slate-100 border-slate-600' : 'border-slate-300 bg-slate-100 text-slate-700 hover:bg-slate-200'}`}
                  data-help-key="immersive_chunk_mood"
                >
                  <option value="highlight">{safeT(t, "immersive_reader.ui.sweep", "✨ Sweep")}</option>
                  <option value="typewriter">{safeT(t, "immersive_reader.ui.typewriter", "⌨️ Typewriter")}</option>
                  <option value="popin">{safeT(t, "immersive_reader.ui.pop_in", "🎈 Pop-In")}</option>
                  <option value="pulse">{safeT(t, "immersive_reader.ui.pulse", "💗 Pulse")}</option>
                </select>
              </label>
            </>
          )}
          {typeof onToggleChunkReader === 'function' && (
            <button
              type="button"
              onClick={onToggleChunkReader}
              className={`ms-auto min-h-11 inline-flex items-center gap-1 px-3 py-1 text-xs font-bold rounded-full transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 ${neutralBtnClass}`}
            >
              {safeT(t, 'immersive.mode_full_page', 'Full page')}
            </button>
          )}
          <span data-immersive-stepper-hint className={`hidden xl:inline text-xs ${cardDescClass}`}>
            {safeT(t, 'immersive.stepper_shortcuts_hint', '← → step · Space auto-play · Enter skip · Esc exits')}
          </span>
        </div>
      )}

      {/* Contextual Grammar color key (shown when 1+ POS highlights are active and Word & grammar is closed) */}
      {openMenu !== 'aids' && (settings.showNouns || settings.showVerbs || settings.showAdjectives || settings.showAdverbs) && (() => {
        const legendItems = [
          settings.showNouns && { key: 'noun', label: safeT(t, 'immersive.nouns', 'Nouns'), dot: 'bg-blue-600', chip: isHighContrastToolbar ? 'border-yellow-400 bg-black text-yellow-300' : isDarkToolbar ? 'border-blue-400/60 bg-blue-950 text-blue-100' : 'border-blue-300 bg-blue-50 text-blue-900' },
          settings.showVerbs && { key: 'verb', label: safeT(t, 'immersive.verbs', 'Verbs'), dot: 'bg-red-600', chip: isHighContrastToolbar ? 'border-yellow-400 bg-black text-yellow-300' : isDarkToolbar ? 'border-red-400/60 bg-red-950 text-red-100' : 'border-red-300 bg-red-50 text-red-900' },
          settings.showAdjectives && { key: 'adj', label: safeT(t, 'immersive.adjectives', 'Adjectives'), dot: 'bg-green-600', chip: isHighContrastToolbar ? 'border-yellow-400 bg-black text-yellow-300' : isDarkToolbar ? 'border-green-400/60 bg-green-950 text-green-100' : 'border-green-300 bg-green-50 text-green-900' },
          settings.showAdverbs && { key: 'adv', label: safeT(t, 'immersive.adverbs', 'Adverbs'), dot: 'bg-purple-600', chip: isHighContrastToolbar ? 'border-yellow-400 bg-black text-yellow-300' : isDarkToolbar ? 'border-purple-400/60 bg-purple-950 text-purple-100' : 'border-purple-300 bg-purple-50 text-purple-900' },
        ].filter(Boolean);
        return (
          <div data-immersive-grammar-legend role="group" aria-label={safeT(t, 'immersive.grammar_key', 'Grammar color key')} className={`mt-2 pt-2 border-t ${panelDividerClass} flex flex-wrap items-center gap-1.5`}>
            <span className={`text-xs font-bold uppercase tracking-wider me-1 ${sectionHeadingClass}`}>{safeT(t, 'immersive.grammar_key', 'Grammar key')}</span>
            {legendItems.map(item => (
              <span key={item.key} data-grammar-legend-item={item.key} className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-bold ${item.chip}`}>
                <span aria-hidden="true" className={`inline-block h-2.5 w-2.5 rounded-full ${item.dot}`} />
                <span>{item.label}</span>
              </span>
            ))}
          </div>
        );
      })()}
    </div>
  );
});

// Back-compat aliases for FocusReaderOverlay are published at the bottom of
// this module under the old window.AlloModules names (SpeedReaderOverlay,
// BionicChunkReader). No local aliases are needed because nothing inside this
// file references the old names directly.

// ============================================================================
// PerspectiveCrawlOverlay — cinematic upward-receding scroll (the "crawl")
// Text starts at the bottom, scrolls up, tilts away from the reader as it
// travels into the distance. Dramatic long-form reading mode.
// ============================================================================
// Read storage at the write boundary so remounts and StrictMode replay do not
// rewrite the same preference. No in-memory copy can outlive another writer.
function writeCrawlPreference(key, value) {
    try { if (localStorage.getItem(key) !== value) localStorage.setItem(key, value); } catch (_) {}
}

// Pending callbacks belong to this overlay session, including watchdog races.
function useImmersiveTimeouts() {
    const pending = useRef(new Map());
    const cancel = useCallback(id => { clearTimeout(id); pending.current.delete(id); }, []);
    const clear = useCallback(() => {
        const callbacks = [...pending.current.entries()]; pending.current.clear();
        callbacks.forEach(([id, onCancel]) => { clearTimeout(id); if (onCancel) onCancel(); });
    }, []);
    const schedule = useCallback((callback, delay, onCancel) => {
        const id = setTimeout(() => { pending.current.delete(id); callback(); }, delay);
        pending.current.set(id, onCancel); return id;
    }, []);
    useEffect(() => clear, [clear]);
    return useMemo(() => ({ schedule, cancel, clear }), [schedule, cancel, clear]);
}

const PerspectiveCrawlOverlay = React.memo(({ text, language, fontFamily, wideText, onClose, isOpen }) => {
    const { t } = useContext(LanguageContext);
    const crawlSingleKeys = useReaderSingleKeys(isOpen);
    const dialogRef = useOverlayDialogFocus(isOpen);
    const isRtlPassage = useMemo(() => _isRtlText(text, language), [text, language]);
    const paragraphs = useMemo(() => isOpen
        ? _cleanImmersiveSourceText(text, true).split(/\n{2,}/).map(s => s.trim()).filter(Boolean)
        : [], [isOpen, text]);
    // Persist user's preferred speed / palette / ambient across sessions so each
    // open doesn't reset to defaults. Direct localStorage with try/catch — same
    // lightweight pattern used elsewhere (no safeGetItem dep needed).
    const [speedPxPerSec, setSpeedPxPerSec] = useState(() => {
        try { const v = parseInt(localStorage.getItem('allo_crawl_speed'), 10); return (v >= 10 && v <= 140) ? v : 70; } catch { return 70; }
    });
    useEffect(() => { writeCrawlPreference('allo_crawl_speed', String(speedPxPerSec)); }, [speedPxPerSec]);
    // User-adjustable text scale (80%–180%, default 100%). Saved lazily on user
    // change so opening the overlay never adds extra storage writes on mount.
    const [crawlSize, setCrawlSize] = useState(() => {
        try { const v = parseInt(localStorage.getItem('allo_crawl_size'), 10); return (v >= 80 && v <= 180) ? v : 100; } catch { return 100; }
    });
    const updateCrawlSize = useCallback((nextOrUpdater) => {
        setCrawlSize(prev => {
            const raw = typeof nextOrUpdater === 'function' ? nextOrUpdater(prev) : nextOrUpdater;
            const clamped = Math.max(80, Math.min(180, Math.round(Number(raw) || 100)));
            writeCrawlPreference('allo_crawl_size', String(clamped));
            return clamped;
        });
    }, []);
    const [flatMode, setFlatMode] = useState(() => {
        try { return localStorage.getItem('allo_crawl_flat') === '1'; } catch { return false; }
    });
    const [crawlAnnouncement, setCrawlAnnouncement] = useState('');
    const crawlAnnounceTimerRef = useRef(null);
    const announceCrawl = useCallback((msg) => {
        setCrawlAnnouncement(msg);
        if (crawlAnnounceTimerRef.current) clearTimeout(crawlAnnounceTimerRef.current);
        crawlAnnounceTimerRef.current = setTimeout(() => setCrawlAnnouncement(''), 2000);
    }, []);
    useEffect(() => () => { if (crawlAnnounceTimerRef.current) clearTimeout(crawlAnnounceTimerRef.current); }, []);
    const toggleFlatMode = useCallback(() => {
        setFlatMode(prev => {
            const next = !prev;
            writeCrawlPreference('allo_crawl_flat', next ? '1' : '0');
            announceCrawl(next ? readerCue('immersive.flat_view', "Flat teleprompter view") : readerCue('immersive.tilt_view', "3D tilt view"));
            return next;
        });
    }, [announceCrawl]);
    const [isPlaying, setIsPlaying] = useState(() => isOpen && !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
    const [translateY, setTranslateY] = useState(0); // negative = scrolled up — used for render only
    const [palette, setPalette] = useState(() => {
        try { const v = localStorage.getItem('allo_crawl_palette'); return ['gold', 'teal', 'paper'].includes(v) ? v : 'gold'; } catch { return 'gold'; }
    }); // 'gold' | 'teal' | 'paper'
    useEffect(() => { writeCrawlPreference('allo_crawl_palette', palette); }, [palette]);
    const [finished, setFinished] = useState(false);
    // Ambient pad defaults OFF — clicking "Cinematic Crawl" counts as a user
    // gesture, so the AudioContext would otherwise start playing immediately and
    // surprise users who didn't expect audio. Users who want it can press M or
    // click ♪; their preference persists across sessions.
    const [ambientOn, setAmbientOn] = useState(() => {
        try { return localStorage.getItem('allo_crawl_ambient') === '1'; } catch { return false; }
    });
    useEffect(() => { writeCrawlPreference('allo_crawl_ambient', ambientOn ? '1' : '0'); }, [ambientOn]);
    const [progressPct, setProgressPct] = useState(0);
    const palettes = {
        gold: { bg: '#000000', text: '#fde047', accent: '#facc15' },
        teal: { bg: '#061629', text: '#67e8f9', accent: '#22d3ee' },
        paper: { bg: '#111827', text: '#f9fafb', accent: '#e5e7eb' }
    };
    const p = palettes[palette] || palettes.gold;
    const viewportRef = useRef(null);
    const textRef = useRef(null);
    const rafRef = useRef(null);
    const lastTsRef = useRef(null);
    // Mirror translateY in a ref so the RAF loop can read/write it without
    // re-triggering the effect every frame (the previous implementation listed
    // translateY in the effect deps, which tore down and re-scheduled RAF on
    // every tick — visible perf cost on long documents).
    const translateYRef = useRef(0);
    // Web Audio nodes for the ambient pad (detuned sines + low-pass). Built
    // lazily on first open so construction doesn't run for users who never
    // launch the Crawl.
    const audioCtxRef = useRef(null);
    const audioNodesRef = useRef(null);
    const resetCrawl = useCallback(() => {
        translateYRef.current = 0;
        setTranslateY(0);
        setFinished(false);
        setProgressPct(0);
        lastTsRef.current = null;
    }, []);
    const togglePlay = useCallback(() => {
        if (finished) { resetCrawl(); setIsPlaying(true); }
        else setIsPlaying(pl => !pl);
    }, [finished, resetCrawl]);
    const nudgeCrawl = useCallback((deltaPx) => {
        const vh = viewportRef.current ? viewportRef.current.clientHeight : 600;
        const th = textRef.current ? textRef.current.clientHeight : 0;
        const limit = th > 0 ? (th + Math.round(vh * 0.72)) : 100000;
        const nextY = Math.max(-limit, Math.min(0, translateYRef.current + deltaPx));
        translateYRef.current = nextY;
        setTranslateY(nextY);
        if (nextY > -limit) setFinished(false);
        if (th > 0) setProgressPct(Math.max(0, Math.min(100, (-nextY / limit) * 100)));
    }, []);
    const seekCrawlRatio = useCallback((ratio) => {
        const clamped = Math.max(0, Math.min(1, ratio));
        const vh = viewportRef.current ? viewportRef.current.clientHeight : 600;
        const th = textRef.current ? textRef.current.clientHeight : 400;
        const limit = Math.max(1, th + Math.round(vh * 0.72));
        const nextY = -clamped * limit;
        translateYRef.current = nextY;
        setTranslateY(nextY);
        setFinished(clamped >= 0.999);
        setProgressPct(clamped * 100);
        announceCrawl(readerCue('immersive_reader.ui.complete', "{v1}% complete", { v1: Math.round(clamped * 100) }));
    }, [announceCrawl]);
    const seekCrawlProgress = useCallback((e) => {
        if (!e || !e.currentTarget) return;
        const rect = e.currentTarget.getBoundingClientRect();
        if (!rect || rect.width <= 0) return;
        const rawRatio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
        const isRtl = typeof window !== 'undefined' && window.getComputedStyle && window.getComputedStyle(e.currentTarget).direction === 'rtl';
        seekCrawlRatio(isRtl ? (1 - rawRatio) : rawRatio);
    }, [seekCrawlRatio]);
    const handleCrawlProgressKeyDown = useCallback((e) => {
        const isRtl = typeof window !== 'undefined' && window.getComputedStyle && e.currentTarget && window.getComputedStyle(e.currentTarget).direction === 'rtl';
        const fwd = isRtl ? 'ArrowLeft' : 'ArrowRight';
        const back = isRtl ? 'ArrowRight' : 'ArrowLeft';
        const vh = viewportRef.current ? viewportRef.current.clientHeight : 600;
        const th = textRef.current ? textRef.current.clientHeight : 400;
        const limit = Math.max(1, th + Math.round(vh * 0.72));
        const curRatio = Math.max(0, Math.min(1, -translateYRef.current / limit));
        let next = null;
        if (e.key === fwd || e.key === 'ArrowDown') next = curRatio + 0.05;
        else if (e.key === back || e.key === 'ArrowUp') next = curRatio - 0.05;
        else if (e.key === 'PageDown') next = curRatio + 0.15;
        else if (e.key === 'PageUp') next = curRatio - 0.15;
        else if (e.key === 'Home') next = 0;
        else if (e.key === 'End') next = 1;
        if (next === null) return;
        e.preventDefault();
        e.stopPropagation();
        if (e.nativeEvent && typeof e.nativeEvent.stopPropagation === 'function') e.nativeEvent.stopPropagation();
        seekCrawlRatio(next);
    }, [seekCrawlRatio]);

    useEffect(() => {
        if (!isOpen) { setIsPlaying(false); return; }
        resetCrawl();
        setIsPlaying(!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
    }, [isOpen, text, resetCrawl]);

    useEffect(() => {
        if (!isOpen || !window.matchMedia) return;
        const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
        let active = true;
        const pauseForReducedMotion = event => {
            if (active && event.matches) setIsPlaying(false);
        };
        // Pause on a new accessibility preference; only an explicit action resumes.
        const modern = typeof preference.addEventListener === 'function' && typeof preference.removeEventListener === 'function';
        if (modern) preference.addEventListener('change', pauseForReducedMotion);
        else preference.addListener?.(pauseForReducedMotion);
        pauseForReducedMotion(preference);
        return () => {
            active = false;
            if (modern) preference.removeEventListener?.('change', pauseForReducedMotion);
            else preference.removeListener?.(pauseForReducedMotion);
        };
    }, [isOpen]);

    useEffect(() => {
        if (!isOpen || !isPlaying) { lastTsRef.current = null; return; }
        const step = (ts) => {
            if (lastTsRef.current == null) lastTsRef.current = ts;
            const dt = Math.min(100, ts - lastTsRef.current) / 1000;
            lastTsRef.current = ts;
            const nextY = translateYRef.current - dt * speedPxPerSec;
            translateYRef.current = nextY;
            setTranslateY(nextY);
            const vh = viewportRef.current ? viewportRef.current.clientHeight : 600;
            const th = textRef.current ? textRef.current.clientHeight : 0;
            if (th > 0) {
                const total = th + Math.round(vh * 0.72);
                setProgressPct(Math.min(100, (-nextY / total) * 100));
                if (nextY < -total) {
                    setIsPlaying(false);
                    setFinished(true);
                    setProgressPct(100);
                    return;
                }
            }
            rafRef.current = requestAnimationFrame(step);
        };
        rafRef.current = requestAnimationFrame(step);
        return () => {
            if (rafRef.current) cancelAnimationFrame(rafRef.current);
            lastTsRef.current = null;
        };
    }, [isOpen, isPlaying, speedPxPerSec]);

    // Ambient pad — 3 detuned sines through a low-pass filter, routed to a
    // gain node we can ramp to zero on pause / close for a smooth fade.
    // Built lazily on first "play while isOpen" so we don't synthesize audio
    // nodes for users who never open the Crawl.
    useEffect(() => {
        const isGloballyMuted = (() => {
            try {
                if (typeof window === 'undefined') return false;
                return typeof window.__alloIsGlobalMuted === 'function' ? !!window.__alloIsGlobalMuted() : !!window._alloGlobalMute;
            } catch (_) { return false; }
        })();
        if (!isOpen || !ambientOn || !isPlaying || isGloballyMuted) {
            // fade out
            if (audioNodesRef.current) {
                try {
                    const { gain, ctx } = audioNodesRef.current;
                    gain.gain.cancelScheduledValues(ctx.currentTime);
                    gain.gain.setTargetAtTime(0, ctx.currentTime, 0.4);
                } catch (e) {}
            }
            return;
        }
        try {
            if (!audioCtxRef.current) {
                const Ctx = window.AudioContext || window.webkitAudioContext;
                if (!Ctx) return;
                audioCtxRef.current = new Ctx();
            }
            const ctx = audioCtxRef.current;
            if (ctx.state === 'suspended') { try { ctx.resume(); } catch (e) {} }
            if (!audioNodesRef.current) {
                const gain = ctx.createGain();
                gain.gain.value = 0;
                const lp = ctx.createBiquadFilter();
                lp.type = 'lowpass';
                lp.frequency.value = 600;
                lp.Q.value = 0.5;
                // Three quiet sines at fifths — harmonically consonant, not melodic.
                const freqs = [110, 164.81, 220]; // A2, E3, A3
                const oscs = freqs.map((f, i) => {
                    const o = ctx.createOscillator();
                    o.type = i === 1 ? 'triangle' : 'sine';
                    o.frequency.value = f;
                    // Subtle detune gives it a breathing pad quality.
                    o.detune.value = (i - 1) * 6;
                    o.connect(gain);
                    o.start();
                    return o;
                });
                gain.connect(lp);
                lp.connect(ctx.destination);
                audioNodesRef.current = { ctx, gain, lp, oscs };
            }
            const { gain, ctx: c2 } = audioNodesRef.current;
            gain.gain.cancelScheduledValues(c2.currentTime);
            gain.gain.setTargetAtTime(0.06, c2.currentTime, 0.8);
        } catch (e) {
            // Audio blocked (no gesture yet, or autoplay restriction). Non-fatal.
        }
    }, [isOpen, isPlaying, ambientOn]);

    // Tear audio all the way down when the overlay closes, so no nodes linger.
    useEffect(() => {
        return () => {
            try {
                if (audioNodesRef.current) {
                    const { oscs } = audioNodesRef.current;
                    oscs.forEach(o => { try { o.stop(); } catch (e) {} });
                    audioNodesRef.current = null;
                }
                if (audioCtxRef.current) {
                    try { audioCtxRef.current.close(); } catch (e) {}
                    audioCtxRef.current = null;
                }
            } catch (e) {}
        };
    }, [isOpen]);

    useEffect(() => {
        if (!isOpen) return;
        const handler = (e) => {
            if (!isTopOverlayTrap(dialogRef.current)) return;
            if (e.target?.closest?.('[data-allo-reading-settings]')) return;
            if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || isImeComposing(e)) return;
            if (e.key !== 'Escape' && isInteractiveShortcutTarget(e.target)) return;
            if (e.code === 'Space') { e.preventDefault(); togglePlay(); }
            else if (e.key === 'Escape') {
                try { if (e.target?.matches?.('select:open')) return; } catch (_) {}
                const openDetails = e.target?.closest?.('details[open]');
                if (openDetails && dialogRef.current?.contains(openDetails)) {
                    e.preventDefault(); e.stopPropagation();
                    openDetails.open = false;
                    openDetails.querySelector(':scope > summary')?.focus({ preventScroll: true });
                    return;
                }
                e.preventDefault(); e.stopPropagation(); onClose();
            }
            else if (['r', 'R', 'm', 'M', 'f', 'F', '[', ']', '0'].includes(e.key) && !crawlSingleKeys) return;
            else if (e.key === 'r' || e.key === 'R') { resetCrawl(); setIsPlaying(true); announceCrawl(readerCue('immersive.crawl_restarted', "Teleprompter restarted")); }
            else if (e.key === 'm' || e.key === 'M') setAmbientOn(a => { const next = !a; announceCrawl(next ? readerCue('immersive.pad_on', "Ambient pad on") : readerCue('immersive.pad_muted', "Ambient pad muted")); return next; });
            else if (e.key === '+' || e.key === '=') { e.preventDefault(); updateCrawlSize(s => { const next = Math.min(180, s + 10); announceCrawl(readerCue('immersive.text_percent', "Text size {percent}%", { percent: next })); return next; }); }
            else if (e.key === '-' || e.key === '_') { e.preventDefault(); updateCrawlSize(s => { const next = Math.max(80, s - 10); announceCrawl(readerCue('immersive.text_percent', "Text size {percent}%", { percent: next })); return next; }); }
            else if (e.key === '0') { e.preventDefault(); updateCrawlSize(100); announceCrawl(readerCue('immersive.text_percent', "Text size {percent}%", { percent: 100 })); }
            else if (e.key === '[') { e.preventDefault(); setSpeedPxPerSec(s => { const next = Math.max(10, s - 10); announceCrawl(readerCue('immersive_reader.ui.pixels_per_second', "{v1} pixels per second", { v1: next })); return next; }); }
            else if (e.key === ']') { e.preventDefault(); setSpeedPxPerSec(s => { const next = Math.min(140, s + 10); announceCrawl(readerCue('immersive_reader.ui.pixels_per_second', "{v1} pixels per second", { v1: next })); return next; }); }
            else if (e.key === 'f' || e.key === 'F') { e.preventDefault(); toggleFlatMode(); }
            else if (e.code === 'ArrowUp') { e.preventDefault(); nudgeCrawl(90); }
            else if (e.code === 'ArrowDown') { e.preventDefault(); nudgeCrawl(-90); }
            else if (e.code === 'PageUp') {
                e.preventDefault();
                const limit = Math.max(1, (textRef.current ? textRef.current.clientHeight : 400) + Math.round((viewportRef.current ? viewportRef.current.clientHeight : 600) * 0.72));
                seekCrawlRatio((-translateYRef.current / limit) - 0.15);
            } else if (e.code === 'PageDown') {
                e.preventDefault();
                const limit = Math.max(1, (textRef.current ? textRef.current.clientHeight : 400) + Math.round((viewportRef.current ? viewportRef.current.clientHeight : 600) * 0.72));
                seekCrawlRatio((-translateYRef.current / limit) + 0.15);
            } else if (e.code === 'Home') { e.preventDefault(); seekCrawlRatio(0); }
            else if (e.code === 'End') { e.preventDefault(); seekCrawlRatio(1); }
        };
        window.addEventListener('keydown', handler);
        return () => window.removeEventListener('keydown', handler);
    }, [isOpen, onClose, resetCrawl, togglePlay, updateCrawlSize, toggleFlatMode, nudgeCrawl, seekCrawlRatio, announceCrawl, crawlSingleKeys]);

    const crawlTouchRef = useRef(null);
    const crawlDraggedRef = useRef(false);

    if (!isOpen) return null;

    const staticPreview = !isPlaying && translateY === 0;
    const activeCrawlFont = _resolveReaderFont(fontFamily);
    const activeCrawlWideText = typeof wideText === 'boolean' ? wideText : _readSavedWideText();
    const crawlTimeLeft = (() => {
        if (finished) return '';
        const vh = viewportRef.current ? viewportRef.current.clientHeight : 0;
        const th = textRef.current ? textRef.current.clientHeight : 0;
        if (th > 0 && vh > 0) {
            const remPx = Math.max(0, (th + Math.round(vh * 0.72)) - Math.max(0, -translateY));
            const secs = Math.max(1, Math.round(remPx / Math.max(10, speedPxPerSec)));
      return formatReaderTime(secs, t);
        }
        const totalWords = segmentFocusWords(paragraphs.join(' '), language).length;
        const remFrac = Math.max(0, 1 - (Math.max(0, Math.min(100, progressPct)) / 100));
        return _formatRemainingTime(Math.round(totalWords * remFrac), Math.max(80, Math.round(speedPxPerSec * 2.6)), t);
    })();

    return (
        <div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="perspective-crawl-dialog-title" tabIndex={-1} data-immersive-reader="true" data-immersive-theme-tone="dark" data-help-key="perspective_crawl_overlay_panel" className="fixed inset-0 z-[300] flex flex-col" style={{ backgroundColor: p.bg, color: p.text }}>
            <a href="#perspective-crawl-stage" onClick={(e) => { e.preventDefault(); const el = document.getElementById('perspective-crawl-stage'); if (el) el.focus(); }} className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-1/2 focus:-translate-x-1/2 focus:z-[350] focus:px-3 focus:py-2 focus:rounded-lg focus:bg-indigo-700 focus:text-white focus:font-bold focus:text-xs">{safeT(t, 'immersive.skip_to_reading', 'Skip to reading')}</a>
            <div className="p-4 flex justify-between items-center gap-3 flex-wrap backdrop-blur-sm" style={{ background: 'rgba(0,0,0,0.55)' }}>
                <div className="flex items-center gap-3">
                    <button type="button" data-help-key="perspective_crawl_exit_btn" onClick={onClose} aria-label={safeT(t, 'common.back', 'Back')} className="min-h-11 min-w-11 inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-full transition-colors motion-reduce:transition-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2" style={{ color: p.text }}>
                        <ArrowLeft size={20} aria-hidden="true" />
                        <span className="hidden sm:inline text-xs font-bold">{safeT(t, 'common.back', 'Back')}</span>
                    </button>
                    <h2 id="perspective-crawl-dialog-title" className="font-bold text-base">{safeT(t, 'immersive.teleprompter', 'Teleprompter')}</h2>
                    {crawlTimeLeft && <span data-crawl-time-left="" className="text-xs font-mono" style={{ opacity: 0.82 }}>{crawlTimeLeft}</span>}
                </div>
                <div className="flex items-center gap-3 text-sm font-bold flex-wrap">
                    <label className="flex items-center gap-2">
                        <span style={{ opacity: 0.88 }}>{safeT(t, 'common.speed', 'Speed')}</span>
                        <input data-help-key="perspective_crawl_speed_control" aria-label={safeT(t, 'immersive.teleprompter_speed_aria', 'Teleprompter speed')} aria-valuetext={safeT(t, "immersive_reader.ui.pixels_per_second", "{v1} pixels per second", { v1: speedPxPerSec })} type="range" min="10" max="140" value={speedPxPerSec} onChange={e => setSpeedPxPerSec(parseInt(e.target.value))} className="w-24 accent-yellow-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2" />
                        <span className="font-mono min-w-16 text-end">{safeT(t, 'immersive.pixels_short', "{speed} px/s", { speed: speedPxPerSec })}</span>
                    </label>
                    <label className="flex items-center gap-2">
                        <span style={{ opacity: 0.88 }}>{safeT(t, 'settings.text.size', 'Size')}</span>
                        <input data-help-key="perspective_crawl_size_control" data-crawl-size-control="" aria-label={safeT(t, 'immersive.text_size', 'Text size')} aria-valuetext={`${crawlSize}%`} type="range" min="80" max="180" step="10" value={crawlSize} onChange={e => updateCrawlSize(parseInt(e.target.value, 10))} className="w-24 accent-yellow-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2" />
                        <span className="font-mono w-12 text-end" data-crawl-size-out="">{crawlSize}%</span>
                    </label>
                    <label className="flex items-center gap-2">
                        <span style={{ opacity: 0.88 }}>{safeT(t, 'immersive.palette_label', 'Palette')}</span>
                        <select data-help-key="perspective_crawl_palette_select" aria-label={safeT(t, 'a11y.fab_open_palette', 'Color palette')} value={palette} onChange={e => setPalette(e.target.value)} className="min-h-11 text-sm rounded px-2 py-1 border focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2" style={{ borderColor: p.text, background: p.bg, color: p.text }}>
                            <option value="gold">{safeT(t, "immersive_reader.ui.golden", "Golden")}</option>
                            <option value="teal">{safeT(t, "immersive_reader.ui.aqua", "Aqua")}</option>
                            <option value="paper">{safeT(t, "immersive_reader.ui.paper", "Paper")}</option>
                        </select>
                    </label>
                    <button type="button"
                        data-crawl-flat-toggle=""
                        onClick={toggleFlatMode}
                        aria-pressed={flatMode}
                        title={flatMode ? safeT(t, 'immersive.flat_hint', "Flat teleprompter view (no 3D tilt) — click for 3D tilt") : safeT(t, 'immersive.tilt_hint', "3D tilt view — click for flat teleprompter view")}
                        className="min-h-11 px-3 py-1 rounded text-sm transition-colors motion-reduce:transition-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                        style={{ background: flatMode ? p.text + '33' : p.text + '22', color: p.text }}
                    >
                        {flatMode ? safeT(t, 'immersive.crawl_flat', 'Flat') : safeT(t, 'immersive.crawl_3d', '3D Tilt')}
                    </button>
                    <button type="button"
                        data-help-key="perspective_crawl_ambient_toggle"
                        onClick={() => setAmbientOn(a => !a)}
                        aria-pressed={ambientOn}
                        aria-label={ambientOn ? safeT(t, 'a11y.mute_ambient_pad', 'Mute ambient pad') : safeT(t, 'a11y.unmute_ambient_pad', 'Unmute ambient pad')}
                        title={!crawlSingleKeys ? (ambientOn ? safeT(t, 'immersive.pad_on', "Ambient pad on") : safeT(t, 'immersive.pad_muted', "Ambient pad muted"))
                           : ambientOn ? safeT(t, "immersive_reader.ui.ambient_pad_on_m_to_toggle", "Ambient pad on (M to toggle)") : safeT(t, "immersive_reader.ui.ambient_pad_muted_m_to_toggle", "Ambient pad muted (M to toggle)")}
                        className="min-h-11 min-w-11 px-3 py-1 rounded text-sm transition-colors motion-reduce:transition-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                        style={{ background: p.text + '22', color: p.text, opacity: ambientOn ? 1 : 0.85 }}
                    >
                        <span aria-hidden="true">{ambientOn ? '♪ ' : '♪̸ '}</span><span data-crawl-ambient-state={ambientOn ? 'on' : 'off'}>{ambientOn ? safeT(t, 'common.on', 'On') : safeT(t, 'common.off', 'Off')}</span>
                    </button>
                    <button type="button" data-help-key="perspective_crawl_play_pause_btn" onClick={togglePlay} aria-label={isPlaying ? safeT(t, "immersive_reader.ui.pause", "Pause") : safeT(t, "immersive_reader.ui.play", "Play")} className="min-h-11 min-w-11 inline-flex items-center justify-center px-3 py-1 rounded transition-colors motion-reduce:transition-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2" style={{ background: p.text + '22', color: p.text }}>
                        {isPlaying ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
                    </button>
                    <button type="button" data-help-key="perspective_crawl_restart_btn" onClick={() => { resetCrawl(); setIsPlaying(true); }} aria-label={safeT(t, 'immersive.restart_teleprompter', 'Restart teleprompter')} className="min-h-11 px-3 py-1 rounded text-sm transition-colors motion-reduce:transition-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2" style={{ background: p.text + '22', color: p.text }}>
                        <span aria-hidden="true">↺ </span>{safeT(t, 'common.activity_controls.restart', 'Restart')}
                    </button>
                </div>
            </div>
            <div data-crawl-reader-status="" role="status" aria-live="polite" aria-atomic="true" className="sr-only">{readerCueText(t, crawlAnnouncement)}</div>
            <div
                id="perspective-crawl-stage"
                ref={viewportRef}
                onClick={() => { if (crawlDraggedRef.current) { crawlDraggedRef.current = false; return; } togglePlay(); }}
                onWheel={(e) => { if (!staticPreview && Math.abs(e.deltaY) > 0) { e.preventDefault(); nudgeCrawl(-e.deltaY * 0.75); } }}
                onTouchStart={(e) => { if (staticPreview) return; const pt = e.touches && e.touches[0]; if (pt) { crawlTouchRef.current = { y: pt.clientY, total: 0 }; crawlDraggedRef.current = false; } }}
                onTouchMove={(e) => { const st = crawlTouchRef.current; const pt = e.touches && e.touches[0]; if (!st || !pt || staticPreview) return; const dy = pt.clientY - st.y; st.y = pt.clientY; st.total += Math.abs(dy); if (st.total > 10) crawlDraggedRef.current = true; nudgeCrawl(dy); }}
                onTouchEnd={() => { crawlTouchRef.current = null; if (crawlDraggedRef.current) setTimeout(() => { crawlDraggedRef.current = false; }, 350); }}
                className={"flex-1 min-h-0 relative cursor-pointer " + (staticPreview ? "overflow-auto" : "overflow-hidden select-none")}
                style={{ perspective: flatMode ? 'none' : '820px', perspectiveOrigin: '50% 100%' }}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => { if (e.ctrlKey || e.metaKey || e.altKey || isImeComposing(e)) return; if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); togglePlay(); } }}
                aria-pressed={isPlaying} aria-label={isPlaying ? safeT(t, 'immersive.pause_teleprompter', 'Pause teleprompter') : safeT(t, 'immersive.play_teleprompter', 'Play teleprompter')}
            >
                {/* Starfield backdrop — three layered box-shadow dot fields drifting at
                    different rates for parallax. Rendered behind the text so we get a
                    sense of travelling through space without needing any image assets. */}
                <div className="absolute inset-0 pointer-events-none" style={{
                    backgroundImage: `radial-gradient(circle at 20% 30%, ${p.accent}22 0 1px, transparent 2px), radial-gradient(circle at 70% 20%, ${p.accent}1a 0 1px, transparent 2px), radial-gradient(circle at 85% 80%, ${p.accent}33 0 1px, transparent 2.5px), radial-gradient(circle at 15% 75%, ${p.accent}22 0 1px, transparent 2px), radial-gradient(circle at 40% 60%, ${p.accent}1a 0 1px, transparent 2px)`,
                    backgroundSize: '3px 3px, 5px 5px, 7px 7px, 4px 4px, 6px 6px',
                    backgroundPosition: `0 ${translateY * 0.08}px, 0 ${translateY * 0.12}px, 0 ${translateY * 0.18}px, 0 ${translateY * 0.05}px, 0 ${translateY * 0.1}px`,
                    opacity: 0.6,
                    willChange: 'background-position'
                }} />
                <div className="absolute inset-0 pointer-events-none" style={{
                    background: `radial-gradient(ellipse at 50% 100%, ${p.accent}14 0%, transparent 60%)`
                }} />
                {/* Viewport-sized 3D tilt plane: tilting the viewport plane instead of the
                    multi-thousand-pixel slab keeps every visible line safely in front of the
                    camera regardless of passage length (fixing blank 3D view on long texts). */}
                <div
                    data-crawl-plane=""
                    style={{
                        position: staticPreview ? 'relative' : 'absolute',
                        inset: staticPreview ? undefined : 0,
                        overflow: staticPreview ? 'visible' : 'hidden',
                        transform: (staticPreview || flatMode) ? 'none' : 'rotateX(16deg)',
                        transformOrigin: '50% 100%',
                        WebkitTransformOrigin: '50% 100%'
                    }}
                >
                {/* The scrolling slab */}
                <div
                    ref={textRef}
                    data-crawl-slab=""
                    dir={isRtlPassage ? 'rtl' : 'auto'}
                    data-wide-text={activeCrawlWideText ? '1' : '0'}
                    style={{
                        position: staticPreview ? 'relative' : 'absolute',
                        left: 0,
                        right: 0,
                        top: staticPreview ? 'auto' : '68%',
                        maxWidth: '58rem',
                        marginInline: 'auto',
                        padding: staticPreview ? '2rem 8%' : '0 8%',
                        fontFamily: activeCrawlFont,
                        fontWeight: 700,
                        '--allo-crawl-scale': String(crawlSize / 100),
                        fontSize: `clamp(${(2.1 * crawlSize / 100).toFixed(2)}rem, ${(3.8 * crawlSize / 100).toFixed(2)}vw, ${(3.6 * crawlSize / 100).toFixed(2)}rem)`,
                        lineHeight: activeCrawlWideText ? 1.85 : 1.55,
                        letterSpacing: activeCrawlWideText ? '0.08em' : undefined,
                        wordSpacing: activeCrawlWideText ? '0.18em' : undefined,
                        textAlign: 'start',
                        transform: staticPreview ? 'none' : `translateY(${translateY}px)`,
                        willChange: isPlaying ? 'transform' : 'auto',
                        textShadow: '0 0 12px ' + p.accent + '44'
                    }}
                >
                    {paragraphs.map((para, i) => (
                        <p key={i} style={{ marginBottom: '1.5em' }}>{para}</p>
                    ))}
                </div>
                </div>
                {/* Fade at top so text gracefully vanishes as it recedes */}
                <div className="absolute inset-x-0 top-0 pointer-events-none" style={{ display: staticPreview ? 'none' : undefined, height: '24%', background: `linear-gradient(to bottom, ${p.bg} 0%, ${p.bg}bb 35%, transparent 100%)` }} />
                {/* Matching fade-in at bottom so paragraphs ease into view as they enter */}
                <div className="absolute inset-x-0 bottom-0 pointer-events-none" style={{ display: staticPreview ? 'none' : undefined, height: '8%', background: `linear-gradient(to top, ${p.bg} 0%, transparent 100%)` }} />
                {/* subtle vignette */}
                <div className="absolute inset-0 pointer-events-none" style={{ boxShadow: 'inset 0 0 180px rgba(0,0,0,0.6)' }} />
                {/* Outro card when the crawl completes */}
                {finished && (
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                        <div
                            className="text-center px-10 py-6 rounded-lg backdrop-blur-sm"
                            style={{ background: `${p.bg}cc`, border: `1px solid ${p.accent}55`, color: p.text, boxShadow: `0 0 40px ${p.accent}33` }}
                        >
                            <div style={{ fontFamily: 'Georgia, serif', fontSize: 'clamp(2rem, 4vw, 3rem)', fontWeight: 900, letterSpacing: '0.15em' }}>{safeT(t, "immersive_reader.ui.the_end", "THE END")}</div>
                            <div className="text-sm mt-2" style={{ opacity: 0.88 }}>{!crawlSingleKeys ? safeT(t, 'immersive.crawl_replay_basic', "Click to replay · Esc closes") : safeT(t, "immersive_reader.ui.click_anywhere_press_r_to_replay", "Click anywhere · press R to replay · Esc closes")}</div>
                        </div>
                    </div>
                )}
                {/* Pause indicator — only visible when paused mid-scroll */}
                {!isPlaying && !finished && translateYRef.current < -4 && (
                    <div className="absolute top-4 left-1/2 -translate-x-1/2 px-4 py-1.5 rounded-full text-sm font-semibold pointer-events-none" style={{ background: `${p.bg}cc`, border: `1px solid ${p.accent}55`, color: p.text }}>{safeT(t, "immersive_reader.ui.paused_click_to_resume", "⏸ Paused — click to resume")}</div>
                )}
            </div>
            <div tabIndex={0} role="progressbar" onClick={seekCrawlProgress} onKeyDown={handleCrawlProgressKeyDown} title={safeT(t, 'immersive.click_to_seek', 'Click or use arrow keys to jump to any spot')} aria-label={safeT(t, 'a11y.reading_progress', 'Reading progress')} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(Number(progressPct) || 0)} aria-valuetext={safeT(t, "immersive_reader.ui.complete", "{v1}% complete", { v1: Math.round(Number(progressPct) || 0) })} className="h-2.5 w-full cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400" style={{ background: p.text + '22' }}>
                <div className="h-full transition-all duration-200 ease-linear motion-reduce:transition-none" style={{ width: `${progressPct}%`, backgroundColor: p.accent }} />
            </div>
            <div className="py-2 text-center text-sm" style={{ color: p.text, opacity: 0.88 }}>{crawlSingleKeys ? safeT(t, 'immersive.crawl_keys', "Click or Space pauses · ↑ ↓ scrub · [ ] speed · +/− size · F flat/3D · R restarts · M mutes pad · Esc closes") : safeT(t, 'immersive.crawl_keys_basic', "Click or press Space to pause · ↑ ↓ move through the text · +/− size · Esc closes")}</div>
        </div>
    );
});

// ============================================================================
// KaraokeReaderOverlay — sentence-sweep "Focus Reader"
// Full-screen immersive view. Plays each sentence via Gemini TTS (when the
// parent passes `getAudioUrl`) or browser speechSynthesis fallback. As audio
// plays, a colored gradient "wipes" across the active sentence's text —
// proportional to audio.currentTime/audio.duration — so visual progress
// stays synced with audio without needing per-word boundary events.
// (Compatible with Gemini TTS, which returns audio-only with no timepoint
// metadata. See plan.md for rationale.)
// ============================================================================
// Karaoke playback events land in the SAME window.__alloTtsTrace ring buffer
// the TTS module writes, so one "Copy diagnostics" snapshot shows the whole
// chain: overlay intent → bridge resolution → provider routing → outcome.
const KARAOKE_TRACE_MAX = 150;
const karaokeTrace = (event, detail) => {
    try {
        const buffer = window.__alloTtsTrace || (window.__alloTtsTrace = []);
        buffer.push({ at: Date.now(), event: event, detail: detail || null });
        while (buffer.length > KARAOKE_TRACE_MAX) buffer.shift();
    } catch (e) {}
};
// A resolution that never settles (hung queue, stalled plugin load, dead
// provider) must not spin the overlay forever OR poison the warm cache so
// every later Play re-joins the same hang. After this window the player
// falls back to the device voice and the next Play starts FRESH. 20s: real
// generation lands in 2–8s; nobody in a classroom waits 45.
const KARAOKE_RESOLVE_WATCHDOG_MS = 20000;
const KaraokePlaybackOverlay = React.memo(({ text, sentenceList, sentenceBlocks, requestedVoice, language, sentenceLanguages, fontFamily, wideText, readingTheme, onClose, isOpen, getAudioUrl, isTeacher, playbackOnly = false, captureOn: captureOnProp, onCaptureChange, initialSentence = 0, onListeningPosition }) => {
    const { t } = useContext(LanguageContext);
    const karaokeSingleKeys = useReaderSingleKeys(isOpen);
    const dialogRef = useOverlayDialogFocus(isOpen);
    const [sentences, setSentences] = useState([]);
    const recordingSessionRef = useRef(0);
    const recordingPendingRef = useRef(null);
    const [recordingPermissionPending, setRecordingPermissionPending] = useState(false);
    const recordingPermissionPanelRef = useRef(null);
    const recordingButtonRef = useRef(null);
    const recordingPermissionFocusRef = useRef(false);
    const autoAdvanceRef = useRef(true);
    const playbackWasPlayingRef = useRef(false);
    const [sentenceIdx, setSentenceIdx] = useState(initialSentence);
    const isRtlPassage = useMemo(
        () => _isRtlText(sentences.length ? sentences.join(' ') : text, (Array.isArray(sentenceLanguages) && sentenceLanguages[sentenceIdx]) || language),
        [sentences, text, sentenceLanguages, sentenceIdx, language]
    );
    // Teacher read-aloud vetting: regenerate the current sentence, or prepare
    // the whole set for students. Both persist into the resource via the ANTI
    // globals; the player picks up the new audio through the shared store.
    const [regenBusy, setRegenBusy] = useState(false);
    const [prepState, setPrepState] = useState(null);
    const prepRequestRef = useRef(null);
    useEffect(() => {
        setPrepState(null);
        return () => { const request = prepRequestRef.current; prepRequestRef.current = null; request?.controller.abort(); };
    }, [isOpen, sentenceList, text]);
    const [localCaptureOn, setLocalCaptureOn] = useState(() => { try { return localStorage.getItem('allo_save_karaoke_audio') !== '0'; } catch (_) { return true; } });
    const captureOn = !playbackOnly && (typeof captureOnProp === 'boolean' ? captureOnProp : localCaptureOn);
    const captureOnRef = useRef(captureOn);
    captureOnRef.current = captureOn;
    const setCaptureOn = useCallback((value) => {
        const next = !!value;
        setLocalCaptureOn(next);
        try { localStorage.setItem('allo_save_karaoke_audio', next ? '1' : '0'); } catch (_) {}
        try { if (typeof onCaptureChange === 'function') onCaptureChange(next); } catch (_) {}
    }, [onCaptureChange]);
    const [recording, setRecording] = useState(false);
    const [studentTakeTick, setStudentTakeTick] = useState(0);
    const recordingDraftRef = useRef(null);
    const recordingPreviewRef = useRef(null);
    const [recordingPreviewPlaying, setRecordingPreviewPlaying] = useState(false);
    const recordingTransitionRef = useRef(false);
    const [recordingTransitionNotice, setRecordingTransitionNotice] = useState('');
    const [recordingSaveState, setRecordingSaveState] = useState(null);
    const [recordingDownloadNotice, setRecordingDownloadNotice] = useState('');
    const [recordingCloseRequested, setRecordingCloseRequested] = useState(false);
    const recordingCloseIntentRef = useRef(false);
    const recordingOnCloseRef = useRef(onClose);
    recordingOnCloseRef.current = onClose;
    const recordingClosePanelRef = useRef(null);
    const recordingCloseButtonRef = useRef(null);
    const recordingRecoveryRef = useRef(null);
    const _recRef = useRef(null);
    const [sweepPct, setSweepPct] = useState(0);
    const [isPlaying, setIsPlaying] = useState(false);
    const [karaokeSize, setKaraokeSize] = useState(() => {
        try { const v = parseInt(localStorage.getItem('allo_karaoke_size'), 10); return (v >= 80 && v <= 180) ? v : 100; } catch { return 100; }
    });
    const [karaokeAnnouncement, setKaraokeAnnouncement] = useState('');
    const karaokeAnnounceTimerRef = useRef(null);
    const announceKaraoke = useCallback((msg) => {
        setKaraokeAnnouncement(msg);
        if (karaokeAnnounceTimerRef.current) clearTimeout(karaokeAnnounceTimerRef.current);
        karaokeAnnounceTimerRef.current = setTimeout(() => setKaraokeAnnouncement(''), 2000);
    }, []);
    useEffect(() => () => { if (karaokeAnnounceTimerRef.current) clearTimeout(karaokeAnnounceTimerRef.current); }, []);
    const updateKaraokeSize = useCallback((nextOrUpdater) => {
        setKaraokeSize(prev => {
            const raw = typeof nextOrUpdater === 'function' ? nextOrUpdater(prev) : nextOrUpdater;
            const clamped = Math.max(80, Math.min(180, Math.round(Number(raw) || 100)));
            try { localStorage.setItem('allo_karaoke_size', String(clamped)); } catch (_) {}
            announceKaraoke(readerCue('immersive.text_percent', "Text size {percent}%", { percent: clamped }));
            return clamped;
        });
    }, [announceKaraoke]);
    const [audioLoadPhase, setAudioLoadPhase] = useState(null);
    const audioLoadOwnerRef = useRef(0);
    const beginAudioLoad = useCallback((phase) => {
        const owner = audioLoadOwnerRef.current + 1;
        audioLoadOwnerRef.current = owner;
        setAudioLoadPhase(phase);
        return owner;
    }, []);
    const transitionAudioLoad = useCallback((owner, phase) => {
        if (owner != null && audioLoadOwnerRef.current === owner) setAudioLoadPhase(phase);
    }, []);
    const finishAudioLoad = useCallback((owner) => {
        if (owner != null && audioLoadOwnerRef.current === owner) setAudioLoadPhase(null);
    }, []);
    const clearAudioLoad = useCallback(() => {
        audioLoadOwnerRef.current += 1;
        setAudioLoadPhase(null);
    }, []);
    const [playbackFallbackNotice, setPlaybackFallbackNotice] = useState('');
    const [mutedPlayNotice, setMutedPlayNotice] = useState(false);
    const isGloballyMutedNow = useCallback(() => {
        if (typeof window === 'undefined') return false;
        return typeof window.__alloIsGlobalMuted === 'function'
            ? !!window.__alloIsGlobalMuted()
            : (!!window.__alloGlobalMute || !!window._alloGlobalMute || !!window.__alloGlobalMuted);
    }, []);
    const notifyGlobalMuted = useCallback(() => {
        setMutedPlayNotice(true);
        setPlaybackFallbackNotice(readerCue('immersive.global_muted_play_notice', 'App sound is muted. Unmute to hear read-aloud.'));
    }, []);
    useEffect(() => {
        if (typeof window === 'undefined') return undefined;
        const onMuteChange = (e) => {
            if (e && e.detail && e.detail.muted === false) {
                setMutedPlayNotice(false);
          setPlaybackFallbackNotice(prev => prev?.key === 'immersive.global_muted_play_notice' ? '' : prev);
            }
        };
        window.addEventListener('alloflow-mute-changed', onMuteChange);
        return () => window.removeEventListener('alloflow-mute-changed', onMuteChange);
    }, []);
    const handleUnmuteAndPlay = useCallback(() => {
        try {
            if (typeof window !== 'undefined' && typeof window.__alloSetGlobalMute === 'function') {
                window.__alloSetGlobalMute(false);
            }
        } catch (_) {}
        setMutedPlayNotice(false);
        setPlaybackFallbackNotice('');
        if (sentences.length) setIsPlaying(true);
    }, [sentences.length]);
    const isGeneratingAudio = audioLoadPhase === 'generating';
    const isAudioLoading = audioLoadPhase != null;
    const audioLoadingText = audioLoadPhase === 'preparing'
        ? safeT(t, 'immersive.preparing_first_sentence', "Preparing first sentence...")
        : audioLoadPhase === 'starting'
            ? safeT(t, 'immersive.starting_audio', "Starting audio...")
            : audioLoadPhase === 'starting-device'
                ? safeT(t, 'immersive.starting_device_voice', "Starting this device voice...")
                : safeT(t, 'immersive.generating_audio', "Generating audio...");
    const [currentAudioReadyIdx, setCurrentAudioReadyIdx] = useState(-1);
    const [autoAdvance, setAutoAdvance] = useState(true);
    autoAdvanceRef.current = autoAdvance;
    const [theme, setThemeState] = useState(() => {
        try { const v = localStorage.getItem('allo_karaoke_theme'); return ['warm', 'dark', 'sepia', 'highContrast'].includes(v) ? v : _defaultOverlayTheme(readingTheme); } catch { return _defaultOverlayTheme(readingTheme); }
    });
    const setTheme = useCallback((next) => {
        const val = ['warm', 'dark', 'sepia', 'highContrast'].includes(next) ? next : 'warm';
        setThemeState(val);
        try { localStorage.setItem('allo_karaoke_theme', val); } catch (_) {}
    }, []);
    useEffect(() => {
        try { if (localStorage.getItem('allo_karaoke_theme')) return; } catch (_) {}
        setThemeState(_defaultOverlayTheme(readingTheme));
    }, [readingTheme, isOpen]);
    // Playback speed multiplier applied to both Gemini audio (audio.playbackRate)
    // and the browser-speechSynthesis fallback (utterance.rate). 1.0 is the
    // default natural pace; 0.75 is helpful for ELL and early readers, 1.5 for
    // fluent readers skimming review material. The ref lets playSentence read
    // the current speed without being re-memoized on every change.
    const [playbackSpeed, setPlaybackSpeedState] = useState(() => {
        try { const v = parseFloat(localStorage.getItem('allo_karaoke_speed')); return [0.75, 1, 1.25, 1.5].includes(v) ? v : 1; } catch { return 1; }
    });
    const setPlaybackSpeed = useCallback((next) => {
        const val = [0.75, 1, 1.25, 1.5].includes(Number(next)) ? Number(next) : 1;
        setPlaybackSpeedState(val);
        try { localStorage.setItem('allo_karaoke_speed', String(val)); } catch (_) {}
        announceKaraoke(readerCue('immersive_reader.ui.playback_speed_x', "Playback speed {v1}x", { v1: val }));
    }, [announceKaraoke]);
    const playbackSpeedRef = useRef(playbackSpeed);
    useEffect(() => {
        playbackSpeedRef.current = playbackSpeed;
        // Apply to the currently-playing Gemini audio so the user gets immediate
        // feedback when they tap a speed button mid-sentence. speechSynthesis
        // utterances can't change rate after speak() — those will pick up the
        // new rate on the next sentence.
        try { if (audioRef.current) audioRef.current.playbackRate = playbackSpeed; } catch (e) {}
    }, [playbackSpeed]);
    const themes = {
        warm: { bg: '#fdfbf7', ink: '#111827', dim: '#5b6472', sweep: '#b45309', accent: '#fde68a' },
        dark: { bg: '#0f172a', ink: '#f1f5f9', dim: '#b5c0d0', sweep: '#a5b4fc', accent: '#6b21a8' },
        sepia: { bg: '#f4ecd8', ink: '#3b2a1a', dim: '#70573b', sweep: '#c2410c', accent: '#fdba74' },
        highContrast: { bg: '#000000', ink: '#ffff00', dim: '#fef08a', sweep: '#ffffff', accent: '#3f3f46' }
    };
    const c = themes[theme] || themes.warm;
    const audioRef = useRef(null);
    const transportRef = useRef(null); // The one media element or device utterance this reader owns.
    const rafRef = useRef(null);
    const activeSentenceRef = useRef(null);
    // Monotonic token used to ignore stale getAudioUrl resolutions — if the
    // user advances, closes the overlay, or reopens between the async fetch
    // starting and resolving, the token increments and the stale promise bails
    // instead of playing phantom audio over the current sentence.
    const playTokenRef = useRef(0);
    // Parent capture/status renders may replace the callback. Keep playback
    // keyed to sentence/state changes, while always calling the latest resolver.
    const getAudioUrlRef = useRef(getAudioUrl);
    getAudioUrlRef.current = getAudioUrl;
    const audioRequestAbortRef = useRef(null);
    const playbackTimeouts = useImmersiveTimeouts();
    const diagnosticsTimeouts = useImmersiveTimeouts();
    const diagnosticsSessionRef = useRef(0);
    // Sentences whose audio has already been pre-warmed this session (indices).
    // callTTS caches on the shared urlCache, so a warmed sentence is an instant
    // cache hit when the player later requests it — zero perceived latency.
    const warmedRef = useRef(new Set());
    // A play request joins an in-progress warm instead of issuing a duplicate
    // request (important because cancellable requests intentionally do not share
    // callTTS's global in-flight entry).
    const warmPromisesRef = useRef(new Map());
    // Remember failed media by occurrence. Only a learner's retry may request
    // this sentence again; neither preload nor device speech should replace it.
    const failedMediaRef = useRef(new Map());
    const retryCurrent = !isPlaying && failedMediaRef.current.has(sentenceIdx);
    const retryLabel = safeT(t, 'immersive.retry_sentence', 'Retry this sentence');
    const playbackNotice = retryCurrent ? safeT(t, 'immersive.clip_playback_failed', 'This sentence’s audio couldn’t play.') : readerCueText(t, playbackFallbackNotice);
    // Per-sentence audio-derived word timings (WordTiming module): sentence
    // idx → mapping. When present, the sweep clock follows REAL word
    // boundaries from the clip's energy envelope instead of a linear
    // time→weight estimate. Cleared whenever the resolver identity or the
    // sentence list changes (a new voice means new clips).
    const wordTimingsRef = useRef(new Map());
    const captureRetryRef = useRef(new Map());
    const capturePendingRef = useRef(new Set());
    const captureIssueRef = useRef({ limit: false, message: '' });
    const [captureSaveState, setCaptureSaveState] = useState({ pending: 0, failed: 0, limit: false, message: '' });
    const captureMessage = readerCueText(t, captureSaveState.message);
    const [captureRetrying, setCaptureRetrying] = useState(false);
    const refreshCaptureSaveState = useCallback(() => {
        setCaptureSaveState({
            pending: capturePendingRef.current.size,
            failed: captureRetryRef.current.size,
            limit: !!captureIssueRef.current.limit,
            message: captureIssueRef.current.message || ''
        });
    }, []);
    const captureKeyFor = useCallback((sentenceText) => {
        try {
            const KS = window.AlloModules && window.AlloModules.KaraokeAudioStore;
            if (KS && typeof KS.keyFor === 'function') return KS.keyFor(sentenceText);
        } catch (e) {}
        return String(sentenceText || '').toLowerCase().replace(/\s+/g, ' ').trim();
    }, []);
    // Nth-occurrence disambiguation for duplicated sentences (2026-07-19): the
    // shared resolver maps text → canonical segment, so two identical sentences
    // must carry their occurrence index to resolve/capture as DISTINCT
    // segments — otherwise the first twin absorbs both and the saved counter
    // stays permanently short.
    const occurrenceForIndex = useCallback((idx) => {
        let occurrence = 0;
        const target = sentences[idx];
        for (let i = 0; i < idx; i++) { if (sentences[i] === target) occurrence += 1; }
        return occurrence;
    }, [sentences]);
    const textKeyCounts = useMemo(() => {
        const counts = new Map();
        for (const sentence of sentences) {
            const key = captureKeyFor(sentence);
            counts.set(key, (counts.get(key) || 0) + 1);
        }
        return counts;
    }, [sentences, captureKeyFor]);
    const inspectSentenceAudio = useCallback((sentence, lane, occurrence) => {
        if (!sentence) return null;
        try {
            const inspected = window.__alloInspectReadAloudAudio?.(sentence, lane, { occurrence });
            const unique = textKeyCounts.get(captureKeyFor(sentence)) === 1;
            if (inspected) return inspected.legacy && !unique ? null : inspected;
            if (!unique) return null;
            const stores = window.AlloModules?.KaraokeAudioStore;
            const store = lane === 'student' ? stores?.studentCurrent : stores?.current;
            if (store?.inspect) return store.inspect(sentence);
            const url = store?.get?.(sentence);
            return url ? { url, source: store.sourceOf?.(sentence) } : null;
        } catch (_) { return null; }
    }, [textKeyCounts, captureKeyFor]);
    // "Copy diagnostics": snapshot the shared TTS trace + overlay state as
    // JSON on the clipboard, so a stuck/silent read-aloud can be reported
    // (and diagnosed) without opening DevTools. Declared AFTER every state it
    // lists as a dep — a deps array reads its values at render time, so a
    // later-declared useState would be a TDZ render crash.
    const [diagnosticsCopied, setDiagnosticsCopied] = useState(false);
    useEffect(() => {
        setDiagnosticsCopied(false);
        return () => { diagnosticsSessionRef.current++; diagnosticsTimeouts.clear(); };
    }, [isOpen, text, sentenceList, diagnosticsTimeouts]);
    const copyDiagnostics = useCallback(async () => {
        const session = diagnosticsSessionRef.current;
        let payload;
        try {
            payload = JSON.stringify({
                at: new Date().toISOString(),
                userAgent: typeof navigator !== 'undefined' ? String(navigator.userAgent || '').substring(0, 120) : '',
                overlay: {
                    sentenceIdx,
                    sentenceCount: sentences.length,
                    isPlaying,
                    audioLoadPhase,
                    fallbackNotice: playbackNotice || null,
                    captureOn,
                    captureState: { ...captureSaveState, message: captureMessage },
                    currentAudioReadyIdx,
                },
                flags: {
                    geminiQuotaFailed: !!window.__ttsGeminiQuotaFailed,
                    geminiAuthFailed: !!window.__ttsGeminiAuthFailed,
                    sharedResolver: typeof window.__alloResolveReadAloudAudio === 'function',
                    serviceModule: !!(window.AlloModules && window.AlloModules.ReadAloudAudioServiceModule),
                },
                lastRoute: window.__ttsLastRoute || null,
                trace: (window.__alloTtsTrace || []).slice(-120),
            }, null, 2);
        } catch (e) {
            payload = 'diagnostics-serialize-failed: ' + String(e && e.message || e);
        }
        let copied = false;
        try {
            if (typeof window !== 'undefined' && typeof window.alloCopyText === 'function') {
                copied = !!(await window.alloCopyText(payload));
            }
            if (!copied && navigator.clipboard && navigator.clipboard.writeText) {
                await navigator.clipboard.writeText(payload);
                copied = true;
            }
        } catch (e) {}
        if (!copied && session === diagnosticsSessionRef.current) {
            let scratch;
            try {
                scratch = document.createElement('textarea');
                scratch.setAttribute('aria-label', safeT(t, 'immersive.diagnostic_clipboard', "Temporary field for copying read-aloud diagnostics"));
                scratch.value = payload;
                scratch.setAttribute('readonly', '');
                scratch.style.position = 'fixed';
                scratch.style.opacity = '0';
                document.body.appendChild(scratch);
                scratch.select();
                copied = document.execCommand('copy');
            } catch (e) {} finally { scratch?.remove(); }
        }
        if (copied && session === diagnosticsSessionRef.current) {
            setDiagnosticsCopied(true);
            diagnosticsTimeouts.clear();
            diagnosticsTimeouts.schedule(() => setDiagnosticsCopied(false), 2000);
        }
    }, [sentenceIdx, sentences, isPlaying, audioLoadPhase, playbackNotice, captureOn, captureSaveState, captureMessage, currentAudioReadyIdx, t]);
    const [reducedMotion, setReducedMotion] = useState(() => (
        typeof window !== 'undefined' && typeof window.matchMedia === 'function'
            ? !!window.matchMedia('(prefers-reduced-motion: reduce)').matches
            : false
    ));
    useEffect(() => {
        if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
        const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
        if (!mq) return;
        const onChange = () => setReducedMotion(!!mq.matches);
        onChange();
        if (typeof mq.addEventListener === 'function') {
            mq.addEventListener('change', onChange);
            return () => mq.removeEventListener('change', onChange);
        }
        if (typeof mq.addListener === 'function') {
            mq.addListener(onChange);
            return () => mq.removeListener(onChange);
        }
    }, []);
    const releasePlayback = useCallback(() => {
        const session = transportRef.current;
        transportRef.current = null;
        if (audioRef.current) {
            const audio = audioRef.current; audioRef.current = null;
            try { audio.pause(); } catch (_) {}
        }
        if (session?.kind === 'speech') {
            if (!session.ended) { try { session.synth.cancel(); } catch (_) {} }
            // Device pause is global; release only a pause we initiated.
            if (session.nativePause && session.synth.paused !== false) { try { session.synth.resume(); } catch (_) {} }
        }
    }, []);
    const stopRecordingPreview = useCallback(() => {
        const preview = recordingPreviewRef.current;
        recordingPreviewRef.current = null;
        if (preview) { preview.audio.onended = null; preview.audio.onerror = null; try { preview.audio.pause(); preview.audio.src = ''; } catch (_) {} try { URL.revokeObjectURL(preview.url); } catch (_) {} if (audioRef.current === preview.audio) audioRef.current = null; }
        setRecordingPreviewPlaying(false);
    }, []);
    const hardStop = useCallback(() => {
        stopRecordingPreview();
        playTokenRef.current++;
        playbackTimeouts.clear();
        try { if (audioRequestAbortRef.current) audioRequestAbortRef.current.abort(); } catch (e) {}
        audioRequestAbortRef.current = null;
        clearAudioLoad();
        setCurrentAudioReadyIdx(-1);
        releasePlayback();
        if (rafRef.current) { cancelAnimationFrame(rafRef.current); rafRef.current = null; }
    }, [clearAudioLoad, playbackTimeouts, releasePlayback, stopRecordingPreview]);


    // Capture is not teacher-gated: a student's played clips persist only into
    // the student's OWN copy of the resource (sharing is teacher→student, never
    // student→student), so capturing simply makes their replays instant. Human
    // recordings are a separate explicit flow and are unaffected.
    const scheduleCaptureForStorage = useCallback((sentenceText, url, occurrence) => {
        if (!captureOnRef.current || !sentenceText || !url) return Promise.resolve(false);
        if (typeof window === 'undefined' || typeof window.__alloCaptureKaraokeAudio !== 'function') return Promise.resolve(false);
        // Duplicated sentences are distinct segments: key pending/retry state
        // per occurrence so twin captures never collapse into one entry.
        const occ = Number.isInteger(occurrence) && occurrence >= 0 ? occurrence : 0;
        const key = captureKeyFor(sentenceText) + '::occ' + occ;
        capturePendingRef.current.add(key);
        refreshCaptureSaveState();
        // Invoke immediately so the persistence helper can snapshot the blob URL
        // before playback cleanup. It defers only the heavy MP3 encode after it
        // owns the bytes.
        let request;
        try {
            request = Promise.resolve(window.__alloCaptureKaraokeAudio(sentenceText, url, { occurrence: occ }));
        } catch (e) {
            request = Promise.resolve(false);
        }
        return request.then((saved) => {
            const stored = !saved && !!inspectSentenceAudio(sentenceText, 'reference', occ)?.url;
            capturePendingRef.current.delete(key);
            if (saved || stored) {
                captureRetryRef.current.delete(key);
                if (captureRetryRef.current.size === 0) captureIssueRef.current = { limit: false, message: '' };
            } else {
                captureRetryRef.current.set(key, { sentence: sentenceText, url, occurrence: occ });
                if (!captureIssueRef.current.message) captureIssueRef.current = { limit: false, message: readerCue('immersive.audio_not_saved', "Some played audio could not be saved.") };
            }
            karaokeTrace('karaoke:capture-result', { key, saved: !!(saved || stored) });
            refreshCaptureSaveState();
            return !!(saved || stored);
        }).catch(() => {
            capturePendingRef.current.delete(key);
            captureRetryRef.current.set(key, { sentence: sentenceText, url, occurrence: occ });
            captureIssueRef.current = { limit: false, message: readerCue('immersive.audio_not_saved', "Some played audio could not be saved.") };
            karaokeTrace('karaoke:capture-error', { key });
            refreshCaptureSaveState();
            return false;
        });
    }, [captureKeyFor, refreshCaptureSaveState, inspectSentenceAudio]);

    useEffect(() => {
        if (!isOpen || typeof window === 'undefined') return;
        const onCaptureStatus = (event) => {
            const detail = event && event.detail ? event.detail : {};
            if (detail.status !== 'error' && detail.status !== 'limit') return;
            const key = captureKeyFor(detail.sentence);
            if (!key || !sentences.some(sentence => captureKeyFor(sentence) === key)) return;
            captureIssueRef.current = {
                limit: detail.status === 'limit',
                message: detail.status === 'limit' ? readerCue('immersive.audio_storage_full', "Saved read-aloud storage is full.") : readerCue('immersive.audio_not_saved', "Some played audio could not be saved.")
            };
            refreshCaptureSaveState();
        };
        window.addEventListener('alloflow:karaoke-audio-capture', onCaptureStatus);
        return () => window.removeEventListener('alloflow:karaoke-audio-capture', onCaptureStatus);
    }, [isOpen, sentences, captureKeyFor, refreshCaptureSaveState]);

    const retryFailedCaptures = useCallback(async () => {
        if (captureRetrying || captureRetryRef.current.size === 0 || captureIssueRef.current.limit) return;
        setCaptureRetrying(true);
        const failed = Array.from(captureRetryRef.current.values());
        const resolver = getAudioUrlRef.current;
        for (let i = 0; i < failed.length; i++) {
            const item = failed[i];
            let retryUrl = item.url;
            try {
                if (typeof resolver === 'function') {
                    retryUrl = (await resolver(item.sentence, {
                        reason: 'karaoke-capture-retry',
                        occurrence: item.occurrence,
                    })) || retryUrl;
                }
            } catch (e) {}
            if (retryUrl) await scheduleCaptureForStorage(item.sentence, retryUrl, item.occurrence);
        }
        setCaptureRetrying(false);
        refreshCaptureSaveState();
    }, [captureRetrying, scheduleCaptureForStorage, refreshCaptureSaveState]);

    // Split text into sentences once (self-contained — parent's splitTextToSentences isn't exported)
    useEffect(() => {
        hardStop(); setIsPlaying(false); setSweepPct(0);
        setCurrentAudioReadyIdx(-1);
        failedMediaRef.current.clear();
        captureRetryRef.current.clear();
        capturePendingRef.current.clear();
        captureIssueRef.current = { limit: false, message: '' };
        setCaptureSaveState({ pending: 0, failed: 0, limit: false, message: '' });
        const canonicalSentences = (Array.isArray(sentenceList) ? sentenceList : [])
            .map(s => String(s || '').trim())
            .filter(Boolean);
        if (canonicalSentences.length) {
            setSentences(canonicalSentences);
            setSentenceIdx(initialSentence < canonicalSentences.length ? initialSentence : 0);
            warmedRef.current = new Set();
            warmPromisesRef.current = new Map();
            wordTimingsRef.current = new Map();
            return;
        }
        if (!text) { setSentences([]); return; }
        const hasMarkup = /<[a-z!/]/i.test(text) || /&(?:#\d+|#x[0-9a-f]+|[a-z][a-z0-9]+);/i.test(text) || /\[\[CHART:/i.test(text);
        const cleaned = _cleanImmersiveSourceText(text, false);
        // Prefer the SHARED splitter (KaraokeAudioStore) so stored/vetted
        // audio keys line up exactly with what the player requests; the
        // inline regex below is the identical fallback when the store
        // module is absent (older bundles / web without it).
        const _KS = window.AlloModules && window.AlloModules.KaraokeAudioStore;
        if (_KS && typeof _KS.splitSentences === 'function') {
            const _shared = _KS.splitSentences(hasMarkup ? cleaned : text);
            setSentences(_shared.length > 0 ? _shared : (cleaned ? [cleaned] : []));
            setSentenceIdx(0); setSweepPct(0); warmedRef.current = new Set(); warmPromisesRef.current = new Map();
            return;
        }
        // Preserve terminal punctuation in each sentence; support both spaced ASCII terminators
        // and unspaced CJK/Arabic/Devanagari sentence terminators (。！？؟।۔).
        const parts = cleaned.split(/([.!?]+["'\u201D\u2019]?)(\s+|$)|([。！？؟।۔]+["'\u201D\u2019\u300D\u300F\uFF09\u3011\u00BB]?)(\s*)/);
        const out = [];
        let buf = '';
        for (let i = 0; i < parts.length; i += 5) {
            buf += (parts[i] || '') + (parts[i + 1] || '') + (parts[i + 3] || '');
            const hasTerminator = Boolean(parts[i + 1] || parts[i + 3]);
            if (hasTerminator) {
                const s = buf.trim();
                if (s) out.push(s);
                buf = '';
            }
        }
        const tail = buf.trim();
        if (tail) out.push(tail);
        setSentences(out.length > 0 ? out : (cleaned ? [cleaned] : []));
        setSentenceIdx(0);
        setSweepPct(0);
        warmedRef.current = new Set(); // new text → nothing warmed yet
        warmPromisesRef.current = new Map();
    }, [text, sentenceList, initialSentence]);
    useEffect(() => {
        if (isOpen && sentenceIdx < sentences.length) onListeningPosition?.(sentenceIdx);
    }, [isOpen, sentenceIdx, sentences, onListeningPosition]);

    // Warm state is index-based, so it is only valid for ONE request
    // signature. The parent's getAudioUrl resolver closes over the selected
    // voice/speed/language (view_simplified memoizes it on exactly those), so
    // a NEW resolver identity means the signature changed — indices marked
    // warm under Puck must not read as warm under Kore (2026-07-17). Spurious
    // identity churn only costs a cheap re-warm through the urlCache.
    useEffect(() => {
        warmedRef.current = new Set();
        warmPromisesRef.current = new Map();
        wordTimingsRef.current = new Map();
        failedMediaRef.current.clear();
    }, [getAudioUrl]);

    // Warm the first sentence while the learner is orienting to the overlay.
    // If Play is pressed immediately, playSentence joins this same promise.
    // Warming does not persist the clip: capture starts only after playback.
    useEffect(() => {
        if (!isOpen || isPlaying || initialSentence !== 0 || isGeneratingAudio || !sentences.length || typeof getAudioUrlRef.current !== 'function') return;
        if (failedMediaRef.current.has(0) || (warmedRef.current.has(0) && warmPromisesRef.current.has(0))) return;
        let cancelled = false;
        const resolver = getAudioUrlRef.current;
        warmedRef.current.add(0);
        const warmLoadOwner = beginAudioLoad('preparing');
        const request = Promise.resolve(resolver(sentences[0], {
            priority: 'interactive',
            maxRetries: 1,
            reason: 'karaoke-open-warm',
            occurrence: 0
        })).then((url) => {
            const entry = warmPromisesRef.current.get(0);
            if (!url && entry && entry.promise === request) {
                warmedRef.current.delete(0);
                warmPromisesRef.current.delete(0);
            }
            return url || null;
        }).catch(() => {
            const entry = warmPromisesRef.current.get(0);
            if (entry && entry.promise === request) {
                warmedRef.current.delete(0);
                warmPromisesRef.current.delete(0);
            }
            return null;
        }).finally(() => {
            if (warmWatchdog) clearTimeout(warmWatchdog);
            if (!cancelled) finishAudioLoad(warmLoadOwner);
        });
        // Watchdog: a warm that never settles must not spin the "Preparing
        // first sentence" pill forever OR stay joinable — clear it so the
        // pill closes and the next Play/reopen issues a FRESH request. If
        // the request settles later anyway, it still lands in the urlCache.
        const warmWatchdog = setTimeout(() => {
            const entry = warmPromisesRef.current.get(0);
            if (entry && entry.promise === request) {
                warmedRef.current.delete(0);
                warmPromisesRef.current.delete(0);
            }
            karaokeTrace('karaoke:open-warm-timeout', { afterMs: KARAOKE_RESOLVE_WATCHDOG_MS });
            if (!cancelled) finishAudioLoad(warmLoadOwner);
        }, KARAOKE_RESOLVE_WATCHDOG_MS);
        // Warm entries record their queue priority: playback may JOIN an
        // interactive warm (same budget it would request itself) but must
        // REPLACE a background one (see playSentence).
        warmPromisesRef.current.set(0, { promise: request, priority: 'interactive' });
        return () => { cancelled = true; clearTimeout(warmWatchdog); finishAudioLoad(warmLoadOwner); };
    }, [isOpen, isPlaying, initialSentence, isGeneratingAudio, sentences, getAudioUrl, beginAudioLoad, finishAudioLoad]);

    // ── Low-priority next-sentence pre-warm ─────────────────────────────
    // Whenever the active sentence changes, quietly fetch the NEXT sentence
    // through the SAME getAudioUrl the player uses. Because that
    // path (callTTS) caches on the shared urlCache under the exact key
    // playback will request, advancing to a warmed sentence is an instant
    // cache hit — the audio "generated once" serves both the fetch and the
    // pre-warm. Design guards:
    //  • FORWARD-ONLY (idx+1…): never competes with the current sentence's
    //    own fetch, so the sentence the student is on is never delayed.
    //  • ONE-sentence look-ahead bounds cloud work and encoder contention.
    //  • Deduped via warmedRef; cancelled on close/advance.
    useEffect(() => {
        if (!isOpen || !isPlaying || currentAudioReadyIdx !== sentenceIdx || sentences.length === 0) return;
        const resolver = getAudioUrlRef.current;
        if (typeof resolver !== 'function') return;
        let cancelled = false;
        const LOOKAHEAD = 1;
        const run = async () => {
            for (let i = sentenceIdx + 1; i <= sentenceIdx + LOOKAHEAD && i < sentences.length; i++) {
                if (cancelled) return;
                const alreadyWarmed = warmedRef.current.has(i);
                if (alreadyWarmed || failedMediaRef.current.has(i)) continue;
                warmedRef.current.add(i);
                // Warm at background priority. If this sentence becomes the
                // ACTIVE one while the warm is still pending, playSentence
                // replaces it with a fresh interactive request (see there) —
                // it only fills the shared urlCache for the instant-hit case.
                let request = null;
                try {
                    request = Promise.resolve(resolver(sentences[i], {
                        priority: 'background',
                        maxRetries: 0,
                        reason: 'karaoke-lookahead',
                        occurrence: occurrenceForIndex(i)
                    }));
                    warmPromisesRef.current.set(i, { promise: request, priority: 'background' });
                    const warmedUrl = await request;
                    if (cancelled) return;
                    if (!warmedUrl) {
                        warmedRef.current.delete(i);
                        const entry = warmPromisesRef.current.get(i);
                        if (entry && entry.promise === request) warmPromisesRef.current.delete(i);
                    }
                }
                catch (e) {
                    warmedRef.current.delete(i);
                    const entry = warmPromisesRef.current.get(i);
                    if (entry && entry.promise === request) warmPromisesRef.current.delete(i);
                }
            }
        };
        // Small defer so the current sentence's on-demand fetch always wins
        // the queue; pre-warm fills in behind it.
        const timer = setTimeout(run, 200);
        return () => { cancelled = true; clearTimeout(timer); };
        // getAudioUrl is a dep ON PURPOSE (2026-07-17): a new resolver identity
        // means the request signature (voice/speed/language) may have changed;
        // the reset effect above just cleared the warm sets, and re-running
        // here re-warms under the new signature. This never restarts the
        // CURRENT sentence — warming is forward-only (idx+1…) and playback
        // reads via getAudioUrlRef.
    }, [isOpen, isPlaying, sentences, sentenceIdx, currentAudioReadyIdx, getAudioUrl, occurrenceForIndex]);

    // If saving is enabled while a sentence is already playing, capture that
    // current clip instead of waiting for the next sentence.
    const previousCaptureOnRef = useRef(captureOn);
    useEffect(() => {
        const justEnabled = !previousCaptureOnRef.current && captureOn;
        previousCaptureOnRef.current = captureOn;
        if (!justEnabled || !isOpen || !isPlaying) return;
        const audio = audioRef.current;
        const sentence = sentences[sentenceIdx];
        if (audio && audio.src && sentence) scheduleCaptureForStorage(sentence, audio.src, occurrenceForIndex(sentenceIdx));
    }, [captureOn, isOpen, isPlaying, sentences, sentenceIdx, scheduleCaptureForStorage, occurrenceForIndex]);

    // Hard teardown when the overlay closes or the component unmounts
    useEffect(() => {
        if (!isOpen) {
            // Bump the play token so any pending getAudioUrl resolution is ignored.
            playTokenRef.current++;
            playbackTimeouts.clear();
            setDiagnosticsCopied(false);
            failedMediaRef.current.clear();
            try { if (audioRequestAbortRef.current) audioRequestAbortRef.current.abort(); } catch (e) {}
            audioRequestAbortRef.current = null;
            releasePlayback();
            if (rafRef.current) { cancelAnimationFrame(rafRef.current); rafRef.current = null; }
            setIsPlaying(false);
            clearAudioLoad();
            setPlaybackFallbackNotice('');
            setCurrentAudioReadyIdx(-1);
            setSweepPct(0);
        }
        return () => {
            playTokenRef.current++;
            playbackTimeouts.clear();
            audioLoadOwnerRef.current += 1;
            try { if (audioRequestAbortRef.current) audioRequestAbortRef.current.abort(); } catch (e) {}
            audioRequestAbortRef.current = null;
            releasePlayback();
            if (rafRef.current) cancelAnimationFrame(rafRef.current);
        };
    }, [isOpen, clearAudioLoad, playbackTimeouts, releasePlayback]);

    const devicePauseUnavailable = useCallback(() => {
        hardStop(); setIsPlaying(false); setSweepPct(0);
        setPlaybackFallbackNotice(readerCue('immersive.device_pause_restarts', 'This device voice can’t resume mid-sentence. Play starts this sentence again.'));
    }, [hardStop]);
    const canResumeAt = useCallback(idx => {
        const held = transportRef.current;
        return held?.paused && held.idx === idx && held.token === playTokenRef.current && held.voice === requestedVoice
            && held.resolver === getAudioUrlRef.current && held.language === (sentenceLanguages?.[idx] || language)
            && (held.kind !== 'speech' || held.rate === playbackSpeedRef.current);
    }, [requestedVoice, sentenceLanguages, language]);
    useEffect(() => {
        const held = transportRef.current;
        if (held?.paused && !canResumeAt(sentenceIdx)) {
            const wrongRate = held.kind === 'speech' && playbackSpeed !== held.rate;
            hardStop(); setSweepPct(0);
            if (wrongRate) setPlaybackFallbackNotice(readerCue('immersive.device_speed_restart', 'Play restarts this sentence at the new device speech speed.'));
        }
    }, [isPlaying, sentenceIdx, getAudioUrl, playbackSpeed, canResumeAt, hardStop]);

    // Keep the passage a single tab stop. Follow the active sentence only
    // while focus is in this passage, so playback never takes a toolbar control's focus.
    useEffect(() => {
        const node = activeSentenceRef.current;
        if (node) {
            const focused = node.ownerDocument.activeElement;
            if (focused !== node && focused?.hasAttribute('data-karaoke-sentence') && focused.parentNode === node.parentNode) {
                node.focus({ preventScroll: true });
            }
            try { node.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'center' }); } catch (e) {}
        }
    }, [sentenceIdx, reducedMotion]);

    // Play the current sentence (Gemini audio if getAudioUrl provided, else browser TTS fallback)
    const playSentence = useCallback(async (idx) => {
        if (idx < 0 || idx >= sentences.length) return;
        if (isGloballyMutedNow()) {
            hardStop();
            notifyGlobalMuted();
            setIsPlaying(false);
            return;
        }
        onListeningPosition?.(idx);
        const held = transportRef.current;
        if (canResumeAt(idx)) {
            held.paused = false;
            held.resume();
            return;
        }
        // Stop anything already playing and invalidate any in-flight audio fetch
        playbackTimeouts.clear();
        try { if (audioRequestAbortRef.current) audioRequestAbortRef.current.abort(); } catch (e) {}
        audioRequestAbortRef.current = null;
        releasePlayback();
        if (rafRef.current) { cancelAnimationFrame(rafRef.current); rafRef.current = null; }
        setSweepPct(0);
        clearAudioLoad();
        setMutedPlayNotice(false);
        setPlaybackFallbackNotice('');
        setCurrentAudioReadyIdx(-1);
        const sentenceText = sentences[idx];
        const token = ++playTokenRef.current;
        const session = { token, idx, resolver: getAudioUrlRef.current, voice: requestedVoice, language: sentenceLanguages?.[idx] || language, rate: playbackSpeedRef.current, paused: false, ended: false };
        const failedClip = failedMediaRef.current.get(idx);

        // Try parent-provided audio (Gemini)
        let url = null;
        let audioLoadOwner = null;
        let resolveTimedOut = false;
        const resolver = getAudioUrlRef.current;
        if (typeof resolver === 'function') {
            audioLoadOwner = beginAudioLoad('generating');
            let requestController = null, watchdogTimer = null;
            try {
                const warmEntry = warmPromisesRef.current.get(idx);
                let resolution;
                const resolveStartedAt = Date.now();
                if (!failedClip && warmEntry && warmEntry.priority !== 'background') {
                    // An interactive warm (overlay-open) carries the same
                    // priority/retry budget playback would request — join it.
                    karaokeTrace('karaoke:play', { idx, mode: 'join-warm' });
                    resolution = warmEntry.promise;
                } else {
                    // No warm, or only a BACKGROUND look-ahead. A background
                    // warm must not shape ACTIVE playback: it sits in the
                    // background queue lane, has a zero-retry budget, and no
                    // abort handle for Stop. Replace it with a fresh
                    // interactive request; the look-ahead settles harmlessly
                    // into the shared urlCache.
                    if (warmEntry) warmPromisesRef.current.delete(idx);
                    karaokeTrace('karaoke:play', { idx, mode: warmEntry ? 'replace-background-warm' : 'fresh' });
                    requestController = typeof AbortController !== 'undefined' ? new AbortController() : null;
                    audioRequestAbortRef.current = requestController;
                    const requestClip = () => token === playTokenRef.current && !requestController?.signal.aborted ? resolver(sentenceText, {
                        priority: 'interactive',
                        maxRetries: 1,
                        signal: requestController ? requestController.signal : null,
                        reason: failedClip ? 'karaoke-retry' : 'karaoke-play',
                        ...(failedClip?.invalidUrl ? { force: true } : {}),
                        occurrence: occurrenceForIndex(idx)
                    }) : null;
                    // Finish quarantining the earlier take before requesting its
                    // replacement, so a slow quarantine cannot mark the new one.
                    resolution = failedClip ? failedClip.quarantine.then(requestClip) : requestClip();
                }
                // Watchdog: the resolution chain has awaits that can hang
                // (serialized cloud queue, plugin loads). Give up after the
                // window, fall back to the device voice, and clear the warm
                // bookkeeping so the NEXT Play issues a fresh request rather
                // than re-joining the hung promise.
                url = await Promise.race([
                    Promise.resolve(resolution),
                    new Promise((resolveLater) => {
                        watchdogTimer = playbackTimeouts.schedule(() => {
                            resolveTimedOut = true;
                            try { requestController?.abort(); } catch (_) {}
                            resolveLater(null);
                        }, KARAOKE_RESOLVE_WATCHDOG_MS, () => resolveLater(null));
                    })
                ]);

                if (resolveTimedOut && !url) {
                    warmedRef.current.delete(idx);
                    warmPromisesRef.current.delete(idx);
                    karaokeTrace('karaoke:resolve-timeout', { idx, afterMs: Date.now() - resolveStartedAt });
                    console.warn('[Karaoke] Audio resolution timed out after ' + Math.round(KARAOKE_RESOLVE_WATCHDOG_MS / 1000) + 's without a playable clip.');
                } else {
                    karaokeTrace('karaoke:resolve-settled', { idx, ok: !!url, ms: Date.now() - resolveStartedAt });
                }
            } catch (e) {
                url = null;
                karaokeTrace('karaoke:resolve-error', { idx, error: String(e?.message || e).substring(0, 140) });
                console.warn('[Karaoke] Generated audio request failed.', e?.message || e);
            } finally {
                if (watchdogTimer) playbackTimeouts.cancel(watchdogTimer);
                if (audioRequestAbortRef.current === requestController) audioRequestAbortRef.current = null;
                if (token === playTokenRef.current) {
                    if (url && url !== failedClip?.invalidUrl) {
                        setCurrentAudioReadyIdx(idx);
                        transitionAudioLoad(audioLoadOwner, 'starting');
                    } else if (!failedClip) {
                        transitionAudioLoad(audioLoadOwner, 'starting-device');
                    }
                }
            }
        }
        // If the user advanced / closed / reopened during the await, bail.
        if (token !== playTokenRef.current) {
            finishAudioLoad(audioLoadOwner);
            return;
        }

        if (failedClip && (!url || url === failedClip.invalidUrl)) {
            finishAudioLoad(audioLoadOwner);
            setIsPlaying(false);
            return;
        }
        if (url) {
            setPlaybackFallbackNotice('');
            // Audio-derived word timings (non-blocking): decode the clip's
            // energy envelope once and snap word boundaries to real valleys.
            // Until (or unless) the mapping lands, the sweep uses the linear
            // estimate below — same visuals, coarser clock.
            try {
                const WT = window.AlloModules && window.AlloModules.WordTiming;
                if (WT && typeof WT.timingsForUrl === 'function' && !wordTimingsRef.current.has(idx)) {
                    WT.timingsForUrl(url, sentenceText).then((mapping) => {
                        if (mapping && token === playTokenRef.current) wordTimingsRef.current.set(idx, mapping);
                    }).catch(() => {});
                }
            } catch (e) {}
            const _irMuted = isGloballyMutedNow();
            if (_irMuted) { hardStop(); notifyGlobalMuted(); setIsPlaying(false); return; }
            const audio = new Audio(url);
            audio.playbackRate = playbackSpeedRef.current || 1;
            audioRef.current = audio;
            session.kind = 'media'; transportRef.current = session;
            const stopGeneratedSweepClock = () => {
                if (token !== playTokenRef.current || audioRef.current !== audio) return;
                if (rafRef.current) {
                    cancelAnimationFrame(rafRef.current);
                    rafRef.current = null;
                }
            };
            const updateSweep = () => {
                if (!audioRef.current || audioRef.current !== audio) return;
                const WT = window.AlloModules && window.AlloModules.WordTiming;
                const mapping = wordTimingsRef.current.get(idx);
                const dur = audio.duration;
                let pct;
                if (WT && mapping && typeof WT.weightPctAtTime === 'function') {
                    // True word-by-word clock: currentTime is in the clip's own
                    // timeline, so playbackRate needs no compensation.
                    pct = WT.weightPctAtTime(mapping, audio.currentTime);
                } else if (isFinite(dur) && dur > 0) {
                    pct = Math.min(100, (audio.currentTime / dur) * 100);
                } else {
                    // Unknown duration — approximate from char count at ~15 chars/sec
                    const estSec = Math.max(1.5, sentenceText.length / 15);
                    pct = Math.min(100, (audio.currentTime / estSec) * 100);
                }
                setSweepPct(pct);
            };
            // Sample currentTime every paint while audio is moving. `timeupdate`
            // commonly fires only around four times per second, which made the
            // active word visibly trail the voice even when the timing map was
            // accurate.
            const tickGeneratedSweep = () => {
                if (token !== playTokenRef.current || audioRef.current !== audio || session.paused) return;
                if (audio.paused || audio.ended) {
                    rafRef.current = null;
                    return;
                }
                updateSweep();
                rafRef.current = requestAnimationFrame(tickGeneratedSweep);
            };
            const startGeneratedSweepClock = () => {
                if (token !== playTokenRef.current || audioRef.current !== audio || session.paused) return;
                finishAudioLoad(audioLoadOwner);
                stopGeneratedSweepClock();
                updateSweep();
                rafRef.current = requestAnimationFrame(tickGeneratedSweep);
            };
            audio.addEventListener('playing', startGeneratedSweepClock);
            audio.addEventListener('pause', stopGeneratedSweepClock);
            audio.addEventListener('ended', () => {
                if (token !== playTokenRef.current || audioRef.current !== audio || session.paused || session.ended) return;
                session.ended = true;
                stopGeneratedSweepClock();
                setSweepPct(100);
                if (idx === sentences.length - 1) onListeningPosition?.(null);
                if (autoAdvanceRef.current && idx < sentences.length - 1) {
                    playbackTimeouts.schedule(() => { if (token === playTokenRef.current) setSentenceIdx(idx + 1); }, 250);
                } else {
                    setIsPlaying(false);
                }
            });
            const failClip = error => {
                if (token !== playTokenRef.current || audioRef.current !== audio) return;
                // A decoder may both reject play() and dispatch error; release
                // ownership once so the second notification cannot stop a retry.
                playTokenRef.current++;
                transportRef.current = null; audioRef.current = null;
                warmedRef.current.delete(idx);
                warmPromisesRef.current.delete(idx);
                wordTimingsRef.current.delete(idx);
                stopGeneratedSweepClock();
                finishAudioLoad(audioLoadOwner);
                try { audio.pause(); } catch (_) {}
                const invalid = error?.name !== 'NotAllowedError' && error?.name !== 'AbortError' && audio.error?.code !== 1;
                let quarantine = Promise.resolve();
                if (invalid) {
                    try { window.__alloInvalidateTtsUrl?.(url); } catch (_) {}
                    try {
                        quarantine = Promise.resolve(window.__alloQuarantineReadAloudAudio?.(sentenceText, { code:'playback-error' }, { lane:'reference', occurrence:occurrenceForIndex(idx) })).catch(() => {});
                    } catch (_) {}
                }
                failedMediaRef.current.set(idx, { invalidUrl: invalid ? url : null, quarantine });
                karaokeTrace('karaoke:clip-retry-needed', { idx, invalid });
                setCurrentAudioReadyIdx(-1);
                setIsPlaying(false);
            };
            session.pause = () => {
                if (audio.ended) return false;
                session.position = audio.currentTime; session.capturingAtPause = captureOnRef.current;
                updateSweep(); audio.pause(); stopGeneratedSweepClock();
                return true;
            };
            session.resume = () => {
                try {
                    if (Number.isFinite(session.position) && Math.abs(audio.currentTime - session.position) > 0.05) audio.currentTime = session.position;
                    Promise.resolve(audio.play()).then(() => {
                        if (token === playTokenRef.current && audioRef.current === audio && !session.paused && !session.capturingAtPause && captureOnRef.current) {
                            scheduleCaptureForStorage(sentenceText, url, occurrenceForIndex(idx));
                        }
                    }).catch(error => {
                        if (!(session.paused && error?.name === 'AbortError')) failClip(error);
                    });
                } catch (error) { failClip(error); }
            };
            audio.addEventListener('error', () => failClip(audio.error));
            try {
                await audio.play();
                finishAudioLoad(audioLoadOwner);
                if (token !== playTokenRef.current || audioRef.current !== audio) {
                    try { audio.pause(); } catch (_) {}
                    return;
                }
                failedMediaRef.current.delete(idx);
                karaokeTrace('karaoke:audio-playing', { idx });
                // Let playback win the main-thread/startup race; capture snapshots
                // immediately afterward and performs conversion in the background.
                scheduleCaptureForStorage(sentenceText, url, occurrenceForIndex(idx));
                return;
            } catch (e) {
                if (token !== playTokenRef.current) {
                    finishAudioLoad(audioLoadOwner);
                    return;
                }
                failClip(e);
                return;
            }
        }

        let kokoroUsesDeviceProvider = false;
        if (/^[ab][fm]_/i.test(requestedVoice || '')) {
            try { kokoroUsesDeviceProvider = JSON.parse(window.localStorage.getItem('alloflow_ai_config') || '{}', function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; }).ttsProvider === 'browser'; } catch (_) {}
        }
        // Student AI off: a Kokoro voice not on this device is never downloaded; the device voice reads.
        if (/^[ab][fm]_/i.test(requestedVoice || '') && !kokoroUsesDeviceProvider && window.__alloStudentAiDisabled !== true) {
            finishAudioLoad(audioLoadOwner);
            setPlaybackFallbackNotice(readerCue('immersive.kokoro_sentence_failed', "The selected Kokoro voice could not read this sentence. Check the voice download or choose another voice, then press Play to retry."));
            setIsPlaying(false);
            return;
        }
        const _irTtsOff = (() => {
            try {
                if (typeof window !== 'undefined') {
                    if (typeof window.__alloIsTtsOff === 'function' && window.__alloIsTtsOff()) return true;
                    if (typeof window.__alloIsTtsDisabled === 'function' && window.__alloIsTtsDisabled()) return true;
                    const rawCfg = window.localStorage && window.localStorage.getItem('alloflow_ai_config');
                    if (rawCfg) {
                        const parsed = JSON.parse(rawCfg, function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; });
                        if (parsed && parsed.ttsProvider === 'off') return true;
                    }
                }
            } catch (_) {}
            return false;
        })();
        if (_irTtsOff) {
            finishAudioLoad(audioLoadOwner);
            setPlaybackFallbackNotice(readerCue('immersive.speech_disabled', "Read-aloud speech is turned off in speech settings."));
            setIsPlaying(false);
            return;
        }
        // Browser TTS fallback with estimated duration
        if (typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined') {
            if (audioLoadOwner == null) audioLoadOwner = beginAudioLoad('starting-device');
            else transitionAudioLoad(audioLoadOwner, 'starting-device');
            karaokeTrace('karaoke:device-fallback', { idx, cause: resolveTimedOut ? 'resolve-timeout' : 'no-generated-url' });
            setPlaybackFallbackNotice(kokoroUsesDeviceProvider
              ? readerCue('immersive.kokoro_device_hint', "The speech provider is set to Device voice. Choose Auto or Local in speech provider settings to hear Kokoro.")
              : [
                  captureOnRef.current
                    ? readerCue('immersive.device_audio_not_saved', "Using this device's voice. Browser fallback audio cannot be saved; retry when generated audio is available.")
                    : readerCue('immersive.device_fallback', "Using this device's voice because generated audio is unavailable."),
                  resolveTimedOut && readerCue('immersive.generate_timeout', "Audio generation timed out — press Play to retry.")
                ]);
            try {
                const u = new SpeechSynthesisUtterance(sentenceText);
                const speechLanguage = sentenceLanguages?.[idx] || language;
                const resolvedBcp47 = (speechLanguage && /^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/i.test(String(speechLanguage).trim()))
                    ? String(speechLanguage).trim()
                    : ((typeof document !== 'undefined' && document.documentElement && document.documentElement.lang && /^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/i.test(document.documentElement.lang)) ? document.documentElement.lang : 'en');
                u.lang = resolvedBcp47;
                // Native word-boundary events give the device voice TRUE word
                // timing for free (charIndex = the word about to be spoken).
                // Sentence-only boundary events do not count: several Windows
                // voices emit one at charIndex 0 and no word events, which used
                // to freeze the sweep at the first word for the whole utterance.
                let boundarySeen = false;
                let lastWordBoundaryAt = 0;
                let startTs = null;
                let pausedAt = null;
                const synth = window.speechSynthesis;
                session.kind = 'speech'; session.synth = synth; transportRef.current = session;
                session.pause = () => {
                    if (startTs == null || synth.paused || typeof synth.pause !== 'function' || typeof synth.resume !== 'function') return false;
                    pausedAt = performance.now();
                    session.nativePause = true;
                    synth.pause();
                    if (rafRef.current) { cancelAnimationFrame(rafRef.current); rafRef.current = null; }
                    return synth.paused === true;
                };
                session.resume = () => {
                    try {
                        if (!session.nativePause || synth.paused === false) { devicePauseUnavailable(); return; }
                        const heldMs = performance.now() - pausedAt;
                        startTs += heldMs;
                        if (boundarySeen) lastWordBoundaryAt += heldMs;
                        synth.resume();
                        if (synth.paused === true) {
                            // Some device engines expose resume() but ignore it.
                            // Give a native state transition a moment to arrive.
                            playbackTimeouts.schedule(() => {
                                if (token !== playTokenRef.current || transportRef.current !== session || session.paused || session.ended) return;
                                if (synth.paused) devicePauseUnavailable();
                                else session.nativePause = false;
                            }, 450);
                        } else session.nativePause = false;
                        if (token === playTokenRef.current && !session.ended) {
                            if (rafRef.current) cancelAnimationFrame(rafRef.current);
                            rafRef.current = requestAnimationFrame(tick);
                        }
                    } catch (_) { devicePauseUnavailable(); }
                };
                const estMs = Math.max(1500, sentenceText.length * 60) / (playbackSpeedRef.current || 1);
                const tick = () => {
                    if (token !== playTokenRef.current || session.paused || session.ended) return;
                    if (startTs == null) {
                        rafRef.current = null;
                        return;
                    }
                    const now = performance.now();
                    const elapsed = now - startTs;
                    const pct = Math.min(100, (elapsed / estMs) * 100);
                    // Fresh word boundaries outrank the estimate. If a device
                    // stops emitting them, resume the clock instead of freezing.
                    if (!boundarySeen || (now - lastWordBoundaryAt) > 750) {
                        setSweepPct(pct);
                    }
                    if (pct < 100) rafRef.current = requestAnimationFrame(tick);
                    else rafRef.current = null;
                };
                u.onstart = () => {
                    if (token !== playTokenRef.current || transportRef.current !== session || session.paused || session.ended) return;
                    finishAudioLoad(audioLoadOwner);
                    if (startTs == null) startTs = performance.now();
                    if (rafRef.current) cancelAnimationFrame(rafRef.current);
                    rafRef.current = requestAnimationFrame(tick);
                };
                u.onboundary = (event) => {
                    try {
                        const WT = window.AlloModules && window.AlloModules.WordTiming;
                        if (!WT || typeof event.charIndex !== 'number' || token !== playTokenRef.current || session.paused || session.ended) return;
                        const boundaryKind = String(event.name || event.boundaryType || '').toLowerCase();
                        if (boundaryKind && boundaryKind !== 'word') return;
                        if (!boundaryKind && event.charIndex === 0 && !(Number(event.charLength) > 0)) return;
                        boundarySeen = true;
                        lastWordBoundaryAt = performance.now();
                        const pct = WT.weightPctAtCharIndex(sentenceText, event.charIndex);
                        setSweepPct(pct);
                    } catch (e) {}
                };
                // Browser TTS: multiply the natural 0.95 base by the user's
                // playback speed. speechSynthesis rate is clamped by the browser
                // to roughly [0.1, 10], so 0.95 * 0.75 = 0.7125 and 0.95 * 1.5 =
                // 1.425 both land comfortably in range.
                const hostRate = (typeof window !== 'undefined' && typeof window.__alloPlaybackRate === 'number' && Number.isFinite(window.__alloPlaybackRate) && window.__alloPlaybackRate > 0) ? window.__alloPlaybackRate : 1;
                u.rate = Math.max(0.5, Math.min(2, 0.95 * (playbackSpeedRef.current || hostRate || 1)));
                u.pitch = 1.0;
                const deviceMuted = isGloballyMutedNow();
                const voiceVol = Number(typeof window !== 'undefined' ? window.__alloVoiceVolume : NaN);
                u.volume = deviceMuted ? 0 : (Number.isFinite(voiceVol) ? Math.max(0, Math.min(1, voiceVol)) : 0.95);
                if (deviceMuted) {
                    finishAudioLoad(audioLoadOwner);
                    notifyGlobalMuted();
                    setIsPlaying(false);
                    return;
                }
                u.onend = () => {
                    if (token !== playTokenRef.current || transportRef.current !== session || session.ended) return;
                    session.ended = true;
                    if (session.paused) { devicePauseUnavailable(); return; }
                    if (rafRef.current) { cancelAnimationFrame(rafRef.current); rafRef.current = null; }
                    setSweepPct(100);
                    if (idx === sentences.length - 1) onListeningPosition?.(null);
                    finishAudioLoad(audioLoadOwner);
                    if (autoAdvanceRef.current && idx < sentences.length - 1) {
                        playbackTimeouts.schedule(() => { if (token === playTokenRef.current) setSentenceIdx(idx + 1); }, 250);
                    } else {
                        setIsPlaying(false);
                    }
                };
                u.onerror = () => { if (token !== playTokenRef.current || transportRef.current !== session) return; session.ended = true; if (session.paused) { devicePauseUnavailable(); return; } finishAudioLoad(audioLoadOwner); if (rafRef.current) { cancelAnimationFrame(rafRef.current); rafRef.current = null; } setIsPlaying(false); };
                window.speechSynthesis.speak(u);
                playbackTimeouts.schedule(() => finishAudioLoad(audioLoadOwner), 2000);
            } catch (e) { finishAudioLoad(audioLoadOwner); setIsPlaying(false); }
            return;
        }

        // Keep unread text in place when neither audio route is available.
        finishAudioLoad(audioLoadOwner);
        setPlaybackFallbackNotice(readerCue('immersive.no_audio', "Audio is unavailable on this device. Try again when a generated voice or browser voice is available."));
        setIsPlaying(false);
    }, [sentences, requestedVoice, language, sentenceLanguages, reducedMotion, scheduleCaptureForStorage, beginAudioLoad, transitionAudioLoad, finishAudioLoad, clearAudioLoad, occurrenceForIndex, playbackTimeouts, releasePlayback, devicePauseUnavailable, canResumeAt, onListeningPosition, isGloballyMutedNow, notifyGlobalMuted, hardStop]);

    // ── Teacher vetting handlers ────────────────────────────────────────
    // Regenerate the CURRENT sentence's audio, then replay so the teacher hears
    // the new take immediately. The ANTI global stores it + persists it into
    // the resource; getAudioUrl (store-first) serves the new clip next play.
    const regenerateCurrent = useCallback(async () => {
        const sentence = sentences[sentenceIdx];
        if (regenBusy || !sentence || typeof window.__alloRegenerateSentenceAudio !== 'function') return;
        setRegenBusy(true);
        hardStop(); setIsPlaying(false);
        const token = playTokenRef.current;
        try {
            const saved = await window.__alloRegenerateSentenceAudio(sentence, { occurrence: occurrenceForIndex(sentenceIdx) });
            if (!saved) throw new Error('Audio regeneration did not save a replacement clip.');
            if (token !== playTokenRef.current) return;
            warmedRef.current.delete(sentenceIdx); // force a fresh fetch of the new clip
            warmPromisesRef.current.delete(sentenceIdx);
            wordTimingsRef.current.delete(sentenceIdx);
            failedMediaRef.current.delete(sentenceIdx);
            setSweepPct(0);
            setIsPlaying(true);
        } catch (e) { if (token === playTokenRef.current) setPlaybackFallbackNotice(readerCue('immersive.regenerate_failed', "Could not regenerate audio. Please try again.")); }
        finally { setRegenBusy(false); }
    }, [regenBusy, sentences, sentenceIdx, hardStop, occurrenceForIndex]);
    // Generate audio for every not-yet-vetted sentence and persist the set.
    const prepareAll = useCallback(async () => {
        if (prepRequestRef.current || !sentences.length) return;
        if (typeof window.__alloPrepareReadAloud !== 'function') { setPrepState({ busy: false, outcome: 'failed' }); return; }
        const request = { controller: new AbortController() };
        prepRequestRef.current = request;
        const current = () => prepRequestRef.current === request;
        setPrepState({ busy: true, done: 0, total: sentences.length });
        try {
            const res = await window.__alloPrepareReadAloud(sentences, (done, total) => {
                if (current()) setPrepState({ busy: true, done, total });
            }, { signal: request.controller.signal });
            if (!current()) return;
            const remaining = Math.max(0, Number(res?.remaining) || 0);
            const failed = Math.max(0, Number(res?.failed) || 0);
            const saved = res?.ok === true && !remaining && !failed && !res.failure;
            setPrepState({
                busy: false, outcome: saved ? 'saved' : res?.cancelled || request.controller.signal.aborted ? 'stopped' : 'failed',
                done: Number(res?.generated) || 0, total: Number(res?.total) || sentences.length,
                failed, remaining, bytes: Number(res?.bytes) || 0
            });
        } catch (_) {
            if (current()) setPrepState(previous => ({ ...previous, busy: false, outcome: request.controller.signal.aborted ? 'stopped' : 'failed' }));
        } finally { if (current()) prepRequestRef.current = null; }
    }, [sentences]);
    // Record the teacher’s own voice for the CURRENT sentence, sentence by
    // sentence. The store is voice-source-agnostic, so the recording plays
    // through karaoke like any clip; tagged human-teacher for honest
    // provenance. Click to start, click to stop → stores + replays the take.
    // Play back the STUDENT’s own recording of the current sentence (their
    // lane), separate from the teacher/AI read-along. Transient Audio so it
    // does not disturb the sweep player.
    const playStudentTake = useCallback(() => {
        try {
            const sentence = sentences[sentenceIdx];
            const occurrence = occurrenceForIndex(sentenceIdx);
            const url = inspectSentenceAudio(sentence, 'student', occurrence)?.url;
            if (!url) return;
            try { if (audioRef.current) { audioRef.current.pause(); audioRef.current = null; } } catch (e) {}
            if (rafRef.current) { cancelAnimationFrame(rafRef.current); rafRef.current = null; }
            hardStop(); setIsPlaying(false);
            const _irWordMuted = isGloballyMutedNow();
            if (_irWordMuted) { notifyGlobalMuted(); return; }
            const a = new Audio(url);
            a.playbackRate = playbackSpeedRef.current || 1;
            audioRef.current = a;
            a.onended = () => { if (audioRef.current === a) audioRef.current = null; };
            a.onerror = () => {
                if (audioRef.current === a) audioRef.current = null;
                try { window.__alloQuarantineReadAloudAudio?.(sentence, { code: 'playback-error' }, { lane: 'student', occurrence }); } catch (_) {}
            };
            a.play().catch((error) => { if (error?.name !== 'NotAllowedError') a.onerror?.(); });
        } catch (e) {}
    }, [sentences, sentenceIdx, occurrenceForIndex, hardStop, inspectSentenceAudio, isGloballyMutedNow, notifyGlobalMuted]);
    const cancelRecordingPermission = useCallback(() => {
        recordingPendingRef.current = null;
        setRecordingPermissionPending(false);
    }, []);
    useEffect(() => {
        if (!isOpen) return;
        if (recordingPermissionPending) recordingPermissionPanelRef.current?.focus();
        else if (recordingPermissionFocusRef.current) {
            recordingPermissionFocusRef.current = false;
            recordingButtonRef.current?.focus();
        }
    }, [isOpen, recordingPermissionPending, recording]);
    const protectRecordingTransition = useCallback((cancelPermission = false) => {
        if (recordingPendingRef.current) {
            if (!cancelPermission) { recordingPermissionPanelRef.current?.focus(); return true; }
            cancelRecordingPermission();
        }
        const active = _recRef.current;
        if (recordingCloseIntentRef.current) setRecordingTransitionNotice('');
        if (!active) return false;
        recordingTransitionRef.current = true;
        if (!recordingCloseIntentRef.current) setRecordingTransitionNotice(readerCue('immersive.recording_pending', "Your recording is being kept. Once it is saved or discarded, try that action again."));
        try { if (active.rec.state !== 'inactive') active.rec.stop(); }
        catch (_) { setRecordingTransitionNotice(readerCue('immersive.recording_stop_failed', "The recording could not stop yet. Use Stop recording before leaving.")); }
        return true;
    }, [cancelRecordingPermission]);
    const previewRecordingDraft = useCallback(() => {
        const draft = recordingDraftRef.current;
        if (!draft?.blob?.size || draft.session !== recordingSessionRef.current) return;
        if (recordingPreviewRef.current) { stopRecordingPreview(); return; }
        if (typeof window !== 'undefined' && typeof window.__alloIsGlobalMuted === 'function' && window.__alloIsGlobalMuted()) {
            setRecordingDownloadNotice(readerCue('immersive.muted_preview', "App sound is muted. Unmute sound to preview this take."));
            return;
        }
        hardStop(); setIsPlaying(false);
        let url;
        try {
            url = URL.createObjectURL(draft.blob);
            const audio = new Audio(url), preview = { audio, url };
            recordingPreviewRef.current = preview; audioRef.current = audio;
            audio.playbackRate = playbackSpeedRef.current || 1;
            const failed = () => { if (recordingPreviewRef.current !== preview) return; stopRecordingPreview(); setRecordingDownloadNotice(readerCue('immersive.preview_failed', "This take could not play. Your recording is still here; try previewing again or download it.")); };
            audio.onended = () => { if (recordingPreviewRef.current === preview) stopRecordingPreview(); };
            audio.onerror = failed; setRecordingPreviewPlaying(true);
            Promise.resolve(audio.play()).catch(failed);
        } catch (_) { if (url && !recordingPreviewRef.current) URL.revokeObjectURL(url); stopRecordingPreview(); setRecordingDownloadNotice(readerCue('immersive.preview_failed', "This take could not play. Your recording is still here; try previewing again or download it.")); }
    }, [hardStop, stopRecordingPreview]);
    const saveRecordingDraft = useCallback(async () => {
        const draft = recordingDraftRef.current;
        if (!draft || draft.saving || draft.session !== recordingSessionRef.current) return;
        draft.saving = true; setRecordingSaveState('saving');
        try {
            const save = draft.teacher ? window.__alloStoreRecordedSentenceAudio : window.__alloStoreStudentSentenceAudio;
            const ok = typeof save === 'function' && (draft.teacher
                ? await save(draft.sentence, draft.blob, 'human-teacher', { occurrence: draft.occurrence })
                : await save(draft.sentence, draft.blob, { occurrence: draft.occurrence }));
            if (recordingDraftRef.current !== draft || draft.session !== recordingSessionRef.current) return;
            if (!ok) { setRecordingSaveState('failed'); return; }
            stopRecordingPreview(); recordingDraftRef.current = null; setRecordingSaveState('saved'); setRecordingCloseRequested(false);
            if (recordingCloseIntentRef.current) {
                recordingCloseIntentRef.current = false;
                recordingOnCloseRef.current();
                return;
            }
            if (draft.teacher) { warmedRef.current.delete(draft.index); warmPromisesRef.current.delete(draft.index); wordTimingsRef.current.delete(draft.index); failedMediaRef.current.delete(draft.index); setSweepPct(0); if (!recordingTransitionRef.current) setIsPlaying(true); }
            else { setStudentTakeTick(x => x + 1); if (!recordingTransitionRef.current) playStudentTake(); }
        } catch (_) {
            if (recordingDraftRef.current === draft && draft.session === recordingSessionRef.current) setRecordingSaveState('failed');
        } finally { draft.saving = false; }
    }, [playStudentTake, stopRecordingPreview]);
    const downloadRecordingDraft = useCallback(() => {
        const draft = recordingDraftRef.current;
        if (!draft?.blob?.size || draft.session !== recordingSessionRef.current) return;
        let url, link;
        try {
            const type = String(draft.blob.type || '').split(';')[0].toLowerCase();
            const extension = ({ 'audio/webm': 'webm', 'video/webm': 'webm', 'audio/ogg': 'ogg', 'audio/mp4': 'm4a', 'audio/x-m4a': 'm4a', 'audio/m4a': 'm4a', 'audio/wav': 'wav', 'audio/x-wav': 'wav', 'audio/mpeg': 'mp3', 'audio/mp3': 'mp3', 'audio/aac': 'aac', 'audio/x-aac': 'aac', 'audio/flac': 'flac', 'audio/x-flac': 'flac' })[type] || 'bin';
            url = URL.createObjectURL(draft.blob); link = document.createElement('a');
            link.href = url; link.download = 'read-along-' + (draft.teacher ? 'teacher' : 'my') + '-sentence-' + (draft.index + 1) + '.' + extension;
            document.body.appendChild(link); link.click();
            setRecordingDownloadNotice(readerCue('immersive.download_started', "Download started. Check your downloads before discarding this take."));
        } catch (_) { setRecordingDownloadNotice(readerCue('immersive.download_failed', "The download could not start. Your take is still here; try again.")); }
        finally { link?.remove(); if (url) setTimeout(() => { try { URL.revokeObjectURL(url); } catch (_) {} }, 30000); }
    }, []);
    const discardRecordingDraft = useCallback(() => {
        if (!recordingDraftRef.current || recordingDraftRef.current.saving) return;
        const shouldClose = recordingCloseIntentRef.current;
        recordingCloseIntentRef.current = false;
        stopRecordingPreview(); recordingDraftRef.current = null; setRecordingSaveState(null); setRecordingCloseRequested(false);
        if (shouldClose) recordingOnCloseRef.current();
    }, [stopRecordingPreview]);
    const cancelRecordingClose = useCallback(() => {
        recordingCloseIntentRef.current = false; setRecordingCloseRequested(false); setRecordingTransitionNotice('');
        (recordingRecoveryRef.current || recordingCloseButtonRef.current)?.focus();
    }, []);
    const requestRecordingClose = useCallback(() => {
        cancelRecordingPermission();
        recordingCloseIntentRef.current = true; recordingTransitionRef.current = true;
        hardStop(); setIsPlaying(false);
        if (protectRecordingTransition()) { setRecordingCloseRequested(true); return; }
        if (recordingDraftRef.current) {
            setRecordingCloseRequested(true);
            recordingRecoveryRef.current?.focus();
            return;
        }
        recordingCloseIntentRef.current = false; setRecordingCloseRequested(false);
        onClose();
    }, [hardStop, onClose, protectRecordingTransition, cancelRecordingPermission]);
    useEffect(() => {
        if (!recordingCloseRequested) return;
        if (!recording && !recordingDraftRef.current) setRecordingTransitionNotice('');
        (recordingRecoveryRef.current || recordingClosePanelRef.current)?.focus();
    }, [recordingCloseRequested, recordingSaveState, recording]);
    useEffect(() => {
        if (!isOpen) return;
        const warn = event => { if (_recRef.current || recordingDraftRef.current) { event.preventDefault(); event.returnValue = ''; } };
        window.addEventListener('beforeunload', warn);
        return () => window.removeEventListener('beforeunload', warn);
    }, [isOpen]);
    const recordCurrent = useCallback(async () => {
        const sentence = sentences[sentenceIdx];
        if (!sentence) return;
        if (recording) {
            try { const r = _recRef.current; if (r && r.rec && r.rec.state !== 'inactive') r.rec.stop(); } catch (e) {}
            return;
        }
        if (recordingPendingRef.current || recordingDraftRef.current) return;
        recordingCloseIntentRef.current = false;
        setRecordingSaveState(null); setRecordingCloseRequested(false);
        recordingTransitionRef.current = false; setRecordingTransitionNotice('');
        const request = { session: recordingSessionRef.current };
        recordingPendingRef.current = request;
        recordingPermissionFocusRef.current = true;
        setRecordingPermissionPending(true);
        setPlaybackFallbackNotice('');
        const session = request.session;
        const ownsRequest = () => recordingPendingRef.current === request && session === recordingSessionRef.current;
        hardStop(); setIsPlaying(false);
        let stream;
        try {
            stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            if (!ownsRequest()) { stream.getTracks().forEach(track => track.stop()); return; }
            const rec = new MediaRecorder(stream);
            const chunks = [];
            const recordingState = { rec, stream, timer: null, totalBytes: 0, tooLarge: false, failed: false };
            const cleanupRecording = () => {
                if (recordingState.timer) { clearTimeout(recordingState.timer); recordingState.timer = null; }
                try { stream.getTracks().forEach(tr => tr.stop()); } catch (e) {}
                if (_recRef.current === recordingState) _recRef.current = null;
                setRecording(false);
            };
            rec.ondataavailable = (e) => {
                if (!e.data || !e.data.size) return;
                recordingState.totalBytes += e.data.size;
                if (recordingState.totalBytes > 2 * 1024 * 1024) {
                    recordingState.tooLarge = true;
                    try { if (rec.state !== 'inactive') rec.stop(); } catch (_) {}
                    return;
                }
                chunks.push(e.data);
            };
            rec.onerror = () => {
                cleanupRecording();
                recordingState.failed = true;
                setPlaybackFallbackNotice(readerCue('immersive.microphone_interrupted', "Recording stopped because the microphone stream failed."));
            };
            rec.onstop = async () => {
                cleanupRecording();
                if (recordingState.failed || session !== recordingSessionRef.current) return;
                if (recordingState.tooLarge) {
                    setPlaybackFallbackNotice(readerCue('immersive.recording_limit', "Recording stopped at the 2 MB per-sentence limit. Try a shorter take."));
                    return;
                }
                if (!chunks.length) return;
                const blob = new Blob(chunks, { type: rec.mimeType || 'audio/webm' });
                if (!blob.size || blob.size > 2 * 1024 * 1024) {
                    setPlaybackFallbackNotice(readerCue('immersive.recording_too_large', "The recording is too large to save. Try a shorter take."));
                    return;
                }
                setRecordingDownloadNotice('');
                recordingDraftRef.current = { blob, sentence, index: sentenceIdx, occurrence: occurrenceForIndex(sentenceIdx), teacher: !!isTeacher, session, saving: false };
                await saveRecordingDraft();
            };
            hardStop(); setIsPlaying(false);
            _recRef.current = recordingState;
            rec.start(1000);
            recordingState.timer = setTimeout(() => {
                try { if (rec.state !== 'inactive') rec.stop(); } catch (_) { cleanupRecording(); }
            }, 60000);
            setRecording(true);
        } catch (e) {
            try { stream?.getTracks().forEach(track => track.stop()); } catch (_) {}
            if (!ownsRequest()) return;
            setPlaybackFallbackNotice(readerCue('immersive.microphone_failed', "Could not record. Check microphone access and try again."));
            try { _recRef.current?.stream?.getTracks?.().forEach(tr => tr.stop()); } catch (_) {}
            _recRef.current = null;
            setRecording(false);
        }
        finally { if (recordingPendingRef.current === request) { recordingPendingRef.current = null; setRecordingPermissionPending(false); } }
    }, [recording, sentences, sentenceIdx, isTeacher, hardStop, occurrenceForIndex, saveRecordingDraft]);
    // Invalidate pending grants and release the microphone on every session exit.
    useEffect(() => {
        recordingCloseIntentRef.current = false; setRecordingPermissionPending(false); setRecording(false); setRecordingSaveState(null); setRecordingCloseRequested(false); setRecordingDownloadNotice(''); setRecordingTransitionNotice('');
        return () => {
            stopRecordingPreview(); recordingDraftRef.current = null; recordingTransitionRef.current = false; recordingCloseIntentRef.current = false;
            recordingSessionRef.current++; recordingPendingRef.current = null; recordingPermissionFocusRef.current = false;
            const r = _recRef.current; _recRef.current = null;
            if (!r) return;
            if (r.timer) clearTimeout(r.timer);
            r.failed = true;
            try { if (r.rec.state !== 'inactive') r.rec.stop(); } catch (_) {}
            try { r.stream.getTracks().forEach(track => track.stop()); } catch (_) {}
        };
    }, [isOpen, sentenceIdx, text, sentenceList, isTeacher, stopRecordingPreview]);

    // Start / restart playback when sentenceIdx changes while playing, or when play toggles on
    useEffect(() => {
        const wasPlaying = playbackWasPlayingRef.current;
        playbackWasPlayingRef.current = isOpen && isPlaying;
        if (!isOpen) return;
        if (!isPlaying) { if (wasPlaying && !transportRef.current?.paused) hardStop(); return; }
        playSentence(sentenceIdx);
        // Intentional: playSentence already stops prior audio. Don't return cleanup here to avoid
        // double-stop during sentence transitions (the next call handles it).
    }, [sentenceIdx, isOpen, isPlaying, playSentence, hardStop]);

    // Pause holds the active clip/utterance; stopping a load or changing the
    // sentence still aborts the request and releases everything it owned.
    const togglePlayback = useCallback(() => {
        if (!sentences.length || protectRecordingTransition() || recordingDraftRef.current) return;
        if (!isPlaying) { setIsPlaying(true); return; }
        const active = transportRef.current;
        if (!isAudioLoading && active && !active.ended && active.idx === sentenceIdx && active.token === playTokenRef.current) {
            playbackTimeouts.clear();
            active.paused = true;
            let held = false;
            try { held = active.pause(); } catch (_) {}
            if (!held) {
                if (active.kind === 'speech') devicePauseUnavailable();
                else hardStop();
            }
        } else hardStop();
        setIsPlaying(false);
    }, [isPlaying, isAudioLoading, sentenceIdx, sentences.length, hardStop, devicePauseUnavailable, playbackTimeouts, protectRecordingTransition]);

    const goToSentence = useCallback(next => {
        if (protectRecordingTransition(true)) return;
        if (recordingDraftRef.current) { recordingRecoveryRef.current?.focus(); return; }
        const idx = Math.max(0, Math.min(sentences.length - 1, next));
        if (idx !== sentenceIdx) { hardStop(); setSentenceIdx(idx); setSweepPct(0); }
    }, [sentenceIdx, sentences.length, hardStop, protectRecordingTransition]);

    // Keyboard shortcuts
    useEffect(() => {
        if (!isOpen) return;
        const handler = (e) => {
            if (!isTopOverlayTrap(dialogRef.current)) return;
            if (e.target?.closest?.('[data-allo-reading-settings]')) return;
            if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || isImeComposing(e)) return;
            if (e.key !== 'Escape' && isInteractiveShortcutTarget(e.target)) return;
            if (e.code === 'Space') { e.preventDefault(); togglePlayback(); }
            else if (e.code === 'ArrowRight') { e.preventDefault(); goToSentence(sentenceIdx + (isRtlPassage ? -1 : 1)); }
            else if (e.code === 'ArrowLeft')  { e.preventDefault(); goToSentence(sentenceIdx + (isRtlPassage ? 1 : -1)); }
            else if (e.code === 'PageDown') { e.preventDefault(); goToSentence(sentenceIdx + 3); }
            else if (e.code === 'PageUp') { e.preventDefault(); goToSentence(sentenceIdx - 3); }
            else if (e.code === 'Home') { e.preventDefault(); goToSentence(0); }
            else if (e.code === 'End') { e.preventDefault(); goToSentence(sentences.length - 1); }
            else if (e.key === '+' || e.key === '=') { e.preventDefault(); updateKaraokeSize(s => s + 10); }
            else if (e.key === '-' || e.key === '_') { e.preventDefault(); updateKaraokeSize(s => s - 10); }
            else if (karaokeSingleKeys && e.key === '0') { e.preventDefault(); updateKaraokeSize(100); }
            else if (e.key === 'Escape') {
                try { if (e.target?.matches?.('select:open')) return; } catch (_) {}
                const openDetails = e.target?.closest?.('details[open]');
                if (openDetails && dialogRef.current?.contains(openDetails)) {
                    e.preventDefault();
                    e.stopPropagation();
                    openDetails.open = false;
                    openDetails.querySelector(':scope > summary')?.focus({ preventScroll: true });
                    return;
                }
                e.preventDefault();
                e.stopPropagation();
                requestRecordingClose();
            } else {
                if (!karaokeSingleKeys) return;
                const rates = [0.75, 1, 1.25, 1.5];
                if (e.key === '[') {
                    e.preventDefault();
                    const i = rates.indexOf(playbackSpeedRef.current);
                    setPlaybackSpeed(rates[Math.max(0, (i === -1 ? 1 : i) - 1)]);
                } else if (e.key === ']') {
                    e.preventDefault();
                    const i = rates.indexOf(playbackSpeedRef.current);
                    setPlaybackSpeed(rates[Math.min(rates.length - 1, (i === -1 ? 1 : i) + 1)]);
                } else if (e.key === 'r' || e.key === 'R') {
                    e.preventDefault();
                    goToSentence(0);
                    announceKaraoke(readerCue('immersive.returned_start', "Returned to start"));
                }
            }
        };
        window.addEventListener('keydown', handler);
        return () => window.removeEventListener('keydown', handler);
    }, [isOpen, requestRecordingClose, sentenceIdx, sentences.length, togglePlayback, goToSentence, hardStop, updateKaraokeSize, setPlaybackSpeed, announceKaraoke, isRtlPassage, karaokeSingleKeys]);

    const karaokeTouchSwipeRef = useRef(null);

    const selectedSentence = sentences[sentenceIdx];
    const activeSentenceTimingModel = useMemo(() => {
        const sText = String(selectedSentence || '');
        try {
            const WT = typeof window !== 'undefined' && window.AlloModules && window.AlloModules.WordTiming;
            const model = WT && typeof WT.tokenWeights === 'function' ? WT.tokenWeights(sText) : null;
            if (model && Array.isArray(model.parts) && Array.isArray(model.weights)) return model;
        } catch (e) {}
        const unspacedRe = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Thai}\p{Script=Lao}\p{Script=Khmer}\p{Script=Myanmar}]/u;
        const rawParts = sText.split(/(\s+)/);
        const parts = rawParts.some(p => p && !/^\s+$/.test(p) && unspacedRe.test(p))
            ? rawParts.flatMap(p => (!p ? [] : (/^\s+$/.test(p) || !unspacedRe.test(p)) ? [p] : segmentFocusWords(p, language)))
            : rawParts;
        const pauseBonus = (word) => {
            const tail = String(word).replace(/["'”’\)\]\u300D\u300F\uFF09\u3011\u00BB]*$/, '').slice(-1);
            if (/[.!?。！？؟।۔]/.test(tail)) return 5;
            if (/[,;:，、；：؛]/.test(tail)) return 3;
            if (/[—–]/.test(tail)) return 3;
            return 0;
        };
        let prevWord = '';
        const weights = parts.map((part, idx) => {
            if (/^\s+$/.test(part)) return part.length + pauseBonus(prevWord);
            if (part !== '') prevWord = part;
            const nextPart = idx + 1 < parts.length ? parts[idx + 1] : '';
            const inlinePause = (part !== '' && nextPart !== '' && !/^\s+$/.test(nextPart)) ? pauseBonus(part) : 0;
            return part.length + inlinePause;
        });
        return { parts, weights, totalWeight: weights.reduce((a, b) => a + b, 0) || 1 };
    }, [selectedSentence, language]);
    const selectedOccurrence = occurrenceForIndex(sentenceIdx);
    const stores = window.AlloModules?.KaraokeAudioStore;
    const referenceRevision = stores?.current?.getRevision?.();
    const studentRevision = stores?.studentCurrent?.getRevision?.();
    const teacherTake = useMemo(() => isOpen && inspectSentenceAudio(selectedSentence, 'reference', selectedOccurrence),
        [isOpen, inspectSentenceAudio, selectedSentence, selectedOccurrence, referenceRevision, regenBusy, prepState]);
    const hasStudentTake = useMemo(() => isOpen && !isTeacher && !playbackOnly && !!inspectSentenceAudio(selectedSentence, 'student', selectedOccurrence)?.url,
        [isOpen, isTeacher, playbackOnly, inspectSentenceAudio, selectedSentence, selectedOccurrence, studentRevision, studentTakeTick]);
    if (!isOpen) return null;
    const idlePlayLabel = retryCurrent ? retryLabel : canResumeAt(sentenceIdx)
        ? safeT(t, 'immersive.resume_sentence', 'Resume')
        : safeT(t, 'immersive_reader.ui.play', 'Play');
    // The status explains progress. The button always names the action it
    // performs, including while the first sentence is being prepared.
    const playActionLabel = !isPlaying ? idlePlayLabel : isAudioLoading
        ? safeT(t, 'immersive_reader.ui.stop_loading_audio', 'Stop loading audio')
        : safeT(t, 'immersive_reader.ui.pause', 'Pause');
    const overallPct = sentences.length > 0
        ? ((sentenceIdx + (sweepPct / 100)) / sentences.length) * 100
        : 0;
    const karaokeRemainingWords = sentences.slice(sentenceIdx).reduce((sum, s) => sum + segmentFocusWords(s, language).length, 0);
    const karaokeTimeLeft = _formatRemainingTime(karaokeRemainingWords, Math.round(160 * (playbackSpeed || 1)), t);

    const renderSentence = (sText, idx) => {
        const isActive = idx === sentenceIdx;
        const isPast = idx < sentenceIdx;
        if (isActive) {
            // Reduced motion still reports the real playhead to assistive technology.
            const pct = reducedMotion ? (sweepPct > 5 ? 100 : 0) : sweepPct;
            // Word-level sweep in reading order. A single background-clip gradient
            // across the WHOLE sentence looks correct only while the sentence fits
            // on one line: once the text wraps (which it almost always does at this
            // font size in a max-w-3xl column), `linear-gradient(to right, …)`
            // repaints the SAME horizontal band on every wrapped line instead of
            // following reading order, so the colored region drifts out of sync with
            // the spoken words (the "slightly off" highlight). Splitting the sentence
            // into per-word inline boxes lets the browser wrap naturally while the
            // fill advances strictly in reading order — matching the leveled-text
            // reader's accuracy while preserving the karaoke sweep feel.
            //
            // Pacing is PUNCTUATION-AWARE. Base weight is a word's character count
            // (length ≈ speaking time), but Gemini TTS lingers at commas/periods
            // while the audio clock keeps advancing — so we fold a pause "bonus"
            // into the whitespace GAP that follows a punctuated word. That makes the
            // pause belong to the gap: the word stays fully lit while the fill rests
            // in the space, then resumes on the next word — instead of the sweep
            // running ahead through the silence. Weights are character-equivalents;
            // the bonuses mirror the Focus Reader's chunkDelayFor punctuation tiers.
            // Token weights come from the WordTiming module when loaded — the
            // SAME model that maps audio time → sweep pct, so the painted fill
            // and the derived timings can never disagree. The inline fallback
            // below must stay rule-identical to WordTiming.tokenWeights.
            const { parts, weights, totalWeight } = activeSentenceTimingModel;
            const filledChars = (pct / 100) * totalWeight; // "filled weight" in the same units
            let charAcc = 0;
            return (
                <span
                    key={idx}
                    ref={el => { activeSentenceRef.current = el; }}
                    aria-current="true"
                    role="button"
                    data-karaoke-sentence={idx}
                    tabIndex={0}
                    onKeyDown={(e) => { if (e.ctrlKey || e.metaKey || e.altKey || isImeComposing(e)) return; if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (!e.repeat) togglePlayback(); } }}
                    onClick={() => { if (protectRecordingTransition() || recordingDraftRef.current) return; setSentenceIdx(idx); if (!isPlaying) setIsPlaying(true); }}
                    style={{ fontWeight: 700, cursor: 'pointer', borderRadius: 2 }}
                >
                    {parts.map((part, pi) => {
                        const start = charAcc;
                        charAcc += weights[pi];
                        // Whitespace inherits color and only marks wrap points — no styling.
                        // Its weight (incl. any pause bonus) still advances the fill so the
                        // sweep rests in the gap during a punctuation pause.
                        if (/^\s+$/.test(part)) return part;
                        const end = charAcc;
                        if (end <= filledChars) {
                            // Already spoken.
                            return <span key={pi} style={{ color: c.sweep, transition: reducedMotion ? 'none' : 'color 0.12s linear' }}>{part}</span>;
                        }
                        if (start >= filledChars) {
                            // Not yet reached.
                            return <span key={pi} style={{ color: c.dim }}>{part}</span>;
                        }
                        // The word currently being spoken — fill it in reading direction with a
                        // gradient. A single word rarely wraps, so a horizontal gradient
                        // is accurate here and gives a smooth sub-word sweep.
                        const wPct = Math.max(0, Math.min(100, ((filledChars - start) / (weights[pi] || 1)) * 100));
                        const wordBg = 'linear-gradient(' + (isRtlPassage ? 'to left' : 'to right') + ', ' + c.sweep + ' 0%, ' + c.sweep + ' ' + wPct + '%, ' + c.dim + ' ' + wPct + '%, ' + c.dim + ' 100%)';
                        return (
                            <span key={pi} className="allo-karaoke-active-word" style={{
                                backgroundImage: wordBg,
                                WebkitBackgroundClip: 'text',
                                backgroundClip: 'text',
                                WebkitTextFillColor: 'transparent',
                                color: 'transparent'
                            }}>{part}</span>
                        );
                    })}
                </span>
            );
        }
        return (
            <span
                key={idx}
                role="button"
                data-karaoke-sentence={idx}
                tabIndex={-1}
                onKeyDown={(e) => { if (e.ctrlKey || e.metaKey || e.altKey || isImeComposing(e)) return; if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); goToSentence(idx); } }}
                onClick={() => goToSentence(idx)}
                style={{
                    color: c.dim,
                    opacity: 1,
                    transition: reducedMotion ? 'none' : 'opacity 0.3s',
                    cursor: 'pointer'
                }}
            >
                {sText}
            </span>
        );
    };


    return (
        <div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="karaoke-reader-dialog-title" tabIndex={-1} data-immersive-reader="true" data-immersive-theme-tone={theme === 'highContrast' ? 'high-contrast' : theme === 'dark' ? 'dark' : 'light'} className="fixed inset-0 z-[300] overflow-y-auto flex flex-col animate-in fade-in duration-200 motion-reduce:animate-none" style={{ backgroundColor: c.bg, color: c.ink, overflowWrap: 'anywhere' }}>
            <style>{`@media (forced-colors: active) { .allo-karaoke-active-word { background: Highlight !important; background-image: none !important; -webkit-background-clip: border-box !important; background-clip: border-box !important; -webkit-text-fill-color: HighlightText !important; color: HighlightText !important; forced-color-adjust: none; text-decoration: underline; } }`}</style>
            <a href="#karaoke-reading-content" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-1/2 focus:-translate-x-1/2 focus:z-[310] focus:px-4 focus:py-2 focus:rounded-lg focus:bg-indigo-700 focus:text-white focus:font-bold focus:outline-2 focus:outline-offset-2 focus:outline-white">{safeT(t, 'immersive.skip_to_reading', 'Skip to reading')}</a>
            <div className="shrink-0 p-4 flex justify-between items-center gap-3 flex-wrap">
                <div className="flex min-w-0 items-center gap-3">
                    <button type="button" ref={recordingCloseButtonRef} onClick={requestRecordingClose} aria-label={safeT(t, 'common.back', 'Back')} className="min-h-11 min-w-11 inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-full hover:bg-black/5 transition-colors motion-reduce:transition-none" style={{ color: c.ink }}>
                        <ArrowLeft size={20} aria-hidden="true" />
                        <span className="hidden sm:inline text-xs font-bold">{safeT(t, 'common.back', 'Back')}</span>
                    </button>
                    <div className="flex min-w-0 flex-col">
                        <h2 id="karaoke-reader-dialog-title" className="font-bold text-base">{safeT(t, 'immersive.audio_read_along', 'Audio Read-Along')}</h2>
                        <span className="text-xs" style={{ color: c.dim }}>{safeT(t, "immersive_reader.ui.sentence", "Sentence")} {sentences.length > 0 ? sentenceIdx + 1 : 0} / {sentences.length}{karaokeTimeLeft ? <span data-karaoke-time-left=""> · {karaokeTimeLeft}</span> : null} {safeT(t, "immersive_reader.ui.read_along_sweep", "· read-along sweep")}{teacherTake?.url && teacherTake.source === 'human-teacher' ? ' · 🎤 ' + safeT(t, 'immersive.teacher_recording', 'Teacher recording') : ''}</span>
                        {playbackNotice ? (
                            <span className="inline-flex flex-wrap items-center gap-2 text-xs font-semibold max-w-xl" role="status" aria-live="polite" style={{ color: c.sweep }}>
                                <span>{playbackNotice}</span>
                                {mutedPlayNotice && typeof window !== 'undefined' && typeof window.__alloSetGlobalMute === 'function' ? (
                                    <button
                                        type="button"
                                        data-karaoke-unmute="true"
                                        onClick={handleUnmuteAndPlay}
                                        className="min-h-11 px-3 py-1 rounded-full font-bold transition-colors motion-reduce:transition-none"
                                        style={{ background: c.accent, color: c.ink, border: `1px solid ${c.sweep}66` }}
                                    >
                                        {safeT(t, 'immersive.unmute_and_play', 'Unmute & play')}
                                    </button>
                                ) : null}
                            </span>
                        ) : null}
                    </div>
                </div>
                <div className="flex items-center gap-4 flex-wrap text-xs font-bold">
                    {isTeacher && !playbackOnly && (
                        <div className="flex min-w-0 max-w-full flex-wrap items-center gap-2" role="group" aria-label={safeT(t, 'immersive.teacher_audio_tools', 'Read-aloud tools')}>
                            <label className="min-h-11 flex items-center gap-1.5 cursor-pointer" title={safeT(t, 'immersive.save_readaloud_tip', 'Save each sentence shortly after it starts playing into this resource, so students hear your vetted audio instantly on any device.')}>
                                <input type="checkbox" checked={captureOn} onChange={e => setCaptureOn(e.target.checked)} aria-label={safeT(t, "immersive.save_readaloud", "Save read-aloud as I listen")} />
                                <span>{'💾'} {safeT(t, 'immersive.save_readaloud', 'Save read-aloud')}</span>
                            </label>
                            {captureSaveState.pending > 0 && (
                                <span role="status" aria-live="polite" style={{ color: c.sweep }}>
                                    {safeT(t, 'immersive.saving_readaloud', 'Saving')} {captureSaveState.pending}
                                </span>
                            )}
                            {captureOn && captureSaveState.pending === 0 && captureSaveState.failed === 0 && sentences.length > 0 && sentences.every((s, idx) => !!inspectSentenceAudio(s, 'reference', occurrenceForIndex(idx))?.url) && (
                                <span role="status" aria-live="polite" data-karaoke-all-saved="true" className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold" style={{ background: c.accent, color: c.ink, border: `1px solid ${c.sweep}55` }}>
                                    {'✓'} {safeT(t, 'immersive.all_sentences_saved', 'All sentences saved')}
                                </span>
                            )}
                            {captureSaveState.failed > 0 && captureSaveState.limit && (
                                <span role="alert" title={captureMessage} style={{ color: '#b45309' }}>
                                    {safeT(t, 'immersive.readaloud_limit', 'Storage limit reached')} · {captureSaveState.failed}
                                </span>
                            )}
                            {captureSaveState.failed > 0 && !captureSaveState.limit && (
                                <button
                                    type="button"
                                    onClick={retryFailedCaptures}
                                    disabled={captureRetrying}
                                    title={captureMessage || safeT(t, 'immersive.retry_readaloud_tip', 'Retry audio that could not be saved.')}
                                    className="min-h-11 px-3 py-1 rounded-full transition-all motion-reduce:transition-none"
                                    style={{ background: 'transparent', color: '#b91c1c', border: '1px solid #fca5a5', opacity: captureRetrying ? 0.65 : 1 }}
                                >
                                    {captureRetrying ? '…' : '↻'} {safeT(t, 'immersive.retry_failed_saves', 'Retry failed saves')} · {captureSaveState.failed}
                                </button>
                            )}
                            <button type="button"
                                onClick={() => { if (!protectRecordingTransition()) regenerateCurrent(); }}
                                disabled={regenBusy || !!recordingDraftRef.current}
                                title={safeT(t, 'immersive.regenerate_sentence_tip', 'Re-generate the audio for this sentence if it sounds off. Students hear your vetted version.')}
                                className="min-h-11 px-3 py-1 rounded-full transition-all motion-reduce:transition-none flex items-center gap-1"
                                style={{ background: 'transparent', color: c.ink, border: `1px solid ${c.dim}55`, opacity: regenBusy ? 0.6 : 1 }}
                            >
                                {regenBusy ? '…' : '🔄'} {safeT(t, 'immersive.regenerate_sentence', 'Regenerate this sentence')}
                            </button>
                            <button type="button"
                                ref={recordingButtonRef} onClick={recordCurrent}
                                aria-pressed={recording}
                                disabled={recordingPermissionPending || !!recordingDraftRef.current}
                                title={safeT(t, 'immersive.record_sentence_tip', 'Record your own voice for this sentence. Students hear your recording instead of the computer voice.')}
                                className="min-h-11 px-3 py-1 rounded-full transition-all motion-reduce:transition-none flex items-center gap-1"
                                style={{ background: recording ? '#dc2626' : 'transparent', color: recording ? '#fff' : c.ink, border: `1px solid ${recording ? '#dc2626' : c.dim + '55'}` }}
                            >
                                {recording ? `⏹ ${safeT(t, 'immersive.stop_recording', 'Stop recording')}` : `🎤 ${safeT(t, 'immersive.record_sentence', 'Record my voice')}`}
                            </button>
                            <button type="button"
                                disabled={!!recordingDraftRef.current}
                                onClick={() => { if (protectRecordingTransition()) return; if (prepState?.busy) { prepRequestRef.current?.controller.abort(); return; } prepareAll(); }}
                                title={prepState && prepState.busy
                                    ? safeT(t, 'immersive.prepare_readaloud_stop', 'Stop after the current sentence (already-saved audio is kept).')
                                    : safeT(t, 'immersive.prepare_readaloud_tip', 'Generate audio for every sentence and save it into this resource so students hear it instantly on any device.')}
                                className="min-h-11 px-3 py-1 rounded-full transition-all motion-reduce:transition-none flex items-center gap-1"
                                style={{ background: prepState?.outcome === 'saved' ? c.accent : 'transparent', color: c.ink, border: `1px solid ${c.dim}55`, opacity: (prepState && prepState.busy) ? 0.7 : 1 }}
                            >
                                {prepState && prepState.busy
                                    ? `… ${prepState.done}/${prepState.total} ✕`
                                    : prepState?.outcome === 'stopped' ? '↻ ' + safeT(t, 'immersive.continue_preparation', 'Continue preparation')
                                        : prepState?.outcome === 'failed' ? '↻ ' + safeT(t, 'immersive.retry_preparation', 'Retry preparation')
                                            : prepState?.outcome === 'saved' ? '✓ ' + safeT(t, 'immersive.readaloud_saved', 'Saved')
                                                : '💾 ' + safeT(t, 'immersive.prepare_readaloud', 'Prepare read-aloud for students')}
                            </button>
                            {prepState?.outcome && <p role="status" aria-live="polite" className="basis-full text-sm">
                                {prepState.outcome === 'saved' ? safeT(t, 'immersive.preparation_saved', 'Read-aloud audio is saved.')
                                    : prepState.outcome === 'stopped' ? safeT(t, 'immersive.preparation_stopped', 'Preparation stopped. Already-saved audio is kept. Continue to prepare the remaining sentences.')
                                    : safeT(t, 'immersive.preparation_failed', 'Audio preparation did not finish. Already-saved audio is kept. Retry preparation.')}
                            </p>}
                        </div>
                    )}
                    {!isTeacher && !playbackOnly && (
                        <div className="flex min-w-0 max-w-full flex-wrap items-center gap-2" role="group" aria-label={safeT(t, 'immersive.student_reading_tools', 'My reading')}>
                            <button type="button"
                                ref={recordingButtonRef} onClick={recordCurrent}
                                aria-pressed={recording}
                                disabled={recordingPermissionPending || !!recordingDraftRef.current}
                                title={safeT(t, 'immersive.record_reading_tip', 'Record yourself reading this sentence, then hear it back. The teacher\u2019s read-along stays your reference.')}
                                className="min-h-11 px-3 py-1 rounded-full transition-all motion-reduce:transition-none flex items-center gap-1"
                                style={{ background: recording ? '#dc2626' : 'transparent', color: recording ? '#fff' : c.ink, border: `1px solid ${recording ? '#dc2626' : c.dim + '55'}` }}
                            >
                                {recording ? `⏹ ${safeT(t, 'immersive.stop_recording', 'Stop recording')}`
                                    : '🎤 ' + safeT(t, 'immersive.practice_sentence', 'Practice this sentence')}
                            </button>
                            {hasStudentTake && <button type="button"
                                disabled={!!recordingDraftRef.current} onClick={() => { if (!recordingDraftRef.current && !protectRecordingTransition()) playStudentTake(); }}
                                title={safeT(t, 'immersive.hear_my_reading_tip', 'Play back your own recording of this sentence.')}
                                className="min-h-11 px-3 py-1 rounded-full transition-all motion-reduce:transition-none flex items-center gap-1"
                                style={{ background: 'transparent', color: c.ink, border: `1px solid ${c.dim}55`, opacity: hasStudentTake ? 1 : 0.5 }}
                            >
                                {'▶'} {safeT(t, 'immersive.hear_my_take', 'Play my take')}
                            </button>}
                        </div>
                    )}
                    {recordingPermissionPending && <div ref={recordingPermissionPanelRef} tabIndex={-1} data-recording-permission-pending className="basis-full rounded-lg border p-3 text-sm" style={{ color: c.ink, borderColor: c.dim }}>
                        <p role="status">{safeT(t, 'immersive.microphone_permission_pending', 'Waiting for microphone permission…')}</p>
                        <button type="button" className="mt-2 min-h-11 rounded border px-3" onClick={cancelRecordingPermission}>{safeT(t, 'immersive.cancel_microphone_request', 'Cancel microphone request')}</button>
                    </div>}
                    {recordingCloseRequested && <div ref={recordingClosePanelRef} tabIndex={-1} data-recording-close-pending className="basis-full rounded-lg border p-3 text-sm" style={{ color: c.ink, borderColor: c.dim }}>
                        <p role="status">{recordingSaveState ? safeT(t, 'immersive.recording_close_unsaved', 'Save or discard this recording before closing Audio Read-Along.') : recording ? safeT(t, 'immersive.recording_finishing_close', 'Finishing your recording before closing…') : safeT(t, 'immersive.recording_no_take_close', 'No take was available to save. Review the recording message, then close Audio Read-Along.')}</p>
                        <button type="button" className="mt-2 min-h-11 rounded border px-3" onClick={cancelRecordingClose}>{safeT(t, 'immersive.keep_read_along_open', 'Keep Audio Read-Along open')}</button>
                    </div>}
                    {recordingTransitionNotice && <p role="status" className="basis-full text-sm">{readerCueText(t, recordingTransitionNotice)}</p>}
                    {recordingSaveState && <div ref={recordingRecoveryRef} tabIndex={-1} data-recording-save-state={recordingSaveState} className="basis-full rounded-lg border p-3 text-sm" style={{ color: c.ink, borderColor: c.dim }}>
                        <p role="status" aria-live="polite">{recordingSaveState === 'saving' ? safeT(t, 'immersive.recording_saving', 'Saving recording…') : recordingSaveState === 'saved' ? safeT(t, 'immersive.recording_saved', 'Recording saved.') : safeT(t, 'immersive.recording_save_failed', 'Recording could not be saved. Your take is still here. Retry saving or discard it before leaving this sentence.')}</p>
                        {recordingDownloadNotice && <p role="status">{readerCueText(t, recordingDownloadNotice)}</p>}
                        {recordingSaveState !== 'saved' && <div className="mt-2 flex flex-wrap gap-2">
                            <button type="button" className="min-h-11 rounded border px-3" disabled={recordingSaveState === 'saving'} onClick={saveRecordingDraft}>{safeT(t, 'immersive.retry_recording_save', 'Retry saving')}</button>
                            <button type="button" className="min-h-11 rounded border px-3" aria-pressed={recordingPreviewPlaying} onClick={previewRecordingDraft}>{recordingPreviewPlaying ? safeT(t, 'immersive.stop_take_preview', 'Stop preview') : safeT(t, 'immersive.preview_this_take', 'Preview this take')}</button>
                            <button type="button" className="min-h-11 rounded border px-3" onClick={downloadRecordingDraft}>{safeT(t, 'immersive.download_recording', 'Download this recording')}</button>
                            <button type="button" className="min-h-11 rounded border px-3" disabled={recordingSaveState === 'saving'} onClick={discardRecordingDraft}>{safeT(t, 'immersive.discard_recording', 'Discard recording')}</button>
                        </div>}
                    </div>}
                    <label className="min-h-11 flex items-center gap-2 cursor-pointer">
                        <input type="checkbox" checked={autoAdvance} onChange={e => setAutoAdvance(e.target.checked)} aria-label={safeT(t, 'immersive.auto_advance_aria', 'Auto-advance to next sentence')} />
                        <span style={{ color: c.ink }}>{safeT(t, "immersive_reader.ui.auto_advance", "Auto-advance")}</span>
                    </label>
                    {/* Playback speed. Applies live to Gemini audio (the speed
                        flips on the currently-playing sentence); browser TTS
                        picks it up on the next sentence since speechSynthesis
                        rate is locked once speak() fires. */}
                    <div className="flex min-w-0 max-w-full flex-wrap items-center gap-1" role="group" aria-label={safeT(t, 'immersive.playback_speed_aria', 'Playback speed')}>
                        <span style={{ color: c.dim }}>{safeT(t, 'common.speed', 'Speed')}</span>
                        {[0.75, 1, 1.25, 1.5].map(rate => (
                            <button type="button"
                                key={rate}
                                onClick={() => setPlaybackSpeed(rate)}
                                aria-pressed={playbackSpeed === rate}
                                title={safeT(t, "immersive_reader.ui.playback_speed_x", "Playback speed {v1}x", { v1: rate })}
                                className="min-h-11 min-w-11 px-2.5 py-1 text-xs rounded-full transition-all motion-reduce:transition-none tabular-nums"
                                style={{
                                    background: playbackSpeed === rate ? c.accent : 'transparent',
                                    color: playbackSpeed === rate ? c.ink : c.dim,
                                    border: `1px solid ${playbackSpeed === rate ? c.accent : c.dim + '55'}`,
                                    fontWeight: playbackSpeed === rate ? 800 : 600
                                }}
                            >
                                {rate}×
                            </button>
                        ))}
                    </div>
                    <label className="flex items-center gap-2">
                        <span style={{ color: c.dim }}>{safeT(t, 'settings.text.size', 'Size')}</span>
                        <input data-karaoke-size-control="" aria-label={safeT(t, 'immersive.text_size', 'Text size')} aria-valuetext={`${karaokeSize}%`} type="range" min="80" max="180" step="10" value={karaokeSize} onChange={e => updateKaraokeSize(parseInt(e.target.value, 10))} className="w-20 accent-indigo-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2" />
                        <span className="font-mono w-11 text-end" data-karaoke-size-out="">{karaokeSize}%</span>
                    </label>
                    <label className="flex items-center gap-2">
                        <span style={{ color: c.dim }}>{safeT(t, "immersive_reader.ui.theme", "Theme")}</span>
                        <select aria-label={safeT(t, "immersive_reader.ui.theme", "Theme")} value={theme} onChange={e => setTheme(e.target.value)} className="min-h-11 text-xs rounded px-2 py-1 border" style={{ borderColor: c.ink, background: c.bg, color: c.ink }}>
                            <option value="warm">{safeT(t, "immersive_reader.ui.warm_2", "☀️ Warm")}</option>
                            <option value="dark">{safeT(t, "immersive_reader.ui.dark", "🌙 Dark")}</option>
                            <option value="sepia">{safeT(t, "immersive_reader.ui.sepia", "📜 Sepia")}</option>
                            <option value="highContrast">{safeT(t, 'immersive.theme_contrast', '◐ Contrast')}</option>
                        </select>
                    </label>
                    {isAudioLoading && (
                        <span id="karaoke-audio-loading-status" className="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-extrabold shadow-sm" role="status" aria-live="polite" aria-atomic="true" style={{ color: c.ink, background: c.accent, border: `1px solid ${c.sweep}66` }}>
                            <Loader2 size={15} className="animate-spin motion-reduce:animate-none shrink-0" aria-hidden="true" />
                            <span>{audioLoadingText}</span>
                        </span>
                    )}
                    <button type="button" onClick={() => goToSentence(sentenceIdx - 1)}
                        disabled={!sentences.length || sentenceIdx <= 0 || recordingPermissionPending || !!recordingDraftRef.current}
                        aria-label={safeT(t, 'immersive.prev_sentence', 'Previous sentence')}
                        className="min-h-11 min-w-11 inline-flex items-center justify-center px-2.5 py-1.5 rounded-full text-xs font-bold disabled:opacity-40 disabled:cursor-not-allowed transition-colors motion-reduce:transition-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                        style={{ background: c.dim + '22', color: c.ink }}>
                        <ChevronLeft size={16} aria-hidden="true" />
                    </button>
                    <button type="button" onClick={togglePlayback}
                        disabled={!sentences.length || recordingPermissionPending || !!recordingDraftRef.current} aria-label={playActionLabel} aria-pressed={isPlaying} aria-busy={isAudioLoading} aria-describedby={isAudioLoading ? 'karaoke-audio-loading-status' : undefined}
                        className="min-h-11 inline-flex min-w-[5.5rem] items-center justify-center gap-1.5 px-3 py-1.5 rounded-full font-extrabold transition-colors motion-reduce:transition-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2" style={{ background: c.accent, color: c.ink }}>
                        {isAudioLoading ? <Loader2 size={14} className="animate-spin motion-reduce:animate-none" aria-hidden="true" /> : isPlaying ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
                        <span>{playActionLabel}</span>
                    </button>
                    <button type="button" onClick={() => goToSentence(sentenceIdx + 1)}
                        disabled={!sentences.length || sentenceIdx >= sentences.length - 1 || recordingPermissionPending || !!recordingDraftRef.current}
                        aria-label={safeT(t, 'immersive.next_sentence', 'Next sentence')}
                        className="min-h-11 min-w-11 inline-flex items-center justify-center px-2.5 py-1.5 rounded-full text-xs font-bold disabled:opacity-40 disabled:cursor-not-allowed transition-colors motion-reduce:transition-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                        style={{ background: c.dim + '22', color: c.ink }}>
                        <ChevronRight size={16} aria-hidden="true" />
                    </button>
                    <button type="button" disabled={!!recordingDraftRef.current} onClick={() => { if (protectRecordingTransition(true)) return; hardStop(); setSentenceIdx(0); setSweepPct(0); setIsPlaying(false); announceKaraoke(readerCue('immersive.returned_start', "Returned to start")); }}
                        className="min-h-11 px-3 py-1 rounded text-xs transition-colors motion-reduce:transition-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2" style={{ background: c.dim + '33', color: c.ink }} aria-label={safeT(t, 'a11y.restart_first_sentence', 'Restart from first sentence')}>
                        <span aria-hidden="true">↺ </span>{safeT(t, 'common.activity_controls.restart', 'Restart')}
                    </button>
                    <details data-audio-troubleshooting className="text-xs"><summary className="min-h-11 cursor-pointer content-center px-2">{safeT(t, 'immersive.audio_help', 'Audio help')}</summary>
                    <button type="button" onClick={copyDiagnostics}
                        className="min-h-11 px-3 py-1 rounded text-xs transition-colors motion-reduce:transition-none" style={{ background: c.dim + '33', color: c.ink }}
                        aria-label={diagnosticsCopied ? safeT(t, "immersive_reader.ui.copied_read_aloud_diagnostics_to_clipboard", "Copied read-aloud diagnostics to clipboard") : safeT(t, "immersive_reader.ui.diagnostics_copy_read_aloud_trace_to", "Diagnostics — copy read-aloud trace to clipboard")}
                        title={safeT(t, "immersive_reader.ui.copies_a_technical_trace_of_the", "Copies a technical trace of the last read-aloud attempts — paste it into a bug report if audio gets stuck.")}>
                        {diagnosticsCopied ? safeT(t, "immersive_reader.ui.copied", "✓ Copied") : safeT(t, "immersive_reader.ui.diagnostics", "🩺 Diagnostics")}
                    </button></details>
                </div>
            </div>
            <div data-karaoke-reader-status="" role="status" aria-live="polite" aria-atomic="true" className="sr-only">{readerCueText(t, karaokeAnnouncement)}</div>
            <div id="karaoke-reading-content" tabIndex={-1} className="flex-1 min-h-48 min-w-0 overflow-auto px-6 md:px-16 py-10" style={{ scrollBehavior: reducedMotion ? 'auto' : 'smooth' }}
                onTouchStart={(e) => {
                    const pt = e.touches && e.touches[0];
                    if (pt) karaokeTouchSwipeRef.current = { x: pt.clientX, y: pt.clientY };
                }}
                onTouchEnd={(e) => {
                    const st = karaokeTouchSwipeRef.current; karaokeTouchSwipeRef.current = null;
                    const pt = e.changedTouches && e.changedTouches[0];
                    if (!st || !pt || !sentences.length) return;
                    const dx = pt.clientX - st.x, dy = pt.clientY - st.y;
                    if (Math.abs(dx) >= 48 && Math.abs(dx) > Math.abs(dy) * 1.4) {
                        const isRtl = isRtlPassage || (typeof window !== 'undefined' && window.getComputedStyle && e.currentTarget && window.getComputedStyle(e.currentTarget).direction === 'rtl');
                        const step = (dx < 0 ? 1 : -1) * (isRtl ? -1 : 1);
                        goToSentence(sentenceIdx + step);
                    }
                }}
            >
                {(() => { const kw = typeof wideText === 'boolean' ? wideText : _readSavedWideText(); return (
                <div data-karaoke-stage="" dir={isRtlPassage ? 'rtl' : 'auto'} data-wide-text={kw ? '1' : '0'} className="max-w-3xl mx-auto" style={{ '--allo-karaoke-scale': String(karaokeSize / 100), fontSize: `clamp(${(1.5 * karaokeSize / 100).toFixed(2)}rem, ${(2.4 * karaokeSize / 100).toFixed(2)}vw, ${(2.25 * karaokeSize / 100).toFixed(2)}rem)`, lineHeight: kw ? 2.0 : 1.7, letterSpacing: kw ? '0.08em' : undefined, wordSpacing: kw ? '0.18em' : undefined, fontFamily: _resolveReaderFont(fontFamily) }}>
                    {!sentences.length && <p role="status">{safeT(t, "immersive.no_text", "No text to read. Close the reader and choose a passage.")}</p>}
                    {(() => {
                        const hasBlocks = Array.isArray(sentenceBlocks) && sentenceBlocks.length === sentences.length && sentenceBlocks.some(b => b && typeof b === 'object');
                        if (!hasBlocks) {
                            return sentences.map((s, i) => (
                                <React.Fragment key={i}>{renderSentence(s, i)}{' '}</React.Fragment>
                            ));
                        }
                        const groups = [];
                        sentences.forEach((s, i) => {
                            const meta = (sentenceBlocks[i] && typeof sentenceBlocks[i] === 'object') ? sentenceBlocks[i] : { id: 'p-' + i, type: 'p', level: 0, ordered: false };
                            const prev = groups[groups.length - 1];
                            if (prev && prev.id === meta.id && prev.type === meta.type) {
                                prev.items.push({ s, i });
                            } else {
                                groups.push({ id: meta.id, type: meta.type || 'p', level: meta.level || 0, ordered: !!meta.ordered, items: [{ s, i }] });
                            }
                        });
                        const out = [];
                        for (let gi = 0; gi < groups.length; gi++) {
                            const g = groups[gi];
                            if (g.type === 'li') {
                                const listOrdered = g.ordered;
                                const listItems = [g];
                                while (gi + 1 < groups.length && groups[gi + 1].type === 'li' && groups[gi + 1].ordered === listOrdered) {
                                    gi += 1;
                                    listItems.push(groups[gi]);
                                }
                                const ListTag = listOrdered ? 'ol' : 'ul';
                                out.push(
                                    <ListTag key={'list-' + listItems[0].id} data-karaoke-block="list" className={listOrdered ? 'list-decimal ps-7 my-4 space-y-2' : 'list-disc ps-7 my-4 space-y-2'}>
                                        {listItems.map((li) => (
                                            <li key={'li-' + li.id}>{li.items.map(({ s, i }) => <React.Fragment key={i}>{renderSentence(s, i)}{' '}</React.Fragment>)}</li>
                                        ))}
                                    </ListTag>
                                );
                                continue;
                            }
                            if (g.type === 'heading') {
                                const HeadingTag = g.level <= 1 ? 'h2' : (g.level === 2 ? 'h3' : 'h4');
                                const hSize = g.level <= 1 ? '1.35em' : (g.level === 2 ? '1.2em' : '1.08em');
                                out.push(
                                    <HeadingTag key={'h-' + g.id} data-karaoke-block="heading" data-karaoke-heading-level={g.level || 2} style={{ fontSize: hSize, fontWeight: 800, lineHeight: 1.3, marginTop: out.length === 0 ? 0 : '1.15em', marginBottom: '0.45em' }}>
                                        {g.items.map(({ s, i }) => <React.Fragment key={i}>{renderSentence(s, i)}{' '}</React.Fragment>)}
                                    </HeadingTag>
                                );
                                continue;
                            }
                            if (g.type === 'quote') {
                                out.push(
                                    <blockquote key={'q-' + g.id} data-karaoke-block="quote" className="my-5 ps-5 italic" style={{ borderInlineStart: '4px solid ' + c.sweep }}>
                                        {g.items.map(({ s, i }) => <React.Fragment key={i}>{renderSentence(s, i)}{' '}</React.Fragment>)}
                                    </blockquote>
                                );
                                continue;
                            }
                            out.push(
                                <p key={'p-' + g.id} data-karaoke-block="p" style={{ marginBottom: '0.9em' }}>
                                    {g.items.map(({ s, i }) => <React.Fragment key={i}>{renderSentence(s, i)}{' '}</React.Fragment>)}
                                </p>
                            );
                        }
                        return out;
                    })()}
                </div>
                ); })()}
            </div>
            <div tabIndex={0} className="shrink-0 min-h-11 w-full flex items-center cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400" title={safeT(t, 'immersive.click_to_seek', 'Click or use arrow keys to jump to any spot')} onClick={(e) => {
                if (!sentences.length || !e || !e.currentTarget) return;
                const rect = e.currentTarget.getBoundingClientRect();
                if (!rect || rect.width <= 0) return;
                const rawRatio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
                const isRtl = isRtlPassage || (typeof window !== 'undefined' && window.getComputedStyle && window.getComputedStyle(e.currentTarget).direction === 'rtl');
                const ratio = isRtl ? (1 - rawRatio) : rawRatio;
                goToSentence(Math.min(sentences.length - 1, Math.floor(ratio * sentences.length)));
            }} onKeyDown={(e) => {
                if (!sentences.length) return;
                const isRtl = isRtlPassage || (typeof window !== 'undefined' && window.getComputedStyle && e.currentTarget && window.getComputedStyle(e.currentTarget).direction === 'rtl');
                const fwd = isRtl ? 'ArrowLeft' : 'ArrowRight';
                const back = isRtl ? 'ArrowRight' : 'ArrowLeft';
                let next = null;
                if (e.key === fwd || e.key === 'ArrowDown') next = Math.min(sentences.length - 1, sentenceIdx + 1);
                else if (e.key === back || e.key === 'ArrowUp') next = Math.max(0, sentenceIdx - 1);
                else if (e.key === 'PageDown') next = Math.min(sentences.length - 1, sentenceIdx + 3);
                else if (e.key === 'PageUp') next = Math.max(0, sentenceIdx - 3);
                else if (e.key === 'Home') next = 0;
                else if (e.key === 'End') next = sentences.length - 1;
                if (next === null) return;
                e.preventDefault();
                e.stopPropagation();
                if (e.nativeEvent && typeof e.nativeEvent.stopPropagation === 'function') e.nativeEvent.stopPropagation();
                goToSentence(next);
            }} role="progressbar" aria-keyshortcuts="ArrowLeft ArrowRight ArrowUp ArrowDown PageUp PageDown Home End" aria-valuenow={Math.round(overallPct)} aria-valuemin={0} aria-valuemax={100} aria-valuetext={safeT(t, "immersive_reader.ui.sentence_of", "Sentence {v1} of {v2} ({v3}%)", { v1: sentences.length > 0 ? sentenceIdx + 1 : 0, v2: sentences.length, v3: Math.round(overallPct) })} aria-label={safeT(t, 'a11y.reading_progress', 'Reading progress')}>
                <div className="h-3 w-full" style={{ background: c.dim + '33' }}>
                    <div className="h-full" style={{ width: overallPct + '%', backgroundColor: c.sweep, transition: reducedMotion ? 'none' : 'width 0.2s linear' }} />
                </div>
            </div>
            <div className="px-4 py-2 text-center text-sm" style={{ color: c.dim }}>{karaokeSingleKeys ? safeT(t, 'immersive.karaoke_keys', "Space play/pause · ← → sentences · [ ] speed · +/− size · R restart · Home/End jump · click a sentence to jump · Esc closes") : safeT(t, 'immersive.karaoke_keys_basic', "Space play/pause · ← → sentences · +/− size · Home/End jump · Esc closes")}</div>
        </div>
    );
});

function ReadAlongWithPlace({ listeningPlace, ...props }) {
    const { t } = useContext(LanguageContext);
    const [saved] = useState(() => {
        const index = listeningPlace.read();
        return Number.isInteger(index) && index > 0 && index < props.sentenceList.length ? index : 0;
    });
    const [start, setStart] = useState(saved ? null : 0);
    const lastSaved = useRef(saved || null);
    const remember = useCallback(index => {
        const position = index > 0 ? index : null;
        if (lastSaved.current === position) return;
        lastSaved.current = position;
        listeningPlace.write(position);
    }, [listeningPlace]);
    const dialog = useOverlayDialogFocus(start === null);
    if (start !== null) return <KaraokePlaybackOverlay {...props} initialSentence={start} onListeningPosition={remember} />;
    const placeTheme = _defaultOverlayTheme(props.readingTheme);
    const placeTone = placeTheme === 'highContrast' ? 'high-contrast' : placeTheme === 'dark' ? 'dark' : 'light';
    const cardClass = placeTone === 'high-contrast'
        ? 'w-full max-w-md rounded-2xl bg-black border-2 border-yellow-400 p-6 text-yellow-300 shadow-xl'
        : placeTone === 'dark'
            ? 'w-full max-w-md rounded-2xl bg-slate-900 border border-slate-700 p-6 text-slate-100 shadow-xl'
            : 'w-full max-w-md rounded-2xl bg-white p-6 text-slate-900 shadow-xl';
    const primaryBtnClass = placeTone === 'high-contrast'
        ? 'min-h-11 rounded-lg bg-yellow-400 px-4 font-bold text-black'
        : 'min-h-11 rounded-lg bg-indigo-700 px-4 font-semibold text-white';
    const secondaryBtnClass = placeTone === 'high-contrast'
        ? 'min-h-11 rounded-lg border border-yellow-400 px-4 text-yellow-300'
        : placeTone === 'dark'
            ? 'min-h-11 rounded-lg border border-slate-500 px-4 text-slate-100'
            : 'min-h-11 rounded-lg border border-slate-400 px-4';
    return <div ref={dialog} role="dialog" aria-modal="true" aria-labelledby="listening-place-title" tabIndex={-1} data-immersive-reader="true" data-listening-place-theme={placeTone}
        onKeyDown={event => { if (event.target?.closest?.('[data-allo-reading-settings]')) return; if (!isTopOverlayTrap(dialog.current) || event.ctrlKey || event.metaKey || event.altKey || isImeComposing(event)) return; if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); props.onClose(); } }}
        className="fixed inset-0 z-[300] grid place-items-center overflow-y-auto bg-slate-950/75 p-4">
        <section className={cardClass}>
            <h2 id="listening-place-title" className="text-xl font-bold">{safeT(t, 'immersive.listening_place', 'Your listening place')}</h2>
            <p className="my-3 line-clamp-3" dir="auto">{props.sentenceList[saved]}</p>
            <div data-listening-place-actions="true" onKeyDown={e => {
                if (e.defaultPrevented || isImeComposing(e) || e.altKey || e.ctrlKey || e.metaKey) return;
                if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(e.key)) return;
                const btns = Array.from(e.currentTarget.querySelectorAll('button:not([disabled])'));
                const cur = btns.indexOf(e.target);
                if (cur < 0 || btns.length < 2) return;
                let rtl = false;
                try { rtl = getComputedStyle(e.currentTarget).direction === 'rtl'; } catch (_) { rtl = false; }
                let next = cur;
                if (e.key === 'Home') next = 0;
                else if (e.key === 'End') next = btns.length - 1;
                else if ((e.key === 'ArrowRight' && !rtl) || (e.key === 'ArrowLeft' && rtl)) next = (cur + 1) % btns.length;
                else next = (cur - 1 + btns.length) % btns.length;
                e.preventDefault();
                btns[next]?.focus();
            }} className="flex flex-wrap gap-2">
                <button type="button" className={primaryBtnClass} onClick={() => setStart(saved)}>{safeT(t, 'immersive.continue_sentence', 'Continue at sentence {number}', { number: saved + 1 })}</button>
                <button type="button" className={secondaryBtnClass} onClick={() => { remember(0); setStart(0); }}>{safeT(t, 'immersive.start_over', 'Start over')}</button>
                <button type="button" className={secondaryBtnClass} onClick={props.onClose}>{safeT(t, 'common.close', 'Close')}</button>
            </div>
        </section>
    </div>;
}
const KaraokeReaderOverlay = React.memo(props => props.isOpen && props.listeningPlace && props.sentenceList?.length
    ? <ReadAlongWithPlace key={props.listeningPlace.key} {...props} />
    : <KaraokePlaybackOverlay {...props} />);

window.AlloModules = window.AlloModules || {};
window.AlloModules.segmentFocusWords = segmentFocusWords;
window.AlloModules.FocusReaderOverlay = FocusReaderOverlay;
// Back-compat aliases — old consumers resolve to the unified overlay.
window.AlloModules.SpeedReaderOverlay = FocusReaderOverlay;
window.AlloModules.BionicChunkReader = FocusReaderOverlay;
window.AlloModules.PerspectiveCrawlOverlay = PerspectiveCrawlOverlay;
window.AlloModules.KaraokeReaderOverlay = KaraokeReaderOverlay;
window.AlloModules.ImmersiveToolbar = ImmersiveToolbar;
window.AlloModules.ImmersiveReaderModule = true;
console.log('[ImmersiveReaderModule] Focus + Crawl + Karaoke + Toolbar registered');

// ─── ImmersiveWord (merged from AlloFlowANTI.txt 2026-04-21) ─────────────
// Atomic word unit for immersive reading — POS highlights (noun/verb/adj/adv),
// syllables-on-demand, click handler. Pure props-driven React.memo.
const _isDarkHex = (hex) => {
    const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(String(hex || '').trim());
    if (!m) return false;
    const raw = m[1].length === 3 ? m[1].split('').map(c => c + c).join('') : m[1];
    const r = parseInt(raw.slice(0, 2), 16), g = parseInt(raw.slice(2, 4), 16), b = parseInt(raw.slice(4, 6), 16);
    return (0.299 * r + 0.587 * g + 0.114 * b) < 128;
};
const _IMMERSIVE_HEADER_SCALE = { 1: 1.5, 2: 1.35, 3: 1.22, 4: 1.12, 5: 1.05, 6: 1.0 };
const _POS_LABELS = { noun: 'Noun', verb: 'Verb', adj: 'Adjective', adv: 'Adverb' };

const ImmersiveWord = React.memo(({ wordData, settings, onClick, isActive }) => {
    const { t } = useContext(LanguageContext);
    const isWordInteractive = !!onClick && /[\p{L}\p{N}]/u.test(wordData.text || '');
    const isBionicMode = !!settings.bionic && wordData.pos !== 'markdown' && wordData.pos !== 'newline';
    const isSyllableMode = settings.showSyllables && wordData.pos !== 'markdown' && wordData.pos !== 'newline';
    const isDarkBg = _isDarkHex(settings.bgColor);
    const isPosHighlighted = (wordData.pos === 'noun' && settings.showNouns) ||
                             (wordData.pos === 'verb' && settings.showVerbs) ||
                             (wordData.pos === 'adj' && settings.showAdjectives) ||
                             (wordData.pos === 'adv' && settings.showAdverbs);
    const getPosLabel = (posCode) => {
        return safeT(t, `immersive.pos.${posCode}`, _POS_LABELS[posCode] || posCode);
    };
    const renderBionicSlice = (raw, offset, boldLen, extraClass) => {
        if (!isBionicMode || boldLen <= 0) return <span className={extraClass || undefined}>{raw}</span>;
        const end = offset + raw.length;
        if (end <= boldLen) return <b className={`font-bold font-inherit ${extraClass || ''}`.trim()}>{raw}</b>;
        if (offset >= boldLen) return <span className={`font-normal opacity-85 font-inherit ${extraClass || ''}`.trim()}>{raw}</span>;
        const cut = boldLen - offset;
        return (
            <span className={extraClass || undefined}>
                <b className="font-bold font-inherit">{raw.slice(0, cut)}</b>
                <span className="font-normal opacity-85 font-inherit">{raw.slice(cut)}</span>
            </span>
        );
    };
    let content = wordData.text;
    const rawWord = String(wordData.text || '');
    // Skip mid-word <b>/<span> bionic slicing for cursive & complex-shaping scripts so ligatures/conjuncts never break.
    const complexShapingRe = /[\p{Script=Arabic}\p{Script=Syriac}\p{Script=Devanagari}\p{Script=Bengali}\p{Script=Gurmukhi}\p{Script=Gujarati}\p{Script=Oriya}\p{Script=Tamil}\p{Script=Telugu}\p{Script=Kannada}\p{Script=Malayalam}\p{Script=Sinhala}\p{Script=Thai}\p{Script=Lao}\p{Script=Khmer}\p{Script=Myanmar}\p{Script=Tibetan}]/u;
    const wordPartsMatch = isBionicMode ? /^([^\p{L}]*)([\p{L}][\p{L}\p{M}]*)([\s\S]*)$/u.exec(rawWord) : null;
    const bionicClusters = wordPartsMatch && !complexShapingRe.test(wordPartsMatch[2]) ? readerGraphemes(wordPartsMatch[2]) : [];
    const bionicBoldClusterCount = bionicClusters.length >= 2
        ? (bionicClusters.length <= 3 ? Math.max(1, bionicClusters.length - 1) : Math.ceil(bionicClusters.length * 0.45))
        : 0;
    const bionicBoldLen = bionicBoldClusterCount > 0 ? bionicClusters.slice(0, bionicBoldClusterCount).join('').length : 0;
    const bionicLeadLen = wordPartsMatch ? wordPartsMatch[1].length : 0;
    if (isSyllableMode) {
        let syllables = Array.isArray(wordData.syllables) && wordData.syllables.length > 1 ? wordData.syllables : null;
        if (!syllables && typeof window !== 'undefined' && typeof window.__alloSplitSyllables === 'function') {
            const sylMatch = /^([^\p{L}]*)([\p{L}][\p{L}\p{M}]*)([\s\S]*)$/u.exec(rawWord);
            if (sylMatch && sylMatch[2] && !complexShapingRe.test(sylMatch[2])) {
                const split = window.__alloSplitSyllables(sylMatch[2], settings.language);
                if (Array.isArray(split) && split.length > 1) {
                    syllables = split.slice();
                    if (sylMatch[1]) syllables[0] = sylMatch[1] + syllables[0];
                    if (sylMatch[3]) syllables[syllables.length - 1] = syllables[syllables.length - 1] + sylMatch[3];
                }
            }
        }
        syllables = syllables || wordData.syllables || [wordData.text];
        if (syllables.length > 1) {
            const altSyllableClass = isDarkBg ? "text-rose-300" : "text-rose-600";
            const dotClass = isPosHighlighted ? 'opacity-65' : (isDarkBg ? 'text-slate-300' : 'text-slate-600');
            let sylOffset = 0;
            content = syllables.map((syl, idx) => {
                const startOffset = sylOffset;
                sylOffset += syl.length;
                const sylColorClass = !isPosHighlighted && idx % 2 !== 0 ? altSyllableClass : "";
                return (
                    <span key={idx}>
                        {isBionicMode && bionicBoldLen > 0
                            ? renderBionicSlice(syl, startOffset - bionicLeadLen, bionicBoldLen, sylColorClass)
                            : <span className={sylColorClass}>{syl}</span>}
                        {idx < syllables.length - 1 && (
                            <span className={`font-black ${dotClass}`} style={{ marginInline: '0.08em' }} aria-hidden="true">·</span>
                        )}
                    </span>
                );
            });
        } else if (isBionicMode && bionicBoldLen > 0) {
            content = (
                <span data-allo-bionic-word="1">
                    {wordPartsMatch[1] || null}
                    <b className="font-bold font-inherit">{wordPartsMatch[2].slice(0, bionicBoldLen)}</b>
                    <span className="font-normal opacity-85 font-inherit">{wordPartsMatch[2].slice(bionicBoldLen)}</span>
                    {wordPartsMatch[3] || null}
                </span>
            );
        }
    } else if (isBionicMode && bionicBoldLen > 0) {
        content = (
            <span data-allo-bionic-word="1">
                {wordPartsMatch[1] || null}
                <b className="font-bold font-inherit">{wordPartsMatch[2].slice(0, bionicBoldLen)}</b>
                <span className="font-normal opacity-85 font-inherit">{wordPartsMatch[2].slice(bionicBoldLen)}</span>
                {wordPartsMatch[3] || null}
            </span>
        );
    }
    let className = "inline transition-all duration-200 cursor-pointer ";
    if (isActive) {
        className += "font-semibold ";
    } else {
        if (wordData.pos === 'noun' && settings.showNouns) {
            className += "bg-blue-100 text-blue-900 rounded px-1 mx-0.5 border-b-2 border-blue-400 font-bold ";
        } else if (wordData.pos === 'verb' && settings.showVerbs) {
            className += "bg-red-100 text-red-900 rounded px-1 mx-0.5 border-b-2 border-red-400 font-bold ";
        } else if (wordData.pos === 'adj' && settings.showAdjectives) {
            className += "bg-green-100 text-green-900 rounded px-1 mx-0.5 border-b-2 border-green-400 font-bold ";
        } else if (wordData.pos === 'adv' && settings.showAdverbs) {
            className += "bg-purple-100 text-purple-900 rounded px-1 mx-0.5 border-b-2 border-purple-400 font-bold ";
        }
    }
    const handleKeyDown = (e) => {
        if (e.ctrlKey || e.metaKey || e.altKey || isImeComposing(e)) return;
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onClick(e);
        }
    };
    if (wordData.pos === 'markdown') {
        return null;
    }
    const headerMatch = wordData.pos?.match?.(/^header(\d)$/);
    const headerLevel = headerMatch ? parseInt(headerMatch[1], 10) : 0;
    if (headerMatch) {
        const headerWeights = {
            1: 'font-bold',
            2: 'font-bold',
            3: 'font-bold',
            4: 'font-semibold',
            5: 'font-semibold',
            6: 'font-semibold italic',
        };
        className += ` ${headerWeights[headerLevel] || 'font-bold'} `;
    }
    if (wordData.pos === 'bold') {
        className += ' font-bold ';
    }
    if (wordData.pos === 'italic') {
        className += ' italic ';
    }
    const computedFontSize = headerLevel
        ? `${Math.round(settings.textSize * (_IMMERSIVE_HEADER_SCALE[headerLevel] || 1.15))}px`
        : `${settings.textSize}px`;
    return (
        <span
            data-immersive-word="true"
            onClick={isWordInteractive ? onClick : undefined}
            onKeyDown={isWordInteractive ? handleKeyDown : undefined}
            role={isWordInteractive ? "button" : undefined}
            tabIndex={isWordInteractive ? 0 : undefined}
            title={isPosHighlighted ? getPosLabel(wordData.pos) : null}
            className={className + (isWordInteractive ? "" : "cursor-text ") + "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 motion-reduce:transition-none"}
            style={{
                fontSize: computedFontSize,
                lineHeight: settings.lineHeight,
                whiteSpace: 'pre-wrap',
            }}
        >
            {content}
        </span>
    );
});
