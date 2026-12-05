/**
 * AlloFlow View - Concept Sort Renderer
 *
 * Extracted from AlloFlowANTI.txt activeView==='concept-sort' block.
 * Source range: 309 lines body. Renders: pre-activity review (teacher
 * edit categories + items + image-size slider + regenerate/upload/clear
 * image), launch button, and the active ConceptSortGame component.
 */
(function() {
  'use strict';
  if (window.AlloModules && window.AlloModules.ConceptSortView) {
    console.log('[CDN] ViewConceptSortModule already loaded, skipping');
    return;
  }
  var React = window.React;
  if (!React) { console.error('[ViewConceptSortModule] React not found on window'); return; }
  var Fragment = React.Fragment;

  var _lazyIcon = function (name) {
  return function (props) {
    var I = window.AlloIcons && window.AlloIcons[name];
    return I ? /*#__PURE__*/React.createElement(I, props) : null;
  };
};
var Filter = _lazyIcon('Filter');
var Gamepad2 = _lazyIcon('Gamepad2');
function _conceptSortText(t, key, fallback) {
  const value = typeof t === 'function' ? t(key) : '';
  return typeof value === 'string' && value.trim() && value !== key ? value : fallback;
}
// Review thumbnail sits beside the card text: announce only the reviewed description
// of THIS picture (hash matches AltText.hashImage); decorative/stale/missing -> silent.
function _conceptSortImageAlt(item) {
  if (!item || item.imageDecorative === true || typeof item.imageAlt !== 'string') return '';
  const image = typeof item.image === 'string' ? item.image : '',
    alt = item.imageAlt.trim();
  if (item.imageAltHash) {
    let h = 0x811c9dc5;
    const mix = c => {
      h ^= c;
      h = Math.imul(h, 0x01000193) >>> 0;
    };
    String(image.length).split('').forEach(ch => mix(ch.charCodeAt(0)));
    const step = Math.max(1, Math.floor(image.length / 4096));
    for (let i = 0; i < image.length; i += step) mix(image.charCodeAt(i));
    if (item.imageAltHash !== 'img-' + image.length.toString(36) + '-' + h.toString(16).padStart(8, '0')) return '';
  }
  return alt && alt !== String(item.content || '').trim() ? alt : '';
}
function _csSafeImageUrl(raw) {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^data:image\/(?:png|jpe?g|gif|webp|avif);base64,/i.test(trimmed)) return trimmed;
  if (/^data:image\/svg\+xml/i.test(trimmed)) {
    try {
      const comma = trimmed.indexOf(',');
      if (comma < 0) return '';
      const decoded = /;base64/i.test(trimmed.slice(0, comma)) ? atob(trimmed.slice(comma + 1)) : decodeURIComponent(trimmed.slice(comma + 1));
      if (/<script\b|<foreignObject\b|<(?:iframe|object|embed|meta|base|link|animate|set)\b|<!ENTITY|&#|\bon[a-z]+\s*=|(?:xlink:)?href\s*=\s*["']?\s*(?:javascript:|data:)|javascript:|@import|expression\s*\(/i.test(decoded)) return '';
      return trimmed;
    } catch (_) {
      return '';
    }
  }
  if (/^(?:https?:|blob:|\/|\.{1,2}\/)/i.test(trimmed)) return trimmed;
  return '';
}
function _csEscapeHtml(value) {
  return String(value == null ? '' : value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
function conceptSortAuditReasoning(reasoningText, data) {
  var text = String(reasoningText || '').trim();
  var lower = text.toLowerCase();
  var words = text ? text.split(/\s+/).filter(Boolean) : [];
  var cats = Array.isArray(data && data.categories) ? data.categories.filter(Boolean) : [];
  var items = Array.isArray(data && data.items) ? data.items.filter(Boolean) : [];
  var matchedCategories = cats.filter(function (c) {
    var lbl = String(c.label || '').trim().toLowerCase();
    return lbl.length >= 3 && lower.indexOf(lbl) !== -1;
  }).map(function (c) {
    return String(c.label).trim();
  });
  var matchedItems = items.filter(function (it) {
    var txt = String(it.content || '').trim().toLowerCase();
    return txt.length >= 3 && lower.indexOf(txt) !== -1;
  }).map(function (it) {
    return String(it.content).trim();
  });
  var hasRuleOrPattern = /\b(because|rule|pattern|both|all\s+share|belong\s+to|group|categor|unlike|whereas|however|for\s+example|such\s+as|have\s+in\s+common|feature|trait|property)\b/i.test(text);
  return {
    wordCount: words.length,
    matchedCategories: matchedCategories,
    totalCategories: cats.length,
    matchedItems: matchedItems,
    totalItems: items.length,
    hasRuleOrPattern: hasRuleOrPattern
  };
}
function conceptSortBuildPortfolioHtml(opts) {
  var cfg = opts && typeof opts === 'object' ? opts : {};
  var data = cfg.data && typeof cfg.data === 'object' ? cfg.data : {};
  var reasoningText = String(cfg.reasoningText || '').trim();
  var audit = cfg.audit && typeof cfg.audit === 'object' ? cfg.audit : conceptSortAuditReasoning(reasoningText, data);
  var title = String(cfg.title || 'Concept Sort Reasoning Portfolio');
  var studentName = String(cfg.studentName || '').trim();
  var includeAnswerKey = cfg.includeAnswerKey === true;
  var teacherOverride = cfg.teacherOverride && typeof cfg.teacherOverride === 'object' ? cfg.teacherOverride : null;
  var attempts = Array.isArray(cfg.attempts) ? cfg.attempts.filter(Boolean) : [];
  var esc = _csEscapeHtml;
  var exportedDate = '';
  try {
    exportedDate = new Date().toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  } catch (_) {
    exportedDate = '';
  }
  var cats = Array.isArray(data.categories) ? data.categories.filter(Boolean) : [];
  var items = Array.isArray(data.items) ? data.items.filter(Boolean) : [];
  var overrideHtml = teacherOverride && (teacherOverride.score || teacherOverride.grade || teacherOverride.note) ? '<section class="card override-card"><h2>Teacher Grade Override</h2><p><strong>Final Grade:</strong> ' + esc(teacherOverride.score || teacherOverride.grade || 'Reviewed') + (teacherOverride.note ? ' &mdash; ' + esc(teacherOverride.note) : '') + '</p></section>' : '';
  var attemptsHtml = attempts.length ? '<section class="card"><h2>Recorded Sort Attempts (' + attempts.length + ')</h2><ul>' + attempts.map(function (a, i) {
    var inc = Array.isArray(a.incorrectPlacements) ? a.incorrectPlacements.length : 0;
    return '<li>Attempt ' + (i + 1) + (a.score != null ? ' — Score: ' + esc(a.score) : '') + (inc > 0 ? ' · ' + inc + ' misplacement(s) reviewed' : ' · All placements accurate') + '</li>';
  }).join('') + '</ul></section>' : '';
  var keyHtml = includeAnswerKey && cats.length ? '<section class="card"><h2>Teacher Reference Key</h2>' + cats.map(function (c) {
    var catItems = items.filter(function (it) {
      return String(it.categoryId) === String(c.id);
    });
    return '<p><strong>' + esc(c.label) + ':</strong> ' + (catItems.length ? catItems.map(function (it) {
      return esc(it.content);
    }).join(', ') : '<em>None</em>') + '</p>';
  }).join('') + '</section>' : '<section class="card"><h2>Concept Categories</h2><p>' + (cats.length ? cats.map(function (c) {
    return '<span class="pill">' + esc(c.label) + '</span>';
  }).join(' ') : 'No categories listed.') + '</p></section>';
  return '<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8">' + '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; base-uri \'none\'; form-action \'none\';"><meta name="referrer" content="no-referrer">' + '<title>Concept Sort Portfolio: ' + esc(title) + '</title>' + '<style>:root{color-scheme:light;-webkit-print-color-adjust:exact;print-color-adjust:exact}body{font-family:system-ui,-apple-system,sans-serif;max-width:820px;margin:0 auto;padding:24px;color:#0f172a;line-height:1.6;background:#ffffff}header{border-bottom:3px solid #4338ca;padding-bottom:12px;margin-bottom:18px}h1{font-size:21px;margin:0 0 6px;color:#1e1b4b}h2{font-size:15px;margin:0 0 10px;color:#312e81;border-left:4px solid #6366f1;padding-left:8px}.meta{display:flex;flex-wrap:wrap;gap:10px;font-size:12px;color:#475569}.card{border:1px solid #cbd5e1;border-radius:10px;padding:14px 16px;margin-bottom:16px;page-break-inside:avoid}.override-card{background:#ecfdf5;border:2px solid #059669}.reasoning{white-space:pre-wrap;font-family:Georgia,serif;background:#f8fafc;border-left:3px solid #4f46e5;padding:12px;border-radius:6px}.pill{display:inline-block;background:#eef2ff;border:1px solid #c7d2fe;color:#3730a3;font-weight:700;font-size:11px;padding:2px 9px;border-radius:999px;margin:2px}footer{margin-top:18px;padding-top:8px;border-top:1px solid #e2e8f0;font-size:11px;color:#475569;text-align:center}@media print{body{padding:0.4in;font-size:11px}}</style>' + '</head><body><header><h1>&#127183; ' + esc(title) + '</h1><div class="meta">' + (studentName ? '<span><strong>Student:</strong> ' + esc(studentName) + '</span>' : '') + '<span><strong>Exported:</strong> ' + esc(exportedDate) + '</span>' + '<span><strong>Categories Referenced:</strong> ' + audit.matchedCategories.length + '/' + audit.totalCategories + '</span>' + '<span><strong>Cards Referenced:</strong> ' + audit.matchedItems.length + '/' + audit.totalItems + '</span>' + '<span><strong>UDL Policy:</strong> 0% spelling/mechanics penalty</span>' + '</div></header>' + overrideHtml + '<section class="card"><h2>Student Sorting Rule &amp; Reasoning</h2><div class="reasoning">' + (reasoningText ? esc(reasoningText) : '(No reasoning notes recorded yet.)') + '</div><p style="margin-top:8px"><span class="pill">' + audit.wordCount + ' words</span> <span class="pill">' + (audit.hasRuleOrPattern ? '&#10003; Sorting rule / pattern articulated' : 'Tip: Explain the rule or pattern you used') + '</span></p></section>' + attemptsHtml + keyHtml + '<footer>Generated by AlloFlow Concept Sort &bull; Offline-safe CSP Export &bull; ' + esc(exportedDate) + '</footer></body></html>';
}
function ConceptSortTextEditor({
  value,
  label,
  onChange,
  onSave,
  onCancel,
  t
}) {
  const finished = React.useRef(false),
    composing = React.useRef(false);
  const save = restoreFocus => {
    if (finished.current || composing.current) return;
    finished.current = true;
    onSave(value, restoreFocus);
  };
  const cancel = () => {
    if (finished.current) return;
    finished.current = true;
    onCancel();
  };
  const saveText = _conceptSortText(t, 'common.save', 'Save');
  const cancelText = _conceptSortText(t, 'common.cancel', 'Cancel');
  return /*#__PURE__*/React.createElement("div", {
    "data-concept-sort-editor": true,
    style: {
      flex: '1 1 100%',
      minWidth: 0
    },
    onBlur: event => {
      if (event.currentTarget.isConnected && !event.currentTarget.contains(event.relatedTarget)) save(false);
    }
  }, /*#__PURE__*/React.createElement("input", {
    type: "text",
    autoFocus: true,
    value: value,
    "aria-label": label,
    "aria-keyshortcuts": "Enter Escape",
    onChange: event => onChange(event.target.value),
    onCompositionStart: () => {
      composing.current = true;
    },
    onCompositionEnd: () => {
      composing.current = false;
    },
    onKeyDown: event => {
      if (composing.current || event.nativeEvent?.isComposing || event.isComposing || event.keyCode === 229 || event.nativeEvent?.keyCode === 229 || event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.key === 'Enter') {
        event.preventDefault();
        save(true);
      } else if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        cancel();
      }
    },
    className: "w-full min-w-0 rounded border border-amber-400 bg-white px-3 py-2 text-sm text-slate-900",
    style: {
      minHeight: 44
    }
  }), /*#__PURE__*/React.createElement("div", {
    className: "mt-2 flex flex-wrap gap-2"
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: () => save(true),
    "aria-label": saveText + ': ' + label,
    className: "rounded bg-indigo-700 px-3 py-2 text-sm font-bold text-white hover:bg-indigo-800",
    style: {
      minHeight: 44
    }
  }, saveText), /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: cancel,
    "aria-label": cancelText + ': ' + label,
    className: "rounded border border-slate-400 bg-white px-3 py-2 text-sm font-bold text-slate-800 hover:bg-slate-50",
    style: {
      minHeight: 44
    }
  }, cancelText)));
}
function ConceptSortView(props) {
  var t = typeof props.t === 'function' ? props.t : function () {
    return '';
  };
  var isTeacherMode = props.isTeacherMode;
  var isIndependentMode = props.isIndependentMode;
  var generatedContent = props.generatedContent;
  var rawScale = Number(props.conceptSortImageScale);
  var conceptSortImageScale = Number.isFinite(rawScale) && rawScale > 0 ? rawScale : 2.0;
  var csEdit = props.csEdit;
  var csAddingCatId = props.csAddingCatId;
  var csAddingText = typeof props.csAddingText === 'string' ? props.csAddingText : '';
  var csBusyId = props.csBusyId;
  var isConceptSortGame = props.isConceptSortGame;
  var _reasoningOpenState = React.useState(false);
  var reasoningOpen = _reasoningOpenState[0],
    setReasoningOpen = _reasoningOpenState[1];
  var _localReasoningState = React.useState('');
  var _reviewFilterState = React.useState('');
  var reviewFilter = _reviewFilterState[0],
    setReviewFilter = _reviewFilterState[1];
  var _openRefineItemState = React.useState(null);
  var openRefineItemId = _openRefineItemState[0],
    setOpenRefineItemId = _openRefineItemState[1];
  var _speakingCsState = React.useState(false);
  var isSpeakingCs = _speakingCsState[0],
    setIsSpeakingCs = _speakingCsState[1];
  var krRef = React.useRef(typeof window !== 'undefined' && window.AlloModules ? window.AlloModules.KaraokeResourceReadAloud : null);
  var KR = krRef.current;
  var csLang = props.effectiveLanguage || props.leveledTextLanguage || generatedContent && generatedContent.config && generatedContent.config.language || 'English';
  var csKaraokeModel = React.useMemo(function () {
    if (!KR || !generatedContent) return {
      entries: [],
      firstIndexByGroup: {},
      entriesByGroup: {}
    };
    var parts = KR.collectParts(generatedContent, {
      language: csLang
    });
    return KR.buildEntries(parts, {
      language: csLang
    });
  }, [KR, generatedContent, csLang]);
  var csAudio = KR ? KR.useKaraokeResourceAudio({
    contentId: 'concept-sort-active',
    entries: csKaraokeModel.entries,
    language: csLang,
    handleSpeak: props.handleSpeak,
    isPlaying: props.isPlaying,
    playingContentId: props.playingContentId,
    playbackState: props.playbackState,
    stopPlayback: props.stopPlayback,
    selectedVoice: props.selectedVoice,
    voiceSpeed: props.voiceSpeed
  }) : null;
  var useCsKaraoke = Boolean(csAudio && typeof props.handleSpeak === 'function');
  var effectiveSpeakingCs = useCsKaraoke ? Boolean(csAudio.isPlaying) : isSpeakingCs;
  var csResId = generatedContent && generatedContent.id;
  var spokeRef = React.useRef(false);
  var speakingCsRef = React.useRef(false);
  speakingCsRef.current = isSpeakingCs;
  var mountedCsRef = React.useRef(true);
  var editFocusRafRef = React.useRef(null);
  var stopConceptSortSpeech = function () {
    if (typeof window !== 'undefined') {
      try {
        if (window.AlloSpeechPlayer && typeof window.AlloSpeechPlayer.stop === 'function') window.AlloSpeechPlayer.stop();
      } catch (_) {}
      try {
        if (window.speechSynthesis && typeof window.speechSynthesis.cancel === 'function') window.speechSynthesis.cancel();
      } catch (_) {}
    }
    spokeRef.current = false;
    if (mountedCsRef.current) setIsSpeakingCs(false);
  };
  React.useEffect(function () {
    setReviewFilter('');
    setOpenRefineItemId(null);
    if (speakingCsRef.current || spokeRef.current) stopConceptSortSpeech();
  }, [csResId]);
  React.useEffect(function () {
    mountedCsRef.current = true;
    var onSpeechState = function (e) {
      if (speakingCsRef.current && e && e.detail && e.detail.isPlaying === false) {
        spokeRef.current = false;
        if (mountedCsRef.current) setIsSpeakingCs(false);
      }
    };
    var onMuteChange = function () {
      if (typeof window !== 'undefined' && (window.__alloMuted === true || window._alloGlobalMute === true || window._alloGlobalMuted === true || typeof window.__alloIsGlobalMuted === 'function' && window.__alloIsGlobalMuted())) {
        if (speakingCsRef.current || spokeRef.current) stopConceptSortSpeech();
      }
    };
    if (typeof window !== 'undefined') {
      window.addEventListener('allo-speech-state', onSpeechState);
      window.addEventListener('alloflow-mute-changed', onMuteChange);
    }
    return function () {
      mountedCsRef.current = false;
      if (typeof window !== 'undefined') {
        window.removeEventListener('allo-speech-state', onSpeechState);
        window.removeEventListener('alloflow-mute-changed', onMuteChange);
      }
      if (editFocusRafRef.current !== null && typeof cancelAnimationFrame === 'function') {
        cancelAnimationFrame(editFocusRafRef.current);
        editFocusRafRef.current = null;
      }
      if (spokeRef.current && typeof window !== 'undefined') {
        try {
          if (window.AlloSpeechPlayer && typeof window.AlloSpeechPlayer.stop === 'function') window.AlloSpeechPlayer.stop();
        } catch (_) {}
        try {
          if (window.speechSynthesis && typeof window.speechSynthesis.cancel === 'function') window.speechSynthesis.cancel();
        } catch (_) {}
        spokeRef.current = false;
      }
    };
  }, []);
  var speakConceptSortText = function (raw) {
    if (speakingCsRef.current) {
      stopConceptSortSpeech();
      return;
    }
    var clean = String(raw || '').replace(/\s+/g, ' ').trim();
    if (!clean) return;
    try {
      if (typeof window !== 'undefined' && (window.__alloMuted === true || window._alloGlobalMute === true || window._alloGlobalMuted === true || typeof window.__alloIsGlobalMuted === 'function' && window.__alloIsGlobalMuted())) {
        return;
      }
      spokeRef.current = true;
      setIsSpeakingCs(true);
      var clearSpeaking = function () {
        spokeRef.current = false;
        if (mountedCsRef.current) setIsSpeakingCs(false);
      };
      if (typeof window !== 'undefined' && window.AlloSpeechPlayer && typeof window.AlloSpeechPlayer.speak === 'function') {
        Promise.resolve(window.AlloSpeechPlayer.speak(clean)).catch(clearSpeaking);
      } else if (typeof window !== 'undefined' && typeof window.callTTS === 'function') {
        Promise.resolve(window.callTTS(clean)).catch(clearSpeaking);
      } else if (typeof window !== 'undefined' && window.speechSynthesis && typeof window.SpeechSynthesisUtterance === 'function') {
        window.speechSynthesis.cancel();
        var utt = new window.SpeechSynthesisUtterance(clean);
        utt.onend = clearSpeaking;
        utt.onerror = clearSpeaking;
        window.speechSynthesis.speak(utt);
      } else {
        clearSpeaking();
      }
    } catch (_) {
      spokeRef.current = false;
      if (mountedCsRef.current) setIsSpeakingCs(false);
    }
  };
  var ownResp = props.studentResponses && typeof props.studentResponses === 'object' && csResId != null && Object.prototype.hasOwnProperty.call(props.studentResponses, csResId) ? props.studentResponses[csResId] : null;
  var studentReasoning = ownResp && typeof ownResp.reasoning === 'string' ? ownResp.reasoning : _localReasoningState[0];
  var updateStudentReasoning = function (val) {
    var nextVal = String(val || '').slice(0, 2000);
    _localReasoningState[1](nextVal);
    if (typeof props.handleStudentInput === 'function' && csResId != null) {
      props.handleStudentInput(csResId, 'reasoning', nextVal);
    }
  };
  var setConceptSortImageScale = typeof props.setConceptSortImageScale === 'function' ? props.setConceptSortImageScale : function () {};
  var setCsEdit = typeof props.setCsEdit === 'function' ? props.setCsEdit : function () {};
  var setCsAddingCatId = typeof props.setCsAddingCatId === 'function' ? props.setCsAddingCatId : function () {};
  var setCsAddingText = typeof props.setCsAddingText === 'function' ? props.setCsAddingText : function () {};
  var handleSetIsConceptSortGameToTrue = typeof props.handleSetIsConceptSortGameToTrue === 'function' ? props.handleSetIsConceptSortGameToTrue : function () {};
  var csUpdateCategoryLabel = typeof props.csUpdateCategoryLabel === 'function' ? props.csUpdateCategoryLabel : function () {};
  var csUpdateItemText = typeof props.csUpdateItemText === 'function' ? props.csUpdateItemText : function () {};
  const editButtons = React.useRef(new Map()),
    editFocusTicket = React.useRef(0);
  const editKey = (kind, id) => JSON.stringify([generatedContent?.id, kind, id]);
  const editButtonRef = (kind, id) => element => {
    const key = editKey(kind, id);
    if (element) editButtons.current.set(key, element);else editButtons.current.delete(key);
  };
  const beginEdit = (kind, id, text) => {
    editFocusTicket.current++;
    setCsEdit({
      kind,
      id,
      text
    });
  };
  const returnEditFocus = (kind, id) => {
    const key = editKey(kind, id),
      ticket = ++editFocusTicket.current;
    if (editFocusRafRef.current !== null && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(editFocusRafRef.current);
    editFocusRafRef.current = requestAnimationFrame(() => {
      editFocusRafRef.current = null;
      const button = editButtons.current.get(key),
        active = document.activeElement;
      if (ticket === editFocusTicket.current && button?.isConnected && (!active || active === document.body || !active.isConnected)) button.focus();
    });
  };
  const finishEdit = (kind, id, text, save, restore) => {
    if (save) (kind === 'category' ? csUpdateCategoryLabel : csUpdateItemText)(id, text);
    setCsEdit(null);
    if (restore) returnEditFocus(kind, id);
  };
  var csMoveItem = typeof props.csMoveItem === 'function' ? props.csMoveItem : function () {};
  var csRegenerateItem = typeof props.csRegenerateItem === 'function' ? props.csRegenerateItem : function () {};
  var csRegenerateItemImage = typeof props.csRegenerateItemImage === 'function' ? props.csRegenerateItemImage : function () {};
  var csUploadItemImage = typeof props.csUploadItemImage === 'function' ? props.csUploadItemImage : function () {};
  var csClearItemImage = typeof props.csClearItemImage === 'function' ? props.csClearItemImage : function () {};
  var csDeleteItem = typeof props.csDeleteItem === 'function' ? props.csDeleteItem : function () {};
  var csAddItem = typeof props.csAddItem === 'function' ? props.csAddItem : function () {};
  var csAddCategory = props.csAddCategory;
  var csDeleteCategory = props.csDeleteCategory;
  var csAddItemManual = props.csAddItemManual;
  // With no AI connected, a typed card is added exactly as written instead of through the AI.
  var csAiHardBlocked = function () {
    return typeof window !== 'undefined' && (window._alloQrBlocked === true || window.__alloStudentAiDisabled === true || window.__alloAiSecretsLocked === true);
  };
  var csAiTextOn = function () {
    try {
      if (csAiHardBlocked()) return false;
      if (typeof window !== 'undefined' && typeof window.__alloAiUsable === 'function' && !window.__alloAiUsable('text')) return false;
      var resolve = typeof window !== 'undefined' ? window.__alloResolveAiCapability : null;
      return typeof resolve === 'function' ? !!resolve().text : true;
    } catch (_) {
      return true;
    }
  };
  var csAddTyped = function (catId, text, categories) {
    if (!csAiTextOn() && typeof csAddItemManual === 'function') {
      csAddItemManual(catId, text);
      setCsAddingCatId(null);
      setCsAddingText('');
      return;
    }
    csAddItem(catId, text, categories);
  };
  // Image refinement (image-to-image edit) — mirrors glossary refine pattern.
  var csRefineItemImage = props.csRefineItemImage;
  var csRefinementInputs = props.csRefinementInputs && typeof props.csRefinementInputs === 'object' ? props.csRefinementInputs : {};
  var setCsRefinementInputs = props.setCsRefinementInputs || function () {};
  var conceptSortAutoRemoveWords = props.conceptSortAutoRemoveWords;
  var setConceptSortAutoRemoveWords = props.setConceptSortAutoRemoveWords || function () {};
  var closeConceptSort = props.closeConceptSort;
  var handleGenerateConceptItem = props.handleGenerateConceptItem;
  var handleGameScoreUpdate = props.handleGameScoreUpdate;
  var handleGameCompletion = props.handleGameCompletion;
  var handleExplainConceptSortItem = props.handleExplainConceptSortItem;
  var playSound = props.playSound;
  var ErrorBoundary = props.ErrorBoundary;
  var ConceptSortGame = props.ConceptSortGame;
  // Cards whose categoryId names no category are invisible in the category
  // lists and left out of play; list them in their own group to be assigned.
  var reviewCategories = Array.isArray(generatedContent && generatedContent.data && generatedContent.data.categories) ? generatedContent.data.categories.filter(Boolean) : [];
  var reviewItems = Array.isArray(generatedContent && generatedContent.data && generatedContent.data.items) ? generatedContent.data.items.filter(Boolean) : [];
  var orphanItems = reviewItems.filter(function (it) {
    return it && !reviewCategories.some(function (c) {
      return String(c.id) === String(it.categoryId);
    });
  });
  var reviewGroups = orphanItems.length ? reviewCategories.concat([{
    id: '__uncategorized',
    label: t('concept_sort.uncategorized_group') || 'Uncategorized: fix before students play',
    __orphans: true
  }]) : reviewCategories;
  var csAiDoor = function (kind) {
    try {
      if (csAiHardBlocked()) return {
        disabled: true,
        title: _conceptSortText(t, 'ai.setup_required', 'AI setup required')
      };
      if (typeof window !== 'undefined' && typeof window.__alloAiUsable === 'function' && !window.__alloAiUsable(kind || 'text')) {
        return {
          disabled: true,
          title: _conceptSortText(t, 'ai.setup_required', 'AI setup required')
        };
      }
      return typeof window !== 'undefined' && typeof window.__alloAiSetupDoorway === 'function' ? window.__alloAiSetupDoorway(kind, t) : null;
    } catch (_) {
      return null;
    }
  };
  var csTextDoor = csAiDoor('text');
  var csImgDoor = csAiDoor('images');
  var csEditDoor = csAiDoor('imageEdit');
  var csAnyAiDoorDisabled = !!(csTextDoor?.disabled || csImgDoor?.disabled || csEditDoor?.disabled);
  var bionicOn = typeof window !== 'undefined' && typeof window.__alloUseBionic === 'function' ? window.__alloUseBionic() : false;
  var bt = function (s) {
    return bionicOn && typeof s === 'string' && typeof window !== 'undefined' && typeof window.__alloBionicReact === 'function' ? window.__alloBionicReact(s) : s;
  };
  var playableConceptSortData = React.useMemo(function () {
    var raw = generatedContent && generatedContent.data;
    if (!raw || typeof raw !== 'object') return raw;
    if (isTeacherMode && !isIndependentMode) return raw;
    var cats = Array.isArray(raw.categories) ? raw.categories.filter(function (c) {
      return c && c.isSelected !== false && c.selected !== false;
    }) : raw.categories;
    var allowedCatIds = Array.isArray(cats) ? new Set(cats.map(function (c) {
      return String(c.id);
    })) : null;
    var items = Array.isArray(raw.items) ? raw.items.filter(function (it) {
      if (!it || it.isSelected === false || it.selected === false) return false;
      return !allowedCatIds || allowedCatIds.has(String(it.categoryId));
    }) : raw.items;
    return cats === raw.categories && items === raw.items ? raw : Object.assign({}, raw, {
      categories: cats,
      items: items
    });
  }, [generatedContent && generatedContent.data, isTeacherMode, isIndependentMode]);
  var playableCats = Array.isArray(playableConceptSortData?.categories) ? playableConceptSortData.categories : [];
  var playableItems = Array.isArray(playableConceptSortData?.items) ? playableConceptSortData.items : [];
  var reasoningAudit = conceptSortAuditReasoning(studentReasoning, playableConceptSortData);
  var downloadConceptSortPortfolio = function () {
    if (!studentReasoning.trim()) return;
    var html = conceptSortBuildPortfolioHtml({
      studentName: props.studentName || '',
      title: generatedContent?.title || _conceptSortText(t, 'concept_sort.default_title', 'Concept Sort'),
      data: playableConceptSortData,
      reasoningText: studentReasoning,
      audit: reasoningAudit,
      includeAnswerKey: false
    });
    var slug = String(generatedContent?.title || 'concept-sort').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 36) || 'concept-sort';
    var blob = new Blob([html], {
      type: 'text/html;charset=utf-8'
    });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'concept-sort-portfolio-' + slug + '.html';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () {
      try {
        URL.revokeObjectURL(url);
      } catch (_) {}
    }, 1000);
  };
  var reviewQuery = String(reviewFilter || '').trim().toLowerCase();
  var filteredReviewItemCount = reviewQuery ? reviewItems.filter(function (it) {
    if (!it) return false;
    var cat = reviewCategories.find(function (c) {
      return String(c.id) === String(it.categoryId);
    });
    return (String(it.content || '') + ' ' + String(cat?.label || '')).toLowerCase().indexOf(reviewQuery) !== -1;
  }).length : reviewItems.length;
  return /*#__PURE__*/React.createElement("div", {
    className: "space-y-6 h-full flex flex-col",
    "data-help-key": "concept_sort_panel"
  }, /*#__PURE__*/React.createElement("style", {
    id: "allo-concept-sort-a11y-css"
  }, "[data-help-key=\"concept_sort_panel\"] button,[data-help-key=\"concept_sort_panel\"] input,[data-help-key=\"concept_sort_panel\"] select,[data-help-key=\"concept_sort_panel\"] textarea{touch-action:manipulation;box-sizing:border-box}\n[data-help-key=\"concept_sort_panel\"] :focus-visible,[data-concept-sort-editor] :focus-visible,[data-concept-sort-action]:focus-visible,[data-concept-sort-edit]:focus-visible{outline:3px solid #4338ca;outline-offset:2px}\n[data-concept-sort-edit]::after{content:\" \\270E\";opacity:0.55;font-size:0.8em;font-weight:600;margin-inline-start:0.25rem}\n[data-concept-sort-edit]:hover::after,[data-concept-sort-edit]:focus-visible::after{opacity:1}\n[data-help-key=\"concept_sort_panel\"] :where([data-concept-sort-edit], [data-concept-sort-action], [data-concept-sort-reset-scale=\"true\"], [data-concept-sort-filter-clear]) { background-color: transparent; }\n:is(.theme-contrast,[data-reading-theme=\"highContrast\"]) [data-help-key=\"concept_sort_panel\"] :focus-visible{outline:3px solid #ffff00!important;outline-offset:2px}\n@media(forced-colors:active){[data-help-key=\"concept_sort_panel\"] :focus-visible,[data-concept-sort-editor] :focus-visible,[data-concept-sort-action]:focus-visible,[data-concept-sort-edit]:focus-visible{outline-color:Highlight}[data-help-key=\"concept_sort_panel\"] button,[data-help-key=\"concept_sort_panel\"] input,[data-help-key=\"concept_sort_panel\"] select,[data-help-key=\"concept_sort_panel\"] textarea{border:1px solid ButtonText}}\n@media(prefers-reduced-motion:reduce){[data-help-key=\"concept_sort_panel\"] *,[data-help-key=\"concept_sort_panel\"] *::before,[data-help-key=\"concept_sort_panel\"] *::after{animation-duration:0.01ms!important;animation-iteration-count:1!important;transition-duration:0.01ms!important}}\n@media screen {\n  /* Tinted & Dim Reading Themes */\n  :where([data-reading-theme]:not([data-reading-theme=\"\"]):not([data-reading-theme=\"default\"]):not([data-reading-theme=\"dark\"]):not([data-reading-theme=\"highContrast\"])) [data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"] { color: var(--allo-rt-fg, #432714) !important; }\n  :where([data-reading-theme]:not([data-reading-theme=\"\"]):not([data-reading-theme=\"default\"]):not([data-reading-theme=\"dark\"]):not([data-reading-theme=\"highContrast\"])) [data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"] :where([data-concept-sort-teacher-bar], [data-concept-sort-launch=\"true\"], [data-concept-sort-reasoning], [data-concept-sort-review-bar=\"true\"], [data-help-key=\"concept_sort_category\"], [data-help-key=\"concept_sort_item\"], [data-concept-sort-add-item-row=\"true\"], [data-help-key=\"concept_sort_add_category_row\"]) { background-image: none !important; background-color: var(--allo-rt-surface-raised, #fffaf5) !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }\n  :where([data-reading-theme]:not([data-reading-theme=\"\"]):not([data-reading-theme=\"default\"]):not([data-reading-theme=\"dark\"]):not([data-reading-theme=\"highContrast\"])) [data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"] :where([data-concept-sort-cat-header=\"true\"], [data-concept-sort-cat-body=\"true\"], [data-help-key=\"concept_sort_image_scale\"], [data-concept-sort-review-bar=\"true\"] label, [data-concept-sort-review-bar=\"true\"] .rounded-full, [data-concept-sort-snapshot] span, [data-concept-sort-reasoning-audit] .rounded-full, [data-concept-sort-launch=\"true\"] .bg-indigo-100) { background-color: var(--allo-rt-surface-muted, #f6dcc9) !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }\n  :where([data-reading-theme]:not([data-reading-theme=\"\"]):not([data-reading-theme=\"default\"]):not([data-reading-theme=\"dark\"]):not([data-reading-theme=\"highContrast\"])) [data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"] :where(h1, h2, h3, h4, p, div, span, label, strong) { color: var(--allo-rt-fg, #432714) !important; }\n  :where([data-reading-theme]:not([data-reading-theme=\"\"]):not([data-reading-theme=\"default\"]):not([data-reading-theme=\"dark\"]):not([data-reading-theme=\"highContrast\"])) [data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"] :where(input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=file]), select, textarea) { background-color: var(--allo-rt-control, #fffaf5) !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }\n  :where([data-reading-theme]:not([data-reading-theme=\"\"]):not([data-reading-theme=\"default\"]):not([data-reading-theme=\"dark\"]):not([data-reading-theme=\"highContrast\"])) [data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"] button { background-image: none !important; background-color: var(--allo-rt-control, #fffaf5) !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }\n  :where([data-reading-theme]:not([data-reading-theme=\"\"]):not([data-reading-theme=\"default\"]):not([data-reading-theme=\"dark\"]):not([data-reading-theme=\"highContrast\"])) [data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"] button:is([data-concept-sort-edit], [data-concept-sort-reset-scale=\"true\"], [data-concept-sort-filter-clear]) { background-color: transparent !important; border: 0 !important; color: var(--allo-rt-fg, #432714) !important; }\n  :where([data-reading-theme]:not([data-reading-theme=\"\"]):not([data-reading-theme=\"default\"]):not([data-reading-theme=\"dark\"]):not([data-reading-theme=\"highContrast\"])) [data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"] [data-concept-sort-cat-body=\"true\"] .bg-rose-50 { background-color: var(--allo-rt-surface-raised, #fffaf5) !important; border-color: var(--allo-rt-err, #b21f24) !important; color: var(--allo-rt-err, #b21f24) !important; }\n  :where([data-reading-theme]:not([data-reading-theme=\"\"]):not([data-reading-theme=\"default\"]):not([data-reading-theme=\"dark\"]):not([data-reading-theme=\"highContrast\"])) [data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"] button:is([data-help-key=\"concept_sort_start_button\"], .bg-indigo-700, .bg-emerald-700, .bg-amber-700, [data-concept-sort-listen][aria-pressed=\"true\"], [data-concept-sort-reasoning-toggle][aria-expanded=\"true\"]):not(:disabled) { background-color: var(--allo-rt-link, #1e4ed2) !important; border-color: var(--allo-rt-link, #1e4ed2) !important; color: #ffffff !important; }\n  :where([data-reading-theme]:not([data-reading-theme=\"\"]):not([data-reading-theme=\"default\"]):not([data-reading-theme=\"dark\"]):not([data-reading-theme=\"highContrast\"])) [data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"] button:disabled { border-style: dashed !important; opacity: 0.72 !important; }\n  /* Dark Mode & Dark Reading Theme */\n  :is(.theme-dark, html.dark, [data-reading-theme=\"dark\"]) [data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"] { color-scheme: dark; color: #f8fafc !important; }\n  :is(.theme-dark, html.dark, [data-reading-theme=\"dark\"]) [data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"] :where([data-concept-sort-teacher-bar], [data-concept-sort-launch=\"true\"], [data-concept-sort-reasoning], [data-concept-sort-review-bar=\"true\"], [data-help-key=\"concept_sort_category\"], [data-concept-sort-add-item-row=\"true\"], [data-help-key=\"concept_sort_add_category_row\"]) { background-image: none !important; background-color: #1e293b !important; border-color: #475569 !important; color: #f8fafc !important; }\n  :is(.theme-dark, html.dark, [data-reading-theme=\"dark\"]) [data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"] :where([data-concept-sort-cat-body=\"true\"], [data-help-key=\"concept_sort_item\"], [data-help-key=\"concept_sort_image_scale\"], [data-concept-sort-review-bar=\"true\"] label, [data-concept-sort-review-bar=\"true\"] .rounded-full, [data-concept-sort-snapshot] span) { background-color: #0f172a !important; border-color: #475569 !important; color: #f8fafc !important; }\n  :is(.theme-dark, html.dark, [data-reading-theme=\"dark\"]) [data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"] [data-concept-sort-cat-header=\"true\"] { background-color: #312e81 !important; border-color: #6366f1 !important; color: #e0e7ff !important; }\n  :is(.theme-dark, html.dark, [data-reading-theme=\"dark\"]) [data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"] [data-concept-sort-uncategorized=\"true\"] [data-concept-sort-cat-header=\"true\"] { background-color: #4c0519 !important; border-color: #fb7185 !important; color: #ffe4e6 !important; }\n  :is(.theme-dark, html.dark, [data-reading-theme=\"dark\"]) [data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"] [data-concept-sort-launch=\"true\"] .bg-indigo-100 { background-color: #312e81 !important; color: #c7d2fe !important; }\n  :is(.theme-dark, html.dark, [data-reading-theme=\"dark\"]) [data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"] :where(h1, h2, h3, h4, p, div, label, strong) { color: #f1f5f9 !important; }\n  :is(.theme-dark, html.dark, [data-reading-theme=\"dark\"]) [data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"] :where(.text-slate-600, .text-slate-700) { color: #cbd5e1 !important; }\n  :is(.theme-dark, html.dark, [data-reading-theme=\"dark\"]) [data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"] :where(.text-indigo-800, .text-indigo-900, .text-indigo-700) { color: #c7d2fe !important; }\n  :is(.theme-dark, html.dark, [data-reading-theme=\"dark\"]) [data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"] :where(.text-amber-800, .text-amber-700) { color: #fde68a !important; }\n  :is(.theme-dark, html.dark, [data-reading-theme=\"dark\"]) [data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"] :where(.text-emerald-700, .text-emerald-900) { color: #86efac !important; }\n  :is(.theme-dark, html.dark, [data-reading-theme=\"dark\"]) [data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"] :where(.text-rose-800, .text-rose-700, .text-red-700) { color: #fecaca !important; }\n  :is(.theme-dark, html.dark, [data-reading-theme=\"dark\"]) [data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"] [data-concept-sort-cat-body=\"true\"] .bg-rose-50 { background-color: #450a0a !important; border-color: #f87171 !important; color: #fecaca !important; }\n  :is(.theme-dark, html.dark, [data-reading-theme=\"dark\"]) [data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"] [data-concept-sort-reasoning-audit] .bg-indigo-50 { background-color: #312e81 !important; border-color: #818cf8 !important; color: #e0e7ff !important; }\n  :is(.theme-dark, html.dark, [data-reading-theme=\"dark\"]) [data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"] [data-concept-sort-reasoning-audit] .bg-emerald-50 { background-color: #064e3b !important; border-color: #34d399 !important; color: #d1fae5 !important; }\n  :is(.theme-dark, html.dark, [data-reading-theme=\"dark\"]) [data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"] :where(input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=file]), select, textarea) { background-color: #0b1220 !important; border-color: #64748b !important; color: #f8fafc !important; }\n  :is(.theme-dark, html.dark, [data-reading-theme=\"dark\"]) [data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"] :where(input, textarea)::placeholder { color: #94a3b8 !important; opacity: 1 !important; }\n  :is(.theme-dark, html.dark, [data-reading-theme=\"dark\"]) [data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"] button { background-color: #1e293b !important; border: 1px solid #64748b !important; color: #f8fafc !important; }\n  :is(.theme-dark, html.dark, [data-reading-theme=\"dark\"]) [data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"] button:is([data-concept-sort-edit], [data-concept-sort-reset-scale=\"true\"], [data-concept-sort-filter-clear]) { background-color: transparent !important; border: 0 !important; color: #f8fafc !important; }\n  :is(.theme-dark, html.dark, [data-reading-theme=\"dark\"]) [data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"] button[data-concept-sort-reset-scale=\"true\"] { color: #fde68a !important; }\n  :is(.theme-dark, html.dark, [data-reading-theme=\"dark\"]) [data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"] button[data-concept-sort-action] { background-color: #1e293b !important; border: 1px solid #475569 !important; color: #e2e8f0 !important; }\n  :is(.theme-dark, html.dark, [data-reading-theme=\"dark\"]) [data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"] button:is([data-help-key=\"concept_sort_start_button\"], .bg-indigo-700, .bg-emerald-700, .bg-amber-700, [data-concept-sort-reasoning-toggle][aria-expanded=\"true\"]):not(:disabled) { background-color: #4338ca !important; border-color: #a5b4fc !important; color: #ffffff !important; }\n  :is(.theme-dark, html.dark, [data-reading-theme=\"dark\"]) [data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"] button[data-concept-sort-listen][aria-pressed=\"true\"] { background-color: #881337 !important; border-color: #fda4af !important; color: #ffe4e6 !important; }\n  :is(.theme-dark, html.dark, [data-reading-theme=\"dark\"]) [data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"] button:disabled { border-style: dashed !important; opacity: 0.72 !important; color: #cbd5e1 !important; }\n  /* High Contrast Mode & High Contrast Reading Theme */\n  :is(.theme-contrast, [data-reading-theme=\"highContrast\"]) [data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"] { color-scheme: dark; color: #ffff00 !important; }\n  :is(.theme-contrast, [data-reading-theme=\"highContrast\"]) [data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"] :where([data-concept-sort-teacher-bar], [data-concept-sort-launch=\"true\"], [data-concept-sort-reasoning], [data-concept-sort-review-bar=\"true\"], [data-help-key=\"concept_sort_category\"], [data-concept-sort-cat-header=\"true\"], [data-concept-sort-cat-body=\"true\"], [data-help-key=\"concept_sort_item\"], [data-concept-sort-add-item-row=\"true\"], [data-help-key=\"concept_sort_add_category_row\"], [data-help-key=\"concept_sort_image_scale\"], [data-concept-sort-review-bar=\"true\"] label, [data-concept-sort-review-bar=\"true\"] .rounded-full, [data-concept-sort-snapshot] span, [data-concept-sort-reasoning-audit] .rounded-full, [data-concept-sort-launch=\"true\"] .bg-indigo-100) { background-image: none !important; background-color: #000000 !important; border: 2px solid #ffff00 !important; color: #ffff00 !important; }\n  :is(.theme-contrast, [data-reading-theme=\"highContrast\"]) [data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"] :where(h1, h2, h3, h4, p, div, span, label, strong) { color: #ffff00 !important; }\n  :is(.theme-contrast, [data-reading-theme=\"highContrast\"]) [data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"] :where([data-concept-sort-cat-body=\"true\"] .bg-rose-50, [data-concept-sort-uncategorized=\"true\"] [data-concept-sort-cat-header=\"true\"]) { background-color: #000000 !important; border: 2px solid #ff8080 !important; color: #ff8080 !important; }\n  :is(.theme-contrast, [data-reading-theme=\"highContrast\"]) [data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"] [data-concept-sort-reasoning-audit] .bg-emerald-50 { border-color: #00ff00 !important; color: #00ff00 !important; }\n  :is(.theme-contrast, [data-reading-theme=\"highContrast\"]) [data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"] :where(input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=file]), select, textarea) { background-color: #000000 !important; border: 2px solid #ffff00 !important; color: #ffff00 !important; }\n  :is(.theme-contrast, [data-reading-theme=\"highContrast\"]) [data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"] :where(input, textarea)::placeholder { color: #cbd5e1 !important; opacity: 1 !important; }\n  :is(.theme-contrast, [data-reading-theme=\"highContrast\"]) [data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"] button { background-image: none !important; background-color: #000000 !important; border: 2px solid #ffff00 !important; color: #ffff00 !important; }\n  :is(.theme-contrast, [data-reading-theme=\"highContrast\"]) [data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"] button:is([data-concept-sort-edit], [data-concept-sort-reset-scale=\"true\"], [data-concept-sort-filter-clear]) { background-color: transparent !important; border: 0 !important; color: #00ffff !important; }\n  :is(.theme-contrast, [data-reading-theme=\"highContrast\"]) [data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"] button:is([data-help-key=\"concept_sort_start_button\"], .bg-indigo-700, .bg-emerald-700, .bg-amber-700, [data-concept-sort-listen][aria-pressed=\"true\"], [data-concept-sort-reasoning-toggle][aria-expanded=\"true\"]):not(:disabled) { background-color: #ffff00 !important; border: 2px solid #ffff00 !important; color: #000000 !important; }\n  :is(.theme-contrast, [data-reading-theme=\"highContrast\"]) [data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"] button:is([data-help-key=\"concept_sort_start_button\"], .bg-indigo-700, .bg-emerald-700, .bg-amber-700, [data-concept-sort-listen][aria-pressed=\"true\"], [data-concept-sort-reasoning-toggle][aria-expanded=\"true\"]):not(:disabled) span { color: #000000 !important; }\n  :is(.theme-contrast, [data-reading-theme=\"highContrast\"]) [data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"] button:disabled { background-color: #000000 !important; border: 2px dashed #94a3b8 !important; color: #cbd5e1 !important; opacity: 1 !important; }\n}"), isTeacherMode && !isIndependentMode && /*#__PURE__*/React.createElement("div", {
    "data-concept-sort-teacher-bar": true,
    className: "bg-indigo-50 p-4 rounded-lg border border-indigo-100 mb-6 flex justify-between items-center flex-wrap gap-4"
  }, /*#__PURE__*/React.createElement("div", {
    className: "text-sm text-indigo-800"
  }, /*#__PURE__*/React.createElement("strong", null, String(t('simplified.udl_goal') || 'UDL Goal').split(':')[0], ":"), " ", t('concept_sort.udl_goal_desc')), /*#__PURE__*/React.createElement("div", {
    className: "flex flex-wrap items-center gap-2"
  }, KR && csAudio && csAudio.totalCount > 0 && /*#__PURE__*/React.createElement(KR.KaraokeAudioControls, {
    audio: csAudio,
    isTeacherMode: true,
    t: t
  }), /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: handleSetIsConceptSortGameToTrue,
    "data-help-key": "concept_sort_start_button",
    className: "min-h-11 flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-700 transition-all motion-reduce:transition-none shadow-sm"
  }, /*#__PURE__*/React.createElement(Filter, {
    size: 14,
    "aria-hidden": "true"
  }), " ", isTeacherMode && !isIndependentMode ? _conceptSortText(t, 'concept_sort.preview', 'Preview Activity') : _conceptSortText(t, 'concept_sort.start', 'Start Concept Sort'))), csAnyAiDoorDisabled && typeof window !== 'undefined' && typeof window.AlloAiSetupNotice === 'function' && /*#__PURE__*/React.createElement("div", {
    className: "w-full"
  }, /*#__PURE__*/React.createElement(window.AlloAiSetupNotice, {
    t: t,
    kind: csImgDoor?.disabled ? 'images' : csEditDoor?.disabled ? 'imageEdit' : 'text'
  }))), !isTeacherMode || isIndependentMode ? /*#__PURE__*/React.createElement("div", {
    "data-concept-sort-launch": "true",
    className: "flex flex-col items-center justify-center p-8 sm:p-12 bg-slate-50 rounded-xl border-2 border-dashed border-slate-200 text-center animate-in motion-reduce:animate-none fade-in zoom-in duration-300 my-auto space-y-5"
  }, /*#__PURE__*/React.createElement("div", {
    className: "bg-indigo-100 p-4 rounded-full"
  }, /*#__PURE__*/React.createElement(Filter, {
    size: 48,
    "aria-hidden": "true",
    className: "text-indigo-500"
  })), /*#__PURE__*/React.createElement("h3", {
    className: "text-xl font-black text-slate-700"
  }, _conceptSortText(t, 'concept_sort.ready_title', 'Ready to Sort Concepts?')), /*#__PURE__*/React.createElement("p", {
    className: "text-slate-600 max-w-md"
  }, bt(_conceptSortText(t, 'concept_sort.ready_desc', 'Sort each card into the category where it fits best.'))), playableCats.length > 0 && /*#__PURE__*/React.createElement("div", {
    "data-concept-sort-snapshot": true,
    className: "flex flex-col items-center gap-2 max-w-xl"
  }, /*#__PURE__*/React.createElement("span", {
    className: "text-xs font-bold text-indigo-800 bg-indigo-50 border border-indigo-200 rounded-full px-3 py-1"
  }, _conceptSortText(t, 'concept_sort.snapshot_counts', '{categories} categories · {items} cards').replace('{categories}', String(playableCats.length)).replace('{items}', String(playableItems.length))), /*#__PURE__*/React.createElement("div", {
    className: "flex flex-wrap items-center justify-center gap-1.5"
  }, playableCats.map(function (c) {
    var isCatSpeaking = Boolean(csAudio && csAudio.isPlaying && csAudio.activeGroupKey === 'cat:' + String(c.id));
    return /*#__PURE__*/React.createElement("span", {
      key: c.id,
      "data-karaoke-active": isCatSpeaking ? 'true' : undefined,
      className: `rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors motion-reduce:transition-none ${isCatSpeaking ? 'bg-amber-100 border-amber-400 text-slate-950 ring-2 ring-amber-400' : 'bg-white border-slate-300 text-slate-700'}`
    }, bt(c.label));
  }))), /*#__PURE__*/React.createElement("div", {
    className: "flex flex-wrap items-center justify-center gap-3 motion-reduce:animate-none"
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: handleSetIsConceptSortGameToTrue,
    "data-help-key": "concept_sort_start_button",
    className: "min-h-11 px-8 py-4 bg-indigo-600 text-white font-bold text-lg rounded-xl shadow-lg hover:bg-indigo-700 hover:scale-105 motion-reduce:hover:scale-100 transition-all motion-reduce:transition-none flex items-center gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
  }, /*#__PURE__*/React.createElement(Gamepad2, {
    size: 24,
    "aria-hidden": "true",
    className: "fill-current text-yellow-300"
  }), " ", _conceptSortText(t, 'concept_sort.start_action', 'Start Concept Sort')), /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-concept-sort-listen": true,
    "aria-pressed": effectiveSpeakingCs,
    onClick: function () {
      if (useCsKaraoke) {
        csAudio.togglePlayAll();
        return;
      }
      var catNames = playableCats.map(function (c) {
        return c.label;
      }).filter(Boolean).join(', ');
      speakConceptSortText([_conceptSortText(t, 'concept_sort.ready_title', 'Ready to sort'), _conceptSortText(t, 'concept_sort.ready_desc', ''), catNames ? _conceptSortText(t, 'concept_sort.categories_prefix', 'Categories') + ': ' + catNames : ''].filter(Boolean).join('. '));
    },
    className: `min-h-11 px-4 py-2 rounded-xl border text-sm font-bold transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 ${effectiveSpeakingCs ? 'border-rose-300 bg-rose-100 text-rose-900 hover:bg-rose-200' : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-100'}`
  }, /*#__PURE__*/React.createElement("span", {
    "aria-hidden": "true"
  }, effectiveSpeakingCs ? '⏹ ' : '🔊 '), effectiveSpeakingCs ? _conceptSortText(t, 'common.stop', 'Stop') : _conceptSortText(t, 'concept_sort.listen_instructions', 'Listen')), /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-concept-sort-reasoning-toggle": true,
    "aria-expanded": reasoningOpen,
    "aria-controls": "concept-sort-reasoning-panel",
    onClick: () => setReasoningOpen(v => !v),
    className: `min-h-11 px-4 py-2 rounded-xl border text-sm font-bold transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 ${reasoningOpen ? 'border-indigo-400 bg-indigo-100 text-indigo-950 hover:bg-indigo-200/80' : 'border-indigo-300 bg-white text-indigo-800 hover:bg-indigo-50'}`
  }, reasoningOpen ? _conceptSortText(t, 'concept_sort.hide_reasoning', 'Hide reasoning notes') : _conceptSortText(t, 'concept_sort.explain_reasoning', 'Explain your sorting'))), reasoningOpen && /*#__PURE__*/React.createElement("div", {
    id: "concept-sort-reasoning-panel",
    "data-concept-sort-reasoning": true,
    className: "w-full max-w-xl text-left bg-white rounded-xl border border-indigo-200 p-4 shadow-sm space-y-2"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex flex-wrap items-center justify-between gap-2"
  }, /*#__PURE__*/React.createElement("label", {
    htmlFor: "concept-sort-reasoning-input",
    className: "block text-xs font-bold text-indigo-900 uppercase tracking-wider"
  }, _conceptSortText(t, 'concept_sort.reasoning_label', 'Why did you group the cards this way?')), studentReasoning.trim().length > 0 && typeof props.handleStudentInput === 'function' && /*#__PURE__*/React.createElement("span", {
    role: "status",
    "data-concept-sort-reasoning-saved": "true",
    className: "text-xs font-semibold text-emerald-700"
  }, "✓ ", _conceptSortText(t, 'common.saved_on_device', 'Saved on this device'))), /*#__PURE__*/React.createElement("textarea", {
    id: "concept-sort-reasoning-input",
    rows: 3,
    maxLength: 2000,
    value: studentReasoning,
    onChange: e => updateStudentReasoning(e.target.value),
    placeholder: _conceptSortText(t, 'concept_sort.reasoning_placeholder', 'Explain a pattern or rule you used to sort the concepts...'),
    className: "w-full text-sm border border-slate-300 rounded-lg p-2.5 text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
  }), studentReasoning.trim().length > 0 && /*#__PURE__*/React.createElement("div", {
    "data-concept-sort-reasoning-audit": true,
    className: "flex flex-wrap items-center gap-1.5 text-xs"
  }, /*#__PURE__*/React.createElement("span", {
    className: "rounded-full bg-indigo-50 border border-indigo-200 px-2.5 py-0.5 font-bold text-indigo-900"
  }, reasoningAudit.matchedCategories.length, "/", reasoningAudit.totalCategories, " ", _conceptSortText(t, 'concept_sort.categories_named', 'categories named')), reasoningAudit.matchedItems.length > 0 && /*#__PURE__*/React.createElement("span", {
    className: "rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 font-bold text-emerald-900"
  }, "✓ ", reasoningAudit.matchedItems.length, " ", _conceptSortText(t, 'concept_sort.cards_cited', 'card(s) cited')), reasoningAudit.hasRuleOrPattern && /*#__PURE__*/React.createElement("span", {
    className: "rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 font-bold text-emerald-900"
  }, "✓ ", _conceptSortText(t, 'concept_sort.rule_detected', 'Sorting rule explained')), /*#__PURE__*/React.createElement("span", {
    className: "text-slate-600"
  }, _conceptSortText(t, 'concept_sort.udl_note', 'UDL: ideas only (0% spelling penalty)'))), /*#__PURE__*/React.createElement("div", {
    className: "flex flex-wrap items-center justify-between gap-2"
  }, typeof window !== 'undefined' && typeof window.AlloDictationButton === 'function' && React.createElement(window.AlloDictationButton, {
    t,
    language: generatedContent?.config?.language,
    onTranscript: spoken => {
      var sep = studentReasoning && !/\s$/.test(studentReasoning) ? ' ' : '';
      updateStudentReasoning(studentReasoning + sep + spoken);
    }
  }), /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-concept-sort-download-portfolio": true,
    disabled: !studentReasoning.trim(),
    onClick: downloadConceptSortPortfolio,
    className: "min-h-11 rounded-lg border border-indigo-300 bg-indigo-50 hover:bg-indigo-100 disabled:opacity-50 disabled:cursor-not-allowed px-3 py-1.5 text-xs font-bold text-indigo-900 transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
  }, "📄 ", _conceptSortText(t, 'concept_sort.download_portfolio', 'Download Sort Portfolio (HTML)'))))) : generatedContent?.data && generatedContent?.data.categories && /*#__PURE__*/React.createElement("div", {
    className: "space-y-4 overflow-y-auto pr-2"
  }, /*#__PURE__*/React.createElement("div", {
    "data-concept-sort-review-bar": "true",
    className: "flex items-center justify-between flex-wrap gap-2 bg-amber-50 border border-amber-200 rounded-xl p-3"
  }, /*#__PURE__*/React.createElement("div", {
    className: "min-w-0"
  }, /*#__PURE__*/React.createElement("div", {
    className: "text-sm font-black text-amber-800"
  }, "📝 ", t('concept_sort.review_title') || 'Pre-Activity Review'), /*#__PURE__*/React.createElement("div", {
    className: "text-xs text-amber-800"
  }, t('concept_sort.pre_activity_help') || 'Edit categories and items before students play. AI outputs sometimes need tweaks.')), /*#__PURE__*/React.createElement("div", {
    className: "flex items-center gap-3 flex-wrap"
  }, (generatedContent?.data.items || []).some(it => it && it.image) && /*#__PURE__*/React.createElement("div", {
    className: "flex items-center gap-2 bg-white/80 border border-amber-200 rounded-full px-2 py-1 min-h-11",
    "data-help-key": "concept_sort_image_scale"
  }, /*#__PURE__*/React.createElement("label", {
    htmlFor: "concept-sort-image-scale-rv",
    className: "text-xs font-bold text-amber-800 uppercase tracking-wider"
  }, t('concept_sort.image_size_word') || 'Size'), /*#__PURE__*/React.createElement("input", {
    id: "concept-sort-image-scale-rv",
    type: "range",
    min: "0.5",
    max: "3.0",
    step: "0.05",
    value: conceptSortImageScale,
    onChange: e => setConceptSortImageScale(parseFloat(e.target.value) || 2.0),
    "aria-label": (t('concept_sort.image_scale_label') || 'Card image size') + ', ' + _conceptSortText(t, 'concept_sort.image_scale_times', '{scale} times').replace('{scale}', conceptSortImageScale.toFixed(2)),
    "aria-valuetext": _conceptSortText(t, 'concept_sort.image_scale_times', '{scale} times').replace('{scale}', conceptSortImageScale.toFixed(2)),
    title: t('concept_sort.image_scale_hint') || 'Scales card visuals in the review panel and during play.',
    className: "min-h-11 w-24 sm:w-32 accent-amber-600"
  }), /*#__PURE__*/React.createElement("span", {
    className: "text-xs font-mono text-amber-800 min-w-[2.5em] text-right"
  }, conceptSortImageScale.toFixed(2), "×"), /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-concept-sort-reset-scale": "true",
    onClick: () => setConceptSortImageScale(2.0),
    className: "min-h-11 min-w-11 px-2 text-xs text-amber-800 hover:text-amber-900 hover:underline",
    title: t('concept_sort.image_size_reset_aria') || 'Reset image size to default',
    "aria-label": t('concept_sort.image_size_reset_aria') || 'Reset image size to default'
  }, t('common.reset') || 'Reset')), typeof setConceptSortAutoRemoveWords === 'function' && /*#__PURE__*/React.createElement("label", {
    hidden: !!csEditDoor?.disabled,
    className: `min-h-11 ${csEditDoor?.disabled ? 'hidden' : 'flex'} items-center gap-1.5 bg-white/80 border border-amber-200 rounded-full px-2.5 py-1 cursor-pointer text-xs font-bold text-amber-800 uppercase tracking-wider`,
    title: t('concept_sort.auto_remove_tooltip') || 'Run an image-to-image edit after each generation to remove leftover text/labels'
  }, /*#__PURE__*/React.createElement("input", {
    type: "checkbox",
    checked: !!conceptSortAutoRemoveWords,
    disabled: !!csEditDoor?.disabled,
    onChange: e => setConceptSortAutoRemoveWords(!!e.target.checked),
    className: "h-4 w-4 accent-amber-600",
    "aria-label": t('concept_sort.auto_remove_aria') || 'Auto-remove text from generated images'
  }), t('concept_sort.auto_remove_label') || 'Auto-remove text'), /*#__PURE__*/React.createElement("span", {
    className: "text-xs font-bold text-amber-800 bg-white/80 border border-amber-200 rounded-full px-2 py-0.5"
  }, t('concept_sort.review_counts', {
    categories: reviewCategories.length,
    items: reviewItems.length
  }) || `${reviewCategories.length} categories · ${reviewItems.length} items`))), reviewItems.length >= 6 && /*#__PURE__*/React.createElement("div", {
    className: "flex flex-wrap items-center gap-2"
  }, /*#__PURE__*/React.createElement("div", {
    className: "relative flex-1 min-w-[12rem] max-w-sm"
  }, /*#__PURE__*/React.createElement("input", {
    type: "search",
    "data-concept-sort-filter": true,
    value: reviewFilter,
    onChange: e => setReviewFilter(e.target.value),
    onKeyDown: e => {
      if (e.nativeEvent?.isComposing || e.isComposing || e.keyCode === 229 || e.nativeEvent?.keyCode === 229) return;
      if (e.key === 'Escape' && reviewFilter) {
        e.preventDefault();
        setReviewFilter('');
      }
    },
    placeholder: _conceptSortText(t, 'concept_sort.filter_placeholder', 'Filter cards or categories...'),
    "aria-label": _conceptSortText(t, 'concept_sort.filter_aria', 'Filter concept sort cards and categories'),
    className: "w-full min-h-11 rounded-full border border-slate-300 bg-white pl-3.5 pr-12 py-1.5 text-xs text-slate-800 placeholder:text-slate-600 focus:border-indigo-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
  }), reviewFilter && /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-concept-sort-filter-clear": true,
    onClick: () => setReviewFilter(''),
    "aria-label": _conceptSortText(t, 'common.clear', 'Clear filter'),
    className: "absolute right-0 top-1/2 -translate-y-1/2 min-h-11 min-w-11 inline-flex items-center justify-center rounded-full text-slate-700 hover:bg-slate-100 text-xs font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
  }, /*#__PURE__*/React.createElement("span", {
    "aria-hidden": "true"
  }, "✕"))), reviewQuery && /*#__PURE__*/React.createElement("span", {
    role: "status",
    "aria-live": "polite",
    className: "text-xs font-semibold text-indigo-800"
  }, _conceptSortText(t, 'concept_sort.filter_count', 'Showing {shown} of {total} cards').replace('{shown}', String(filteredReviewItemCount)).replace('{total}', String(reviewItems.length)))), reviewGroups.map(cat => {
    const allCatItems = cat.__orphans ? orphanItems : reviewItems.filter(item => item && String(item.categoryId) === String(cat.id));
    const catMatchesQuery = !reviewQuery || String(cat.label || '').toLowerCase().indexOf(reviewQuery) !== -1;
    const catItems = reviewQuery && !catMatchesQuery ? allCatItems.filter(item => String(item.content || '').toLowerCase().indexOf(reviewQuery) !== -1) : allCatItems;
    if (reviewQuery && !catMatchesQuery && catItems.length === 0) return null;
    const isEditingLabel = csEdit && csEdit.kind === 'category' && csEdit.id === cat.id;
    const isAddingHere = csAddingCatId === cat.id;
    const _csToneMap = {
      'bg-indigo-500': 'text-indigo-800 bg-indigo-50',
      'bg-blue-500': 'text-blue-800 bg-blue-50',
      'bg-sky-500': 'text-sky-800 bg-sky-50',
      'bg-cyan-500': 'text-cyan-800 bg-cyan-50',
      'bg-teal-500': 'text-teal-800 bg-teal-50',
      'bg-emerald-500': 'text-emerald-800 bg-emerald-50',
      'bg-green-500': 'text-green-800 bg-green-50',
      'bg-amber-500': 'text-amber-800 bg-amber-50',
      'bg-orange-500': 'text-orange-800 bg-orange-50',
      'bg-rose-500': 'text-rose-800 bg-rose-50',
      'bg-red-500': 'text-red-800 bg-red-50',
      'bg-pink-500': 'text-pink-800 bg-pink-50',
      'bg-purple-500': 'text-purple-800 bg-purple-50',
      'bg-violet-500': 'text-violet-800 bg-violet-50',
      'bg-fuchsia-500': 'text-fuchsia-800 bg-fuchsia-50'
    };
    const colorClass = cat.__orphans ? 'text-rose-800 bg-rose-50' : Object.prototype.hasOwnProperty.call(_csToneMap, cat.color) ? _csToneMap[cat.color] : 'text-slate-800 bg-slate-50';
    const isReviewCatActive = Boolean(!cat.__orphans && csAudio && csAudio.isPlaying && csAudio.activeGroupKey === 'cat:' + String(cat.id));
    return /*#__PURE__*/React.createElement("div", {
      key: cat.id,
      "data-help-key": "concept_sort_category",
      "data-karaoke-active": isReviewCatActive ? 'true' : undefined,
      "data-concept-sort-uncategorized": cat.__orphans ? 'true' : undefined,
      className: `bg-white rounded-xl border-2 ${isReviewCatActive ? 'border-amber-400 ring-2 ring-amber-400' : cat.__orphans ? 'border-rose-300' : 'border-slate-200'} shadow-sm overflow-hidden`
    }, /*#__PURE__*/React.createElement("div", {
      "data-concept-sort-cat-header": "true",
      className: `flex flex-wrap items-center gap-2 px-3 py-2 border-b border-slate-100 ${colorClass}`
    }, cat.__orphans ? /*#__PURE__*/React.createElement("h4", {
      className: "flex-1 font-bold text-sm"
    }, "⚠ ", cat.label) : isEditingLabel ? /*#__PURE__*/React.createElement(ConceptSortTextEditor, {
      key: editKey('category', cat.id),
      value: csEdit.text,
      label: _conceptSortText(t, 'a11y.edit_category_name', 'Edit category name') + ': ' + cat.label,
      t: t,
      onChange: text => setCsEdit({
        kind: 'category',
        id: cat.id,
        text
      }),
      onSave: (text, restore) => finishEdit('category', cat.id, text, true, restore),
      onCancel: () => finishEdit('category', cat.id, csEdit.text, false, true)
    }) : /*#__PURE__*/React.createElement("button", {
      type: "button",
      "data-concept-sort-edit": "category",
      "data-concept-sort-edit-id": cat.id,
      ref: editButtonRef('category', cat.id),
      onClick: () => beginEdit('category', cat.id, cat.label),
      className: "flex-1 text-left font-bold text-sm hover:underline decoration-dashed underline-offset-4 truncate",
      style: {
        minHeight: 44,
        minWidth: 0
      },
      title: t('concept_sort.rename_category') || 'Rename category',
      "aria-label": `${t('concept_sort.rename_category') || 'Rename category'} ${cat.label}`
    }, bt(cat.label)), /*#__PURE__*/React.createElement("span", {
      className: "text-xs font-bold whitespace-nowrap"
    }, t('concept_sort.item_count', {
      count: catItems.length
    }) || `${catItems.length} item(s)`), !cat.__orphans && /*#__PURE__*/React.createElement("button", {
      type: "button",
      onClick: () => {
        setCsAddingCatId(cat.id);
        setCsAddingText('');
      },
      className: "min-h-11 px-3 py-1 rounded-full bg-white/70 text-xs font-bold hover:bg-white border border-current/20 disabled:opacity-50 disabled:cursor-not-allowed",
      title: t('concept_sort.add_item_to_category') || 'Add item to this category',
      "aria-label": `${t('concept_sort.add_item_to') || 'Add item to'} ${cat.label}`,
      disabled: csBusyId === '__adding__'
    }, "＋ ", t('common.add') || 'Add'), !cat.__orphans && typeof csDeleteCategory === 'function' && /*#__PURE__*/React.createElement("button", {
      type: "button",
      "data-help-key": "concept_sort_delete_category",
      onClick: () => csDeleteCategory(cat.id),
      className: "min-h-11 px-3 py-1 rounded-full bg-white/70 text-xs font-bold hover:bg-white border border-current/20",
      title: t('concept_sort.delete_category_hint') || 'Delete this category. Its cards move to Uncategorized.',
      "aria-label": `${t('concept_sort.delete_category') || 'Delete category'} ${cat.label}`
    }, t('common.delete') || 'Delete')), /*#__PURE__*/React.createElement("div", {
      "data-concept-sort-cat-body": "true",
      className: "p-2 space-y-1.5 bg-slate-50/50"
    }, cat.__orphans && /*#__PURE__*/React.createElement("p", {
      className: "text-xs text-rose-800 bg-rose-50 border border-rose-200 rounded p-2"
    }, t('concept_sort.uncategorized_help') || 'These cards match no category, so students will not see them. Choose a category for each card.'), catItems.length === 0 && !isAddingHere && /*#__PURE__*/React.createElement("div", {
      className: "text-xs text-rose-800 bg-rose-50 border border-rose-200 rounded p-2 text-center"
    }, "⚠ ", t('concept_sort.empty_category_warning') || 'No items in this category. Students will see an empty column.'), catItems.map(item => {
      const isEditingItem = csEdit && csEdit.kind === 'item' && csEdit.id === item.id;
      const isBusy = csBusyId === item.id;
      const rawRefine = Object.prototype.hasOwnProperty.call(csRefinementInputs, item.id) ? csRefinementInputs[item.id] : '';
      const refineInput = typeof rawRefine === 'string' ? rawRefine : '';
      const safeItemImage = _csSafeImageUrl(item.image);
      const isReviewItemActive = Boolean(csAudio && csAudio.isPlaying && csAudio.activeGroupKey === 'item:' + String(item.id));
      return /*#__PURE__*/React.createElement("div", {
        key: item.id,
        "data-help-key": "concept_sort_item",
        "data-karaoke-active": isReviewItemActive ? 'true' : undefined,
        className: `flex flex-col gap-1 p-2 rounded-lg border transition-colors motion-reduce:transition-none ${isReviewItemActive ? 'bg-amber-50/50 border-amber-400 ring-2 ring-amber-400' : 'bg-white border-slate-400 hover:border-slate-300'}`
      }, /*#__PURE__*/React.createElement("div", {
        className: "flex flex-wrap items-center gap-2"
      }, safeItemImage ? /*#__PURE__*/React.createElement("img", {
        src: safeItemImage,
        alt: _conceptSortImageAlt(item),
        className: "object-contain rounded shrink-0 bg-white border border-slate-100",
        loading: "lazy",
        style: {
          width: Math.round(48 * conceptSortImageScale) + 'px',
          height: Math.round(48 * conceptSortImageScale) + 'px'
        }
      }) : /*#__PURE__*/React.createElement("div", {
        "aria-hidden": "true",
        className: "rounded bg-slate-100 border border-slate-400 shrink-0 flex items-center justify-center text-slate-600 text-xs",
        title: t('concept_sort.no_image') || 'No image',
        style: {
          width: Math.round(48 * conceptSortImageScale) + 'px',
          height: Math.round(48 * conceptSortImageScale) + 'px'
        }
      }, "—"), isEditingItem ? /*#__PURE__*/React.createElement(ConceptSortTextEditor, {
        key: editKey('item', item.id),
        value: csEdit.text,
        label: _conceptSortText(t, 'a11y.edit_item_text', 'Edit item text') + ': ' + item.content,
        t: t,
        onChange: text => setCsEdit({
          kind: 'item',
          id: item.id,
          text
        }),
        onSave: (text, restore) => finishEdit('item', item.id, text, true, restore),
        onCancel: () => finishEdit('item', item.id, csEdit.text, false, true)
      }) : /*#__PURE__*/React.createElement("button", {
        type: "button",
        "data-concept-sort-edit": "item",
        "data-concept-sort-edit-id": item.id,
        ref: editButtonRef('item', item.id),
        onClick: () => beginEdit('item', item.id, item.content),
        className: "flex-1 min-w-[120px] min-h-11 break-words text-left text-sm text-slate-700 hover:text-slate-900 hover:underline decoration-dashed underline-offset-4",
        title: t('concept_sort.edit_item') || 'Edit item',
        "aria-label": `${t('concept_sort.edit_item') || 'Edit item'} ${item.content}`
      }, bt(item.content)), /*#__PURE__*/React.createElement("select", {
        value: cat.__orphans ? '' : item.categoryId,
        onChange: e => {
          if (e.target.value) csMoveItem(item.id, e.target.value);
        },
        "data-concept-sort-action": true,
        style: {
          minHeight: 44
        },
        className: `text-sm bg-white border rounded px-2 py-1 text-slate-700 hover:border-slate-300 max-w-[140px] ${cat.__orphans ? 'border-rose-400' : 'border-slate-400'}`,
        title: t("a11y.move_item_category"),
        "aria-label": _conceptSortText(t, "a11y.move_item_category", "Move item to a different category") + ": " + item.content,
        disabled: isBusy
      }, cat.__orphans && /*#__PURE__*/React.createElement("option", {
        value: "",
        disabled: true
      }, t('concept_sort.choose_category') || 'Choose a category'), reviewCategories.map(c => /*#__PURE__*/React.createElement("option", {
        key: c.id,
        value: c.id
      }, c.label))), /*#__PURE__*/React.createElement("button", {
        type: "button",
        onClick: () => csRegenerateItem(item, generatedContent?.data.categories || []),
        disabled: isBusy || csBusyId === '__adding__' || !!csTextDoor?.disabled,
        "data-concept-sort-action": true,
        style: {
          minWidth: 44,
          minHeight: 44,
          flexShrink: 0
        },
        className: "rounded px-2 gap-1 text-sm hover:bg-indigo-50 text-indigo-700 disabled:opacity-30 inline-flex items-center justify-center",
        title: csTextDoor?.title || t("a11y.regenerate_item"),
        "aria-label": _conceptSortText(t, "a11y.regenerate_item", "Regenerate this item — text and image") + ": " + item.content
      }, /*#__PURE__*/React.createElement("span", {
        "aria-hidden": "true"
      }, isBusy ? '⏳' : '🔄'), /*#__PURE__*/React.createElement("span", {
        className: "hidden xl:inline text-xs font-semibold"
      }, _conceptSortText(t, 'concept_sort.action_regen', 'Regen'))), /*#__PURE__*/React.createElement("button", {
        type: "button",
        onClick: () => csRegenerateItemImage(item),
        disabled: isBusy || csBusyId === '__adding__' || !!csImgDoor?.disabled,
        "data-concept-sort-action": true,
        style: {
          minWidth: 44,
          minHeight: 44,
          flexShrink: 0
        },
        className: "rounded px-2 gap-1 text-sm hover:bg-purple-50 text-purple-700 disabled:opacity-30 inline-flex items-center justify-center",
        title: csImgDoor?.title || t("a11y.regenerate_image"),
        "aria-label": _conceptSortText(t, "a11y.regenerate_image", "Regenerate image only") + ": " + item.content
      }, /*#__PURE__*/React.createElement("span", {
        "aria-hidden": "true"
      }, isBusy ? '⏳' : '🖼️'), /*#__PURE__*/React.createElement("span", {
        className: "hidden xl:inline text-xs font-semibold"
      }, _conceptSortText(t, 'concept_sort.action_image', 'Image'))), /*#__PURE__*/React.createElement("button", {
        type: "button",
        "data-concept-sort-upload": item.id,
        onClick: e => {
          const input = e.currentTarget.nextElementSibling;
          if (input && typeof input.click === 'function') input.click();
        },
        disabled: isBusy || csBusyId === '__adding__',
        "data-concept-sort-action": true,
        style: {
          minWidth: 44,
          minHeight: 44,
          flexShrink: 0
        },
        className: "rounded px-2 gap-1 text-sm hover:bg-emerald-50 text-emerald-700 disabled:opacity-30 inline-flex items-center justify-center",
        title: t('concept_sort.upload_image_hint') || 'Upload your own image (max 5 MB)',
        "aria-label": `${t("a11y.upload_custom_image") || 'Upload custom image'}: ${item.content}`
      }, /*#__PURE__*/React.createElement("span", {
        "aria-hidden": "true"
      }, "📤"), /*#__PURE__*/React.createElement("span", {
        className: "hidden xl:inline text-xs font-semibold"
      }, _conceptSortText(t, 'concept_sort.action_upload', 'Upload'))), /*#__PURE__*/React.createElement("input", {
        type: "file",
        accept: "image/png,image/jpeg,image/gif,image/webp,image/avif",
        hidden: true,
        tabIndex: -1,
        "aria-hidden": "true",
        onChange: e => {
          const f = e.target.files && e.target.files[0];
          if (f) csUploadItemImage(item.id, f);
          e.target.value = '';
        }
      }), item.image && /*#__PURE__*/React.createElement("button", {
        type: "button",
        onClick: () => csClearItemImage(item.id),
        disabled: isBusy,
        "data-concept-sort-action": true,
        style: {
          minWidth: 44,
          minHeight: 44,
          flexShrink: 0
        },
        className: "rounded px-2 gap-1 text-sm hover:bg-amber-50 text-amber-800 disabled:opacity-30 inline-flex items-center justify-center",
        title: t("a11y.clear_image"),
        "aria-label": _conceptSortText(t, "a11y.clear_image", "Clear image") + ": " + item.content
      }, /*#__PURE__*/React.createElement("span", {
        "aria-hidden": "true"
      }, "🚫"), /*#__PURE__*/React.createElement("span", {
        className: "hidden xl:inline text-xs font-semibold"
      }, _conceptSortText(t, 'concept_sort.action_clear_img', 'Clear img'))), item.image && csRefineItemImage && /*#__PURE__*/React.createElement("button", {
        type: "button",
        onClick: () => setOpenRefineItemId(prev => prev === item.id ? null : item.id),
        disabled: isBusy || !!csEditDoor?.disabled,
        hidden: !!csEditDoor?.disabled,
        "aria-expanded": openRefineItemId === item.id || Boolean(refineInput.trim()),
        "data-concept-sort-action": true,
        "data-concept-sort-refine-toggle": item.id,
        style: {
          minWidth: 44,
          minHeight: 44,
          flexShrink: 0
        },
        className: `rounded px-2 gap-1 text-sm disabled:opacity-30 ${csEditDoor?.disabled ? 'hidden' : 'inline-flex'} items-center justify-center ${openRefineItemId === item.id || refineInput.trim() ? 'bg-amber-100 text-amber-900' : 'hover:bg-amber-50 text-amber-800'}`,
        title: csEditDoor?.title || t('concept_sort.refine_prompt_for') || 'Edit image with AI prompt',
        "aria-label": `${t('concept_sort.refine_prompt_for') || 'Image edit prompt for'} ${item.content}`
      }, /*#__PURE__*/React.createElement("span", {
        "aria-hidden": "true"
      }, "✏️"), /*#__PURE__*/React.createElement("span", {
        className: "hidden xl:inline text-xs font-semibold"
      }, _conceptSortText(t, 'concept_sort.action_edit_img', 'Edit img'))), item.image && csRefineItemImage && /*#__PURE__*/React.createElement("button", {
        type: "button",
        onClick: () => csRefineItemImage(item.id, "Remove all text, labels, letters, and words from the image. Keep the illustration clean."),
        disabled: isBusy || !!csEditDoor?.disabled,
        "data-concept-sort-action": true,
        style: {
          minWidth: 44,
          minHeight: 44,
          flexShrink: 0
        },
        className: "rounded px-2 gap-1 text-sm hover:bg-red-50 text-red-700 disabled:opacity-30 inline-flex items-center justify-center",
        title: csEditDoor?.title || t("a11y.auto_remove_text"),
        "aria-label": _conceptSortText(t, "a11y.auto_remove_text", "Auto-remove text from image") + ": " + item.content
      }, /*#__PURE__*/React.createElement("span", {
        "aria-hidden": "true"
      }, "🔤⃠"), /*#__PURE__*/React.createElement("span", {
        className: "hidden xl:inline text-xs font-semibold"
      }, _conceptSortText(t, 'concept_sort.action_no_text', 'No text'))), /*#__PURE__*/React.createElement("button", {
        type: "button",
        onClick: () => csDeleteItem(item.id),
        disabled: isBusy,
        "data-concept-sort-action": true,
        style: {
          minWidth: 44,
          minHeight: 44,
          flexShrink: 0
        },
        className: "rounded px-2 gap-1 text-sm hover:bg-rose-50 text-rose-700 disabled:opacity-30 inline-flex items-center justify-center",
        title: t("a11y.delete_item"),
        "aria-label": _conceptSortText(t, "a11y.delete_item", "Delete this item") + ": " + item.content
      }, /*#__PURE__*/React.createElement("span", {
        "aria-hidden": "true"
      }, "🗑"), /*#__PURE__*/React.createElement("span", {
        className: "hidden xl:inline text-xs font-semibold"
      }, _conceptSortText(t, 'common.delete', 'Delete')))), item.image && csRefineItemImage && /*#__PURE__*/React.createElement("div", {
        hidden: !!csEditDoor?.disabled || openRefineItemId !== item.id && !refineInput.trim(),
        className: `${!!csEditDoor?.disabled || openRefineItemId !== item.id && !refineInput.trim() ? 'hidden' : 'flex'} items-center gap-1 pl-1 pr-1`
      }, /*#__PURE__*/React.createElement("input", {
        type: "text",
        value: refineInput,
        onChange: e => setCsRefinementInputs(prev => Object.assign({}, prev, {
          [item.id]: e.target.value
        })),
        onKeyDown: e => {
          if (e.nativeEvent?.isComposing || e.isComposing || e.keyCode === 229 || e.nativeEvent?.keyCode === 229 || e.altKey || e.ctrlKey || e.metaKey) return;
          if (!csEditDoor?.disabled && e.key === 'Enter' && refineInput.trim()) {
            csRefineItemImage(item.id);
          }
        },
        placeholder: t("placeholders.edit_image_prompt"),
        disabled: isBusy || !!csEditDoor?.disabled,
        title: csEditDoor?.title || undefined,
        className: "min-h-11 flex-1 text-xs bg-white border border-amber-300 rounded px-2 py-1 focus-visible:outline-2 focus-visible:outline-indigo-600 focus-visible:outline-offset-2 focus:ring-2 focus:ring-amber-400 placeholder:text-slate-600",
        "aria-label": `${t('concept_sort.refine_prompt_for') || 'Image edit prompt for'} ${item.content}`
      }), /*#__PURE__*/React.createElement("button", {
        type: "button",
        onClick: () => csRefineItemImage(item.id),
        disabled: isBusy || !refineInput.trim() || !!csEditDoor?.disabled,
        className: "min-h-11 px-2 py-1 rounded text-xs font-bold bg-amber-700 hover:bg-amber-800 text-white disabled:opacity-30",
        "aria-label": `${t('common.send') || 'Send'} — ${_conceptSortText(t, "a11y.apply_edit_prompt", "Apply edit prompt")}: ${item.content}`,
        "data-concept-sort-action": true,
        style: {
          minHeight: 44
        },
        title: csEditDoor?.title || t("a11y.apply_edit_prompt")
      }, "✏️ ", t('common.send') || 'Send')));
    }), isAddingHere && /*#__PURE__*/React.createElement("div", {
      "data-concept-sort-add-item-row": "true",
      className: "flex items-center gap-2 bg-emerald-50 border border-emerald-200 rounded-lg p-2"
    }, /*#__PURE__*/React.createElement("input", {
      type: "text",
      autoFocus: true,
      placeholder: t("placeholders.new_item_example"),
      value: csAddingText,
      onChange: e => setCsAddingText(e.target.value),
      onKeyDown: e => {
        if (e.nativeEvent?.isComposing || e.isComposing || e.keyCode === 229 || e.nativeEvent?.keyCode === 229 || e.altKey || e.ctrlKey || e.metaKey) return;
        if (e.key === 'Enter' && csAddingText.trim()) {
          csAddTyped(cat.id, csAddingText, generatedContent?.data.categories || []);
        } else if (e.key === 'Escape') {
          e.preventDefault();
          e.stopPropagation();
          setCsAddingCatId(null);
          setCsAddingText('');
        }
      },
      className: "min-h-11 flex-1 text-xs bg-white border border-emerald-300 rounded px-2 py-1 focus-visible:outline-2 focus-visible:outline-indigo-600 focus-visible:outline-offset-2 focus:ring-2 focus:ring-emerald-400",
      "aria-label": t("a11y.new_item_text"),
      disabled: csBusyId === '__adding__'
    }), /*#__PURE__*/React.createElement("button", {
      type: "button",
      onClick: () => csAddTyped(cat.id, csAddingText, generatedContent?.data.categories || []),
      disabled: !csAddingText.trim() || csBusyId === '__adding__',
      className: "min-h-11 px-3 py-1 bg-emerald-700 text-white rounded text-xs font-bold disabled:opacity-40 hover:bg-emerald-800"
    }, csBusyId === '__adding__' ? '⏳' : t('common.add') || 'Add'), /*#__PURE__*/React.createElement("button", {
      type: "button",
      onClick: () => {
        setCsAddingCatId(null);
        setCsAddingText('');
      },
      className: "min-h-11 px-3 py-1 bg-white text-slate-600 rounded text-xs font-bold border border-slate-400 hover:bg-slate-50"
    }, t('common.cancel') || 'Cancel'))));
  }), typeof csAddCategory === 'function' && (csAddingCatId === '__new_category__' ? /*#__PURE__*/React.createElement("div", {
    "data-help-key": "concept_sort_add_category_row",
    className: "flex items-center gap-2 bg-emerald-50 border border-emerald-200 rounded-lg p-2"
  }, /*#__PURE__*/React.createElement("input", {
    type: "text",
    autoFocus: true,
    value: csAddingText,
    onChange: e => setCsAddingText(e.target.value),
    onKeyDown: e => {
      if (e.nativeEvent?.isComposing || e.isComposing || e.keyCode === 229 || e.nativeEvent?.keyCode === 229 || e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === 'Enter' && csAddingText.trim()) {
        csAddCategory(csAddingText);
        setCsAddingCatId(null);
        setCsAddingText('');
      } else if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        setCsAddingCatId(null);
        setCsAddingText('');
      }
    },
    placeholder: t('concept_sort.new_category_placeholder') || 'Category name',
    "aria-label": t('concept_sort.new_category_label') || 'New category name',
    className: "min-h-11 flex-1 text-xs bg-white border border-emerald-300 rounded px-2 py-1 focus-visible:outline-2 focus-visible:outline-indigo-600 focus-visible:outline-offset-2 focus:ring-2 focus:ring-emerald-400"
  }), /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: () => {
      csAddCategory(csAddingText);
      setCsAddingCatId(null);
      setCsAddingText('');
    },
    disabled: !csAddingText.trim(),
    className: "min-h-11 px-3 py-1 bg-emerald-700 text-white rounded text-xs font-bold disabled:opacity-40 hover:bg-emerald-800"
  }, t('common.add') || 'Add'), /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: () => {
      setCsAddingCatId(null);
      setCsAddingText('');
    },
    className: "min-h-11 px-3 py-1 bg-white text-slate-600 rounded text-xs font-bold border border-slate-400 hover:bg-slate-50"
  }, t('common.cancel') || 'Cancel')) : /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-help-key": "concept_sort_add_category",
    onClick: () => {
      setCsAddingCatId('__new_category__');
      setCsAddingText('');
    },
    className: "w-full min-h-11 rounded-xl border-2 border-dashed border-slate-400 bg-white text-sm font-bold text-slate-700 hover:border-emerald-500 hover:bg-emerald-50"
  }, "＋ ", t('concept_sort.add_category') || 'Add category'))), isConceptSortGame && /*#__PURE__*/React.createElement(ErrorBoundary, {
    fallbackMessage: _conceptSortText(t, 'concept_sort.game_error', 'Concept Sort Game encountered an error.')
  }, /*#__PURE__*/React.createElement(ConceptSortGame, {
    data: playableConceptSortData,
    onClose: closeConceptSort,
    playSound: playSound,
    onGenerateItem: !csTextDoor?.disabled ? handleGenerateConceptItem : undefined,
    onScoreUpdate: handleGameScoreUpdate,
    onGameComplete: handleGameCompletion,
    onExplainIncorrect: !csTextDoor?.disabled ? handleExplainConceptSortItem : undefined,
    imageScale: conceptSortImageScale,
    onImageScaleChange: setConceptSortImageScale,
    allowAddItems: Boolean(isTeacherMode)
  })));
}
ConceptSortView.helpers = {
  conceptSortAuditReasoning: conceptSortAuditReasoning,
  conceptSortBuildPortfolioHtml: conceptSortBuildPortfolioHtml
};

  window.AlloModules = window.AlloModules || {};
  window.AlloModules.ConceptSortView = ConceptSortView;
  window.AlloModules.ViewConceptSortModule = true;
})();
