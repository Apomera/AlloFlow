/**
 * AlloFlow View - FAQ Renderer
 *
 * Extracted from AlloFlowANTI.txt activeView==='faq' block.
 * Source range (post-OutlineView): lines 31815-31963 (149 lines).
 * Renders the FAQ view: question/answer cards with edit mode,
 * sentence-level TTS playback highlighting, translation lines.
 */
(function() {
  'use strict';
  if (window.AlloModules && window.AlloModules.FaqView) {
    console.log('[CDN] ViewFaqModule already loaded, skipping');
    return;
  }
  var React = window.React;
  if (!React) { console.error('[ViewFaqModule] React not found on window'); return; }
  var Fragment = React.Fragment;

  function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
// Companion language belongs to the saved artifact, independent of current app settings.
function _faqTranslationAttributes(artifact) {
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
function _faqEscapeHtml(value) {
  return String(value == null ? '' : value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
function faqAuditStudy(items, studyMarks, tryDrafts) {
  var list = Array.isArray(items) ? items.filter(Boolean) : [];
  var marks = studyMarks && typeof studyMarks === 'object' ? studyMarks : {};
  var drafts = tryDrafts && typeof tryDrafts === 'object' ? tryDrafts : {};
  var gotItCount = 0;
  var reviewCount = 0;
  var recallCount = 0;
  var rows = list.map(function (faq, idx) {
    var status = marks[idx] === 'got-it' ? 'got-it' : marks[idx] === 'review' ? 'review' : '';
    if (status === 'got-it') gotItCount += 1;else if (status === 'review') reviewCount += 1;
    var recall = String(drafts[idx] || '').trim();
    if (recall) recallCount += 1;
    return {
      index: idx,
      question: String(faq.question || '').trim(),
      answer: String(faq.answer || '').trim(),
      evidence: String(faq.evidence || faq.quote || faq.sourceRef || '').trim(),
      status: status,
      recall: recall
    };
  });
  return {
    totalCount: rows.length,
    gotItCount: gotItCount,
    reviewCount: reviewCount,
    reviewedCount: gotItCount + reviewCount,
    recallCount: recallCount,
    rows: rows
  };
}
var _FAQ_SUPPORT_STOPWORDS = new Set(['the', 'and', 'for', 'that', 'this', 'with', 'from', 'what', 'when', 'where', 'which', 'why', 'how', 'are', 'was', 'were', 'have', 'has', 'had', 'can', 'could', 'would', 'should', 'does', 'did', 'into', 'onto', 'about', 'because', 'there', 'their', 'they', 'them', 'then', 'than', 'your', 'our', 'its', 'not', 'but', 'who', 'whom', 'been', 'being', 'will', 'more', 'most', 'some', 'such', 'only', 'also', 'very', 'each', 'other', 'many', 'much', 'these', 'those']);
function _faqNormalizeForMatch(text) {
  return String(text == null ? '' : text).toLowerCase().replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d"«»]/g, ' ').replace(/[^a-z0-9\u00c0-\u024f\u0400-\u04ff\u0600-\u06ff\u4e00-\u9fff'\s]/g, ' ').replace(/\s+/g, ' ').trim();
}

// The passage this FAQ was made from. Generation saves it on the resource as
// config.generationInputText or config.sourceSnapshot.text; a topic-only FAQ has none.
function faqResolveSourceText(props, resource) {
  var p = props && typeof props === 'object' ? props : {};
  var r = resource && typeof resource === 'object' ? resource : {};
  var cfg = r.config && typeof r.config === 'object' ? r.config : {};
  var candidates = [p.sourceText, p.inputText, r.sourceText, cfg.sourceText, cfg.generationInputText, cfg.sourceSnapshot && cfg.sourceSnapshot.text, r.sourceSnapshot && r.sourceSnapshot.text];
  for (var i = 0; i < candidates.length; i++) {
    if (typeof candidates[i] === 'string' && candidates[i].trim()) return candidates[i].trim();
  }
  return '';
}
function faqFindSupportingText(faq, sourceText) {
  var item = faq && typeof faq === 'object' ? faq : {};
  var recorded = String(item.supportingText || item.supportingPassage || item.evidence || item.quote || item.sourceRef || '').trim();
  var rawSource = String(sourceText == null ? '' : sourceText).trim();
  var paragraphs = rawSource ? rawSource.split(/\r?\n\s*\r?\n+/).map(function (p) {
    return p.trim();
  }).filter(Boolean) : [];
  if (paragraphs.length === 1 && rawSource.indexOf('\n') !== -1) {
    var byLine = rawSource.split(/\r?\n+/).map(function (p) {
      return p.trim();
    }).filter(Boolean);
    if (byLine.length > 1) paragraphs = byLine;
  }
  if (recorded) {
    if (paragraphs.length > 0) {
      var quoteMatch = recorded.match(/["\u201c]([^"\u201d\n]{8,400})["\u201d]/);
      var needleRaw = quoteMatch ? quoteMatch[1] : recorded;
      var needle = _faqNormalizeForMatch(needleRaw);
      if (needle.length >= 6) {
        for (var i = 0; i < paragraphs.length; i++) {
          if (_faqNormalizeForMatch(paragraphs[i]).indexOf(needle) !== -1) {
            return {
              kind: 'verified_excerpt',
              matchedInSource: true,
              paragraphNumber: i + 1,
              excerpt: paragraphs[i].slice(0, 700),
              recordedEvidence: recorded
            };
          }
        }
      }
      return {
        kind: 'recorded_unmatched',
        matchedInSource: false,
        paragraphNumber: null,
        excerpt: '',
        recordedEvidence: recorded
      };
    }
    return {
      kind: 'recorded_only',
      matchedInSource: false,
      paragraphNumber: null,
      excerpt: recorded,
      recordedEvidence: recorded
    };
  }
  if (!paragraphs.length) {
    return {
      kind: 'none',
      matchedInSource: false,
      paragraphNumber: null,
      excerpt: '',
      recordedEvidence: ''
    };
  }
  var qaNorm = _faqNormalizeForMatch(String(item.question || '') + ' ' + String(item.answer || ''));
  var qaTokens = Array.from(new Set(qaNorm.split(/\s+/).filter(function (w) {
    return w.length >= 3 && !_FAQ_SUPPORT_STOPWORDS.has(w);
  })));
  if (!qaTokens.length) {
    return {
      kind: 'none',
      matchedInSource: false,
      paragraphNumber: null,
      excerpt: '',
      recordedEvidence: ''
    };
  }
  var best = null;
  paragraphs.forEach(function (para, pIdx) {
    var paraNorm = _faqNormalizeForMatch(para);
    var paraWords = new Set(paraNorm.split(/\s+/).filter(Boolean));
    var matchedTerms = [];
    var score = 0;
    qaTokens.forEach(function (tok) {
      if (paraWords.has(tok) || tok.length >= 5 && paraNorm.indexOf(tok) !== -1) {
        matchedTerms.push(tok);
        score += tok.length >= 6 ? 2 : 1;
      }
    });
    if (matchedTerms.length > 0 && (!best || score > best.score || score === best.score && matchedTerms.length > best.terms.length)) {
      best = {
        paragraphNumber: pIdx + 1,
        excerpt: para.slice(0, 700),
        terms: matchedTerms,
        score: score
      };
    }
  });
  var minOverlap = qaTokens.length <= 2 ? 1 : 2;
  if (best && best.terms.length >= minOverlap) {
    return {
      kind: 'source_match',
      matchedInSource: true,
      paragraphNumber: best.paragraphNumber,
      excerpt: best.excerpt,
      overlapTerms: best.terms.slice(0, 8),
      recordedEvidence: ''
    };
  }
  return {
    kind: 'none',
    matchedInSource: false,
    paragraphNumber: null,
    excerpt: '',
    recordedEvidence: ''
  };
}
function _faqExportPalette(themeKey) {
  var palettes = {
    'default': {
      scheme: 'light',
      bg: '#ffffff',
      text: '#0f172a',
      h1: '#164e63',
      h2: '#0f172a',
      muted: '#475569',
      accent: '#0891b2',
      border: '#cbd5e1',
      footerBorder: '#e2e8f0',
      cardBg: '#ffffff',
      okBg: '#dcfce7',
      okText: '#166534',
      okBorder: '#86efac',
      revBg: '#fef3c7',
      revText: '#92400e',
      revBorder: '#fcd34d',
      recallBg: '#eef2ff',
      recallBorder: '#4f46e5',
      ansBg: '#f8fafc',
      ansBorder: '#0891b2',
      evBorder: '#bae6fd',
      evText: '#155e75'
    },
    warm: {
      scheme: 'light',
      bg: '#fdf6e7',
      text: '#241b12',
      h1: '#155e75',
      h2: '#241b12',
      muted: '#4b3b2c',
      accent: '#0e7490',
      border: '#d4c3a3',
      footerBorder: '#d4c3a3',
      cardBg: '#fffaf0',
      okBg: '#e2f4e7',
      okText: '#14532d',
      okBorder: '#86c89a',
      revBg: '#faecc8',
      revText: '#78350f',
      revBorder: '#d4a74a',
      recallBg: '#ece8f8',
      recallBorder: '#3730a3',
      ansBg: '#f5ead6',
      ansBorder: '#0e7490',
      evBorder: '#c9b38f',
      evText: '#155e75'
    },
    sepia: {
      scheme: 'light',
      bg: '#f5ecd9',
      text: '#2a2016',
      h1: '#164e63',
      h2: '#2a2016',
      muted: '#4a3a28',
      accent: '#0e7490',
      border: '#cab798',
      footerBorder: '#cab798',
      cardBg: '#faf3e3',
      okBg: '#dfefe0',
      okText: '#14532d',
      okBorder: '#7ab88a',
      revBg: '#f5e4bc',
      revText: '#78350f',
      revBorder: '#c89b44',
      recallBg: '#e8e4f0',
      recallBorder: '#4338ca',
      ansBg: '#ede0c7',
      ansBorder: '#0e7490',
      evBorder: '#bfa986',
      evText: '#164e63'
    },
    blue: {
      scheme: 'light',
      bg: '#ebf4ff',
      text: '#0c1c30',
      h1: '#164e63',
      h2: '#0f2744',
      muted: '#334e6e',
      accent: '#0369a1',
      border: '#b3cdec',
      footerBorder: '#b3cdec',
      cardBg: '#f5f9ff',
      okBg: '#d8f3e5',
      okText: '#14532d',
      okBorder: '#74c69d',
      revBg: '#f8ecc9',
      revText: '#78350f',
      revBorder: '#d6ae55',
      recallBg: '#dde8fc',
      recallBorder: '#1d4ed8',
      ansBg: '#e1eefa',
      ansBorder: '#0369a1',
      evBorder: '#9ec0e6',
      evText: '#164e63'
    },
    green: {
      scheme: 'light',
      bg: '#ebf6ee',
      text: '#0f2618',
      h1: '#14532d',
      h2: '#143822',
      muted: '#31523d',
      accent: '#0f766e',
      border: '#b2d4bc',
      footerBorder: '#b2d4bc',
      cardBg: '#f4fbf6',
      okBg: '#d4f0dc',
      okText: '#14532d',
      okBorder: '#6ebe88',
      revBg: '#f6ecc7',
      revText: '#78350f',
      revBorder: '#cfa74e',
      recallBg: '#e2ecf8',
      recallBorder: '#1d4ed8',
      ansBg: '#e1f1e6',
      ansBorder: '#0f766e',
      evBorder: '#9cc4a8',
      evText: '#115e59'
    },
    rose: {
      scheme: 'light',
      bg: '#fdf1f3',
      text: '#2b121a',
      h1: '#881337',
      h2: '#4c1125',
      muted: '#5e3040',
      accent: '#be123c',
      border: '#e5bcc6',
      footerBorder: '#e5bcc6',
      cardBg: '#fff7f8',
      okBg: '#def3e6',
      okText: '#14532d',
      okBorder: '#7ac294',
      revBg: '#f9ecd0',
      revText: '#78350f',
      revBorder: '#d6ae55',
      recallBg: '#efe5f8',
      recallBorder: '#6d28d9',
      ansBg: '#f7e5ea',
      ansBorder: '#be123c',
      evBorder: '#d9a6b3',
      evText: '#881337'
    },
    dyslexia: {
      scheme: 'light',
      bg: '#faf6dc',
      text: '#1c1b12',
      h1: '#164e63',
      h2: '#1c1b12',
      muted: '#454229',
      accent: '#0e7490',
      border: '#d2ca98',
      footerBorder: '#d2ca98',
      cardBg: '#fdfbe9',
      okBg: '#dff2e1',
      okText: '#14532d',
      okBorder: '#78bf86',
      revBg: '#f7e6b7',
      revText: '#713f12',
      revBorder: '#cca040',
      recallBg: '#ebe8f5',
      recallBorder: '#3730a3',
      ansBg: '#f2ecc8',
      ansBorder: '#0e7490',
      evBorder: '#c4ba80',
      evText: '#155e75'
    },
    dim: {
      scheme: 'light',
      bg: '#cfd5dc',
      text: '#111827',
      h1: '#0f3d4c',
      h2: '#111827',
      muted: '#26303d',
      accent: '#0e7490',
      border: '#8c96a4',
      footerBorder: '#8c96a4',
      cardBg: '#dce1e7',
      okBg: '#cae6d5',
      okText: '#0f3d21',
      okBorder: '#5ca377',
      revBg: '#ebe0be',
      revText: '#5c2808',
      revBorder: '#b08938',
      recallBg: '#d8dff0',
      recallBorder: '#312e81',
      ansBg: '#e4e8ed',
      ansBorder: '#0e7490',
      evBorder: '#7d8796',
      evText: '#0f3d4c'
    },
    dark: {
      scheme: 'dark',
      bg: '#0f172a',
      text: '#f1f5f9',
      h1: '#a5f3fc',
      h2: '#f8fafc',
      muted: '#cbd5e1',
      accent: '#22d3ee',
      border: '#334155',
      footerBorder: '#334155',
      cardBg: '#1e293b',
      okBg: '#064e3b',
      okText: '#a7f3d0',
      okBorder: '#34d399',
      revBg: '#451a03',
      revText: '#fde68a',
      revBorder: '#f59e0b',
      recallBg: '#1e1b4b',
      recallBorder: '#818cf8',
      ansBg: '#0f172a',
      ansBorder: '#22d3ee',
      evBorder: '#334155',
      evText: '#a5f3fc'
    },
    highContrast: {
      scheme: 'dark',
      bg: '#000000',
      text: '#ffffff',
      h1: '#ffff00',
      h2: '#ffff00',
      muted: '#ffffff',
      accent: '#ffff00',
      border: '#ffffff',
      footerBorder: '#ffffff',
      cardBg: '#000000',
      okBg: '#000000',
      okText: '#00ff88',
      okBorder: '#00ff88',
      revBg: '#000000',
      revText: '#ffff00',
      revBorder: '#ffff00',
      recallBg: '#000000',
      recallBorder: '#00ffff',
      ansBg: '#000000',
      ansBorder: '#ffff00',
      evBorder: '#ffff00',
      evText: '#00ffff'
    }
  };
  var key = typeof themeKey === 'string' && Object.prototype.hasOwnProperty.call(palettes, themeKey) ? themeKey : 'default';
  return palettes[key];
}
function _ensureFaqViewA11yCss() {
  try {
    if (typeof document === 'undefined' || !document.head) return;
    if (document.getElementById('allo-faq-view-a11y-css')) return;
    var st = document.createElement('style');
    st.id = 'allo-faq-view-a11y-css';
    st.textContent = ['[data-faq-view] p,[data-faq-view] button,[data-faq-view] textarea,[data-faq-view] [data-faq-audio-group]{line-height:1.5}', '[data-faq-view] button,[data-faq-view] input,[data-faq-view] textarea{touch-action:manipulation;box-sizing:border-box}', '[data-faq-view] :focus-visible{outline:3px solid #0891b2;outline-offset:2px}', '@media(forced-colors:active){[data-faq-view] :focus-visible{outline:3px solid Highlight!important;outline-offset:2px}[data-faq-view] button,[data-faq-view] input,[data-faq-view] textarea{border-color:ButtonText!important}}', '@media(prefers-reduced-motion:reduce){[data-faq-view] *{animation:none!important;transition:none!important}}', '@media screen{', '/* Reading themes (tinted & dim) */', ':is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-faq-view] :where(div,section,article,aside,p,span)[class*="bg-"]:not([class*="bg-cyan-700"]):not([class*="bg-indigo-700"]):not([class*="bg-emerald-700"]):not([class*="bg-amber-700"]):not([data-faq-sentence="true"]){background-color:var(--allo-rt-surface-raised,#fffdf8)!important;border-color:var(--allo-rt-border,#cbd5e1)!important;color:var(--allo-rt-fg,#1e293b)!important}', ':is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-faq-view] :where([class*="bg-slate-50"],[class*="bg-slate-100"],[class*="bg-cyan-50"],[class*="bg-cyan-100"],[class*="bg-indigo-50"],[class*="bg-emerald-50"],[class*="bg-amber-50"],[class*="bg-rose-50"]):not(button):not([data-faq-sentence="true"]){background-color:var(--allo-rt-surface-muted,#f5efe2)!important;border-color:var(--allo-rt-border,#cbd5e1)!important;color:var(--allo-rt-fg,#1e293b)!important}', ':is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-faq-view] :where(h1,h2,h3,h4,p,span,li,label,strong,em,div){color:var(--allo-rt-fg,#1e293b)!important}', ':is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-faq-view] :is([class*="bg-cyan-700"],[class*="bg-indigo-700"],[class*="bg-emerald-700"],[class*="bg-amber-700"]),:is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-faq-view] :is([class*="bg-cyan-700"],[class*="bg-indigo-700"],[class*="bg-emerald-700"],[class*="bg-amber-700"]) *{color:#ffffff!important}', ':is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-faq-view] button:not([data-faq-sentence="true"]):not([class*="bg-cyan-700"]):not([class*="bg-indigo-700"]):not([class*="bg-emerald-700"]):not([class*="bg-amber-700"]){background-color:var(--allo-rt-control,#fffaf0)!important;border-color:var(--allo-rt-border,#94a3b8)!important;color:var(--allo-rt-fg,#1e293b)!important}', ':is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-faq-view] button:not([data-faq-sentence="true"]):not([class*="bg-cyan-700"]):not([class*="bg-indigo-700"]):not([class*="bg-emerald-700"]):not([class*="bg-amber-700"]) *{color:var(--allo-rt-fg,#1e293b)!important}', ':is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-faq-view] button[data-faq-sentence="true"]{background-color:transparent!important;border-color:transparent!important;color:var(--allo-rt-fg,#1e293b)!important}', ':is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-faq-view] button[data-faq-sentence="true"][data-faq-speaking="true"]{background-color:#facc15!important;color:#000000!important}', ':is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-faq-view] :is(input:not([type="range"]),textarea){background-color:var(--allo-rt-control,#fffaf0)!important;border-color:var(--allo-rt-border,#64748b)!important;color:var(--allo-rt-fg,#1e293b)!important}', /* Dark theme */
    ':is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-faq-view]:not(:where(.allo-rt-light *)){color:#f1f5f9!important}', ':is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-faq-view]:not(:where(.allo-rt-light *)) :where(div,section,article,aside,p,span)[class*="bg-"]:not([class*="bg-cyan-700"]):not([class*="bg-indigo-700"]):not([class*="bg-emerald-700"]):not([class*="bg-amber-700"]):not([data-faq-sentence="true"]){background-color:#1e293b!important;border-color:#334155!important;color:#f1f5f9!important}', ':is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-faq-view]:not(:where(.allo-rt-light *)) :where([class*="bg-slate-50"],[class*="bg-slate-100"],[class*="bg-cyan-50"],[class*="bg-cyan-100"],[class*="bg-indigo-50"],[class*="bg-emerald-50"],[class*="bg-amber-50"],[class*="bg-rose-50"]):not(button):not([data-faq-sentence="true"]){background-color:#0f172a!important;border-color:#475569!important;color:#f1f5f9!important}', ':is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-faq-view]:not(:where(.allo-rt-light *)) :where(h1,h2,h3,h4,p,span,li,label,strong,em,div){color:#f1f5f9!important}', ':is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-faq-view]:not(:where(.allo-rt-light *)) :where(.text-cyan-700,.text-cyan-800,.text-cyan-900){color:#a5f3fc!important}', ':is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-faq-view]:not(:where(.allo-rt-light *)) :where(.text-indigo-800,.text-indigo-900,.text-indigo-950){color:#c7d2fe!important}', ':is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-faq-view]:not(:where(.allo-rt-light *)) :where(.text-emerald-700,.text-emerald-800){color:#a7f3d0!important}', ':is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-faq-view]:not(:where(.allo-rt-light *)) :where(.text-amber-800,.text-amber-900){color:#fde68a!important}', ':is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-faq-view]:not(:where(.allo-rt-light *)) :where(.text-rose-700,.text-rose-800,.text-rose-900){color:#fecdd3!important}', ':is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-faq-view]:not(:where(.allo-rt-light *)) :is([class*="bg-cyan-700"]){background-color:#0e7490!important;border-color:#22d3ee!important;color:#ffffff!important}', ':is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-faq-view]:not(:where(.allo-rt-light *)) :is([class*="bg-indigo-700"]){background-color:#4338ca!important;border-color:#818cf8!important;color:#ffffff!important}', ':is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-faq-view]:not(:where(.allo-rt-light *)) :is([class*="bg-emerald-700"]){background-color:#047857!important;border-color:#34d399!important;color:#ffffff!important}', ':is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-faq-view]:not(:where(.allo-rt-light *)) :is([class*="bg-amber-700"]){background-color:#b45309!important;border-color:#fbbf24!important;color:#ffffff!important}', ':is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-faq-view]:not(:where(.allo-rt-light *)) :is([class*="bg-cyan-700"],[class*="bg-indigo-700"],[class*="bg-emerald-700"],[class*="bg-amber-700"]) *{color:#ffffff!important}', ':is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-faq-view]:not(:where(.allo-rt-light *)) button:not([data-faq-sentence="true"]):not(:disabled):not([aria-disabled="true"]):not([class*="bg-cyan-700"]):not([class*="bg-indigo-700"]):not([class*="bg-emerald-700"]):not([class*="bg-amber-700"]){background-color:#1e293b!important;border-color:#64748b!important;color:#f1f5f9!important}', ':is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-faq-view]:not(:where(.allo-rt-light *)) button:not([data-faq-sentence="true"]):not(:disabled):not([aria-disabled="true"]):not([class*="bg-cyan-700"]):not([class*="bg-indigo-700"]):not([class*="bg-emerald-700"]):not([class*="bg-amber-700"]) *{color:#f1f5f9!important}', ':is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-faq-view]:not(:where(.allo-rt-light *)) button:is(:disabled,[aria-disabled="true"]):not([data-faq-sentence="true"]){background-color:#0f172a!important;border:1px dashed #475569!important;color:#94a3b8!important;opacity:1!important}', ':is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-faq-view]:not(:where(.allo-rt-light *)) button:is(:disabled,[aria-disabled="true"]):not([data-faq-sentence="true"]) *{color:#94a3b8!important}', ':is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-faq-view]:not(:where(.allo-rt-light *)) button[data-faq-sentence="true"]{background-color:transparent!important;border-color:transparent!important;color:#f1f5f9!important}', ':is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-faq-view]:not(:where(.allo-rt-light *)) button[data-faq-sentence="true"][data-faq-speaking="true"]{background-color:#facc15!important;color:#000000!important}', ':is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-faq-view]:not(:where(.allo-rt-light *)) :is(input:not([type="range"]),textarea){background-color:#0f172a!important;border-color:#64748b!important;color:#f8fafc!important}', ':is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-faq-view]:not(:where(.allo-rt-light *)) :is(input,textarea)::placeholder{color:#cbd5e1!important}', ':is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-faq-view]:not(:where(.allo-rt-light *)) :focus-visible{outline:3px solid #67e8f9!important;outline-offset:2px}', /* High contrast theme */
    ':is(.theme-contrast,[data-reading-theme="highContrast"]) [data-faq-view]:not(:where(.allo-rt-light *)){color:#ffffff!important}', ':is(.theme-contrast,[data-reading-theme="highContrast"]) [data-faq-view]:not(:where(.allo-rt-light *)) :where(div,section,article,aside,p,span)[class*="bg-"]:not([class*="bg-cyan-700"]):not([class*="bg-indigo-700"]):not([class*="bg-emerald-700"]):not([class*="bg-amber-700"]):not([data-faq-sentence="true"]){background-color:#000000!important;border-color:#ffffff!important;color:#ffffff!important}', ':is(.theme-contrast,[data-reading-theme="highContrast"]) [data-faq-view]:not(:where(.allo-rt-light *)) :where(h1,h2,h3,h4,p,span,li,label,strong,em,div){color:#ffffff!important}', ':is(.theme-contrast,[data-reading-theme="highContrast"]) [data-faq-view]:not(:where(.allo-rt-light *)) :where(h1,h2,h3,h4){color:#ffff00!important}', ':is(.theme-contrast,[data-reading-theme="highContrast"]) [data-faq-view]:not(:where(.allo-rt-light *)) :is([class*="bg-cyan-700"],[class*="bg-indigo-700"],[class*="bg-emerald-700"],[class*="bg-amber-700"]){background-color:#ffff00!important;border:2px solid #ffff00!important;color:#000000!important}', ':is(.theme-contrast,[data-reading-theme="highContrast"]) [data-faq-view]:not(:where(.allo-rt-light *)) :is([class*="bg-cyan-700"],[class*="bg-indigo-700"],[class*="bg-emerald-700"],[class*="bg-amber-700"]) *{color:#000000!important}', ':is(.theme-contrast,[data-reading-theme="highContrast"]) [data-faq-view]:not(:where(.allo-rt-light *)) button:not([data-faq-sentence="true"]):not(:disabled):not([aria-disabled="true"]):not([class*="bg-cyan-700"]):not([class*="bg-indigo-700"]):not([class*="bg-emerald-700"]):not([class*="bg-amber-700"]){background-color:#000000!important;border:2px solid #ffff00!important;color:#ffff00!important}', ':is(.theme-contrast,[data-reading-theme="highContrast"]) [data-faq-view]:not(:where(.allo-rt-light *)) button:not([data-faq-sentence="true"]):not(:disabled):not([aria-disabled="true"]):not([class*="bg-cyan-700"]):not([class*="bg-indigo-700"]):not([class*="bg-emerald-700"]):not([class*="bg-amber-700"]) *{color:#ffff00!important}', ':is(.theme-contrast,[data-reading-theme="highContrast"]) [data-faq-view]:not(:where(.allo-rt-light *)) button:is(:disabled,[aria-disabled="true"]):not([data-faq-sentence="true"]){background-color:#000000!important;border:2px dashed #94a3b8!important;color:#cbd5e1!important;opacity:1!important}', ':is(.theme-contrast,[data-reading-theme="highContrast"]) [data-faq-view]:not(:where(.allo-rt-light *)) button:is(:disabled,[aria-disabled="true"]):not([data-faq-sentence="true"]) *{color:#cbd5e1!important}', ':is(.theme-contrast,[data-reading-theme="highContrast"]) [data-faq-view]:not(:where(.allo-rt-light *)) button[data-faq-sentence="true"]{background-color:transparent!important;border-color:transparent!important;color:#ffffff!important}', ':is(.theme-contrast,[data-reading-theme="highContrast"]) [data-faq-view]:not(:where(.allo-rt-light *)) h2 button[data-faq-sentence="true"]{color:#ffff00!important}', ':is(.theme-contrast,[data-reading-theme="highContrast"]) [data-faq-view]:not(:where(.allo-rt-light *)) button[data-faq-sentence="true"][data-faq-speaking="true"]{background-color:#ffff00!important;color:#000000!important}', ':is(.theme-contrast,[data-reading-theme="highContrast"]) [data-faq-view]:not(:where(.allo-rt-light *)) :is(input:not([type="range"]),textarea){background-color:#000000!important;border:2px solid #ffffff!important;color:#ffffff!important}', ':is(.theme-contrast,[data-reading-theme="highContrast"]) [data-faq-view]:not(:where(.allo-rt-light *)) :is(input,textarea)::placeholder{color:#ffff00!important}', ':is(.theme-contrast,[data-reading-theme="highContrast"]) [data-faq-view]:not(:where(.allo-rt-light *)) :focus-visible{outline:3px solid #ffff00!important;outline-offset:2px}', '}'].join('\n');
    document.head.appendChild(st);
  } catch (_) {}
}
_ensureFaqViewA11yCss();
function faqBuildStudyHtml(opts) {
  var cfg = opts && typeof opts === 'object' ? opts : {};
  var audit = cfg.audit && typeof cfg.audit === 'object' ? cfg.audit : faqAuditStudy(cfg.items, cfg.studyMarks, cfg.tryDrafts);
  var title = String(cfg.title || 'FAQ Study Sheet');
  var studentName = String(cfg.studentName || '').trim();
  var studyMode = cfg.studyMode === true;
  var includeAnswers = cfg.includeAnswers !== undefined ? cfg.includeAnswers === true : !studyMode;
  var p = _faqExportPalette(cfg.readingTheme);
  var esc = _faqEscapeHtml;
  var exportedDate = '';
  try {
    exportedDate = new Date().toLocaleDateString(typeof document !== 'undefined' && document.documentElement && document.documentElement.lang || undefined, {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  } catch (_) {
    exportedDate = '';
  }
  var cardsHtml = audit.rows.map(function (row) {
    var showAnswer = includeAnswers || row.status === 'got-it';
    var badge = row.status === 'got-it' ? '<span class="badge ok">&#10003; Got it</span>' : row.status === 'review' ? '<span class="badge rev">&#8634; Review again</span>' : '';
    var recallHtml = row.recall ? '<div class="recall"><strong>Your Recall Note:</strong> ' + esc(row.recall) + '</div>' : '';
    var answerHtml = showAnswer ? '<div class="ans">' + esc(row.answer) + (row.evidence ? '<p class="ev"><strong>Source Evidence:</strong> ' + esc(row.evidence) + '</p>' : '') + '</div>' : '<p class="muted">Self-Check Mode: answer hidden so you can practice recall first.</p>';
    return '<section class="card"><div class="head"><h2>Q' + (row.index + 1) + '. ' + esc(row.question) + '</h2>' + badge + '</div>' + recallHtml + answerHtml + '</section>';
  }).join('');
  var _faqRawLang = String(cfg.lang || cfg.language || typeof document !== 'undefined' && document.documentElement && document.documentElement.lang || 'en').trim();
  var _faqLangMap = {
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
  var _faqLang = _faqLangMap[_faqRawLang.toLowerCase()] || (/^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/i.test(_faqRawLang) ? _faqRawLang : _faqRawLang.split(/[\s(]/)[0] || 'en');
  var _faqDir = /^(?:ar|he|iw|fa|ur|ps|sd|yi|ckb|dv)(?:$|[-_])/i.test(_faqLang) ? 'rtl' : 'ltr';
  return '<!DOCTYPE html><html lang="' + esc(_faqLang) + '" dir="' + _faqDir + '"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">' + '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; base-uri \'none\'; form-action \'none\'; object-src \'none\';"><meta name="referrer" content="no-referrer">' + '<title>FAQ Study Sheet: ' + esc(title) + '</title>' + '<style>:root{color-scheme:' + p.scheme + ';-webkit-print-color-adjust:exact;print-color-adjust:exact}@page{margin:14mm}body{font-family:system-ui,-apple-system,sans-serif;max-width:820px;margin:0 auto;padding:24px;color:' + p.text + ';line-height:1.6;background:' + p.bg + '}header{border-bottom:3px solid ' + p.accent + ';padding-bottom:12px;margin-bottom:18px}h1{font-size:21px;margin:0 0 6px;color:' + p.h1 + '}h2{font-size:15px;margin:0;color:' + p.h2 + '}.meta{display:flex;flex-wrap:wrap;gap:10px;font-size:12px;color:' + p.muted + '}.card{background:' + p.cardBg + ';border:1px solid ' + p.border + ';border-radius:10px;padding:14px 16px;margin-bottom:14px;page-break-inside:avoid}.head{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-start;gap:8px;margin-bottom:8px}.badge{display:inline-block;font-size:11px;font-weight:700;padding:2px 8px;border-radius:999px;white-space:nowrap}.badge.ok{background:' + p.okBg + ';color:' + p.okText + ';border:1px solid ' + p.okBorder + '}.badge.rev{background:' + p.revBg + ';color:' + p.revText + ';border:1px solid ' + p.revBorder + '}.recall{background:' + p.recallBg + ';border-inline-start:3px solid ' + p.recallBorder + ';padding:8px 10px;border-radius:6px;font-size:13px;margin-bottom:8px;color:' + p.text + '}.ans{background:' + p.ansBg + ';border-inline-start:3px solid ' + p.ansBorder + ';padding:9px 12px;border-radius:6px;font-size:13px;white-space:pre-wrap;color:' + p.text + '}.ev{margin:8px 0 0;padding-top:6px;border-top:1px solid ' + p.evBorder + ';font-size:12px;color:' + p.evText + '}.muted{color:' + p.muted + ';font-size:12px;font-style:italic;margin:6px 0 0}footer{margin-top:18px;padding-top:8px;border-top:1px solid ' + p.footerBorder + ';font-size:11px;color:' + p.muted + ';text-align:center}@media print{:root{color-scheme:light}body{padding:0.4in;font-size:11px;background:#ffffff!important;color:#0f172a!important}header{border-bottom-color:#0891b2!important}h1{color:#164e63!important}h2{color:#0f172a!important}.meta,.muted,footer{color:#475569!important}.card{background:#ffffff!important;border-color:#cbd5e1!important;color:#0f172a!important}.badge.ok{background:#dcfce7!important;color:#166534!important;border-color:#86efac!important}.badge.rev{background:#fef3c7!important;color:#92400e!important;border-color:#fcd34d!important}.recall{background:#eef2ff!important;border-inline-start-color:#4f46e5!important;color:#0f172a!important}.ans{background:#f8fafc!important;border-inline-start-color:#0891b2!important;color:#0f172a!important}.ev{border-top-color:#bae6fd!important;color:#155e75!important}}</style>' + '</head><body><header><h1>&#10067; ' + esc(title) + '</h1><div class="meta">' + (studentName ? '<span><strong>Student:</strong> ' + esc(studentName) + '</span>' : '') + '<span><strong>Questions:</strong> ' + audit.totalCount + '</span>' + (audit.reviewedCount > 0 ? '<span><strong>Self-Checked:</strong> ' + audit.gotItCount + ' Got it &middot; ' + audit.reviewCount + ' Review again</span>' : '') + '<span><strong>Mode:</strong> ' + (includeAnswers ? 'Full Study Reference' : 'Spoiler-Free Self-Check') + '</span>' + '<span><strong>Exported:</strong> ' + esc(exportedDate) + '</span>' + '</div></header><main>' + (cardsHtml || '<p class="muted">No questions available.</p>') + '</main><footer>Generated by AlloFlow FAQ &bull; Offline-safe CSP Export &bull; ' + esc(exportedDate) + '</footer></body></html>';
}
function faqBuildPlainText(entries, title) {
  var list = Array.isArray(entries) ? entries.filter(Boolean) : [];
  if (!list.length) return '';
  var lines = [];
  var heading = String(title || '').trim();
  if (heading) {
    lines.push(heading);
    lines.push('');
  }
  list.forEach(function (entry, i) {
    var faq = entry && entry.faq ? entry.faq : entry;
    if (!faq || typeof faq !== 'object') return;
    var q = String(faq.question || '').trim();
    var a = String(faq.answer || '').trim();
    var ev = String(faq.evidence || faq.quote || faq.sourceRef || '').trim();
    if (!q && !a) return;
    lines.push(i + 1 + '. Q: ' + q);
    if (a) lines.push('A: ' + a);
    if (ev) lines.push('Source evidence: ' + ev);
    lines.push('');
  });
  return lines.join('\n').trim();
}
var _lazyIcon = function (name) {
  return function (props) {
    var I = typeof window !== 'undefined' && window.AlloIcons && window.AlloIcons[name];
    return I ? /*#__PURE__*/React.createElement(I, props) : null;
  };
};
var CheckCircle2 = _lazyIcon('CheckCircle2');
var Copy = _lazyIcon('Copy');
var Pencil = _lazyIcon('Pencil');
var ChevronDown = _lazyIcon('ChevronDown');
var RefreshCw = _lazyIcon('RefreshCw');
var Volume2 = _lazyIcon('Volume2');
var Plus = _lazyIcon('Plus');
var Trash2 = _lazyIcon('Trash2');
var ArrowUp = _lazyIcon('ArrowUp');
var ArrowDown = _lazyIcon('ArrowDown');
var Undo2 = _lazyIcon('Undo2');
var Languages = _lazyIcon('Languages');
function FaqView(props) {
  props = props || {};
  var [translationChoice, setTranslationChoice] = React.useState(null);
  var faqMountedRef = React.useRef(true);
  var copyTimerRef = React.useRef(null);
  var copyAllTimerRef = React.useRef(null);
  var crisisNotice_state = React.useState('');
  var crisisNotice = crisisNotice_state[0];
  var setCrisisNotice = crisisNotice_state[1];
  var faqActionNotice_state = React.useState('');
  var faqActionNotice = faqActionNotice_state[0];
  var setFaqActionNotice = faqActionNotice_state[1];
  var announceFaq = function (msg) {
    var clean = String(msg || '').trim();
    if (!clean) return;
    setFaqActionNotice(clean);
    if (typeof props.announceToSR === 'function') {
      try {
        props.announceToSR(clean);
      } catch (_) {}
    }
  };
  React.useEffect(function () {
    faqMountedRef.current = true;
    return function () {
      faqMountedRef.current = false;
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
        copyTimerRef.current = null;
      }
      if (copyAllTimerRef.current) {
        clearTimeout(copyAllTimerRef.current);
        copyAllTimerRef.current = null;
      }
    };
  }, []);
  // Accordion state — which FAQ items are currently expanded.
  // Editing mode + TTS playback force expansion separately (see isExpanded).
  var expandedSet_state = React.useState(function () {
    return new Set();
  });
  var expandedSet = expandedSet_state[0];
  var setExpandedSet = expandedSet_state[1];
  var lastRemovedFaq_state = React.useState(null);
  var lastRemovedFaq = lastRemovedFaq_state[0];
  var setLastRemovedFaq = lastRemovedFaq_state[1];
  var copiedFaqIdx_state = React.useState(-1);
  var copiedFaqIdx = copiedFaqIdx_state[0];
  var setCopiedFaqIdx = copiedFaqIdx_state[1];
  var copiedAllFaq_state = React.useState(false);
  var copiedAllFaq = copiedAllFaq_state[0];
  var setCopiedAllFaq = copiedAllFaq_state[1];
  // Search & Active-Recall Self-Check state (student/reading study flow; inert in edit mode).
  var searchQuery_state = React.useState('');
  var searchQuery = searchQuery_state[0];
  var setSearchQuery = searchQuery_state[1];
  var studyMode_state = React.useState(false);
  var studyMode = studyMode_state[0];
  var setStudyMode = studyMode_state[1];
  var studyFilter_state = React.useState('all');
  var studyFilter = studyFilter_state[0];
  var setStudyFilter = studyFilter_state[1];
  var showSupportingText_state = React.useState(false);
  var showSupportingText = showSupportingText_state[0];
  var setShowSupportingText = showSupportingText_state[1];
  var openSupportingSet_state = React.useState(function () {
    return new Set();
  });
  var openSupportingSet = openSupportingSet_state[0];
  var setOpenSupportingSet = openSupportingSet_state[1];
  var _faqStudyStore = function () {
    try {
      if (typeof window === 'undefined') return null;
      var qm = window.__alloQrStudentMode;
      var qrActive = qm === true || qm && typeof qm === 'object' && qm.active === true;
      var isSharedStudent = window.__alloStudentView === true || window.__alloLearnerRoleActive === true || qrActive || window.__alloIndependentMode === true || !isTeacherMode;
      if (isSharedStudent) {
        return window.sessionStorage || null;
      }
      return window.localStorage || null;
    } catch (_) {
      return null;
    }
  };
  var studyStorageKey = 'alloflow:faq-study:' + String(props.generatedContent?.id || props.generatedContent?.resourceId || 'default');
  var readStudyMarks = function (key) {
    try {
      var st = _faqStudyStore();
      var raw = st ? st.getItem(key) : null;
      var parsed = raw ? JSON.parse(raw, function (k, v) {
        return k === '__proto__' || k === 'constructor' || k === 'prototype' ? undefined : v;
      }) : null;
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
      var clean = {};
      Object.keys(parsed).forEach(function (k) {
        if (k === '__proto__' || k === 'constructor' || k === 'prototype') return;
        if (parsed[k] === 'got-it' || parsed[k] === 'review') clean[k] = parsed[k];
      });
      return clean;
    } catch (_) {
      return {};
    }
  };
  var studyMarks_state = React.useState(function () {
    return readStudyMarks(studyStorageKey);
  });
  var studyMarks = studyMarks_state[0];
  var setStudyMarks = studyMarks_state[1];
  var tryDrafts_state = React.useState({});
  var tryDrafts = tryDrafts_state[0];
  var setTryDrafts = tryDrafts_state[1];
  var scanFaqRecall = function (text) {
    var clean = String(text || '');
    try {
      clean = clean.normalize('NFKC');
    } catch (_) {}
    clean = clean.replace(/[\u00AD\u034F\u061C\u180E\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF]/g, '').trim();
    if (!clean || typeof window === 'undefined') return false;
    var hit = null;
    var onFlag = typeof props.onSafetyFlag === 'function' ? props.onSafetyFlag : typeof props.handleAiSafetyFlag === 'function' ? props.handleAiSafetyFlag : null;
    try {
      var selHub = window.SelHub;
      if (selHub && typeof selHub.safeRehearseCheck === 'function') {
        var sr = selHub.safeRehearseCheck(clean, {
          toolId: 'view_faq_self_check',
          onSafetyFlag: onFlag
        });
        if (sr && (sr.action === 'block' || sr.action === 'crisis' || sr.safe === false || sr.tier >= 3 || sr.blocked === true)) hit = sr;
      }
      if (!hit && selHub && typeof selHub.scanForCrisis === 'function') {
        var sc = selHub.scanForCrisis(clean);
        if (sc && (sc.tier >= 3 || sc.crisis === true || sc.flagged === true)) hit = sc;
      }
      if (!hit) {
        var safetyChecker = window.__alloShared && window.__alloShared.SafetyContentChecker || window.SafetyContentChecker || window.AlloModules && window.AlloModules.SafetyChecker || null;
        if (safetyChecker && typeof safetyChecker.check === 'function') {
          var res = safetyChecker.check(clean);
          hit = Array.isArray(res) ? res.find(function (f) {
            return f && (f.severity === 'critical' || f.category === 'self_harm' || f.category === 'abuse_disclosure' || f.category === 'harm_to_others');
          }) : res && (res.action === 'block' || res.tier >= 3 || res.blocked === true || res.severity === 'critical' || res.crisis === true) ? res : null;
        }
      }
    } catch (_) {}
    if (!hit) {
      if (/\b(?:kill\s+my\s*self|suicid\w*|end\s+my\s+life|want\s+to\s+die|wanna\s+die|don['’]?t\s+want\s+to\s+live|better\s+off\s+dead|hurt\s+my\s*self|harm(?:ing)?\s+my\s*self|self[-\s]?harm|cut(?:ting)?\s+my\s*self|overdos\w*|hang\s+my\s*self|shoot\s+my\s*self|jump\s+off\s+a\s+bridge)\b/i.test(clean)) hit = {
        category: 'self_harm',
        severity: 'critical'
      };else if (/\b(?:(?:my\s+(?:dad|mom|father|mother|stepdad|stepmom|uncle|aunt|brother|sister|parent|coach|teacher|babysitter|neighbor)\s+(?:hits?|beats?|hurts?|abuses?|touches?|molests?)\s+me)|(?:being\s+(?:abused|beaten|molested|hurt)\s+at\s+home)|(?:not\s+safe\s+at\s+home)|(?:hits?\s+me\s+(?:at\s+home|every\s+day|all\s+the\s+time))|(?:touched\s+me\s+(?:inappropriately|badly|where))|(?:afraid\s+to\s+go\s+home)|(?:sexually\s+abused?))\b/i.test(clean)) hit = {
        category: 'abuse_disclosure',
        severity: 'critical'
      };else if (/\b(?:shoot\s+up\s+(?:the\s+|my\s+)?school|bring\s+a\s+(?:gun|knife|weapon)\s+to\s+school|bomb\s+(?:the\s+|my\s+)?school|kill\s+(?:my\s+)?(?:classmates|teacher|everyone|them)|hurt\s+(?:my\s+)?(?:classmates|teacher|everyone)|stab\s+(?:someone|my\s+classmate|him|her|them))\b/i.test(clean)) hit = {
        category: 'harm_to_others',
        severity: 'critical'
      };
    }
    if (hit) {
      setCrisisNotice('It sounds like you may be going through a difficult time. Please talk with a trusted adult, school counselor, or call/text 988 (Suicide & Crisis Lifeline), text HOME to 741741 (Crisis Text Line), or call 911 in an emergency.');
      if (onFlag) {
        try {
          onFlag({
            tool: 'view_faq_self_check',
            source: 'view_faq_self_check',
            category: hit.category || 'self_harm',
            severity: 'critical',
            context: clean.slice(0, 120),
            timestamp: Date.now()
          });
        } catch (_) {}
      }
      try {
        if (window.SelHub && typeof window.SelHub.showCrisisModal === 'function') window.SelHub.showCrisisModal({
          toolName: 'FAQ Self-Check',
          contentSnippet: clean.slice(0, 200)
        });
      } catch (_) {}
      return true;
    }
    return false;
  };
  var updateStudyMark = function (idx, status) {
    setStudyMarks(function (prev) {
      var next = Object.assign({}, prev);
      if (next[idx] === status || !status) delete next[idx];else next[idx] = status;
      try {
        var st = _faqStudyStore();
        if (st) {
          if (Object.keys(next).length) st.setItem(studyStorageKey, JSON.stringify(next));else st.removeItem(studyStorageKey);
        }
      } catch (_) {}
      return next;
    });
  };
  var clearStudyMarks = function () {
    setStudyMarks({});
    setStudyFilter('all');
    try {
      var st = _faqStudyStore();
      if (st) st.removeItem(studyStorageKey);
    } catch (_) {}
  };
  var handleCopyFaqItem = function (faq, idx) {
    if (!faq) return;
    var qText = String(faq.question || '').trim();
    var aText = String(faq.answer || '').trim();
    var evText = String(faq.evidence || faq.quote || faq.sourceRef || '').trim();
    var full = ['Q: ' + qText, 'A: ' + aText, evText ? 'Source evidence: ' + evText : ''].filter(Boolean).join('\n');
    var onFaqCopied = function () {
      if (!faqMountedRef.current) return;
      setCopiedFaqIdx(idx);
      announceFaq(label('faq.copied_sr', 'Copied question and answer to clipboard.'));
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(function () {
        copyTimerRef.current = null;
        if (faqMountedRef.current) setCopiedFaqIdx(function (cur) {
          return cur === idx ? -1 : cur;
        });
      }, 2000);
    };
    var execCopyFaq = function () {
      var ta = null;
      try {
        if (typeof document !== 'undefined' && document.body) {
          ta = document.createElement('textarea');
          ta.value = full;
          ta.setAttribute('readonly', '');
          ta.setAttribute('aria-hidden', 'true');
          ta.style.cssText = 'position:fixed;left:-9999px;top:-9999px;opacity:0;pointer-events:none';
          document.body.appendChild(ta);
          ta.select();
          if (typeof document.execCommand === 'function' && document.execCommand('copy')) onFaqCopied();
        }
      } catch (_) {} finally {
        try {
          if (ta && ta.parentNode) ta.parentNode.removeChild(ta);
        } catch (_) {}
      }
    };
    var navCopyFaq = function () {
      if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        Promise.resolve(navigator.clipboard.writeText(full)).then(onFaqCopied).catch(execCopyFaq);
      } else {
        execCopyFaq();
      }
    };
    if (typeof window !== 'undefined' && typeof window.alloCopyText === 'function') {
      Promise.resolve(window.alloCopyText(full)).then(function (ok) {
        if (ok) {
          onFaqCopied();
          return;
        }
        navCopyFaq();
      }).catch(navCopyFaq);
    } else {
      navCopyFaq();
    }
  };
  var toggleFaq = function (idx) {
    if (tryDrafts && tryDrafts[idx]) scanFaqRecall(tryDrafts[idx]);
    setExpandedSet(function (prev) {
      var next = new Set(prev);
      if (next.has(idx)) next.delete(idx);else next.add(idx);
      return next;
    });
  };
  var expandAll = function () {
    if (!props.generatedContent) return;
    var raw = Array.isArray(props.generatedContent.data) ? props.generatedContent.data : [];
    var visible = props.isTeacherMode || props.isEditingFaq ? raw : raw.filter(function (item) {
      return item && item.isSelected !== false && item.selected !== false;
    });
    var all = visible.map(function (_, i) {
      return i;
    });
    setExpandedSet(new Set(all));
    announceFaq(label('faq.all_expanded_sr', 'All answers shown.'));
  };
  var collapseAll = function () {
    setExpandedSet(new Set());
    announceFaq(label('faq.all_collapsed_sr', 'All answers hidden.'));
  };
  // State reads
  var t = typeof props.t === 'function' ? props.t : function (k) {
    return k;
  };
  const label = (key, fallback) => {
    const value = typeof t === 'function' ? t(key) : '';
    return value && value !== key ? value : fallback;
  };
  var generatedContent = props.generatedContent;
  var isPlaying = props.isPlaying;
  var playingContentId = props.playingContentId;
  var voiceSpeed = props.voiceSpeed;
  var isTeacherMode = props.isTeacherMode;
  var isEditingFaq = props.isEditingFaq;
  var leveledTextLanguage = props.leveledTextLanguage;
  var isGeneratingAudio = !!props.isGeneratingAudio;
  var selectedVoice = props.selectedVoice;
  var effectiveLanguage = props.effectiveLanguage || leveledTextLanguage || 'English';
  var playbackState = props.playbackState;
  // Refs
  var audioRef = props.audioRef;
  var playbackSessionRef = props.playbackSessionRef;
  // Setters
  var setVoiceSpeed = props.setVoiceSpeed;
  var setIsPlaying = props.setIsPlaying;
  var setPlayingContentId = props.setPlayingContentId;
  // Handlers
  var handleToggleIsEditingFaq = props.handleToggleIsEditingFaq;
  var handleFaqChange = props.handleFaqChange;
  var handleSpeak = props.handleSpeak;
  // Pure helpers
  var getRows = typeof props.getRows === 'function' ? props.getRows : function (v) {
    return Math.max(2, String(v || '').split('\n').length);
  };
  var splitTextToSentences = typeof props.splitTextToSentences === 'function' ? props.splitTextToSentences : function (s) {
    return String(s || '').trim() ? [String(s)] : [];
  };
  var formatInteractiveText = typeof props.formatInteractiveText === 'function' ? props.formatInteractiveText : function (s) {
    return s;
  };
  var bionicOn = typeof window !== 'undefined' && typeof window.__alloUseBionic === 'function' ? window.__alloUseBionic() : false;
  var bt = function (s) {
    return bionicOn && typeof s === 'string' && typeof window !== 'undefined' && typeof window.__alloBionicReact === 'function' ? window.__alloBionicReact(s) : s;
  };
  var renderFaqSentence = function (s) {
    if (typeof props.formatInteractiveText === 'function') {
      var rendered = formatInteractiveText(s, false);
      return typeof rendered === 'string' ? bt(rendered) : rendered;
    }
    return bt(s);
  };
  var prepState_state = React.useState({
    busy: false,
    done: 0,
    total: 0
  });
  var prepState = prepState_state[0];
  var setPrepState = prepState_state[1];
  var regenAudioKey_state = React.useState(null);
  var regenAudioKey = regenAudioKey_state[0];
  var setRegenAudioKey = regenAudioKey_state[1];
  var setAudioStatusTick = React.useState(0)[1];
  var audioNoticeState = React.useState('');
  var audioNotice = audioNoticeState[0],
    setAudioNotice = audioNoticeState[1];
  var audioRequestRef = React.useRef(null);
  var audioResourceId = String(generatedContent?.id || generatedContent?.resourceId || generatedContent?.__alloUnsavedTtsToken || 'unsaved');
  var audioSpeed = typeof voiceSpeed === 'number' && Number.isFinite(voiceSpeed) && voiceSpeed > 0 ? voiceSpeed : 1;
  var audioProfile = {
    voice: selectedVoice || typeof window !== 'undefined' && window.__alloSelectedVoice || 'Kore',
    language: effectiveLanguage,
    speed: audioSpeed,
    synthesisRate: audioSpeed,
    voiceResolverVersion: 2
  };
  (function () {
    try {
      var bcp = typeof window !== 'undefined' && typeof window.languageToTTSCode === 'function' ? window.languageToTTSCode(effectiveLanguage) : /^english$/i.test(String(effectiveLanguage || '')) ? 'en' : '';
      var code = String(bcp || '').trim().split(/[-_]/)[0].toLowerCase();
      if (code && typeof localStorage !== 'undefined') {
        var cfg = JSON.parse(localStorage.getItem('alloflow_ai_config') || '{}', function (k, v) {
          return k === '__proto__' || k === 'constructor' || k === 'prototype' ? undefined : v;
        }) || {};
        var explicit = cfg.piperOutputLanguages ? cfg.piperOutputLanguages[code] : undefined;
        if (typeof explicit === 'boolean' ? explicit : code !== 'en' && cfg.preferOfflineNonEnglishVoice === true) {
          audioProfile.voice = 'piper:' + code;
        }
      }
    } catch (_) {}
  })();
  var audioContext = JSON.stringify([audioResourceId, generatedContent?.data, audioProfile, typeof window !== 'undefined' ? window.__alloReadAloudProfileRevision : 0]);
  var audioEditingRef = React.useRef(false);
  audioEditingRef.current = !!isTeacherMode && !!isEditingFaq;
  var audioContextRef = React.useRef(audioContext);
  audioContextRef.current = audioContext;
  React.useEffect(function () {
    setExpandedSet(new Set());
    setLastRemovedFaq(null);
    setSearchQuery('');
    setStudyFilter('all');
    setShowSupportingText(false);
    setOpenSupportingSet(new Set((visibleFaqEntries || []).flatMap((entry, index) => entry.item?.openEvidence === true ? [index] : [])));
    setTryDrafts({});
    setCrisisNotice('');
    setCopiedAllFaq(false);
    if (copyAllTimerRef.current) {
      clearTimeout(copyAllTimerRef.current);
      copyAllTimerRef.current = null;
    }
    setStudyMarks(readStudyMarks(studyStorageKey));
  }, [studyStorageKey]);
  React.useEffect(function () {
    setPrepState({
      busy: false,
      done: 0,
      total: 0
    });
    setRegenAudioKey(null);
    setAudioNotice('');
    return function () {
      var request = audioRequestRef.current;
      audioRequestRef.current = null;
      if (request && request.controller) request.controller.abort();
    };
  }, [audioContext]);
  var isCurrentAudioRequest = function (request) {
    return audioRequestRef.current === request && audioContextRef.current === request.context && (request.kind !== 'sentence' || audioEditingRef.current);
  };
  React.useEffect(function () {
    if (audioEditingRef.current) return;
    var request = audioRequestRef.current;
    if (request?.kind === 'sentence') {
      audioRequestRef.current = null;
      request.controller?.abort();
      setRegenAudioKey(null);
      setAudioNotice('');
    }
  }, [isTeacherMode, isEditingFaq]);
  var audioStore = typeof window !== 'undefined' ? window.AlloModules?.KaraokeAudioStore?.current : null;
  React.useEffect(function () {
    if (typeof window === 'undefined') return undefined;
    var onAudioUpdate = function (event) {
      if (event?.detail?.resourceId != null && String(event.detail.resourceId) !== audioResourceId) return;
      setAudioStatusTick(function (n) {
        return n + 1;
      });
    };
    var events = ['alloflow:karaoke-audio-updated', 'alloflow:read-aloud-reconciled', 'alloflow:module-registry-changed', 'alloflow:tts-config-updated'];
    events.forEach(function (name) {
      window.addEventListener(name, onAudioUpdate);
    });
    var unsubscribe = audioStore?.subscribe?.(onAudioUpdate);
    return function () {
      events.forEach(function (name) {
        window.removeEventListener(name, onAudioUpdate);
      });
      if (typeof unsubscribe === 'function') unsubscribe();
    };
  }, [audioResourceId, audioStore]);
  var cleanSentenceForAudio = function (sentence) {
    try {
      var phaseK = window.AlloModules && window.AlloModules.PhaseKHelpers;
      if (phaseK && typeof phaseK.toSpokenText === 'function') {
        return phaseK.toSpokenText(sentence);
      }
    } catch (_) {}
    // Must mirror playSequence's textToSpeak cleaning (phase_k) — the store
    // key is derived from the cleaned sentence on BOTH sides, so a rule
    // present in one place but not the other orphans that sentence's audio.
    return String(sentence || '').replace(/\[([^\]]+)\]\([^\)]+\)/g, '$1').replace(/\[?⁽[⁰¹²³⁴⁵⁶⁷⁸⁹]+⁾\]?/g, '').replace(/\[Source\s+\d+\]/gi, '').replace(/\[\d+\]/g, '').replace(/^#{1,6}\s+/gm, '').replace(/\*\*/g, '').replace(/\*/g, '').replace(/__|_/g, '').replace(/~~/g, '').replace(/`/g, '').replace(/^>\s?/gm, '').replace(/^[-*+]\s/gm, '').replace(/^\d+\.\s/gm, '').replace(/\s+/g, ' ').trim();
  };
  // Match the host's canonical question/answer locators and splitter. The
  // occurrence count spans the entire FAQ, after spoken-text normalization.
  var getFaqAudioEntries = function () {
    var entries = [],
      occurrences = new Map();
    var data = Array.isArray(generatedContent?.data) ? generatedContent.data : [];
    data.forEach(function (faq, faqIndex) {
      if (!faq) return;
      ['question', 'answer'].forEach(function (field) {
        var part = faq[field];
        if (!part || String(part).trim().startsWith('|') || String(part).includes('\n|')) return;
        var KS = window.AlloModules?.KaraokeAudioStore;
        var sentences;
        try {
          if (typeof KS?.splitSentences === 'function') sentences = KS.splitSentences(part);
        } catch (_) {}
        if (!Array.isArray(sentences)) sentences = splitTextToSentences(String(part));
        sentences.forEach(function (sentence, sentenceIndex) {
          var text = cleanSentenceForAudio(sentence);
          if (!text) return;
          var occurrence = occurrences.get(text) || 0;
          occurrences.set(text, occurrence + 1);
          entries.push({
            text: text,
            occurrence: occurrence,
            segmentId: 'faq/' + faqIndex + '/' + field + '/' + sentenceIndex,
            scopeId: 'main',
            language: effectiveLanguage,
            faqIndex: faqIndex,
            field: field,
            sentenceIndex: sentenceIndex
          });
        });
      });
    });
    return entries;
  };
  var faqAudioEntries = getFaqAudioEntries();
  var inspectFaqAudioEntry = function (entry) {
    try {
      var inspected = window.__alloInspectReadAloudAudio?.(entry, 'reference', {
        occurrence: entry.occurrence,
        profile: audioProfile
      });
      var segment = inspected?.segment;
      // A text-only/old-host result cannot certify the intended occurrence.
      if (segment && String(segment.resourceId) === audioResourceId && segment.segmentId === entry.segmentId && segment.spokenText === entry.text && ['ready', 'stale', 'missing', 'corrupt'].includes(inspected.status)) return inspected;
    } catch (_) {}
    return {
      status: 'unverified',
      source: null
    };
  };
  var getFaqAudioSentences = function () {
    return faqAudioEntries.map(function (entry) {
      return entry.text;
    });
  };
  var isFaqAudioAiBlocked = function () {
    if (typeof window === 'undefined') return false;
    return window.__alloAiSecretsLocked === true || window.__alloStudentAiDisabled === true || window._alloQrBlocked === true;
  };
  var handlePrepareFaqAudio = async function () {
    if (audioRequestRef.current) return;
    if (isFaqAudioAiBlocked()) {
      setAudioNotice(label('faq.audio_ai_locked', 'AI audio generation is currently off or locked.'));
      return;
    }
    if (typeof window === 'undefined' || typeof window.__alloPrepareReadAloud !== 'function') {
      setAudioNotice(label('faq.audio_tools_loading', 'Audio tools are still loading. Please try again.'));
      return;
    }
    var sentences = getFaqAudioSentences();
    if (!sentences.length) return;
    var request = {
      context: audioContext,
      controller: typeof AbortController === 'function' ? new AbortController() : null
    };
    audioRequestRef.current = request;
    setAudioNotice('');
    setPrepState({
      busy: true,
      done: 0,
      total: sentences.length
    });
    try {
      var result = await window.__alloPrepareReadAloud(sentences, function (done, total) {
        if (isCurrentAudioRequest(request)) setPrepState({
          busy: true,
          done: done,
          total: total || sentences.length
        });
      }, {
        signal: request.controller && request.controller.signal,
        entries: faqAudioEntries,
        profile: audioProfile
      });
      if (!isCurrentAudioRequest(request)) return;
      if (request.controller && request.controller.signal.aborted) {
        setAudioNotice(label('faq.audio_save_stopped', 'Audio saving stopped. Save TTS again to finish any missing clips.'));
      } else if (result && result.remaining) {
        setAudioNotice(label('faq.audio_save_incomplete', 'Some audio clips are still missing. Save TTS again to retry.'));
      } else if (result && result.ok) {
        setAudioNotice(label('faq.audio_saved', 'Audio is saved for all FAQ sentences.'));
      }
      setAudioStatusTick(function (n) {
        return n + 1;
      });
    } catch (_) {
      if (isCurrentAudioRequest(request)) setAudioNotice(label(request.controller && request.controller.signal.aborted ? 'faq.audio_save_stopped' : 'faq.audio_save_failed', request.controller && request.controller.signal.aborted ? 'Audio saving stopped. Save TTS again to finish any missing clips.' : 'Audio could not be saved. Please try again.'));
    } finally {
      if (isCurrentAudioRequest(request)) {
        audioRequestRef.current = null;
        setPrepState({
          busy: false,
          done: 0,
          total: 0
        });
      }
    }
  };
  var handleRegenerateFaqAudioSentence = async function (entry) {
    if (!entry || audioRequestRef.current || !audioEditingRef.current) return;
    if (isFaqAudioAiBlocked()) {
      setAudioNotice(label('faq.audio_ai_locked', 'AI audio generation is currently off or locked.'));
      return;
    }
    if (typeof window === 'undefined' || typeof window.__alloRegenerateSentenceAudio !== 'function' || inspectFaqAudioEntry(entry).status === 'unverified') {
      setAudioNotice(label('faq.audio_tools_loading', 'Audio tools are still loading. Please try again.'));
      return;
    }
    var request = {
      context: audioContext,
      kind: 'sentence',
      controller: typeof AbortController === 'function' ? new AbortController() : null
    };
    audioRequestRef.current = request;
    setRegenAudioKey(entry.segmentId);
    setAudioNotice('');
    try {
      var url = await window.__alloRegenerateSentenceAudio(entry, {
        occurrence: entry.occurrence,
        profile: audioProfile,
        signal: request.controller && request.controller.signal
      });
      if (!url) throw new Error('No audio returned');
      if (isCurrentAudioRequest(request)) {
        setAudioStatusTick(function (n) {
          return n + 1;
        });
        setAudioNotice(label('faq.audio_sentence_saved', 'Sentence audio saved.'));
      }
    } catch (_) {
      if (isCurrentAudioRequest(request)) setAudioNotice(label('faq.audio_sentence_failed', 'Sentence audio could not be generated. Please try again.'));
    } finally {
      if (isCurrentAudioRequest(request)) {
        audioRequestRef.current = null;
        setRegenAudioKey(null);
      }
    }
  };
  var renderFaqEditAudioTools = function (faqIndex, field) {
    if (!isTeacherMode || !isEditingFaq) return null;
    var entries = faqAudioEntries.filter(function (entry) {
      return entry.faqIndex === faqIndex && entry.field === field;
    });
    if (!entries.length) return null;
    var rows = entries.map(function (entry) {
      return {
        entry: entry,
        inspection: inspectFaqAudioEntry(entry)
      };
    });
    var summary = rows.reduce(function (result, row) {
      result[row.inspection.status] += 1;
      return result;
    }, {
      total: rows.length,
      ready: 0,
      stale: 0,
      missing: 0,
      corrupt: 0,
      unverified: 0
    });
    var fieldName = label('faq.audio_' + field, field === 'question' ? 'question' : 'answer');
    var groupName = label('faq.audio_item', 'FAQ') + ' ' + (faqIndex + 1) + ', ' + fieldName;
    var summaryText = summary.unverified ? label('faq.audio_unverified', 'Playback readiness not verified') : 'TTS ' + summary.ready + '/' + summary.total + ' ' + label('faq.audio_ready', 'ready to play') + (summary.stale ? '; ' + summary.stale + ' ' + label('faq.audio_stale', 'settings changed') : '') + (summary.corrupt ? '; ' + summary.corrupt + ' ' + label('faq.audio_corrupt', 'need repair') : '');
    return /*#__PURE__*/React.createElement("div", {
      role: "group",
      "aria-label": groupName + ' ' + label('faq.audio_group', 'audio'),
      "data-faq-audio-group": faqIndex + '/' + field,
      className: "flex min-w-0 max-w-full flex-wrap gap-1.5 pt-1"
    }, /*#__PURE__*/React.createElement("div", {
      className: "w-full min-w-0 flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-cyan-700"
    }, /*#__PURE__*/React.createElement("span", null, summaryText), /*#__PURE__*/React.createElement("span", {
      className: "text-slate-600 font-semibold"
    }, label('faq.audio_regenerate_hint', 'Select a sentence to regenerate audio'))), rows.map(function (row) {
      var entry = row.entry,
        status = row.inspection.status;
      var busy = regenAudioKey === entry.segmentId;
      var unavailable = !!regenAudioKey || prepState.busy || status === 'unverified' || typeof window.__alloRegenerateSentenceAudio !== 'function';
      var statusText = status === 'ready' ? label('faq.audio_ready', 'ready to play') : status === 'stale' ? label('faq.audio_settings_changed', 'stored audio; settings changed') : status === 'corrupt' ? label('faq.audio_repair', 'audio needs repair') : status === 'missing' ? label('faq.audio_missing', 'audio missing') : label('faq.audio_unverified', 'playback readiness not verified');
      var actionText = String(row.inspection.source || '').startsWith('human') ? label('faq.audio_replace_recording', 'Replace recording with generated audio') : label('faq.audio_regenerate', 'Regenerate audio');
      var name = groupName + ', ' + label('faq.audio_sentence', 'sentence') + ' ' + (entry.sentenceIndex + 1) + '. ' + statusText + '. ' + actionText + '.';
      return /*#__PURE__*/React.createElement("button", {
        key: entry.segmentId,
        type: "button",
        "data-faq-audio-entry": entry.segmentId,
        "data-audio-status": status,
        onClick: () => {
          if (!unavailable) handleRegenerateFaqAudioSentence(entry);
        },
        "aria-disabled": unavailable,
        "aria-busy": busy,
        className: 'min-h-11 min-w-11 max-w-full inline-flex items-center justify-center gap-1 px-2 py-1 rounded-md text-xs font-bold border aria-disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 transition-colors motion-reduce:transition-none ' + (status === 'ready' ? 'bg-emerald-50 text-emerald-900 border-emerald-200 hover:bg-emerald-100' : status === 'stale' || status === 'corrupt' ? 'bg-amber-50 text-amber-900 border-amber-200 hover:bg-amber-100' : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'),
        title: name + ' ' + entry.text.slice(0, 90),
        "aria-label": name
      }, busy ? /*#__PURE__*/React.createElement(RefreshCw, {
        size: 12,
        "aria-hidden": "true",
        className: "animate-spin motion-reduce:animate-none"
      }) : status === 'ready' ? /*#__PURE__*/React.createElement(CheckCircle2, {
        size: 12,
        "aria-hidden": "true"
      }) : status === 'stale' || status === 'corrupt' ? /*#__PURE__*/React.createElement(RefreshCw, {
        size: 12,
        "aria-hidden": "true"
      }) : /*#__PURE__*/React.createElement(Volume2, {
        size: 12,
        "aria-hidden": "true"
      }), /*#__PURE__*/React.createElement("span", null, entry.sentenceIndex + 1));
    }), (summary.unverified > 0 || typeof window.__alloRegenerateSentenceAudio !== 'function') && /*#__PURE__*/React.createElement("p", {
      className: "w-full text-xs text-slate-600"
    }, label('faq.audio_identity_loading', 'Sentence audio tools are not ready. Try again after they finish loading.')));
  };
  var rawFaqItems = Array.isArray(generatedContent?.data) ? generatedContent.data : [];
  var visibleFaqEntries = [];
  rawFaqItems.forEach(function (item, rawIdx) {
    if (isTeacherMode || isEditingFaq || item && item.isSelected !== false && item.selected !== false) {
      visibleFaqEntries.push({
        item: item,
        rawIdx: rawIdx
      });
    }
  });
  var faqItems = visibleFaqEntries.map(function (entry) {
    return entry.item;
  });
  var faqSignature = JSON.stringify(faqItems);
  var canMutateFaqList = typeof handleFaqChange === 'function' && !!handleFaqChange.supportsList;
  var faqRootRef = React.useRef(null);
  React.useEffect(function () {
    if (lastRemovedFaq && lastRemovedFaq.after !== faqSignature) setLastRemovedFaq(null);
  }, [faqSignature, lastRemovedFaq]);
  React.useEffect(function () {
    if (!isPlaying || playingContentId !== 'faq-active') return;
    var idx = playbackState && typeof playbackState.currentIdx === 'number' ? playbackState.currentIdx : -1;
    if (!Number.isInteger(idx) || idx < 0) return;
    var root = faqRootRef.current;
    if (!root || typeof document === 'undefined') return;
    var focused = document.activeElement;
    if (!focused || !root.contains(focused) || focused.getAttribute('data-faq-sentence') !== 'true') return;
    var activeEl = root.querySelector('#sentence-' + idx);
    if (activeEl && activeEl !== focused && typeof activeEl.focus === 'function') {
      try {
        activeEl.focus({
          preventScroll: true
        });
      } catch (_) {}
    }
  }, [isPlaying, playingContentId, playbackState?.currentIdx]);
  var replaceFaqList = function (nextList, removedMeta) {
    if (!canMutateFaqList) return;
    handleFaqChange('__list__', null, nextList);
    setLastRemovedFaq(removedMeta || null);
  };
  var handleAddFaqItem = function () {
    if (!canMutateFaqList) return;
    var nextIdx = faqItems.length;
    var blank = leveledTextLanguage !== 'English' ? {
      question: '',
      answer: '',
      question_en: '',
      answer_en: ''
    } : {
      question: '',
      answer: ''
    };
    replaceFaqList(faqItems.concat([blank]), null);
    announceFaq(label('faq.added_sr', 'Added new question.'));
    if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
      window.requestAnimationFrame(function () {
        var inputs = faqRootRef.current?.querySelectorAll('[data-faq-edit-question]');
        (inputs?.[nextIdx] || inputs?.[inputs.length - 1])?.focus();
      });
    }
  };
  var handleRemoveFaqItem = function (idx) {
    if (!canMutateFaqList || idx < 0 || idx >= faqItems.length) return;
    var item = faqItems[idx];
    var nextList = faqItems.filter(function (_, i) {
      return i !== idx;
    });
    replaceFaqList(nextList, {
      item: item,
      index: idx,
      after: JSON.stringify(nextList)
    });
    announceFaq(label('faq.removed_sr', 'Removed question.'));
    if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
      window.requestAnimationFrame(function () {
        var root = faqRootRef.current;
        if (!root) return;
        var undoBtn = root.querySelector('[data-faq-undo]');
        if (undoBtn) {
          undoBtn.focus();
          return;
        }
        var inputs = root.querySelectorAll('[data-faq-edit-question]');
        (inputs[Math.min(idx, inputs.length - 1)] || root.querySelector('[data-faq-add-first]') || root.querySelector('[data-faq-add]'))?.focus();
      });
    }
  };
  var handleMoveFaqItem = function (idx, delta) {
    if (!canMutateFaqList) return;
    var target = idx + delta;
    if (idx < 0 || idx >= faqItems.length || target < 0 || target >= faqItems.length) return;
    var nextList = faqItems.slice();
    var moved = nextList[idx];
    nextList[idx] = nextList[target];
    nextList[target] = moved;
    replaceFaqList(nextList, null);
    announceFaq(label('faq.moved_sr', 'Moved question {from} to position {to}.').replace('{from}', String(idx + 1)).replace('{to}', String(target + 1)));
  };
  var handleUndoRemoveFaq = function () {
    if (!canMutateFaqList || !lastRemovedFaq || lastRemovedFaq.after !== faqSignature) return;
    var nextList = faqItems.slice();
    var insertAt = Math.min(Math.max(0, lastRemovedFaq.index), nextList.length);
    nextList.splice(insertAt, 0, lastRemovedFaq.item);
    replaceFaqList(nextList, null);
    announceFaq(label('faq.restored_sr', 'Restored removed question.'));
    if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
      window.requestAnimationFrame(function () {
        var inputs = faqRootRef.current?.querySelectorAll('[data-faq-edit-question]');
        (inputs?.[insertAt] || inputs?.[inputs.length - 1])?.focus();
      });
    }
  };
  var handleFaqHorizontalGroupKey = function (e, selector) {
    if (e.defaultPrevented || e.isComposing || e.nativeEvent && e.nativeEvent.isComposing || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft' && e.key !== 'Home' && e.key !== 'End') return;
    var btns = Array.from(e.currentTarget.querySelectorAll(selector)).filter(function (b) {
      return !b.disabled;
    });
    var cur = btns.indexOf(e.target);
    if (cur < 0 || btns.length < 2) return;
    var rtl = false;
    try {
      rtl = getComputedStyle(e.currentTarget).direction === 'rtl';
    } catch (_) {
      rtl = false;
    }
    var nextIdx = e.key === 'Home' ? 0 : e.key === 'End' ? btns.length - 1 : (cur + (e.key === 'ArrowRight' ? 1 : -1) * (rtl ? -1 : 1) + btns.length) % btns.length;
    e.preventDefault();
    btns[nextIdx]?.focus();
  };
  // PASS 1: precompute sentence index ranges over rawFaqItems (matching
  // handleSpeak's unfiltered 'faq-active' queue) and project them onto
  // visibleFaqEntries so deselecting an earlier FAQ never shifts later audio.
  var rawRangeStart = [];
  var rawRangeEnd = [];
  var _sCount = 0;
  rawFaqItems.forEach(function (faq, rawIdx) {
    rawRangeStart[rawIdx] = _sCount;
    var qN = faq && faq.question ? splitTextToSentences(faq.question).filter(function (s) {
      return s && s.trim().length > 0;
    }).length : 0;
    var aN = faq && faq.answer ? splitTextToSentences(faq.answer).filter(function (s) {
      return s && s.trim().length > 0;
    }).length : 0;
    _sCount += qN + aN;
    rawRangeEnd[rawIdx] = _sCount;
  });
  var rangeStart = visibleFaqEntries.map(function (entry) {
    return rawRangeStart[entry.rawIdx];
  });
  var rangeEnd = visibleFaqEntries.map(function (entry) {
    return rawRangeEnd[entry.rawIdx];
  });
  var currentlyReadingFaqIdx = -1;
  if (isPlaying && playingContentId === 'faq-active' && playbackState && typeof playbackState.currentIdx === 'number') {
    for (var ri = 0; ri < rangeStart.length; ri++) {
      if (playbackState.currentIdx >= rangeStart[ri] && playbackState.currentIdx < rangeEnd[ri]) {
        currentlyReadingFaqIdx = ri;
        break;
      }
    }
  }
  // TTS auto-expand: when the reader reaches a new FAQ, persist that index
  // into the expanded set so the answer stays visible. Top-level hook (rules of hooks).
  React.useEffect(function () {
    if (currentlyReadingFaqIdx >= 0) {
      setExpandedSet(function (prev) {
        if (prev.has(currentlyReadingFaqIdx)) return prev;
        var next = new Set(prev);
        next.add(currentlyReadingFaqIdx);
        return next;
      });
    }
  }, [currentlyReadingFaqIdx]);
  var faqQuestionName = function (faq) {
    return String(faq && faq.question || '').replace(/[*_`#>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 160);
  };
  var normalizedQuery = !isEditingFaq ? String(searchQuery || '').trim().toLowerCase() : '';
  var gotItCount = faqItems.reduce(function (n, _, i) {
    return n + (studyMarks[i] === 'got-it' ? 1 : 0);
  }, 0);
  var reviewCount = faqItems.reduce(function (n, _, i) {
    return n + (studyMarks[i] === 'review' ? 1 : 0);
  }, 0);
  var reviewedCount = gotItCount + reviewCount;
  var filteredFaqEntries = faqItems.map(function (faq, idx) {
    return {
      faq: faq,
      idx: idx
    };
  }).filter(function (entry) {
    if (isEditingFaq) return true;
    if (studyMode && studyFilter === 'got-it' && studyMarks[entry.idx] !== 'got-it') return false;
    if (studyMode && studyFilter === 'review' && studyMarks[entry.idx] !== 'review') return false;
    if (normalizedQuery) {
      var hay = [entry.faq?.question, entry.faq?.answer, entry.faq?.question_en, entry.faq?.answer_en, entry.faq?.evidence, entry.faq?.quote, entry.faq?.sourceRef].filter(Boolean).join(' ').toLowerCase();
      if (hay.indexOf(normalizedQuery) === -1) return false;
    }
    return true;
  });
  var allDisplayedExpanded = filteredFaqEntries.length > 0 && filteredFaqEntries.every(function (entry) {
    return expandedSet.has(entry.idx);
  });
  var isFaqAudioPlaying = !!(isPlaying && playingContentId === 'faq-active');
  var stopFaqPlayback = function () {
    if (audioRef && audioRef.current && typeof audioRef.current.pause === 'function') audioRef.current.pause();
    if (playbackSessionRef) playbackSessionRef.current = null;
    if (typeof window !== 'undefined' && window.AlloSpeechPlayer && typeof window.AlloSpeechPlayer.stop === 'function') window.AlloSpeechPlayer.stop();
    if (typeof window !== 'undefined' && window.speechSynthesis) window.speechSynthesis.cancel();
    if (typeof setIsPlaying === 'function') setIsPlaying(false);
    if (typeof setPlayingContentId === 'function') setPlayingContentId(null);
  };
  var handleCopyAllFaq = function () {
    var sourceEntries = filteredFaqEntries.length > 0 ? filteredFaqEntries : faqItems;
    var full = faqBuildPlainText(sourceEntries, generatedContent?.title || '');
    if (!full) return;
    var onAllCopied = function () {
      if (!faqMountedRef.current) return;
      setCopiedAllFaq(true);
      announceFaq(label('faq.copied_all_sr', 'Copied all questions and answers to clipboard.'));
      if (typeof props.addToast === 'function') {
        try {
          props.addToast(label('faq.copied_all_toast', 'Copied Q&A to clipboard.'), 'success');
        } catch (_) {}
      }
      if (copyAllTimerRef.current) clearTimeout(copyAllTimerRef.current);
      copyAllTimerRef.current = setTimeout(function () {
        copyAllTimerRef.current = null;
        if (faqMountedRef.current) setCopiedAllFaq(false);
      }, 2000);
    };
    var execCopyAll = function () {
      var ta = null;
      try {
        if (typeof document !== 'undefined' && document.body) {
          ta = document.createElement('textarea');
          ta.value = full;
          ta.setAttribute('readonly', '');
          ta.setAttribute('aria-hidden', 'true');
          ta.style.cssText = 'position:fixed;left:-9999px;top:-9999px;opacity:0;pointer-events:none';
          document.body.appendChild(ta);
          ta.select();
          if (typeof document.execCommand === 'function' && document.execCommand('copy')) onAllCopied();
        }
      } catch (_) {} finally {
        try {
          if (ta && ta.parentNode) ta.parentNode.removeChild(ta);
        } catch (_) {}
      }
    };
    var navCopyAll = function () {
      if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        Promise.resolve(navigator.clipboard.writeText(full)).then(onAllCopied).catch(execCopyAll);
      } else {
        execCopyAll();
      }
    };
    if (typeof window !== 'undefined' && typeof window.alloCopyText === 'function') {
      Promise.resolve(window.alloCopyText(full)).then(function (ok) {
        if (ok) {
          onAllCopied();
          return;
        }
        navCopyAll();
      }).catch(navCopyAll);
    } else {
      navCopyAll();
    }
  };
  var handlePlayAllFaq = function (e) {
    if (e && typeof e.stopPropagation === 'function') e.stopPropagation();
    if (isFaqAudioPlaying) {
      stopFaqPlayback();
      return;
    }
    if (typeof handleSpeak !== 'function' || !filteredFaqEntries.length) return;
    var firstEntry = filteredFaqEntries[0];
    var firstFaq = firstEntry ? firstEntry.faq || {} : {};
    var firstSentences = splitTextToSentences(firstFaq.question || '').filter(function (s) {
      return s && s.trim().length > 0;
    });
    if (!firstSentences.length) firstSentences = splitTextToSentences(firstFaq.answer || '').filter(function (s) {
      return s && s.trim().length > 0;
    });
    if (!firstSentences.length) return;
    handleSpeak(firstSentences[0], 'faq-active', rangeStart[firstEntry.idx] || 0);
  };
  _ensureFaqViewA11yCss();
  var hasFaqTranslations = faqItems.some(function (item) {
    return item && (typeof item.question_en === 'string' && item.question_en.trim() || typeof item.answer_en === 'string' && item.answer_en.trim());
  });
  var hideFaqTranslationsForStudents = generatedContent?.config?.deliverySettings?.hideTranslations === true || generatedContent?.deliverySettings?.hideTranslations === true;
  var faqTranslationsLocked = hideFaqTranslationsForStudents && !isTeacherMode;
  var faqResourceId = String(generatedContent?.id || '');
  var effectiveHideFaqTranslations = !isEditingFaq && (faqTranslationsLocked || (translationChoice && translationChoice.id === faqResourceId && translationChoice.setting === hideFaqTranslationsForStudents ? translationChoice.hidden : hideFaqTranslationsForStudents));
  var canToggleFaqTranslations = !isEditingFaq && !faqTranslationsLocked && hasFaqTranslations;
  var faqSourceText = faqResolveSourceText(props, generatedContent);
  var hasAnySupportingSource = Boolean(faqSourceText) || faqItems.some(function (item) {
    return Boolean(item && (item.supportingText || item.supportingPassage || item.evidence || item.quote || item.sourceRef));
  });
  var toggleCardSupportingText = function (idx) {
    setOpenSupportingSet(function (prev) {
      var next = new Set(prev);
      if (next.has(idx)) next.delete(idx);else next.add(idx);
      return next;
    });
  };
  return /*#__PURE__*/React.createElement("div", {
    ref: faqRootRef,
    "data-faq-view": true,
    className: "space-y-6"
  }, isTeacherMode && !isEditingFaq && props.adjustmentPanel, /*#__PURE__*/React.createElement("span", {
    className: "sr-only",
    role: "status",
    "aria-live": "polite",
    "aria-atomic": "true"
  }, faqActionNotice), crisisNotice && /*#__PURE__*/React.createElement("div", {
    role: "alert",
    "data-faq-crisis-notice": true,
    className: "rounded-lg border-2 border-rose-500 bg-rose-50 p-3 text-sm font-semibold text-rose-900"
  }, crisisNotice), audioNotice && /*#__PURE__*/React.createElement("p", {
    role: "status",
    "aria-live": "polite",
    "aria-atomic": "true",
    className: "rounded-lg border border-cyan-200 bg-cyan-50 p-3 text-sm text-cyan-900"
  }, audioNotice), isPlaying && playingContentId === 'faq-active' && /*#__PURE__*/React.createElement("div", {
    className: "no-print print:hidden sticky top-0 z-20 bg-white/95 backdrop-blur shadow-sm rounded-lg p-3 mb-4 border border-cyan-100 flex items-center justify-between animate-in motion-reduce:animate-none fade-in slide-in-from-top-2",
    "aria-busy": isGeneratingAudio
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex items-center gap-3",
    role: "status",
    "aria-live": "polite",
    "aria-atomic": "true",
    "aria-busy": isGeneratingAudio
  }, isGeneratingAudio ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(RefreshCw, {
    size: 15,
    className: "animate-spin motion-reduce:animate-none text-cyan-600 shrink-0",
    "aria-hidden": "true"
  }), /*#__PURE__*/React.createElement("span", {
    className: "text-sm font-medium text-cyan-800"
  }, label('faq.audio_loading', 'Loading FAQ audio...'))) : /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    className: "h-2 w-2 rounded-full bg-cyan-500 animate-pulse motion-reduce:animate-none",
    "aria-hidden": "true"
  }), /*#__PURE__*/React.createElement("span", {
    className: "text-sm font-medium text-cyan-800"
  }, label('faq.audio_reading', 'Reading FAQ...')))), /*#__PURE__*/React.createElement("div", {
    className: "flex items-center gap-4"
  }, /*#__PURE__*/React.createElement("div", {
    className: "min-h-11 flex items-center gap-2 bg-slate-100 rounded-full px-3 py-1"
  }, /*#__PURE__*/React.createElement("span", {
    className: "text-xs uppercase font-bold text-slate-700"
  }, label('common.speed', 'Speed')), /*#__PURE__*/React.createElement("input", {
    "aria-label": t('common.speed') || 'Speed',
    type: "range",
    min: "0.5",
    max: "2",
    step: "0.1",
    value: voiceSpeed,
    "aria-valuetext": voiceSpeed + '×',
    onChange: e => {
      if (typeof setVoiceSpeed === 'function') setVoiceSpeed(parseFloat(e.target.value));
    },
    className: "w-16 min-h-11 bg-transparent rounded-lg cursor-pointer accent-cyan-600"
  }), /*#__PURE__*/React.createElement("span", {
    "data-faq-speed-value": "true",
    className: "text-xs font-bold text-slate-700 tabular-nums min-w-[2.5em] text-end"
  }, Number(voiceSpeed || 1).toFixed(1), "×")), /*#__PURE__*/React.createElement("button", {
    type: "button",
    "aria-label": t('common.stop') || 'Stop',
    onClick: e => {
      e.stopPropagation();
      stopFaqPlayback();
    },
    className: "min-h-11 min-w-11 inline-flex items-center justify-center p-1.5 hover:bg-rose-100 text-rose-800 rounded-md transition-colors motion-reduce:transition-none",
    title: t('common.stop') || 'Stop'
  }, /*#__PURE__*/React.createElement("span", {
    className: "font-bold text-xs uppercase px-1"
  }, label('common.stop', 'Stop'))))), isTeacherMode && /*#__PURE__*/React.createElement("div", {
    className: "no-print print:hidden bg-cyan-50 p-4 rounded-lg border border-cyan-100 mb-6 flex justify-between items-center flex-wrap gap-4",
    "data-help-key": "faq_goal_panel"
  }, /*#__PURE__*/React.createElement("p", {
    className: "text-sm text-cyan-800 max-w-xl"
  }, /*#__PURE__*/React.createElement("strong", null, label('faq.udl_goal_label', 'UDL Goal:')), " ", label('faq.udl_goal_desc', 'Clarifying language and symbols. FAQs help anticipate misconceptions and provide quick reference.')), isTeacherMode && /*#__PURE__*/React.createElement("div", {
    className: "flex items-center gap-2 flex-wrap"
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: function () {
      if (prepState.busy) {
        var request = audioRequestRef.current;
        if (request && request.controller) request.controller.abort();
        if (typeof window !== 'undefined') window.__alloPrepareReadAloudCancel = true;
        return;
      }
      handlePrepareFaqAudio();
    },
    disabled: !!regenAudioKey,
    "aria-busy": prepState.busy,
    className: "min-h-11 flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold bg-white text-cyan-700 border border-cyan-200 hover:bg-cyan-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-600 transition-all motion-reduce:transition-none shadow-sm",
    title: prepState.busy ? label('common.stop', 'Stop') : label('faq.save_audio', 'Save audio'),
    "aria-label": prepState.busy ? label('faq.stop_saving_audio', 'Stop saving audio') : label('faq.save_audio', 'Save audio')
  }, prepState.busy ? /*#__PURE__*/React.createElement(RefreshCw, {
    size: 14,
    "aria-hidden": "true",
    className: "animate-spin motion-reduce:animate-none"
  }) : /*#__PURE__*/React.createElement(Volume2, {
    size: 14,
    "aria-hidden": "true"
  }), prepState.busy ? `${prepState.done}/${prepState.total || '...'} ✕` : label('faq.save_audio', 'Save audio')), isEditingFaq && canMutateFaqList && /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-faq-add": true,
    onClick: handleAddFaqItem,
    className: "min-h-11 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-white text-cyan-800 border border-cyan-300 hover:bg-cyan-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-600 transition-colors motion-reduce:transition-none shadow-sm"
  }, /*#__PURE__*/React.createElement(Plus, {
    size: 14,
    "aria-hidden": "true"
  }), t('faq.add_question') || 'Add question'), isEditingFaq && canMutateFaqList && lastRemovedFaq && lastRemovedFaq.after === faqSignature && /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-faq-undo": true,
    onClick: handleUndoRemoveFaq,
    className: "min-h-11 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-amber-50 text-amber-900 border border-amber-300 hover:bg-amber-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 transition-colors motion-reduce:transition-none shadow-sm"
  }, /*#__PURE__*/React.createElement(Undo2, {
    size: 14,
    "aria-hidden": "true"
  }), t('faq.undo_remove') || 'Undo remove'), /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: () => {
      if (typeof handleToggleIsEditingFaq === 'function') handleToggleIsEditingFaq();
    },
    "data-help-key": "faq_edit_toggle",
    className: `min-h-11 flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold transition-all motion-reduce:transition-none shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-600 ${isEditingFaq ? 'bg-cyan-700 text-white hover:bg-cyan-700' : 'bg-white text-cyan-700 border border-cyan-200 hover:bg-cyan-50'}`
  }, isEditingFaq ? /*#__PURE__*/React.createElement(CheckCircle2, {
    size: 14,
    "aria-hidden": "true"
  }) : /*#__PURE__*/React.createElement(Pencil, {
    size: 14,
    "aria-hidden": "true"
  }), isEditingFaq ? t('common.done_editing') || 'Done Editing' : t('faq.edit') || 'Edit FAQ'))),
  // Show all / Hide all + Play all + Self-Check & Search controls (only when not editing — teacher needs everything visible to edit)
  !isEditingFaq && faqItems.length > 0 && /*#__PURE__*/React.createElement("div", {
    className: "no-print print:hidden space-y-2 mb-2"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex flex-wrap items-center gap-2"
  }, filteredFaqEntries.length > 0 && /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-faq-play-all": true,
    "aria-pressed": isFaqAudioPlaying,
    title: isFaqAudioPlaying ? label('common.stop', 'Stop reading') : label('faq.play_all_tip', 'Read every visible question and answer aloud in order'),
    onClick: handlePlayAllFaq,
    className: `min-h-11 inline-flex items-center gap-1.5 px-3 py-1 text-xs font-bold rounded-full border transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-600 ${isFaqAudioPlaying ? 'bg-rose-50 text-rose-800 border-rose-300 hover:bg-rose-100' : 'bg-cyan-700 text-white border-cyan-700 hover:bg-cyan-800'}`
  }, /*#__PURE__*/React.createElement(Volume2, {
    size: 14,
    "aria-hidden": "true"
  }), isFaqAudioPlaying ? label('common.stop', 'Stop') : label('faq.play_all', 'Play all')), allDisplayedExpanded ? /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-faq-toggle-all": true,
    onClick: collapseAll,
    className: "min-h-11 px-3 py-1 text-xs font-semibold bg-white text-slate-600 border border-slate-300 rounded-full hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-600 transition-colors motion-reduce:transition-none"
  }, /*#__PURE__*/React.createElement("span", {
    "aria-hidden": "true"
  }, "▸ "), label('faq.hide_all', 'Hide all')) : /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-faq-toggle-all": true,
    onClick: expandAll,
    className: "min-h-11 px-3 py-1 text-xs font-semibold bg-cyan-50 text-cyan-800 border border-cyan-200 rounded-full hover:bg-cyan-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-600 transition-colors motion-reduce:transition-none"
  }, /*#__PURE__*/React.createElement("span", {
    "aria-hidden": "true"
  }, "▾ "), label('faq.show_all', 'Show all')), hasAnySupportingSource && /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-faq-supporting-toggle": true,
    "data-help-key": "faq_supporting_text_toggle",
    "aria-pressed": showSupportingText,
    title: showSupportingText ? label('faq.hide_supporting_tip', 'Hide supporting source passages on expanded answers') : label('faq.show_supporting_tip', 'Show source passages supporting each expanded answer'),
    onClick: function () {
      setShowSupportingText(function (prev) {
        var next = !prev;
        if (!next) setOpenSupportingSet(new Set());
        announceFaq(next ? label('faq.supporting_shown_sr', 'Supporting text enabled for expanded answers.') : label('faq.supporting_hidden_sr', 'Supporting text hidden.'));
        return next;
      });
    },
    className: `min-h-11 px-3 py-1 text-xs font-bold rounded-full border transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-600 ${showSupportingText ? 'bg-cyan-700 text-white border-cyan-700 hover:bg-cyan-800' : 'bg-white text-cyan-800 border-cyan-300 hover:bg-cyan-50'}`
  }, /*#__PURE__*/React.createElement("span", {
    "aria-hidden": "true"
  }, "📎 "), showSupportingText ? label('faq.hide_supporting_text', 'Hide supporting text') : label('faq.show_supporting_text', 'Show supporting text')), /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-faq-study-mode": true,
    "data-faq-self-test": "true",
    "aria-pressed": studyMode,
    title: studyMode ? label('faq.study_mode_off_tip', 'Exit Self-Check Mode to browse questions normally') : label('faq.study_mode_tip', 'Hide answers so you can recall them first, then mark Got it or Review again'),
    onClick: function () {
      setStudyMode(function (prev) {
        var next = !prev;
        if (next) {
          setExpandedSet(new Set());
        } else {
          setStudyFilter('all');
        }
        announceFaq(next ? label('faq.study_mode_on_sr', 'Self-test mode on. Answers are hidden until revealed.') : label('faq.study_mode_off_sr', 'Self-test mode off.'));
        return next;
      });
    },
    className: `min-h-11 px-3 py-1 text-xs font-bold rounded-full border transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-600 ${studyMode ? 'bg-indigo-700 text-white border-indigo-700 hover:bg-indigo-800' : 'bg-white text-indigo-800 border-indigo-300 hover:bg-indigo-50'}`
  }, /*#__PURE__*/React.createElement("span", {
    "aria-hidden": "true"
  }, studyMode ? '✓ ' : '🧠 '), studyMode ? label('faq.study_mode_on', 'Self-Check On') : label('faq.study_mode', 'Self-Check Mode')), /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-faq-copy": "true",
    disabled: filteredFaqEntries.length === 0,
    title: label('faq.copy_all_tip', 'Copy visible questions and answers as plain text'),
    onClick: handleCopyAllFaq,
    className: "min-h-11 inline-flex items-center gap-1.5 px-3 py-1 text-xs font-bold rounded-full border border-slate-300 bg-white text-slate-800 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-600"
  }, copiedAllFaq ? /*#__PURE__*/React.createElement("span", {
    "aria-hidden": "true"
  }, "✓") : /*#__PURE__*/React.createElement(Copy, {
    size: 14,
    "aria-hidden": "true"
  }), ' ', copiedAllFaq ? label('common.copied_short', 'Copied') : label('faq.copy_qa', 'Copy Q&A')), isTeacherMode && !isEditingFaq && hideFaqTranslationsForStudents && /*#__PURE__*/React.createElement("span", {
    "data-faq-translations-locked": "true",
    className: "inline-flex items-center gap-1 rounded-full border border-violet-300 bg-violet-50 px-2.5 py-1 text-xs font-bold text-violet-900"
  }, label('quiz.ui.translations_hidden_from_students', 'Translations hidden from students')), canToggleFaqTranslations && /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-faq-translation-toggle": effectiveHideFaqTranslations ? 'hidden' : 'shown',
    onClick: function () {
      setTranslationChoice({
        id: faqResourceId,
        setting: hideFaqTranslationsForStudents,
        hidden: !effectiveHideFaqTranslations
      });
    },
    className: "no-print min-h-11 inline-flex items-center gap-1.5 px-3 py-1 text-xs font-bold rounded-full border border-indigo-300 bg-white text-indigo-800 hover:bg-indigo-50 transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-600"
  }, /*#__PURE__*/React.createElement(Languages, {
    size: 14,
    "aria-hidden": "true"
  }), effectiveHideFaqTranslations ? label('quiz.show_translations', 'Show translations') : label('quiz.hide_translations', 'Hide translations')), /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-faq-download-study": "true",
    disabled: typeof document === 'undefined' || typeof document.createElement !== 'function' || typeof Blob !== 'function' || typeof URL === 'undefined' || typeof URL.createObjectURL !== 'function',
    title: studyMode ? label('faq.download_self_check_tip', 'Download spoiler-free Self-Check study HTML') : label('faq.download_study_tip', 'Download offline-safe FAQ study sheet HTML'),
    onClick: function () {
      try {
        var activeTheme = typeof document !== 'undefined' && document.documentElement ? typeof window !== 'undefined' && window.__alloActiveReadingTheme && window.__alloActiveReadingTheme() || document.documentElement.getAttribute('data-reading-theme') || (document.documentElement.classList.contains('theme-contrast') ? 'highContrast' : document.documentElement.classList.contains('theme-dark') || document.documentElement.classList.contains('dark') ? 'dark' : 'default') : 'default';
        var html = faqBuildStudyHtml({
          title: generatedContent?.title || 'FAQ Study Sheet',
          studentName: props.studentName || '',
          items: faqItems,
          studyMarks: studyMarks,
          tryDrafts: tryDrafts,
          studyMode: studyMode,
          includeAnswers: !studyMode,
          readingTheme: activeTheme
        });
        var slug = String(generatedContent?.title || 'faq').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 36) || 'faq';
        var blob = new Blob([html], {
          type: 'text/html;charset=utf-8'
        });
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url;
        a.download = 'faq-study-' + slug + '.html';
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
        announceFaq(label('faq.study_downloaded_sr', 'FAQ study sheet HTML downloaded.'));
      } catch (_) {}
    },
    className: "min-h-11 px-3 py-1 text-xs font-bold rounded-full border border-cyan-300 bg-white text-cyan-900 hover:bg-cyan-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-600"
  }, /*#__PURE__*/React.createElement("span", {
    "aria-hidden": "true"
  }, "📄 "), label('faq.download_study', 'Study Sheet HTML')), faqItems.length >= 3 && /*#__PURE__*/React.createElement("div", {
    className: "relative flex-1 min-w-[11rem] max-w-xs"
  }, /*#__PURE__*/React.createElement("input", {
    type: "search",
    "data-faq-search": "true",
    value: searchQuery,
    onChange: function (e) {
      setSearchQuery(e.target.value);
    },
    onKeyDown: function (e) {
      if (e.isComposing || e.nativeEvent && e.nativeEvent.isComposing || e.keyCode === 229 || e.nativeEvent && e.nativeEvent.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'Escape' && searchQuery) {
        e.preventDefault();
        setSearchQuery('');
      }
    },
    placeholder: label('faq.search_placeholder', 'Search questions...'),
    "aria-label": label('faq.search_aria', 'Search FAQ questions and answers'),
    className: "w-full min-h-11 rounded-full border border-slate-300 bg-white py-1.5 text-xs text-slate-800 placeholder:text-slate-600 focus:border-cyan-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-600",
    style: {
      paddingInlineStart: '0.875rem',
      paddingInlineEnd: '2.75rem'
    }
  }), searchQuery && /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-faq-search-clear": true,
    onClick: function () {
      setSearchQuery('');
      faqRootRef.current?.querySelector('[data-faq-search]')?.focus();
    },
    "aria-label": label('faq.clear_search', 'Clear search'),
    style: {
      insetInlineEnd: '0.125rem'
    },
    className: "absolute top-1/2 -translate-y-1/2 min-h-11 min-w-11 inline-flex items-center justify-center rounded-full text-slate-600 hover:bg-slate-100 text-xs font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-600"
  }, /*#__PURE__*/React.createElement("span", {
    "aria-hidden": "true"
  }, "✕"))), /*#__PURE__*/React.createElement("span", {
    className: "text-xs text-slate-600 italic ms-1"
  }, label('faq.disclosure_tip', 'Select Play all to listen straight through, or select any question or answer sentence to start there.'))), studyMode && /*#__PURE__*/React.createElement("div", {
    "data-faq-study-bar": true,
    className: "flex flex-wrap items-center justify-between gap-2 rounded-xl border border-indigo-200 bg-indigo-50/70 px-3 py-2"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex flex-wrap items-center gap-1.5",
    role: "group",
    "aria-label": label('faq.study_mode', 'Self-Check Mode'),
    onKeyDown: function (e) {
      handleFaqHorizontalGroupKey(e, 'button[data-faq-study-filter]');
    }
  }, /*#__PURE__*/React.createElement("span", {
    className: "text-xs font-bold text-indigo-900 me-1",
    role: "status",
    "aria-live": "polite"
  }, label('faq.study_progress', 'Checked {done} of {total}').replace('{done}', String(reviewedCount)).replace('{total}', String(faqItems.length))), [['all', label('faq.filter_all', 'All') + ' (' + faqItems.length + ')'], ['review', label('faq.filter_review', 'Review again') + ' (' + reviewCount + ')'], ['got-it', label('faq.filter_got_it', 'Got it') + ' (' + gotItCount + ')']].map(function (pair) {
    var fKey = pair[0],
      fLabel = pair[1];
    return /*#__PURE__*/React.createElement("button", {
      key: fKey,
      type: "button",
      "data-faq-study-filter": fKey,
      "aria-pressed": studyFilter === fKey,
      onClick: function () {
        setStudyFilter(fKey);
      },
      className: `min-h-11 px-2.5 py-1 rounded-full text-xs font-bold border transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 ${studyFilter === fKey ? 'bg-indigo-700 text-white border-indigo-700' : 'bg-white text-indigo-900 border-indigo-200 hover:bg-indigo-100'}`
    }, fLabel);
  })), reviewedCount > 0 && /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-faq-study-reset": true,
    onClick: function () {
      clearStudyMarks();
      faqRootRef.current?.querySelector('[data-faq-study-filter="all"]')?.focus();
    },
    className: "min-h-11 px-2.5 py-1 rounded-full text-xs font-semibold text-indigo-800 hover:bg-indigo-100 underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
  }, label('faq.reset_checks', 'Reset checks'))), normalizedQuery && /*#__PURE__*/React.createElement("p", {
    role: "status",
    "aria-live": "polite",
    className: "text-xs font-semibold text-cyan-900"
  }, label('faq.search_count', 'Showing {shown} of {total} questions').replace('{shown}', String(filteredFaqEntries.length)).replace('{total}', String(faqItems.length)))), faqItems.length === 0 && /*#__PURE__*/React.createElement("div", {
    role: "status",
    "data-faq-empty": true,
    className: "rounded-lg border border-slate-300 bg-slate-50 p-4 text-sm text-slate-700"
  }, /*#__PURE__*/React.createElement("p", {
    className: "font-semibold"
  }, label('faq.empty', 'No questions are available yet.')), isTeacherMode && (isEditingFaq && canMutateFaqList ? /*#__PURE__*/React.createElement("div", {
    className: "mt-3 space-y-2"
  }, /*#__PURE__*/React.createElement("p", {
    className: "text-xs text-slate-600"
  }, label('faq.empty_edit_hint', 'Start building your Q&A cards below.')), /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-faq-add-first": true,
    onClick: handleAddFaqItem,
    className: "min-h-11 inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold bg-cyan-700 text-white hover:bg-cyan-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-600 transition-colors motion-reduce:transition-none shadow-sm"
  }, /*#__PURE__*/React.createElement(Plus, {
    size: 14,
    "aria-hidden": "true"
  }), label('faq.add_first_question', 'Add your first question'))) : /*#__PURE__*/React.createElement("p", {
    className: "mt-1"
  }, label('faq.empty_teacher_hint', 'Generate the FAQ again to create questions.')))), !isEditingFaq && faqItems.length > 0 && filteredFaqEntries.length === 0 && /*#__PURE__*/React.createElement("div", {
    role: "status",
    "data-faq-no-matches": true,
    className: "rounded-xl border border-slate-300 bg-slate-50 p-5 text-center space-y-2"
  }, /*#__PURE__*/React.createElement("p", {
    className: "text-sm font-semibold text-slate-700"
  }, label('faq.no_matches', 'No questions match your current filter.')), /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: function () {
      setSearchQuery('');
      setStudyFilter('all');
      if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
        window.requestAnimationFrame(function () {
          (faqRootRef.current?.querySelector('[data-faq-search]') || faqRootRef.current?.querySelector('[data-faq-study-filter="all"]') || faqRootRef.current?.querySelector('button[aria-expanded]'))?.focus();
        });
      }
    },
    className: "min-h-11 px-4 py-1.5 rounded-full text-xs font-bold bg-white text-cyan-800 border border-cyan-300 hover:bg-cyan-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-600"
  }, label('faq.clear_filters', 'Show all questions'))), isTeacherMode && isEditingFaq && typeof handleFaqChange === 'function' && (hasFaqTranslations || hideFaqTranslationsForStudents) && /*#__PURE__*/React.createElement("div", {
    "data-faq-delivery-settings": true,
    className: "bg-violet-50 border border-violet-200 rounded-xl p-3 space-y-1"
  }, /*#__PURE__*/React.createElement("label", {
    className: "inline-flex items-center gap-2 text-xs font-bold text-slate-800 cursor-pointer"
  }, /*#__PURE__*/React.createElement("input", {
    type: "checkbox",
    "data-faq-hide-translations-toggle": true,
    "aria-describedby": "faq-hide-translations-help",
    checked: hideFaqTranslationsForStudents,
    onChange: function (e) {
      handleFaqChange('__deliverySettings__', {
        hideTranslations: e.target.checked
      });
    }
  }), label('quiz.ui.hide_translations_from_students', 'Hide translations from students')), /*#__PURE__*/React.createElement("p", {
    id: "faq-hide-translations-help",
    className: "text-xs text-slate-700"
  }, label('scaffolds.hide_translations_from_students_help', 'Students cannot turn translations on, including in student copies you print or download. Leave this off if a student relies on translations. If you have already shared this resource, share it again.'))), /*#__PURE__*/React.createElement("div", {
    className: "space-y-4"
  }, (() => {
    // PASS 2: actual render. Sentence indices come from rangeStart[idx] so
    // they stay stable regardless of which FAQs are expanded/collapsed or filtered.
    return filteredFaqEntries.map(function (entry) {
      var faq = entry.faq || {};
      var idx = entry.idx;
      var isExpanded = isEditingFaq || expandedSet.has(idx) || idx === currentlyReadingFaqIdx;
      var studyStatus = studyMarks[idx] || '';
      var qSentencesForCount = splitTextToSentences(faq.question || '').filter(function (s) {
        return s && s.trim().length > 0;
      });
      var qBase = rangeStart[idx] || 0;
      var aBase = qBase + qSentencesForCount.length;
      var activeSentenceIdx = playbackState && typeof playbackState.currentIdx === 'number' ? playbackState.currentIdx : -1;
      return /*#__PURE__*/React.createElement("div", {
        key: idx,
        className: `bg-white p-5 rounded-lg border shadow-sm transition-colors motion-reduce:transition-none ${studyMode && studyStatus === 'got-it' ? 'border-emerald-400' : studyMode && studyStatus === 'review' ? 'border-amber-400' : 'border-slate-400'}`,
        "data-help-key": "faq_item"
      }, /*#__PURE__*/React.createElement("div", {
        className: "flex flex-wrap sm:flex-nowrap items-start gap-3"
      }, /*#__PURE__*/React.createElement("div", {
        className: "bg-cyan-100 text-cyan-900 font-bold w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-1",
        "aria-hidden": "true"
      }, label('faq.q_badge', 'Q')), /*#__PURE__*/React.createElement("div", {
        className: "min-w-0 flex-grow space-y-2",
        style: {
          flex: '1 1 12rem'
        }
      }, isEditingFaq ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("textarea", {
        "data-faq-edit-question": idx,
        "aria-label": t('faq.edit_question') || 'Edit FAQ question',
        value: faq.question ?? '',
        onChange: e => {
          if (typeof handleFaqChange === 'function') handleFaqChange(idx, 'question', e.target.value);
        },
        className: "w-full min-h-11 font-bold text-slate-800 text-lg bg-transparent border border-transparent hover:border-slate-300 focus:border-indigo-500 focus:bg-slate-50 focus:ring-2 focus:ring-indigo-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-700 rounded px-2 py-1 outline-none resize-none transition-all motion-reduce:transition-none",
        rows: getRows(faq.question),
        placeholder: t('faq.question_placeholder')
      }), renderFaqEditAudioTools(idx, 'question'), (faq.question_en !== undefined || leveledTextLanguage !== 'English') && /*#__PURE__*/React.createElement("textarea", _extends({}, _faqTranslationAttributes(generatedContent), {
        "aria-label": t('faq.edit_question_translation') || 'Edit FAQ question translation',
        value: faq.question_en || '',
        onChange: e => {
          if (typeof handleFaqChange === 'function') handleFaqChange(idx, 'question_en', e.target.value);
        },
        className: "w-full min-h-11 text-sm text-slate-600 italic bg-transparent border border-transparent hover:border-slate-300 focus:border-indigo-500 focus:bg-slate-50 focus:ring-2 focus:ring-indigo-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-700 rounded px-2 py-1 outline-none resize-none transition-all motion-reduce:transition-none",
        rows: getRows(faq.question_en || ''),
        placeholder: t('common.placeholder_question_trans')
      })), /*#__PURE__*/React.createElement("div", {
        className: "bg-slate-50 p-3 rounded border-s-4 border-cyan-400 text-slate-600 text-sm space-y-2"
      }, /*#__PURE__*/React.createElement("textarea", {
        "aria-label": t('faq.edit_answer') || 'Edit FAQ answer',
        value: faq.answer ?? '',
        onChange: e => {
          if (typeof handleFaqChange === 'function') handleFaqChange(idx, 'answer', e.target.value);
        },
        className: "w-full min-h-11 bg-transparent border border-transparent hover:border-slate-300 focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-700 rounded px-2 py-1 outline-none resize-none transition-all motion-reduce:transition-none",
        rows: getRows(faq.answer),
        placeholder: t('faq.answer_placeholder')
      }), renderFaqEditAudioTools(idx, 'answer'), /*#__PURE__*/React.createElement("input", {
        type: "text",
        "data-faq-edit-evidence": idx,
        "aria-label": label('faq.edit_evidence', 'Edit source evidence quote'),
        value: faq.evidence || faq.quote || faq.sourceRef || '',
        onChange: e => {
          if (typeof handleFaqChange === 'function') handleFaqChange(idx, 'evidence', e.target.value);
        },
        className: "w-full min-h-11 text-xs text-slate-700 bg-white border border-slate-300 focus:border-cyan-600 focus:ring-2 focus:ring-cyan-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-700 rounded px-2 py-1 outline-none",
        placeholder: label('faq.evidence_placeholder', 'Optional source quote or evidence reference...')
      }), (faq.answer_en !== undefined || leveledTextLanguage !== 'English') && /*#__PURE__*/React.createElement("textarea", _extends({}, _faqTranslationAttributes(generatedContent), {
        "aria-label": t('faq.edit_answer_translation') || 'Edit FAQ answer translation',
        value: faq.answer_en || '',
        onChange: e => {
          if (typeof handleFaqChange === 'function') handleFaqChange(idx, 'answer_en', e.target.value);
        },
        className: "w-full min-h-11 text-xs text-slate-600 italic bg-transparent border border-transparent hover:border-slate-300 focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-700 rounded px-2 py-1 outline-none resize-none transition-all motion-reduce:transition-none pt-2 border-t border-slate-200",
        rows: getRows(faq.answer_en || ''),
        placeholder: t('common.placeholder_answer_trans')
      })))) : /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
        className: "flex flex-wrap items-center gap-2"
      }, /*#__PURE__*/React.createElement("h2", {
        className: "font-bold text-slate-800 text-lg mb-1 leading-relaxed flex-1 min-w-0"
      }, qSentencesForCount.map((s, sIdx) => {
        const currentGlobalIdx = qBase + sIdx;
        const isActive = isPlaying && playingContentId === 'faq-active' && activeSentenceIdx === currentGlobalIdx;
        return /*#__PURE__*/React.createElement("button", {
          type: "button",
          key: sIdx,
          id: `sentence-${currentGlobalIdx}`,
          "data-faq-sentence": "true",
          "data-faq-speaking": isActive ? 'true' : undefined,
          "data-faq-listen-question": true,
          "aria-label": label('faq.read_sentence', 'Read sentence: {sentence}').replace('{sentence}', s),
          onClick: e => {
            e.stopPropagation();
            if (e.detail > 0 && typeof e.currentTarget?.blur === 'function') e.currentTarget.blur();
            if (typeof handleSpeak === 'function') handleSpeak(s, 'faq-active', currentGlobalIdx);
          },
          className: `bg-transparent border-0 font-inherit text-inherit text-start transition-colors motion-reduce:transition-none duration-300 rounded px-1 py-0.5 box-decoration-clone cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-600 ${isActive ? 'bg-yellow-400 text-black shadow-lg' : 'hover:bg-cyan-100'}`
        }, renderFaqSentence(s), " ");
      })), studyMode && studyStatus && /*#__PURE__*/React.createElement("span", {
        "data-faq-study-badge": studyStatus,
        className: `shrink-0 text-xs font-bold px-2.5 py-0.5 rounded-full border ${studyStatus === 'got-it' ? 'bg-emerald-50 text-emerald-800 border-emerald-300' : 'bg-amber-50 text-amber-900 border-amber-300'}`
      }, studyStatus === 'got-it' ? '✓ ' + label('faq.mark_got_it', 'Got it') : '↺ ' + label('faq.mark_review', 'Review again'))), studyMode && !isExpanded && /*#__PURE__*/React.createElement("div", {
        className: "rounded-lg border border-indigo-200 bg-indigo-50/50 p-2.5 space-y-1.5"
      }, /*#__PURE__*/React.createElement("label", {
        htmlFor: `faq-try-${idx}`,
        className: "block text-xs font-bold text-indigo-900"
      }, label('faq.try_prompt', 'Try recalling the answer in your own words first (optional, private):')), /*#__PURE__*/React.createElement("textarea", {
        id: `faq-try-${idx}`,
        "data-faq-try-input": idx,
        rows: 2,
        value: tryDrafts[idx] || '',
        onChange: function (e) {
          var val = e.target.value;
          setTryDrafts(function (prev) {
            var next = Object.assign({}, prev);
            next[idx] = val;
            return next;
          });
        },
        onBlur: function (e) {
          scanFaqRecall(e.target.value);
        },
        placeholder: label('faq.try_placeholder', 'Jot a quick thought before clicking Show answer...'),
        className: "w-full min-h-11 rounded-md border border-indigo-200 bg-white px-2.5 py-1.5 text-xs text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
      })), isExpanded && !effectiveHideFaqTranslations && faq.question_en && /*#__PURE__*/React.createElement("p", _extends({}, _faqTranslationAttributes(generatedContent), {
        className: "text-sm text-slate-600 italic mb-2"
      }), "(", bt(faq.question_en), ")"), /*#__PURE__*/React.createElement("div", {
        id: `faq-answer-${idx}`,
        hidden: !isExpanded,
        className: "bg-slate-50 p-3 rounded border-s-4 border-cyan-400 text-slate-600 text-sm leading-relaxed animate-in motion-reduce:animate-none fade-in slide-in-from-top-1 duration-200"
      }, isExpanded && studyMode && tryDrafts[idx] && tryDrafts[idx].trim() && /*#__PURE__*/React.createElement("div", {
        "data-faq-try-compare": idx,
        className: "mb-2.5 rounded-md border border-indigo-200 bg-indigo-50/70 px-2.5 py-1.5 text-xs text-indigo-950"
      }, /*#__PURE__*/React.createElement("strong", {
        className: "font-bold"
      }, label('faq.your_recall', 'Your recall'), ":"), " ", tryDrafts[idx]), isExpanded && (() => {
        const aSentences = splitTextToSentences(faq.answer || '').filter(s => s && s.trim().length > 0);
        const readings = aSentences.map((s, sIdx) => {
          const currentGlobalIdx = aBase + sIdx;
          const isActive = isPlaying && playingContentId === 'faq-active' && activeSentenceIdx === currentGlobalIdx;
          return /*#__PURE__*/React.createElement("button", {
            type: "button",
            key: sIdx,
            id: `sentence-${currentGlobalIdx}`,
            "data-faq-sentence": "true",
            "data-faq-speaking": isActive ? 'true' : undefined,
            "aria-label": label('faq.read_sentence', 'Read sentence: {sentence}').replace('{sentence}', s),
            className: `bg-transparent border-0 font-inherit text-inherit text-start transition-colors motion-reduce:transition-none duration-300 rounded px-1 py-0.5 box-decoration-clone cursor-pointer ${isActive ? 'bg-yellow-400 text-black shadow-lg font-medium' : 'hover:bg-cyan-100'}`,
            onClick: e => {
              e.stopPropagation();
              if (e.detail > 0 && typeof e.currentTarget?.blur === 'function') e.currentTarget.blur();
              if (typeof handleSpeak === 'function') handleSpeak(s, 'faq-active', currentGlobalIdx);
            }
          }, renderFaqSentence(s), " ");
        });
        const lead = faq.answerLead;
        if (![1, 2].includes(lead) || lead >= readings.length || normalizedQuery || idx === currentlyReadingFaqIdx) return readings;
        return /*#__PURE__*/React.createElement(React.Fragment, null, readings.slice(0, lead), /*#__PURE__*/React.createElement("details", {
          "data-faq-more": idx,
          className: "mt-1",
          onKeyDown: function (e) {
            if (e.key !== 'Escape' || e.defaultPrevented || !e.currentTarget.open || e.isComposing || e.nativeEvent && e.nativeEvent.isComposing) return;
            e.preventDefault();
            e.stopPropagation();
            e.currentTarget.open = false;
            e.currentTarget.querySelector('summary')?.focus();
          }
        }, /*#__PURE__*/React.createElement("summary", {
          className: "min-h-11 cursor-pointer rounded-md py-3 font-semibold text-cyan-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-600"
        }, label('resource_nav.adjust.full_answer', 'Read the rest of the answer')), readings.slice(lead)));
      })(), isExpanded && (faq.evidence || faq.quote || faq.sourceRef) && /*#__PURE__*/React.createElement("p", {
        "data-faq-evidence": idx,
        className: "mt-2 pt-2 border-t border-cyan-200 text-xs text-cyan-900 bg-cyan-50/70 rounded px-2.5 py-1.5"
      }, /*#__PURE__*/React.createElement("strong", null, label('faq.source_evidence', 'Source evidence'), ":"), " ", bt(String(faq.evidence || faq.quote || faq.sourceRef))), isExpanded && hasAnySupportingSource && (showSupportingText || openSupportingSet.has(idx)) && (() => {
        var support = faqFindSupportingText(faq, faqSourceText);
        return /*#__PURE__*/React.createElement("div", {
          id: `faq-supporting-${idx}`,
          "data-faq-supporting-panel": idx,
          "data-supporting-kind": support.kind,
          className: "mt-2 rounded-lg border border-cyan-300 bg-cyan-50/80 px-3 py-2 text-xs text-cyan-950 space-y-1"
        }, /*#__PURE__*/React.createElement("div", {
          className: "font-bold flex flex-wrap items-center gap-1.5"
        }, /*#__PURE__*/React.createElement("span", {
          "aria-hidden": "true"
        }, "📎"), /*#__PURE__*/React.createElement("span", null, support.kind === 'verified_excerpt' ? label('faq.supporting_verified', 'Matched in source (Paragraph {n})').replace('{n}', String(support.paragraphNumber)) : support.kind === 'source_match' ? label('faq.supporting_suggested', 'Matching source passage (Paragraph {n} — verify against reading)').replace('{n}', String(support.paragraphNumber)) : support.kind === 'recorded_unmatched' ? label('faq.supporting_unmatched', 'Recorded evidence note (exact wording not matched in supplied source)') : support.kind === 'recorded_only' ? label('faq.supporting_recorded_only', 'Recorded source reference (attach source text to verify in context)') : label('faq.supporting_none', 'No matching passage found in the supplied source text.'))), support.excerpt && /*#__PURE__*/React.createElement("p", {
          className: "text-slate-800 leading-relaxed whitespace-pre-wrap"
        }, bt(support.excerpt)), support.kind === 'recorded_unmatched' && support.recordedEvidence && /*#__PURE__*/React.createElement("p", {
          className: "text-slate-700 italic"
        }, bt(support.recordedEvidence)));
      })(), isExpanded && !effectiveHideFaqTranslations && faq.answer_en && /*#__PURE__*/React.createElement("p", _extends({}, _faqTranslationAttributes(generatedContent), {
        className: "text-xs text-slate-600 mt-2 pt-2 border-t border-slate-200 italic"
      }), "(", bt(faq.answer_en), ")"), isExpanded && /*#__PURE__*/React.createElement("div", {
        className: "no-print print:hidden mt-2 flex flex-wrap items-center justify-between gap-2"
      }, studyMode ? /*#__PURE__*/React.createElement("div", {
        className: "flex flex-wrap items-center gap-1.5",
        role: "group",
        "aria-label": label('faq.self_check_group', 'Mark how well you know this answer'),
        onKeyDown: function (e) {
          handleFaqHorizontalGroupKey(e, 'button');
        }
      }, /*#__PURE__*/React.createElement("button", {
        type: "button",
        "data-faq-mark-got-it": idx,
        "aria-pressed": studyStatus === 'got-it',
        onClick: function () {
          updateStudyMark(idx, 'got-it');
        },
        className: `min-h-11 inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-bold transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${studyStatus === 'got-it' ? 'bg-emerald-700 text-white border-emerald-700' : 'bg-white text-emerald-800 border-emerald-300 hover:bg-emerald-50'}`
      }, "✓ ", label('faq.mark_got_it', 'Got it')), /*#__PURE__*/React.createElement("button", {
        type: "button",
        "data-faq-mark-review": idx,
        "aria-pressed": studyStatus === 'review',
        onClick: function () {
          updateStudyMark(idx, 'review');
        },
        className: `min-h-11 inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-bold transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 ${studyStatus === 'review' ? 'bg-amber-700 text-white border-amber-700' : 'bg-white text-amber-900 border-amber-300 hover:bg-amber-50'}`
      }, "↺ ", label('faq.mark_review', 'Review again'))) : /*#__PURE__*/React.createElement("span", null), /*#__PURE__*/React.createElement("div", {
        className: "flex flex-wrap items-center gap-1.5"
      }, hasAnySupportingSource && /*#__PURE__*/React.createElement("button", {
        type: "button",
        "data-faq-supporting-btn": idx,
        "aria-expanded": showSupportingText || openSupportingSet.has(idx),
        "aria-controls": showSupportingText || openSupportingSet.has(idx) ? `faq-supporting-${idx}` : undefined,
        onClick: function () {
          if (showSupportingText) {
            var next = new Set(faqItems.map(function (_, i) {
              return i;
            }));
            next.delete(idx);
            setShowSupportingText(false);
            setOpenSupportingSet(next);
          } else {
            toggleCardSupportingText(idx);
          }
        },
        className: "min-h-11 inline-flex items-center gap-1 rounded-lg border border-cyan-300 bg-white px-2.5 py-1 text-xs font-semibold text-cyan-900 hover:bg-cyan-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-600"
      }, /*#__PURE__*/React.createElement("span", {
        "aria-hidden": "true"
      }, "📎"), showSupportingText || openSupportingSet.has(idx) ? label('faq.hide_supporting_text', 'Hide supporting text') : label('faq.show_supporting_text', 'Show supporting text')), /*#__PURE__*/React.createElement("button", {
        type: "button",
        "data-faq-copy": idx,
        onClick: () => handleCopyFaqItem(faq, idx),
        className: "min-h-11 inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-600"
      }, copiedFaqIdx === idx ? label('common.copied', 'Copied!') : label('faq.copy_qa', 'Copy Q&A'))))))), isEditingFaq && canMutateFaqList && /*#__PURE__*/React.createElement("div", {
        className: "shrink-0 flex flex-row sm:flex-col items-center gap-1"
      }, /*#__PURE__*/React.createElement("button", {
        type: "button",
        "data-faq-move-up": true,
        onClick: () => handleMoveFaqItem(idx, -1),
        disabled: idx === 0,
        "aria-label": `${t('faq.move_up') || 'Move question up'} ${idx + 1}`,
        title: t('faq.move_up') || 'Move question up',
        className: "min-w-11 min-h-11 inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-600"
      }, /*#__PURE__*/React.createElement(ArrowUp, {
        size: 16,
        "aria-hidden": "true"
      })), /*#__PURE__*/React.createElement("button", {
        type: "button",
        "data-faq-move-down": true,
        onClick: () => handleMoveFaqItem(idx, 1),
        disabled: idx === faqItems.length - 1,
        "aria-label": `${t('faq.move_down') || 'Move question down'} ${idx + 1}`,
        title: t('faq.move_down') || 'Move question down',
        className: "min-w-11 min-h-11 inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-600"
      }, /*#__PURE__*/React.createElement(ArrowDown, {
        size: 16,
        "aria-hidden": "true"
      })), /*#__PURE__*/React.createElement("button", {
        type: "button",
        "data-faq-remove": true,
        onClick: () => handleRemoveFaqItem(idx),
        "aria-label": `${t('faq.remove_question') || 'Remove question'} ${idx + 1}`,
        title: t('faq.remove_question') || 'Remove question',
        className: "min-w-11 min-h-11 inline-flex items-center justify-center rounded-lg border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600"
      }, /*#__PURE__*/React.createElement(Trash2, {
        size: 16,
        "aria-hidden": "true"
      }))), !isEditingFaq && /*#__PURE__*/React.createElement("button", {
        type: "button",
        onClick: () => toggleFaq(idx),
        "aria-expanded": isExpanded,
        "aria-controls": `faq-answer-${idx}`,
        "aria-label": (isExpanded ? label('faq.collapse_answer_named', 'Hide answer: {question}') : label('faq.expand_answer_named', 'Show answer: {question}')).replace('{question}', () => faqQuestionName(faq) || label('faq.audio_item', 'FAQ') + ' ' + (idx + 1)),
        className: "no-print print:hidden shrink-0 mt-2 min-w-11 min-h-11 inline-flex items-center justify-center rounded text-slate-600 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus-visible:ring-2 focus-visible:ring-cyan-600"
      }, /*#__PURE__*/React.createElement("span", {
        className: "text-xs font-semibold"
      }, isExpanded ? label('faq.hide_answer_action', 'Hide answer') : label('faq.show_answer_action', 'Show answer')), /*#__PURE__*/React.createElement(ChevronDown, {
        size: 20,
        "aria-hidden": "true",
        className: "transition-transform motion-reduce:transition-none duration-200",
        style: {
          transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)'
        }
      }))));
    });
  })()));
}
FaqView.helpers = {
  faqAuditStudy: faqAuditStudy,
  faqFindSupportingText: faqFindSupportingText,
  faqResolveSourceText: faqResolveSourceText,
  faqBuildStudyHtml: faqBuildStudyHtml,
  faqBuildPlainText: faqBuildPlainText
};

  window.AlloModules = window.AlloModules || {};
  window.AlloModules.FaqView = FaqView;
  window.AlloModules.ViewFaqModule = true;
})();
