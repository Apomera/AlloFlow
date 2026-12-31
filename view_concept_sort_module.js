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
var _CS_FILLER_PHRASE_RE = /^(?:idk|i\s*don'?t\s*know|i\s*dont\s*know|dunno|no\s*idea|i\s*have\s*no\s*idea|not\s*sure|nothing|none|n\/?a|nope|nah|pass|skip|blank|whatever|idk\s*bro|idk\s*tbh|ok|okay|k|yes|no|yep|hi|hello|test|testing|asdf+|qwerty+|zxcv+|blah+|lol|lmao|bruh|hmm+|[\W_]+)$/i;
var _CS_FILLER_TOKEN_RE = /^(?:idk|dunno|nothing|none|n\/?a|nope|nah|pass|skip|blank|whatever|ok|okay|k|yes|no|yep|hi|hello|test|testing|asdf+|qwerty+|zxcv+|blah+|lol|lmao|bruh|hmm+|because|rule|pattern|group|both|and|the|so|[\W_]+)$/i;
function _csIsNonEffort(text) {
  var raw = String(text == null ? '' : text).trim();
  if (!raw) return true;
  var nonAsciiLetters = (raw.match(/\p{L}/gu) || []).filter(function (ch) {
    return ch.charCodeAt(0) > 0x7f;
  }).length;
  if (nonAsciiLetters >= 3) return false;
  var cleanedPhrase = raw.replace(/[.!?,\-_;:]+$/g, '').trim();
  if (!cleanedPhrase) return true;
  if (_CS_FILLER_PHRASE_RE.test(cleanedPhrase)) return true;
  var nonSpace = raw.replace(/\s+/g, '');
  if (/(.)\1{5,}/.test(nonSpace) && new Set(nonSpace.toLowerCase()).size <= 2) return true;
  var tokens = raw.split(/\s+/).filter(Boolean);
  if (tokens.length > 0 && tokens.length <= 8 && tokens.every(function (tok) {
    return _CS_FILLER_TOKEN_RE.test(tok.replace(/^[^a-zA-Z0-9]+|[^a-zA-Z0-9]+$/g, '') || tok);
  })) {
    return true;
  }
  var asciiLetters = (raw.match(/[a-zA-Z]/g) || []).length;
  var digits = (raw.match(/\d/g) || []).length;
  if (asciiLetters < 3 && digits < 2) return true;
  var alphaWords = raw.toLowerCase().match(/[a-z]+/g) || [];
  if (alphaWords.length > 0 && digits === 0 && alphaWords.every(function (w) {
    return w.length >= 6 && !/[aeiouy]/.test(w);
  })) {
    return true;
  }
  return false;
}
function _csTokenize(s) {
  var raw = String(s || '').trim();
  if (!raw) return [];
  try {
    if (typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function') {
      var seg = new Intl.Segmenter(undefined, {
        granularity: 'word'
      });
      var out = [];
      for (var part of seg.segment(raw)) {
        if (part && part.isWordLike) {
          var tok = String(part.segment || '').toLowerCase().replace(/^['’]+|['’]+$/g, '');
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
function _csDetectCardEchoOrCopy(text, cats, items, data) {
  var prose = String(text || '').trim();
  var unquoted = prose.replace(/"[^"\n]{3,}"/g, ' ').replace(/\u201c[^\u201d\n]{3,}\u201d/g, ' ').replace(/(^|\s)'[^'\n]{15,}'(?=\s|[.,;!?]|$)/g, ' ');
  var tokenize = _csTokenize;
  var stuWords = tokenize(unquoted);
  var refParts = [];
  if (data && data.sourceText) refParts.push(String(data.sourceText));
  cats.forEach(function (c) {
    if (c && c.label) refParts.push(String(c.label));
    if (c && c.description) refParts.push(String(c.description));
  });
  items.forEach(function (it) {
    if (it && it.content) refParts.push(String(it.content));
    if (it && it.explanation) refParts.push(String(it.explanation));
  });
  var refWords = tokenize(refParts.join(' '));
  var overlapRatio = 0;
  var maxConsecutiveCopied = 0;
  var shingleCopy = false;
  if (stuWords.length >= 10 && refWords.length >= 10) {
    var K = 5;
    var refShingles = new Set();
    for (var i = 0; i <= refWords.length - K; i++) refShingles.add(refWords.slice(i, i + K).join(' '));
    var totalSh = Math.max(0, stuWords.length - K + 1);
    var matched = 0,
      run = 0,
      bestRun = 0;
    for (var j = 0; j <= stuWords.length - K; j++) {
      if (refShingles.has(stuWords.slice(j, j + K).join(' '))) {
        matched += 1;
        run += 1;
        if (run > bestRun) bestRun = run;
      } else {
        run = 0;
      }
    }
    overlapRatio = totalSh > 0 ? matched / totalSh : 0;
    maxConsecutiveCopied = bestRun > 0 ? bestRun + K - 1 : 0;
    shingleCopy = overlapRatio >= 0.6 || maxConsecutiveCopied >= 18;
  }
  // Also catch pure card/category list dumps with virtually zero own-words reasoning
  var isCardListEcho = false;
  if (!shingleCopy && stuWords.length >= 6) {
    var residual = unquoted.toLowerCase();
    var phraseSet = cats.map(function (c) {
      return String(c.label || '').trim().toLowerCase();
    }).concat(items.map(function (it) {
      return String(it.content || '').trim().toLowerCase();
    })).filter(function (s) {
      return s.length >= 3;
    }).sort(function (a, b) {
      return b.length - a.length;
    });
    var strippedHits = 0;
    phraseSet.forEach(function (ph) {
      if (residual.indexOf(ph) !== -1) {
        strippedHits += 1;
        residual = residual.split(ph).join(' ');
      }
    });
    var stop = new Set(['and', 'or', 'the', 'a', 'an', 'in', 'is', 'are', 'to', 'of', 'with', 'for', 'into', 'under', 'vs']);
    var ownWords = tokenize(residual).filter(function (w) {
      return !stop.has(w) && w.length >= 2;
    });
    if (strippedHits >= 3 && ownWords.length < 3) isCardListEcho = true;
  }
  return {
    isExcessiveCopy: shingleCopy || isCardListEcho,
    isCardListEcho: isCardListEcho,
    overlapRatio: Number(overlapRatio.toFixed(3)),
    maxConsecutiveCopied: maxConsecutiveCopied,
    unquotedWordCount: stuWords.length
  };
}
function conceptSortAuditReasoning(reasoningText, data) {
  var text = String(reasoningText || '').trim();
  var lower = text.toLowerCase();
  var words = text ? _csTokenize(text) : [];
  var cats = Array.isArray(data && data.categories) ? data.categories.filter(Boolean) : [];
  var items = Array.isArray(data && data.items) ? data.items.filter(Boolean) : [];
  var isNonEffort = _csIsNonEffort(text);
  var copyOverlap = isNonEffort ? {
    isExcessiveCopy: false,
    isCardListEcho: false,
    overlapRatio: 0,
    maxConsecutiveCopied: 0,
    unquotedWordCount: 0
  } : _csDetectCardEchoOrCopy(text, cats, items, data);
  var verbatimCopyWarning = copyOverlap.isExcessiveCopy;
  var capsApplied = [];
  if (isNonEffort && text.length > 0) capsApplied.push('non_effort_cap');
  if (verbatimCopyWarning) capsApplied.push('verbatim_source_copy_cap');
  var matchedCategories = isNonEffort ? [] : cats.filter(function (c) {
    var lbl = String(c.label || '').trim().toLowerCase();
    return lbl.length >= 3 && lower.indexOf(lbl) !== -1;
  }).map(function (c) {
    return String(c.label).trim();
  });
  var matchedItems = isNonEffort ? [] : items.filter(function (it) {
    var txt = String(it.content || '').trim().toLowerCase();
    return txt.length >= 3 && lower.indexOf(txt) !== -1;
  }).map(function (it) {
    return String(it.content).trim();
  });
  var rawRule = !isNonEffort && /\b(because|rule|pattern|both|all\s+share|belong\s+to|group|categor|unlike|whereas|however|for\s+example|such\s+as|have\s+in\s+common|feature|trait|property)\b/i.test(text);
  var hasRuleOrPattern = !isNonEffort && !verbatimCopyWarning && rawRule;
  var band = isNonEffort || words.length === 0 ? 'not_yet' : verbatimCopyWarning ? 'developing' : hasRuleOrPattern && matchedCategories.length >= Math.min(2, cats.length) && matchedItems.length >= Math.min(2, items.length) && words.length >= 12 ? 'proficient' : hasRuleOrPattern || matchedCategories.length >= 1 || matchedItems.length >= 1 ? 'developing' : 'not_yet';
  return {
    wordCount: words.length,
    matchedCategories: matchedCategories,
    totalCategories: cats.length,
    matchedItems: matchedItems,
    totalItems: items.length,
    hasRuleOrPattern: hasRuleOrPattern,
    isNonEffort: isNonEffort,
    verbatimCopyWarning: verbatimCopyWarning,
    copyOverlap: copyOverlap,
    capsApplied: capsApplied,
    band: band
  };
}
function _conceptSortExportPalette(themeKey) {
  var palettes = {
    'default': {
      scheme: 'light',
      bg: '#ffffff',
      fg: '#0f172a',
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
      pillFg: '#3730a3'
    },
    warm: {
      scheme: 'light',
      bg: '#fdf6e7',
      fg: '#241b12',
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
      pillFg: '#312e81'
    },
    sepia: {
      scheme: 'light',
      bg: '#f5ecd9',
      fg: '#2a2016',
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
      pillFg: '#312e81'
    },
    blue: {
      scheme: 'light',
      bg: '#ebf4ff',
      fg: '#0c1c30',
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
      pillFg: '#1e3a8a'
    },
    green: {
      scheme: 'light',
      bg: '#ebf6ee',
      fg: '#0f2618',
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
      pillFg: '#14532d'
    },
    rose: {
      scheme: 'light',
      bg: '#fdf1f3',
      fg: '#2b121a',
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
      pillFg: '#881337'
    },
    dyslexia: {
      scheme: 'light',
      bg: '#faf6dc',
      fg: '#1c1b12',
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
      pillFg: '#312e81'
    },
    dim: {
      scheme: 'light',
      bg: '#cfd5dc',
      fg: '#111827',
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
      pillFg: '#1e1b4b'
    },
    dark: {
      scheme: 'dark',
      bg: '#0f172a',
      fg: '#f1f5f9',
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
      pillFg: '#e0e7ff'
    },
    highContrast: {
      scheme: 'dark',
      bg: '#000000',
      fg: '#ffffff',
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
      pillFg: '#ffff00'
    }
  };
  var key = typeof themeKey === 'string' && Object.prototype.hasOwnProperty.call(palettes, themeKey) ? themeKey : 'default';
  return palettes[key];
}
function conceptSortNormalizePlacementReasons(raw) {
  var out = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  Object.keys(raw).forEach(function (k) {
    if (k === '__proto__' || k === 'constructor' || k === 'prototype') return;
    if (typeof raw[k] === 'string') {
      var clipped = raw[k].slice(0, 500);
      if (clipped.trim()) out[String(k)] = clipped;
    }
  });
  return out;
}
function conceptSortResolveStudentPlacements(categories, items, ownResp, propsObj, lastCompletion) {
  var cats = Array.isArray(categories) ? categories.filter(Boolean) : [];
  var itemList = Array.isArray(items) ? items.filter(Boolean) : [];
  var validCatIds = new Set(cats.map(function (c) {
    return String(c.id);
  }));
  var itemById = {};
  itemList.forEach(function (it) {
    if (it && it.id != null) itemById[String(it.id)] = it;
  });
  var map = {};
  var assign = function (itemId, catId) {
    if (itemId == null || catId == null) return;
    var ik = String(itemId);
    var ck = String(catId);
    if (ik === '__proto__' || ik === 'constructor' || ik === 'prototype') return;
    if (!ck || ck === 'deck' || ck === 'bank' || !validCatIds.has(ck)) return;
    if (Object.prototype.hasOwnProperty.call(itemById, ik)) map[ik] = ck;
  };
  var ingestMap = function (raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return;
    Object.keys(raw).forEach(function (k) {
      if (k === '__proto__' || k === 'constructor' || k === 'prototype') return;
      var v = raw[k];
      if (Array.isArray(v) && validCatIds.has(String(k))) {
        v.forEach(function (entry) {
          var entryId = entry && typeof entry === 'object' ? entry.id : entry;
          assign(entryId, k);
        });
      } else if (typeof v === 'string' || typeof v === 'number') {
        assign(k, v);
      }
    });
  };
  // Never read item.categoryId as a student placement — only explicit student container/placement state.
  itemList.forEach(function (it) {
    if (it && it.id != null && it.currentContainer != null) assign(it.id, it.currentContainer);
  });
  if (ownResp && typeof ownResp === 'object') {
    ingestMap(ownResp.placements);
    ingestMap(ownResp.sortedItems);
    ingestMap(ownResp.buckets);
  }
  if (propsObj && typeof propsObj === 'object') {
    ingestMap(propsObj.placements);
    ingestMap(propsObj.studentPlacements);
    ingestMap(propsObj.sortedItems);
  }
  var completionPlacedCount = 0;
  if (lastCompletion && typeof lastCompletion === 'object') {
    if (lastCompletion.completedAll === true) {
      // Student has already completed and verified 100% of the board in this session.
      itemList.forEach(function (it) {
        if (it && it.id != null && it.categoryId != null) assign(it.id, it.categoryId);
      });
      completionPlacedCount = itemList.length;
    } else {
      if (Array.isArray(lastCompletion.incorrectPlacements)) {
        lastCompletion.incorrectPlacements.forEach(function (inc) {
          if (inc && inc.itemId != null && inc.placedCategoryId != null) {
            assign(inc.itemId, inc.placedCategoryId);
          }
        });
      }
      var cCorrect = Number(lastCompletion.correctPlacements);
      var cIncorrect = Array.isArray(lastCompletion.incorrectPlacements) ? lastCompletion.incorrectPlacements.length : 0;
      if (Number.isFinite(cCorrect) && cCorrect >= 0) {
        completionPlacedCount = Math.min(itemList.length, Math.round(cCorrect) + cIncorrect);
      }
    }
  }
  var mapPlacedCount = Object.keys(map).length;
  var explicitPlacedCount = ownResp && Number.isFinite(Number(ownResp.placedCount)) ? Math.max(0, Math.min(itemList.length, Math.round(Number(ownResp.placedCount)))) : 0;
  return {
    placements: map,
    placedCount: Math.max(mapPlacedCount, explicitPlacedCount, completionPlacedCount),
    totalCount: itemList.length
  };
}
function conceptSortBuildPlainText(opts) {
  var cfg = opts && typeof opts === 'object' ? opts : {};
  var title = String(cfg.title || 'Concept Sort').trim();
  var cats = Array.isArray(cfg.categories) ? cfg.categories.filter(Boolean) : [];
  var items = Array.isArray(cfg.items) ? cfg.items.filter(Boolean) : [];
  var isTeacher = cfg.isTeacher === true;
  var placements = cfg.studentPlacements && typeof cfg.studentPlacements === 'object' ? cfg.studentPlacements : {};
  var placementReasons = conceptSortNormalizePlacementReasons(cfg.placementReasons);
  var reasoningText = String(cfg.reasoningText || '').trim();
  if (!cats.length && !items.length) return '';
  var parts = [];
  if (title) parts.push(title);
  if (isTeacher) {
    var catIdSet = new Set(cats.map(function (c) {
      return String(c.id);
    }));
    cats.forEach(function (c) {
      var catItems = items.filter(function (it) {
        return String(it.categoryId) === String(c.id);
      });
      var lines = [String(c.label || c.id || 'Category') + ':'];
      if (catItems.length) {
        catItems.forEach(function (it) {
          lines.push('- ' + String(it.content || '').trim());
        });
      } else {
        lines.push('- (No items)');
      }
      parts.push(lines.join('\n'));
    });
    var orphans = items.filter(function (it) {
      return !catIdSet.has(String(it.categoryId));
    });
    if (orphans.length) {
      parts.push('Uncategorized:\n' + orphans.map(function (it) {
        return '- ' + String(it.content || '').trim();
      }).join('\n'));
    }
  } else {
    var placedCount = Number.isFinite(Number(cfg.placedCount)) ? Math.max(0, Math.min(items.length, Math.round(Number(cfg.placedCount)))) : Object.keys(placements).length;
    if (items.length > 0) parts.push('Placed: ' + placedCount + '/' + items.length);
    cats.forEach(function (c) {
      var cId = String(c.id);
      var placedHere = items.filter(function (it) {
        return it && it.id != null && Object.prototype.hasOwnProperty.call(placements, String(it.id)) && String(placements[String(it.id)]) === cId;
      });
      var lines = [String(c.label || c.id || 'Category') + ':'];
      if (placedHere.length) {
        placedHere.forEach(function (it) {
          var reason = placementReasons[String(it.id)];
          lines.push('- ' + String(it.content || '').trim() + (reason ? ' — ' + reason.trim() : ''));
        });
      } else {
        lines.push('- (None placed yet)');
      }
      parts.push(lines.join('\n'));
    });
    if (reasoningText) parts.push('Sorting Reasoning:\n' + reasoningText);
  }
  return parts.join('\n\n');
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
  var attempts = includeAnswerKey && Array.isArray(cfg.attempts) ? cfg.attempts.filter(Boolean) : [];
  var p = _conceptSortExportPalette(cfg.readingTheme);
  var bw = cfg.readingTheme === 'highContrast' ? '2px' : '1px';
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
  var catById = {};
  cats.forEach(function (c) {
    if (c && c.id != null) catById[String(c.id)] = String(c.label || c.id);
  });
  var itemById = {};
  items.forEach(function (it) {
    if (it && it.id != null) itemById[String(it.id)] = it;
  });
  var placementEntries = [];
  if (Array.isArray(cfg.placementReasons)) {
    cfg.placementReasons.forEach(function (entry) {
      if (!entry || typeof entry !== 'object') return;
      var reason = String(entry.reason || '').trim().slice(0, 500);
      if (!reason) return;
      var matchedItem = entry.itemId != null ? itemById[String(entry.itemId)] : null;
      var cardLabel = String(entry.itemText || matchedItem && matchedItem.content || entry.itemId || 'Card').trim();
      var catLabel = String(entry.categoryLabel || (includeAnswerKey && matchedItem && matchedItem.categoryId != null ? catById[String(matchedItem.categoryId)] || '' : '')).trim();
      placementEntries.push({
        cardLabel: cardLabel,
        categoryLabel: catLabel,
        reason: reason
      });
    });
  } else if (cfg.placementReasons && typeof cfg.placementReasons === 'object') {
    var normalizedMap = conceptSortNormalizePlacementReasons(cfg.placementReasons);
    var seenIds = {};
    items.forEach(function (it) {
      if (!it || it.id == null) return;
      var idKey = String(it.id);
      if (!Object.prototype.hasOwnProperty.call(normalizedMap, idKey)) return;
      seenIds[idKey] = true;
      placementEntries.push({
        cardLabel: String(it.content || idKey).trim(),
        categoryLabel: includeAnswerKey && it.categoryId != null ? catById[String(it.categoryId)] || '' : '',
        reason: normalizedMap[idKey].trim()
      });
    });
    Object.keys(normalizedMap).forEach(function (idKey) {
      if (seenIds[idKey]) return;
      placementEntries.push({
        cardLabel: idKey,
        categoryLabel: '',
        reason: normalizedMap[idKey].trim()
      });
    });
  }
  var placementReasonsHtml = placementEntries.length ? '<section class="card" data-placement-reasons="true"><h2>Card Placement Reasoning Notes (' + placementEntries.length + ')</h2><ul class="placement-reasons">' + placementEntries.map(function (entry) {
    return '<li><strong>' + esc(entry.cardLabel) + '</strong>' + (entry.categoryLabel ? ' <span class="pill">' + esc(entry.categoryLabel) + '</span>' : '') + '<div class="placement-note">' + esc(entry.reason) + '</div></li>';
  }).join('') + '</ul></section>' : '';
  var overrideHtml = teacherOverride && (teacherOverride.score || teacherOverride.grade || teacherOverride.note) ? '<section class="card override-card"><h2>Teacher Grade Override</h2><p><strong>Final Grade:</strong> ' + esc(teacherOverride.score || teacherOverride.grade || 'Reviewed') + (teacherOverride.note ? ' &mdash; ' + esc(teacherOverride.note) : '') + '</p></section>' : '';
  const progress = includeAnswerKey && Array.isArray(cfg.teacherProgress?.rows) ? cfg.teacherProgress : null;
  const progressHtml = progress?.rows.length ? '<section class="card" data-organizer-progress><h2>' + esc(progress.heading) + '</h2><ol>' + progress.rows.map(row => '<li style="white-space:pre-wrap;overflow-wrap:anywhere" dir="auto">' + esc(row) + '</li>').join('') + '</ol></section>' : '';
  var attemptsHtml = attempts.length ? '<section class="card"><h2>Recorded Sort Attempts (' + attempts.length + ')</h2><ul>' + attempts.map(function (a, i) {
    var inc = Array.isArray(a.incorrectPlacements) ? a.incorrectPlacements.length : 0;
    var checked = Number.isInteger(a.totalItems) && a.totalItems > 0 && Number.isInteger(a.correctPlacements) && a.correctPlacements >= 0 && a.correctPlacements <= a.totalItems;
    var result = checked ? ' · ' + a.correctPlacements + '/' + a.totalItems + ' correct' : '';
    if (inc) result += ' · ' + inc + (checked && a.correctPlacements === a.totalItems ? ' corrected' : ' marked for review');
    return '<li>Attempt ' + (i + 1) + (a.score != null ? ' — Score: ' + esc(a.score) : '') + result + '</li>';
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
  var _csRawLang = String(cfg.lang || cfg.language || typeof document !== 'undefined' && document.documentElement && document.documentElement.lang || 'en').trim();
  var _csLangMap = {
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
  var _csLang = _csLangMap[_csRawLang.toLowerCase()] || (/^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/i.test(_csRawLang) ? _csRawLang : 'en');
  var _csDir = typeof document !== 'undefined' && document.documentElement && document.documentElement.dir === 'rtl' || /^(?:ar|he|iw|fa|ur|ps|sd|yi|ckb|dv)(?:$|[-_])/i.test(_csLang) ? 'rtl' : 'ltr';
  return '<!DOCTYPE html><html lang="' + esc(_csLang) + '" dir="' + _csDir + '"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">' + '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; base-uri \'none\'; form-action \'none\'; object-src \'none\';"><meta name="referrer" content="no-referrer">' + '<title>Concept Sort Portfolio: ' + esc(title) + '</title>' + '<style>:root{color-scheme:' + p.scheme + ';-webkit-print-color-adjust:exact;print-color-adjust:exact}@page{margin:14mm}body{font-family:system-ui,-apple-system,sans-serif;max-width:820px;margin:0 auto;padding:24px;color:' + p.fg + ';line-height:1.6;background:' + p.bg + '}header{border-bottom:3px solid ' + p.accent + ';padding-bottom:12px;margin-bottom:18px}h1{font-size:21px;margin:0 0 6px;color:' + p.h1 + '}h2{font-size:15px;margin:0 0 10px;color:' + p.h2 + ';border-inline-start:4px solid ' + p.h2Bar + ';padding-inline-start:8px}.meta{display:flex;flex-wrap:wrap;gap:10px;font-size:12px;color:' + p.muted + '}.card{background:' + p.cardBg + ';border:' + bw + ' solid ' + p.border + ';border-radius:10px;padding:14px 16px;margin-bottom:16px;page-break-inside:avoid;color:' + p.fg + '}.override-card{background:' + p.overrideBg + ';border:2px solid ' + p.overrideBorder + '}.reasoning{white-space:pre-wrap;font-family:Georgia,serif;background:' + p.reasonBg + ';border-inline-start:3px solid ' + p.reasonBorder + ';padding:12px;border-radius:6px;color:' + p.fg + '}.placement-reasons{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:10px}.placement-reasons li{background:' + p.reasonBg + ';border:' + bw + ' solid ' + p.border + ';border-inline-start:3px solid ' + p.reasonBorder + ';border-radius:6px;padding:10px 12px;page-break-inside:avoid}.placement-note{white-space:pre-wrap;margin-top:4px;font-family:Georgia,serif;color:' + p.fg + '}.pill{display:inline-block;background:' + p.pillBg + ';border:' + bw + ' solid ' + p.pillBorder + ';color:' + p.pillFg + ';font-weight:700;font-size:11px;padding:2px 9px;border-radius:999px;margin:2px}footer{margin-top:18px;padding-top:8px;border-top:1px solid ' + p.footerBorder + ';font-size:11px;color:' + p.muted + ';text-align:center}@media print{:root{color-scheme:light}body{padding:0.4in;font-size:11px;background:#ffffff!important;color:#0f172a!important}header{border-bottom-color:#4338ca!important}h1{color:#1e1b4b!important}h2{color:#312e81!important;border-left-color:#6366f1!important}.meta,footer{color:#475569!important}.card{background:#ffffff!important;border:1px solid #cbd5e1!important;color:#0f172a!important}.override-card{background:#ecfdf5!important;border:2px solid #059669!important}.reasoning,.placement-reasons li{background:#f8fafc!important;border-left-color:#4f46e5!important;color:#0f172a!important}.placement-note{color:#0f172a!important}.pill{background:#eef2ff!important;border:1px solid #c7d2fe!important;color:#3730a3!important}}</style>' + '</head><body><header><h1>&#127183; ' + esc(title) + '</h1><div class="meta">' + (studentName ? '<span><strong>Student:</strong> ' + esc(studentName) + '</span>' : '') + '<span><strong>Exported:</strong> ' + esc(exportedDate) + '</span>' + '<span><strong>Categories Referenced:</strong> ' + audit.matchedCategories.length + '/' + audit.totalCategories + '</span>' + '<span><strong>Cards Referenced:</strong> ' + audit.matchedItems.length + '/' + audit.totalItems + '</span>' + (placementEntries.length ? '<span><strong>Card Placement Notes:</strong> ' + placementEntries.length + '</span>' : '') + '<span><strong>UDL Policy:</strong> 0% spelling/mechanics penalty</span>' + '</div></header><main>' + overrideHtml + '<section class="card"><h2>Student Sorting Rule &amp; Reasoning</h2><div class="reasoning">' + (reasoningText ? esc(reasoningText) : '(No reasoning notes recorded yet.)') + '</div>' + (audit.verbatimCopyWarning ? '<p style="margin-top:8px;padding:8px 10px;background:#fffbeb;border:1px solid #f59e0b;border-radius:6px;font-size:12px;color:#78350f"><strong>Originality Notice:</strong> Reasoning repeats card/source wording without explaining a sorting rule in own words.</p>' : audit.isNonEffort && reasoningText ? '<p style="margin-top:8px;padding:8px 10px;background:#fff1f2;border:1px solid #fda4af;border-radius:6px;font-size:12px;color:#881337"><strong>Effort Check:</strong> Reasoning appears to be placeholder or non-effort text.</p>' : '') + '<p style="margin-top:8px"><span class="pill">' + audit.wordCount + ' words</span> <span class="pill">' + (audit.hasRuleOrPattern ? '&#10003; Sorting rule / pattern articulated' : 'Tip: Explain the rule or pattern you used') + '</span></p></section>' + placementReasonsHtml + (progressHtml || attemptsHtml) + keyHtml + '</main><footer>Generated by AlloFlow Concept Sort &bull; Offline-safe CSP Export &bull; ' + esc(exportedDate) + '</footer></body></html>';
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
  var tr = function (key, fallback) {
    return _conceptSortText(t, key, fallback);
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
  var _localPlacementReasonsState = React.useState(function () {
    return {};
  });
  var _reviewFilterState = React.useState('');
  var reviewFilter = _reviewFilterState[0],
    setReviewFilter = _reviewFilterState[1];
  var _openRefineItemState = React.useState(null);
  var openRefineItemId = _openRefineItemState[0],
    setOpenRefineItemId = _openRefineItemState[1];
  // Images for a whole category: one card at a time through the host's own image handler.
  // It stops at the first card that fails, so a quota limit is not hit again and again.
  var _csImgBatchState = React.useState(null);
  var csImgBatch = _csImgBatchState[0],
    setCsImgBatch = _csImgBatchState[1];
  var _csImgNoteState = React.useState(null);
  var csImgNote = _csImgNoteState[0],
    setCsImgNote = _csImgNoteState[1];
  var _csImgConfirmState = React.useState(null);
  var csImgConfirmCat = _csImgConfirmState[0],
    setCsImgConfirmCat = _csImgConfirmState[1];
  var csImgBatchRef = React.useRef(null);
  React.useEffect(function () {
    return function () {
      if (csImgBatchRef.current) {
        csImgBatchRef.current.stop = true;
        csImgBatchRef.current.gone = true;
      }
    };
  }, []);
  React.useEffect(function () {
    // Another activity is open: a batch for the last one stops, and its note goes.
    if (csImgBatchRef.current) csImgBatchRef.current.stop = true;
    setCsImgNote(null);
    setCsImgConfirmCat(null);
  }, [generatedContent && generatedContent.id]);
  var csFillText = function (key, fallback, vars) {
    return _conceptSortText(t, key, fallback).replace(/\{(\w+)\}/g, function (m, name) {
      return vars && vars[name] != null ? String(vars[name]) : m;
    });
  };
  var csRunCategoryImages = async function (cat, cards) {
    if (csImgBatchRef.current || !cards.length) return;
    var token = {
      stop: false,
      gone: false
    };
    csImgBatchRef.current = token;
    var done = 0,
      failedOn = null;
    setCsImgConfirmCat(null);
    setCsImgNote(null);
    setCsImgBatch({
      catId: cat.id,
      done: 0,
      total: cards.length
    });
    for (var n = 0; n < cards.length; n++) {
      var ok = false;
      try {
        ok = (await csRegenerateItemImage(cards[n], {
          quiet: true
        })) === true;
      } catch (_) {
        ok = false;
      }
      if (ok) done += 1;else if (!token.stop) failedOn = String(cards[n].content || '');
      if (token.stop || !ok) break;
      setCsImgBatch({
        catId: cat.id,
        done: done,
        total: cards.length
      });
    }
    csImgBatchRef.current = null;
    if (token.gone) return;
    setCsImgBatch(null);
    setCsImgNote({
      catId: cat.id,
      warn: failedOn !== null,
      text: failedOn !== null ? csFillText('concept_sort.cat_images_stopped_failed', 'Made {done} of {total} images, then stopped: the image for “{card}” could not be made. Wait a minute and try again.', {
        done: done,
        total: cards.length,
        card: failedOn
      }) : token.stop ? csFillText('concept_sort.cat_images_stopped', 'Stopped. Made {done} of {total} images.', {
        done: done,
        total: cards.length
      }) : csFillText(done === 1 ? 'concept_sort.cat_images_done_one' : 'concept_sort.cat_images_done', done === 1 ? 'Made 1 image.' : 'Made {done} images.', {
        done: done
      })
    });
  };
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
  var _csCopiedState = React.useState(false);
  var csCopied = _csCopiedState[0],
    setCsCopied = _csCopiedState[1];
  var _csCopySrState = React.useState('');
  var csCopySrStatus = _csCopySrState[0],
    setCsCopySrStatus = _csCopySrState[1];
  var csCopyTimerRef = React.useRef(null);
  var _csLastCompletionState = React.useState(null);
  var csLastCompletion = _csLastCompletionState[0],
    setCsLastCompletion = _csLastCompletionState[1];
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
    _localReasoningState[1]('');
    _localPlacementReasonsState[1]({});
    setCsLastCompletion(null);
    if (csCopyTimerRef.current) {
      clearTimeout(csCopyTimerRef.current);
      csCopyTimerRef.current = null;
    }
    setCsCopied(false);
    setCsCopySrStatus('');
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
      if (csCopyTimerRef.current) {
        clearTimeout(csCopyTimerRef.current);
        csCopyTimerRef.current = null;
      }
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
        })(utt);
      } else {
        clearSpeaking();
      }
    } catch (_) {
      spokeRef.current = false;
      if (mountedCsRef.current) setIsSpeakingCs(false);
    }
  };
  var ownResp = props.studentResponses && typeof props.studentResponses === 'object' && csResId != null && Object.prototype.hasOwnProperty.call(props.studentResponses, csResId) ? props.studentResponses[csResId] : null;
  var controlledResponses = csResId != null && props.studentResponses != null && typeof props.handleStudentInput === 'function';
  var studentReasoning = ownResp && typeof ownResp.reasoning === 'string' ? ownResp.reasoning : controlledResponses ? '' : _localReasoningState[0];
  var studentPlacementReasons = ownResp && ownResp.placementReasons && typeof ownResp.placementReasons === 'object' && !Array.isArray(ownResp.placementReasons) ? conceptSortNormalizePlacementReasons(ownResp.placementReasons) : controlledResponses ? {} : _localPlacementReasonsState[0];
  var _csCrisisState = React.useState('');
  var csCrisisMsg = _csCrisisState[0];
  var setCsCrisisMsg = _csCrisisState[1];
  var _csCrisisLastRef = React.useRef('');
  var _csScreenCrisis = function (raw, emitModal) {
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
            toolId: 'view_concept_sort',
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
              tool: 'view_concept_sort',
              source: 'view_concept_sort',
              category: hit.category || 'self_harm',
              severity: 'critical',
              context: s.slice(0, 120),
              timestamp: Date.now()
            });
          } catch (_) {}
        }
        try {
          if (typeof window !== 'undefined' && window.SelHub && typeof window.SelHub.showCrisisModal === 'function') window.SelHub.showCrisisModal({
            toolName: 'Concept Sort',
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
  var updateStudentReasoning = function (val) {
    var nextVal = String(val || '').slice(0, 2000);
    if (!controlledResponses) _localReasoningState[1](nextVal);
    if (typeof props.handleStudentInput === 'function' && csResId != null) {
      props.handleStudentInput(csResId, 'reasoning', nextVal);
    }
    var res = _csScreenCrisis(nextVal, nextVal !== _csCrisisLastRef.current);
    if (res) {
      _csCrisisLastRef.current = nextVal;
      setCsCrisisMsg(res.message);
    } else if (csCrisisMsg) setCsCrisisMsg('');
  };
  var updatePlacementReasons = function (nextMap) {
    var cleaned = conceptSortNormalizePlacementReasons(nextMap);
    if (!controlledResponses) _localPlacementReasonsState[1](cleaned);
    if (typeof props.handleStudentInput === 'function' && csResId != null) {
      props.handleStudentInput(csResId, 'placementReasons', cleaned);
    }
    var joined = Object.values(cleaned).join(' ');
    var res = joined ? _csScreenCrisis(joined, joined !== _csCrisisLastRef.current) : null;
    if (res) {
      _csCrisisLastRef.current = joined;
      setCsCrisisMsg(res.message);
    } else if (csCrisisMsg && !_csScreenCrisis(studentReasoning, false)) setCsCrisisMsg('');
  };
  var updateSinglePlacementReason = function (itemId, rawVal) {
    var key = String(itemId);
    var next = Object.assign({}, studentPlacementReasons);
    var clipped = String(rawVal == null ? '' : rawVal).slice(0, 500);
    if (clipped.trim()) next[key] = clipped;else delete next[key];
    updatePlacementReasons(next);
  };
  var setConceptSortImageScale = typeof props.setConceptSortImageScale === 'function' ? props.setConceptSortImageScale : function () {};
  var setCsEdit = typeof props.setCsEdit === 'function' ? props.setCsEdit : function () {};
  var setCsAddingCatId = typeof props.setCsAddingCatId === 'function' ? props.setCsAddingCatId : function () {};
  var setCsAddingText = typeof props.setCsAddingText === 'function' ? props.setCsAddingText : function () {};
  var handleSetIsConceptSortGameToTrue = typeof props.handleSetIsConceptSortGameToTrue === 'function' ? props.handleSetIsConceptSortGameToTrue : function () {};
  var csUpdateCategoryLabel = typeof props.csUpdateCategoryLabel === 'function' ? props.csUpdateCategoryLabel : function () {};
  var csUpdateItemText = typeof props.csUpdateItemText === 'function' ? props.csUpdateItemText : function () {};
  const editButtons = React.useRef(new Map()),
    moveSelects = React.useRef(new Map()),
    editFocusTicket = React.useRef(0);
  const editKey = (kind, id) => JSON.stringify([generatedContent?.id, kind, id]);
  const editButtonRef = (kind, id) => element => {
    const key = editKey(kind, id);
    if (element) editButtons.current.set(key, element);else editButtons.current.delete(key);
  };
  const moveSelectRef = id => element => {
    const key = editKey('move', id);
    if (element) moveSelects.current.set(key, element);else moveSelects.current.delete(key);
  };
  const returnMoveFocus = id => {
    const key = editKey('move', id),
      ticket = ++editFocusTicket.current;
    if (editFocusRafRef.current !== null && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(editFocusRafRef.current);
    editFocusRafRef.current = requestAnimationFrame(() => {
      editFocusRafRef.current = null;
      const sel = moveSelects.current.get(key),
        active = document.activeElement;
      if (ticket === editFocusTicket.current && sel?.isConnected && (!active || active === document.body || !active.isConnected)) sel.focus();
    });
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
  var csAiHardBlocked = function (kind) {
    try {
      if (typeof window === 'undefined') return false;
      if (window.__alloOfflineOnly === true || window._alloQrBlocked === true || window.__alloStudentAiDisabled === true || window.__alloAiSecretsLocked === true || window.hideStudentAiFeatures === true) return true;
      var qm = window.__alloQrStudentMode;
      if (qm === true || qm && typeof qm === 'object' && (qm.active === true || qm.aiDisabled === true || qm.aiPolicy === 'off' || qm.allowAi === false || qm.aiEnabled === false)) return true;
      var mp = window.ALLOFLOW_MANAGED_AI_POLICY;
      if (mp && typeof mp === 'object' && (mp.enabled === false || mp.disabled === true || mp.allowAi === false || mp.aiEnabled === false || mp.mode === 'disabled' || mp.mode === 'off' || Array.isArray(mp.connections) && mp.connections.length === 0)) return true;
      var sp = window.StudentPolicy || window.AlloModules && window.AlloModules.StudentPolicy;
      if (sp && typeof sp === 'object' && (sp.disabled === true || sp.aiDisabled === true || sp.allowAi === false || sp.aiEnabled === false || typeof sp.isAiHidden === 'function' && sp.isAiHidden() || typeof sp.isAiAllowed === 'function' && !sp.isAiAllowed(kind || 'text'))) return true;
      var fn = kind === 'images' || kind === 'imageEdit' ? window.callImagen : window.callGemini;
      if (typeof fn === 'function' && fn._alloQrBlocked === true) return true;
      return false;
    } catch (_) {
      return true;
    }
  };
  var csAiTextOn = function () {
    try {
      if (csAiHardBlocked('text')) return false;
      if (typeof window !== 'undefined' && typeof window.__alloAiUsable === 'function' && !window.__alloAiUsable('text', window.callGemini)) return false;
      var resolve = typeof window !== 'undefined' ? window.__alloResolveAiCapability : null;
      return typeof resolve === 'function' ? !!resolve().text : true;
    } catch (_) {
      return false;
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
      if (csAiHardBlocked(kind || 'text')) return {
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
      return {
        disabled: true,
        title: _conceptSortText(t, 'ai.setup_required', 'AI setup required')
      };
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
  var placementReasonEntries = React.useMemo(function () {
    var entries = [];
    var seen = {};
    playableItems.forEach(function (it) {
      if (!it || it.id == null) return;
      var k = String(it.id);
      if (!Object.prototype.hasOwnProperty.call(studentPlacementReasons, k)) return;
      var note = String(studentPlacementReasons[k] || '').trim();
      if (!note) return;
      seen[k] = true;
      entries.push({
        id: k,
        label: String(it.content || k),
        reason: studentPlacementReasons[k]
      });
    });
    Object.keys(studentPlacementReasons).forEach(function (k) {
      if (seen[k]) return;
      var note = String(studentPlacementReasons[k] || '').trim();
      if (!note) return;
      entries.push({
        id: k,
        label: k,
        reason: studentPlacementReasons[k]
      });
    });
    return entries;
  }, [playableItems, studentPlacementReasons]);
  var hasAnyReasoning = Boolean(studentReasoning.trim() || placementReasonEntries.length > 0);
  var reasoningAudit = conceptSortAuditReasoning(studentReasoning, playableConceptSortData);
  var downloadConceptSortPortfolio = function () {
    if (!hasAnyReasoning) return;
    var combinedForCrisis = [studentReasoning].concat(placementReasonEntries.map(function (e) {
      return e.reason;
    })).filter(Boolean).join('\n');
    var crisisRes = _csScreenCrisis(combinedForCrisis, true);
    if (crisisRes) {
      setCsCrisisMsg(crisisRes.message);
      return;
    }
    var activeTheme = typeof document !== 'undefined' && document.documentElement ? typeof window !== 'undefined' && window.__alloActiveReadingTheme && window.__alloActiveReadingTheme() || document.documentElement.getAttribute('data-reading-theme') || (document.documentElement.classList.contains('theme-contrast') || document.body && document.body.classList.contains('theme-contrast') ? 'highContrast' : document.documentElement.classList.contains('theme-dark') || document.documentElement.classList.contains('dark') || document.body && document.body.classList.contains('theme-dark') ? 'dark' : 'default') : 'default';
    var html = conceptSortBuildPortfolioHtml({
      studentName: props.studentName || '',
      title: generatedContent?.title || _conceptSortText(t, 'concept_sort.default_title', 'Concept Sort'),
      data: playableConceptSortData,
      reasoningText: studentReasoning,
      placementReasons: studentPlacementReasons,
      audit: reasoningAudit,
      includeAnswerKey: false,
      readingTheme: activeTheme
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
  var reviewQuery = String(reviewFilter || '').trim().toLowerCase();
  var filteredReviewItemCount = reviewQuery ? reviewItems.filter(function (it) {
    if (!it) return false;
    var cat = reviewCategories.find(function (c) {
      return String(c.id) === String(it.categoryId);
    });
    return (String(it.content || '') + ' ' + String(cat?.label || '')).toLowerCase().indexOf(reviewQuery) !== -1;
  }).length : reviewItems.length;
  var isTeacherReviewView = Boolean(isTeacherMode && !isIndependentMode);
  var studentPlacementInfo = conceptSortResolveStudentPlacements(playableCats, playableItems, ownResp, props, csLastCompletion);
  var progressTotalItems = isTeacherReviewView ? reviewItems.length : studentPlacementInfo.totalCount;
  var progressPlacedItems = isTeacherReviewView ? Math.max(0, reviewItems.length - orphanItems.length) : studentPlacementInfo.placedCount;
  var progressPct = progressTotalItems > 0 ? Math.max(0, Math.min(100, Math.round(progressPlacedItems / progressTotalItems * 100))) : 0;
  var conceptSortPlainText = conceptSortBuildPlainText({
    title: generatedContent?.title || _conceptSortText(t, 'concept_sort.default_title', 'Concept Sort'),
    categories: isTeacherReviewView ? reviewCategories : playableCats,
    items: isTeacherReviewView ? reviewItems : playableItems,
    isTeacher: isTeacherReviewView,
    studentPlacements: studentPlacementInfo.placements,
    placedCount: studentPlacementInfo.placedCount,
    placementReasons: studentPlacementReasons,
    reasoningText: studentReasoning
  });
  var handleCopyConceptSort = function () {
    if (!conceptSortPlainText) return;
    var onCopied = function () {
      if (!mountedCsRef.current) return;
      setCsCopied(true);
      var srMsg = _conceptSortText(t, 'concept_sort.copied_sr', 'Concept sort copied to clipboard.');
      setCsCopySrStatus(srMsg);
      if (typeof props.announceToSR === 'function') {
        try {
          props.announceToSR(srMsg);
        } catch (_) {}
      }
      var toastFn = typeof props.addToast === 'function' ? props.addToast : typeof window !== 'undefined' && typeof window.addToast === 'function' ? window.addToast : null;
      if (toastFn) {
        try {
          toastFn(_conceptSortText(t, 'concept_sort.copied_toast', 'Concept sort copied to clipboard.'), 'success');
        } catch (_) {}
      }
      if (csCopyTimerRef.current) clearTimeout(csCopyTimerRef.current);
      csCopyTimerRef.current = setTimeout(function () {
        csCopyTimerRef.current = null;
        if (mountedCsRef.current) setCsCopied(false);
      }, 2000);
    };
    var fallbackCopy = function () {
      var ta = null;
      try {
        if (typeof document !== 'undefined' && document.body) {
          ta = document.createElement('textarea');
          ta.value = conceptSortPlainText;
          ta.setAttribute('readonly', '');
          ta.setAttribute('aria-hidden', 'true');
          ta.style.cssText = 'position:fixed;left:-9999px;top:-9999px;opacity:0;pointer-events:none';
          document.body.appendChild(ta);
          ta.select();
          try {
            ta.setSelectionRange(0, conceptSortPlainText.length);
          } catch (_) {}
          if (typeof document.execCommand === 'function' && document.execCommand('copy')) onCopied();
        }
      } catch (_) {} finally {
        try {
          if (ta && ta.parentNode) ta.parentNode.removeChild(ta);
        } catch (_) {}
      }
    };
    if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      Promise.resolve(navigator.clipboard.writeText(conceptSortPlainText)).then(onCopied).catch(fallbackCopy);
    } else {
      fallbackCopy();
    }
  };
  var wrappedHandleGameCompletion = function (kind, payload) {
    if (kind === 'conceptSort' && payload && typeof payload === 'object') {
      setCsLastCompletion({
        completedAll: Number(payload.correctPlacements) >= Number(payload.totalItems) && Number(payload.totalItems) > 0,
        correctPlacements: payload.correctPlacements,
        incorrectPlacements: payload.incorrectPlacements
      });
    } else if (kind === 'conceptSortAttempt' && payload && typeof payload === 'object') {
      setCsLastCompletion({
        completedAll: false,
        correctPlacements: payload.correctPlacements,
        incorrectPlacements: payload.incorrectPlacements
      });
    }
    if (typeof handleGameCompletion === 'function') {
      return handleGameCompletion.apply(null, arguments);
    }
    return undefined;
  };
  var conceptSortProgressPill = progressTotalItems > 0 ? /*#__PURE__*/React.createElement("div", {
    "data-concept-sort-progress": "true",
    className: "inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-white px-3 py-1 text-xs font-bold text-indigo-900"
  }, /*#__PURE__*/React.createElement("span", {
    className: "tabular-nums"
  }, progressPlacedItems, "/", progressTotalItems, " ", isTeacherReviewView ? _conceptSortText(t, 'concept_sort.categorized_label', 'categorized') : _conceptSortText(t, 'concept_sort.placed_label', 'placed')), /*#__PURE__*/React.createElement("div", {
    role: "progressbar",
    "aria-label": isTeacherReviewView ? _conceptSortText(t, 'concept_sort.categorized_progress_aria', 'Categorized cards progress') : _conceptSortText(t, 'concept_sort.placed_progress_aria', 'Card placement progress'),
    "aria-valuemin": 0,
    "aria-valuemax": progressTotalItems,
    "aria-valuenow": progressPlacedItems,
    "aria-valuetext": progressPlacedItems + ' of ' + progressTotalItems,
    className: "w-16 h-1.5 rounded-full bg-slate-200 overflow-hidden"
  }, /*#__PURE__*/React.createElement("div", {
    "data-concept-sort-progress-fill": "true",
    className: "h-full rounded-full bg-indigo-600 transition-all motion-reduce:transition-none",
    style: {
      width: progressPct + '%'
    }
  }))) : null;
  var conceptSortCopyButton = /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-concept-sort-copy": "true",
    disabled: !conceptSortPlainText,
    onClick: handleCopyConceptSort,
    title: isTeacherReviewView ? _conceptSortText(t, 'concept_sort.copy_sort_teacher_tip', 'Copy full categorized concept sort') : _conceptSortText(t, 'concept_sort.copy_sort_student_tip', 'Copy categories and your placed cards'),
    className: "no-print min-h-11 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-white text-indigo-800 border border-indigo-300 hover:bg-indigo-50 transition-colors motion-reduce:transition-none shadow-sm disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
  }, csCopied ? /*#__PURE__*/React.createElement("span", {
    "aria-hidden": "true"
  }, "✓") : /*#__PURE__*/React.createElement("svg", {
    "aria-hidden": "true",
    focusable: "false",
    width: "14",
    height: "14",
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "2",
    strokeLinecap: "round",
    strokeLinejoin: "round"
  }, /*#__PURE__*/React.createElement("rect", {
    x: "9",
    y: "9",
    width: "13",
    height: "13",
    rx: "2",
    ry: "2"
  }), /*#__PURE__*/React.createElement("path", {
    d: "M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"
  })), /*#__PURE__*/React.createElement("span", null, csCopied ? _conceptSortText(t, 'common.copied_short', 'Copied') : _conceptSortText(t, 'concept_sort.copy_sort', 'Copy sort')));
  var handleOpenOfflineConceptSort = function () {
    var cats = Array.isArray(reviewCategories) && reviewCategories.length ? reviewCategories : playableCats;
    var items = Array.isArray(reviewItems) && reviewItems.length ? reviewItems : playableItems;
    if (!cats.length || !items.length) return;
    var clean = function (s) {
      return String(s == null ? '' : s).replace(/[|\r\n]+/g, ' ').replace(/\s+/g, ' ').trim();
    };
    var catById = {};
    var catLines = [];
    cats.slice(0, 8).forEach(function (c) {
      if (!c) return;
      var lbl = clean(c.label);
      if (!lbl) return;
      catById[String(c.id)] = lbl;
      catLines.push(lbl);
    });
    var cardLines = [];
    items.slice(0, 32).forEach(function (it) {
      if (!it) return;
      var txt = clean(it.content);
      var catLbl = catById[String(it.categoryId)];
      if (txt && catLbl) cardLines.push(txt + ' | ' + catLbl);
    });
    if (!catLines.length || !cardLines.length) return;
    var topicTitle = clean(generatedContent?.title || generatedContent?.config?.topic || 'Concept Sort').slice(0, 80);
    var base = typeof window !== 'undefined' && /^(?:localhost|127\.0\.0\.1)$/i.test(window.location?.hostname || '') ? './packets-choice.html' : 'https://alloflow-cdn.pages.dev/packets-choice.html';
    var url = base + '#activity=concept_sort&topic=' + encodeURIComponent(topicTitle) + '&cats=' + encodeURIComponent(catLines.join('\n')) + '&cards=' + encodeURIComponent(cardLines.join('\n').slice(0, 2800)) + '&from=alloflow';
    if (typeof window !== 'undefined' && typeof window.open === 'function') window.open(url, '_blank', 'noopener,noreferrer');
  };
  var conceptSortOfflineButton = /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-concept-sort-open-offline": "true",
    disabled: !playableCats.length || !playableItems.length,
    onClick: handleOpenOfflineConceptSort,
    title: "Open in AlloFlow Packets to build a zero-AI offline student Concept Sort (.html) file",
    className: "no-print min-h-11 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-white text-emerald-800 border border-emerald-300 hover:bg-emerald-50 transition-colors motion-reduce:transition-none shadow-sm disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
  }, /*#__PURE__*/React.createElement("span", null, "Offline Sort Packet"), /*#__PURE__*/React.createElement("span", {
    "aria-hidden": "true"
  }, "→"));
  var handleConceptSortGroupKeyDown = function (e) {
    if (e.defaultPrevented || e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229 || e.altKey || e.ctrlKey || e.metaKey) return;
    if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(e.key)) return;
    var btns = Array.from(e.currentTarget.querySelectorAll('button:not([disabled])')).filter(function (b) {
      return !b.hidden && b.getAttribute('aria-hidden') !== 'true' && !b.closest('[hidden], [inert]');
    });
    var cur = btns.indexOf(e.target);
    if (cur < 0 || btns.length < 2) return;
    var rtl = false;
    try {
      rtl = getComputedStyle(e.currentTarget).direction === 'rtl';
    } catch (_) {
      rtl = false;
    }
    var nextIdx = cur;
    if (e.key === 'Home') nextIdx = 0;else if (e.key === 'End') nextIdx = btns.length - 1;else if (e.key === 'ArrowRight' && !rtl || e.key === 'ArrowLeft' && rtl) nextIdx = (cur + 1) % btns.length;else nextIdx = (cur - 1 + btns.length) % btns.length;
    e.preventDefault();
    btns[nextIdx]?.focus();
  };
  return /*#__PURE__*/React.createElement("div", {
    className: isTeacherMode && !isIndependentMode ? "min-w-0 space-y-4" : "space-y-6 h-full flex flex-col",
    "data-help-key": "concept_sort_panel"
  }, /*#__PURE__*/React.createElement("style", {
    id: "allo-concept-sort-a11y-css"
  }, "[data-help-key=\"concept_sort_panel\"] button,[data-help-key=\"concept_sort_panel\"] input,[data-help-key=\"concept_sort_panel\"] select,[data-help-key=\"concept_sort_panel\"] textarea{touch-action:manipulation;box-sizing:border-box}\n[data-help-key=\"concept_sort_panel\"] [data-concept-sort-filter]::-webkit-search-cancel-button{-webkit-appearance:none;appearance:none}\n[data-help-key=\"concept_sort_panel\"] :focus-visible,[data-concept-sort-editor] :focus-visible,[data-concept-sort-action]:focus-visible,[data-concept-sort-edit]:focus-visible{outline:3px solid #4338ca;outline-offset:2px}\n:is(.theme-dark,html.dark,[data-reading-theme=\"dark\"]) [data-help-key=\"concept_sort_panel\"]:not(:where(.allo-rt-light *)) :focus-visible{outline:3px solid #fbbf24!important;outline-offset:2px}\n[data-concept-sort-edit]::after{content:\" \\270E\";opacity:0.55;font-size:0.8em;font-weight:600;margin-inline-start:0.25rem}\n[data-concept-sort-edit]:hover::after,[data-concept-sort-edit]:focus-visible::after{opacity:1}\n[data-help-key=\"concept_sort_panel\"] :where([data-concept-sort-edit], [data-concept-sort-action], [data-concept-sort-reset-scale=\"true\"], [data-concept-sort-filter-clear]) { background-color: transparent; }\n:is(.theme-contrast,[data-reading-theme=\"highContrast\"]) [data-help-key=\"concept_sort_panel\"]:not(:where(.allo-rt-light *)) :focus-visible{outline:3px solid #ffff00!important;outline-offset:2px}\n@media(forced-colors:active){[data-help-key=\"concept_sort_panel\"] :focus-visible,[data-concept-sort-editor] :focus-visible,[data-concept-sort-action]:focus-visible,[data-concept-sort-edit]:focus-visible{outline-color:Highlight}[data-help-key=\"concept_sort_panel\"] button,[data-help-key=\"concept_sort_panel\"] input,[data-help-key=\"concept_sort_panel\"] select,[data-help-key=\"concept_sort_panel\"] textarea{border:1px solid ButtonText}}\n@media(prefers-reduced-motion:reduce){[data-help-key=\"concept_sort_panel\"] *,[data-help-key=\"concept_sort_panel\"] *::before,[data-help-key=\"concept_sort_panel\"] *::after{animation-duration:0.01ms!important;animation-iteration-count:1!important;transition-duration:0.01ms!important}}\n@media screen {\n  /* Tinted & Dim Reading Themes */\n  :where([data-reading-theme]:not([data-reading-theme=\"\"]):not([data-reading-theme=\"default\"]):not([data-reading-theme=\"dark\"]):not([data-reading-theme=\"highContrast\"])) [data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"] { color: var(--allo-rt-fg, #432714) !important; }\n  :where([data-reading-theme]:not([data-reading-theme=\"\"]):not([data-reading-theme=\"default\"]):not([data-reading-theme=\"dark\"]):not([data-reading-theme=\"highContrast\"])) [data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"] :where([data-concept-sort-teacher-bar], [data-concept-sort-launch=\"true\"], [data-concept-sort-reasoning], [data-concept-sort-placement-notes=\"true\"], [data-concept-sort-review-bar=\"true\"], [data-help-key=\"concept_sort_category\"], [data-help-key=\"concept_sort_item\"], [data-concept-sort-add-item-row=\"true\"], [data-help-key=\"concept_sort_add_category_row\"]) { background-image: none !important; background-color: var(--allo-rt-surface-raised, #fffaf5) !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }\n  :where([data-reading-theme]:not([data-reading-theme=\"\"]):not([data-reading-theme=\"default\"]):not([data-reading-theme=\"dark\"]):not([data-reading-theme=\"highContrast\"])) [data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"] :where([data-concept-sort-cat-header=\"true\"], [data-concept-sort-cat-body=\"true\"], [data-help-key=\"concept_sort_image_scale\"], [data-concept-sort-review-bar=\"true\"] label:not([for=\"concept-sort-image-scale-rv\"]), [data-concept-sort-review-bar=\"true\"] .rounded-full, [data-concept-sort-snapshot] span, [data-concept-sort-progress=\"true\"], [data-concept-sort-reasoning-audit] .rounded-full, [data-concept-sort-launch=\"true\"] .bg-indigo-100) { background-color: var(--allo-rt-surface-muted, #f6dcc9) !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }\n  :where([data-reading-theme]:not([data-reading-theme=\"\"]):not([data-reading-theme=\"default\"]):not([data-reading-theme=\"dark\"]):not([data-reading-theme=\"highContrast\"])) [data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"] [data-concept-sort-progress-fill=\"true\"] { background-color: var(--allo-rt-link, #1e4ed2) !important; }\n  :where([data-reading-theme]:not([data-reading-theme=\"\"]):not([data-reading-theme=\"default\"]):not([data-reading-theme=\"dark\"]):not([data-reading-theme=\"highContrast\"])) [data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"] :where(h1, h2, h3, h4, p, div, span, label, strong) { color: var(--allo-rt-fg, #432714) !important; }\n  :where([data-reading-theme]:not([data-reading-theme=\"\"]):not([data-reading-theme=\"default\"]):not([data-reading-theme=\"dark\"]):not([data-reading-theme=\"highContrast\"])) [data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"] :where(input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=file]), select, textarea) { background-color: var(--allo-rt-control, #fffaf5) !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }\n  :where([data-reading-theme]:not([data-reading-theme=\"\"]):not([data-reading-theme=\"default\"]):not([data-reading-theme=\"dark\"]):not([data-reading-theme=\"highContrast\"])) [data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"] button { background-image: none !important; background-color: var(--allo-rt-control, #fffaf5) !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }\n  :where([data-reading-theme]:not([data-reading-theme=\"\"]):not([data-reading-theme=\"default\"]):not([data-reading-theme=\"dark\"]):not([data-reading-theme=\"highContrast\"])) [data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"] button:is([data-concept-sort-edit], [data-concept-sort-reset-scale=\"true\"], [data-concept-sort-filter-clear]) { background-color: transparent !important; border: 0 !important; color: var(--allo-rt-fg, #432714) !important; }\n  :where([data-reading-theme]:not([data-reading-theme=\"\"]):not([data-reading-theme=\"default\"]):not([data-reading-theme=\"dark\"]):not([data-reading-theme=\"highContrast\"])) [data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"] [data-concept-sort-cat-body=\"true\"] .bg-rose-50 { background-color: var(--allo-rt-surface-raised, #fffaf5) !important; border-color: var(--allo-rt-err, #b21f24) !important; color: var(--allo-rt-err, #b21f24) !important; }\n  :where([data-reading-theme]:not([data-reading-theme=\"\"]):not([data-reading-theme=\"default\"]):not([data-reading-theme=\"dark\"]):not([data-reading-theme=\"highContrast\"])) [data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"] button:is([data-help-key=\"concept_sort_start_button\"], .bg-indigo-700, .bg-emerald-700, .bg-amber-700, [data-concept-sort-listen][aria-pressed=\"true\"], [data-concept-sort-reasoning-toggle][aria-expanded=\"true\"]):not(:disabled) { background-color: var(--allo-rt-link, #1e4ed2) !important; border-color: var(--allo-rt-link, #1e4ed2) !important; color: #ffffff !important; }\n  :where([data-reading-theme]:not([data-reading-theme=\"\"]):not([data-reading-theme=\"default\"]):not([data-reading-theme=\"dark\"]):not([data-reading-theme=\"highContrast\"])) [data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"] button:disabled { border-style: dashed !important; opacity: 0.72 !important; }\n  /* Dark Mode & Dark Reading Theme */\n  :is(.theme-dark, html.dark, [data-reading-theme=\"dark\"]) [data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"]:not(:where(.allo-rt-light *)) { color-scheme: dark; color: #f8fafc !important; }\n  :is(.theme-dark, html.dark, [data-reading-theme=\"dark\"]) [data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"]:not(:where(.allo-rt-light *)) :where([data-concept-sort-teacher-bar], [data-concept-sort-launch=\"true\"], [data-concept-sort-reasoning], [data-concept-sort-placement-notes=\"true\"], [data-concept-sort-review-bar=\"true\"], [data-help-key=\"concept_sort_category\"], [data-concept-sort-add-item-row=\"true\"], [data-help-key=\"concept_sort_add_category_row\"]) { background-image: none !important; background-color: #1e293b !important; border-color: #475569 !important; color: #f8fafc !important; }\n  :is(.theme-dark, html.dark, [data-reading-theme=\"dark\"]) [data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"]:not(:where(.allo-rt-light *)) :where([data-concept-sort-cat-body=\"true\"], [data-help-key=\"concept_sort_item\"], [data-help-key=\"concept_sort_image_scale\"], [data-concept-sort-review-bar=\"true\"] label:not([for=\"concept-sort-image-scale-rv\"]), [data-concept-sort-review-bar=\"true\"] .rounded-full, [data-concept-sort-snapshot] span, [data-concept-sort-progress=\"true\"]) { background-color: #0f172a !important; border-color: #475569 !important; color: #f8fafc !important; }\n  :is(.theme-dark, html.dark, [data-reading-theme=\"dark\"]) [data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"]:not(:where(.allo-rt-light *)) [data-concept-sort-progress=\"true\"] [role=\"progressbar\"] { background-color: #334155 !important; }\n  :is(.theme-dark, html.dark, [data-reading-theme=\"dark\"]) [data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"]:not(:where(.allo-rt-light *)) [data-concept-sort-progress-fill=\"true\"] { background-color: #818cf8 !important; }\n  :is(.theme-dark, html.dark, [data-reading-theme=\"dark\"]) [data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"]:not(:where(.allo-rt-light *)) [data-concept-sort-cat-header=\"true\"] { background-color: #312e81 !important; border-color: #6366f1 !important; color: #e0e7ff !important; }\n  :is(.theme-dark, html.dark, [data-reading-theme=\"dark\"]) [data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"]:not(:where(.allo-rt-light *)) [data-concept-sort-uncategorized=\"true\"] [data-concept-sort-cat-header=\"true\"] { background-color: #4c0519 !important; border-color: #fb7185 !important; color: #ffe4e6 !important; }\n  :is(.theme-dark, html.dark, [data-reading-theme=\"dark\"]) [data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"]:not(:where(.allo-rt-light *)) [data-concept-sort-launch=\"true\"] .bg-indigo-100 { background-color: #312e81 !important; color: #c7d2fe !important; }\n  :is(.theme-dark, html.dark, [data-reading-theme=\"dark\"]) [data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"]:not(:where(.allo-rt-light *)) :where(h1, h2, h3, h4, p, div, label, strong) { color: #f1f5f9 !important; }\n  :is(.theme-dark, html.dark, [data-reading-theme=\"dark\"]) [data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"]:not(:where(.allo-rt-light *)) :where(.text-slate-600, .text-slate-700) { color: #cbd5e1 !important; }\n  :is(.theme-dark, html.dark, [data-reading-theme=\"dark\"]) [data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"]:not(:where(.allo-rt-light *)) :where(.text-indigo-800, .text-indigo-900, .text-indigo-700) { color: #c7d2fe !important; }\n  :is(.theme-dark, html.dark, [data-reading-theme=\"dark\"]) [data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"]:not(:where(.allo-rt-light *)) :where(.text-amber-800, .text-amber-900, .text-amber-700) { color: #fde68a !important; }\n  :is(.theme-dark, html.dark, [data-reading-theme=\"dark\"]) [data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"]:not(:where(.allo-rt-light *)) :where(.text-emerald-700, .text-emerald-900) { color: #86efac !important; }\n  :is(.theme-dark, html.dark, [data-reading-theme=\"dark\"]) [data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"]:not(:where(.allo-rt-light *)) :where(.text-rose-800, .text-rose-700, .text-red-700) { color: #fecaca !important; }\n  :is(.theme-dark, html.dark, [data-reading-theme=\"dark\"]) [data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"]:not(:where(.allo-rt-light *)) [data-concept-sort-cat-body=\"true\"] .bg-rose-50 { background-color: #450a0a !important; border-color: #f87171 !important; color: #fecaca !important; }\n  :is(.theme-dark, html.dark, [data-reading-theme=\"dark\"]) [data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"]:not(:where(.allo-rt-light *)) [data-concept-sort-reasoning-audit] .bg-indigo-50 { background-color: #312e81 !important; border-color: #818cf8 !important; color: #e0e7ff !important; }\n  :is(.theme-dark, html.dark, [data-reading-theme=\"dark\"]) [data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"]:not(:where(.allo-rt-light *)) [data-concept-sort-reasoning-audit] .bg-emerald-50 { background-color: #064e3b !important; border-color: #34d399 !important; color: #d1fae5 !important; }\n  :is(.theme-dark, html.dark, [data-reading-theme=\"dark\"]) [data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"]:not(:where(.allo-rt-light *)) :where(input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=file]), select, textarea) { background-color: #0b1220 !important; border-color: #64748b !important; color: #f8fafc !important; }\n  :is(.theme-dark, html.dark, [data-reading-theme=\"dark\"]) [data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"]:not(:where(.allo-rt-light *)) :where(input, textarea)::placeholder { color: #94a3b8 !important; opacity: 1 !important; }\n  :is(.theme-dark, html.dark, [data-reading-theme=\"dark\"]) [data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"]:not(:where(.allo-rt-light *)) button { background-color: #1e293b !important; border: 1px solid #64748b !important; color: #f8fafc !important; }\n  :is(.theme-dark, html.dark, [data-reading-theme=\"dark\"]) [data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"]:not(:where(.allo-rt-light *)) button:is([data-concept-sort-edit], [data-concept-sort-reset-scale=\"true\"], [data-concept-sort-filter-clear]) { background-color: transparent !important; border: 0 !important; color: #f8fafc !important; }\n  :is(.theme-dark, html.dark, [data-reading-theme=\"dark\"]) [data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"]:not(:where(.allo-rt-light *)) button[data-concept-sort-reset-scale=\"true\"] { color: #fde68a !important; }\n  :is(.theme-dark, html.dark, [data-reading-theme=\"dark\"]) [data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"]:not(:where(.allo-rt-light *)) button[data-concept-sort-action] { background-color: #1e293b !important; border: 1px solid #475569 !important; color: #e2e8f0 !important; }\n  :is(.theme-dark, html.dark, [data-reading-theme=\"dark\"]) [data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"]:not(:where(.allo-rt-light *)) button:is([data-help-key=\"concept_sort_start_button\"], .bg-indigo-700, .bg-emerald-700, .bg-amber-700, [data-concept-sort-reasoning-toggle][aria-expanded=\"true\"]):not(:disabled) { background-color: #4338ca !important; border-color: #a5b4fc !important; color: #ffffff !important; }\n  :is(.theme-dark, html.dark, [data-reading-theme=\"dark\"]) [data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"]:not(:where(.allo-rt-light *)) button[data-concept-sort-listen][aria-pressed=\"true\"] { background-color: #881337 !important; border-color: #fda4af !important; color: #ffe4e6 !important; }\n  :is(.theme-dark, html.dark, [data-reading-theme=\"dark\"]) [data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"]:not(:where(.allo-rt-light *)) button:disabled { background-color: #0f172a !important; border: 1px dashed #475569 !important; color: #94a3b8 !important; opacity: 1 !important; }\n  :is(.theme-dark, html.dark, [data-reading-theme=\"dark\"]) [data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"]:not(:where(.allo-rt-light *)) button:disabled :where(span, div, svg) { color: #94a3b8 !important; stroke: #94a3b8 !important; }\n  /* High Contrast Mode & High Contrast Reading Theme */\n  :is(.theme-contrast, [data-reading-theme=\"highContrast\"]) [data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"]:not(:where(.allo-rt-light *)) { color-scheme: dark; color: #ffff00 !important; }\n  :is(.theme-contrast, [data-reading-theme=\"highContrast\"]) [data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"]:not(:where(.allo-rt-light *)) :where([data-concept-sort-teacher-bar], [data-concept-sort-launch=\"true\"], [data-concept-sort-reasoning], [data-concept-sort-placement-notes=\"true\"], [data-concept-sort-review-bar=\"true\"], [data-help-key=\"concept_sort_category\"], [data-concept-sort-cat-header=\"true\"], [data-concept-sort-cat-body=\"true\"], [data-help-key=\"concept_sort_item\"], [data-concept-sort-add-item-row=\"true\"], [data-help-key=\"concept_sort_add_category_row\"], [data-help-key=\"concept_sort_image_scale\"], [data-concept-sort-review-bar=\"true\"] label:not([for=\"concept-sort-image-scale-rv\"]), [data-concept-sort-review-bar=\"true\"] .rounded-full, [data-concept-sort-snapshot] span, [data-concept-sort-progress=\"true\"], [data-concept-sort-reasoning-audit] .rounded-full, [data-concept-sort-launch=\"true\"] .bg-indigo-100) { background-image: none !important; background-color: #000000 !important; border: 2px solid #ffff00 !important; color: #ffff00 !important; }\n  :is(.theme-contrast, [data-reading-theme=\"highContrast\"]) [data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"]:not(:where(.allo-rt-light *)) [data-concept-sort-progress=\"true\"] [role=\"progressbar\"] { background-color: #000000 !important; border: 1px solid #ffff00 !important; }\n  :is(.theme-contrast, [data-reading-theme=\"highContrast\"]) [data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"]:not(:where(.allo-rt-light *)) [data-concept-sort-progress-fill=\"true\"] { background-color: #ffff00 !important; }\n  :is(.theme-contrast, [data-reading-theme=\"highContrast\"]) [data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"]:not(:where(.allo-rt-light *)) :where(h1, h2, h3, h4, p, div, span, label, strong) { color: #ffff00 !important; }\n  :is(.theme-contrast, [data-reading-theme=\"highContrast\"]) [data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"]:not(:where(.allo-rt-light *)) :where([data-concept-sort-cat-body=\"true\"] .bg-rose-50, [data-concept-sort-uncategorized=\"true\"] [data-concept-sort-cat-header=\"true\"]) { background-color: #000000 !important; border: 2px solid #ff8080 !important; color: #ff8080 !important; }\n  :is(.theme-contrast, [data-reading-theme=\"highContrast\"]) [data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"]:not(:where(.allo-rt-light *)) [data-concept-sort-reasoning-audit] .bg-emerald-50 { border-color: #00ff00 !important; color: #00ff00 !important; }\n  :is(.theme-contrast, [data-reading-theme=\"highContrast\"]) [data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"]:not(:where(.allo-rt-light *)) :where(input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=file]), select, textarea) { background-color: #000000 !important; border: 2px solid #ffff00 !important; color: #ffff00 !important; }\n  :is(.theme-contrast, [data-reading-theme=\"highContrast\"]) [data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"]:not(:where(.allo-rt-light *)) :where(input, textarea)::placeholder { color: #cbd5e1 !important; opacity: 1 !important; }\n  :is(.theme-contrast, [data-reading-theme=\"highContrast\"]) [data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"]:not(:where(.allo-rt-light *)) button:not(:disabled) { background-image: none !important; background-color: #000000 !important; border: 2px solid #ffff00 !important; color: #ffff00 !important; }\n  :is(.theme-contrast, [data-reading-theme=\"highContrast\"]) [data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"]:not(:where(.allo-rt-light *)) button:not(:disabled) :where(span, div, svg) { color: #ffff00 !important; stroke: #ffff00 !important; }\n  :is(.theme-contrast, [data-reading-theme=\"highContrast\"]) [data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"]:not(:where(.allo-rt-light *)) button:is([data-concept-sort-edit], [data-concept-sort-reset-scale=\"true\"], [data-concept-sort-filter-clear]):not(:disabled) { background-color: transparent !important; border: 0 !important; color: #00ffff !important; }\n  :is(.theme-contrast, [data-reading-theme=\"highContrast\"]) [data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"]:not(:where(.allo-rt-light *)) button:is([data-concept-sort-edit], [data-concept-sort-reset-scale=\"true\"], [data-concept-sort-filter-clear]):not(:disabled) :where(span, svg) { color: #00ffff !important; stroke: #00ffff !important; }\n  :is(.theme-contrast, [data-reading-theme=\"highContrast\"]) [data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"]:not(:where(.allo-rt-light *)) button:is([data-help-key=\"concept_sort_start_button\"], .bg-indigo-700, .bg-emerald-700, .bg-amber-700, [data-concept-sort-listen][aria-pressed=\"true\"], [data-concept-sort-reasoning-toggle][aria-expanded=\"true\"]):not(:disabled) { background-color: #ffff00 !important; border: 2px solid #ffff00 !important; color: #000000 !important; }\n  :is(.theme-contrast, [data-reading-theme=\"highContrast\"]) [data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"]:not(:where(.allo-rt-light *)) button:is([data-help-key=\"concept_sort_start_button\"], .bg-indigo-700, .bg-emerald-700, .bg-amber-700, [data-concept-sort-listen][aria-pressed=\"true\"], [data-concept-sort-reasoning-toggle][aria-expanded=\"true\"]):not(:disabled) :where(span, div, strong, svg) { color: #000000 !important; stroke: #000000 !important; }\n  :is(.theme-contrast, [data-reading-theme=\"highContrast\"]) [data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"]:not(:where(.allo-rt-light *)) button:disabled { background-color: #000000 !important; border: 2px dashed #94a3b8 !important; color: #cbd5e1 !important; opacity: 1 !important; }\n  :is(.theme-contrast, [data-reading-theme=\"highContrast\"]) [data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"][data-help-key=\"concept_sort_panel\"]:not(:where(.allo-rt-light *)) button:disabled :where(span, div, svg) { color: #cbd5e1 !important; stroke: #cbd5e1 !important; }\n}"), /*#__PURE__*/React.createElement("span", {
    role: "status",
    "aria-live": "polite",
    "aria-atomic": "true",
    className: "sr-only"
  }, csCopySrStatus), isTeacherMode && !isIndependentMode && /*#__PURE__*/React.createElement("div", {
    "data-concept-sort-teacher-bar": true,
    className: "no-print print:hidden bg-indigo-50 p-4 rounded-lg border border-indigo-100 mb-6 flex justify-between items-center flex-wrap gap-4"
  }, /*#__PURE__*/React.createElement("div", {
    className: "text-sm text-indigo-800"
  }, /*#__PURE__*/React.createElement("strong", null, String(t('simplified.udl_goal') || 'UDL Goal').split(':')[0], ":"), " ", t('concept_sort.udl_goal_desc')), /*#__PURE__*/React.createElement("div", {
    "data-concept-sort-teacher-actions": "true",
    onKeyDown: handleConceptSortGroupKeyDown,
    className: "flex flex-wrap items-center gap-2"
  }, conceptSortProgressPill, conceptSortCopyButton, conceptSortOfflineButton, KR && csAudio && csAudio.totalCount > 0 && /*#__PURE__*/React.createElement(KR.KaraokeAudioControls, {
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
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex flex-wrap items-center justify-center gap-2"
  }, /*#__PURE__*/React.createElement("span", {
    className: "text-xs font-bold text-indigo-800 bg-indigo-50 border border-indigo-200 rounded-full px-3 py-1"
  }, _conceptSortText(t, 'concept_sort.snapshot_counts', '{categories} categories · {items} cards').replace('{categories}', String(playableCats.length)).replace('{items}', String(playableItems.length))), conceptSortProgressPill), /*#__PURE__*/React.createElement("div", {
    className: "flex flex-wrap items-center justify-center gap-1.5"
  }, playableCats.map(function (c) {
    var isCatSpeaking = Boolean(csAudio && csAudio.isPlaying && csAudio.activeGroupKey === 'cat:' + String(c.id));
    return /*#__PURE__*/React.createElement("span", {
      key: c.id,
      "data-karaoke-active": isCatSpeaking ? 'true' : undefined,
      className: `rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors motion-reduce:transition-none ${isCatSpeaking ? 'bg-amber-100 border-amber-400 text-slate-950 ring-2 ring-amber-400' : 'bg-white border-slate-300 text-slate-700'}`
    }, bt(c.label));
  }))), playableCats.length === 0 && conceptSortProgressPill, /*#__PURE__*/React.createElement("div", {
    "data-concept-sort-launch-actions": "true",
    onKeyDown: handleConceptSortGroupKeyDown,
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
  }, effectiveSpeakingCs ? '⏹ ' : '🔊 '), effectiveSpeakingCs ? _conceptSortText(t, 'common.stop', 'Stop') : _conceptSortText(t, 'concept_sort.listen_instructions', 'Listen')), conceptSortCopyButton, /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-concept-sort-reasoning-toggle": true,
    "aria-expanded": reasoningOpen,
    "aria-controls": "concept-sort-reasoning-panel",
    onClick: () => setReasoningOpen(v => !v),
    className: `min-h-11 px-4 py-2 rounded-xl border text-sm font-bold transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 ${reasoningOpen ? 'border-indigo-400 bg-indigo-100 text-indigo-950 hover:bg-indigo-200/80' : 'border-indigo-300 bg-white text-indigo-800 hover:bg-indigo-50'}`
  }, reasoningOpen ? _conceptSortText(t, 'concept_sort.hide_reasoning', 'Hide reasoning notes') : _conceptSortText(t, 'concept_sort.explain_reasoning', 'Explain your sorting'))), reasoningOpen && /*#__PURE__*/React.createElement("div", {
    id: "concept-sort-reasoning-panel",
    "data-concept-sort-reasoning": true,
    onKeyDown: e => {
      if (e.key !== 'Escape' || e.defaultPrevented || e.isComposing || e.nativeEvent?.isComposing || e.altKey || e.ctrlKey || e.metaKey) return;
      e.preventDefault();
      e.stopPropagation();
      setReasoningOpen(false);
      e.currentTarget.closest('[data-concept-sort-launch]')?.querySelector('[data-concept-sort-reasoning-toggle]')?.focus();
    },
    className: "w-full max-w-xl text-start bg-white rounded-xl border border-indigo-200 p-4 shadow-sm space-y-2"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex flex-wrap items-center justify-between gap-2"
  }, /*#__PURE__*/React.createElement("label", {
    htmlFor: "concept-sort-reasoning-input",
    className: "block text-xs font-bold text-indigo-900 uppercase tracking-wider"
  }, _conceptSortText(t, 'concept_sort.reasoning_label', 'Why did you group the cards this way?')), hasAnyReasoning && props.studentWorkStatus === 'saved' && typeof props.handleStudentInput === 'function' && /*#__PURE__*/React.createElement("span", {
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
  }), csCrisisMsg && /*#__PURE__*/React.createElement("div", {
    role: "alert",
    "data-cs-crisis-banner": "true",
    className: "rounded-lg border-2 border-rose-300 bg-rose-50 p-2.5 text-xs font-semibold leading-relaxed text-rose-950"
  }, csCrisisMsg), studentReasoning.trim().length > 0 && /*#__PURE__*/React.createElement("div", {
    "data-concept-sort-reasoning-audit": true,
    className: "flex flex-wrap items-center gap-1.5 text-xs"
  }, reasoningAudit.verbatimCopyWarning ? /*#__PURE__*/React.createElement("span", {
    "data-concept-sort-verbatim-warning": true,
    className: "rounded-full bg-amber-100 border border-amber-300 px-2.5 py-0.5 font-bold text-amber-900"
  }, "⚠️ ", _conceptSortText(t, 'concept_sort.verbatim_warning', 'Explain the rule in your own words rather than listing cards or copying text.')) : reasoningAudit.isNonEffort ? /*#__PURE__*/React.createElement("span", {
    "data-concept-sort-noneffort-warning": true,
    className: "rounded-full bg-rose-100 border border-rose-300 px-2.5 py-0.5 font-bold text-rose-900"
  }, tr('common.tip', 'Tip'), ": ", _conceptSortText(t, 'concept_sort.noneffort_tip', 'Write a real sorting rule explaining why the cards belong together.')) : /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("span", {
    className: "rounded-full bg-indigo-50 border border-indigo-200 px-2.5 py-0.5 font-bold text-indigo-900"
  }, reasoningAudit.matchedCategories.length, "/", reasoningAudit.totalCategories, " ", _conceptSortText(t, 'concept_sort.categories_named', 'categories named')), reasoningAudit.matchedItems.length > 0 && /*#__PURE__*/React.createElement("span", {
    className: "rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 font-bold text-emerald-900"
  }, "✓ ", reasoningAudit.matchedItems.length, " ", _conceptSortText(t, 'concept_sort.cards_cited', 'card(s) cited')), reasoningAudit.hasRuleOrPattern && /*#__PURE__*/React.createElement("span", {
    className: "rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 font-bold text-emerald-900"
  }, "✓ ", _conceptSortText(t, 'concept_sort.rule_detected', 'Sorting rule explained'))), /*#__PURE__*/React.createElement("span", {
    className: "text-slate-600"
  }, _conceptSortText(t, 'concept_sort.udl_note', 'UDL: ideas only (0% spelling penalty)'))), placementReasonEntries.length > 0 && /*#__PURE__*/React.createElement("div", {
    "data-concept-sort-placement-notes": "true",
    className: "rounded-lg border border-indigo-200 bg-slate-50 p-3 space-y-2"
  }, /*#__PURE__*/React.createElement("div", {
    className: "text-xs font-bold text-indigo-900 uppercase tracking-wider"
  }, tr('concept_sort.card_placement_notes_heading', 'Card placement notes'), " (", placementReasonEntries.length, ")"), /*#__PURE__*/React.createElement("ul", {
    className: "space-y-2"
  }, placementReasonEntries.map(function (entry) {
    var fieldId = 'concept-sort-launch-note-' + String(entry.id).replace(/[^a-zA-Z0-9_-]/g, '_');
    return /*#__PURE__*/React.createElement("li", {
      key: entry.id,
      "data-concept-sort-placement-note-row": entry.id,
      className: "space-y-1"
    }, /*#__PURE__*/React.createElement("div", {
      className: "flex items-center justify-between gap-2"
    }, /*#__PURE__*/React.createElement("label", {
      htmlFor: fieldId,
      className: "text-xs font-bold text-slate-800"
    }, entry.label), /*#__PURE__*/React.createElement("button", {
      type: "button",
      onClick: function () {
        updateSinglePlacementReason(entry.id, '');
      },
      "aria-label": tr('common.clear', 'Clear') + ': ' + entry.label,
      className: "min-h-11 px-2.5 py-1 rounded border border-slate-300 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
    }, tr('common.clear', 'Clear'))), /*#__PURE__*/React.createElement("input", {
      id: fieldId,
      type: "text",
      maxLength: 500,
      value: entry.reason,
      onChange: function (e) {
        updateSinglePlacementReason(entry.id, e.target.value);
      },
      "aria-label": tr('concept_sort.placement_reason_prompt', 'Why does this fit here?') + ': ' + entry.label,
      className: "w-full min-h-11 text-xs border border-slate-300 rounded-md px-2.5 py-1.5 bg-white text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
    }));
  }))), /*#__PURE__*/React.createElement("div", {
    className: "flex flex-wrap items-center justify-between gap-2"
  }, typeof window !== 'undefined' && typeof window.AlloDictationButton === 'function' && React.createElement(window.AlloDictationButton, {
    t,
    language: generatedContent?.config?.language,
    label: _conceptSortText(t, 'concept_sort.reasoning_label', 'Why did you group the cards this way?'),
    onTranscript: spoken => {
      var clean = String(spoken || '').trim();
      if (!clean) return;
      var prev = String(studentReasoning || '');
      var el = typeof document !== 'undefined' ? document.getElementById('concept-sort-reasoning-input') : null;
      var useCaret = Boolean(el && (document.activeElement === el || el.selectionStart > 0 || el.selectionEnd > 0));
      var start = useCaret && Number.isInteger(el.selectionStart) ? Math.max(0, Math.min(prev.length, el.selectionStart)) : prev.length;
      var end = useCaret && Number.isInteger(el.selectionEnd) ? Math.max(start, Math.min(prev.length, el.selectionEnd)) : start;
      var before = prev.slice(0, start);
      var after = prev.slice(end);
      var lead = before && !/[\s(\[“‘]$/.test(before) ? ' ' : '';
      var trail = after && !/^[\s.,?!:)\]”’،؛؟]/.test(after) ? ' ' : '';
      var nextVal = before + lead + clean + trail + after;
      if (nextVal.length > 2000) return 'character-limit';
      updateStudentReasoning(nextVal);
      if (el && el.isConnected && typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
        var caretPos = Math.min(nextVal.length, before.length + lead.length + clean.length);
        window.requestAnimationFrame(function () {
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
    "data-concept-sort-download-portfolio": true,
    disabled: !hasAnyReasoning,
    onClick: downloadConceptSortPortfolio,
    className: "min-h-11 rounded-lg border border-indigo-300 bg-indigo-50 hover:bg-indigo-100 disabled:opacity-50 disabled:cursor-not-allowed px-3 py-1.5 text-xs font-bold text-indigo-900 transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
  }, /*#__PURE__*/React.createElement("span", {
    "aria-hidden": "true"
  }, "📄 "), _conceptSortText(t, 'concept_sort.download_portfolio', 'Download Sort Portfolio (HTML)'))))) : generatedContent?.data && generatedContent?.data.categories && /*#__PURE__*/React.createElement("div", {
    className: "min-w-0 space-y-4 pe-2"
  }, isTeacherMode && !isIndependentMode && !isConceptSortGame && !csEdit && !csAddingCatId && !csBusyId && props.adjustmentPanel, (generatedContent.data.requireReasons || generatedContent.data.hidePictures) && /*#__PURE__*/React.createElement("div", {
    className: "rounded-xl bg-indigo-50 p-3 text-sm text-indigo-900"
  }, generatedContent.data.requireReasons && /*#__PURE__*/React.createElement("p", null, _conceptSortText(t, 'resource_nav.adjust.reasons', 'Require a reason for each placement before checking')), generatedContent.data.hidePictures && /*#__PURE__*/React.createElement("p", null, _conceptSortText(t, 'resource_nav.adjust.picture_review', 'Pictures are available here for review. Students sort without picture cues.'))), /*#__PURE__*/React.createElement("div", {
    "data-concept-sort-review-bar": "true",
    className: "no-print print:hidden flex items-center justify-between flex-wrap gap-2 bg-amber-50 border border-amber-200 rounded-xl p-3"
  }, /*#__PURE__*/React.createElement("div", {
    className: "min-w-0"
  }, /*#__PURE__*/React.createElement("div", {
    className: "text-sm font-black text-amber-900"
  }, /*#__PURE__*/React.createElement("span", {
    "aria-hidden": "true"
  }, "📝 "), t('concept_sort.review_title') || 'Pre-Activity Review'), /*#__PURE__*/React.createElement("div", {
    className: "text-xs text-amber-900"
  }, t('concept_sort.pre_activity_help') || 'Edit categories and items before students play. AI outputs sometimes need tweaks.')), /*#__PURE__*/React.createElement("div", {
    className: "flex items-center gap-3 flex-wrap"
  }, (generatedContent?.data.items || []).some(it => it && it.image) && /*#__PURE__*/React.createElement("div", {
    className: "flex items-center gap-2 bg-white/80 border border-amber-200 rounded-full px-2 py-1 min-h-11",
    "data-help-key": "concept_sort_image_scale"
  }, /*#__PURE__*/React.createElement("label", {
    htmlFor: "concept-sort-image-scale-rv",
    className: "text-xs font-bold text-amber-900 uppercase tracking-wider"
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
    dir: "ltr",
    className: "text-xs font-mono text-amber-900 min-w-[2.5em] text-end"
  }, conceptSortImageScale.toFixed(2), "×"), /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-concept-sort-reset-scale": "true",
    onClick: () => setConceptSortImageScale(2.0),
    className: "min-h-11 min-w-11 px-2 text-xs text-amber-900 hover:text-amber-950 hover:underline",
    title: t('concept_sort.image_size_reset_aria') || 'Reset image size to default',
    "aria-label": t('concept_sort.image_size_reset_aria') || 'Reset image size to default'
  }, t('common.reset') || 'Reset')), typeof setConceptSortAutoRemoveWords === 'function' && /*#__PURE__*/React.createElement("label", {
    hidden: !!csEditDoor?.disabled,
    className: `min-h-11 ${csEditDoor?.disabled ? 'hidden' : 'flex'} items-center gap-1.5 bg-white/80 border border-amber-200 rounded-full px-2.5 py-1 cursor-pointer text-xs font-bold text-amber-900 uppercase tracking-wider`,
    title: t('concept_sort.auto_remove_tooltip') || 'Run an image-to-image edit after each generation to remove leftover text/labels'
  }, /*#__PURE__*/React.createElement("input", {
    type: "checkbox",
    checked: !!conceptSortAutoRemoveWords,
    disabled: !!csEditDoor?.disabled,
    onChange: e => setConceptSortAutoRemoveWords(!!e.target.checked),
    className: "h-4 w-4 accent-amber-600",
    "aria-label": t('concept_sort.auto_remove_aria') || 'Auto-remove text from generated images'
  }), t('concept_sort.auto_remove_label') || 'Auto-remove text'), /*#__PURE__*/React.createElement("span", {
    className: "text-xs font-bold text-amber-900 bg-white/80 border border-amber-200 rounded-full px-2 py-0.5"
  }, t('concept_sort.review_counts', {
    categories: reviewCategories.length,
    items: reviewItems.length
  }) || `${reviewCategories.length} categories · ${reviewItems.length} items`))), reviewItems.length >= 6 && /*#__PURE__*/React.createElement("div", {
    className: "no-print print:hidden flex flex-wrap items-center gap-2"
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
    className: "w-full min-h-11 rounded-full border border-slate-300 bg-white ps-3.5 pe-12 py-1.5 text-xs text-slate-800 placeholder:text-slate-600 focus:border-indigo-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
  }), reviewFilter && /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-concept-sort-filter-clear": true,
    onClick: e => {
      const prev = e.currentTarget.previousElementSibling;
      setReviewFilter('');
      try {
        prev && typeof prev.focus === 'function' && prev.focus();
      } catch (_) {}
    },
    "aria-label": _conceptSortText(t, 'common.clear', 'Clear filter'),
    className: "absolute end-0 top-1/2 -translate-y-1/2 min-h-11 min-w-11 inline-flex items-center justify-center rounded-full text-slate-700 hover:bg-slate-100 text-xs font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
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
      'bg-amber-500': 'text-amber-900 bg-amber-50',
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
      className: "flex-1 text-start font-bold text-sm hover:underline decoration-dashed underline-offset-4 truncate",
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
    }, "＋ ", t('common.add') || 'Add'), !cat.__orphans && allCatItems.length > 0 && (() => {
      const missing = allCatItems.filter(item => !item.image);
      const running = !!csImgBatch && csImgBatch.catId === cat.id;
      const confirming = !running && csImgConfirmCat === cat.id;
      const targets = missing.length ? missing : allCatItems;
      const blocked = !running && (!!csImgDoor?.disabled || !!csImgBatch || !!csBusyId);
      const label = running ? csFillText('concept_sort.cat_images_stop', 'Stop ({done}/{total})', {
        done: csImgBatch.done,
        total: csImgBatch.total
      }) : missing.length ? csFillText(missing.length === 1 ? 'concept_sort.cat_images_add_one' : 'concept_sort.cat_images_add', missing.length === 1 ? 'Add 1 image' : 'Add {count} images', {
        count: missing.length
      }) : confirming ? csFillText('concept_sort.cat_images_replace_confirm', 'Replace all {count}?', {
        count: allCatItems.length
      }) : _conceptSortText(t, 'concept_sort.cat_images_redo', 'New images');
      const hint = running ? _conceptSortText(t, 'concept_sort.cat_images_stop_hint', 'Stop after the image being made now') : missing.length ? _conceptSortText(t, 'concept_sort.cat_images_add_hint', 'Make an AI image for each card in this category that has none') : _conceptSortText(t, 'concept_sort.cat_images_redo_hint', 'Make a new AI image for every card in this category. The images there now are replaced.');
      return /*#__PURE__*/React.createElement("button", {
        type: "button",
        "data-concept-sort-cat-images": cat.id,
        "data-concept-sort-cat-images-state": running ? 'running' : confirming ? 'confirm' : missing.length ? 'add' : 'redo',
        disabled: blocked,
        onBlur: () => {
          if (confirming) setCsImgConfirmCat(null);
        },
        onKeyDown: e => {
          if (confirming && e.key === 'Escape' && !e.isComposing && !e.nativeEvent?.isComposing) {
            e.preventDefault();
            e.stopPropagation();
            setCsImgConfirmCat(null);
          }
        },
        onClick: () => {
          if (running) {
            if (csImgBatchRef.current) csImgBatchRef.current.stop = true;
            return;
          }
          if (!missing.length && !confirming) {
            setCsImgConfirmCat(cat.id);
            return;
          }
          csRunCategoryImages(cat, targets);
        },
        className: `min-h-11 px-3 py-1 rounded-full text-xs font-bold border border-current/20 disabled:opacity-50 disabled:cursor-not-allowed ${confirming ? 'bg-amber-100 hover:bg-amber-200' : 'bg-white/70 hover:bg-white'}`,
        title: !running && csImgDoor?.disabled && csImgDoor.title || hint,
        "aria-label": `${label}: ${cat.label}. ${hint}`
      }, /*#__PURE__*/React.createElement("span", {
        "aria-hidden": "true"
      }, running ? '⏹' : missing.length ? '🖼️' : '🔄'), " ", label);
    })(), !cat.__orphans && typeof csDeleteCategory === 'function' && /*#__PURE__*/React.createElement("button", {
      type: "button",
      "data-help-key": "concept_sort_delete_category",
      onClick: () => csDeleteCategory(cat.id),
      className: "min-h-11 px-3 py-1 rounded-full bg-white/70 text-xs font-bold hover:bg-white border border-current/20",
      title: t('concept_sort.delete_category_hint') || 'Delete this category. Its cards move to Uncategorized.',
      "aria-label": `${t('concept_sort.delete_category') || 'Delete category'} ${cat.label}`
    }, t('common.delete') || 'Delete'), !cat.__orphans && (() => {
      const running = !!csImgBatch && csImgBatch.catId === cat.id;
      const note = !running && csImgNote && csImgNote.catId === cat.id ? csImgNote : null;
      const text = running ? csFillText('concept_sort.cat_images_progress', 'Making image {n} of {total}…', {
        n: Math.min(csImgBatch.done + 1, csImgBatch.total),
        total: csImgBatch.total
      }) : note ? note.text : '';
      return /*#__PURE__*/React.createElement("div", {
        role: "status",
        "aria-live": "polite",
        "data-concept-sort-cat-images-status": cat.id,
        className: text ? `basis-full text-xs font-semibold rounded p-2 border ${note && note.warn ? 'text-amber-900 bg-amber-50 border-amber-300' : 'text-indigo-900 bg-white border-indigo-200'}` : 'sr-only'
      }, text);
    })()), /*#__PURE__*/React.createElement("div", {
      "data-concept-sort-cat-body": "true",
      className: "p-2 space-y-1.5 bg-slate-50/50"
    }, typeof cat.sortHint === 'string' && cat.sortHint && /*#__PURE__*/React.createElement("p", {
      className: "p-2 text-sm"
    }, /*#__PURE__*/React.createElement("b", null, _conceptSortText(t, 'resource_nav.adjust.category_hint', 'Category hint')), " · ", /*#__PURE__*/React.createElement("bdi", null, cat.sortHint)), typeof cat.sortExample === 'string' && cat.sortExample && /*#__PURE__*/React.createElement("p", {
      className: "rounded bg-teal-50 p-2 text-sm text-teal-950"
    }, /*#__PURE__*/React.createElement("b", null, _conceptSortText(t, 'resource_nav.adjust.model', 'Example only')), " · ", /*#__PURE__*/React.createElement("bdi", null, cat.sortExample)), cat.__orphans && /*#__PURE__*/React.createElement("p", {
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
        className: "flex-1 min-w-[120px] min-h-11 break-words text-start text-sm text-slate-700 hover:text-slate-900 hover:underline decoration-dashed underline-offset-4",
        title: t('concept_sort.edit_item') || 'Edit item',
        "aria-label": `${t('concept_sort.edit_item') || 'Edit item'} ${item.content}`
      }, bt(item.content)), /*#__PURE__*/React.createElement("select", {
        value: cat.__orphans ? '' : item.categoryId,
        ref: moveSelectRef(item.id),
        "data-concept-sort-move": item.id,
        onChange: e => {
          if (e.target.value) {
            csMoveItem(item.id, e.target.value);
            returnMoveFocus(item.id);
          }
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
        className: "rounded px-2 gap-1 text-sm hover:bg-amber-50 text-amber-800 disabled:opacity-30 inline-flex items-center justify-center",
        title: csEditDoor?.title || t("a11y.auto_remove_text"),
        "aria-label": _conceptSortText(t, "a11y.auto_remove_text", "Auto-remove text from image") + ": " + item.content
      }, /*#__PURE__*/React.createElement("svg", {
        "aria-hidden": "true",
        focusable: "false",
        width: "16",
        height: "16",
        viewBox: "0 0 24 24",
        fill: "none",
        stroke: "currentColor",
        strokeWidth: "2.4",
        strokeLinecap: "round",
        strokeLinejoin: "round",
        style: {
          flexShrink: 0
        }
      }, /*#__PURE__*/React.createElement("path", {
        d: "M5 6h14M12 6v13"
      }), /*#__PURE__*/React.createElement("path", {
        d: "M4 21 20 3"
      })), /*#__PURE__*/React.createElement("span", {
        className: "hidden xl:inline text-xs font-semibold"
      }, _conceptSortText(t, 'concept_sort.action_no_text', 'Remove text'))), !generatedContent.data.requireReasons && typeof props.csSetItemAskReason === 'function' && /*#__PURE__*/React.createElement("button", {
        type: "button",
        onClick: () => props.csSetItemAskReason(item.id, item.askReason !== true),
        disabled: isBusy,
        "data-concept-sort-action": true,
        "data-concept-sort-ask-reason": item.id,
        "aria-pressed": item.askReason === true,
        style: {
          minWidth: 44,
          minHeight: 44,
          flexShrink: 0,
          boxShadow: item.askReason === true ? 'inset 0 0 0 2px currentColor' : undefined
        },
        className: "rounded px-2 gap-1 text-sm disabled:opacity-30 inline-flex items-center justify-center " + (item.askReason === true ? "bg-indigo-100 text-indigo-900 hover:bg-indigo-200" : "text-indigo-800 hover:bg-indigo-50"),
        title: _conceptSortText(t, 'concept_sort.ask_reason', 'Ask students why this card fits'),
        "aria-label": _conceptSortText(t, 'concept_sort.ask_reason', 'Ask students why this card fits') + ": " + item.content
      }, /*#__PURE__*/React.createElement("span", {
        "aria-hidden": "true"
      }, "💬"), item.askReason === true && /*#__PURE__*/React.createElement("span", {
        "aria-hidden": "true",
        "data-concept-sort-ask-reason-on": "true",
        className: "text-xs font-black"
      }, "✓"), /*#__PURE__*/React.createElement("span", {
        className: item.askReason === true ? "text-xs font-bold" : "hidden xl:inline text-xs font-semibold"
      }, _conceptSortText(t, 'concept_sort.ask_reason_short', 'Ask why'))), /*#__PURE__*/React.createElement("button", {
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
        className: `${!!csEditDoor?.disabled || openRefineItemId !== item.id && !refineInput.trim() ? 'hidden' : 'flex'} items-center gap-1 px-1`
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
    key: generatedContent?._artifactInstanceId || generatedContent?.id,
    resourceInstanceId: generatedContent?._artifactInstanceId,
    onClose: closeConceptSort,
    playSound: playSound,
    onGenerateItem: !csTextDoor?.disabled ? handleGenerateConceptItem : undefined,
    onScoreUpdate: handleGameScoreUpdate,
    onGameComplete: wrappedHandleGameCompletion,
    onExplainIncorrect: !csTextDoor?.disabled ? handleExplainConceptSortItem : undefined,
    imageScale: conceptSortImageScale,
    onImageScaleChange: setConceptSortImageScale,
    allowAddItems: Boolean(isTeacherMode),
    placementReasons: studentPlacementReasons,
    onPlacementReasonsChange: updatePlacementReasons
  })));
}
ConceptSortView.helpers = {
  conceptSortAuditReasoning: conceptSortAuditReasoning,
  conceptSortBuildPortfolioHtml: conceptSortBuildPortfolioHtml,
  conceptSortNormalizePlacementReasons: conceptSortNormalizePlacementReasons,
  conceptSortResolveStudentPlacements: conceptSortResolveStudentPlacements,
  conceptSortBuildPlainText: conceptSortBuildPlainText
};

  window.AlloModules = window.AlloModules || {};
  window.AlloModules.ConceptSortView = ConceptSortView;
  window.AlloModules.ViewConceptSortModule = true;
})();
