/**
 * AlloFlow View - Timeline Renderer
 *
 * Extracted from AlloFlowANTI.txt activeView==='timeline' block.
 * Source range (pre-extraction): lines 35374-35751 (~378 lines).
 * Renders the timeline editor view: drag/drop reordering, AI verify,
 * auto-fix, image generation per item, revision flow, and the
 * timeline game launcher. ErrorBoundary + TimelineGame components
 * passed in as props.
 */
(function() {
  'use strict';
  if (window.AlloModules && window.AlloModules.TimelineView) {
    console.log('[CDN] ViewTimelineModule already loaded, skipping');
    return;
  }
  var React = window.React;
  if (!React) { console.error('[ViewTimelineModule] React not found on window'); return; }
  var Fragment = React.Fragment;

  function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
function _timelineReviewLabel(t, key, fallback) {
  const value = typeof t === 'function' ? t(key) : '';
  return typeof value === 'string' && value.trim() && value !== key ? value : fallback;
}
// Companion language belongs to the saved artifact, independent of current app settings.
function _timelineTranslationAttributes(artifact) {
  const api = typeof window !== 'undefined' ? window.AlloModules?.TextPipelineHelpers : null;
  if (typeof api?.getArtifactTranslationTextAttributes === 'function') return api.getArtifactTranslationTextAttributes(artifact);
  const target = [artifact?.config?.translationPolicy?.target, artifact?.translationPolicy?.target, artifact?.translationTarget, artifact?.config?.translationTarget, artifact?.config?.attachedTranslationTarget].find(value => typeof value === 'string' && value.trim()) || 'English';
  const helpers = typeof window !== 'undefined' ? window.AlloModules?.ModuleScopeExtras : null;
  const lang = helpers?.getSpeechLangCode?.(target) || (typeof window !== 'undefined' ? window.AlloFlowLang?.bcp47Full?.(target) : null) || (/^[a-z]{2,3}(?:-[a-z0-9]+)*$/i.test(target) ? target : target === 'English' ? 'en' : 'und');
  return {
    lang,
    dir: helpers?.getContentDirection?.(target) || 'auto',
    style: {
      textAlign: 'start'
    }
  };
}
function _safeTimelineImageSrc(url) {
  if (typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (/^data:image\/(?:png|jpe?g|gif|webp|avif);base64,[A-Za-z0-9+/=\s]+$/i.test(trimmed)) return trimmed;
  if (/^blob:/i.test(trimmed)) return trimmed;
  if (/^https?:\/\//i.test(trimmed)) {
    try {
      const parsed = new URL(trimmed);
      if ((parsed.protocol === 'https:' || parsed.protocol === 'http:') && !parsed.username && !parsed.password) return parsed.href;
    } catch (_) {}
  }
  return '';
}
function _tlEscapeHtml(value) {
  return String(value == null ? '' : value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
const _TL_FILLER_PHRASE_RE = /^(?:idk|i\s*don'?t\s*know|i\s*dont\s*know|dunno|no\s*idea|i\s*have\s*no\s*idea|not\s*sure|nothing|none|n\/?a|nope|nah|pass|skip|blank|whatever|idk\s*bro|idk\s*tbh|ok|okay|k|yes|no|yep|hi|hello|test|testing|asdf+|qwerty+|zxcv+|blah+|lol|lmao|bruh|hmm+|[\W_]+)$/i;
const _TL_FILLER_TOKEN_RE = /^(?:idk|dunno|nothing|none|n\/?a|nope|nah|pass|skip|blank|whatever|ok|okay|k|yes|no|yep|hi|hello|test|testing|asdf+|qwerty+|zxcv+|blah+|lol|lmao|bruh|hmm+|first|next|then|after|before|finally|because|order|sequence|and|the|so|[\W_]+)$/i;
function _tlIsNonEffort(text) {
  const raw = String(text == null ? '' : text).trim();
  if (!raw) return true;
  const nonAsciiLetters = (raw.match(/\p{L}/gu) || []).filter(ch => ch.charCodeAt(0) > 0x7f).length;
  if (nonAsciiLetters >= 3) return false;
  const cleanedPhrase = raw.replace(/[.!?,\-_;:]+$/g, '').trim();
  if (!cleanedPhrase) return true;
  if (_TL_FILLER_PHRASE_RE.test(cleanedPhrase)) return true;
  const nonSpace = raw.replace(/\s+/g, '');
  if (/(.)\1{5,}/.test(nonSpace) && new Set(nonSpace.toLowerCase()).size <= 2) return true;
  const tokens = raw.split(/\s+/).filter(Boolean);
  if (tokens.length > 0 && tokens.length <= 8 && tokens.every(tok => _TL_FILLER_TOKEN_RE.test(tok.replace(/^[^a-zA-Z0-9]+|[^a-zA-Z0-9]+$/g, '') || tok))) {
    return true;
  }
  const asciiLetters = (raw.match(/[a-zA-Z]/g) || []).length;
  const digits = (raw.match(/\d/g) || []).length;
  if (asciiLetters < 3 && digits < 2) return true;
  const alphaWords = raw.toLowerCase().match(/[a-z]+/g) || [];
  if (alphaWords.length > 0 && digits === 0 && alphaWords.every(w => w.length >= 6 && !/[aeiouy]/.test(w))) {
    return true;
  }
  return false;
}
function _tlTokenize(s) {
  const raw = String(s || '').trim();
  if (!raw) return [];
  try {
    if (typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function') {
      const seg = new Intl.Segmenter(undefined, {
        granularity: 'word'
      });
      const out = [];
      for (const part of seg.segment(raw)) {
        if (part && part.isWordLike) {
          const tok = String(part.segment || '').toLowerCase().replace(/^['’]+|['’]+$/g, '');
          if (tok) out.push(tok);
        }
      }
      if (out.length) return out;
    }
  } catch (_) {}
  try {
    return raw.toLowerCase().match(/[\p{L}\p{M}\p{N}]+(?:['’][\p{L}\p{M}]+)?/gu) || [];
  } catch (_) {
    return raw.toLowerCase().match(/[a-z0-9]+(?:'[a-z]+)?/g) || [];
  }
}
function _tlDetectVerbatimCopy(reasoningText, list) {
  const prose = String(reasoningText || '').trim();
  const refText = list.map(it => [it.date, it.event, it.details].filter(Boolean).join(' ')).join(' ').trim();
  if (!prose || !refText) {
    return {
      isExcessiveCopy: false,
      overlapRatio: 0,
      maxConsecutiveCopied: 0,
      unquotedWordCount: 0
    };
  }
  const unquoted = prose.replace(/"[^"\n]{3,}"/g, ' ').replace(/\u201c[^\u201d\n]{3,}\u201d/g, ' ').replace(/(^|\s)'[^'\n]{15,}'(?=\s|[.,;!?]|$)/g, ' ');
  const tokenize = _tlTokenize;
  const refWords = tokenize(refText);
  const stuWords = tokenize(unquoted);
  if (refWords.length < 10 || stuWords.length < 10) {
    return {
      isExcessiveCopy: false,
      overlapRatio: 0,
      maxConsecutiveCopied: 0,
      unquotedWordCount: stuWords.length
    };
  }
  const K = 5;
  const refShingles = new Set();
  for (let i = 0; i <= refWords.length - K; i++) refShingles.add(refWords.slice(i, i + K).join(' '));
  const totalSh = Math.max(0, stuWords.length - K + 1);
  if (totalSh === 0) {
    return {
      isExcessiveCopy: false,
      overlapRatio: 0,
      maxConsecutiveCopied: 0,
      unquotedWordCount: stuWords.length
    };
  }
  let matched = 0,
    run = 0,
    bestRun = 0;
  for (let i = 0; i <= stuWords.length - K; i++) {
    if (refShingles.has(stuWords.slice(i, i + K).join(' '))) {
      matched += 1;
      run += 1;
      if (run > bestRun) bestRun = run;
    } else {
      run = 0;
    }
  }
  const overlapRatio = matched / totalSh;
  const maxConsecutiveCopied = bestRun > 0 ? bestRun + K - 1 : 0;
  return {
    isExcessiveCopy: stuWords.length >= 10 && (overlapRatio >= 0.55 || maxConsecutiveCopied >= 18),
    overlapRatio: Number(overlapRatio.toFixed(3)),
    maxConsecutiveCopied,
    unquotedWordCount: stuWords.length
  };
}
function timelineAuditReasoning(reasoningText, items) {
  const text = String(reasoningText || '').trim();
  const lower = text.toLowerCase();
  const words = text ? _tlTokenize(text) : [];
  const list = Array.isArray(items) ? items.filter(it => it && typeof it === 'object') : [];
  const isNonEffort = _tlIsNonEffort(text);
  const copyOverlap = isNonEffort ? {
    isExcessiveCopy: false,
    overlapRatio: 0,
    maxConsecutiveCopied: 0,
    unquotedWordCount: 0
  } : _tlDetectVerbatimCopy(text, list);
  const verbatimCopyWarning = copyOverlap.isExcessiveCopy;
  const capsApplied = [];
  if (isNonEffort && text.length > 0) capsApplied.push('non_effort_cap');
  if (verbatimCopyWarning) capsApplied.push('verbatim_source_copy_cap');
  const matchedSteps = [];
  if (!isNonEffort) {
    list.forEach((it, idx) => {
      const dateStr = String(it.date || '').trim();
      const eventStr = String(it.event || '').trim();
      const dateHit = dateStr.length >= 3 && lower.includes(dateStr.toLowerCase());
      const eventTokens = _tlTokenize(eventStr).filter(w => /[^\u0000-\u024F]/.test(w) ? w.length >= 2 : w.length >= 5);
      const uniqueEventTokens = [...new Set(eventTokens)];
      const eventHit = eventStr.length >= 5 && lower.includes(eventStr.toLowerCase()) || uniqueEventTokens.length >= 2 && uniqueEventTokens.filter(w => lower.includes(w)).length >= 2;
      if (dateHit || eventHit) {
        matchedSteps.push({
          index: idx + 1,
          label: dateStr || eventStr.slice(0, 40)
        });
      }
    });
  }
  const rawCausal = !isNonEffort && /\b(first|next|then|after|before|finally|because|led\s+to|leads\s+to|caused|causes|resulted\s+in|as\s+a\s+result|therefore|triggered|depends\s+on|sequence|order)\b/i.test(text);
  const hasCausalOrOrderReasoning = !isNonEffort && !verbatimCopyWarning && rawCausal;
  const band = isNonEffort || words.length === 0 ? 'not_yet' : verbatimCopyWarning ? 'developing' : hasCausalOrOrderReasoning && matchedSteps.length >= Math.min(2, list.length) && words.length >= 12 ? 'proficient' : hasCausalOrOrderReasoning || matchedSteps.length >= 1 ? 'developing' : 'not_yet';
  return {
    wordCount: words.length,
    matchedSteps,
    totalSteps: list.length,
    hasCausalOrOrderReasoning,
    isNonEffort,
    verbatimCopyWarning,
    copyOverlap,
    capsApplied,
    band
  };
}
function _timelineExportPalette(themeKey) {
  const palettes = {
    'default': {
      scheme: 'light',
      bg: '#ffffff',
      text: '#0f172a',
      h1: '#1e1b4b',
      h2: '#312e81',
      h2Bar: '#6366f1',
      muted: '#475569',
      accent: '#4338ca',
      border: '#cbd5e1',
      footerBorder: '#e2e8f0',
      cardBg: '#ffffff',
      overrideBg: '#ecfdf5',
      overrideBorder: '#059669',
      reasonBg: '#f8fafc',
      reasonBorder: '#4f46e5',
      pillBg: '#eef2ff',
      pillBorder: '#c7d2fe',
      pillText: '#3730a3'
    },
    warm: {
      scheme: 'light',
      bg: '#fdf6e7',
      text: '#241b12',
      h1: '#312e81',
      h2: '#312e81',
      h2Bar: '#4338ca',
      muted: '#4b3b2c',
      accent: '#3730a3',
      border: '#d4c3a3',
      footerBorder: '#d4c3a3',
      cardBg: '#fffaf0',
      overrideBg: '#eef6ee',
      overrideBorder: '#15803d',
      reasonBg: '#f5ead6',
      reasonBorder: '#3730a3',
      pillBg: '#ece8f8',
      pillBorder: '#b8b0de',
      pillText: '#312e81'
    },
    sepia: {
      scheme: 'light',
      bg: '#f5ecd9',
      text: '#2a2016',
      h1: '#2e2214',
      h2: '#312e81',
      h2Bar: '#4338ca',
      muted: '#4a3a28',
      accent: '#4338ca',
      border: '#cab798',
      footerBorder: '#cab798',
      cardBg: '#faf3e3',
      overrideBg: '#e8f2e6',
      overrideBorder: '#166534',
      reasonBg: '#ede0c7',
      reasonBorder: '#4338ca',
      pillBg: '#e8e4f0',
      pillBorder: '#aea7ce',
      pillText: '#312e81'
    },
    blue: {
      scheme: 'light',
      bg: '#ebf4ff',
      text: '#0c1c30',
      h1: '#1e3a8a',
      h2: '#1e3a8a',
      h2Bar: '#1d4ed8',
      muted: '#334e6e',
      accent: '#1d4ed8',
      border: '#b3cdec',
      footerBorder: '#b3cdec',
      cardBg: '#f5f9ff',
      overrideBg: '#e4f7ef',
      overrideBorder: '#047857',
      reasonBg: '#e1eefa',
      reasonBorder: '#1d4ed8',
      pillBg: '#dde8fc',
      pillBorder: '#9bb8ef',
      pillText: '#1e3a8a'
    },
    green: {
      scheme: 'light',
      bg: '#ebf6ee',
      text: '#0f2618',
      h1: '#14532d',
      h2: '#14532d',
      h2Bar: '#15803d',
      muted: '#31523d',
      accent: '#15803d',
      border: '#b2d4bc',
      footerBorder: '#b2d4bc',
      cardBg: '#f4fbf6',
      overrideBg: '#def3e5',
      overrideBorder: '#15803d',
      reasonBg: '#e1f1e6',
      reasonBorder: '#15803d',
      pillBg: '#dceee2',
      pillBorder: '#9cc4a8',
      pillText: '#14532d'
    },
    rose: {
      scheme: 'light',
      bg: '#fdf1f3',
      text: '#2b121a',
      h1: '#881337',
      h2: '#881337',
      h2Bar: '#be123c',
      muted: '#5e3040',
      accent: '#be123c',
      border: '#e5bcc6',
      footerBorder: '#e5bcc6',
      cardBg: '#fff7f8',
      overrideBg: '#e8f5ee',
      overrideBorder: '#15803d',
      reasonBg: '#f7e5ea',
      reasonBorder: '#be123c',
      pillBg: '#f6e1e6',
      pillBorder: '#d9a6b3',
      pillText: '#881337'
    },
    dyslexia: {
      scheme: 'light',
      bg: '#faf6dc',
      text: '#1c1b12',
      h1: '#1e1b4b',
      h2: '#312e81',
      h2Bar: '#3730a3',
      muted: '#454229',
      accent: '#3730a3',
      border: '#d2ca98',
      footerBorder: '#d2ca98',
      cardBg: '#fdfbe9',
      overrideBg: '#e7f4e8',
      overrideBorder: '#15803d',
      reasonBg: '#f2ecc8',
      reasonBorder: '#3730a3',
      pillBg: '#ebe8f5',
      pillBorder: '#b2acd6',
      pillText: '#312e81'
    },
    dim: {
      scheme: 'light',
      bg: '#cfd5dc',
      text: '#111827',
      h1: '#1e1b4b',
      h2: '#1e1b4b',
      h2Bar: '#312e81',
      muted: '#26303d',
      accent: '#312e81',
      border: '#8c96a4',
      footerBorder: '#8c96a4',
      cardBg: '#dce1e7',
      overrideBg: '#cde6d8',
      overrideBorder: '#14532d',
      reasonBg: '#e4e8ed',
      reasonBorder: '#312e81',
      pillBg: '#e4e8ed',
      pillBorder: '#7d8796',
      pillText: '#1e1b4b'
    },
    dark: {
      scheme: 'dark',
      bg: '#0f172a',
      text: '#f1f5f9',
      h1: '#e0e7ff',
      h2: '#c7d2fe',
      h2Bar: '#818cf8',
      muted: '#cbd5e1',
      accent: '#818cf8',
      border: '#334155',
      footerBorder: '#334155',
      cardBg: '#1e293b',
      overrideBg: '#064e3b',
      overrideBorder: '#34d399',
      reasonBg: '#0f172a',
      reasonBorder: '#818cf8',
      pillBg: '#1e1b4b',
      pillBorder: '#6366f1',
      pillText: '#c7d2fe'
    },
    highContrast: {
      scheme: 'dark',
      bg: '#000000',
      text: '#ffffff',
      h1: '#ffff00',
      h2: '#ffff00',
      h2Bar: '#ffff00',
      muted: '#ffffff',
      accent: '#ffff00',
      border: '#ffffff',
      footerBorder: '#ffffff',
      cardBg: '#000000',
      overrideBg: '#000000',
      overrideBorder: '#ffff00',
      reasonBg: '#000000',
      reasonBorder: '#ffff00',
      pillBg: '#000000',
      pillBorder: '#ffff00',
      pillText: '#ffff00'
    }
  };
  const key = typeof themeKey === 'string' && Object.prototype.hasOwnProperty.call(palettes, themeKey) ? themeKey : 'default';
  return palettes[key];
}
function _ensureTimelineViewA11yCss() {
  try {
    if (typeof document === 'undefined' || !document.head) return;
    if (document.getElementById('allo-timeline-view-a11y-css')) return;
    var st = document.createElement('style');
    st.id = 'allo-timeline-view-a11y-css';
    st.textContent = ['[data-timeline-row]:focus-visible,[data-timeline-move]:focus-visible,[data-timeline-view="true"] button:focus-visible,[data-timeline-view="true"] input:focus-visible,[data-timeline-view="true"] select:focus-visible,[data-timeline-view="true"] textarea:focus-visible,[data-timeline-view="true"] summary:focus-visible{outline:3px solid #4338ca;outline-offset:2px}', '[data-timeline-view="true"] button,[data-timeline-view="true"] input,[data-timeline-view="true"] select,[data-timeline-view="true"] textarea,[data-timeline-view="true"] summary,[data-timeline-view="true"] label{touch-action:manipulation;box-sizing:border-box}', '[data-timeline-axis="true"]{padding-inline-start:3rem;border-inline-start-width:2px;border-inline-start-style:solid}', '[data-timeline-jump]{container:step-bar / inline-size;max-inline-size:100%;min-inline-size:0}', '[data-timeline-jump]>div{display:flex;align-items:center;gap:.375rem;padding:.25rem .5rem;min-width:0;overflow-wrap:anywhere}', '[data-timeline-jump] :is(button,select){box-sizing:border-box;min-inline-size:44px;min-block-size:44px;padding:.25rem .5rem;touch-action:manipulation;line-height:1.25!important}', '[data-timeline-jump] [aria-current=step]{text-decoration:underline;text-underline-offset:.2em}', '[data-timeline-jump] [data-timeline-pills]{display:flex;align-items:center;gap:4px}', '[data-timeline-jump] select{flex:1 1 8rem;min-width:0;max-width:18rem}', '[data-timeline-jump] [data-timeline-pills]+select{display:none}', '[data-timeline-jump] kbd{display:none}', '@container step-bar (min-width:52rem){[data-timeline-jump] kbd{display:inline;margin-inline-start:1rem}}', '[data-timeline-jump] [data-resource-scroll-top]{margin-inline-start:auto;max-inline-size:45%;white-space:normal}', '@container step-bar (max-width:42rem){[data-timeline-jump] [data-timeline-pills]{display:none}[data-timeline-jump] [data-timeline-pills]+select{display:block}}', '@container step-bar (max-width:20rem){[data-timeline-jump] [data-resource-scroll-top]>span{position:absolute;width:1px;height:1px;clip-path:inset(50%);overflow:hidden}}', '[data-timeline-jump] :focus-visible,[data-timeline-destination]:focus-visible{outline:3px solid #4338ca;outline-offset:1px}', ':is(.theme-dark,html.dark) [data-timeline-jump] :is(button,select){background:#1e293b;color:#f1f5f9;border-color:#94a3b8}', ':is(.theme-dark,html.dark) [data-timeline-jump] [aria-current=step]{background:#c7d2fe;color:#1e1b4b}', ':is(.theme-dark,html.dark) [data-timeline-jump] :focus-visible,:is(.theme-dark,html.dark) [data-timeline-destination]:focus-visible{outline-color:#c7d2fe}', '.theme-contrast [data-timeline-jump] :is(button,select){border:2px solid currentColor!important}', '@media(forced-colors:active){[data-timeline-jump] :focus-visible,[data-timeline-destination]:focus-visible{outline-color:Highlight!important}}', '[data-timeline-axis-arrow="true"]{inset-inline-start:-5px}', '[data-timeline-axis-dot="true"]{inset-inline-start:-57px}', '@media(min-width:640px){[data-timeline-axis="true"]{padding-inline-start:4rem}[data-timeline-axis-dot="true"]{inset-inline-start:-73px}}', '@media(max-width:639px){[data-timeline-move-controls]{flex-direction:row;margin-top:0}[data-timeline-fields]{flex-basis:100%;order:1}}', '@media(forced-colors:active){[data-timeline-row]:focus-visible,[data-timeline-move]:focus-visible,[data-timeline-view="true"] :focus-visible{outline:3px solid Highlight!important;outline-offset:2px}[data-timeline-view="true"] button,[data-timeline-view="true"] input,[data-timeline-view="true"] select,[data-timeline-view="true"] textarea,[data-timeline-view="true"] summary{border-color:ButtonText!important}}', '@media(prefers-reduced-motion:reduce){[data-timeline-view="true"] *{animation:none!important;transition:none!important}}', '@media screen{', '/* Reading themes (tinted & dim) */', ':is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-timeline-view="true"] :where(div,section,article,aside,details,summary,label,span)[class*="bg-"]:not([class*="bg-indigo-600"]):not([class*="bg-indigo-700"]):not([class*="bg-amber-700"]):not([class*="bg-yellow-400"]){background-color:var(--allo-rt-surface-raised,#fffdf8)!important;border-color:var(--allo-rt-border,#cbd5e1)!important;color:var(--allo-rt-fg,#1e293b)!important}', ':is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-timeline-view="true"] :where([class*="bg-slate-50"],[class*="bg-slate-100"],[class*="bg-indigo-50"],[class*="bg-indigo-100"],[class*="bg-amber-50"],[class*="bg-emerald-50"],[class*="bg-red-50"],[class*="bg-rose-100"]):not(button){background-color:var(--allo-rt-surface-muted,#f5efe2)!important;border-color:var(--allo-rt-border,#cbd5e1)!important;color:var(--allo-rt-fg,#1e293b)!important}', ':is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-timeline-view="true"] :where(h1,h2,h3,h4,p,span,li,label,strong,em,summary,div){color:var(--allo-rt-fg,#1e293b)!important}', ':is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-timeline-view="true"] :is([class*="bg-indigo-600"],[class*="bg-indigo-700"],[class*="bg-amber-700"]),:is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-timeline-view="true"] :is([class*="bg-indigo-600"],[class*="bg-indigo-700"],[class*="bg-amber-700"]) *{color:#ffffff!important}', ':is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-timeline-view="true"] button:not([class*="bg-indigo-600"]):not([class*="bg-indigo-700"]):not([class*="bg-amber-700"]):not([class*="bg-yellow-400"]){background-color:var(--allo-rt-control,#fffaf0)!important;border-color:var(--allo-rt-border,#94a3b8)!important;color:var(--allo-rt-fg,#1e293b)!important}', ':is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-timeline-view="true"] button:not([class*="bg-indigo-600"]):not([class*="bg-indigo-700"]):not([class*="bg-amber-700"]):not([class*="bg-yellow-400"]) *{color:var(--allo-rt-fg,#1e293b)!important}', ':is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-timeline-view="true"] :is(input:not([type="range"]),textarea,select){background-color:var(--allo-rt-control,#fffaf0)!important;border-color:var(--allo-rt-border,#64748b)!important;color:var(--allo-rt-fg,#1e293b)!important}', /* Dark theme */
    ':is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-timeline-view="true"]:not(:where(.allo-rt-light *)){color:#f1f5f9!important}', ':is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-timeline-view="true"]:not(:where(.allo-rt-light *)) :where(div,section,article,aside,details,summary,label,span)[class*="bg-"]:not([class*="bg-indigo-600"]):not([class*="bg-indigo-700"]):not([class*="bg-amber-700"]):not([class*="bg-yellow-400"]){background-color:#1e293b!important;border-color:#334155!important;color:#f1f5f9!important}', ':is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-timeline-view="true"]:not(:where(.allo-rt-light *)) :where([class*="bg-slate-50"],[class*="bg-slate-100"],[class*="bg-indigo-50"],[class*="bg-indigo-100"],[class*="bg-amber-50"],[class*="bg-emerald-50"],[class*="bg-red-50"],[class*="bg-rose-100"]):not(button){background-color:#0f172a!important;border-color:#475569!important;color:#f1f5f9!important}', ':is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-timeline-view="true"]:not(:where(.allo-rt-light *)) :where(h1,h2,h3,h4,p,span,li,label,strong,em,summary,div){color:#f1f5f9!important}', ':is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-timeline-view="true"]:not(:where(.allo-rt-light *)) :where(.text-indigo-700,.text-indigo-800,.text-indigo-900){color:#c7d2fe!important}', ':is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-timeline-view="true"]:not(:where(.allo-rt-light *)) :where(.text-emerald-700,.text-emerald-800,.text-emerald-900){color:#a7f3d0!important}', ':is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-timeline-view="true"]:not(:where(.allo-rt-light *)) :where(.text-amber-700,.text-amber-800,.text-amber-900){color:#fde68a!important}', ':is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-timeline-view="true"]:not(:where(.allo-rt-light *)) :where(.text-red-700,.text-red-800,.text-rose-700,.text-rose-900){color:#fecaca!important}', ':is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-timeline-view="true"]:not(:where(.allo-rt-light *)) :is([class*="bg-indigo-600"],[class*="bg-indigo-700"]):not(:disabled):not([aria-disabled="true"]){background-color:#4338ca!important;border-color:#818cf8!important;color:#ffffff!important}', ':is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-timeline-view="true"]:not(:where(.allo-rt-light *)) :is([class*="bg-amber-700"]):not(:disabled):not([aria-disabled="true"]){background-color:#b45309!important;border-color:#fbbf24!important;color:#ffffff!important}', ':is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-timeline-view="true"]:not(:where(.allo-rt-light *)) :is([class*="bg-indigo-600"],[class*="bg-indigo-700"],[class*="bg-amber-700"]):not(:disabled):not([aria-disabled="true"]) *{color:#ffffff!important}', ':is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-timeline-view="true"]:not(:where(.allo-rt-light *)) button:not(:disabled):not([aria-disabled="true"]):not([class*="bg-indigo-600"]):not([class*="bg-indigo-700"]):not([class*="bg-amber-700"]):not([class*="bg-yellow-400"]){background-color:#1e293b!important;border-color:#64748b!important;color:#f1f5f9!important}', ':is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-timeline-view="true"]:not(:where(.allo-rt-light *)) button:not(:disabled):not([aria-disabled="true"]):not([class*="bg-indigo-600"]):not([class*="bg-indigo-700"]):not([class*="bg-amber-700"]):not([class*="bg-yellow-400"]) *{color:#f1f5f9!important}', ':is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-timeline-view="true"]:not(:where(.allo-rt-light *)) button:is(:disabled,[aria-disabled="true"]){background-color:#0f172a!important;border:1px dashed #64748b!important;color:#94a3b8!important;opacity:1!important}', ':is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-timeline-view="true"]:not(:where(.allo-rt-light *)) button:is(:disabled,[aria-disabled="true"]) *{color:#94a3b8!important}', ':is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-timeline-view="true"]:not(:where(.allo-rt-light *)) :is(input:not([type="range"]),textarea,select){background-color:#0f172a!important;border-color:#64748b!important;color:#f8fafc!important}', ':is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-timeline-view="true"]:not(:where(.allo-rt-light *)) :is(input,textarea)::placeholder{color:#cbd5e1!important}', ':is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-timeline-view="true"]:not(:where(.allo-rt-light *)) :focus-visible{outline:3px solid #93c5fd!important;outline-offset:2px}', /* High contrast theme */
    ':is(.theme-contrast,[data-reading-theme="highContrast"]) [data-timeline-view="true"]:not(:where(.allo-rt-light *)){color:#ffffff!important}', ':is(.theme-contrast,[data-reading-theme="highContrast"]) [data-timeline-view="true"]:not(:where(.allo-rt-light *)) :where(div,section,article,aside,details,summary,label,span)[class*="bg-"]:not([class*="bg-indigo-600"]):not([class*="bg-indigo-700"]):not([class*="bg-amber-700"]):not([class*="bg-yellow-400"]){background-color:#000000!important;border-color:#ffffff!important;color:#ffffff!important}', ':is(.theme-contrast,[data-reading-theme="highContrast"]) [data-timeline-view="true"]:not(:where(.allo-rt-light *)) :where(h1,h2,h3,h4,p,span,li,label,strong,em,summary,div,svg){color:#ffffff!important}', ':is(.theme-contrast,[data-reading-theme="highContrast"]) [data-timeline-view="true"]:not(:where(.allo-rt-light *)) :where(.text-red-700,.text-red-800,.text-rose-700,.text-rose-900){color:#ff8080!important}', ':is(.theme-contrast,[data-reading-theme="highContrast"]) [data-timeline-view="true"]:not(:where(.allo-rt-light *)) :where(h1,h2,h3,h4,summary){color:#ffff00!important}', ':is(.theme-contrast,[data-reading-theme="highContrast"]) [data-timeline-view="true"]:not(:where(.allo-rt-light *)) :is([class*="bg-indigo-600"],[class*="bg-indigo-700"],[class*="bg-amber-700"],[class*="bg-yellow-400"]):not(:disabled):not([aria-disabled="true"]){background-color:#ffff00!important;border:2px solid #ffff00!important;color:#000000!important}', ':is(.theme-contrast,[data-reading-theme="highContrast"]) [data-timeline-view="true"]:not(:where(.allo-rt-light *)) :is([class*="bg-indigo-600"],[class*="bg-indigo-700"],[class*="bg-amber-700"],[class*="bg-yellow-400"]):not(:disabled):not([aria-disabled="true"]) *{color:#000000!important}', ':is(.theme-contrast,[data-reading-theme="highContrast"]) [data-timeline-view="true"]:not(:where(.allo-rt-light *)) button:not(:disabled):not([aria-disabled="true"]):not([aria-pressed="true"]):not([aria-expanded="true"]):not([class*="bg-indigo-600"]):not([class*="bg-indigo-700"]):not([class*="bg-amber-700"]):not([class*="bg-yellow-400"]){background-color:#000000!important;border:2px solid #ffff00!important;color:#ffff00!important}', ':is(.theme-contrast,[data-reading-theme="highContrast"]) [data-timeline-view="true"]:not(:where(.allo-rt-light *)) button:not(:disabled):not([aria-disabled="true"]):not([aria-pressed="true"]):not([aria-expanded="true"]):not([class*="bg-indigo-600"]):not([class*="bg-indigo-700"]):not([class*="bg-amber-700"]):not([class*="bg-yellow-400"]) *{color:#ffff00!important}', ':is(.theme-contrast,[data-reading-theme="highContrast"]) [data-timeline-view="true"]:not(:where(.allo-rt-light *)) button:is([aria-pressed="true"],[aria-expanded="true"]):not(:disabled):not([aria-disabled="true"]){background-color:#ffff00!important;border:2px solid #ffff00!important;color:#000000!important}', ':is(.theme-contrast,[data-reading-theme="highContrast"]) [data-timeline-view="true"]:not(:where(.allo-rt-light *)) button:is([aria-pressed="true"],[aria-expanded="true"]):not(:disabled):not([aria-disabled="true"]) *{color:#000000!important}', ':is(.theme-contrast,[data-reading-theme="highContrast"]) [data-timeline-view="true"]:not(:where(.allo-rt-light *)) button:hover:not(:disabled):not([aria-disabled="true"]){background-color:#ffff00!important;border-color:#ffff00!important;color:#000000!important}', ':is(.theme-contrast,[data-reading-theme="highContrast"]) [data-timeline-view="true"]:not(:where(.allo-rt-light *)) button:hover:not(:disabled):not([aria-disabled="true"]) *{color:#000000!important}', ':is(.theme-contrast,[data-reading-theme="highContrast"]) [data-timeline-view="true"]:not(:where(.allo-rt-light *)) button:is([aria-pressed="true"],[aria-expanded="true"]):hover:not(:disabled):not([aria-disabled="true"]){background-color:#000000!important;border-color:#ffff00!important;color:#ffff00!important;outline:2px solid #ffffff!important;outline-offset:1px!important}', ':is(.theme-contrast,[data-reading-theme="highContrast"]) [data-timeline-view="true"]:not(:where(.allo-rt-light *)) button:is([aria-pressed="true"],[aria-expanded="true"]):hover:not(:disabled):not([aria-disabled="true"]) *{color:#ffff00!important}', ':is(.theme-contrast,[data-reading-theme="highContrast"]) [data-timeline-view="true"]:not(:where(.allo-rt-light *)) button:is(:disabled,[aria-disabled="true"]){background-color:#000000!important;border:2px dashed #94a3b8!important;color:#cbd5e1!important;opacity:1!important}', ':is(.theme-contrast,[data-reading-theme="highContrast"]) [data-timeline-view="true"]:not(:where(.allo-rt-light *)) button:is(:disabled,[aria-disabled="true"]) *{color:#cbd5e1!important}', ':is(.theme-contrast,[data-reading-theme="highContrast"]) [data-timeline-view="true"]:not(:where(.allo-rt-light *)) label[data-timeline-upload-image]{background-color:#000000!important;border:2px solid #ffff00!important;color:#ffff00!important}', ':is(.theme-contrast,[data-reading-theme="highContrast"]) [data-timeline-view="true"]:not(:where(.allo-rt-light *)) [data-timeline-axis-arrow="true"]{border-top-color:#ffff00!important}', ':is(.theme-contrast,[data-reading-theme="highContrast"]) [data-timeline-view="true"]:not(:where(.allo-rt-light *)) :is(input:not([type="range"]),textarea,select){background-color:#000000!important;border:2px solid #ffffff!important;color:#ffffff!important}', ':is(.theme-contrast,[data-reading-theme="highContrast"]) [data-timeline-view="true"]:not(:where(.allo-rt-light *)) :is(input,textarea)::placeholder{color:#ffff00!important}', ':is(.theme-contrast,[data-reading-theme="highContrast"]) [data-timeline-view="true"]:not(:where(.allo-rt-light *)) :focus-visible{outline:3px solid #ffff00!important;outline-offset:2px}', '}'].join('\n');
    document.head.appendChild(st);
  } catch (_) {}
}
_ensureTimelineViewA11yCss();
function timelineBuildPortfolioHtml(opts) {
  const cfg = opts && typeof opts === 'object' ? opts : {};
  const items = Array.isArray(cfg.items) ? cfg.items.filter(it => it && typeof it === 'object') : [];
  const reasoningText = String(cfg.reasoningText || '').trim();
  const audit = cfg.audit && typeof cfg.audit === 'object' ? cfg.audit : timelineAuditReasoning(reasoningText, items);
  const title = String(cfg.title || 'Timeline Sequence Portfolio');
  const progressionLabel = String(cfg.progressionLabel || '').trim();
  const studentName = String(cfg.studentName || '').trim();
  const includeOrderedKey = cfg.includeOrderedKey === true;
  const teacherOverride = cfg.teacherOverride && typeof cfg.teacherOverride === 'object' ? cfg.teacherOverride : null;
  const p = _timelineExportPalette(cfg.readingTheme);
  const esc = _tlEscapeHtml;
  let exportedDate = '';
  try {
    exportedDate = new Date().toLocaleDateString(typeof document !== 'undefined' && document.documentElement && document.documentElement.lang || undefined, {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  } catch (_) {
    exportedDate = '';
  }
  const overrideHtml = teacherOverride && (teacherOverride.score || teacherOverride.grade || teacherOverride.note) ? `<section class="card override-card"><h2>Teacher Grade Override</h2><p><strong>Final Grade:</strong> ${esc(teacherOverride.score || teacherOverride.grade || 'Reviewed')}${teacherOverride.note ? ' &mdash; ' + esc(teacherOverride.note) : ''}</p></section>` : '';
  const progress = includeOrderedKey && Array.isArray(cfg.teacherProgress?.rows) ? cfg.teacherProgress : null;
  const progressHtml = progress?.rows.length ? '<section class="card" data-organizer-progress><h2>' + esc(progress.heading) + '</h2><ol>' + progress.rows.map(row => '<li style="white-space:pre-wrap;overflow-wrap:anywhere" dir="auto">' + esc(row) + '</li>').join('') + '</ol></section>' : '';
  const sequenceHtml = includeOrderedKey && items.length ? `<section class="card"><h2>Reference Sequence (${items.length} steps)</h2><ol>${items.map(it => `<li><strong>${esc(it.date || '')}:</strong> ${esc(it.event || '')}</li>`).join('')}</ol></section>` : `<section class="card"><h2>Sequence Summary</h2><p><strong>Total Steps:</strong> ${items.length}${progressionLabel ? ' &bull; <strong>Ordered by:</strong> ' + esc(progressionLabel) : ''}</p><p class="muted">Reference order is withheld in student exports so you can practice sequencing without spoilers.</p></section>`;
  const integrityHtml = audit.verbatimCopyWarning ? `<p style="margin-top:8px;padding:8px 10px;background:#fffbeb;border:1px solid #f59e0b;border-radius:6px;font-size:12px;color:#78350f"><strong>Originality Notice:</strong> Reasoning copies timeline event text word-for-word without explaining cause and order in own words.</p>` : audit.isNonEffort && reasoningText ? `<p style="margin-top:8px;padding:8px 10px;background:#fff1f2;border:1px solid #fda4af;border-radius:6px;font-size:12px;color:#881337"><strong>Effort Check:</strong> Reasoning appears to be placeholder or non-effort text.</p>` : '';
  const _tlRawLang = String(cfg.lang || cfg.language || typeof document !== 'undefined' && document.documentElement && document.documentElement.lang || 'en').trim();
  const _tlLangMap = {
    english: 'en',
    spanish: 'es',
    french: 'fr',
    german: 'de',
    italian: 'it',
    portuguese: 'pt',
    arabic: 'ar',
    hebrew: 'he',
    persian: 'fa',
    farsi: 'fa',
    urdu: 'ur',
    pashto: 'ps',
    chinese: 'zh',
    'chinese (simplified)': 'zh-Hans',
    'chinese (traditional)': 'zh-Hant',
    vietnamese: 'vi',
    korean: 'ko',
    japanese: 'ja',
    russian: 'ru',
    ukrainian: 'uk',
    somali: 'so',
    'haitian creole': 'ht',
    swahili: 'sw',
    tagalog: 'tl',
    hindi: 'hi'
  };
  const _tlLang = _tlLangMap[_tlRawLang.toLowerCase()] || (/^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/i.test(_tlRawLang) ? _tlRawLang : 'en');
  const _tlDir = typeof document !== 'undefined' && document.documentElement && document.documentElement.dir === 'rtl' || /^(?:ar|he|iw|fa|ur|ps|sd|yi|ckb|dv)(?:$|[-_])/i.test(_tlLang) ? 'rtl' : 'ltr';
  return `<!DOCTYPE html><html lang="${esc(_tlLang)}" dir="${_tlDir}"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; object-src 'none';"><meta name="referrer" content="no-referrer"><title>Timeline Portfolio: ${esc(title)}</title><style>:root{color-scheme:${p.scheme};-webkit-print-color-adjust:exact;print-color-adjust:exact}@page{margin:14mm}body{font-family:system-ui,-apple-system,sans-serif;max-width:820px;margin:0 auto;padding:24px;color:${p.text};line-height:1.6;background:${p.bg}}header{border-bottom:3px solid ${p.accent};padding-bottom:12px;margin-bottom:18px}h1{font-size:21px;margin:0 0 6px;color:${p.h1}}h2{font-size:15px;margin:0 0 10px;color:${p.h2};border-inline-start:4px solid ${p.h2Bar};padding-inline-start:8px}.meta{display:flex;flex-wrap:wrap;gap:10px;font-size:12px;color:${p.muted}}.card{background:${p.cardBg};border:1px solid ${p.border};border-radius:10px;padding:14px 16px;margin-bottom:16px;page-break-inside:avoid}.override-card{background:${p.overrideBg};border:2px solid ${p.overrideBorder}}.reasoning{white-space:pre-wrap;font-family:Georgia,serif;background:${p.reasonBg};border-inline-start:3px solid ${p.reasonBorder};padding:12px;border-radius:6px;color:${p.text}}.pill{display:inline-block;background:${p.pillBg};border:1px solid ${p.pillBorder};color:${p.pillText};font-weight:700;font-size:11px;padding:2px 9px;border-radius:999px;margin:2px}.muted{color:${p.muted};font-size:12px}ol{padding-inline-start:20px}li{margin-bottom:6px;font-size:13px}footer{margin-top:18px;padding-top:8px;border-top:1px solid ${p.footerBorder};font-size:11px;color:${p.muted};text-align:center}@media print{:root{color-scheme:light}body{padding:0.4in;font-size:11px;background:#ffffff!important;color:#0f172a!important}header{border-bottom-color:#4338ca!important}h1{color:#1e1b4b!important}h2{color:#312e81!important;border-left-color:#6366f1!important}.meta,.muted,footer{color:#475569!important}.card{background:#ffffff!important;border-color:#cbd5e1!important;color:#0f172a!important}.override-card{background:#ecfdf5!important;border-color:#059669!important}.reasoning{background:#f8fafc!important;border-left-color:#4f46e5!important;color:#0f172a!important}.pill{background:#eef2ff!important;border-color:#c7d2fe!important;color:#3730a3!important}}</style></head><body><header><h1>&#128338; ${esc(title)}</h1><div class="meta">${studentName ? `<span><strong>Student:</strong> ${esc(studentName)}</span>` : ''}<span><strong>Exported:</strong> ${esc(exportedDate)}</span><span><strong>Steps Referenced:</strong> ${audit.matchedSteps.length}/${audit.totalSteps}</span><span><strong>UDL Policy:</strong> 0% spelling/mechanics penalty</span></div></header><main>${overrideHtml}<section class="card"><h2>Student Order &amp; Causation Reasoning</h2><div class="reasoning">${reasoningText ? esc(reasoningText) : '(No reasoning notes recorded yet.)'}</div>${integrityHtml}<p style="margin-top:8px"><span class="pill">${audit.wordCount} words</span> <span class="pill">${audit.hasCausalOrOrderReasoning ? '&#10003; Order / cause-effect reasoning included' : 'Tip: Explain how one step leads to the next'}</span></p></section>${progressHtml}${sequenceHtml}</main><footer>Generated by AlloFlow Timeline &bull; Offline-safe CSP Export &bull; ${esc(exportedDate)}</footer></body></html>`;
}
function timelineBuildPlainText(items, opts) {
  const cfg = opts && typeof opts === 'object' ? opts : {};
  const list = Array.isArray(items) ? items.filter(it => it && typeof it === 'object') : [];
  if (!list.length) return '';
  const lines = [];
  const title = String(cfg.title || '').trim();
  const prog = String(cfg.progressionLabel || '').trim();
  if (title) lines.push(title);
  if (prog) lines.push('Order by: ' + prog);
  if (lines.length) lines.push('');
  list.forEach((it, idx) => {
    const date = String(it.date || '').trim();
    const event = String(it.event || '').trim();
    const desc = String(it.details || it.description || '').trim();
    if (!date && !event && !desc) return;
    let body = '';
    if (date && event && desc) body = `${date} — ${event}: ${desc}`;else if (date && event) body = `${date} — ${event}`;else if (event && desc) body = `${event}: ${desc}`;else body = date || event || desc;
    lines.push(`${idx + 1}. ${body}`);
  });
  return lines.join('\n').trim();
}

// Lazy Lucide icon resolution from window.AlloIcons (populated by
// host at AlloFlowANTI.txt:4930). Avoids threading 16 icon
// components as props. Mirrors view_renderers_module.js pattern.
var _lazyIcon = function (name) {
  return function (props) {
    var I = typeof window !== 'undefined' && window.AlloIcons && window.AlloIcons[name];
    return I ? /*#__PURE__*/React.createElement(I, props) : null;
  };
};
var AlertCircle = _lazyIcon('AlertCircle');
var AlertTriangle = _lazyIcon('AlertTriangle');
var Ban = _lazyIcon('Ban');
var CheckCircle2 = _lazyIcon('CheckCircle2');
var Copy = _lazyIcon('Copy');
var Gamepad2 = _lazyIcon('Gamepad2');
var GripVertical = _lazyIcon('GripVertical');
var ImageIcon = _lazyIcon('ImageIcon');
var Languages = _lazyIcon('Languages');
var ListOrdered = _lazyIcon('ListOrdered');
var Loader2 = _lazyIcon('Loader2');
var Pencil = _lazyIcon('Pencil');
var Plus = _lazyIcon('Plus');
var RefreshCw = _lazyIcon('RefreshCw');
var Send = _lazyIcon('Send');
var Sparkles = _lazyIcon('Sparkles');
var Trash2 = _lazyIcon('Trash2');
var X = _lazyIcon('X');
function TimelineView(props) {
  props = props || {};
  // Shared description field for a timeline picture (edit mode). One
  // multi-field write per change: handleTimelineChange accepts an object.
  const [altBusyIdx, setAltBusyIdx] = React.useState(null);
  const [altStatus, setAltStatus] = React.useState(null);
  const [translationChoice, setTranslationChoice] = React.useState(null);
  const [studyMaskMode, setStudyMaskMode] = React.useState('none'); // 'none' | 'labels' | 'events'
  const [revealedSteps, setRevealedSteps] = React.useState(() => new Set());
  const [speakingSequence, setSpeakingSequence] = React.useState(false);
  const _krTlRef = React.useRef(typeof window !== 'undefined' && window.AlloModules ? window.AlloModules.KaraokeResourceReadAloud : null);
  const KR = _krTlRef.current;
  const tlLang = props.leveledTextLanguage || props.generatedContent?.config?.language || props.effectiveLanguage || 'English';
  const tlAudioData = React.useMemo(() => {
    if (!KR || !props.generatedContent) return {
      entries: [],
      sentences: [],
      firstIndexByGroup: {},
      entriesByGroup: {}
    };
    return KR.buildEntries(KR.collectParts(props.generatedContent), {
      language: tlLang
    });
  }, [KR, props.generatedContent, tlLang]);
  const tlAudio = KR ? KR.useKaraokeResourceAudio({
    contentId: 'timeline-active',
    entries: tlAudioData.entries,
    language: tlLang,
    handleSpeak: props.handleSpeak,
    isPlaying: props.isPlaying,
    playingContentId: props.playingContentId,
    playbackState: props.playbackState,
    stopPlayback: props.stopPlayback,
    selectedVoice: props.selectedVoice,
    voiceSpeed: props.voiceSpeed
  }) : null;
  const useTlKaraoke = Boolean(tlAudio && typeof props.handleSpeak === 'function' && studyMaskMode === 'none');
  const tlListenAllActive = useTlKaraoke ? tlAudio.isPlaying : speakingSequence;
  const [timelineActionNotice, setTimelineActionNotice] = React.useState('');
  const [timelineReasoningOpen, setTimelineReasoningOpen] = React.useState(false);
  const [activeTimelineJumpIdx, setActiveTimelineJumpIdx] = React.useState(-1);
  const [localTimelineReasoning, setLocalTimelineReasoning] = React.useState('');
  const [timelineCopied, setTimelineCopied] = React.useState(false);
  const timelineCopyTimerRef = React.useRef(null);
  const timelineJumpRef = React.useRef({
    activeIdx: -1,
    count: 0,
    jump: null
  });
  const announceTimeline = msg => {
    const clean = String(msg || '').trim();
    if (!clean) return;
    setTimelineActionNotice(clean);
    if (typeof props.announceToSR === 'function') {
      try {
        props.announceToSR(clean);
      } catch (_) {}
    }
  };
  const timelineMountedRef = React.useRef(true);
  const speakingSequenceRef = React.useRef(false);
  const seqSpeechListenerRef = React.useRef(null);
  const isTimelineGlobalMuted = () => {
    if (typeof window === 'undefined') return false;
    try {
      if (window.__alloMuted === true || window._alloGlobalMute === true || window._alloGlobalMuted === true) return true;
      if (typeof window.__alloIsGlobalMuted === 'function' && window.__alloIsGlobalMuted()) return true;
    } catch (_) {}
    return false;
  };
  const stopSeqSpeechListener = () => {
    if (seqSpeechListenerRef.current && typeof window !== 'undefined') {
      window.removeEventListener('allo-speech-state', seqSpeechListenerRef.current);
      seqSpeechListenerRef.current = null;
    }
  };
  const stopActiveSeqSpeech = () => {
    stopSeqSpeechListener();
    if (speakingSequenceRef.current) {
      speakingSequenceRef.current = false;
      try {
        const player = typeof window !== 'undefined' ? window.AlloSpeechPlayer : null;
        if (player && typeof player.stop === 'function') player.stop();else if (typeof window !== 'undefined' && window.speechSynthesis) window.speechSynthesis.cancel();
      } catch (_) {}
    }
  };
  const altRequestRef = React.useRef(null);
  const altLiveRef = React.useRef(props);
  altLiveRef.current = props;
  React.useEffect(() => {
    timelineMountedRef.current = true;
    return () => {
      timelineMountedRef.current = false;
      stopActiveSeqSpeech();
      if (timelineCopyTimerRef.current) {
        clearTimeout(timelineCopyTimerRef.current);
        timelineCopyTimerRef.current = null;
      }
    };
  }, []);
  React.useEffect(() => {
    altRequestRef.current = null;
    setAltBusyIdx(null);
    setAltStatus(null);
    setStudyMaskMode('none');
    setRevealedSteps(new Set());
    setLocalTimelineReasoning('');
    setActiveTimelineJumpIdx(-1);
    if (timelineCopyTimerRef.current) {
      clearTimeout(timelineCopyTimerRef.current);
      timelineCopyTimerRef.current = null;
    }
    stopActiveSeqSpeech();
    setSpeakingSequence(false);
    return () => {
      altRequestRef.current = null;
      stopActiveSeqSpeech();
    };
  }, [props.generatedContent && props.generatedContent.id]);
  const renderTimelineAltField = (item, idx) => {
    const Field = typeof window !== 'undefined' && window.AlloModules && window.AlloModules.ImageAltField;
    const A = typeof window !== 'undefined' && window.AlloModules && window.AlloModules.AltText;
    const change = props.handleTimelineChange;
    if (!Field || !item || !item.image || typeof change !== 'function') return null;
    const stale = !!(A && item.altHash && A.hashImage(item.image) !== item.altHash);
    const regenerate = async () => {
      const vision = (() => {
        try {
          const fn = typeof window !== 'undefined' ? window.callGeminiVision : null;
          if (typeof fn !== 'function' || fn._alloQrBlocked === true) return false;
          if (typeof window !== 'undefined') {
            if (window.__alloOfflineOnly === true || window._alloQrBlocked === true || window.__alloStudentAiDisabled === true || window.__alloAiSecretsLocked === true || window.hideStudentAiFeatures === true) return false;
            const qm = window.__alloQrStudentMode;
            if (qm === true || qm && typeof qm === 'object' && (qm.active === true || qm.aiDisabled === true || qm.aiPolicy === 'off' || qm.allowAi === false || qm.aiEnabled === false)) return false;
            const mp = window.ALLOFLOW_MANAGED_AI_POLICY;
            if (mp && typeof mp === 'object' && (mp.enabled === false || mp.disabled === true || mp.allowAi === false || mp.aiEnabled === false || mp.mode === 'disabled' || mp.mode === 'off' || Array.isArray(mp.connections) && mp.connections.length === 0)) return false;
            const sp = window.StudentPolicy || window.AlloModules && window.AlloModules.StudentPolicy;
            if (sp && typeof sp === 'object' && (sp.disabled === true || sp.aiDisabled === true || sp.allowAi === false || sp.aiEnabled === false || typeof sp.isAiHidden === 'function' && sp.isAiHidden() || typeof sp.isAiAllowed === 'function' && !sp.isAiAllowed('vision'))) return false;
            if (typeof window.__alloAiUsable === 'function') return !!window.__alloAiUsable('vision', fn);
          }
          return true;
        } catch (_) {
          return false;
        }
      })() ? window.callGeminiVision : null;
      if (!A || !vision || altRequestRef.current) return;
      const resource = props.generatedContent;
      let request;
      try {
        request = {
          resourceId: resource && resource.id,
          snapshot: JSON.stringify(resource),
          itemSnapshot: JSON.stringify(item)
        };
      } catch (_) {
        setAltStatus({
          idx,
          message: _timelineReviewLabel(props.t, 'timeline.alt.failed', 'Could not generate a picture description. Try again.')
        });
        return;
      }
      altRequestRef.current = request;
      setAltBusyIdx(idx);
      setAltStatus({
        idx,
        message: _timelineReviewLabel(props.t, 'timeline.alt.generating', 'Generating the picture description…')
      });
      try {
        const [result] = await A.draftAlts([{
          id: idx,
          dataUrl: item.image,
          context: item.event || item.content
        }], {
          language: props.leveledTextLanguage,
          callGeminiVision: vision
        });
        if (altRequestRef.current !== request || !timelineMountedRef.current) return;
        const latest = altLiveRef.current;
        if (JSON.stringify(latest.generatedContent) !== request.snapshot || latest.leveledTextLanguage !== props.leveledTextLanguage) {
          setAltStatus({
            idx,
            message: _timelineReviewLabel(props.t, 'timeline.alt.changed', 'The sequence changed. Generate a description again for the updated picture.')
          });
          return;
        }
        if (!result || result.decorative !== true && (typeof result.alt !== 'string' || !result.alt.trim())) throw new Error('Empty picture description');
        latest.handleTimelineChange(idx, {
          alt: result.decorative ? '' : result.alt,
          altSource: result.source,
          decorative: result.decorative === true,
          altHash: A.hashImage(item.image)
        });
        setAltStatus({
          idx,
          message: _timelineReviewLabel(props.t, 'timeline.alt.updated', 'Picture description updated.')
        });
      } catch (error) {
        if (altRequestRef.current === request && timelineMountedRef.current) setAltStatus({
          idx,
          message: _timelineReviewLabel(props.t, 'timeline.alt.failed', 'Could not generate a picture description. Try again.')
        });
      } finally {
        if (altRequestRef.current === request) {
          altRequestRef.current = null;
          if (timelineMountedRef.current) setAltBusyIdx(null);
        }
      }
    };
    return /*#__PURE__*/React.createElement("div", null, React.createElement(Field, {
      id: 'timeline-alt-' + idx,
      t: props.t,
      value: item.alt || '',
      source: stale ? 'stale' : item.altSource || '',
      decorative: item.decorative === true,
      busy: altBusyIdx === idx,
      onChange: value => {
        altRequestRef.current = null;
        setAltBusyIdx(null);
        setAltStatus(null);
        change(idx, {
          alt: value,
          altSource: 'author',
          altHash: A ? A.hashImage(item.image) : ''
        });
      },
      onDecorativeChange: flag => {
        altRequestRef.current = null;
        setAltBusyIdx(null);
        setAltStatus(null);
        change(idx, {
          decorative: flag
        });
      },
      onRegenerate: regenerate
    }), altStatus && altStatus.idx === idx && /*#__PURE__*/React.createElement("p", {
      role: "status",
      "aria-live": "polite",
      className: "text-xs text-slate-700 mt-1"
    }, altStatus.message));
  };
  // Pure data refs
  var t = typeof props.t === 'function' ? props.t : function (k) {
    return k;
  };
  var generatedContent = props.generatedContent;
  var isTeacherMode = props.isTeacherMode;
  var isIndependentMode = props.isIndependentMode;
  var leveledTextLanguage = props.leveledTextLanguage;
  var TIMELINE_MODE_DEFINITIONS = props.TIMELINE_MODE_DEFINITIONS && typeof props.TIMELINE_MODE_DEFINITIONS === 'object' ? props.TIMELINE_MODE_DEFINITIONS : null;
  // State slices + flags
  var dismissedVerifications = props.dismissedVerifications instanceof Set ? props.dismissedVerifications : new Set();
  var draggedTimelineIndex = props.draggedTimelineIndex;
  var initialImageSize = props.initialImageSize;
  var timelineImageSize = Number.isFinite(Number(props.timelineImageSize)) ? Number(props.timelineImageSize) : 96;
  var timelineRefinementInputs = props.timelineRefinementInputs && typeof props.timelineRefinementInputs === 'object' ? props.timelineRefinementInputs : {};
  var timelineRevisionInput = props.timelineRevisionInput;
  var isAutoFixingTimeline = props.isAutoFixingTimeline;
  var isEditingTimeline = props.isEditingTimeline;
  var isGeneratingTimelineImage = props.isGeneratingTimelineImage && typeof props.isGeneratingTimelineImage === 'object' ? props.isGeneratingTimelineImage : {};
  var isRevisingTimeline = props.isRevisingTimeline;
  var isTimelineGame = props.isTimelineGame;
  var isVerifyingTimeline = props.isVerifyingTimeline;
  // Setters
  var setDismissedVerifications = props.setDismissedVerifications;
  var setTimelineImageSize = props.setTimelineImageSize;
  var setTimelineRefinementInputs = props.setTimelineRefinementInputs;
  var setTimelineRevisionInput = props.setTimelineRevisionInput;
  // Handlers
  var handleAddTimelineStep = props.handleAddTimelineStep;
  var handleAutoFixTimeline = props.handleAutoFixTimeline;
  var handleDeleteTimelineStep = props.handleDeleteTimelineStep;
  var handleExplainTimelineItem = props.handleExplainTimelineItem;
  var handleGameCompletion = props.handleGameCompletion;
  var handleGameScoreUpdate = props.handleGameScoreUpdate;
  var handleGenerateTimelineItemImage = props.handleGenerateTimelineItemImage;
  var handleLockTimelineMode = props.handleLockTimelineMode;
  var handleSetIsTimelineGameToTrue = props.handleSetIsTimelineGameToTrue;
  var handleTimelineChange = props.handleTimelineChange;
  var handleTimelineDragEnd = props.handleTimelineDragEnd;
  var handleTimelineDragOver = props.handleTimelineDragOver;
  var handleTimelineDragStart = props.handleTimelineDragStart;
  const timelineEditorRef = React.useRef(null),
    timelineMoveFocus = React.useRef(null);
  const rawTimelineItems = Array.isArray(generatedContent?.data) ? generatedContent.data : generatedContent?.data?.items || [];
  const timelineItems = Array.isArray(rawTimelineItems) ? rawTimelineItems.filter(it => it && typeof it === 'object') : [];
  const imageReads = React.useRef(new Map());
  React.useEffect(() => {
    const pending = imageReads.current;
    return () => {
      pending.forEach(reader => reader.abort?.());
      pending.clear();
    };
  }, [generatedContent?.id, isEditingTimeline, isTeacherMode, isIndependentMode, isTimelineGame]);
  const readTimelineImage = (event, item, idx) => {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = '';
    if (!file) return;
    const pending = imageReads.current;
    const prior = pending.get(idx);
    pending.delete(idx);
    prior?.abort?.();
    const report = (key, fallback) => {
      const message = _timelineReviewLabel(t, key, fallback);
      announceTimeline(message);
      props.addToast?.(message, 'error');
    };
    if (file.size > 4 * 1024 * 1024 || !/^image\/(?:png|jpeg|gif|webp|avif)$/i.test(file.type || '')) {
      report('timeline.visuals.invalid_file', 'Choose a PNG, JPEG, GIF, WebP or AVIF image up to 4 MB.');
      return;
    }
    const reader = new FileReader();
    pending.set(idx, reader);
    const finish = data => {
      if (pending.get(idx) !== reader) return;
      pending.delete(idx);
      const latest = altLiveRef.current;
      if (!timelineMountedRef.current || !latest.isEditingTimeline || latest.generatedContent?.id !== generatedContent?.id) return;
      const raw = latest.generatedContent?.data;
      const rows = Array.isArray(raw) ? raw : raw?.items;
      if (rows?.[idx] !== item) {
        report('timeline.visuals.upload_changed', 'The step changed. Choose the image again for the updated step.');
        return;
      }
      const image = _safeTimelineImageSrc(data);
      if (!image) {
        report('timeline.visuals.read_error', 'Could not read image file.');
        return;
      }
      latest.handleTimelineChange?.(idx, {
        image,
        alt: item.alt || `${item.date || ''}: ${item.event || ''}`.trim()
      });
    };
    reader.onload = () => finish(reader.result);
    reader.onerror = () => finish('');
    try {
      reader.readAsDataURL(file);
    } catch (_) {
      finish('');
    }
  };
  const timelinePositionLabel = index => _timelineReviewLabel(t, 'timeline.item_position_aria', 'Timeline item {position} of {total}').replace('{position}', String(index + 1)).replace('{total}', String(timelineItems.length));
  // Order rules: steps that may go in either order, and named paths. The
  // rules and their storage live in timeline_revision_source.jsx.
  const timelineOrderApi = typeof window !== 'undefined' && window.AlloModules ? window.AlloModules.TimelineOrderRules : null;
  const timelineOrderRules = timelineOrderApi && typeof timelineOrderApi.describe === 'function' ? timelineOrderApi.describe(timelineItems) : null;
  const timelineOrderText = (key, fallback, params) => {
    let text = _timelineReviewLabel(t, 'timeline.order_rules.' + key, fallback);
    Object.keys(params || {}).forEach(k => {
      text = text.split('{' + k + '}').join(String(params[k]));
    });
    return text;
  };
  const timelineOrderStepList = indexes => indexes.map(i => i + 1).join(', ');
  // A path only branches when another path sits beside it in the same run of steps.
  const timelinePathStandsAlone = idx => {
    if (!timelineOrderRules) return false;
    const steps = timelineOrderRules.steps;
    const inRun = i => i >= 0 && i < steps.length && Boolean(steps[i].path) && steps[i].anyOrderWith.length === 0;
    if (!inRun(idx)) return false;
    let lo = idx,
      hi = idx;
    while (inRun(lo - 1)) lo--;
    while (inRun(hi + 1)) hi++;
    const names = new Set();
    for (let i = lo; i <= hi; i++) names.add(steps[i].path);
    return names.size < 2;
  };
  const renderTimelineOrderBadges = idx => {
    const rule = timelineOrderRules && !timelineOrderRules.custom ? timelineOrderRules.steps[idx] : null;
    if (!rule || !rule.anyOrderWith.length && !rule.path) return null;
    return /*#__PURE__*/React.createElement("div", {
      "data-timeline-order-badges": idx,
      className: "mt-1 flex flex-wrap gap-1.5"
    }, rule.anyOrderWith.length > 0 && /*#__PURE__*/React.createElement("span", {
      "data-timeline-either-order": idx,
      className: "inline-flex items-center gap-1 rounded-full border border-indigo-300 bg-indigo-50 px-2 py-0.5 text-xs font-semibold text-indigo-900"
    }, /*#__PURE__*/React.createElement("span", {
      "aria-hidden": "true"
    }, "⇅"), timelineOrderText('badge_either', 'Either order with step {steps}', {
      steps: timelineOrderStepList(rule.anyOrderWith)
    })), rule.path && /*#__PURE__*/React.createElement("span", {
      "data-timeline-path-badge": idx,
      className: "inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-950"
    }, /*#__PURE__*/React.createElement("span", {
      "aria-hidden": "true"
    }, "⑂"), timelineOrderText('path_option', 'Path {name}', {
      name: rule.path
    }), rule.condition ? ': ' + rule.condition : ''));
  };
  // The AI review may suggest that a step and the one above are valid in either order. The teacher accepts or declines.
  const renderTimelineSwapSuggestion = (item, idx) => {
    const suggestion = item && item.verification && typeof item.verification === 'object' ? item.verification.swapSuggestion : null;
    const steps = timelineOrderRules && !timelineOrderRules.custom ? timelineOrderRules.steps : null;
    if (!suggestion || !steps || idx === 0 || !steps[idx] || steps[idx].linkedWithPrev || steps[idx].path || steps[idx - 1] && steps[idx - 1].path || typeof handleTimelineChange !== 'function') return null;
    const buttonClass = 'min-h-11 rounded-md px-3 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:ring-offset-2 ';
    return /*#__PURE__*/React.createElement("div", {
      "data-timeline-swap-suggestion": idx,
      role: "note",
      className: "mt-2 rounded-lg border border-indigo-200 bg-indigo-50 p-2 text-xs text-indigo-950"
    }, /*#__PURE__*/React.createElement("p", {
      className: "font-semibold"
    }, timelineOrderText('swap_suggestion', 'AI suggestion: this step and step {step} may be valid in either order. Check before you accept.', {
      step: idx
    })), suggestion.reason ? /*#__PURE__*/React.createElement("p", {
      "data-timeline-swap-reason": idx,
      className: "mt-1"
    }, String(suggestion.reason)) : null, /*#__PURE__*/React.createElement("div", {
      className: "mt-1 flex flex-wrap gap-2"
    }, /*#__PURE__*/React.createElement("button", {
      type: "button",
      "data-timeline-swap-accept": idx,
      onClick: () => handleTimelineChange(null, 'orderRule', {
        index: idx,
        action: 'link'
      }),
      className: buttonClass + 'bg-indigo-700 text-white hover:bg-indigo-800'
    }, timelineOrderText('swap_accept', 'Allow either order')), /*#__PURE__*/React.createElement("button", {
      type: "button",
      "data-timeline-swap-dismiss": idx,
      onClick: () => handleTimelineChange(null, 'orderRule', {
        index: idx,
        action: 'dismiss_swap'
      }),
      className: buttonClass + 'border border-indigo-300 bg-white text-indigo-900 hover:bg-indigo-100'
    }, timelineOrderText('swap_dismiss', 'Keep this order'))));
  };
  const renderTimelineOrderRule = (item, idx) => {
    if (!timelineOrderRules || typeof handleTimelineChange !== 'function') return null;
    if (timelineOrderRules.custom) {
      return idx === 0 ? /*#__PURE__*/React.createElement("p", {
        "data-timeline-order-custom": true,
        className: "text-xs text-slate-700"
      }, timelineOrderText('custom_graph_note', 'This sequence has a custom branching map. Its order rules are kept and cannot be changed here.')) : null;
    }
    const rule = timelineOrderRules.steps[idx];
    if (!rule) return null;
    const above = idx > 0 ? timelineOrderRules.steps[idx - 1] : null;
    const setRule = change => handleTimelineChange(null, 'orderRule', Object.assign({
      index: idx
    }, change));
    const linkBlocked = !rule.linkedWithPrev && Boolean(rule.path || above && above.path);
    const pathNames = ['A', 'B', 'C'];
    if (rule.path && pathNames.indexOf(rule.path) === -1) pathNames.push(rule.path);
    const position = timelinePositionLabel(idx);
    const eitherLabel = timelineOrderText('either_order', 'Either order with the step above');
    const pathLabel = timelineOrderText('path_label', 'Path');
    const conditionLabel = timelineOrderText('condition_label', 'When this path happens');
    return /*#__PURE__*/React.createElement("div", {
      "data-timeline-order-rule": idx,
      role: "group",
      "aria-label": timelineOrderText('group_aria', 'Order rules') + ' — ' + position,
      className: "flex flex-wrap items-center gap-x-4 gap-y-1 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1"
    }, idx > 0 && /*#__PURE__*/React.createElement("label", {
      className: `min-h-11 inline-flex items-center gap-2 text-xs font-semibold ${linkBlocked ? 'text-slate-600' : 'text-slate-800'}`,
      title: linkBlocked ? timelineOrderText('either_order_blocked', 'A step on a named path cannot also be marked either order.') : undefined
    }, /*#__PURE__*/React.createElement("input", {
      type: "checkbox",
      "data-timeline-either-order-toggle": idx,
      checked: rule.linkedWithPrev,
      disabled: linkBlocked,
      "aria-label": eitherLabel + ' — ' + position,
      onChange: e => setRule({
        action: e.target.checked ? 'link' : 'unlink'
      }),
      className: "h-4 w-4 accent-indigo-700"
    }), /*#__PURE__*/React.createElement("span", null, eitherLabel)), /*#__PURE__*/React.createElement("label", {
      className: "min-h-11 inline-flex items-center gap-2 text-xs font-semibold text-slate-800"
    }, /*#__PURE__*/React.createElement("span", null, pathLabel), /*#__PURE__*/React.createElement("select", {
      "data-timeline-path-select": idx,
      value: rule.path,
      "aria-label": pathLabel + ' — ' + position,
      onChange: e => setRule({
        action: 'path',
        path: e.target.value,
        condition: item.branchLabel || ''
      }),
      className: "min-h-11 rounded border border-slate-400 bg-white px-2 py-1 text-xs font-semibold text-slate-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-600"
    }, /*#__PURE__*/React.createElement("option", {
      value: ""
    }, timelineOrderText('path_main', 'Main path')), pathNames.map(name => /*#__PURE__*/React.createElement("option", {
      key: name,
      value: name
    }, timelineOrderText('path_option', 'Path {name}', {
      name
    }))))), rule.path && /*#__PURE__*/React.createElement("input", {
      type: "text",
      "data-timeline-path-condition": idx,
      value: typeof item.branchLabel === 'string' ? item.branchLabel : '',
      maxLength: timelineOrderApi && timelineOrderApi.CONDITION_MAX || 120,
      "aria-label": conditionLabel + ' — ' + position,
      placeholder: timelineOrderText('condition_placeholder', 'e.g., If the answer is yes'),
      onChange: e => setRule({
        action: 'path',
        path: rule.path,
        condition: e.target.value
      }),
      style: {
        minHeight: 44
      },
      className: "flex-1 min-w-[10rem] rounded border border-slate-400 bg-white px-2 py-1 text-xs text-slate-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-600"
    }), rule.anyOrderWith.length > 0 && /*#__PURE__*/React.createElement("p", {
      "data-timeline-either-order-note": idx,
      className: "w-full text-xs text-indigo-900"
    }, timelineOrderText('either_order_note', 'Students may place this step before or after step {steps}.', {
      steps: timelineOrderStepList(rule.anyOrderWith)
    })), rule.path && (timelinePathStandsAlone(idx) ? /*#__PURE__*/React.createElement("p", {
      "data-timeline-path-warning": idx,
      role: "note",
      className: "w-full text-xs font-semibold text-amber-900"
    }, timelineOrderText('path_single_warning', 'Put a second path next to this one. With only one path here, students can place its steps in any order.')) : /*#__PURE__*/React.createElement("p", {
      "data-timeline-path-help": idx,
      className: "w-full text-xs text-slate-700"
    }, timelineOrderText('path_help', 'Steps on different paths can be mixed together. Steps on the same path stay in order.'))));
  };
  const timelineFieldLabel = (key, fallback, index, companion = false) => _timelineReviewLabel(t, key, fallback) + (companion ? ' — ' + _timelineReviewLabel(t, 'translate.companion_label', 'Companion translation') : '') + ' — ' + timelinePositionLabel(index);
  var handleTimelineMove = (from, to) => {
    if (from < 0 || to < 0 || from >= timelineItems.length || to >= timelineItems.length || from === to || typeof props.handleTimelineMove !== 'function') return;
    const active = typeof document !== 'undefined' ? document.activeElement : null,
      row = timelineEditorRef.current?.querySelectorAll('[data-timeline-row]')[from];
    const expected = timelineItems.slice(),
      moved = expected.splice(from, 1)[0];
    expected.splice(to, 0, moved);
    timelineMoveFocus.current = row?.contains(active) ? {
      resourceId: generatedContent?.id,
      data: generatedContent?.data,
      expected,
      to,
      active,
      control: active.dataset.timelineMove
    } : null;
    props.handleTimelineMove(from, to);
    announceTimeline(_timelineReviewLabel(t, 'timeline.moved_sr', 'Moved item {from} to position {to}.').replace('{from}', String(from + 1)).replace('{to}', String(to + 1)));
  };
  React.useEffect(() => {
    const request = timelineMoveFocus.current;
    if (!request) return;
    if (generatedContent?.id !== request.resourceId || !isEditingTimeline) {
      timelineMoveFocus.current = null;
      return;
    }
    if (generatedContent?.data === request.data) return;
    timelineMoveFocus.current = null;
    if (timelineItems.length !== request.expected.length || !timelineItems.every((item, index) => item && request.expected[index] && ['id', 'event', 'event_en', 'image'].every(key => item[key] === request.expected[index][key]))) return;
    const active = typeof document !== 'undefined' ? document.activeElement : null;
    if (active !== request.active && active !== document.body && active?.isConnected) return;
    const row = timelineEditorRef.current?.querySelectorAll('[data-timeline-row]')[request.to];
    const control = request.control && row?.querySelector('[data-timeline-move="' + request.control + '"]');
    (control && !control.disabled ? control : row)?.focus();
  }, [generatedContent?.id, generatedContent?.data, isEditingTimeline]);
  var handleTimelineRevision = props.handleTimelineRevision;
  var handleToggleIsEditingTimeline = props.handleToggleIsEditingTimeline;
  var handleVerifyTimelineAccuracy = props.handleVerifyTimelineAccuracy;
  // Misc
  var closeTimeline = props.closeTimeline;
  // Components from host scope
  var ErrorBoundary = props.ErrorBoundary;
  var TimelineGame = props.TimelineGame;
  var playSound = props.playSound;
  var reducedMotion = typeof window !== 'undefined' && window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)').matches : false;
  var bionicOn = typeof window !== 'undefined' && typeof window.__alloUseBionic === 'function' ? window.__alloUseBionic() : false;
  var bt = function (s) {
    return bionicOn && typeof s === 'string' && typeof window !== 'undefined' && typeof window.__alloBionicReact === 'function' ? window.__alloBionicReact(s) : s;
  };
  var _timelineAiReady = function (kind) {
    try {
      if (typeof window !== 'undefined') {
        if (window.__alloOfflineOnly === true || window.__alloStudentAiDisabled === true || window.__alloAiSecretsLocked === true || window._alloQrBlocked === true || window.hideStudentAiFeatures === true) return false;
        var qm = window.__alloQrStudentMode;
        if (qm === true || qm && typeof qm === 'object' && (qm.active === true || qm.aiDisabled === true || qm.aiPolicy === 'off' || qm.allowAi === false || qm.aiEnabled === false)) return false;
        var mp = window.ALLOFLOW_MANAGED_AI_POLICY;
        if (mp && typeof mp === 'object' && (mp.enabled === false || mp.disabled === true || mp.allowAi === false || mp.aiEnabled === false || mp.mode === 'disabled' || mp.mode === 'off' || Array.isArray(mp.connections) && mp.connections.length === 0)) return false;
        var sp = window.StudentPolicy || window.AlloModules && window.AlloModules.StudentPolicy;
        if (sp && typeof sp === 'object' && (sp.disabled === true || sp.aiDisabled === true || sp.allowAi === false || sp.aiEnabled === false || typeof sp.isAiHidden === 'function' && sp.isAiHidden() || typeof sp.isAiAllowed === 'function' && !sp.isAiAllowed(kind || 'text'))) return false;
        var fn = kind === 'text' ? window.callGemini : window.callImagen;
        if (typeof fn === 'function' && fn._alloQrBlocked === true) return false;
        if (typeof window.__alloAiUsable === 'function') return !!window.__alloAiUsable(kind, fn);
      }
      return true;
    } catch (_) {
      return false;
    }
  };
  var timelineTextAiUsable = _timelineAiReady('text');
  var timelineImageAiUsable = _timelineAiReady('images');
  var toggleRevealStep = function (idx) {
    setRevealedSteps(function (prev) {
      var next = new Set(prev);
      var revealing = !next.has(idx);
      if (revealing) next.add(idx);else next.delete(idx);
      announceTimeline(revealing ? _timelineReviewLabel(t, 'timeline.step_revealed_sr', 'Step {n} revealed.').replace('{n}', String(idx + 1)) : _timelineReviewLabel(t, 'timeline.step_hidden_sr', 'Step {n} hidden.').replace('{n}', String(idx + 1)));
      return next;
    });
  };
  var speakTimelineText = function (spoken, trackSequence) {
    var clean = String(spoken || '').replace(/\s+/g, ' ').trim();
    var player = typeof window !== 'undefined' ? window.AlloSpeechPlayer : null;
    var langOpt = leveledTextLanguage && leveledTextLanguage !== 'English' ? {
      language: leveledTextLanguage
    } : undefined;
    if (trackSequence) {
      var finished = function () {
        stopSeqSpeechListener();
        speakingSequenceRef.current = false;
        if (timelineMountedRef.current) setSpeakingSequence(false);
      };
      stopSeqSpeechListener();
      if (speakingSequence) {
        speakingSequenceRef.current = false;
        if (player && typeof player.stop === 'function') player.stop();else if (typeof window !== 'undefined' && window.speechSynthesis) window.speechSynthesis.cancel();
        setSpeakingSequence(false);
        return;
      }
      if (isTimelineGlobalMuted() || !clean) return;
      if (player && typeof player.speak === 'function') {
        var ourId = null;
        var onState = function (e) {
          var d = e.detail || {};
          if (ourId === null) {
            if (d.isPlaying) ourId = d.currentId;
            return;
          }
          if (!d.isPlaying || d.currentId !== ourId) finished();
        };
        seqSpeechListenerRef.current = onState;
        window.addEventListener('allo-speech-state', onState);
        speakingSequenceRef.current = true;
        setSpeakingSequence(true);
        Promise.resolve(langOpt ? player.speak(clean, langOpt) : player.speak(clean)).then(function (res) {
          if (res === null && ourId === null) finished();
        }, finished);
        return;
      }
      if (typeof window !== 'undefined' && window.speechSynthesis && typeof window.SpeechSynthesisUtterance === 'function') {
        speakingSequenceRef.current = true;
        setSpeakingSequence(true);
        window.speechSynthesis.cancel();
        var u = new window.SpeechSynthesisUtterance(clean);
        if (leveledTextLanguage && typeof window.languageToTTSCode === 'function') {
          try {
            var c1 = window.languageToTTSCode(leveledTextLanguage);
            if (c1) u.lang = c1;
          } catch (_) {}
        }
        u.onend = finished;
        u.onerror = finished;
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
        })(u);
        return;
      }
    }
    if (isTimelineGlobalMuted() || !clean) return;
    try {
      if (player && typeof player.speak === 'function') {
        langOpt ? player.speak(clean, langOpt) : player.speak(clean);
      } else if (typeof props.callTTS === 'function') {
        props.callTTS(clean);
      } else if (typeof window !== 'undefined' && typeof window.callTTS === 'function') {
        window.callTTS(clean);
      } else if (typeof window !== 'undefined' && window.speechSynthesis && typeof window.SpeechSynthesisUtterance === 'function') {
        window.speechSynthesis.cancel();
        var u2 = new window.SpeechSynthesisUtterance(clean);
        if (leveledTextLanguage && typeof window.languageToTTSCode === 'function') {
          try {
            var c2 = window.languageToTTSCode(leveledTextLanguage);
            if (c2) u2.lang = c2;
          } catch (_) {}
        }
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
        })(u2);
      }
    } catch (_) {}
  };
  var timelineModeDef = !Array.isArray(generatedContent?.data) && generatedContent?.data?.mode && TIMELINE_MODE_DEFINITIONS && Object.prototype.hasOwnProperty.call(TIMELINE_MODE_DEFINITIONS, generatedContent.data.mode) ? TIMELINE_MODE_DEFINITIONS[generatedContent.data.mode] : null;
  var timelineProgressionLabel = !Array.isArray(generatedContent?.data) && generatedContent?.data?.progressionLabel ? String(generatedContent.data.progressionLabel) : '';
  var timelineResId = generatedContent && generatedContent.id;
  var tlOwnResp = props.studentResponses && typeof props.studentResponses === 'object' && timelineResId != null && Object.prototype.hasOwnProperty.call(props.studentResponses, timelineResId) ? props.studentResponses[timelineResId] : null;
  var timelineControlled = timelineResId != null && props.studentResponses != null && typeof props.handleStudentInput === 'function';
  var timelineStudentReasoning = tlOwnResp && typeof tlOwnResp.reasoning === 'string' ? tlOwnResp.reasoning : timelineControlled ? '' : localTimelineReasoning;
  var _tlCrisisState = React.useState('');
  var tlCrisisMsg = _tlCrisisState[0];
  var setTlCrisisMsg = _tlCrisisState[1];
  var _tlCrisisLastRef = React.useRef('');
  var _tlScreenCrisis = function (raw, emitModal) {
    var s = String(raw == null ? '' : raw);
    try {
      s = s.normalize('NFKC');
    } catch (_) {}
    s = s.replace(/[\u00AD\u034F\u061C\u180E\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF]/g, '').trim();
    if (!s) return null;
    var hit = null;
    var flagFn = typeof props.onSafetyFlag === 'function' ? props.onSafetyFlag : typeof props.handleAiSafetyFlag === 'function' ? props.handleAiSafetyFlag : null;
    try {
      if (typeof window !== 'undefined') {
        if (window.SelHub && typeof window.SelHub.safeRehearseCheck === 'function') {
          var sr = window.SelHub.safeRehearseCheck(s, {
            toolId: 'view_timeline',
            onSafetyFlag: emitModal ? flagFn : null
          });
          if (sr && (sr.action === 'block' || sr.action === 'crisis' || sr.safe === false || sr.tier >= 3 || sr.blocked === true)) hit = sr;
        }
        if (!hit && window.SelHub && typeof window.SelHub.scanForCrisis === 'function') {
          var sc = window.SelHub.scanForCrisis(s);
          if (sc && (sc.tier >= 3 || sc.crisis === true || sc.flagged === true)) hit = sc;
        }
        if (!hit) {
          var checker = window.__alloShared && window.__alloShared.SafetyContentChecker || window.SafetyContentChecker || window.AlloModules && window.AlloModules.SafetyChecker || null;
          if (checker && typeof checker.check === 'function') {
            var res = checker.check(s);
            hit = Array.isArray(res) ? res.find(function (f) {
              return f && (f.severity === 'critical' || f.category === 'self_harm' || f.category === 'abuse_disclosure' || f.category === 'harm_to_others');
            }) : res && (res.severity === 'critical' || res.action === 'block' || res.blocked === true || res.crisis === true) ? res : null;
          }
        }
      }
    } catch (_) {}
    if (!hit) {
      if (/\b(?:kill\s+my\s*self|suicid\w*|end\s+my\s+life|want\s+to\s+die|wanna\s+die|don['’]?t\s+want\s+to\s+live|better\s+off\s+dead|hurt\s+my\s*self|harm(?:ing)?\s+my\s*self|self[-\s]?harm|cut(?:ting)?\s+my\s*self|overdos\w*|hang\s+my\s*self|shoot\s+my\s*self|jump\s+off\s+a\s+bridge)\b/i.test(s)) hit = {
        category: 'self_harm',
        severity: 'critical'
      };else if (/\b(?:(?:my\s+(?:dad|mom|father|mother|stepdad|stepmom|uncle|aunt|brother|sister|parent|coach|teacher|babysitter|neighbor)\s+(?:hits?|beats?|hurts?|abuses?|touches?|molests?)\s+me)|(?:being\s+(?:abused|beaten|molested|hurt)\s+at\s+home)|(?:not\s+safe\s+at\s+home)|(?:hits?\s+me\s+(?:at\s+home|every\s+day|all\s+the\s+time))|(?:touched\s+me\s+(?:inappropriately|badly|where))|(?:afraid\s+to\s+go\s+home)|(?:sexually\s+abused?))\b/i.test(s)) hit = {
        category: 'abuse_disclosure',
        severity: 'critical'
      };else if (/\b(?:shoot\s+up\s+(?:the\s+|my\s+)?school|bring\s+a\s+(?:gun|knife|weapon)\s+to\s+school|bomb\s+(?:the\s+|my\s+)?school|kill\s+(?:my\s+)?(?:classmates|teacher|everyone|them)|hurt\s+(?:my\s+)?(?:classmates|teacher|everyone)|stab\s+(?:someone|my\s+classmate|him|her|them))\b/i.test(s)) hit = {
        category: 'harm_to_others',
        severity: 'critical'
      };
    }
    if (hit) {
      var msg = 'It sounds like you may be going through a difficult time. Please pause and talk with a trusted adult, school counselor, or call/text 988 (Suicide & Crisis Lifeline), text HOME to 741741 (Crisis Text Line), or call 911 in an emergency.';
      if (emitModal) {
        if (flagFn) {
          try {
            flagFn({
              tool: 'view_timeline',
              source: 'view_timeline',
              category: hit.category || 'self_harm',
              severity: 'critical',
              context: s.slice(0, 120),
              timestamp: Date.now()
            });
          } catch (_) {}
        }
        try {
          if (typeof window !== 'undefined' && window.SelHub && typeof window.SelHub.showCrisisModal === 'function') window.SelHub.showCrisisModal({
            toolName: 'Timeline',
            contentSnippet: s.slice(0, 200)
          });
        } catch (_) {}
      }
      return {
        blocked: true,
        category: hit.category || 'self_harm',
        message: msg
      };
    }
    return null;
  };
  var updateTimelineReasoning = function (val) {
    var nextVal = String(val || '').slice(0, 2000);
    if (!timelineControlled) setLocalTimelineReasoning(nextVal);
    if (typeof props.handleStudentInput === 'function' && timelineResId != null) {
      props.handleStudentInput(timelineResId, 'reasoning', nextVal);
    }
    var res = _tlScreenCrisis(nextVal, nextVal !== _tlCrisisLastRef.current);
    if (res) {
      _tlCrisisLastRef.current = nextVal;
      setTlCrisisMsg(res.message);
    } else if (tlCrisisMsg) setTlCrisisMsg('');
  };
  var timelineReasoningAudit = timelineAuditReasoning(timelineStudentReasoning, timelineItems);
  var downloadTimelinePortfolio = function () {
    if (!timelineStudentReasoning.trim()) return;
    var crisisRes = _tlScreenCrisis(timelineStudentReasoning, true);
    if (crisisRes) {
      setTlCrisisMsg(crisisRes.message);
      return;
    }
    var activeTheme = typeof document !== 'undefined' && document.documentElement ? typeof window !== 'undefined' && window.__alloActiveReadingTheme && window.__alloActiveReadingTheme() || document.documentElement.getAttribute('data-reading-theme') || (document.documentElement.classList.contains('theme-contrast') ? 'highContrast' : document.documentElement.classList.contains('theme-dark') || document.documentElement.classList.contains('dark') ? 'dark' : 'default') : 'default';
    var html = timelineBuildPortfolioHtml({
      studentName: props.studentName || '',
      title: generatedContent?.title || _timelineReviewLabel(t, 'timeline.default_title', 'Timeline'),
      progressionLabel: timelineProgressionLabel,
      items: timelineItems,
      reasoningText: timelineStudentReasoning,
      audit: timelineReasoningAudit,
      includeOrderedKey: false,
      readingTheme: activeTheme
    });
    var slug = String(generatedContent?.title || 'timeline').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 36) || 'timeline';
    var blob = new Blob([html], {
      type: 'text/html;charset=utf-8'
    });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'timeline-portfolio-' + slug + '.html';
    document.body.appendChild(a);
    try {
      a.click();
    } finally {
      a.remove();
      setTimeout(function () {
        try {
          URL.revokeObjectURL(url);
        } catch (_) {}
      }, 1500);
    }
  };
  var timelineAllRevealed = timelineItems.length > 0 && timelineItems.every(function (_, idx) {
    return revealedSteps.has(idx);
  });
  var hasTimelineImages = timelineItems.some(function (it) {
    return Boolean(it && _safeTimelineImageSrc(it.image));
  });
  var visibleStepSpeech = function (item, idx) {
    var isRevealed = revealedSteps.has(idx);
    if (studyMaskMode === 'labels' && !isRevealed) {
      return String(item && item.event || '').replace(/\s+/g, ' ').trim();
    }
    if (studyMaskMode === 'events' && !isRevealed) {
      return String(item && item.date || '').replace(/\s+/g, ' ').trim();
    }
    return [item && item.date, item && item.event].filter(Boolean).join('. ').replace(/\s+/g, ' ').trim();
  };
  _ensureTimelineViewA11yCss();
  const hasTimelineTranslations = timelineItems.some(item => item && (typeof item.date_en === 'string' && item.date_en.trim() || typeof item.event_en === 'string' && item.event_en.trim())) || Boolean(!Array.isArray(generatedContent?.data) && typeof generatedContent?.data?.progressionLabel_en === 'string' && generatedContent.data.progressionLabel_en.trim());
  const hideTimelineTranslationsForStudents = Boolean(!Array.isArray(generatedContent?.data) && generatedContent?.data?.deliverySettings?.hideTranslations === true);
  const timelineTranslationsLocked = hideTimelineTranslationsForStudents && !isTeacherMode;
  const timelineResourceId = String(generatedContent?.id || '');
  const effectiveHideTimelineTranslations = !isEditingTimeline && (timelineTranslationsLocked || (translationChoice && translationChoice.id === timelineResourceId && translationChoice.setting === hideTimelineTranslationsForStudents ? translationChoice.hidden : hideTimelineTranslationsForStudents));
  const canToggleTimelineTranslations = !isEditingTimeline && !timelineTranslationsLocked && hasTimelineTranslations;
  const timelinePlainText = timelineBuildPlainText(timelineItems, {
    title: generatedContent?.title || '',
    progressionLabel: timelineProgressionLabel
  });
  const handleCopyTimeline = () => {
    if (!timelinePlainText) return;
    const onTimelineCopied = () => {
      if (!timelineMountedRef.current) return;
      setTimelineCopied(true);
      announceTimeline(_timelineReviewLabel(t, 'timeline.copied_sr', 'Timeline copied to clipboard.'));
      if (typeof props.addToast === 'function') {
        try {
          props.addToast(_timelineReviewLabel(t, 'timeline.copied_toast', 'Timeline copied to clipboard.'), 'success');
        } catch (_) {}
      }
      if (timelineCopyTimerRef.current) clearTimeout(timelineCopyTimerRef.current);
      timelineCopyTimerRef.current = setTimeout(() => {
        timelineCopyTimerRef.current = null;
        if (timelineMountedRef.current) setTimelineCopied(false);
      }, 2000);
    };
    const fallbackCopyTimeline = () => {
      let ta = null;
      try {
        if (typeof document !== 'undefined' && document.body) {
          ta = document.createElement('textarea');
          ta.value = timelinePlainText;
          ta.setAttribute('readonly', '');
          ta.setAttribute('aria-hidden', 'true');
          ta.style.cssText = 'position:fixed;left:-9999px;top:-9999px;opacity:0;pointer-events:none';
          document.body.appendChild(ta);
          ta.select();
          if (typeof document.execCommand === 'function' && document.execCommand('copy')) onTimelineCopied();
        }
      } catch (_) {} finally {
        try {
          if (ta && ta.parentNode) ta.parentNode.removeChild(ta);
        } catch (_) {}
      }
    };
    const navCopyTimeline = () => {
      if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        Promise.resolve(navigator.clipboard.writeText(timelinePlainText)).then(onTimelineCopied).catch(fallbackCopyTimeline);
      } else {
        fallbackCopyTimeline();
      }
    };
    if (typeof window !== 'undefined' && typeof window.alloCopyText === 'function') {
      Promise.resolve(window.alloCopyText(timelinePlainText)).then(ok => {
        if (ok) {
          onTimelineCopied();
          return;
        }
        navCopyTimeline();
      }).catch(navCopyTimeline);
    } else {
      navCopyTimeline();
    }
  };
  const handleOpenOfflineSequencePacket = () => {
    if (!Array.isArray(timelineItems) || timelineItems.length < 3) return;
    const clean = s => String(s == null ? '' : s).replace(/[|\r\n]+/g, ' ').replace(/\s+/g, ' ').trim();
    const stepLines = timelineItems.slice(0, 8).map(it => {
      const d = clean(it && it.date);
      const ev = clean(it && it.event);
      return d && ev ? `${d}: ${ev}` : ev || d;
    }).filter(Boolean);
    if (stepLines.length < 3) return;
    const topic = clean(generatedContent?.title || generatedContent?.config?.topic || timelineProgressionLabel || 'Sequence Order').slice(0, 80);
    const base = typeof window !== 'undefined' && /^(?:localhost|127\.0\.0\.1)$/i.test(window.location?.hostname || '') ? './packets-choice.html' : 'https://alloflow-cdn.pages.dev/packets-choice.html';
    const url = base + '#activity=sequence_order&topic=' + encodeURIComponent(topic) + '&steps=' + encodeURIComponent(stepLines.join('\n').slice(0, 2200)) + '&from=alloflow';
    if (typeof window !== 'undefined' && typeof window.open === 'function') window.open(url, '_blank', 'noopener,noreferrer');
  };
  const showTimelineJumpNav = !isEditingTimeline && !isTimelineGame && (isTeacherMode || isIndependentMode) && timelineItems.length >= 3;
  const jumpBehavior = reducedMotion || typeof window !== 'undefined' && window.__alloReduceMotion ? 'auto' : 'smooth';
  const stepName = idx => _timelineReviewLabel(t, 'timeline.default_step_label', 'Step {n}').replace('{n}', String(idx + 1));
  const jumpToTimelineEvent = idx => {
    const target = timelineEditorRef.current?.querySelector('[data-timeline-destination="' + idx + '"]');
    if (!target) return;
    setActiveTimelineJumpIdx(idx);
    target.focus({
      preventScroll: true
    });
    target.scrollIntoView?.({
      behavior: jumpBehavior,
      block: 'start',
      inline: 'nearest'
    });
    // The self-test masks must also apply to navigation and announcements.
    announceTimeline(timelinePositionLabel(idx) + '. ' + visibleStepSpeech(timelineItems[idx], idx).slice(0, 80));
  };
  // Portal keyboard events also bubble to the Timeline view. Keep Alt+arrows
  // local so that editing a field or navigating a different resource is safe.
  const onTimelineNavKeyDown = event => {
    if (!showTimelineJumpNav || event.defaultPrevented || !event.altKey || event.ctrlKey || event.shiftKey || event.metaKey || event.nativeEvent?.isComposing || event.keyCode === 229 || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    if (event.target.closest?.('input,textarea,select,[contenteditable="true"],[role="dialog"],[role="alertdialog"],dialog[open]') || document.querySelector('[aria-modal="true"]:not([hidden]),dialog[open]')) return;
    event.preventDefault();
    let rtl = false;
    try {
      rtl = getComputedStyle(timelineEditorRef.current || document.documentElement).direction === 'rtl';
    } catch (_) {
      rtl = false;
    }
    const forward = rtl ? event.key === 'ArrowLeft' : event.key === 'ArrowRight';
    const delta = forward ? 1 : -1;
    jumpToTimelineEvent(Math.min(timelineItems.length - 1, Math.max(0, activeTimelineJumpIdx + delta)));
  };
  const handleTimelineGroupNavKey = event => {
    if (event.defaultPrevented || event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229 || event.altKey || event.ctrlKey || event.metaKey) return;
    if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(event.key)) return;
    const btns = Array.from(event.currentTarget.querySelectorAll('button:not([disabled])')).filter(b => !b.hidden && b.getAttribute('aria-hidden') !== 'true' && !b.closest('[hidden], [inert]'));
    const cur = btns.indexOf(event.target);
    if (cur < 0 || btns.length < 2) return;
    let rtl = false;
    try {
      rtl = getComputedStyle(event.currentTarget).direction === 'rtl';
    } catch (_) {
      rtl = false;
    }
    let nextIdx = cur;
    if (event.key === 'Home') nextIdx = 0;else if (event.key === 'End') nextIdx = btns.length - 1;else if (event.key === 'ArrowRight' && !rtl || event.key === 'ArrowLeft' && rtl) nextIdx = (cur + 1) % btns.length;else nextIdx = (cur - 1 + btns.length) % btns.length;
    event.preventDefault();
    btns[nextIdx]?.focus();
  };
  const topLabel = _timelineReviewLabel(t, 'common.back_to_top', 'Back to top');
  const jumpLabel = _timelineReviewLabel(t, 'guided.jump_to_step', 'Jump to step');
  const stepNav = showTimelineJumpNav && /*#__PURE__*/React.createElement("nav", {
    "data-timeline-jump": "true",
    "aria-label": jumpLabel,
    "aria-keyshortcuts": "Alt+ArrowLeft Alt+ArrowRight",
    className: "no-print"
  }, /*#__PURE__*/React.createElement("div", {
    className: "border-b border-slate-200 text-sm font-semibold"
  }, timelineItems.length <= 8 && /*#__PURE__*/React.createElement("div", {
    "data-timeline-pills": true,
    onKeyDown: handleTimelineGroupNavKey
  }, /*#__PURE__*/React.createElement("span", {
    className: "me-1"
  }, _timelineReviewLabel(t, 'timeline.steps', 'Steps')), timelineItems.map((item, idx) => /*#__PURE__*/React.createElement("button", {
    key: idx,
    type: "button",
    "data-timeline-jump-pill": idx,
    "aria-current": activeTimelineJumpIdx === idx ? 'step' : undefined,
    "aria-label": stepName(idx),
    title: visibleStepSpeech(item, idx),
    onClick: () => jumpToTimelineEvent(idx),
    className: 'rounded-full border font-bold ' + (activeTimelineJumpIdx === idx ? 'border-indigo-700 bg-indigo-700 text-white' : 'border-indigo-200 bg-white text-indigo-800 hover:bg-indigo-50')
  }, idx + 1))), /*#__PURE__*/React.createElement("select", {
    "data-timeline-jump-picker": true,
    "aria-label": jumpLabel,
    value: "",
    onChange: event => {
      if (event.target.value) jumpToTimelineEvent(Number(event.target.value));
    },
    className: "rounded-xl border border-indigo-300 bg-white text-indigo-900"
  }, /*#__PURE__*/React.createElement("option", {
    value: "",
    disabled: true
  }, activeTimelineJumpIdx < 0 ? jumpLabel : stepName(activeTimelineJumpIdx)), timelineItems.map((item, idx) => /*#__PURE__*/React.createElement("option", {
    key: idx,
    value: idx
  }, stepName(idx)))), /*#__PURE__*/React.createElement("kbd", {
    dir: "ltr",
    "aria-hidden": "true",
    className: "text-xs"
  }, "Alt+← / Alt+→"), /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-resource-scroll-top": "true",
    "aria-label": topLabel,
    title: topLabel,
    className: "inline-flex items-center justify-center gap-1 rounded-full border border-indigo-200 bg-white text-indigo-800 hover:bg-indigo-50",
    onClick: () => {
      const pane = timelineEditorRef.current?.closest('#allo-resource');
      setActiveTimelineJumpIdx(-1);
      (pane || timelineEditorRef.current)?.focus({
        preventScroll: true
      });
      if (pane?.scrollTo && getComputedStyle(pane).overflowY !== 'visible') pane.scrollTo({
        top: 0,
        behavior: jumpBehavior
      });else timelineEditorRef.current?.scrollIntoView?.({
        block: 'start',
        inline: 'nearest'
      });
    }
  }, /*#__PURE__*/React.createElement("svg", {
    "aria-hidden": "true",
    width: "16",
    height: "16",
    viewBox: "0 0 20 20",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "2"
  }, /*#__PURE__*/React.createElement("path", {
    d: "M10 18V3m-7 7 7-7 7 7"
  })), /*#__PURE__*/React.createElement("span", null, topLabel))));
  const stepNavPlacement = stepNav && (props.placeTimelineJump ? props.placeTimelineJump(stepNav) : stepNav);
  return /*#__PURE__*/React.createElement("div", {
    ref: timelineEditorRef,
    onKeyDown: onTimelineNavKeyDown,
    tabIndex: -1,
    "data-timeline-view": "true",
    "data-help-key": "timeline_workspace",
    className: "space-y-6 text-start"
  }, stepNavPlacement, /*#__PURE__*/React.createElement("div", {
    role: "status",
    "aria-live": "polite",
    "aria-atomic": "true",
    className: "sr-only"
  }, isRevisingTimeline ? t('timeline.revising') || 'Revising…' : isAutoFixingTimeline ? t('timeline.validation.fixing') || 'Fixing timeline' : isVerifyingTimeline ? _timelineReviewLabel(t, 'timeline.ai_review.running', 'Running AI review') : Object.values(isGeneratingTimelineImage || {}).some(Boolean) ? t('timeline.visuals.generating') || 'Generating timeline image' : timelineActionNotice), (isTeacherMode || isIndependentMode) && /*#__PURE__*/React.createElement("div", {
    "data-timeline-toolbar": true,
    className: "no-print print:hidden bg-indigo-50 p-4 rounded-lg border border-indigo-100 mb-6 flex justify-between items-center flex-wrap gap-4"
  }, isTeacherMode && /*#__PURE__*/React.createElement("div", {
    className: "text-sm text-indigo-800"
  }, /*#__PURE__*/React.createElement("strong", null, String(t('simplified.udl_goal') || 'UDL Goal').split(':')[0], ":"), " ", t('timeline.udl_goal_desc')), /*#__PURE__*/React.createElement("div", {
    "data-timeline-toolbar-actions": "true",
    onKeyDown: handleTimelineGroupNavKey,
    className: "flex flex-wrap items-center gap-2 min-w-0"
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: handleSetIsTimelineGameToTrue,
    "data-lesson-game": "timeline",
    className: "min-h-11 flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-700 transition-all shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
  }, /*#__PURE__*/React.createElement(Gamepad2, {
    size: 14,
    "aria-hidden": "true"
  }), " ", isTeacherMode ? t('timeline.preview_game') || 'Preview Activity' : t('timeline.launch_sequencer') || 'Launch Sequencer'), !isEditingTimeline && Boolean(timelinePlainText) && /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-timeline-copy": "true",
    onClick: handleCopyTimeline,
    title: _timelineReviewLabel(t, 'timeline.copy_timeline_tip', 'Copy chronological timeline as plain text'),
    className: "no-print min-h-11 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-white text-indigo-800 border border-indigo-300 hover:bg-indigo-50 transition-colors motion-reduce:transition-none shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
  }, timelineCopied ? /*#__PURE__*/React.createElement("span", {
    "aria-hidden": "true"
  }, "✓") : /*#__PURE__*/React.createElement(Copy, {
    size: 14,
    "aria-hidden": "true"
  }), ' ', /*#__PURE__*/React.createElement("span", null, timelineCopied ? _timelineReviewLabel(t, 'common.copied_short', 'Copied') : _timelineReviewLabel(t, 'timeline.copy_timeline', 'Copy timeline'))), isTeacherMode && !isEditingTimeline && timelineItems.length >= 3 && /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-timeline-open-offline": "true",
    onClick: handleOpenOfflineSequencePacket,
    title: _timelineReviewLabel(t, 'timeline.open_offline_sequence_title', 'Open in AlloFlow Packets to build a zero-AI offline student Sequence Order (.html) file'),
    className: "no-print min-h-11 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-white text-emerald-800 border border-emerald-300 hover:bg-emerald-50 transition-colors motion-reduce:transition-none shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
  }, /*#__PURE__*/React.createElement("span", null, "Offline Sequence Packet"), /*#__PURE__*/React.createElement("span", {
    "aria-hidden": "true"
  }, "→")), isTeacherMode && !isEditingTimeline && hideTimelineTranslationsForStudents && /*#__PURE__*/React.createElement("span", {
    "data-timeline-translations-locked": "true",
    className: "inline-flex items-center gap-1 rounded-full border border-violet-300 bg-violet-50 px-2.5 py-1 text-xs font-bold text-violet-900"
  }, _timelineReviewLabel(t, 'quiz.ui.translations_hidden_from_students', 'Translations hidden from students')), canToggleTimelineTranslations && /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-timeline-translation-toggle": effectiveHideTimelineTranslations ? 'hidden' : 'shown',
    onClick: () => setTranslationChoice({
      id: timelineResourceId,
      setting: hideTimelineTranslationsForStudents,
      hidden: !effectiveHideTimelineTranslations
    }),
    className: "no-print min-h-11 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-white text-indigo-800 border border-indigo-300 hover:bg-indigo-50 transition-colors motion-reduce:transition-none shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
  }, /*#__PURE__*/React.createElement(Languages, {
    size: 14,
    "aria-hidden": "true"
  }), effectiveHideTimelineTranslations ? _timelineReviewLabel(t, 'quiz.show_translations', 'Show translations') : _timelineReviewLabel(t, 'quiz.hide_translations', 'Hide translations')), isTeacherMode && /*#__PURE__*/React.createElement("button", {
    type: "button",
    "aria-pressed": !!isEditingTimeline,
    onClick: handleToggleIsEditingTimeline,
    className: `min-h-11 flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold transition-all shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 ${isEditingTimeline ? 'bg-indigo-600 text-white hover:bg-indigo-700' : 'bg-white text-indigo-700 border border-indigo-200 hover:bg-indigo-50'}`
  }, isEditingTimeline ? /*#__PURE__*/React.createElement(CheckCircle2, {
    size: 14,
    "aria-hidden": "true"
  }) : /*#__PURE__*/React.createElement(Pencil, {
    size: 14,
    "aria-hidden": "true"
  }), isEditingTimeline ? t('timeline.done_editing') || 'Done Editing' : t('timeline.edit_sequence') || 'Edit Sequence'), /*#__PURE__*/React.createElement("div", {
    "data-help-key": "timeline_image_size",
    hidden: !hasTimelineImages,
    className: `min-h-11 ${hasTimelineImages ? 'flex' : 'hidden'} items-center gap-2 bg-white px-3 py-1.5 rounded-full border border-indigo-200 shadow-sm`,
    title: t('timeline.image_size_tooltip') || 'Resize sequence images'
  }, /*#__PURE__*/React.createElement(ImageIcon, {
    size: 14,
    className: "text-indigo-600",
    "aria-hidden": "true"
  }), /*#__PURE__*/React.createElement("input", {
    "aria-label": t('common.range_slider') || 'Image size',
    "aria-valuetext": (t('timeline.image_size_pixels', {
      px: timelineImageSize
    }) || '{px} pixels').replace('{px}', String(timelineImageSize)),
    type: "range",
    min: "64",
    max: "300",
    step: "16",
    value: timelineImageSize,
    onChange: e => {
      if (typeof setTimelineImageSize === 'function') setTimelineImageSize(Number(e.target.value));
    },
    className: "w-20 min-h-11 bg-transparent rounded-lg cursor-pointer accent-indigo-600"
  })))), !isEditingTimeline && (isTeacherMode || isIndependentMode) && timelineItems.length >= 2 && /*#__PURE__*/React.createElement("div", {
    "data-timeline-study-bar": true,
    className: "no-print print:hidden flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-300 bg-slate-50 px-3 py-2"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex flex-wrap items-center gap-1.5",
    role: "group",
    "aria-label": _timelineReviewLabel(t, 'timeline.study_mode_group', 'Study self-test mode'),
    onKeyDown: handleTimelineGroupNavKey
  }, /*#__PURE__*/React.createElement("span", {
    className: "text-xs font-bold text-slate-700 me-1"
  }, _timelineReviewLabel(t, 'timeline.study_mode_label', 'Self-test:')), [['none', _timelineReviewLabel(t, 'timeline.study_show_all', 'Show all')], ['labels', _timelineReviewLabel(t, 'timeline.study_hide_labels', 'Hide labels')], ['events', _timelineReviewLabel(t, 'timeline.study_hide_events', 'Hide events')]].map(function (pair) {
    var mKey = pair[0],
      mLabel = pair[1];
    return /*#__PURE__*/React.createElement("button", {
      key: mKey,
      type: "button",
      "data-timeline-mask-mode": mKey,
      "aria-pressed": studyMaskMode === mKey,
      onClick: function () {
        setStudyMaskMode(mKey);
        setRevealedSteps(new Set());
        announceTimeline(mLabel);
      },
      className: `min-h-11 px-3 py-1 rounded-full text-xs font-bold border transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 ${studyMaskMode === mKey ? 'bg-indigo-700 text-white border-indigo-700' : 'bg-white text-slate-700 border-slate-300 hover:bg-indigo-50'}`
    }, mLabel);
  }), studyMaskMode !== 'none' && /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-timeline-reveal-toggle": true,
    onClick: function () {
      if (timelineAllRevealed) {
        setRevealedSteps(new Set());
        announceTimeline(_timelineReviewLabel(t, 'timeline.all_hidden_sr', 'All steps hidden.'));
      } else {
        setRevealedSteps(new Set(timelineItems.map(function (_, i) {
          return i;
        })));
        announceTimeline(_timelineReviewLabel(t, 'timeline.all_revealed_sr', 'All steps revealed.'));
      }
    },
    className: "min-h-11 px-3 py-1 rounded-full text-xs font-semibold text-indigo-800 bg-indigo-50 border border-indigo-200 hover:bg-indigo-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
  }, timelineAllRevealed ? _timelineReviewLabel(t, 'timeline.hide_all_steps', 'Hide all') : _timelineReviewLabel(t, 'timeline.reveal_all_steps', 'Reveal all'), " (", revealedSteps.size, "/", timelineItems.length, ")")), /*#__PURE__*/React.createElement("div", {
    className: "flex flex-wrap items-center gap-2"
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-timeline-listen-all": true,
    "aria-pressed": tlListenAllActive,
    onClick: function () {
      if (useTlKaraoke) {
        tlAudio.togglePlayAll();
        return;
      }
      var allSpoken = timelineItems.map(function (it, i) {
        var part = visibleStepSpeech(it, i);
        return part ? i + 1 + '. ' + part : '';
      }).filter(Boolean).join('. ');
      speakTimelineText(allSpoken, true);
    },
    className: `min-h-11 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 ${tlListenAllActive ? 'bg-rose-100 text-rose-900 border-rose-300 hover:bg-rose-200' : 'bg-white text-indigo-800 border-indigo-200 hover:bg-indigo-50'}`
  }, /*#__PURE__*/React.createElement("span", {
    "aria-hidden": "true"
  }, tlListenAllActive ? '⏹️' : '🔊'), /*#__PURE__*/React.createElement("span", null, tlListenAllActive ? _timelineReviewLabel(t, 'common.stop', 'Stop') : _timelineReviewLabel(t, 'timeline.listen_sequence', 'Listen to sequence'))), KR && tlAudio && /*#__PURE__*/React.createElement(KR.KaraokeAudioControls, {
    audio: tlAudio,
    isTeacherMode: !!isTeacherMode,
    t: t,
    hidePlayButton: true
  }))), isTeacherMode && generatedContent?.data && /*#__PURE__*/React.createElement("div", {
    hidden: !timelineTextAiUsable,
    className: `no-print print:hidden bg-white p-3 rounded-lg border border-slate-400 shadow-sm ${timelineTextAiUsable ? 'flex' : 'hidden'} flex-wrap gap-2 items-center`
  }, /*#__PURE__*/React.createElement(Sparkles, {
    size: 14,
    className: "text-indigo-600",
    "aria-hidden": "true"
  }), /*#__PURE__*/React.createElement("input", {
    "aria-label": t('common.timeline_revise_placeholder') || 'Describe changes to revise the timeline',
    type: "text",
    value: timelineRevisionInput || '',
    disabled: isRevisingTimeline || !timelineTextAiUsable,
    onChange: e => {
      if (typeof setTimelineRevisionInput === 'function') setTimelineRevisionInput(e.target.value);
    },
    onKeyDown: e => {
      if (e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229 || e.nativeEvent?.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'Enter' && timelineRevisionInput?.trim() && !isRevisingTimeline && timelineTextAiUsable) {
        e.preventDefault();
        if (typeof handleTimelineRevision === 'function') handleTimelineRevision();
      } else if (e.key === 'Escape' && timelineRevisionInput) {
        e.preventDefault();
        if (typeof setTimelineRevisionInput === 'function') setTimelineRevisionInput('');
      }
    },
    placeholder: t('timeline.revise_placeholder'),
    className: "flex-grow min-w-[200px] min-h-11 text-sm border border-slate-400 rounded-lg px-3 py-1.5 outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-600 focus:ring-2 focus:ring-indigo-600 disabled:bg-slate-50"
  }), /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: () => {
      if (typeof handleTimelineRevision === 'function') handleTimelineRevision();
    },
    disabled: isRevisingTimeline || !timelineRevisionInput?.trim() || !timelineTextAiUsable,
    title: !timelineTextAiUsable ? _timelineReviewLabel(t, 'sidebar.needs_ai_setup', 'Needs AI setup') : undefined,
    className: "min-h-11 flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-700 transition-all shadow-sm disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
  }, isRevisingTimeline ? /*#__PURE__*/React.createElement(Loader2, {
    size: 14,
    className: reducedMotion ? '' : 'animate-spin motion-reduce:animate-none',
    "aria-hidden": "true"
  }) : /*#__PURE__*/React.createElement(Sparkles, {
    size: 14,
    "aria-hidden": "true"
  }), isRevisingTimeline ? t('timeline.revising') || 'Revising…' : t('timeline.revise_button') || 'Revise')), isTeacherMode && !Array.isArray(generatedContent?.data) && Array.isArray(generatedContent?.data?.validationIssues) && generatedContent.data.validationIssues.length > 0 && /*#__PURE__*/React.createElement("div", {
    className: "no-print print:hidden bg-amber-50 border border-amber-200 rounded-lg shadow-sm p-3"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex flex-wrap items-center gap-2"
  }, /*#__PURE__*/React.createElement("details", {
    "data-timeline-validation-details": "true",
    onKeyDown: e => {
      if (e.key !== 'Escape' || e.defaultPrevented || !e.currentTarget.open || e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229) return;
      e.preventDefault();
      e.stopPropagation();
      e.currentTarget.open = false;
      e.currentTarget.querySelector('summary')?.focus();
    },
    className: "flex-1 min-w-0"
  }, /*#__PURE__*/React.createElement("summary", {
    className: "min-h-11 cursor-pointer flex flex-wrap items-center gap-2 text-xs font-bold text-amber-800"
  }, /*#__PURE__*/React.createElement(AlertTriangle, {
    size: 14,
    className: "text-amber-800",
    "aria-hidden": "true"
  }), t('timeline.validation.issues_header', {
    count: generatedContent.data.validationIssues.length
  }) || `${generatedContent.data.validationIssues.length} structural issue(s) detected`), /*#__PURE__*/React.createElement("ul", {
    className: "mt-2 text-xs text-amber-900 list-disc list-inside space-y-1"
  }, generatedContent.data.validationIssues.filter(iss => iss && typeof iss === 'object').map((iss, i) => /*#__PURE__*/React.createElement("li", {
    key: i
  }, iss.message)))), /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: () => {
      if (typeof handleAutoFixTimeline === 'function') handleAutoFixTimeline();
    },
    disabled: isAutoFixingTimeline || !timelineTextAiUsable,
    title: !timelineTextAiUsable ? _timelineReviewLabel(t, 'sidebar.needs_ai_setup', 'Needs AI setup') : undefined,
    className: "shrink-0 self-start flex items-center gap-1 px-3 py-1.5 min-h-11 rounded-full text-xs font-bold bg-amber-700 text-white hover:bg-amber-800 transition-colors motion-reduce:transition-none disabled:opacity-50",
    "aria-busy": isAutoFixingTimeline
  }, isAutoFixingTimeline ? /*#__PURE__*/React.createElement(Loader2, {
    size: 12,
    className: reducedMotion ? '' : 'animate-spin motion-reduce:animate-none',
    "aria-hidden": "true"
  }) : /*#__PURE__*/React.createElement(Sparkles, {
    size: 12,
    "aria-hidden": "true"
  }), isAutoFixingTimeline ? t('timeline.validation.fixing') || 'Fixing…' : t('timeline.validation.auto_fix') || 'Auto-fix'))), isTeacherMode && generatedContent?.data && /*#__PURE__*/React.createElement("div", {
    "data-timeline-review-bar": "true",
    className: "no-print print:hidden flex flex-wrap justify-between items-center gap-2 rounded-lg border border-slate-200 bg-slate-50/80 px-3 py-2"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex flex-wrap items-center gap-2 min-w-0 flex-1"
  }, (() => {
    const items = (Array.isArray(generatedContent?.data) ? generatedContent.data : generatedContent?.data?.items || []).filter(item => item && typeof item === 'object');
    const unchecked = items.filter(item => !item.verification || typeof item.verification !== 'object').length;
    if (!items.length || !unchecked || isVerifyingTimeline) return null;
    const tl = (key, fallback) => {
      const value = t(key);
      return typeof value === 'string' && value.trim() && value !== key ? value : fallback;
    };
    const label = unchecked === items.length ? tl('timeline.validation.not_checked', 'AI review not yet run') : tl('timeline.validation.some_not_checked', '{count} items not yet checked').split('{count}').join(String(unchecked));
    return /*#__PURE__*/React.createElement("span", {
      "data-timeline-unverified": true,
      className: "inline-flex items-center gap-1 rounded-full border border-amber-400 bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-900",
      title: tl('timeline.validation.not_checked_tip', 'These items have no saved AI review. Use Run AI review; check important claims against reliable sources.')
    }, /*#__PURE__*/React.createElement(AlertTriangle, {
      size: 12,
      className: "text-amber-700",
      "aria-hidden": "true"
    }), label);
  })(), /*#__PURE__*/React.createElement("p", {
    "data-timeline-review-scope": true,
    className: "text-xs text-slate-700"
  }, (() => {
    const items = (Array.isArray(generatedContent?.data) ? generatedContent.data : generatedContent?.data?.items || []).filter(Boolean);
    const checked = items.filter(item => typeof item.verification?.factual === 'boolean' && typeof item.verification?.position === 'boolean').length;
    return _timelineReviewLabel(t, 'timeline.ai_review.coverage', 'AI review saved for {checked} of {total} items. No cited fact check.').replace('{checked}', String(checked)).replace('{total}', String(items.length));
  })())), /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: () => {
      if (typeof handleVerifyTimelineAccuracy === 'function') handleVerifyTimelineAccuracy();
    },
    disabled: isVerifyingTimeline || !timelineTextAiUsable,
    className: "min-h-11 shrink-0 flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 transition-all motion-reduce:transition-none shadow-sm disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600",
    "aria-busy": isVerifyingTimeline,
    title: !timelineTextAiUsable ? _timelineReviewLabel(t, 'sidebar.needs_ai_setup', 'Needs AI setup') : _timelineReviewLabel(t, 'timeline.ai_review.tooltip', 'Ask AI to review these items. No external sources are checked.')
  }, isVerifyingTimeline ? /*#__PURE__*/React.createElement(Loader2, {
    size: 14,
    className: reducedMotion ? '' : 'animate-spin motion-reduce:animate-none',
    "aria-hidden": "true"
  }) : /*#__PURE__*/React.createElement("span", {
    "aria-hidden": "true"
  }, "🔍"), isVerifyingTimeline ? _timelineReviewLabel(t, 'timeline.ai_review.running', 'Running AI review') : _timelineReviewLabel(t, 'timeline.ai_review.action', 'Run AI review'))), /*#__PURE__*/React.createElement("div", {
    className: "my-6"
  }, /*#__PURE__*/React.createElement("div", {
    "data-timeline-axis-header": "true",
    className: "mb-3 flex flex-wrap items-center gap-2"
  }, /*#__PURE__*/React.createElement("span", {
    className: "font-black text-indigo-700 text-xs uppercase tracking-widest"
  }, t('timeline.start_marker')), !Array.isArray(generatedContent?.data) && generatedContent?.data?.progressionLabel && /*#__PURE__*/React.createElement("div", {
    className: "flex flex-wrap items-center gap-2"
  }, /*#__PURE__*/React.createElement("div", {
    className: "bg-indigo-600 text-white px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 shadow-md"
  }, /*#__PURE__*/React.createElement("span", null, t('timeline.order_by')), " ", generatedContent?.data.progressionLabel), timelineModeDef && (!isTeacherMode ? /*#__PURE__*/React.createElement("span", {
    "data-timeline-mode-chip": true,
    className: "bg-slate-100 text-slate-700 border border-slate-400 px-2 py-1 rounded-full text-xs font-bold shadow-sm"
  }, timelineModeDef.label) : /*#__PURE__*/React.createElement("label", {
    className: "inline-flex items-center gap-1.5 bg-white text-slate-700 border border-indigo-200 px-2.5 py-1 rounded-full text-xs font-bold shadow-sm focus-within:ring-2 focus-within:ring-indigo-600"
  }, /*#__PURE__*/React.createElement("span", {
    className: "sr-only"
  }, t('timeline.settings.mode_label') || 'Sequence type'), /*#__PURE__*/React.createElement("span", {
    "aria-hidden": "true"
  }, generatedContent.data.autoDetected ? '✨' : '🧭'), /*#__PURE__*/React.createElement("select", {
    "data-timeline-mode-select": true,
    "aria-label": t('timeline.settings.mode_label') || 'Sequence type',
    value: generatedContent.data.mode || 'chronological',
    onChange: e => {
      if (typeof handleLockTimelineMode === 'function') handleLockTimelineMode(e.target.value);
    },
    className: "bg-transparent text-xs font-bold text-slate-800 rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 cursor-pointer pe-1"
  }, Object.entries(TIMELINE_MODE_DEFINITIONS || {}).map(([modeKey, def]) => /*#__PURE__*/React.createElement("option", {
    key: modeKey,
    value: modeKey
  }, def?.label || modeKey)), /*#__PURE__*/React.createElement("option", {
    value: "auto"
  }, t('timeline.settings.mode_auto') || '✨ Auto-detect')))))), /*#__PURE__*/React.createElement("div", {
    "data-timeline-axis": isEditingTimeline || isTeacherMode || isIndependentMode ? 'true' : undefined,
    className: `relative space-y-8 ${isEditingTimeline || isTeacherMode || isIndependentMode ? 'border-indigo-200' : ''}`
  }, (isEditingTimeline || isTeacherMode || isIndependentMode) && /*#__PURE__*/React.createElement("div", {
    "data-timeline-axis-arrow": "true",
    className: "absolute bottom-[-10px] w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-t-[12px] border-t-indigo-200"
  }), isEditingTimeline ? /*#__PURE__*/React.createElement("div", {
    className: "space-y-4"
  }, isTeacherMode && typeof handleTimelineChange === 'function' && (hasTimelineTranslations || hideTimelineTranslationsForStudents) && /*#__PURE__*/React.createElement("div", {
    "data-timeline-delivery-settings": true,
    className: "bg-violet-50 border border-violet-200 rounded-xl p-3 space-y-1"
  }, /*#__PURE__*/React.createElement("label", {
    className: "inline-flex items-center gap-2 text-xs font-bold text-slate-800 cursor-pointer"
  }, /*#__PURE__*/React.createElement("input", {
    type: "checkbox",
    "data-timeline-hide-translations-toggle": true,
    "aria-describedby": "timeline-hide-translations-help",
    checked: hideTimelineTranslationsForStudents,
    onChange: e => handleTimelineChange(null, 'deliverySettings', {
      hideTranslations: e.target.checked
    })
  }), _timelineReviewLabel(t, 'quiz.ui.hide_translations_from_students', 'Hide translations from students')), /*#__PURE__*/React.createElement("p", {
    id: "timeline-hide-translations-help",
    className: "text-xs text-slate-700"
  }, _timelineReviewLabel(t, 'scaffolds.hide_translations_from_students_help', 'Students cannot turn translations on, including in student copies you print or download. Leave this off if a student relies on translations. If you have already shared this resource, share it again.'))), !Array.isArray(generatedContent?.data) && /*#__PURE__*/React.createElement("label", {
    className: "block text-xs font-bold text-indigo-900 bg-indigo-50/70 border border-indigo-200 rounded-xl p-3"
  }, t('timeline.order_by') || 'Progression / axis label', /*#__PURE__*/React.createElement("input", {
    "data-timeline-progression-input": true,
    type: "text",
    value: generatedContent?.data?.progressionLabel || '',
    onChange: e => {
      if (typeof handleTimelineChange === 'function') handleTimelineChange(null, 'progressionLabel', e.target.value);
    },
    placeholder: t('timeline.progression_placeholder') || 'e.g., Chronological, Steps in Process, Scale',
    className: "mt-1 block w-full min-h-11 rounded-lg border border-indigo-300 bg-white px-3 py-1.5 text-sm font-normal text-slate-800 focus:ring-2 focus:ring-indigo-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-600"
  })), /*#__PURE__*/React.createElement("div", {
    id: "timeline-reorder-instructions",
    className: "text-xs text-slate-600 italic text-center mb-2"
  }, t('timeline.edit_instruction'), /*#__PURE__*/React.createElement("span", {
    className: "block mt-1"
  }, t('timeline.keyboard_reorder_instruction') || 'Use Move up and Move down to reorder without dragging.')), timelineItems.map((item, idx) => {
    const safeImg = _safeTimelineImageSrc(item.image);
    return /*#__PURE__*/React.createElement("div", {
      key: idx,
      "data-timeline-row": true,
      draggable: true,
      "data-keyboard-alternative": "move-buttons",
      role: "group",
      "aria-label": timelinePositionLabel(idx) + (item.event ? ': ' + item.event : ''),
      "aria-describedby": "timeline-reorder-instructions",
      tabIndex: 0,
      "aria-keyshortcuts": "Alt+ArrowUp Alt+ArrowDown",
      onDragStart: e => {
        if (typeof handleTimelineDragStart === 'function') handleTimelineDragStart(e, idx);
      },
      onKeyDown: e => {
        if (e.target !== e.currentTarget || !e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229 || e.nativeEvent?.keyCode === 229) return;
        if (e.key === 'ArrowUp' && idx > 0) {
          e.preventDefault();
          handleTimelineMove(idx, idx - 1);
        } else if (e.key === 'ArrowDown' && idx < timelineItems.length - 1) {
          e.preventDefault();
          handleTimelineMove(idx, idx + 1);
        }
      },
      onDragOver: e => {
        if (typeof handleTimelineDragOver === 'function') handleTimelineDragOver(e, idx);
      },
      onDragEnd: handleTimelineDragEnd,
      className: `relative flex flex-wrap items-start gap-2 p-3 rounded-xl border-2 transition-all motion-reduce:transition-none ${draggedTimelineIndex === idx ? 'opacity-50 border-dashed border-indigo-300 bg-indigo-50' : 'bg-white border-slate-200 shadow-sm'}`
    }, /*#__PURE__*/React.createElement("div", {
      "data-timeline-move-controls": true,
      className: "flex flex-col items-center gap-1 mt-2 text-slate-600 cursor-grab active:cursor-grabbing hover:text-indigo-500"
    }, /*#__PURE__*/React.createElement(GripVertical, {
      size: 16,
      "aria-hidden": "true"
    }), /*#__PURE__*/React.createElement("span", {
      className: "text-xs font-bold bg-slate-100 px-1.5 rounded text-slate-600"
    }, idx + 1), /*#__PURE__*/React.createElement("button", {
      type: "button",
      "data-timeline-move": "up",
      style: {
        minWidth: 44,
        minHeight: 44
      },
      onClick: () => handleTimelineMove(idx, idx - 1),
      disabled: idx === 0,
      "aria-label": _timelineReviewLabel(t, 'timeline.move_up_aria', 'Move timeline item {position} up').replace('{position}', String(idx + 1)) + (item.event ? ': ' + item.event : ''),
      className: "w-11 h-11 inline-flex items-center justify-center rounded bg-white border border-slate-400 text-indigo-700 hover:bg-indigo-50 disabled:opacity-40 disabled:cursor-not-allowed"
    }, /*#__PURE__*/React.createElement("span", {
      "aria-hidden": "true"
    }, "↑")), /*#__PURE__*/React.createElement("button", {
      type: "button",
      "data-timeline-move": "down",
      style: {
        minWidth: 44,
        minHeight: 44
      },
      onClick: () => handleTimelineMove(idx, idx + 1),
      disabled: idx === timelineItems.length - 1,
      "aria-label": _timelineReviewLabel(t, 'timeline.move_down_aria', 'Move timeline item {position} down').replace('{position}', String(idx + 1)) + (item.event ? ': ' + item.event : ''),
      className: "w-11 h-11 inline-flex items-center justify-center rounded bg-white border border-slate-400 text-indigo-700 hover:bg-indigo-50 disabled:opacity-40 disabled:cursor-not-allowed"
    }, /*#__PURE__*/React.createElement("span", {
      "aria-hidden": "true"
    }, "↓"))), /*#__PURE__*/React.createElement("div", {
      "data-timeline-fields": true,
      className: "flex-1 min-w-0 grid grid-cols-1 gap-3"
    }, /*#__PURE__*/React.createElement("div", {
      className: "flex gap-2"
    }, /*#__PURE__*/React.createElement("input", {
      "aria-label": timelineFieldLabel('timeline.label_placeholder', 'Label/Step', idx),
      type: "text",
      style: {
        minHeight: 44
      },
      value: item.date ?? '',
      onChange: e => {
        if (typeof handleTimelineChange === 'function') handleTimelineChange(idx, 'date', e.target.value);
      },
      className: "w-1/3 min-w-0 text-xs font-bold text-indigo-800 bg-indigo-50 border border-indigo-100 rounded px-2 py-1 outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-600 focus:ring-2 focus:ring-indigo-600",
      placeholder: t('timeline.label_placeholder')
    }), /*#__PURE__*/React.createElement("input", {
      "aria-label": timelineFieldLabel('timeline.event_placeholder', 'Event description', idx),
      type: "text",
      style: {
        minHeight: 44
      },
      "data-timeline-event": true,
      value: item.event ?? '',
      onChange: e => {
        if (typeof handleTimelineChange === 'function') handleTimelineChange(idx, 'event', e.target.value);
      },
      className: "w-2/3 min-w-0 text-sm font-medium text-slate-800 bg-slate-50 border border-slate-400 rounded px-2 py-1 outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-600 focus:ring-2 focus:ring-indigo-600",
      placeholder: t('timeline.event_placeholder')
    })), (item.event_en !== undefined || item.date_en !== undefined || Boolean(leveledTextLanguage && leveledTextLanguage !== 'English')) && /*#__PURE__*/React.createElement("div", {
      className: "flex gap-2"
    }, /*#__PURE__*/React.createElement("input", _extends({}, _timelineTranslationAttributes(generatedContent), {
      "aria-label": timelineFieldLabel('timeline.label_placeholder', 'Label/Step', idx, true),
      type: "text",
      style: {
        ...(_timelineTranslationAttributes(generatedContent).style || {}),
        minHeight: 44
      },
      value: item.date_en || '',
      onChange: e => {
        if (typeof handleTimelineChange === 'function') handleTimelineChange(idx, 'date', e.target.value, true);
      },
      className: "w-1/3 min-w-0 text-xs font-bold text-indigo-800 bg-white border border-indigo-100 rounded px-2 py-1 outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-600 focus:ring-2 focus:ring-indigo-600",
      placeholder: _timelineReviewLabel(t, 'translate.companion_label', 'Companion translation')
    })), /*#__PURE__*/React.createElement("input", _extends({}, _timelineTranslationAttributes(generatedContent), {
      "aria-label": timelineFieldLabel('timeline.event_placeholder', 'Event description', idx, true),
      type: "text",
      style: {
        ...(_timelineTranslationAttributes(generatedContent).style || {}),
        minHeight: 44
      },
      value: item.event_en || '',
      onChange: e => {
        if (typeof handleTimelineChange === 'function') handleTimelineChange(idx, 'event', e.target.value, true);
      },
      className: "w-2/3 min-w-0 text-xs text-slate-600 bg-white border border-slate-400 rounded px-2 py-1 outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-600 focus:ring-2 focus:ring-indigo-600",
      placeholder: _timelineReviewLabel(t, 'translate.companion_label', 'Companion translation')
    }))), renderTimelineOrderRule(item, idx)), /*#__PURE__*/React.createElement("div", {
      className: "flex flex-col items-center gap-1 mt-1 shrink-0"
    }, safeImg ? /*#__PURE__*/React.createElement("div", {
      "data-timeline-image-box": true,
      className: "relative group/timgimg w-12 h-12"
    }, /*#__PURE__*/React.createElement("img", {
      loading: "lazy",
      src: safeImg,
      alt: item.decorative ? '' : item.alt || `${item.date || ''}: ${item.event || ''}`,
      className: "w-12 h-12 object-contain rounded border border-slate-400 bg-white"
    }), /*#__PURE__*/React.createElement("button", {
      type: "button",
      onClick: () => {
        if (typeof handleGenerateTimelineItemImage === 'function') handleGenerateTimelineItemImage(idx, item.event, item.date);
      },
      disabled: isGeneratingTimelineImage[idx] || !timelineImageAiUsable,
      "aria-busy": !!isGeneratingTimelineImage[idx],
      "aria-label": t('timeline.visuals.regen_button_aria') || 'Regenerate image for this item',
      className: "absolute inset-0 bg-black/60 rounded flex items-center justify-center opacity-0 group-hover/timgimg:opacity-100 focus:opacity-100 transition-opacity motion-reduce:transition-none text-white disabled:opacity-80",
      title: !timelineImageAiUsable ? _timelineReviewLabel(t, 'sidebar.needs_ai_setup', 'Needs AI setup') : t('common.regenerate') || 'Regenerate'
    }, isGeneratingTimelineImage[idx] ? /*#__PURE__*/React.createElement(RefreshCw, {
      size: 14,
      className: reducedMotion ? '' : 'animate-spin motion-reduce:animate-none',
      "aria-hidden": "true"
    }) : /*#__PURE__*/React.createElement(RefreshCw, {
      size: 14,
      "aria-hidden": "true"
    }))) : /*#__PURE__*/React.createElement("button", {
      type: "button",
      onClick: () => {
        if (typeof handleGenerateTimelineItemImage === 'function') handleGenerateTimelineItemImage(idx, item.event, item.date);
      },
      disabled: isGeneratingTimelineImage[idx] || !item.event || !timelineImageAiUsable,
      "aria-busy": !!isGeneratingTimelineImage[idx],
      "aria-label": t('timeline.visuals.regen_button_aria') || 'Generate image for this item',
      className: "w-12 h-12 rounded border-2 border-dashed border-indigo-200 text-indigo-700 hover:border-indigo-400 hover:bg-indigo-50 transition-colors motion-reduce:transition-none flex items-center justify-center disabled:opacity-50 disabled:cursor-wait",
      title: !timelineImageAiUsable ? _timelineReviewLabel(t, 'sidebar.needs_ai_setup', 'Needs AI setup') : t('timeline.visuals.regen_button_aria') || 'Generate image'
    }, isGeneratingTimelineImage[idx] ? /*#__PURE__*/React.createElement(RefreshCw, {
      size: 14,
      className: reducedMotion ? '' : 'animate-spin motion-reduce:animate-none',
      "aria-hidden": "true"
    }) : /*#__PURE__*/React.createElement(ImageIcon, {
      size: 14,
      "aria-hidden": "true"
    })), /*#__PURE__*/React.createElement("label", {
      "data-timeline-upload-image": idx,
      className: "inline-flex min-h-11 cursor-pointer items-center justify-center rounded border border-slate-300 bg-white px-2.5 py-1 text-xs font-bold text-slate-700 hover:bg-slate-50 focus-within:ring-2 focus-within:ring-indigo-600",
      title: t('timeline.visuals.upload_image_title') || 'Upload image from device'
    }, _timelineReviewLabel(t, 'common.upload', 'Upload'), /*#__PURE__*/React.createElement("input", {
      type: "file",
      accept: "image/png,image/jpeg,image/gif,image/webp,image/avif",
      "aria-label": `${_timelineReviewLabel(t, 'timeline.visuals.upload_image_title', 'Upload image from device')} ${timelinePositionLabel(idx)}`,
      className: "sr-only",
      onChange: e => readTimelineImage(e, item, idx)
    })), safeImg && /*#__PURE__*/React.createElement("button", {
      type: "button",
      "data-timeline-remove-image": idx,
      onClick: () => {
        if (typeof handleTimelineChange === 'function') handleTimelineChange(idx, {
          image: '',
          alt: ''
        });
      },
      "aria-label": `${t('timeline.visuals.remove_image_aria') || 'Remove image for'} ${timelinePositionLabel(idx)}`,
      className: "inline-flex min-h-11 items-center justify-center rounded border border-rose-200 bg-white px-2.5 py-1 text-xs font-bold text-rose-700 hover:bg-rose-50"
    }, _timelineReviewLabel(t, 'common.clear', 'Clear'))), /*#__PURE__*/React.createElement("button", {
      type: "button",
      "aria-label": `${t('common.delete') || 'Delete'} ${timelinePositionLabel(idx)}${item.event ? ': ' + item.event : ''}`,
      onClick: () => {
        if (typeof handleDeleteTimelineStep === 'function') handleDeleteTimelineStep(idx);
      },
      className: "min-w-11 min-h-11 inline-flex items-center justify-center p-1.5 text-slate-600 hover:text-red-700 hover:bg-red-50 rounded transition-colors motion-reduce:transition-none mt-1",
      title: t('timeline.remove_step_title')
    }, /*#__PURE__*/React.createElement(Trash2, {
      size: 16,
      "aria-hidden": "true"
    })), safeImg && isEditingTimeline && /*#__PURE__*/React.createElement("div", {
      "data-timeline-image-tools": true,
      className: "basis-full min-w-0 flex flex-col gap-2 border-t border-slate-200 pt-2 motion-safe:animate-in motion-safe:slide-in-from-top-2 motion-reduce:animate-none"
    }, /*#__PURE__*/React.createElement("div", {
      hidden: !timelineImageAiUsable,
      className: `${timelineImageAiUsable ? 'flex' : 'hidden'} flex-wrap items-center gap-2`
    }, /*#__PURE__*/React.createElement("button", {
      type: "button",
      "aria-label": t('timeline.visuals.remove_text_btn') || 'Remove text from image',
      onClick: () => {
        if (typeof handleGenerateTimelineItemImage === 'function') handleGenerateTimelineItemImage(idx, item.event, item.date, "Remove all text, labels, letters, and words from the image. Keep the illustration clean.");
      },
      disabled: isGeneratingTimelineImage[idx] || !timelineImageAiUsable,
      className: "min-h-11 text-xs bg-red-50 text-red-700 hover:bg-red-100 border border-red-100 px-3 py-1 rounded flex items-center justify-center gap-1 font-bold disabled:opacity-50",
      title: !timelineImageAiUsable ? _timelineReviewLabel(t, 'sidebar.needs_ai_setup', 'Needs AI setup') : t('timeline.visuals.remove_text_tooltip') || 'Remove text/labels from this image'
    }, isGeneratingTimelineImage[idx] ? /*#__PURE__*/React.createElement(RefreshCw, {
      size: 10,
      className: reducedMotion ? '' : 'animate-spin motion-reduce:animate-none',
      "aria-hidden": "true"
    }) : /*#__PURE__*/React.createElement(Ban, {
      size: 10,
      "aria-hidden": "true"
    }), " ", t('timeline.visuals.remove_text_btn') || 'Remove Text'), /*#__PURE__*/React.createElement("div", {
      className: "flex flex-1 min-w-[10rem] gap-1"
    }, /*#__PURE__*/React.createElement("input", {
      "aria-label": t('timeline.visuals.refine_placeholder') || 'Describe image changes',
      type: "text",
      disabled: isGeneratingTimelineImage[idx] || !timelineImageAiUsable,
      value: timelineRefinementInputs[idx] || '',
      onChange: e => {
        if (typeof setTimelineRefinementInputs === 'function') setTimelineRefinementInputs(prev => ({
          ...prev,
          [idx]: e.target.value
        }));
      },
      placeholder: t('timeline.visuals.refine_placeholder') || 'e.g., make it cuter',
      className: "min-h-11 text-xs border border-yellow-600 rounded px-2 py-1 flex-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-700 min-w-0",
      onKeyDown: e => {
        if (e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229 || e.nativeEvent?.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey) return;
        if (e.key === 'Enter' && String(timelineRefinementInputs[idx] || '').trim() && !isGeneratingTimelineImage[idx] && timelineImageAiUsable) {
          e.preventDefault();
          if (typeof handleGenerateTimelineItemImage === 'function') handleGenerateTimelineItemImage(idx, item.event, item.date, timelineRefinementInputs[idx]);
        } else if (e.key === 'Escape' && String(timelineRefinementInputs[idx] || '')) {
          e.preventDefault();
          if (typeof setTimelineRefinementInputs === 'function') setTimelineRefinementInputs(prev => ({
            ...prev,
            [idx]: ''
          }));
        }
      }
    }), /*#__PURE__*/React.createElement("button", {
      type: "button",
      onClick: () => {
        if (typeof handleGenerateTimelineItemImage === 'function') handleGenerateTimelineItemImage(idx, item.event, item.date, timelineRefinementInputs[idx]);
      },
      disabled: !String(timelineRefinementInputs[idx] || '').trim() || isGeneratingTimelineImage[idx] || !timelineImageAiUsable,
      className: "min-h-11 min-w-11 inline-flex items-center justify-center bg-yellow-400 text-yellow-900 px-2 rounded hover:bg-yellow-500 disabled:opacity-50 shrink-0",
      "aria-label": t('common.apply_edit') || 'Apply edit'
    }, isGeneratingTimelineImage[idx] ? /*#__PURE__*/React.createElement(RefreshCw, {
      size: 10,
      className: reducedMotion ? '' : 'animate-spin motion-reduce:animate-none',
      "aria-hidden": "true"
    }) : /*#__PURE__*/React.createElement(Send, {
      size: 10,
      "aria-hidden": "true"
    })))), renderTimelineAltField(item, idx)));
  }), /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: handleAddTimelineStep,
    className: "w-full min-h-11 py-3 border-2 border-dashed border-indigo-200 rounded-xl text-indigo-600 font-bold text-xs hover:bg-indigo-50 hover:text-indigo-800 hover:border-indigo-600 transition-all motion-reduce:transition-none flex items-center justify-center gap-2"
  }, /*#__PURE__*/React.createElement(Plus, {
    size: 16,
    "aria-hidden": "true"
  }), " ", t('timeline.add_step') || 'Add Step')) : isTeacherMode || isIndependentMode ? timelineItems.map((item, idx) => {
    const safeImg = _safeTimelineImageSrc(item.image);
    return /*#__PURE__*/React.createElement("div", {
      key: idx,
      id: `timeline-event-${idx}`,
      "data-timeline-destination": idx,
      tabIndex: -1,
      role: "group",
      "aria-label": timelinePositionLabel(idx),
      className: "relative scroll-mt-20 motion-safe:animate-in motion-safe:slide-in-from-bottom-2 motion-reduce:animate-none duration-300",
      style: {
        animationDelay: `${idx * 100}ms`
      }
    }, /*#__PURE__*/React.createElement("div", {
      "data-timeline-axis-dot": "true",
      className: "absolute top-1 w-3 h-3 sm:w-4 sm:h-4 rounded-full bg-indigo-600 border-4 border-indigo-100 box-content"
    }), /*#__PURE__*/React.createElement("div", {
      "data-karaoke-step": idx,
      "data-karaoke-active": tlAudio && tlAudio.isPlaying && tlAudio.activeGroupKey === 'step:' + idx ? 'true' : undefined,
      className: `bg-white p-4 rounded-xl border shadow-sm hover:shadow-md transition-shadow motion-reduce:transition-none flex flex-col sm:flex-row gap-3 items-start ${tlAudio && tlAudio.isPlaying && tlAudio.activeGroupKey === 'step:' + idx ? 'border-amber-400 ring-2 ring-amber-400 bg-amber-50/40' : activeTimelineJumpIdx === idx ? 'border-indigo-500 ring-2 ring-indigo-300' : 'border-slate-400'}`
    }, safeImg && /*#__PURE__*/React.createElement("img", {
      loading: "lazy",
      src: safeImg,
      alt: item.decorative ? '' : item.alt || `${item.date || ''}: ${item.event || ''}`,
      className: "object-contain rounded-lg bg-white border border-slate-100 shrink-0",
      style: {
        width: `${timelineImageSize}px`,
        height: `${timelineImageSize}px`
      }
    }), /*#__PURE__*/React.createElement("div", {
      className: "w-full sm:flex-1 min-w-0"
    }, /*#__PURE__*/React.createElement("div", {
      className: "flex flex-wrap items-start justify-between gap-2 mb-1"
    }, studyMaskMode === 'labels' && !revealedSteps.has(idx) ? /*#__PURE__*/React.createElement("button", {
      type: "button",
      "data-timeline-reveal-label": idx,
      onClick: () => toggleRevealStep(idx),
      className: "min-h-11 inline-flex items-center gap-1 rounded border border-dashed border-indigo-400 bg-indigo-50/70 px-3 py-1 text-xs font-bold text-indigo-800 hover:bg-indigo-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
    }, /*#__PURE__*/React.createElement("span", {
      "aria-hidden": "true"
    }, "👁"), " ", _timelineReviewLabel(t, 'timeline.reveal_label', 'Reveal label')) : /*#__PURE__*/React.createElement("span", {
      className: "inline-block max-w-full break-words bg-indigo-100 text-indigo-800 text-xs font-bold px-2 py-0.5 rounded border border-indigo-200"
    }, bt(item.date), !effectiveHideTimelineTranslations && item.date_en && /*#__PURE__*/React.createElement("span", _extends({}, _timelineTranslationAttributes(generatedContent), {
      className: "font-normal ms-1"
    }), "(", bt(item.date_en), ")")), /*#__PURE__*/React.createElement("button", {
      type: "button",
      "data-timeline-listen": idx,
      onClick: () => {
        var stepStart = tlAudioData.firstIndexByGroup['step:' + idx];
        if (useTlKaraoke && stepStart !== undefined) {
          tlAudio.playFrom(stepStart);
          return;
        }
        speakTimelineText(visibleStepSpeech(item, idx), false);
      },
      "aria-label": (t('common.listen') || 'Listen') + (studyMaskMode === 'labels' && !revealedSteps.has(idx) ? ': ' + timelinePositionLabel(idx) : item.date ? ': ' + item.date : ''),
      title: t('a11y.read_aloud') || 'Listen',
      className: "shrink-0 min-h-11 inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-indigo-700 hover:bg-indigo-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
    }, /*#__PURE__*/React.createElement("span", {
      "aria-hidden": "true"
    }, "🔊"), /*#__PURE__*/React.createElement("span", null, t('common.listen') || 'Listen'))), studyMaskMode === 'events' && !revealedSteps.has(idx) ? /*#__PURE__*/React.createElement("button", {
      type: "button",
      "data-timeline-reveal-event": idx,
      onClick: () => toggleRevealStep(idx),
      className: "mt-1 min-h-11 w-full text-start rounded-lg border border-dashed border-indigo-300 bg-indigo-50/50 px-3 py-2 text-xs font-bold text-indigo-800 hover:bg-indigo-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
    }, /*#__PURE__*/React.createElement("span", {
      "aria-hidden": "true"
    }, "👁"), " ", _timelineReviewLabel(t, 'timeline.reveal_event', 'Click to reveal what happened at this step')) : /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("p", {
      onClick: () => {
        var stepStart = tlAudioData.firstIndexByGroup['step:' + idx];
        if (useTlKaraoke && stepStart !== undefined && !(typeof window !== 'undefined' && window.getSelection && String(window.getSelection()).trim())) tlAudio.playFrom(stepStart);
      },
      className: `text-sm font-medium text-slate-800 leading-relaxed${useTlKaraoke && tlAudioData.firstIndexByGroup['step:' + idx] !== undefined ? ' cursor-pointer hover:text-indigo-900' : ''}`
    }, bt(item.event)), !effectiveHideTimelineTranslations && item.event_en && /*#__PURE__*/React.createElement("p", _extends({}, _timelineTranslationAttributes(generatedContent), {
      className: "text-xs text-slate-600 italic mt-1"
    }), bt(item.event_en))), renderTimelineOrderBadges(idx), renderTimelineSwapSuggestion(item, idx), (() => {
      const _vKey = idx + ':' + (item.event || '');
      const _flagged = item.verification && (item.verification.factual === false || item.verification.position === false);
      if (!_flagged || dismissedVerifications.has(_vKey)) return null;
      return /*#__PURE__*/React.createElement("div", {
        className: "mt-2 border border-red-200 rounded-lg bg-red-50 p-2 text-xs text-red-800"
      }, /*#__PURE__*/React.createElement("div", {
        className: "flex items-center gap-1.5 mb-1"
      }, /*#__PURE__*/React.createElement(AlertCircle, {
        size: 12,
        className: "shrink-0 text-red-800",
        "aria-hidden": "true"
      }), /*#__PURE__*/React.createElement("strong", null, t('timeline.validation.flagged') || 'Flagged'), /*#__PURE__*/React.createElement("span", {
        className: "text-red-800"
      }, item.verification.factual === false ? `• ${_timelineReviewLabel(t, 'timeline.validation.factual_tag', 'factual')}` : '', item.verification.position === false ? ` • ${_timelineReviewLabel(t, 'timeline.validation.position_tag', 'position')}` : ''), /*#__PURE__*/React.createElement("button", {
        type: "button",
        onClick: () => {
          if (typeof setDismissedVerifications === 'function') setDismissedVerifications(prev => {
            const next = new Set(prev);
            next.add(_vKey);
            return next;
          });
        },
        style: {
          marginInlineStart: 'auto'
        },
        className: "min-w-11 min-h-11 inline-flex items-center justify-center text-red-700 hover:text-red-900 p-1 rounded",
        "aria-label": t('timeline.validation.dismiss') || 'Dismiss verification concern',
        title: t('timeline.validation.dismiss') || 'Dismiss'
      }, /*#__PURE__*/React.createElement(X, {
        size: 12,
        "aria-hidden": "true"
      }))), /*#__PURE__*/React.createElement("div", {
        style: {
          paddingInlineStart: '1rem'
        },
        className: "text-red-800 leading-relaxed"
      }, bt(item.verification.concern || (item.verification.factual === false ? t('timeline.validation.factual_concern') || 'Factual concern — review this item.' : t('timeline.validation.position_concern') || 'Position may be wrong — check placement on the axis.'))));
    })(), item.verification && item.verification.factual === true && item.verification.position === true && (item.verification.rationale ? /*#__PURE__*/React.createElement("details", {
      "data-timeline-rationale-details": "true",
      onKeyDown: e => {
        if (e.key !== 'Escape' || e.defaultPrevented || !e.currentTarget.open || e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229) return;
        e.preventDefault();
        e.stopPropagation();
        e.currentTarget.open = false;
        e.currentTarget.querySelector('summary')?.focus();
      },
      className: "mt-2 group"
    }, /*#__PURE__*/React.createElement("summary", {
      className: "min-h-11 inline-flex items-center gap-1 text-xs bg-emerald-50 border border-emerald-200 rounded px-2.5 py-1 text-emerald-800 cursor-pointer hover:bg-emerald-100 list-none transition-colors motion-reduce:transition-none"
    }, /*#__PURE__*/React.createElement(CheckCircle2, {
      size: 11,
      className: "text-emerald-700",
      "aria-hidden": "true"
    }), _timelineReviewLabel(t, 'timeline.ai_review.no_issue', 'AI review: no issue flagged'), /*#__PURE__*/React.createElement("span", {
      "aria-hidden": "true",
      className: "text-emerald-800 ms-1 group-open:rotate-180 transition-transform motion-reduce:transition-none"
    }, "▾")), /*#__PURE__*/React.createElement("div", {
      className: "mt-1.5 text-xs bg-emerald-50/50 border-s-2 border-emerald-300 px-2 py-1.5 text-emerald-900 leading-relaxed rounded-e"
    }, bt(item.verification.rationale))) : /*#__PURE__*/React.createElement("div", {
      className: "mt-2 inline-flex items-center gap-1 text-xs bg-emerald-50 border border-emerald-200 rounded px-2 py-0.5 text-emerald-800"
    }, /*#__PURE__*/React.createElement(CheckCircle2, {
      size: 11,
      className: "text-emerald-700",
      "aria-hidden": "true"
    }), " ", _timelineReviewLabel(t, 'timeline.ai_review.no_issue', 'AI review: no issue flagged'))))));
  }) : /*#__PURE__*/React.createElement("div", {
    className: "relative"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex flex-col items-center justify-center p-6 sm:p-12 bg-slate-50 rounded-xl border-2 border-dashed border-slate-200 text-center motion-safe:animate-in motion-safe:fade-in motion-safe:zoom-in motion-reduce:animate-none duration-300"
  }, /*#__PURE__*/React.createElement("div", {
    className: "bg-indigo-100 p-4 rounded-full mb-4"
  }, /*#__PURE__*/React.createElement(ListOrdered, {
    size: 48,
    className: "text-indigo-600",
    "aria-hidden": "true"
  })), /*#__PURE__*/React.createElement("h3", {
    className: "text-xl font-black text-slate-700 mb-2"
  }, t('timeline.ready_title') || 'Ready to Order the Timeline?'), /*#__PURE__*/React.createElement("p", {
    className: "text-slate-600 mb-4 max-w-md"
  }, bt(t('timeline.ready_desc') || '')), timelineItems.length > 0 && /*#__PURE__*/React.createElement("div", {
    "data-timeline-preview-pills": true,
    className: "flex flex-wrap items-center justify-center gap-2 mb-6"
  }, /*#__PURE__*/React.createElement("span", {
    className: "rounded-full bg-white border border-indigo-200 px-3 py-1 text-xs font-bold text-indigo-800"
  }, timelineItems.length, " ", _timelineReviewLabel(t, 'timeline.steps_count_label', timelineItems.length === 1 ? 'step' : 'steps')), timelineProgressionLabel && /*#__PURE__*/React.createElement("span", {
    className: "rounded-full bg-indigo-50 border border-indigo-200 px-3 py-1 text-xs font-bold text-indigo-800"
  }, _timelineReviewLabel(t, 'timeline.order_by', 'Order by:'), " ", timelineProgressionLabel)), /*#__PURE__*/React.createElement("div", {
    "data-timeline-launch-actions": "true",
    onKeyDown: handleTimelineGroupNavKey,
    className: "flex flex-wrap items-center justify-center gap-3"
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: handleSetIsTimelineGameToTrue,
    "data-lesson-game": "timeline",
    className: "min-h-11 px-8 py-4 bg-indigo-600 text-white font-bold text-lg rounded-xl shadow-lg hover:bg-indigo-700 hover:scale-105 motion-reduce:hover:scale-100 transition-all motion-reduce:transition-none flex items-center gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
  }, /*#__PURE__*/React.createElement(Gamepad2, {
    size: 24,
    className: "fill-current text-yellow-300",
    "aria-hidden": "true"
  }), " ", t('timeline.start_activity') || 'Start Timeline Activity'), /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-timeline-listen-intro": true,
    onClick: () => speakTimelineText([t('timeline.ready_title'), t('timeline.ready_desc'), timelineItems.length ? `${timelineItems.length} steps` : '', timelineProgressionLabel ? `Order by ${timelineProgressionLabel}` : ''].filter(Boolean).join('. '), false),
    className: "min-h-11 px-4 py-2 rounded-xl border border-indigo-300 bg-white text-indigo-800 text-sm font-bold hover:bg-indigo-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
  }, /*#__PURE__*/React.createElement("span", {
    "aria-hidden": "true"
  }, "🔊 "), _timelineReviewLabel(t, 'timeline.listen_instructions', 'Listen to instructions')), /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-timeline-reasoning-toggle": true,
    "aria-expanded": timelineReasoningOpen,
    "aria-controls": "timeline-reasoning-panel",
    onClick: () => setTimelineReasoningOpen(v => !v),
    className: `min-h-11 px-4 py-2 rounded-xl border text-sm font-bold transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 ${timelineReasoningOpen ? 'border-indigo-400 bg-indigo-100 text-indigo-950 hover:bg-indigo-200/80' : 'border-indigo-300 bg-white text-indigo-800 hover:bg-indigo-50'}`
  }, timelineReasoningOpen ? _timelineReviewLabel(t, 'timeline.hide_reasoning', 'Hide sequence notes') : _timelineReviewLabel(t, 'timeline.explain_reasoning', 'Explain the sequence'))), timelineReasoningOpen && /*#__PURE__*/React.createElement("div", {
    id: "timeline-reasoning-panel",
    "data-timeline-reasoning": true,
    onKeyDown: e => {
      if (e.key !== 'Escape' || e.defaultPrevented || e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229 || e.altKey || e.ctrlKey || e.metaKey) return;
      e.preventDefault();
      e.stopPropagation();
      setTimelineReasoningOpen(false);
      timelineEditorRef.current?.querySelector('[data-timeline-reasoning-toggle]')?.focus();
    },
    style: {
      textAlign: 'start'
    },
    className: "w-full max-w-xl mt-5 bg-white rounded-xl border border-indigo-200 p-4 shadow-sm space-y-2"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex flex-wrap items-center justify-between gap-2"
  }, /*#__PURE__*/React.createElement("label", {
    htmlFor: "timeline-reasoning-input",
    className: "block text-xs font-bold text-indigo-900 uppercase tracking-wider"
  }, _timelineReviewLabel(t, 'timeline.reasoning_label', 'Why do these steps happen in this order?')), timelineStudentReasoning.trim().length > 0 && props.studentWorkStatus === 'saved' && typeof props.handleStudentInput === 'function' && /*#__PURE__*/React.createElement("span", {
    role: "status",
    "data-timeline-reasoning-saved": "true",
    className: "text-xs font-semibold text-emerald-700"
  }, "✓ ", _timelineReviewLabel(t, 'common.saved_on_device', 'Saved on this device'))), /*#__PURE__*/React.createElement("textarea", {
    id: "timeline-reasoning-input",
    rows: 3,
    maxLength: 2000,
    value: timelineStudentReasoning,
    onChange: e => updateTimelineReasoning(e.target.value),
    placeholder: _timelineReviewLabel(t, 'timeline.reasoning_placeholder', 'Explain how earlier events or steps cause or lead into later ones...'),
    className: "w-full text-sm border border-slate-300 rounded-lg p-2.5 text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
  }), tlCrisisMsg && /*#__PURE__*/React.createElement("div", {
    role: "alert",
    "data-tl-crisis-banner": "true",
    className: "rounded-lg border-2 border-rose-300 bg-rose-50 p-2.5 text-xs font-semibold leading-relaxed text-rose-950"
  }, tlCrisisMsg), timelineStudentReasoning.trim().length > 0 && /*#__PURE__*/React.createElement("div", {
    "data-timeline-reasoning-audit": true,
    className: "flex flex-wrap items-center gap-1.5 text-xs"
  }, timelineReasoningAudit.verbatimCopyWarning ? /*#__PURE__*/React.createElement("span", {
    "data-timeline-verbatim-warning": true,
    className: "rounded-full bg-amber-100 border border-amber-300 px-2.5 py-0.5 font-bold text-amber-900"
  }, "⚠️ ", _timelineReviewLabel(t, 'timeline.verbatim_warning', 'Explain how the steps connect in your own words instead of copying event descriptions.')) : timelineReasoningAudit.isNonEffort ? /*#__PURE__*/React.createElement("span", {
    "data-timeline-noneffort-warning": true,
    className: "rounded-full bg-rose-100 border border-rose-300 px-2.5 py-0.5 font-bold text-rose-900"
  }, "Tip: ", _timelineReviewLabel(t, 'timeline.noneffort_tip', 'Write a real explanation of why earlier steps lead into later ones.')) : /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("span", {
    className: "rounded-full bg-indigo-50 border border-indigo-200 px-2.5 py-0.5 font-bold text-indigo-900"
  }, timelineReasoningAudit.matchedSteps.length, "/", timelineReasoningAudit.totalSteps, " ", _timelineReviewLabel(t, 'timeline.steps_referenced', 'steps referenced')), timelineReasoningAudit.hasCausalOrOrderReasoning && /*#__PURE__*/React.createElement("span", {
    className: "rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 font-bold text-emerald-900"
  }, "✓ ", _timelineReviewLabel(t, 'timeline.causal_detected', 'Cause/order link included'))), /*#__PURE__*/React.createElement("span", {
    className: "text-slate-600"
  }, _timelineReviewLabel(t, 'timeline.udl_note', 'UDL: ideas only (0% spelling penalty)'))), /*#__PURE__*/React.createElement("div", {
    className: "flex flex-wrap items-center justify-between gap-2"
  }, typeof window !== 'undefined' && typeof window.AlloDictationButton === 'function' && React.createElement(window.AlloDictationButton, {
    t,
    language: leveledTextLanguage,
    label: _timelineReviewLabel(t, 'timeline.reasoning_label', 'Why do these steps happen in this order?'),
    onTranscript: spoken => {
      var clean = String(spoken || '').trim();
      if (!clean) return;
      var prev = String(timelineStudentReasoning || '');
      var el = typeof document !== 'undefined' ? document.getElementById('timeline-reasoning-input') : null;
      var useCaret = Boolean(el && (document.activeElement === el || el.selectionStart > 0 || el.selectionEnd > 0));
      var start = useCaret && Number.isInteger(el.selectionStart) ? Math.max(0, Math.min(prev.length, el.selectionStart)) : prev.length;
      var end = useCaret && Number.isInteger(el.selectionEnd) ? Math.max(start, Math.min(prev.length, el.selectionEnd)) : start;
      var before = prev.slice(0, start);
      var after = prev.slice(end);
      var lead = before && !/[\s(\[“‘]$/.test(before) ? ' ' : '';
      var trail = after && !/^[\s.,?!:)\]”’،؛؟]/.test(after) ? ' ' : '';
      var nextVal = before + lead + clean + trail + after;
      if (nextVal.length > 2000) return 'character-limit';
      updateTimelineReasoning(nextVal);
      if (el && el.isConnected && typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
        var caretPos = Math.min(nextVal.length, before.length + lead.length + clean.length);
        window.requestAnimationFrame(() => {
          if (!el.isConnected) return;
          try {
            el.focus();
            if (typeof el.setSelectionRange === 'function') el.setSelectionRange(caretPos, caretPos);
          } catch (_) {}
        });
      }
    }
  }), /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-timeline-download-portfolio": true,
    disabled: !timelineStudentReasoning.trim(),
    onClick: downloadTimelinePortfolio,
    className: "min-h-11 rounded-lg border border-indigo-300 bg-indigo-50 hover:bg-indigo-100 disabled:opacity-50 disabled:cursor-not-allowed px-3 py-1.5 text-xs font-bold text-indigo-900 transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
  }, "📄 ", _timelineReviewLabel(t, 'timeline.download_portfolio', 'Download Timeline Portfolio (HTML)')))))))), isTimelineGame && (typeof TimelineGame === 'function' || !!TimelineGame && typeof TimelineGame === 'object') && (typeof ErrorBoundary === 'function' ? /*#__PURE__*/React.createElement(ErrorBoundary, {
    fallbackMessage: _timelineReviewLabel(t, 'timeline.game_error', 'Sequence Game encountered an error.')
  }, /*#__PURE__*/React.createElement(TimelineGame, {
    data: generatedContent?.data,
    key: generatedContent?._artifactInstanceId || generatedContent?.id,
    resourceInstanceId: generatedContent?._artifactInstanceId,
    onClose: closeTimeline,
    playSound: playSound,
    onScoreUpdate: handleGameScoreUpdate,
    onGameComplete: handleGameCompletion,
    onExplainIncorrect: handleExplainTimelineItem,
    initialImageSize: timelineImageSize,
    hideTranslations: effectiveHideTimelineTranslations
  })) : /*#__PURE__*/React.createElement(TimelineGame, {
    data: generatedContent?.data,
    key: generatedContent?._artifactInstanceId || generatedContent?.id,
    resourceInstanceId: generatedContent?._artifactInstanceId,
    onClose: closeTimeline,
    playSound: playSound,
    onScoreUpdate: handleGameScoreUpdate,
    onGameComplete: handleGameCompletion,
    onExplainIncorrect: handleExplainTimelineItem,
    initialImageSize: timelineImageSize,
    hideTranslations: effectiveHideTimelineTranslations
  })));
}
TimelineView.helpers = {
  timelineAuditReasoning: timelineAuditReasoning,
  timelineBuildPortfolioHtml: timelineBuildPortfolioHtml,
  timelineBuildPlainText: timelineBuildPlainText
};

  window.AlloModules = window.AlloModules || {};
  window.AlloModules.TimelineView = TimelineView;
  window.AlloModules.ViewTimelineModule = true;
})();
