/**
 * AlloFlow View - Alignment Report Renderer
 *
 * Extracted from AlloFlowANTI.txt activeView==='alignment-report' block.
 * Source range: 116 lines body.
 * Renders: standards alignment audit report cards with text/activity/
 * assessment alignment status, evidence quotes, audit notes, gaps list,
 * admin recommendation. Display-only (no edit handlers).
 */
(function() {
  'use strict';
  if (typeof window === 'undefined') return;
  if (window.AlloModules && window.AlloModules.AlignmentReportView) {
    console.log('[CDN] ViewAlignmentReportModule already loaded, skipping');
    return;
  }
  var React = window.React;
  if (!React) { console.error('[ViewAlignmentReportModule] React not found on window'); return; }
  var Fragment = React.Fragment;

  function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
var _alloW2PropT = null;
function _alloW2T(key, fallback, params) {
  var fn = (typeof _alloW2PropT === 'function' ? _alloW2PropT : null) || (typeof window !== 'undefined' && typeof window.__alloT === 'function' ? window.__alloT : null);
  var val = null;
  if (fn) {
    try {
      val = params !== undefined ? fn(key, params) : fn(key);
    } catch (_) {
      val = null;
    }
  }
  var out = typeof val === 'string' && val.trim() && val !== key ? val : fallback;
  if (params && typeof params === 'object' && typeof out === 'string') {
    Object.keys(params).forEach(function (name) {
      out = out.split('{' + name + '}').join(String(params[name]));
    });
  }
  return out;
}
var _lazyIcon = function (name) {
  return function (props) {
    var I = typeof window !== 'undefined' && window.AlloIcons && window.AlloIcons[name];
    return I ? /*#__PURE__*/React.createElement(I, props) : null;
  };
};
function _arIsBlockedKey(key) {
  return key === '__proto__' || key === 'constructor' || key === 'prototype';
}
function _arSafeSourceUrl(raw) {
  var str = String(raw || '').trim();
  if (!str || /[\u0000-\u001f\u007f]/.test(str)) return '';
  try {
    var parsed = new URL(str);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:' || parsed.username || parsed.password) return '';
    return parsed.href;
  } catch (_) {
    return '';
  }
}
function _arHardAiBlocked() {
  if (typeof window === 'undefined') return true;
  try {
    if (window.__alloStudentAiDisabled === true) return true;
    if (window.__alloAiSecretsLocked === true) return true;
    if (window.__alloQrStudentMode === true) return true;
    if (window.__alloOfflineOnly === true) return true;
    var mp = window.ALLOFLOW_MANAGED_AI_POLICY;
    if (mp && typeof mp === 'object') {
      if (mp.disabled === true || mp.allowAi === false) return true;
      if (Array.isArray(mp.allowedBackends) && mp.allowedBackends.length === 0) return true;
    }
    var sp = window.AlloModules && window.AlloModules.StudentPolicy;
    if (sp && typeof sp === 'object') {
      if (sp.disabled === true || sp.allowAi === false || sp.aiEnabled === false) return true;
      if (typeof sp.isAiBlocked === 'function' && sp.isAiBlocked()) return true;
    }
  } catch (_) {
    return true;
  }
  return false;
}
var ShieldCheck = _lazyIcon('ShieldCheck');
var BookOpen = _lazyIcon('BookOpen');
var Quote = _lazyIcon('Quote');
var Layout = _lazyIcon('Layout');
var CheckSquare = _lazyIcon('CheckSquare');
var ClipboardList = _lazyIcon('ClipboardList');
var AlertCircle = _lazyIcon('AlertCircle');
var Sparkles = _lazyIcon('Sparkles');
var Copy = _lazyIcon('Copy');
function _arCopyPlainText(text, onSuccess, onFail) {
  var payload = String(text || '');
  if (!payload.trim()) {
    if (typeof onFail === 'function') onFail();
    return;
  }
  var okCb = typeof onSuccess === 'function' ? onSuccess : function () {};
  var errCb = typeof onFail === 'function' ? onFail : function () {};
  var fallbackExec = function () {
    var ta = null;
    var copied = false;
    try {
      if (typeof document !== 'undefined' && document.body) {
        ta = document.createElement('textarea');
        ta.value = payload;
        ta.setAttribute('readonly', '');
        ta.setAttribute('aria-hidden', 'true');
        ta.style.cssText = 'position:fixed;left:-9999px;top:-9999px;opacity:0;pointer-events:none';
        document.body.appendChild(ta);
        ta.select();
        copied = typeof document.execCommand === 'function' && !!document.execCommand('copy');
      }
    } catch (_) {
      copied = false;
    } finally {
      try {
        if (ta && ta.parentNode) ta.parentNode.removeChild(ta);
      } catch (_) {}
    }
    if (copied) okCb();else errCb();
  };
  var navCopy = function () {
    if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      Promise.resolve(navigator.clipboard.writeText(payload)).then(okCb).catch(fallbackExec);
    } else {
      fallbackExec();
    }
  };
  if (typeof window !== 'undefined' && typeof window.alloCopyText === 'function') {
    Promise.resolve(window.alloCopyText(payload)).then(function (ok) {
      if (ok) {
        okCb();
        return;
      }
      navCopy();
    }).catch(navCopy);
  } else {
    navCopy();
  }
}
function _arAnnounce(props, msg) {
  var clean = String(msg || '').trim();
  if (!clean) return;
  try {
    if (props && typeof props.announceToSR === 'function') {
      props.announceToSR(clean);
      return;
    }
    if (typeof window !== 'undefined' && typeof window.announceToScreenReader === 'function') window.announceToScreenReader(clean);
  } catch (_) {}
}
function _arToast(props, msg, tone) {
  var clean = String(msg || '').trim();
  if (!clean) return;
  try {
    var fn = props && typeof props.addToast === 'function' ? props.addToast : typeof window !== 'undefined' && typeof window.__alloAddToast === 'function' ? window.__alloAddToast : null;
    if (fn) fn(clean, tone || 'success');
  } catch (_) {}
}
function _arIsStandardAligned(report) {
  return alignmentMapStatus(report && (report.overallDetermination || report.status || report.alignment || report.rating)) === 'Aligned';
}
function _arIsStandardGap(report) {
  var st = alignmentMapStatus(report && (report.overallDetermination || report.status || report.alignment || report.rating));
  return st !== 'Aligned' && st !== 'Not evaluated' && st !== 'Not applicable';
}
function CopyAlignmentBriefButton(p) {
  var _copiedState = typeof React !== 'undefined' && typeof React.useState === 'function' ? React.useState(false) : [false, function () {}];
  var briefCopied = _copiedState[0],
    setBriefCopied = _copiedState[1];
  var _srState = typeof React !== 'undefined' && typeof React.useState === 'function' ? React.useState('') : ['', function () {}];
  var srNotice = _srState[0],
    setSrNotice = _srState[1];
  var timerRef = typeof React !== 'undefined' && typeof React.useRef === 'function' ? React.useRef(null) : {
    current: null
  };
  var mountedRef = typeof React !== 'undefined' && typeof React.useRef === 'function' ? React.useRef(true) : {
    current: true
  };
  if (typeof React !== 'undefined' && typeof React.useEffect === 'function') {
    React.useEffect(function () {
      mountedRef.current = true;
      return function () {
        mountedRef.current = false;
        if (timerRef.current) {
          clearTimeout(timerRef.current);
          timerRef.current = null;
        }
      };
    }, []);
    React.useEffect(function () {
      setBriefCopied(false);
      setSrNotice('');
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    }, [p && p.resourceKey]);
  }
  var briefText = String(p && p.briefText || '').trim();
  var handleCopyBrief = function () {
    if (!briefText) return;
    _arCopyPlainText(briefText, function () {
      if (!mountedRef.current) return;
      setBriefCopied(true);
      var msg = atr('brief_copied', 'Alignment brief copied to clipboard.');
      setSrNotice(msg);
      if (p && typeof p.onStatusChange === 'function') p.onStatusChange(msg);
      _arAnnounce(p, msg);
      _arToast(p, msg, 'success');
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(function () {
        timerRef.current = null;
        if (mountedRef.current) setBriefCopied(false);
      }, 2000);
    }, function () {
      if (!mountedRef.current) return;
      var failMsg = atr('brief_copy_failed', 'Could not copy alignment brief.');
      setSrNotice(failMsg);
      if (p && typeof p.onStatusChange === 'function') p.onStatusChange(failMsg);
      _arAnnounce(p, failMsg);
    });
  };
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-alignment-copy": "true",
    disabled: !briefText,
    onClick: handleCopyBrief,
    title: atr('copy_brief_tip', 'Copy overall alignment summary, standards covered, aligned items, and gap recommendations'),
    className: 'min-h-11 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border text-sm font-semibold transition-colors motion-reduce:transition-none disabled:opacity-50 disabled:cursor-not-allowed print:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-700 focus-visible:ring-offset-2 ' + (briefCopied ? 'border-emerald-400 bg-emerald-50 text-emerald-900' : 'border-slate-300 bg-white hover:bg-slate-50 text-slate-800')
  }, briefCopied ? /*#__PURE__*/React.createElement("span", {
    "aria-hidden": "true"
  }, "✓") : /*#__PURE__*/React.createElement(Copy, {
    size: 14,
    "aria-hidden": "true"
  }), briefCopied ? ' ' : null, /*#__PURE__*/React.createElement("span", null, briefCopied ? atr('copied_short', 'Copied') : atr('copy_brief', 'Copy alignment brief'))), !(p && typeof p.onStatusChange === 'function') && /*#__PURE__*/React.createElement("span", {
    role: "status",
    "aria-live": "polite",
    className: "sr-only"
  }, srNotice));
}

// ─── Plan O: Comprehensive section renderers ───────────────────────────
// Each curriculum-readiness dimension renders as a card with a status and
// supporting evidence, recommendations, or an explicit incomplete state.
// Every list entry the AI reviewers return is rendered through auditText: a string passes
// through, an object is flattened to one sentence, anything else renders as nothing. React
// throws on an object child, and on 2026-09-13 a {profile, encounter} student-impact entry
// took the whole Lesson Audit down through the error boundary. The dispatcher coerces
// the same way before caching; this is the render-side guard for anything it did not see.
var AUDIT_TEXT_LEAD_KEYS = ['profile', 'student', 'learner', 'who', 'word', 'term', 'claim', 'label', 'title'];
var AUDIT_TEXT_BODY_KEYS = ['encounter', 'experience', 'impact', 'text', 'description', 'detail', 'fix', 'suggestion', 'action', 'recommendation', 'correction', 'gap', 'issue', 'finding', 'reason', 'note'];
function auditText(entry) {
  if (typeof entry === 'string') return entry;
  if (typeof entry === 'number' || typeof entry === 'boolean') return String(entry);
  if (!entry || typeof entry !== 'object' || Array.isArray(entry)) return '';
  var take = function (keys) {
    return keys.map(function (k) {
      return entry[k];
    }).filter(function (v) {
      return typeof v === 'string' && v.trim();
    }).map(function (v) {
      return v.trim();
    });
  };
  var known = AUDIT_TEXT_LEAD_KEYS.concat(AUDIT_TEXT_BODY_KEYS);
  var rest = Object.keys(entry).filter(function (k) {
    return known.indexOf(k) === -1 && typeof entry[k] === 'string' && entry[k].trim();
  }).map(function (k) {
    return entry[k].trim();
  });
  var bodies = take(AUDIT_TEXT_BODY_KEYS);
  var parts = take(AUDIT_TEXT_LEAD_KEYS).concat(bodies.length ? bodies : rest);
  if (!parts.length) return '';
  if (parts.length === 1) return parts[0];
  var tail = parts.slice(1).join(' ');
  return /^[a-z]/.test(tail) ? parts[0] + ' ' + tail : parts[0] + ': ' + tail;
}
// The host's t() for this render; sub-cards read it through atr() so every
// heading, notice and button goes through the app's translations.
var _auditT = null;
function atr(key, fallback, vars) {
  var value = typeof _auditT === 'function' ? _auditT('audit_report.' + key) : '';
  var text = typeof value === 'string' && value && value !== 'audit_report.' + key ? value : fallback;
  if (vars) Object.keys(vars).forEach(function (name) {
    text = text.split('{' + name + '}').join(String(vars[name]));
  });
  return text;
}
var AUDIT_DIMENSION_FALLBACKS = {
  standards: 'Standards',
  vocabulary: 'Words to learn',
  engagement: 'Variety of activities',
  accessibility: 'Accessibility',
  udl: 'Universal Design for Learning',
  accuracy: 'Facts',
  differentiation: 'Support for different learners',
  cognitiveLoad: 'Time and pacing',
  culturalResponsiveness: 'Representation'
};
function dimLabel(key) {
  var fallback = Object.prototype.hasOwnProperty.call(AUDIT_DIMENSION_FALLBACKS, key) ? AUDIT_DIMENSION_FALLBACKS[key] : String(key || '');
  return atr('dim_' + key, fallback);
}
// Say where the DOK numbers came from and how many quiz items they cover.
function dokHeading(e) {
  var measured = Number(e && e.dokTotal) || 0;
  var total = Math.max(measured, Number(e && e.dokQuestionCount) || 0);
  if (e && e.dokSource === 'llm-estimated') return atr('dok_heading_estimated', 'Quiz DOK distribution, AI estimate from {n} of {m} questions (Webb\'s framework):', {
    n: measured,
    m: total
  });
  if (e && e.dokSource === 'item-tags') return total > measured ? atr('dok_heading_tagged_partial', 'Quiz DOK distribution, from the DOK tags on {n} of {m} questions (Webb\'s framework):', {
    n: measured,
    m: total
  }) : atr('dok_heading_tagged', 'Quiz DOK distribution, from the DOK tags on {n} questions (Webb\'s framework):', {
    n: measured
  });
  return atr('dok_heading_unlabelled', 'Quiz DOK distribution ({n} items, source not recorded; Webb\'s framework):', {
    n: measured
  });
}
function statusBadgeClass(status) {
  if (status === 'Aligned' || status === 'Pass') return 'bg-green-100 text-green-700';
  if (status === 'Not Aligned' || status === 'Revise') return 'bg-red-100 text-red-700';
  if (status === 'Compute failed') return 'bg-amber-100 text-amber-800';
  if (status === 'Not evaluated' || status === 'Not applicable' || status === 'Incomplete') return 'bg-slate-200 text-slate-800';
  // 'Partially Aligned', 'Pass with notes', or anything unknown
  return 'bg-orange-100 text-orange-700';
}
var REPORT_LANGUAGE_NAME_TAGS = {
  english: 'en',
  spanish: 'es',
  french: 'fr',
  german: 'de',
  italian: 'it',
  portuguese: 'pt',
  dutch: 'nl',
  arabic: 'ar',
  chinese: 'zh',
  mandarin: 'zh',
  cantonese: 'yue',
  japanese: 'ja',
  korean: 'ko',
  hindi: 'hi',
  bengali: 'bn',
  urdu: 'ur',
  punjabi: 'pa',
  gujarati: 'gu',
  tamil: 'ta',
  telugu: 'te',
  marathi: 'mr',
  nepali: 'ne',
  russian: 'ru',
  ukrainian: 'uk',
  polish: 'pl',
  turkish: 'tr',
  vietnamese: 'vi',
  thai: 'th',
  indonesian: 'id',
  malay: 'ms',
  swahili: 'sw',
  somali: 'so',
  'haitian creole': 'ht',
  tagalog: 'tl',
  filipino: 'fil',
  greek: 'el',
  hebrew: 'he',
  persian: 'fa',
  farsi: 'fa',
  burmese: 'my',
  myanmar: 'my',
  khmer: 'km',
  lao: 'lo',
  amharic: 'am',
  yoruba: 'yo',
  zulu: 'zu',
  xhosa: 'xh',
  afrikaans: 'af',
  swedish: 'sv',
  norwegian: 'no',
  danish: 'da',
  finnish: 'fi',
  czech: 'cs',
  slovak: 'sk',
  hungarian: 'hu',
  romanian: 'ro',
  bulgarian: 'bg',
  croatian: 'hr',
  serbian: 'sr',
  bosnian: 'bs',
  slovenian: 'sl',
  albanian: 'sq',
  lithuanian: 'lt',
  latvian: 'lv',
  estonian: 'et',
  irish: 'ga',
  welsh: 'cy',
  'scottish gaelic': 'gd',
  'maay maay': 'ymm',
  'chin falam': 'cfm',
  marshallese: 'mh'
};
function normalizeReportLanguageTag(value) {
  var raw = String(value || '').trim();
  if (!raw) return 'und';
  var name = raw.toLowerCase().replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim();
  if (/brazil.*portuguese|portuguese.*brazil/.test(name)) return 'pt-BR';
  if (/european.*portuguese|portuguese.*portugal/.test(name)) return 'pt-PT';
  if (/traditional.*chinese|chinese.*traditional/.test(name)) return 'zh-Hant';
  if (/simplified.*chinese|chinese.*simplified/.test(name)) return 'zh-Hans';
  if (Object.prototype.hasOwnProperty.call(REPORT_LANGUAGE_NAME_TAGS, name)) return REPORT_LANGUAGE_NAME_TAGS[name];
  var names = Object.keys(REPORT_LANGUAGE_NAME_TAGS).sort(function (a, b) {
    return b.length - a.length;
  });
  for (var i = 0; i < names.length; i++) {
    var languageName = names[i];
    if (new RegExp('(?:^|\\b)' + languageName.replace(/ /g, '\\s+') + '(?:\\b|$)', 'i').test(name)) return REPORT_LANGUAGE_NAME_TAGS[languageName];
  }
  if (/^(?:[a-z]{2,3})(?:[-_][a-z0-9]{2,8})*$/i.test(raw) || /^und$/i.test(raw)) {
    var candidate = raw.replace(/_/g, '-');
    try {
      if (typeof Intl !== 'undefined' && Intl.getCanonicalLocales) return Intl.getCanonicalLocales(candidate)[0] || 'und';
    } catch (e) {
      return 'und';
    }
    return candidate;
  }
  return 'und';
}
// The report's own prose language, not the student-content language in
// auditLanguage: the audit prompts never request a language, so saved reports
// are English unless a report records otherwise.
function resolveAuditLanguageTag(comprehensive) {
  if (!comprehensive) return 'und';
  return normalizeReportLanguageTag(comprehensive.reportLanguageTag || comprehensive.reportLanguage || 'en');
}
function finiteReportNumber(value) {
  return typeof value === 'number' && isFinite(value) ? value : null;
}
function boundedReportPercent(value) {
  var number = finiteReportNumber(value);
  return number === null ? null : Math.max(0, Math.min(100, Math.round(number)));
}
function boundedReportCount(value, fallback, max) {
  var number = finiteReportNumber(value);
  if (number === null) return fallback;
  number = Math.max(0, Math.floor(number));
  var upperBound = finiteReportNumber(max);
  if (upperBound !== null) number = Math.min(number, Math.max(0, Math.floor(upperBound)));
  return number;
}
// A check's words (what the reviewer said, what to do). The name and result are in the
// fold above it; the counts behind it are in "The numbers behind the checks".
var CHECK_SECTION_CLASS = 'pt-1 pb-4 scroll-mt-28 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600';
function ComprehensiveSection(p) {
  return /*#__PURE__*/React.createElement("section", {
    id: p.id || undefined,
    "aria-labelledby": p.id ? p.id + '-heading' : undefined,
    tabIndex: -1,
    className: CHECK_SECTION_CLASS
  }, p.empty ? /*#__PURE__*/React.createElement("p", {
    className: "text-sm text-slate-700 m-0"
  }, atr('check_clear', 'Nothing to fix here.')) : p.children);
}
function NumbersGroup(p) {
  return /*#__PURE__*/React.createElement("section", {
    className: "pb-5",
    "data-audit-numbers": p.dim
  }, /*#__PURE__*/React.createElement("h3", {
    className: "font-bold text-sm text-slate-800 mb-2"
  }, dimLabel(p.dim)), p.children);
}
function anyItems() {
  return Array.prototype.some.call(arguments, function (value) {
    return Array.isArray(value) ? value.length > 0 : !!value;
  });
}
// What each saved rating means, in the words a teacher sees.
function checkKind(d) {
  if (!d || typeof d !== 'object' || d.computeFailed) return 'none';
  var status = typeof d.status === 'string' ? d.status : '';
  if (d.notApplicable || status === 'Not applicable') return 'na';
  if (d.notEvaluated || !status || status === 'Not evaluated' || status === 'Incomplete' || status === 'Compute failed') return 'none';
  if (status === 'Aligned' || status === 'Pass') return 'good';
  return status === 'Not Aligned' || status === 'Revise' ? 'fix' : 'better';
}
function checkWord(kind) {
  return kind === 'good' ? atr('result_good', 'Good') : kind === 'better' ? atr('result_better', 'Could be better') : kind === 'fix' ? atr('result_fix', 'Fix before teaching') : kind === 'na' ? atr('result_na', 'Doesn’t apply') : atr('result_none', 'Not checked');
}
function firstSentence(value) {
  var text = auditText(value).replace(/\s+/g, ' ').trim();
  var match = /^.{20,}?[.!?。؟](?=\s|$)/.exec(text);
  if (match) text = match[0];
  return text.length <= 150 ? text : text.slice(0, 140).replace(/\s+\S*$/, '') + '…';
}
// The one sentence beside a check's name.
function checkSentence(key, d, kind) {
  if (!d) return atr('check_missing', 'This check didn’t come back. Run the audit again.');
  if (d.computeFailed) return atr('check_failed', 'This check didn’t run. Run the audit again.');
  var first = function (list) {
    return Array.isArray(list) && list.length ? list[0] : '';
  };
  var review = d.llmReview && typeof d.llmReview === 'object' ? d.llmReview : {};
  var said = auditText(d.overallNarrative) || auditText(d.narrative) || auditText(review.narrative);
  if (kind === 'na') return firstSentence(d.reason) || atr('check_na', 'This check isn’t needed for this lesson.');
  if (kind === 'none') return firstSentence(auditText(d.reason) || first(d.recommendations) || d.notes) || atr('check_none', 'There wasn’t enough in the lesson to check.');
  if (kind === 'good') return firstSentence(said) || atr('check_clear', 'Nothing to fix here.');
  var pillar = ['representation', 'engagement', 'actionExpression'].map(function (name) {
    return key === 'udl' && d[name] && d[name].status !== 'Aligned' ? auditText(d[name].recommendation) : '';
  }).filter(Boolean)[0];
  var standard = key === 'standards' && Array.isArray(d.perStandard) ? d.perStandard.filter(function (r) {
    return r && r.overallDetermination !== 'Pass';
  }).map(function (r) {
    return auditText(r.adminRecommendation);
  }).filter(Boolean)[0] : '';
  return firstSentence(d.loweredByReview && auditText(review.narrative) || auditText(first(d.recommendations)) || pillar || standard || auditText(first(review.fixes)) || auditText(first(d.additions)) || said || d.notes);
}

// ─── StandardsSection ─────────────────────────────────────────────────
// Standards alignment participates in the shared readiness model.
// Renders the per-standard summary header + the existing per-report cards
// inside the same ComprehensiveSection framework as the others.
function alignmentMapStatus(value) {
  var raw = String(value || '').trim();
  var lower = raw.toLowerCase();
  if (!raw) return 'Not evaluated';
  if (lower === 'pass' || lower === 'aligned' || lower === 'source verified') return 'Aligned';
  if (lower.indexOf('partial') !== -1) return 'Partially aligned';
  if (lower === 'revise' || lower.indexOf('not aligned') !== -1 || lower === 'fail' || lower === 'failed') return 'Not aligned';
  if (lower.indexOf('source unavailable') !== -1 || lower === 'unavailable') return 'Source unavailable';
  if (lower.indexOf('inference') !== -1) return 'Inference only';
  if (lower === 'not evaluated' || lower === 'not applicable' || lower === 'incomplete') return 'Not evaluated';
  return raw;
}
function alignmentMapBadgeClass(status) {
  var canonical = alignmentMapStatus(status);
  if (canonical === 'Aligned') return 'bg-emerald-100 text-emerald-800';
  if (canonical === 'Not aligned') return 'bg-rose-100 text-rose-800';
  if (canonical === 'Partially aligned') return 'bg-amber-100 text-amber-800';
  if (canonical === 'Source unavailable' || canonical === 'Inference only') return 'bg-amber-100 text-amber-800';
  return 'bg-slate-200 text-slate-800';
}
function alignmentMapGraph(standards, auditScope, savedGraph) {
  if (savedGraph && savedGraph.version === 'acg/v1' && Array.isArray(savedGraph.nodes) && Array.isArray(savedGraph.edges)) return savedGraph;
  var E = typeof window !== 'undefined' && window.AlloModules && window.AlloModules.ConceptGraphEngine;
  if (!E || typeof E.fromAlignmentAudit !== 'function') return null;
  try {
    var P = typeof window !== 'undefined' && window.AlloModules && window.AlloModules.StandardsProvider;
    var provider = P && typeof P.getRegisteredProvider === 'function' ? P.getRegisteredProvider() : null;
    return E.fromAlignmentAudit({
      standards: standards
    }, {
      standardsProvider: provider,
      auditScope: auditScope
    });
  } catch (e) {
    return null;
  }
}
function alignmentPrereqGaps(reports) {
  // Deterministic gap listing from the registered snapshots: prerequisites
  // are source-provided buildsTowards edges, never model inference. Null
  // (provider absent) renders nothing rather than an empty claim.
  try {
    var P = typeof window !== 'undefined' && window.AlloModules && window.AlloModules.StandardsProvider;
    var provider = P && typeof P.getRegisteredProvider === 'function' ? P.getRegisteredProvider() : null;
    if (!provider || typeof provider.getPrerequisiteGaps !== 'function') return null;
    var codes = reports.map(function (report) {
      return report && report.standard;
    }).filter(Boolean);
    if (!codes.length) return null;
    return provider.getPrerequisiteGaps(codes);
  } catch (e) {
    return null;
  }
}
function alignmentComponentCoverage(reports) {
  // Same deterministic spine as the prerequisite gaps: set membership over
  // source hasChild edges. Standards without components are omitted, not
  // shown as "0% covered".
  try {
    var P = typeof window !== 'undefined' && window.AlloModules && window.AlloModules.StandardsProvider;
    var provider = P && typeof P.getRegisteredProvider === 'function' ? P.getRegisteredProvider() : null;
    if (!provider || typeof provider.getComponentCoverage !== 'function') return null;
    var codes = reports.map(function (report) {
      return report && report.standard;
    }).filter(Boolean);
    if (!codes.length) return null;
    var coverage = provider.getComponentCoverage(codes);
    return coverage && coverage.evaluated.length ? coverage : null;
  } catch (e) {
    return null;
  }
}
function alignmentMapEntries(standards, graph, auditScope) {
  var reports = Array.isArray(standards && standards.perStandard) ? standards.perStandard : [];
  var standardNodes = graph && Array.isArray(graph.nodes) ? graph.nodes.filter(function (node) {
    return node && node.type === 'standard';
  }) : [];
  var nodeById = Object.create(null);
  var artifactById = Object.create(null);
  if (graph && Array.isArray(graph.nodes)) graph.nodes.forEach(function (node) {
    if (!node) return;
    if (node.id && !_arIsBlockedKey(String(node.id))) nodeById[String(node.id)] = node;
    if (node.type === 'auditArtifact' && node.artifactId && !_arIsBlockedKey(String(node.artifactId))) artifactById[String(node.artifactId)] = node;
  });
  if (!Object.keys(artifactById).length && auditScope && typeof auditScope === 'object') {
    var scopeItems = Array.isArray(auditScope.includedArtifacts) ? auditScope.includedArtifacts.slice(0, 100) : Array.isArray(auditScope.includedArtifactIds) ? auditScope.includedArtifactIds.slice(0, 100).map(function (id) {
      return {
        id: id
      };
    }) : [];
    scopeItems.forEach(function (item) {
      item = item && typeof item === 'object' ? item : {
        id: item
      };
      var artifactId = String(item.id || '').trim();
      if (artifactId && !_arIsBlockedKey(artifactId)) artifactById[artifactId] = {
        artifactId: artifactId,
        label: item.title || _alloW2T("alignment_report.ui.audited_artifact", "Audited artifact") + " " + artifactId,
        artifactType: item.type || 'unknown'
      };
    });
  }
  function evidenceArtifacts(ids) {
    return (Array.isArray(ids) ? ids : []).map(function (id) {
      return artifactById[String(id || '').trim()];
    }).filter(Boolean).slice(0, 12);
  }
  function attributionLinks(nodeId, relationType) {
    return graph && Array.isArray(graph.edges) ? graph.edges.filter(function (edge) {
      return edge && edge.fromId === nodeId && edge.relationType === relationType && edge.attribution === 'explicit' && edge.toId && edge.artifactId;
    }).map(function (edge) {
      return {
        edgeId: edge.id,
        artifactId: edge.artifactId,
        attributionSource: edge.attributionSource || 'audit-model'
      };
    }).slice(0, 12) : [];
  }
  function findingEntries(gaps, attributions) {
    var items = Array.isArray(gaps) ? gaps : [];
    var attributionItems = Array.isArray(attributions) ? attributions : [];
    return items.map(function (gap) {
      var text = gap && typeof gap === 'object' ? String(gap.text || gap.finding || gap.label || '').trim() : String(gap || '').trim();
      if (!text) return null;
      var ids = gap && typeof gap === 'object' && Array.isArray(gap.artifactIds) ? gap.artifactIds : [];
      var attributionSource = gap && typeof gap === 'object' ? gap.attributionSource : null;
      if (!ids.length) attributionItems.some(function (attribution) {
        if (!attribution || String(attribution.text || '').trim() !== text) return false;
        ids = Array.isArray(attribution.artifactIds) ? attribution.artifactIds : [];
        attributionSource = attribution.attributionSource;
        return true;
      });
      return {
        text: text,
        artifactIds: ids,
        attributionSource: ids.length ? attributionSource || 'audit-model' : null,
        artifacts: evidenceArtifacts(ids)
      };
    }).filter(Boolean);
  }
  return reports.map(function (report, index) {
    report = report && typeof report === 'object' ? report : {};
    var standardNode = standardNodes[index] || null;
    var analysis = report.analysis && typeof report.analysis === 'object' ? report.analysis : {};
    var evidence = [];
    var findings = [];
    var recommendations = [];
    var context = null;
    if (standardNode && graph && Array.isArray(graph.edges)) graph.edges.forEach(function (edge) {
      if (!edge) return;
      if (edge.fromId === standardNode.id) {
        var target = nodeById[edge.toId];
        if (!target) return;
        if (target.type === 'auditEvidence') {
          var targetEvidenceIds = Array.isArray(target.artifactIds) ? target.artifactIds : [];
          evidence.push({
            label: target.label,
            status: target.status,
            evidence: target.evidence,
            notes: target.notes,
            artifactIds: targetEvidenceIds,
            attributionSource: target.attributionSource || (targetEvidenceIds.length ? 'audit-model' : null),
            attributionLinks: attributionLinks(target.id, 'evidenceFrom'),
            artifacts: evidenceArtifacts(targetEvidenceIds)
          });
        } else if (target.type === 'auditFinding') {
          var findingIds = Array.isArray(target.artifactIds) ? target.artifactIds : [];
          findings.push({
            text: target.finding || target.label,
            artifactIds: findingIds,
            attributionSource: target.attributionSource || (findingIds.length ? 'audit-model' : null),
            attributionLinks: attributionLinks(target.id, 'findingFrom'),
            artifacts: evidenceArtifacts(findingIds)
          });
        } else if (target.type === 'auditRecommendation') recommendations.push(target.recommendation || target.label);
      }
      var otherId = edge.fromId === standardNode.id ? edge.toId : edge.toId === standardNode.id ? edge.fromId : null;
      if (!otherId) return;
      var contextTarget = nodeById[otherId];
      if (!contextTarget || contextTarget.type !== 'standardsContext') return;
      context = context || {
        record: standardNode && standardNode.standardsContext || {},
        related: []
      };
      if (!context.related.some(function (item) {
        return item.id === contextTarget.id;
      })) context.related.push({
        id: contextTarget.id,
        label: contextTarget.label,
        code: contextTarget.code,
        kind: contextTarget.kind,
        text: contextTarget.text,
        sourceUrl: contextTarget.sourceUrl,
        framework: contextTarget.framework,
        relationType: edge.relationType || edge.type,
        direction: edge.fromId === standardNode.id ? 'outgoing' : 'incoming'
      });
    });
    if (standardNode && standardNode.standardsContext && !context) context = {
      record: standardNode.standardsContext,
      related: []
    };
    if (!evidence.length) [{
      key: 'textAlignment',
      label: _alloW2T("alignment_report.ui.text_alignment", "Text alignment")
    }, {
      key: 'activityAlignment',
      label: _alloW2T("alignment_report.ui.activity_alignment", "Activity alignment")
    }, {
      key: 'assessmentAlignment',
      label: _alloW2T("alignment_report.ui.assessment_alignment", "Assessment alignment")
    }].forEach(function (dimension) {
      var section = analysis[dimension.key] && typeof analysis[dimension.key] === 'object' ? analysis[dimension.key] : {};
      var fallbackEvidenceIds = Array.isArray(section.artifactIds) ? section.artifactIds : [];
      evidence.push({
        label: dimension.label,
        status: alignmentMapStatus(section.status),
        evidence: String(section.evidence || ''),
        notes: String(section.notes || ''),
        artifactIds: fallbackEvidenceIds,
        attributionSource: fallbackEvidenceIds.length ? section.attributionSource || 'audit-model' : null,
        attributionLinks: [],
        artifacts: evidenceArtifacts(fallbackEvidenceIds)
      });
    });
    if (!findings.length) findings = findingEntries(report.gaps, report.findingAttributions);
    if (!recommendations.length && report.adminRecommendation) recommendations = [String(report.adminRecommendation)];
    return {
      id: standardNode ? standardNode.id : 'alignment-standard-' + index,
      label: standardNode ? standardNode.label : String(report.standard || 'Standard ' + (index + 1)),
      status: standardNode ? standardNode.status : alignmentMapStatus(report.overallDetermination || report.status),
      evidence: evidence,
      findings: findings,
      recommendations: recommendations,
      context: context
    };
  });
}
function attributionSourceLabel(value) {
  var source = String(value || '').trim().toLowerCase();
  if (source === 'audit-model') return 'Audit model';
  if (source === 'teacher') return 'Teacher';
  if (source === 'deterministic-check') return 'Deterministic check';
  if (source === 'unknown') return 'Unknown';
  if (source === 'mixed') return 'Mixed relationship sources';
  return null;
}
function itemAttributionSource(item) {
  var links = item && Array.isArray(item.attributionLinks) ? item.attributionLinks : [];
  var sources = [];
  links.forEach(function (link) {
    var source = String(link && link.attributionSource || '').trim().toLowerCase();
    if (source && sources.indexOf(source) === -1) sources.push(source);
  });
  if (sources.length === 1) return sources[0];
  if (sources.length > 1) return 'mixed';
  return item && item.attributionSource;
}
function attributionReviewButton(link, artifact, onConfirmAttribution) {
  if (!link || typeof onConfirmAttribution !== 'function') return null;
  if (link.attributionSource === 'teacher') return /*#__PURE__*/React.createElement("span", {
    className: "ms-2 text-xs font-bold uppercase text-emerald-700"
  }, atr('teacher_confirmed', 'Teacher confirmed'));
  return /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "ms-2 min-h-11 inline-flex items-center rounded border border-emerald-300 bg-white px-3 py-1.5 text-xs font-bold text-emerald-800 hover:bg-emerald-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700",
    "aria-label": atr('confirm_source', 'Confirm source') + ': ' + (artifact.label || artifact.artifactId),
    onClick: function () {
      onConfirmAttribution(link.edgeId);
    }
  }, atr('confirm_source', 'Confirm source'));
}
function AlignmentEvidenceSources(item, onConfirmAttribution) {
  var artifacts = item && Array.isArray(item.artifacts) ? item.artifacts : [];
  if (!artifacts.length) return null;
  var links = item && Array.isArray(item.attributionLinks) ? item.attributionLinks : [];
  return /*#__PURE__*/React.createElement("details", {
    className: "mt-1 rounded border border-emerald-100 bg-emerald-50/50 p-2"
  }, /*#__PURE__*/React.createElement("summary", {
    className: "cursor-pointer min-h-11 flex items-center font-semibold text-emerald-900 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700"
  }, _alloW2T("alignment_report.ui.explicit_artifact_attribution", "Explicit artifact attribution (") + artifacts.length + ')'), /*#__PURE__*/React.createElement("p", {
    className: "mt-1 text-emerald-900"
  }, _alloW2T("alignment_report.ui.these_artifacts_were_explicitly_named_as", "These artifacts were explicitly named as evidence sources. This is a declared source link, not an independent verification.")), /*#__PURE__*/React.createElement("p", {
    className: "mt-1 text-emerald-900"
  }, _alloW2T("alignment_report.ui.attribution_source", "Attribution source:"), " ", attributionSourceLabel(itemAttributionSource(item)) || _alloW2T("alignment_report.ui.unspecified_producer", "Unspecified producer")), /*#__PURE__*/React.createElement("ul", {
    className: "mt-1 list-disc ms-5 text-emerald-950",
    "aria-label": _alloW2T("alignment_report.ui.evidence_source_artifacts", "Evidence source artifacts")
  }, artifacts.map(function (artifact, index) {
    var link = links.filter(function (candidate) {
      return candidate && candidate.artifactId === artifact.artifactId;
    })[0];
    return /*#__PURE__*/React.createElement("li", {
      key: String(artifact.artifactId || index)
    }, /*#__PURE__*/React.createElement("strong", null, _alloW2T("alignment_report.ui.evidence_source", "Evidence source:"), " "), artifact.label || artifact.artifactId, artifact.artifactType ? ' · ' + artifact.artifactType : '', attributionReviewButton(link, artifact, onConfirmAttribution));
  })));
}
function AlignmentFindingSources(item, onConfirmAttribution) {
  var artifacts = item && Array.isArray(item.artifacts) ? item.artifacts : [];
  if (!artifacts.length) return null;
  var links = item && Array.isArray(item.attributionLinks) ? item.attributionLinks : [];
  return /*#__PURE__*/React.createElement("details", {
    className: "mt-1 rounded border border-amber-100 bg-amber-50/50 p-2"
  }, /*#__PURE__*/React.createElement("summary", {
    className: "cursor-pointer min-h-11 flex items-center font-semibold text-amber-900 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-700"
  }, _alloW2T("alignment_report.ui.explicit_finding_attribution", "Explicit finding attribution (") + artifacts.length + ')'), /*#__PURE__*/React.createElement("p", {
    className: "mt-1 text-amber-900"
  }, _alloW2T("alignment_report.ui.these_artifacts_were_explicitly_named_as_2", "These artifacts were explicitly named as sources of this finding. This is a declared source link, not an independent verification.")), /*#__PURE__*/React.createElement("p", {
    className: "mt-1 text-amber-900"
  }, _alloW2T("alignment_report.ui.attribution_source", "Attribution source:"), " ", attributionSourceLabel(itemAttributionSource(item)) || _alloW2T("alignment_report.ui.unspecified_producer", "Unspecified producer")), /*#__PURE__*/React.createElement("ul", {
    className: "mt-1 list-disc ms-5 text-amber-950",
    "aria-label": _alloW2T("alignment_report.ui.finding_source_artifacts", "Finding source artifacts")
  }, artifacts.map(function (artifact, index) {
    var link = links.filter(function (candidate) {
      return candidate && candidate.artifactId === artifact.artifactId;
    })[0];
    return /*#__PURE__*/React.createElement("li", {
      key: String(artifact.artifactId || index)
    }, /*#__PURE__*/React.createElement("strong", null, _alloW2T("alignment_report.ui.finding_source", "Finding source:"), " "), artifact.label || artifact.artifactId, artifact.artifactType ? ' · ' + artifact.artifactType : '', attributionReviewButton(link, artifact, onConfirmAttribution));
  })));
}
function AlignmentMapScopeDetails({
  meta,
  fallbackScope,
  onOpenArtifact
}) {
  // React component: props arrive as ONE object. The positional (meta,
  // fallbackScope) signature received the props object as `meta` and
  // undefined as `fallbackScope`, so the scope details always rendered null.
  var scope = meta && meta.auditScope ? meta.auditScope : fallbackScope;
  if (!scope || typeof scope !== 'object') return null;
  var items = Array.isArray(scope.includedArtifacts) ? scope.includedArtifacts.slice(0, 100) : [];
  if (!items.length && Array.isArray(scope.includedArtifactIds)) {
    items = scope.includedArtifactIds.slice(0, 100).map(function (id) {
      return {
        id: id,
        title: _alloW2T("alignment_report.ui.artifact", "Artifact") + " " + id,
        type: 'unknown'
      };
    });
  }
  if (!items.length) return null;
  var truncated = Array.isArray(scope.includedArtifacts) && scope.includedArtifacts.length > items.length;
  return /*#__PURE__*/React.createElement("details", {
    className: "mt-2 rounded border border-indigo-200 bg-white/70 p-2 text-xs"
  }, /*#__PURE__*/React.createElement("summary", {
    className: "cursor-pointer min-h-11 flex items-center font-semibold text-indigo-900 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-700"
  }, _alloW2T("alignment_report.ui.audited_artifact_scope", "Audited artifact scope (") + items.length + (truncated ? '+' : '') + ')'), /*#__PURE__*/React.createElement("p", {
    className: "mt-1 text-indigo-900"
  }, _alloW2T("alignment_report.ui.these_artifacts_were_included_in_the", "These artifacts were included in the audit scope. This is scope provenance, not a claim that every artifact supports every standard.")), /*#__PURE__*/React.createElement("p", {
    className: "mt-1 text-indigo-900"
  }, _alloW2T("alignment_report.ui.scope_relationship_source_deterministic_chec", "Scope relationship source: Deterministic check of the selected artifact IDs.")), /*#__PURE__*/React.createElement("ul", {
    className: "mt-1 space-y-1 text-indigo-950",
    "aria-label": _alloW2T("alignment_report.ui.audited_artifacts", "Audited artifacts")
  }, items.map(function (item, index) {
    var artifact = item && typeof item === 'object' ? item : {
      id: item
    };
    var artLabel = artifact.title || 'Artifact ' + (index + 1);
    return /*#__PURE__*/React.createElement("li", {
      key: String(artifact.id || index),
      className: "flex flex-wrap items-center gap-1.5"
    }, typeof onOpenArtifact === 'function' && artifact.id ? /*#__PURE__*/React.createElement("button", {
      type: "button",
      "data-alignment-open-artifact": String(artifact.id),
      onClick: function () {
        onOpenArtifact(artifact);
      },
      className: "min-h-11 inline-flex items-center font-bold text-indigo-800 underline hover:text-indigo-950 rounded px-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-700"
    }, artLabel) : /*#__PURE__*/React.createElement("strong", null, artLabel), artifact.type ? /*#__PURE__*/React.createElement("span", null, ' · ' + artifact.type) : null, artifact.id ? /*#__PURE__*/React.createElement("span", null, ' · ID ' + artifact.id) : null, artifact.timestamp ? /*#__PURE__*/React.createElement("span", null, ' · ' + artifact.timestamp) : null);
  })));
}
function AlignmentEvidenceMap(p) {
  var standards = p && p.standards;
  var auditScope = p && p.auditScope;
  var reports = standards && Array.isArray(standards.perStandard) ? standards.perStandard : [];
  if (!reports.length) return null;
  var graph = alignmentMapGraph(standards, auditScope, p && p.alignmentMapGraph);
  var entries = alignmentMapEntries(standards, graph, auditScope);
  var prereqGaps = alignmentPrereqGaps(reports);
  var componentCoverage = alignmentComponentCoverage(reports);
  var meta = graph && graph.meta && graph.meta.alignmentAudit;
  var confirmAttribution = typeof (p && p.onConfirmAttribution) === 'function' && graph ? function (edgeId) {
    p.onConfirmAttribution({
      edgeId: edgeId,
      graph: graph
    });
  } : null;
  var exportGraph = typeof (p && p.onExportAlignmentGraph) === 'function' && graph ? function () {
    p.onExportAlignmentGraph({
      graph: graph
    });
  } : null;
  return /*#__PURE__*/React.createElement("section", {
    id: "audit-alignment-map",
    "aria-labelledby": "audit-alignment-map-heading",
    "data-graph-version": graph && graph.version || 'audit-fallback',
    className: "mt-4 p-4 rounded-lg border border-indigo-200 bg-indigo-50"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex items-center justify-between gap-3"
  }, /*#__PURE__*/React.createElement("h3", {
    id: "audit-alignment-map-heading",
    className: "text-base font-black text-indigo-950"
  }, atr('alignment_map', 'Alignment Map')), exportGraph && /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "flex-shrink-0 min-h-11 rounded border border-indigo-300 bg-white px-3 py-1.5 text-xs font-bold text-indigo-800 hover:bg-indigo-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-700",
    "aria-label": atr('export_graph_aria', 'Export alignment graph JSON'),
    onClick: exportGraph
  }, atr('export_graph', 'Export graph JSON'))), /*#__PURE__*/React.createElement("p", {
    className: "mt-1 text-xs text-indigo-900"
  }, atr('alignment_map_intro', 'Evidence graph & source provenance: connects each standard to specific text, activity, and assessment artifacts, open findings, and recommendations.')), meta && /*#__PURE__*/React.createElement("p", {
    className: "mt-2 text-xs text-indigo-900"
  }, _alloW2T("alignment_report.ui.grounding", "Grounding:"), " ", meta.provider || _alloW2T("alignment_report.ui.alloflow_curriculum_audit", "AlloFlow lesson audit"), meta.datasetVersion ? " " + _alloW2T("alignment_report.ui.dataset", "· Dataset") + " " + meta.datasetVersion : ''), meta && meta.attributionConfirmations && meta.attributionConfirmations.count > 0 && /*#__PURE__*/React.createElement("p", {
    role: "status",
    className: "mt-1 text-xs text-emerald-800"
  }, _alloW2T("alignment_report.ui.teacher_confirmed_relationships_are_saved_in", "Teacher-confirmed relationships are saved in a derived graph snapshot; the original audit declaration remains available.")), meta && meta.standardsGraph && meta.standardsGraph.enabled && /*#__PURE__*/React.createElement("p", {
    className: "mt-1 text-xs text-indigo-900"
  }, _alloW2T("alignment_report.ui.standards_graph", "Standards graph:") + " " + meta.standardsGraph.matchedTargets + '/' + entries.length + (" " + _alloW2T("alignment_report.ui.exact_target", "exact target")) + (entries.length === 1 ? '' : 's') + (" " + _alloW2T("alignment_report.ui.connected", "connected ·") + " ") + meta.standardsGraph.contextNodes + (" " + _alloW2T("alignment_report.ui.context_node", "context node")) + (meta.standardsGraph.contextNodes === 1 ? '' : 's') + ' · ' + meta.standardsGraph.contextRelationships + ' relationship' + (meta.standardsGraph.contextRelationships === 1 ? '' : 's') + (meta.standardsGraph.truncatedTargets ? " " + _alloW2T("alignment_report.ui.bounded_results_truncated", "· bounded results truncated") : '')), prereqGaps && prereqGaps.missing.length > 0 && /*#__PURE__*/React.createElement("div", {
    className: "mt-2 rounded border border-amber-300 bg-amber-50 p-2 text-xs",
    role: "note",
    "aria-label": _alloW2T("alignment_report.ui.prerequisite_gaps_from_the_knowledge_graph", "Prerequisite gaps from the knowledge graph")
  }, /*#__PURE__*/React.createElement("div", {
    className: "font-bold text-amber-900"
  }, _alloW2T("alignment_report.ui.prerequisite_gaps_knowledge_graph", "Prerequisite gaps (knowledge graph)")), /*#__PURE__*/React.createElement("p", {
    className: "mt-0.5 text-amber-900"
  }, _alloW2T("alignment_report.ui.earlier_standards_that_build_toward_the", "Earlier standards that build toward the audited ones but are not in the audited set. Each line is a source-provided buildsTowards edge"), prereqGaps.dataset && prereqGaps.dataset.provider ? ' from ' + prereqGaps.dataset.provider : '', " ", _alloW2T("alignment_report.ui.planning_context_for_educator_judgment_not", "— planning context for educator judgment, not certification.")), /*#__PURE__*/React.createElement("ul", {
    className: "mt-1 space-y-0.5"
  }, prereqGaps.missing.slice(0, 12).map(function (gap) {
    return /*#__PURE__*/React.createElement("li", {
      key: gap.id
    }, /*#__PURE__*/React.createElement("span", {
      className: "font-mono font-bold"
    }, gap.code), " ", gap.label || gap.text, /*#__PURE__*/React.createElement("span", {
      className: "text-amber-800"
    }, " " + _alloW2T("alignment_report.ui.builds_toward", "— builds toward") + " " + gap.buildsToward.join(', ')));
  })), prereqGaps.unresolved.length > 0 && /*#__PURE__*/React.createElement("p", {
    className: "mt-1 text-xs text-amber-800"
  }, prereqGaps.unresolved.length + (" " + _alloW2T("alignment_report.ui.audited_standard_s_not_in_the", "audited standard(s) not in the local snapshots were not checked.")))), prereqGaps && !prereqGaps.missing.length && prereqGaps.evaluated.length > 0 && function () {
    var edgesChecked = typeof prereqGaps.prerequisiteEdgesExamined === 'number' ? prereqGaps.prerequisiteEdgesExamined : prereqGaps.evaluated.reduce(function (n, entry) {
      return n + (entry && entry.prerequisiteCount || 0);
    }, 0);
    var unresolvedNote = prereqGaps.unresolved.length ? ' (' + prereqGaps.unresolved.length + ' not in the local snapshots)' : '';
    return edgesChecked > 0 ? /*#__PURE__*/React.createElement("p", {
      className: "mt-2 text-xs text-emerald-900"
    }, _alloW2T("alignment_report.ui.knowledge_graph_no_missing_prerequisites_amo", "Knowledge graph: no missing prerequisites among source buildsTowards edges for the audited standards"), unresolvedNote, ".") : /*#__PURE__*/React.createElement("p", {
      className: "mt-2 text-xs text-slate-700"
    }, _alloW2T("alignment_report.ui.knowledge_graph_prerequisite_check_not_avail", "Knowledge graph: prerequisite check not available. The reviewed dataset carries no buildsTowards edges for these standards, so sequencing was not checked either way"), unresolvedNote, ".");
  }(), componentCoverage && /*#__PURE__*/React.createElement("div", {
    className: "mt-2 rounded border border-sky-300 bg-sky-50 p-2 text-xs",
    role: "note",
    "aria-label": _alloW2T("alignment_report.ui.component_coverage_from_the_knowledge_graph", "Component coverage from the knowledge graph")
  }, /*#__PURE__*/React.createElement("div", {
    className: "font-bold text-sky-950"
  }, _alloW2T("alignment_report.ui.component_coverage_knowledge_graph", "Component coverage (knowledge graph)")), /*#__PURE__*/React.createElement("p", {
    className: "mt-0.5 text-sky-950"
  }, _alloW2T("alignment_report.ui.for_audited_standards_that_contain_source", "For audited standards that contain source-provided components, which components are themselves in the audited set. Structural containment"), componentCoverage.dataset && componentCoverage.dataset.provider ? ' from ' + componentCoverage.dataset.provider : '', " ", _alloW2T("alignment_report.ui.planning_context_for_educator_judgment_not_2", "— planning context for educator judgment, not a claim about lesson content.")), /*#__PURE__*/React.createElement("ul", {
    className: "mt-1 space-y-1"
  }, componentCoverage.evaluated.slice(0, 8).map(function (entry) {
    return /*#__PURE__*/React.createElement("li", {
      key: entry.standard.id
    }, /*#__PURE__*/React.createElement("span", {
      className: "font-mono font-bold"
    }, entry.standard.code), ' — ' + entry.coveredCount + ' of ' + entry.components.length + (" " + _alloW2T("alignment_report.ui.components_audited", "components audited:") + " "), entry.components.map(function (component, index) {
      return /*#__PURE__*/React.createElement("span", {
        key: component.id,
        className: component.covered ? 'text-emerald-800' : 'text-amber-800'
      }, (index ? ', ' : '') + (component.code || component.label) + (component.covered ? ' ✓' : " " + _alloW2T("alignment_report.ui.not_audited", "(not audited)")));
    }));
  }))), /*#__PURE__*/React.createElement(AlignmentMapScopeDetails, {
    meta: meta,
    fallbackScope: auditScope,
    onOpenArtifact: p && p.onOpenArtifact
  }), /*#__PURE__*/React.createElement("ol", {
    className: "mt-3 space-y-3",
    "aria-label": _alloW2T("alignment_report.ui.standards_alignment_map", "Standards alignment map")
  }, entries.map(function (entry, index) {
    var headingId = 'audit-alignment-standard-' + index;
    var ctxRecord = entry.context && entry.context.record && typeof entry.context.record === 'object' ? entry.context.record : {};
    return /*#__PURE__*/React.createElement("li", {
      key: entry.id,
      className: "rounded-lg border border-indigo-200 bg-white p-3"
    }, /*#__PURE__*/React.createElement("article", {
      "aria-labelledby": headingId
    }, /*#__PURE__*/React.createElement("div", {
      className: "flex items-start justify-between gap-3"
    }, /*#__PURE__*/React.createElement("h4", {
      id: headingId,
      className: "font-bold text-slate-900"
    }, entry.label), /*#__PURE__*/React.createElement("span", {
      role: "group",
      className: 'flex-shrink-0 text-xs uppercase font-bold px-2 py-1 rounded ' + alignmentMapBadgeClass(entry.status),
      "aria-label": _alloW2T("alignment_report.ui.overall_status", "Overall status:") + " " + alignmentMapStatus(entry.status)
    }, alignmentMapStatus(entry.status))), entry.context && /*#__PURE__*/React.createElement("div", {
      role: "group",
      className: "mt-2 rounded border border-indigo-100 bg-indigo-50 p-2 text-xs",
      "aria-label": _alloW2T("alignment_report.ui.standards_context_for", "Standards context for") + " " + entry.label
    }, /*#__PURE__*/React.createElement("div", {
      className: "font-bold text-indigo-900"
    }, _alloW2T("alignment_report.ui.standards_context", "Standards context:"), " ", ctxRecord.code || ctxRecord.label || entry.label, ctxRecord.framework ? ' · ' + ctxRecord.framework : '', ctxRecord.sourceUrl ? " " + _alloW2T("alignment_report.ui.source_verified", "· Source verified") : ''), entry.context.related.length > 0 ? /*#__PURE__*/React.createElement("ul", {
      className: "mt-1 list-disc ms-5 text-indigo-950"
    }, entry.context.related.slice(0, 12).map(function (item) {
      var safeUrl = _arSafeSourceUrl(item && item.sourceUrl);
      return /*#__PURE__*/React.createElement("li", {
        key: item.id
      }, /*#__PURE__*/React.createElement("details", null, /*#__PURE__*/React.createElement("summary", {
        className: "cursor-pointer min-h-11 flex items-center rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-700"
      }, item.direction === 'incoming' ? _alloW2T("alignment_report.ui.parent_group", "Parent/group:") + " " : _alloW2T("alignment_report.ui.child_related", "Child/related:") + " ", item.code ? item.code + ' · ' : '', auditText(item.label), item.kind && item.kind !== 'standard' ? ' (' + auditText(item.kind) + ')' : ''), auditText(item.text) ? /*#__PURE__*/React.createElement("p", {
        className: "mt-1 text-indigo-900"
      }, auditText(item.text)) : null, safeUrl ? /*#__PURE__*/React.createElement("a", {
        className: "mt-1 inline-flex min-h-11 items-center text-indigo-700 underline rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-700",
        href: safeUrl,
        target: "_blank",
        rel: "noopener noreferrer"
      }, _alloW2T("alignment_report.ui.open_source_record", "Open source record")) : null));
    })) : /*#__PURE__*/React.createElement("p", {
      className: "mt-1 text-indigo-900"
    }, _alloW2T("alignment_report.ui.no_bounded_graph_neighbors_returned", "No bounded graph neighbors returned."))), /*#__PURE__*/React.createElement("ul", {
      className: "mt-2 space-y-2 text-xs",
      "aria-label": _alloW2T("alignment_report.ui.evidence_for", "Evidence for") + " " + entry.label
    }, entry.evidence.map(function (item, evidenceIndex) {
      return /*#__PURE__*/React.createElement("li", {
        key: item.label + '-' + evidenceIndex,
        className: "border-t border-slate-100 pt-2"
      }, /*#__PURE__*/React.createElement("div", {
        className: "flex items-center gap-2"
      }, /*#__PURE__*/React.createElement("strong", null, item.label), /*#__PURE__*/React.createElement("span", {
        className: 'text-xs uppercase font-bold px-1.5 py-0.5 rounded ' + alignmentMapBadgeClass(item.status)
      }, alignmentMapStatus(item.status))), /*#__PURE__*/React.createElement("p", {
        className: "mt-1 text-slate-700"
      }, item.evidence || _alloW2T("alignment_report.ui.no_evidence_recorded", "No evidence recorded.")), item.notes ? /*#__PURE__*/React.createElement("p", {
        className: "mt-1 text-slate-600 italic"
      }, _alloW2T("alignment_report.ui.note", "Note:"), " ", item.notes) : null, AlignmentEvidenceSources(item, confirmAttribution));
    })), entry.findings.length > 0 && /*#__PURE__*/React.createElement("div", {
      className: "mt-3 border-t border-rose-100 pt-2"
    }, /*#__PURE__*/React.createElement("h5", {
      className: "text-xs font-bold text-rose-800"
    }, atr('open_findings', 'Open findings')), /*#__PURE__*/React.createElement("ul", {
      className: "mt-1 list-disc ms-5 text-xs text-rose-900"
    }, entry.findings.map(function (finding, findingIndex) {
      return /*#__PURE__*/React.createElement("li", {
        key: findingIndex
      }, finding && typeof finding === 'object' ? finding.text : String(finding || ''), AlignmentFindingSources(finding, confirmAttribution));
    }))), entry.recommendations.length > 0 && /*#__PURE__*/React.createElement("div", {
      className: "mt-3 border-t border-indigo-100 pt-2 text-xs"
    }, /*#__PURE__*/React.createElement("strong", {
      className: "text-indigo-800"
    }, _alloW2T("alignment_report.ui.recommendation", "Recommendation:"), " "), entry.recommendations.join(' '))));
  })));
}
function StandardsSection(p) {
  var _stdFilterState = typeof React !== 'undefined' && typeof React.useState === 'function' ? React.useState('all') : ['all', function () {}];
  var stdFilter = _stdFilterState[0],
    setStdFilter = _stdFilterState[1];
  var _stdNoticeState = typeof React !== 'undefined' && typeof React.useState === 'function' ? React.useState('') : ['', function () {}];
  var stdNotice = _stdNoticeState[0],
    setStdNotice = _stdNoticeState[1];
  if (typeof React !== 'undefined' && typeof React.useEffect === 'function') {
    React.useEffect(function () {
      setStdFilter('all');
      setStdNotice('');
    }, [p && p.resourceKey]);
  }
  var s = p.standards;
  if (!s) return null;
  var perStandard = Array.isArray(s.perStandard) ? s.perStandard : [];
  if (p.part === 'numbers') return /*#__PURE__*/React.createElement(NumbersGroup, {
    dim: "standards"
  }, /*#__PURE__*/React.createElement("div", {
    className: "grid grid-cols-2 md:grid-cols-4 gap-3 mb-4"
  }, /*#__PURE__*/React.createElement("div", {
    className: "p-3 bg-slate-50 rounded text-center"
  }, /*#__PURE__*/React.createElement("div", {
    className: "text-2xl font-bold text-slate-800"
  }, s.totalStandards || perStandard.length), /*#__PURE__*/React.createElement("div", {
    className: "text-xs text-slate-600"
  }, _alloW2T("alignment_report.ui.standard", "Standard") + ((s.totalStandards || perStandard.length) === 1 ? '' : 's') + ' audited')), /*#__PURE__*/React.createElement("div", {
    className: "p-3 bg-emerald-50 rounded text-center border border-emerald-200"
  }, /*#__PURE__*/React.createElement("div", {
    className: "text-2xl font-bold text-emerald-800"
  }, s.passCount || 0), /*#__PURE__*/React.createElement("div", {
    className: "text-xs text-emerald-700"
  }, _alloW2T("alignment_report.ui.pass", "Pass"))), /*#__PURE__*/React.createElement("div", {
    className: 'p-3 rounded text-center ' + ((s.reviseCount || 0) > 0 ? 'bg-rose-50 border border-rose-200' : 'bg-slate-50 border border-slate-200')
  }, /*#__PURE__*/React.createElement("div", {
    className: 'text-2xl font-bold ' + ((s.reviseCount || 0) > 0 ? 'text-rose-800' : 'text-slate-800')
  }, s.reviseCount || 0), /*#__PURE__*/React.createElement("div", {
    className: 'text-xs ' + ((s.reviseCount || 0) > 0 ? 'text-rose-700' : 'text-slate-600')
  }, _alloW2T("alignment_report.ui.revise", "Revise"))), /*#__PURE__*/React.createElement("div", {
    className: "p-3 bg-slate-50 rounded text-center"
  }, /*#__PURE__*/React.createElement("div", {
    className: "text-xs font-bold text-slate-800 leading-tight pt-2"
  }, _alloW2T("alignment_report.ui.holistic_lesson_plan_audit", "Holistic Lesson Plan Audit")), /*#__PURE__*/React.createElement("div", {
    className: "text-xs text-slate-600 mt-1"
  }, _alloW2T("alignment_report.ui.text_activities_assessment", "text + activities + assessment")))), AlignmentEvidenceMap({
    standards: s,
    auditScope: p.auditScope,
    alignmentMapGraph: p.alignmentMapGraph,
    onConfirmAttribution: p.onConfirmAttribution,
    onExportAlignmentGraph: p.onExportAlignmentGraph,
    onOpenArtifact: p.onOpenArtifact
  }));
  var alignedStdCount = perStandard.filter(_arIsStandardAligned).length;
  var gapStdCount = perStandard.filter(_arIsStandardGap).length;
  var hasMixedStandards = perStandard.length >= 2 && alignedStdCount > 0 && gapStdCount > 0;
  var effectiveStdFilter = hasMixedStandards ? stdFilter : 'all';
  var visibleStandards = effectiveStdFilter === 'aligned' ? perStandard.filter(_arIsStandardAligned) : effectiveStdFilter === 'gaps' ? perStandard.filter(_arIsStandardGap) : perStandard;
  var selectStdFilter = function (nextFilter, count) {
    setStdFilter(nextFilter);
    var label = nextFilter === 'aligned' ? atr('filter_aligned', 'Aligned') : nextFilter === 'gaps' ? atr('filter_gaps', 'Gaps') : atr('filter_all', 'All');
    var msg = atr('filter_standards_sr', 'Showing {label} standards ({count} of {total}).', {
      label: label,
      count: count,
      total: perStandard.length
    });
    setStdNotice(msg);
    _arAnnounce(p, msg);
  };
  return /*#__PURE__*/React.createElement(ComprehensiveSection, {
    id: "audit-standards",
    empty: !anyItems(perStandard, auditText(s.notes))
  }, hasMixedStandards && /*#__PURE__*/React.createElement("div", {
    className: "mb-3 flex flex-wrap items-center justify-between gap-2 print:hidden"
  }, /*#__PURE__*/React.createElement("div", {
    role: "group",
    "data-alignment-filter": !p.parentHasFilter ? 'true' : undefined,
    "data-alignment-standards-filter": "true",
    "aria-label": atr('filter_standards_aria', 'Filter standards by alignment status'),
    className: "flex flex-wrap items-center gap-1.5"
  }, [['all', atr('filter_all', 'All'), perStandard.length], ['aligned', atr('filter_aligned', 'Aligned'), alignedStdCount], ['gaps', atr('filter_gaps', 'Gaps'), gapStdCount]].map(function (opt) {
    var key = opt[0],
      lbl = opt[1],
      cnt = opt[2];
    var active = effectiveStdFilter === key;
    return /*#__PURE__*/React.createElement("button", {
      key: key,
      type: "button",
      "data-alignment-filter-option": key,
      "aria-pressed": active,
      onClick: function () {
        selectStdFilter(key, cnt);
      },
      className: 'min-h-11 rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-700 ' + (active ? 'border-indigo-600 bg-indigo-600 text-white' : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50')
    }, lbl + ' (' + cnt + ')');
  })), /*#__PURE__*/React.createElement("span", {
    role: "status",
    "aria-live": "polite",
    className: "sr-only"
  }, stdNotice)),
  // Per-standard collapsible cards
  visibleStandards.length > 0 && /*#__PURE__*/React.createElement("div", {
    className: "space-y-3"
  }, visibleStandards.map(function (report, idx) {
    var passColor = _arIsStandardAligned(report);
    var pendingColor = alignmentMapStatus(report && (report.overallDetermination || report.status || report.alignment || report.rating)) === 'Not evaluated';
    return /*#__PURE__*/React.createElement("details", {
      key: report && (report.standard || report.code || report.id) || idx,
      open: !passColor,
      className: 'rounded-lg border ' + (passColor ? 'border-emerald-200 bg-emerald-50' : pendingColor ? 'border-slate-300 bg-slate-50' : 'border-rose-200 bg-rose-50')
    }, /*#__PURE__*/React.createElement("summary", {
      className: 'min-h-11 px-3 py-2 cursor-pointer font-semibold text-sm select-none flex items-center justify-between gap-2 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-700 ' + (passColor ? 'text-emerald-800 hover:bg-emerald-100' : pendingColor ? 'text-slate-800 hover:bg-slate-100' : 'text-rose-800 hover:bg-rose-100')
    }, /*#__PURE__*/React.createElement("span", {
      className: "flex-1 min-w-0 break-words"
    }, auditText(report && report.standard) || _alloW2T("alignment_report.ui.standard", "Standard") + " " + (idx + 1)), /*#__PURE__*/React.createElement("span", {
      className: 'text-xs uppercase font-bold px-2 py-0.5 rounded ' + (passColor ? 'bg-emerald-200 text-emerald-900' : pendingColor ? 'bg-slate-200 text-slate-900' : 'bg-rose-200 text-rose-900')
    }, auditText(report && (report.overallDetermination || report.status)) || _alloW2T("alignment_report.ui.not_evaluated", "Not evaluated"))), /*#__PURE__*/React.createElement("div", {
      className: "px-3 pb-3 pt-2 bg-white rounded-b-lg space-y-2 text-xs"
    }, report && report.standardBreakdown && (auditText(report.standardBreakdown.cognitiveDemand) || auditText(report.standardBreakdown.contentFocus)) && /*#__PURE__*/React.createElement("div", {
      className: "grid grid-cols-1 md:grid-cols-2 gap-2 mb-2 pb-2 border-b border-slate-200"
    }, auditText(report.standardBreakdown.cognitiveDemand) && /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("span", {
      className: "font-bold uppercase text-slate-600"
    }, _alloW2T("alignment_report.ui.cognitive_demand", "Cognitive demand:"), " "), /*#__PURE__*/React.createElement("span", {
      className: "text-slate-800"
    }, auditText(report.standardBreakdown.cognitiveDemand))), auditText(report.standardBreakdown.contentFocus) && /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("span", {
      className: "font-bold uppercase text-slate-600"
    }, _alloW2T("alignment_report.ui.content_focus", "Content focus:"), " "), /*#__PURE__*/React.createElement("span", {
      className: "text-slate-800"
    }, auditText(report.standardBreakdown.contentFocus)))), ['textAlignment', 'activityAlignment', 'assessmentAlignment'].map(function (key) {
      var sec = report && report.analysis && report.analysis[key];
      if (!sec) return null;
      var lbl = key === 'textAlignment' ? 'Text' : key === 'activityAlignment' ? 'Activities' : 'Assessment';
      var stat = auditText(sec.status) || 'N/A';
      var evText = auditText(sec.evidence);
      return /*#__PURE__*/React.createElement("div", {
        key: key,
        className: "flex items-start gap-2"
      }, /*#__PURE__*/React.createElement("span", {
        className: 'flex-shrink-0 text-xs uppercase font-bold px-2 py-0.5 rounded ' + statusBadgeClass(stat),
        style: {
          minWidth: '90px',
          textAlign: 'center'
        }
      }, lbl + ' · ' + (stat === 'N/A' ? atr('result_none', 'Not checked') : checkWord(checkKind(sec)))), /*#__PURE__*/React.createElement("span", {
        className: "text-slate-700 italic"
      }, evText ? '"' + evText + '"' : '—'));
    }), auditText(report && report.adminRecommendation) && /*#__PURE__*/React.createElement("div", {
      className: "mt-2 pt-2 border-t border-slate-200"
    }, /*#__PURE__*/React.createElement("span", {
      className: "text-xs uppercase font-bold text-indigo-700"
    }, _alloW2T("alignment_report.ui.recommendation", "Recommendation:"), " "), /*#__PURE__*/React.createElement("span", {
      className: "text-slate-800"
    }, auditText(report.adminRecommendation)))));
  })), auditText(s.notes) && /*#__PURE__*/React.createElement("div", {
    className: "mt-3 text-xs text-slate-600 italic"
  }, auditText(s.notes)));
}
function VocabularySection(p) {
  var v = p.vocab;
  if (!v) return null;
  // Backward-compat: older saved audits only have totalWords; show that as auditedTextWords.
  var sourceWords = finiteReportNumber(v.sourceWords);
  var auditedTextWords = finiteReportNumber(v.auditedTextWords) !== null ? finiteReportNumber(v.auditedTextWords) : finiteReportNumber(v.totalWords) !== null ? finiteReportNumber(v.totalWords) : 0;
  var tier2Count = finiteReportNumber(v.tier2Count) !== null ? finiteReportNumber(v.tier2Count) : 0;
  var tier3Count = finiteReportNumber(v.tier3Count) !== null ? finiteReportNumber(v.tier3Count) : 0;
  var glossaryTermsCount = finiteReportNumber(v.glossaryTermsCount) !== null ? finiteReportNumber(v.glossaryTermsCount) : 0;
  if (p.part === 'numbers') return /*#__PURE__*/React.createElement(NumbersGroup, {
    dim: "vocabulary"
  }, /*#__PURE__*/React.createElement("div", {
    className: "grid grid-cols-2 md:grid-cols-4 gap-3 mb-4"
  }, /*#__PURE__*/React.createElement("div", {
    className: "p-3 bg-slate-50 rounded text-center",
    title: sourceWords !== null ? _alloW2T("alignment_report.ui.source_words_words_in_the_primary", "Source words: words in the primary lesson source (matches your \"lesson length\" intuition).\nAudited: words across the full bundle (every artifact), used for tier classification.") : ''
  }, sourceWords !== null ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    className: "text-2xl font-bold text-slate-800"
  }, sourceWords), /*#__PURE__*/React.createElement("div", {
    className: "text-xs text-slate-600"
  }, _alloW2T("alignment_report.ui.source_words", "Source words")), /*#__PURE__*/React.createElement("div", {
    className: "text-xs text-slate-600 mt-1"
  }, auditedTextWords + (" " + _alloW2T("alignment_report.ui.across_bundle", "across bundle")))) : /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    className: "text-2xl font-bold text-slate-800"
  }, auditedTextWords), /*#__PURE__*/React.createElement("div", {
    className: "text-xs text-slate-600"
  }, _alloW2T("alignment_report.ui.total_words", "Total words")))), /*#__PURE__*/React.createElement("div", {
    className: "p-3 bg-blue-50 rounded text-center"
  }, /*#__PURE__*/React.createElement("div", {
    className: "text-2xl font-bold text-blue-800"
  }, tier2Count), /*#__PURE__*/React.createElement("div", {
    className: "text-xs text-blue-700"
  }, _alloW2T("alignment_report.ui.tier_2_academic", "Tier 2 (academic)"))), /*#__PURE__*/React.createElement("div", {
    className: "p-3 bg-purple-50 rounded text-center"
  }, /*#__PURE__*/React.createElement("div", {
    className: "text-2xl font-bold text-purple-800"
  }, tier3Count), /*#__PURE__*/React.createElement("div", {
    className: "text-xs text-purple-700"
  }, _alloW2T("alignment_report.ui.tier_3_domain", "Tier 3 (domain)"))), /*#__PURE__*/React.createElement("div", {
    className: "p-3 bg-slate-50 rounded text-center"
  }, /*#__PURE__*/React.createElement("div", {
    className: "text-2xl font-bold text-slate-800"
  }, glossaryTermsCount), /*#__PURE__*/React.createElement("div", {
    className: "text-xs text-slate-600"
  }, _alloW2T("alignment_report.ui.glossary_terms", "Glossary terms")))), v.tier2Examples && v.tier2Examples.length > 0 && /*#__PURE__*/React.createElement("div", {
    className: "mb-3"
  }, /*#__PURE__*/React.createElement("div", {
    className: "text-xs font-semibold text-blue-800 mb-1"
  }, _alloW2T("alignment_report.ui.tier_2_examples_found", "Tier 2 examples found:")), /*#__PURE__*/React.createElement("div", {
    className: "flex flex-wrap gap-1"
  }, v.tier2Examples.map(function (w, i) {
    return /*#__PURE__*/React.createElement("span", {
      key: i,
      className: "text-xs px-2 py-0.5 bg-blue-100 text-blue-900 rounded"
    }, auditText(w));
  }))), v.tier3Examples && v.tier3Examples.length > 0 && /*#__PURE__*/React.createElement("div", {
    className: "mb-3"
  }, /*#__PURE__*/React.createElement("div", {
    className: "text-xs font-semibold text-purple-800 mb-1"
  }, _alloW2T("alignment_report.ui.tier_3_examples_found", "Tier 3 examples found:")), /*#__PURE__*/React.createElement("div", {
    className: "flex flex-wrap gap-1"
  }, v.tier3Examples.map(function (w, i) {
    return /*#__PURE__*/React.createElement("span", {
      key: i,
      className: "text-xs px-2 py-0.5 bg-purple-100 text-purple-900 rounded"
    }, auditText(w));
  }))),
  // Reading-level harvest from analysis items
  v.readingLevels && v.readingLevels.length > 0 && /*#__PURE__*/React.createElement("div", {
    className: "p-3 bg-slate-50 border border-slate-200 rounded mb-3"
  }, /*#__PURE__*/React.createElement("div", {
    className: "text-xs font-semibold text-slate-700 mb-2 flex items-center gap-2"
  }, /*#__PURE__*/React.createElement("span", {
    "aria-hidden": "true"
  }, "📖"), " ", _alloW2T("alignment_report.ui.reading_levels_from_analyzed_source_texts", "Reading levels (from analyzed source texts)")), /*#__PURE__*/React.createElement("ul", {
    className: "space-y-1 text-sm text-slate-800"
  }, v.readingLevels.map(function (r, i) {
    var explanationText = auditText(r && r.explanation);
    return /*#__PURE__*/React.createElement("li", {
      key: i,
      className: "flex items-start gap-2"
    }, /*#__PURE__*/React.createElement("span", {
      className: "text-xs px-2 py-0.5 bg-slate-200 text-slate-800 rounded font-semibold whitespace-nowrap"
    }, auditText(r && r.range)), explanationText && /*#__PURE__*/React.createElement("span", {
      className: "text-xs text-slate-600"
    }, explanationText.slice(0, 240)));
  }))), /*#__PURE__*/React.createElement("div", {
    className: "text-xs text-slate-600 italic"
  }, auditText(v.notes)));
  return /*#__PURE__*/React.createElement(ComprehensiveSection, {
    id: "audit-vocabulary",
    empty: !anyItems(v.recommendations, v.llmReview)
  },
  // LLM review pairing (Plan O Step 1 enhancement)
  v.llmReview && /*#__PURE__*/React.createElement("div", {
    className: "p-3 bg-indigo-50 border border-indigo-200 rounded mb-3"
  }, /*#__PURE__*/React.createElement("div", {
    className: "text-xs font-semibold text-indigo-900 mb-2 flex items-center gap-2"
  }, /*#__PURE__*/React.createElement("span", {
    "aria-hidden": "true"
  }, "🤖"), " ", atr('ai_literacy_coach', 'What the AI reviewer said')), auditText(v.llmReview.narrative) && /*#__PURE__*/React.createElement("p", {
    className: "text-sm text-indigo-900 mb-2"
  }, auditText(v.llmReview.narrative)), v.llmReview.corrections && v.llmReview.corrections.length > 0 && /*#__PURE__*/React.createElement("div", {
    className: "mb-2"
  }, /*#__PURE__*/React.createElement("div", {
    className: "text-xs font-semibold text-indigo-800 mb-1"
  }, _alloW2T("alignment_report.ui.likely_misclassified_heuristic_flagged_tier", "Likely misclassified (heuristic flagged Tier 2 but really Tier 1):")), /*#__PURE__*/React.createElement("div", {
    className: "flex flex-wrap gap-1"
  }, v.llmReview.corrections.map(function (w, i) {
    return /*#__PURE__*/React.createElement("span", {
      key: i,
      className: "text-xs px-2 py-0.5 bg-orange-100 text-orange-900 rounded line-through"
    }, auditText(w));
  }))), v.llmReview.missedTier2 && v.llmReview.missedTier2.length > 0 && /*#__PURE__*/React.createElement("div", {
    className: "mb-2"
  }, /*#__PURE__*/React.createElement("div", {
    className: "text-xs font-semibold text-indigo-800 mb-1"
  }, _alloW2T("alignment_report.ui.tier_2_words_present_but_missed", "Tier 2 words present but missed by the heuristic:")), /*#__PURE__*/React.createElement("div", {
    className: "flex flex-wrap gap-1"
  }, v.llmReview.missedTier2.map(function (w, i) {
    return /*#__PURE__*/React.createElement("span", {
      key: i,
      className: "text-xs px-2 py-0.5 bg-blue-100 text-blue-900 rounded"
    }, auditText(w));
  }))), v.llmReview.recommendations && v.llmReview.recommendations.length > 0 && /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    className: "text-xs font-semibold text-indigo-800 mb-1"
  }, _alloW2T("alignment_report.ui.suggested_tier_2_words_to_add", "Suggested Tier 2 words to add for this topic + grade:")), /*#__PURE__*/React.createElement("div", {
    className: "flex flex-wrap gap-1"
  }, v.llmReview.recommendations.map(function (w, i) {
    return /*#__PURE__*/React.createElement("span", {
      key: i,
      className: "text-xs px-2 py-0.5 bg-emerald-100 text-emerald-900 rounded font-semibold"
    }, '+ ' + auditText(w));
  })))), v.recommendations && v.recommendations.length > 0 && /*#__PURE__*/React.createElement("div", {
    className: "p-3 bg-amber-50 border border-amber-200 rounded mb-3"
  }, /*#__PURE__*/React.createElement("div", {
    className: "text-xs font-semibold text-amber-900 mb-1"
  }, atr('heuristic_recommendations', 'You could:')), /*#__PURE__*/React.createElement("ul", {
    className: "list-disc ms-5 text-sm text-amber-900 space-y-1"
  }, v.recommendations.map(function (r, i) {
    return /*#__PURE__*/React.createElement("li", {
      key: i
    }, auditText(r));
  }))));
}
function EngagementSection(p) {
  var e = p.eng;
  if (!e) return null;
  var dok = e.dokDistribution || {};
  var modPresent = e.multimodalCoverage && e.multimodalCoverage.present || [];
  var modMissing = e.multimodalCoverage && e.multimodalCoverage.missing || [];
  if (p.part === 'numbers') return /*#__PURE__*/React.createElement(NumbersGroup, {
    dim: "engagement"
  }, /*#__PURE__*/React.createElement("div", {
    className: "grid grid-cols-2 md:grid-cols-4 gap-3 mb-4"
  }, /*#__PURE__*/React.createElement("div", {
    className: "p-3 bg-slate-50 rounded text-center"
  }, /*#__PURE__*/React.createElement("div", {
    className: "text-2xl font-bold text-slate-800"
  }, e.distinctTypeCount), /*#__PURE__*/React.createElement("div", {
    className: "text-xs text-slate-600"
  }, _alloW2T("alignment_report.ui.distinct_artifact_types", "Distinct artifact types"))), /*#__PURE__*/React.createElement("div", {
    className: "p-3 bg-slate-50 rounded text-center"
  }, /*#__PURE__*/React.createElement("div", {
    className: "text-2xl font-bold text-slate-800"
  }, e.totalArtifacts), /*#__PURE__*/React.createElement("div", {
    className: "text-xs text-slate-600"
  }, _alloW2T("alignment_report.ui.total_artifacts", "Total artifacts"))), /*#__PURE__*/React.createElement("div", {
    className: "p-3 bg-slate-50 rounded text-center"
  }, /*#__PURE__*/React.createElement("div", {
    className: "text-2xl font-bold text-slate-800"
  }, Math.round((e.diversityScore || 0) * 100) + '%'), /*#__PURE__*/React.createElement("div", {
    className: "text-xs text-slate-600"
  }, _alloW2T("alignment_report.ui.diversity_score", "Diversity score"))), /*#__PURE__*/React.createElement("div", {
    className: "p-3 bg-slate-50 rounded text-center"
  }, /*#__PURE__*/React.createElement("div", {
    className: "text-2xl font-bold text-slate-800"
  }, modPresent.length + '/4'), /*#__PURE__*/React.createElement("div", {
    className: "text-xs text-slate-600"
  }, _alloW2T("alignment_report.ui.modalities_present", "Modalities present")))),
  // Distinct types chips
  e.distinctTypes && e.distinctTypes.length > 0 && /*#__PURE__*/React.createElement("div", {
    className: "mb-3"
  }, /*#__PURE__*/React.createElement("div", {
    className: "text-xs font-semibold text-slate-700 mb-1"
  }, _alloW2T("alignment_report.ui.artifact_types_in_this_curriculum", "Artifact types in this curriculum:")), /*#__PURE__*/React.createElement("div", {
    className: "flex flex-wrap gap-1"
  }, e.distinctTypes.map(function (t, i) {
    return /*#__PURE__*/React.createElement("span", {
      key: i,
      className: "text-xs px-2 py-0.5 bg-indigo-100 text-indigo-900 rounded"
    }, auditText(t));
  }))), /*#__PURE__*/React.createElement("div", {
    className: "mb-3 grid grid-cols-1 md:grid-cols-2 gap-2"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    className: "text-xs font-semibold text-emerald-800 mb-1"
  }, _alloW2T("alignment_report.ui.modalities_present_2", "Modalities present:")), /*#__PURE__*/React.createElement("div", {
    className: "flex flex-wrap gap-1"
  }, modPresent.length > 0 ? modPresent.map(function (m, i) {
    return /*#__PURE__*/React.createElement("span", {
      key: i,
      className: "text-xs px-2 py-0.5 bg-emerald-100 text-emerald-900 rounded"
    }, auditText(m));
  }) : /*#__PURE__*/React.createElement("span", {
    className: "text-xs text-slate-600 italic"
  }, _alloW2T("alignment_report.ui.none", "(none)")))), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    className: "text-xs font-semibold text-rose-800 mb-1"
  }, _alloW2T("alignment_report.ui.modalities_missing", "Modalities missing:")), /*#__PURE__*/React.createElement("div", {
    className: "flex flex-wrap gap-1"
  }, modMissing.length > 0 ? modMissing.map(function (m, i) {
    return /*#__PURE__*/React.createElement("span", {
      key: i,
      className: "text-xs px-2 py-0.5 bg-rose-100 text-rose-900 rounded"
    }, auditText(m));
  }) : /*#__PURE__*/React.createElement("span", {
    className: "text-xs text-emerald-700"
  }, _alloW2T("alignment_report.ui.all_four_covered", "all four covered"))))),
  // DOK bar
  e.dokTotal > 0 && /*#__PURE__*/React.createElement("div", {
    className: "mb-3",
    "data-dok-source": e.dokSource || 'unlabelled'
  }, /*#__PURE__*/React.createElement("div", {
    className: "text-xs font-semibold text-slate-700 mb-1"
  }, dokHeading(e)), e.dokSource === 'llm-estimated' && /*#__PURE__*/React.createElement("p", {
    className: "text-xs text-slate-600 mb-1"
  }, atr('dok_estimate_note', 'The quiz items carry no DOK tags, so the AI estimated these levels from the question wording. Treat the chart as a rough guide.')), /*#__PURE__*/React.createElement("div", {
    role: "img",
    "aria-label": _alloW2T("alignment_report.ui.quiz_dok_distribution_level_1_recall", "Quiz DOK distribution: Level 1 recall") + " " + (dok.L1 || 0) + (" " + _alloW2T("alignment_report.ui.percent_level_2_skill_and_concept", "percent; Level 2 skill and concept") + " ") + (dok.L2 || 0) + (" " + _alloW2T("alignment_report.ui.percent_level_3_strategic_thinking", "percent; Level 3 strategic thinking") + " ") + (dok.L3 || 0) + (" " + _alloW2T("alignment_report.ui.percent_level_4_extended_thinking", "percent; Level 4 extended thinking") + " ") + (dok.L4 || 0) + (" " + _alloW2T("alignment_report.ui.percent_unknown", "percent; unknown") + " ") + (dok.unknown || 0) + (" " + _alloW2T("alignment_report.ui.percent", "percent.")),
    className: "flex h-6 w-full rounded overflow-hidden border border-slate-200"
  }, (dok.L1 || 0) > 0 && /*#__PURE__*/React.createElement("div", {
    style: {
      width: dok.L1 + '%'
    },
    className: "flex items-center justify-center text-xs font-bold bg-amber-200 text-amber-900",
    title: _alloW2T("alignment_report.ui.l1_recall", "L1 Recall:") + " " + dok.L1 + '%'
  }, dok.L1 > 8 ? 'L1 ' + dok.L1 + '%' : ''), (dok.L2 || 0) > 0 && /*#__PURE__*/React.createElement("div", {
    style: {
      width: dok.L2 + '%'
    },
    className: "flex items-center justify-center text-xs font-bold bg-green-200 text-green-900",
    title: _alloW2T("alignment_report.ui.l2_skill_concept", "L2 Skill/Concept:") + " " + dok.L2 + '%'
  }, dok.L2 > 8 ? 'L2 ' + dok.L2 + '%' : ''), (dok.L3 || 0) > 0 && /*#__PURE__*/React.createElement("div", {
    style: {
      width: dok.L3 + '%'
    },
    className: "flex items-center justify-center text-xs font-bold bg-blue-200 text-blue-900",
    title: _alloW2T("alignment_report.ui.l3_strategic_thinking", "L3 Strategic Thinking:") + " " + dok.L3 + '%'
  }, dok.L3 > 8 ? 'L3 ' + dok.L3 + '%' : ''), (dok.L4 || 0) > 0 && /*#__PURE__*/React.createElement("div", {
    style: {
      width: dok.L4 + '%'
    },
    className: "flex items-center justify-center text-xs font-bold bg-purple-200 text-purple-900",
    title: _alloW2T("alignment_report.ui.l4_extended_thinking", "L4 Extended Thinking:") + " " + dok.L4 + '%'
  }, dok.L4 > 8 ? 'L4 ' + dok.L4 + '%' : ''), (dok.unknown || 0) > 0 && /*#__PURE__*/React.createElement("div", {
    style: {
      width: dok.unknown + '%'
    },
    className: "flex items-center justify-center text-xs bg-slate-200 text-slate-700",
    title: _alloW2T("alignment_report.ui.unknown", "Unknown:") + " " + dok.unknown + '%'
  }, dok.unknown > 8 ? '?' : ''))), /*#__PURE__*/React.createElement("div", {
    className: "mb-3 grid grid-cols-3 gap-2 text-center text-xs"
  }, /*#__PURE__*/React.createElement("div", {
    className: "p-2 bg-slate-50 rounded"
  }, /*#__PURE__*/React.createElement("div", {
    className: "font-bold text-slate-800"
  }, e.scaffoldCounts && e.scaffoldCounts.sentenceFrames || 0), /*#__PURE__*/React.createElement("div", {
    className: "text-slate-600"
  }, _alloW2T("alignment_report.ui.sentence_frames", "sentence frames"))), /*#__PURE__*/React.createElement("div", {
    className: "p-2 bg-slate-50 rounded"
  }, /*#__PURE__*/React.createElement("div", {
    className: "font-bold text-slate-800"
  }, e.scaffoldCounts && e.scaffoldCounts.simplifiedTexts || 0), /*#__PURE__*/React.createElement("div", {
    className: "text-slate-600"
  }, _alloW2T("alignment_report.ui.simplified_texts", "simplified texts"))), /*#__PURE__*/React.createElement("div", {
    className: "p-2 bg-slate-50 rounded"
  }, /*#__PURE__*/React.createElement("div", {
    className: "font-bold text-slate-800"
  }, e.scaffoldCounts && e.scaffoldCounts.leveledGlossary || 0), /*#__PURE__*/React.createElement("div", {
    className: "text-slate-600"
  }, _alloW2T("alignment_report.ui.leveled_glossaries", "leveled glossaries")))), /*#__PURE__*/React.createElement("div", {
    className: "text-xs text-slate-600 italic"
  }, auditText(e.notes)));
  return /*#__PURE__*/React.createElement(ComprehensiveSection, {
    id: "audit-engagement",
    empty: !anyItems(e.recommendations, e.llmReview)
  },
  // LLM review
  e.llmReview && /*#__PURE__*/React.createElement("div", {
    className: "p-3 bg-indigo-50 border border-indigo-200 rounded mb-3"
  }, /*#__PURE__*/React.createElement("div", {
    className: "text-xs font-semibold text-indigo-900 mb-2 flex items-center gap-2"
  }, /*#__PURE__*/React.createElement("span", {
    "aria-hidden": "true"
  }, "🤖"), " ", atr('ai_udl_dok', 'What the AI reviewer said')), auditText(e.llmReview.narrative) && /*#__PURE__*/React.createElement("p", {
    className: "text-sm text-indigo-900 mb-2"
  }, auditText(e.llmReview.narrative)), auditText(e.llmReview.dokAssessment) && /*#__PURE__*/React.createElement("p", {
    className: "text-sm text-indigo-900 mb-2 italic"
  }, '"' + auditText(e.llmReview.dokAssessment) + '"'), e.llmReview.formatGaps && e.llmReview.formatGaps.length > 0 && /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    className: "text-xs font-semibold text-indigo-800 mb-1"
  }, _alloW2T("alignment_report.ui.suggested_format_additions", "Suggested format additions:")), /*#__PURE__*/React.createElement("ul", {
    className: "list-disc ms-5 text-sm text-indigo-900 space-y-1"
  }, e.llmReview.formatGaps.map(function (g, i) {
    return /*#__PURE__*/React.createElement("li", {
      key: i
    }, auditText(g));
  })))),
  // Heuristic recommendations
  e.recommendations && e.recommendations.length > 0 && /*#__PURE__*/React.createElement("div", {
    className: "p-3 bg-amber-50 border border-amber-200 rounded mb-3"
  }, /*#__PURE__*/React.createElement("div", {
    className: "text-xs font-semibold text-amber-900 mb-1"
  }, atr('heuristic_recommendations', 'You could:')), /*#__PURE__*/React.createElement("ul", {
    className: "list-disc ms-5 text-sm text-amber-900 space-y-1"
  }, e.recommendations.map(function (r, i) {
    return /*#__PURE__*/React.createElement("li", {
      key: i
    }, auditText(r));
  }))));
}
function AccessibilitySection(p) {
  var a = p.access;
  if (!a) return null;
  var ALT_PCT_STYLES = {
    slate: {
      box: 'bg-slate-50 border border-slate-200',
      val: 'text-slate-800',
      lbl: 'text-slate-700'
    },
    emerald: {
      box: 'bg-emerald-50 border border-emerald-200',
      val: 'text-emerald-800',
      lbl: 'text-emerald-700'
    },
    amber: {
      box: 'bg-amber-50 border border-amber-200',
      val: 'text-amber-800',
      lbl: 'text-amber-700'
    },
    rose: {
      box: 'bg-rose-50 border border-rose-200',
      val: 'text-rose-800',
      lbl: 'text-rose-700'
    }
  };
  var altPct = boundedReportPercent(a.altCoveragePct);
  var altPctStyle = ALT_PCT_STYLES[altPct === null ? 'slate' : altPct >= 80 ? 'emerald' : altPct >= 50 ? 'amber' : 'rose'];
  if (p.part === 'numbers') return /*#__PURE__*/React.createElement(NumbersGroup, {
    dim: "accessibility"
  }, /*#__PURE__*/React.createElement("div", {
    className: "grid grid-cols-2 md:grid-cols-4 gap-3 mb-4"
  }, /*#__PURE__*/React.createElement("div", {
    className: "p-3 bg-slate-50 rounded text-center"
  }, /*#__PURE__*/React.createElement("div", {
    className: "text-2xl font-bold text-slate-800"
  }, boundedReportCount(a.totalImages, 0)), /*#__PURE__*/React.createElement("div", {
    className: "text-xs text-slate-600"
  }, _alloW2T("alignment_report.ui.images", "Images"))), /*#__PURE__*/React.createElement("div", {
    className: 'p-3 rounded text-center ' + altPctStyle.box
  }, /*#__PURE__*/React.createElement("div", {
    className: 'text-2xl font-bold ' + altPctStyle.val
  }, altPct === null ? 'n/a' : altPct + '%'), /*#__PURE__*/React.createElement("div", {
    className: 'text-xs ' + altPctStyle.lbl
  }, _alloW2T("alignment_report.ui.alt_text_coverage", "Alt-text coverage"))), /*#__PURE__*/React.createElement("div", {
    className: 'p-3 rounded text-center ' + ((a.colorOnlyCount || 0) > 0 ? 'bg-rose-50 border border-rose-200' : 'bg-emerald-50 border border-emerald-200')
  }, /*#__PURE__*/React.createElement("div", {
    className: 'text-2xl font-bold ' + ((a.colorOnlyCount || 0) > 0 ? 'text-rose-800' : 'text-emerald-800')
  }, boundedReportCount(a.colorOnlyCount, 0)), /*#__PURE__*/React.createElement("div", {
    className: 'text-xs ' + ((a.colorOnlyCount || 0) > 0 ? 'text-rose-700' : 'text-emerald-700')
  }, _alloW2T("alignment_report.ui.color_only_refs", "Color-only refs"))), /*#__PURE__*/React.createElement("div", {
    className: "p-3 bg-slate-50 rounded text-center"
  }, /*#__PURE__*/React.createElement("div", {
    className: "text-2xl font-bold text-slate-800"
  }, boundedReportCount(a.longestUnbrokenPassage, 0)), /*#__PURE__*/React.createElement("div", {
    className: "text-xs text-slate-600"
  }, _alloW2T("alignment_report.ui.longest_passage_words", "Longest passage (words)")))), /*#__PURE__*/React.createElement("div", {
    className: "text-xs text-slate-600 italic"
  }, auditText(a.notes)));
  return /*#__PURE__*/React.createElement(ComprehensiveSection, {
    id: "audit-accessibility",
    empty: !anyItems(a.colorOnlyExamples, a.implicitImageExamples, a.recommendations, a.llmReview)
  },
  // LLM review with student impacts
  a.llmReview && /*#__PURE__*/React.createElement("div", {
    className: "p-3 bg-indigo-50 border border-indigo-200 rounded mb-3"
  }, /*#__PURE__*/React.createElement("div", {
    className: "text-xs font-semibold text-indigo-900 mb-2 flex items-center gap-2"
  }, /*#__PURE__*/React.createElement("span", {
    "aria-hidden": "true"
  }, "🤖"), " ", atr('ai_accessibility', 'What the AI reviewer said')), auditText(a.llmReview.narrative) && /*#__PURE__*/React.createElement("p", {
    className: "text-sm text-indigo-900 mb-3"
  }, auditText(a.llmReview.narrative)), a.llmReview.studentImpacts && a.llmReview.studentImpacts.length > 0 && /*#__PURE__*/React.createElement("div", {
    className: "mb-3"
  }, /*#__PURE__*/React.createElement("div", {
    className: "text-xs font-semibold text-indigo-800 mb-1"
  }, _alloW2T("alignment_report.ui.student_impact_callouts", "Student-impact callouts:")), /*#__PURE__*/React.createElement("ul", {
    className: "list-disc ms-5 text-sm text-indigo-900 space-y-1"
  }, a.llmReview.studentImpacts.map(function (s, i) {
    return /*#__PURE__*/React.createElement("li", {
      key: i
    }, auditText(s));
  }))), a.llmReview.fixes && a.llmReview.fixes.length > 0 && /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    className: "text-xs font-semibold text-indigo-800 mb-1"
  }, _alloW2T("alignment_report.ui.suggested_fixes", "Suggested fixes:")), /*#__PURE__*/React.createElement("ul", {
    className: "list-disc ms-5 text-sm text-indigo-900 space-y-1"
  }, a.llmReview.fixes.map(function (f, i) {
    return /*#__PURE__*/React.createElement("li", {
      key: i
    }, auditText(f));
  })))),
  // Color-only examples
  a.colorOnlyExamples && a.colorOnlyExamples.length > 0 && /*#__PURE__*/React.createElement("div", {
    className: "mb-3"
  }, /*#__PURE__*/React.createElement("div", {
    className: "text-xs font-semibold text-rose-800 mb-1"
  }, _alloW2T("alignment_report.ui.color_only_language_found_students_with", "Color-only language found (students with color blindness cannot follow these):")), /*#__PURE__*/React.createElement("ul", {
    className: "list-disc ms-5 text-xs text-rose-900 space-y-0.5"
  }, a.colorOnlyExamples.slice(0, 6).map(function (ex, i) {
    return /*#__PURE__*/React.createElement("li", {
      key: i,
      className: "font-mono italic"
    }, '"' + auditText(ex) + '"');
  }))),
  // Implicit image references
  a.implicitImageExamples && a.implicitImageExamples.length > 0 && /*#__PURE__*/React.createElement("div", {
    className: "mb-3"
  }, /*#__PURE__*/React.createElement("div", {
    className: "text-xs font-semibold text-amber-800 mb-1"
  }, _alloW2T("alignment_report.ui.references_to_images_verify_each_has", "References to images (verify each has descriptive alt text):")), /*#__PURE__*/React.createElement("ul", {
    className: "list-disc ms-5 text-xs text-amber-900 space-y-0.5"
  }, a.implicitImageExamples.slice(0, 6).map(function (ex, i) {
    return /*#__PURE__*/React.createElement("li", {
      key: i,
      className: "font-mono italic"
    }, '"' + auditText(ex) + '"');
  }))),
  // Heuristic recommendations
  a.recommendations && a.recommendations.length > 0 && /*#__PURE__*/React.createElement("div", {
    className: "p-3 bg-amber-50 border border-amber-200 rounded mb-3"
  }, /*#__PURE__*/React.createElement("div", {
    className: "text-xs font-semibold text-amber-900 mb-1"
  }, atr('heuristic_recommendations', 'You could:')), /*#__PURE__*/React.createElement("ul", {
    className: "list-disc ms-5 text-sm text-amber-900 space-y-1"
  }, a.recommendations.map(function (r, i) {
    return /*#__PURE__*/React.createElement("li", {
      key: i
    }, auditText(r));
  }))));
}
function UdlPillar(p) {
  var pillar = p.pillar;
  if (!pillar) return null;
  var evidenceText = auditText(pillar.evidence);
  var gapsText = auditText(pillar.gaps);
  var recText = auditText(pillar.recommendation);
  return /*#__PURE__*/React.createElement("div", {
    className: "p-3 bg-white border border-slate-200 rounded mb-2"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex items-center justify-between mb-2"
  }, /*#__PURE__*/React.createElement("h4", {
    className: "font-bold text-sm text-slate-800 flex items-center gap-2"
  }, /*#__PURE__*/React.createElement("span", {
    "aria-hidden": "true",
    className: "text-lg"
  }, p.icon), " ", p.title), /*#__PURE__*/React.createElement("span", {
    className: 'text-xs uppercase font-bold px-2 py-0.5 rounded ' + statusBadgeClass(pillar.status)
  }, checkWord(checkKind(pillar)))), evidenceText && /*#__PURE__*/React.createElement("div", {
    className: "mb-2"
  }, /*#__PURE__*/React.createElement("div", {
    className: "text-xs font-semibold text-emerald-800 uppercase tracking-wider"
  }, _alloW2T("alignment_report.ui.evidence", "Evidence")), /*#__PURE__*/React.createElement("p", {
    className: "text-sm text-slate-700"
  }, evidenceText)), gapsText && /*#__PURE__*/React.createElement("div", {
    className: "mb-2"
  }, /*#__PURE__*/React.createElement("div", {
    className: "text-xs font-semibold text-rose-800 uppercase tracking-wider"
  }, _alloW2T("alignment_report.ui.gaps", "Gaps")), /*#__PURE__*/React.createElement("p", {
    className: "text-sm text-slate-700"
  }, gapsText)), recText && /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    className: "text-xs font-semibold text-indigo-800 uppercase tracking-wider"
  }, _alloW2T("alignment_report.ui.recommendation_2", "Recommendation")), /*#__PURE__*/React.createElement("p", {
    className: "text-sm text-slate-700"
  }, recText)));
}
function UdlSection(p) {
  var u = p.udl;
  if (!u) return null;
  var priors = u.priorsUsed || {};
  var udlNarrative = auditText(u.overallNarrative);
  if (p.part === 'numbers') return /*#__PURE__*/React.createElement(NumbersGroup, {
    dim: "udl"
  }, /*#__PURE__*/React.createElement("div", {
    className: "mb-3 p-2 bg-slate-50 border border-slate-200 rounded text-xs text-slate-700"
  }, /*#__PURE__*/React.createElement("span", {
    className: "font-semibold"
  }, _alloW2T("alignment_report.ui.priors_used", "Priors used:"), " "), (priors.modalitiesPresent || []).length, " ", _alloW2T("alignment_report.ui.modalities", "modalities ("), (priors.modalitiesPresent || []).join(', ') || 'none', "), ", (priors.distinctTypes || []).length, " ", _alloW2T("alignment_report.ui.distinct_artifact_types_2", "distinct artifact types,"), " ", (priors.scaffoldCounts && priors.scaffoldCounts.sentenceFrames || 0) + (priors.scaffoldCounts && priors.scaffoldCounts.simplifiedTexts || 0) + (priors.scaffoldCounts && priors.scaffoldCounts.leveledGlossary || 0), " ", _alloW2T("alignment_report.ui.scaffolds", "scaffolds.")), /*#__PURE__*/React.createElement("div", {
    className: "text-xs text-slate-600 italic mt-2"
  }, auditText(u.notes)));
  return /*#__PURE__*/React.createElement(ComprehensiveSection, {
    id: "audit-udl",
    empty: !anyItems(u.representation, u.engagement, u.actionExpression, udlNarrative)
  },
  // Overall narrative
  udlNarrative && /*#__PURE__*/React.createElement("div", {
    className: "mb-3 p-3 bg-indigo-50 border border-indigo-200 rounded"
  }, /*#__PURE__*/React.createElement("div", {
    className: "text-xs font-semibold text-indigo-900 mb-1 flex items-center gap-2"
  }, /*#__PURE__*/React.createElement("span", {
    "aria-hidden": "true"
  }, "🤖"), " ", atr('ai_udl_synthesis', 'What the AI reviewer said')), /*#__PURE__*/React.createElement("p", {
    className: "text-sm text-indigo-900"
  }, udlNarrative)), /*#__PURE__*/React.createElement(UdlPillar, {
    pillar: u.representation,
    title: _alloW2T("alignment_report.ui.representation", "Representation"),
    icon: "👁️"
  }), /*#__PURE__*/React.createElement(UdlPillar, {
    pillar: u.engagement,
    title: _alloW2T("alignment_report.ui.engagement", "Engagement"),
    icon: "✨"
  }), /*#__PURE__*/React.createElement(UdlPillar, {
    pillar: u.actionExpression,
    title: _alloW2T("alignment_report.ui.action_expression", "Action & Expression"),
    icon: "✍️"
  }));
}
function AccuracySection(p) {
  var a = p.acc;
  if (!a) return null;
  var counts = a.accuracyRatingCounts || {
    high: 0,
    medium: 0,
    low: 0
  };
  var RATING_BADGE_CLASSES = {
    emerald: 'bg-emerald-100 text-emerald-800',
    rose: 'bg-rose-100 text-rose-800',
    amber: 'bg-amber-100 text-amber-800'
  };
  if (p.part === 'numbers') return /*#__PURE__*/React.createElement(NumbersGroup, {
    dim: "accuracy"
  }, /*#__PURE__*/React.createElement("div", {
    className: "grid grid-cols-2 md:grid-cols-4 gap-3 mb-4"
  }, /*#__PURE__*/React.createElement("div", {
    className: "p-3 bg-slate-50 rounded text-center"
  }, /*#__PURE__*/React.createElement("div", {
    className: "text-2xl font-bold text-slate-800"
  }, boundedReportCount(a.totalAnalyses, 0)), /*#__PURE__*/React.createElement("div", {
    className: "text-xs text-slate-600"
  }, _alloW2T("alignment_report.ui.analyses_run", "Analyses run"))), /*#__PURE__*/React.createElement("div", {
    className: "p-3 bg-emerald-50 rounded text-center border border-emerald-200"
  }, /*#__PURE__*/React.createElement("div", {
    className: "text-2xl font-bold text-emerald-800"
  }, boundedReportCount(a.totalVerifiedFacts, 0)), /*#__PURE__*/React.createElement("div", {
    className: "text-xs text-emerald-700"
  }, _alloW2T("alignment_report.ui.verified_facts", "Verified facts"))), /*#__PURE__*/React.createElement("div", {
    className: 'p-3 rounded text-center ' + ((a.totalDiscrepancies || 0) > 0 ? 'bg-rose-50 border border-rose-200' : 'bg-slate-50 border border-slate-200')
  }, /*#__PURE__*/React.createElement("div", {
    className: 'text-2xl font-bold ' + ((a.totalDiscrepancies || 0) > 0 ? 'text-rose-800' : 'text-slate-800')
  }, boundedReportCount(a.totalDiscrepancies, 0)), /*#__PURE__*/React.createElement("div", {
    className: 'text-xs ' + ((a.totalDiscrepancies || 0) > 0 ? 'text-rose-700' : 'text-slate-600')
  }, _alloW2T("alignment_report.ui.discrepancies", "Discrepancies"))), /*#__PURE__*/React.createElement("div", {
    className: "p-3 bg-slate-50 rounded text-center"
  }, /*#__PURE__*/React.createElement("div", {
    className: "text-2xl font-bold text-slate-800"
  }, boundedReportCount(counts.high, 0) + 'H/' + boundedReportCount(counts.medium, 0) + 'M/' + boundedReportCount(counts.low, 0) + 'L'), /*#__PURE__*/React.createElement("div", {
    className: "text-xs text-slate-600"
  }, _alloW2T("alignment_report.ui.rating_mix", "Rating mix")))),
  // Sample verifications
  a.sampleVerifications && a.sampleVerifications.length > 0 && /*#__PURE__*/React.createElement("details", {
    className: "mb-3 bg-slate-50 border border-slate-200 rounded p-3"
  }, /*#__PURE__*/React.createElement("summary", {
    className: "cursor-pointer min-h-11 flex items-center text-sm font-semibold text-slate-800 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-700"
  }, _alloW2T("alignment_report.ui.per_analysis_details", "Per-analysis details (") + a.sampleVerifications.length + ')'), /*#__PURE__*/React.createElement("ul", {
    className: "mt-2 space-y-2"
  }, a.sampleVerifications.map(function (s, i) {
    var ratingStr = auditText(s && s.rating);
    var ratingColor = ratingStr.toLowerCase().indexOf('high') >= 0 ? 'emerald' : ratingStr.toLowerCase().indexOf('low') >= 0 ? 'rose' : 'amber';
    var vCount = boundedReportCount(s && s.verifiedFactCount, 0);
    var dCount = boundedReportCount(s && s.discrepancyCount, 0);
    var reasonStr = auditText(s && s.reason);
    return /*#__PURE__*/React.createElement("li", {
      key: i,
      className: "p-2 bg-white border border-slate-200 rounded"
    }, /*#__PURE__*/React.createElement("div", {
      className: "flex items-center gap-2 mb-1"
    }, /*#__PURE__*/React.createElement("span", {
      className: 'text-xs font-bold uppercase px-2 py-0.5 rounded ' + RATING_BADGE_CLASSES[ratingColor]
    }, ratingStr || _alloW2T("alignment_report.ui.unknown_2", "Unknown")), /*#__PURE__*/React.createElement("span", {
      className: "text-xs text-slate-600"
    }, vCount + (" " + _alloW2T("alignment_report.ui.verified", "verified,") + " ") + dCount + ' discrepanc' + (dCount === 1 ? 'y' : 'ies'))), reasonStr && /*#__PURE__*/React.createElement("p", {
      className: "text-xs text-slate-700"
    }, reasonStr));
  }))), /*#__PURE__*/React.createElement("div", {
    className: "text-xs text-slate-600 italic"
  }, auditText(a.notes)));
  return /*#__PURE__*/React.createElement(ComprehensiveSection, {
    id: "audit-accuracy",
    empty: !anyItems(a.recommendations, a.llmReview)
  },
  // LLM review with claims to verify
  a.llmReview && /*#__PURE__*/React.createElement("div", {
    className: "p-3 bg-indigo-50 border border-indigo-200 rounded mb-3"
  }, /*#__PURE__*/React.createElement("div", {
    className: "text-xs font-semibold text-indigo-900 mb-2 flex items-center gap-2"
  }, /*#__PURE__*/React.createElement("span", {
    "aria-hidden": "true"
  }, "🤖"), " ", atr('ai_fact_checker', 'What the AI reviewer said')), auditText(a.llmReview.narrative) && /*#__PURE__*/React.createElement("p", {
    className: "text-sm text-indigo-900 mb-3"
  }, auditText(a.llmReview.narrative)), a.llmReview.claimsToVerify && a.llmReview.claimsToVerify.length > 0 && /*#__PURE__*/React.createElement("div", {
    className: "mb-3"
  }, /*#__PURE__*/React.createElement("div", {
    className: "text-xs font-semibold text-indigo-800 mb-1"
  }, _alloW2T("alignment_report.ui.specific_claims_to_double_check", "Specific claims to double-check:")), /*#__PURE__*/React.createElement("ul", {
    className: "list-disc ms-5 text-sm text-indigo-900 space-y-1"
  }, a.llmReview.claimsToVerify.map(function (c, i) {
    return /*#__PURE__*/React.createElement("li", {
      key: i,
      className: "italic"
    }, '\"' + auditText(c) + '\"');
  }))), a.llmReview.fixes && a.llmReview.fixes.length > 0 && /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    className: "text-xs font-semibold text-indigo-800 mb-1"
  }, _alloW2T("alignment_report.ui.suggested_improvements", "Suggested improvements:")), /*#__PURE__*/React.createElement("ul", {
    className: "list-disc ms-5 text-sm text-indigo-900 space-y-1"
  }, a.llmReview.fixes.map(function (f, i) {
    return /*#__PURE__*/React.createElement("li", {
      key: i
    }, auditText(f));
  })))),
  // Heuristic recommendations
  a.recommendations && a.recommendations.length > 0 && /*#__PURE__*/React.createElement("div", {
    className: "p-3 bg-amber-50 border border-amber-200 rounded mb-3"
  }, /*#__PURE__*/React.createElement("div", {
    className: "text-xs font-semibold text-amber-900 mb-1"
  }, atr('heuristic_recommendations', 'You could:')), /*#__PURE__*/React.createElement("ul", {
    className: "list-disc ms-5 text-sm text-amber-900 space-y-1"
  }, a.recommendations.map(function (r, i) {
    return /*#__PURE__*/React.createElement("li", {
      key: i
    }, auditText(r));
  }))));
}

// ─── DifferentiationSection ───────────────────────────────────────────
function DifferentiationSection(p) {
  var d = p.diff;
  if (!d) return null;
  var flags = d.flags || {};
  var labelMap = {
    primaryTextAvailable: 'Primary text available',
    primaryRoleConfirmed: 'Primary role confirmed',
    sameTextSupport: 'Same-text support',
    supplementalAdaptedText: 'Supplemental adapted text',
    leveledReadingText: 'Adapted text available (reported only)',
    multipleReadingLevels: 'Multiple adapted levels (reported only)',
    glossarySupport: 'Glossary',
    sentenceFrames: 'Sentence frames',
    visualOrganizer: 'Visual organizer',
    quizScaffold: 'Formative check',
    interactiveOrAdventure: 'Interactive / adventure',
    visualOrImage: 'Image / visual',
    audioPath: 'Audio narration'
  };
  var diffCoverage = boundedReportPercent(d.coverage);
  var diffPresent = boundedReportCount(d.presentCount, 0);
  var diffTotal = boundedReportCount(d.totalAccommodationTypes, 0);
  if (p.part === 'numbers') return /*#__PURE__*/React.createElement(NumbersGroup, {
    dim: "differentiation"
  }, /*#__PURE__*/React.createElement("div", {
    className: "grid grid-cols-2 md:grid-cols-4 gap-3 mb-4"
  }, /*#__PURE__*/React.createElement("div", {
    className: "p-3 bg-slate-50 rounded text-center"
  }, /*#__PURE__*/React.createElement("div", {
    className: "text-2xl font-bold text-slate-800"
  }, diffCoverage === null ? 'n/a' : diffCoverage + '%'), /*#__PURE__*/React.createElement("div", {
    className: "text-xs text-slate-600"
  }, _alloW2T("alignment_report.ui.access_path_coverage", "Access-path coverage"))), /*#__PURE__*/React.createElement("div", {
    className: "p-3 bg-slate-50 rounded text-center"
  }, /*#__PURE__*/React.createElement("div", {
    className: "text-2xl font-bold text-slate-800"
  }, diffPresent + '/' + diffTotal), /*#__PURE__*/React.createElement("div", {
    className: "text-xs text-slate-600"
  }, _alloW2T("alignment_report.ui.scored_access_paths", "Scored access paths"))), /*#__PURE__*/React.createElement("div", {
    className: "p-3 bg-emerald-50 rounded text-center border border-emerald-200"
  }, /*#__PURE__*/React.createElement("div", {
    className: "text-2xl font-bold text-emerald-800"
  }, diffPresent), /*#__PURE__*/React.createElement("div", {
    className: "text-xs text-emerald-700"
  }, _alloW2T("alignment_report.ui.present", "Present"))), /*#__PURE__*/React.createElement("div", {
    className: 'p-3 rounded text-center ' + (d.missing && d.missing.length > 0 ? 'bg-rose-50 border border-rose-200' : 'bg-slate-50 border border-slate-200')
  }, /*#__PURE__*/React.createElement("div", {
    className: 'text-2xl font-bold ' + (d.missing && d.missing.length > 0 ? 'text-rose-800' : 'text-slate-800')
  }, d.missing && d.missing.length || 0), /*#__PURE__*/React.createElement("div", {
    className: 'text-xs ' + (d.missing && d.missing.length > 0 ? 'text-rose-700' : 'text-slate-600')
  }, _alloW2T("alignment_report.ui.missing", "Missing")))), /*#__PURE__*/React.createElement("div", {
    className: "grid grid-cols-2 md:grid-cols-3 gap-1.5 mb-3"
  }, Object.keys(flags).map(function (k) {
    var on = flags[k];
    var lbl = Object.prototype.hasOwnProperty.call(labelMap, k) ? labelMap[k] : k;
    return /*#__PURE__*/React.createElement("div", {
      key: k,
      className: 'flex items-center gap-2 text-xs px-2 py-1.5 rounded border ' + (on ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-slate-50 border-slate-200 text-slate-600')
    }, /*#__PURE__*/React.createElement("span", {
      "aria-hidden": "true",
      className: "flex-shrink-0"
    }, on ? '✓' : '○'), /*#__PURE__*/React.createElement("span", {
      className: "min-w-0 break-words"
    }, lbl));
  })), d.textAccess && /*#__PURE__*/React.createElement("div", {
    className: "p-3 bg-blue-50 border border-blue-200 rounded mb-3"
  }, /*#__PURE__*/React.createElement("div", {
    className: "text-xs font-semibold text-blue-950 mb-1"
  }, _alloW2T("alignment_report.ui.primary_text_access_evidence", "Primary-text access evidence")), /*#__PURE__*/React.createElement("p", {
    className: "text-sm text-blue-950"
  }, auditText(d.textAccess.primaryNote) ? auditText(d.textAccess.primaryNote) : d.textAccess.hasPrimary ? _alloW2T("alignment_report.ui.a_designated_primary_text_is_present", "A designated primary text is present.") : d.textAccess.hasLegacySource ? _alloW2T("alignment_report.ui.an_analyzed_source_is_available_but", "An analyzed source is available, but its instructional role has not been confirmed.") : _alloW2T("alignment_report.ui.no_primary_text_is_identified_in", "No primary text is identified in this audit scope.")), /*#__PURE__*/React.createElement("p", {
    className: "mt-1 text-xs text-blue-900"
  }, _alloW2T("alignment_report.ui.supplemental_adapted", "Supplemental adapted:") + " " + (d.textAccess.supplementalArtifactIds || []).length + (" " + _alloW2T("alignment_report.ui.same_text_supported_primary", "· Same-text supported primary:") + " ") + (d.textAccess.supportedPrimaryArtifactIds || []).length + (" " + _alloW2T("alignment_report.ui.explicit_educator_authorized_replacement", "· Explicit educator-authorized replacement:") + " ") + (d.textAccess.authorizedModifiedArtifactIds || []).length + (" " + _alloW2T("alignment_report.ui.current_level_evidence", "· Current level evidence:") + " ") + (d.textAccess.primaryWithCurrentComplexityEvidenceIds || []).length + (" " + _alloW2T("alignment_report.ui.stale_level_evidence", "· Stale level evidence:") + " ") + (d.textAccess.stalePrimaryComplexityEvidenceIds || []).length)), /*#__PURE__*/React.createElement("div", {
    className: "text-xs text-slate-600 italic"
  }, auditText(d.notes)));
  return /*#__PURE__*/React.createElement(ComprehensiveSection, {
    id: "audit-differentiation",
    empty: !anyItems(d.recommendations, d.llmReview)
  }, d.llmReview && /*#__PURE__*/React.createElement("div", {
    className: "p-3 bg-indigo-50 border border-indigo-200 rounded mb-3"
  }, /*#__PURE__*/React.createElement("div", {
    className: "text-xs font-semibold text-indigo-900 mb-2 flex items-center gap-2"
  }, /*#__PURE__*/React.createElement("span", {
    "aria-hidden": "true"
  }, "🤖"), " ", atr('ai_udl_review', 'What the AI reviewer said')), auditText(d.llmReview.narrative) && /*#__PURE__*/React.createElement("p", {
    className: "text-sm text-indigo-900 mb-2"
  }, auditText(d.llmReview.narrative)), d.llmReview.priorityAdditions && d.llmReview.priorityAdditions.length > 0 && /*#__PURE__*/React.createElement("div", {
    className: "mb-2"
  }, /*#__PURE__*/React.createElement("div", {
    className: "text-xs font-semibold text-indigo-800 mb-1"
  }, _alloW2T("alignment_report.ui.priority_additions", "Priority additions:")), /*#__PURE__*/React.createElement("ul", {
    className: "list-disc ms-5 text-sm text-indigo-900 space-y-1"
  }, d.llmReview.priorityAdditions.map(function (r, i) {
    return /*#__PURE__*/React.createElement("li", {
      key: i
    }, auditText(r));
  }))), d.llmReview.qualityFlags && d.llmReview.qualityFlags.length > 0 && /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    className: "text-xs font-semibold text-indigo-800 mb-1"
  }, _alloW2T("alignment_report.ui.quality_flags", "Quality flags:")), /*#__PURE__*/React.createElement("ul", {
    className: "list-disc ms-5 text-sm text-indigo-900 space-y-1"
  }, d.llmReview.qualityFlags.map(function (r, i) {
    return /*#__PURE__*/React.createElement("li", {
      key: i
    }, auditText(r));
  })))), d.recommendations && d.recommendations.length > 0 && /*#__PURE__*/React.createElement("div", {
    className: "p-3 bg-amber-50 border border-amber-200 rounded mb-3"
  }, /*#__PURE__*/React.createElement("div", {
    className: "text-xs font-semibold text-amber-900 mb-1"
  }, atr('heuristic_recommendations', 'You could:')), /*#__PURE__*/React.createElement("ul", {
    className: "list-disc ms-5 text-sm text-amber-900 space-y-1"
  }, d.recommendations.map(function (r, i) {
    return /*#__PURE__*/React.createElement("li", {
      key: i
    }, auditText(r));
  }))));
}

// ─── CognitiveLoadSection ─────────────────────────────────────────────
function CognitiveLoadSection(p) {
  var c = p.load;
  if (!c) return null;
  var b = c.breakdown || {};
  var ratioNum = finiteReportNumber(c.ratio);
  var claimedMin = finiteReportNumber(c.claimedTotalMinutes);
  var estimatedMin = finiteReportNumber(c.estimatedTotalMinutes);
  var ratioTone = ratioNum === null ? 'slate' : ratioNum >= 0.5 && ratioNum <= 1.4 ? 'emerald' : 'amber';
  var ratioToneStyles = {
    slate: {
      card: 'bg-slate-50 border border-slate-200',
      value: 'text-slate-800',
      label: 'text-slate-700'
    },
    emerald: {
      card: 'bg-emerald-50 border border-emerald-200',
      value: 'text-emerald-800',
      label: 'text-emerald-700'
    },
    amber: {
      card: 'bg-amber-50 border border-amber-200',
      value: 'text-amber-800',
      label: 'text-amber-700'
    }
  }[ratioTone];
  if (p.part === 'numbers') return /*#__PURE__*/React.createElement(NumbersGroup, {
    dim: "cognitiveLoad"
  }, /*#__PURE__*/React.createElement("div", {
    className: "grid grid-cols-2 md:grid-cols-4 gap-3 mb-4"
  }, /*#__PURE__*/React.createElement("div", {
    className: "p-3 bg-slate-50 rounded text-center"
  }, /*#__PURE__*/React.createElement("div", {
    className: "text-2xl font-bold text-slate-800"
  }, claimedMin === null ? 'n/a' : claimedMin + 'm'), /*#__PURE__*/React.createElement("div", {
    className: "text-xs text-slate-600"
  }, _alloW2T("alignment_report.ui.claimed", "Claimed"))), /*#__PURE__*/React.createElement("div", {
    className: "p-3 bg-slate-50 rounded text-center"
  }, /*#__PURE__*/React.createElement("div", {
    className: "text-2xl font-bold text-slate-800"
  }, estimatedMin === null ? 'n/a' : estimatedMin + 'm'), /*#__PURE__*/React.createElement("div", {
    className: "text-xs text-slate-600"
  }, _alloW2T("alignment_report.ui.estimated", "Estimated"))), /*#__PURE__*/React.createElement("div", {
    className: 'p-3 rounded text-center ' + ratioToneStyles.card
  }, /*#__PURE__*/React.createElement("div", {
    className: 'text-2xl font-bold ' + ratioToneStyles.value
  }, ratioNum === null ? 'n/a' : ratioNum + 'x'), /*#__PURE__*/React.createElement("div", {
    className: 'text-xs ' + ratioToneStyles.label
  }, _alloW2T("alignment_report.ui.estimated_claimed", "Estimated / Claimed"))), /*#__PURE__*/React.createElement("div", {
    className: "p-3 bg-slate-50 rounded text-center"
  }, /*#__PURE__*/React.createElement("div", {
    className: "text-xs font-bold text-slate-800 leading-tight pt-1"
  }, (b.teaching > 0 ? 'T: ' + boundedReportCount(b.teaching, 0) + 'm · ' : '') + 'R: ' + boundedReportCount(b.reading, 0) + 'm · Q: ' + boundedReportCount(b.quiz, 0) + 'm · A: ' + boundedReportCount(b.activities, 0) + 'm'), /*#__PURE__*/React.createElement("div", {
    className: "text-xs text-slate-600 mt-1"
  }, _alloW2T("alignment_report.ui.reading_at", "Reading at") + " " + boundedReportCount(b.wpmAssumption, 0) + ' wpm'))),
  // Per-segment breakdown
  Array.isArray(c.perSegment) && c.perSegment.length > 0 && /*#__PURE__*/React.createElement("div", {
    className: "mb-3"
  }, /*#__PURE__*/React.createElement("div", {
    className: "text-xs font-semibold text-slate-700 mb-1"
  }, _alloW2T("alignment_report.ui.lesson_plan_segments", "Lesson plan segments:")), /*#__PURE__*/React.createElement("ul", {
    className: "space-y-0.5 text-sm text-slate-700"
  }, c.perSegment.map(function (s, i) {
    var segMin = finiteReportNumber(s && s.claimedMinutes);
    return /*#__PURE__*/React.createElement("li", {
      key: i,
      className: "flex items-center justify-between gap-2"
    }, /*#__PURE__*/React.createElement("span", null, auditText(s && s.label)), /*#__PURE__*/React.createElement("span", {
      className: 'font-mono text-xs ' + (segMin !== null ? 'text-slate-800' : 'text-slate-600 italic')
    }, segMin !== null ? segMin + ' min' : _alloW2T("alignment_report.ui.no_time_given", "(no time given)")));
  }))), /*#__PURE__*/React.createElement("div", {
    className: "text-xs text-slate-600 italic"
  }, auditText(c.notes)));
  return /*#__PURE__*/React.createElement(ComprehensiveSection, {
    id: "audit-cognitiveLoad",
    empty: !anyItems(c.recommendations, c.llmReview)
  }, c.llmReview && /*#__PURE__*/React.createElement("div", {
    className: "p-3 bg-indigo-50 border border-indigo-200 rounded mb-3"
  }, /*#__PURE__*/React.createElement("div", {
    className: "text-xs font-semibold text-indigo-900 mb-2 flex items-center gap-2"
  }, /*#__PURE__*/React.createElement("span", {
    "aria-hidden": "true"
  }, "🤖"), " ", atr('ai_pacing', 'What the AI reviewer said')), auditText(c.llmReview.narrative) && /*#__PURE__*/React.createElement("p", {
    className: "text-sm text-indigo-900 mb-2"
  }, auditText(c.llmReview.narrative)), c.llmReview.specificAdjustments && c.llmReview.specificAdjustments.length > 0 && /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    className: "text-xs font-semibold text-indigo-800 mb-1"
  }, _alloW2T("alignment_report.ui.specific_adjustments", "Specific adjustments:")), /*#__PURE__*/React.createElement("ul", {
    className: "list-disc ms-5 text-sm text-indigo-900 space-y-1"
  }, c.llmReview.specificAdjustments.map(function (r, i) {
    return /*#__PURE__*/React.createElement("li", {
      key: i
    }, auditText(r));
  })))), c.recommendations && c.recommendations.length > 0 && /*#__PURE__*/React.createElement("div", {
    className: "p-3 bg-amber-50 border border-amber-200 rounded mb-3"
  }, /*#__PURE__*/React.createElement("div", {
    className: "text-xs font-semibold text-amber-900 mb-1"
  }, atr('heuristic_recommendations', 'You could:')), /*#__PURE__*/React.createElement("ul", {
    className: "list-disc ms-5 text-sm text-amber-900 space-y-1"
  }, c.recommendations.map(function (r, i) {
    return /*#__PURE__*/React.createElement("li", {
      key: i
    }, auditText(r));
  }))));
}

// ─── CulturalResponsivenessSection ────────────────────────────────────
function CulturalResponsivenessSection(p) {
  var c = p.cr;
  if (!c) return null;
  var crNarrative = auditText(c.narrative);
  return /*#__PURE__*/React.createElement(ComprehensiveSection, {
    id: "audit-culturalResponsiveness",
    empty: !anyItems(crNarrative, c.strengths, c.gaps, c.additions)
  }, crNarrative && /*#__PURE__*/React.createElement("p", {
    className: "text-sm text-slate-800 mb-3 leading-relaxed"
  }, crNarrative),
  // Strengths
  Array.isArray(c.strengths) && c.strengths.length > 0 && /*#__PURE__*/React.createElement("div", {
    className: "p-3 bg-emerald-50 border border-emerald-200 rounded mb-2"
  }, /*#__PURE__*/React.createElement("div", {
    className: "text-xs font-semibold text-emerald-900 mb-1"
  }, _alloW2T("alignment_report.ui.strengths", "Strengths:")), /*#__PURE__*/React.createElement("ul", {
    className: "list-disc ms-5 text-sm text-emerald-900 space-y-1"
  }, c.strengths.map(function (r, i) {
    return /*#__PURE__*/React.createElement("li", {
      key: i
    }, auditText(r));
  }))),
  // Gaps
  Array.isArray(c.gaps) && c.gaps.length > 0 && /*#__PURE__*/React.createElement("div", {
    className: "p-3 bg-amber-50 border border-amber-200 rounded mb-2"
  }, /*#__PURE__*/React.createElement("div", {
    className: "text-xs font-semibold text-amber-900 mb-1"
  }, _alloW2T("alignment_report.ui.gaps_2", "Gaps:")), /*#__PURE__*/React.createElement("ul", {
    className: "list-disc ms-5 text-sm text-amber-900 space-y-1"
  }, c.gaps.map(function (r, i) {
    return /*#__PURE__*/React.createElement("li", {
      key: i
    }, auditText(r));
  }))),
  // Additions (the actionable list)
  Array.isArray(c.additions) && c.additions.length > 0 && /*#__PURE__*/React.createElement("div", {
    className: "p-3 bg-indigo-50 border border-indigo-200 rounded mb-2"
  }, /*#__PURE__*/React.createElement("div", {
    className: "text-xs font-semibold text-indigo-900 mb-1"
  }, _alloW2T("alignment_report.ui.suggested_additions", "Suggested additions:")), /*#__PURE__*/React.createElement("ul", {
    className: "list-disc ms-5 text-sm text-indigo-900 space-y-1"
  }, c.additions.map(function (r, i) {
    return /*#__PURE__*/React.createElement("li", {
      key: i
    }, auditText(r));
  }))), /*#__PURE__*/React.createElement("p", {
    className: "m-0 mt-2 text-xs text-slate-600"
  }, atr('representation_note', 'This is the AI’s opinion. Use it as a starting point for your own.')));
}
var ALL_DIMENSIONS_FOR_RENDER = ['standards', 'vocabulary', 'engagement', 'accessibility', 'udl', 'accuracy', 'differentiation', 'cognitiveLoad', 'culturalResponsiveness'];

// ─── ExecutiveSummary helpers ─────────────────────────────────────────
// Pull and rank the top recommendations across all dimensions so a teacher
// sees "what to fix" at the top of the report without scrolling through
// nine separate dimension cards.
function extractTopRecommendations(comprehensive, n) {
  var all = [];
  if (!comprehensive) return all;
  // Priority 0: blocking issues from readiness-score roll-up (Not Aligned dimensions)
  var overall = comprehensive.overall;
  // Reverse-lookup: blocking issues store dimension as a label string ("Content accessibility")
  // — map back to keys ('accessibility') so links resolve.
  var labelToKey = {
    'Standards alignment': 'standards',
    'Vocabulary fit': 'vocabulary',
    'Engagement variety': 'engagement',
    'Content accessibility': 'accessibility',
    'UDL principles': 'udl',
    'Content accuracy': 'accuracy',
    'Differentiation coverage': 'differentiation',
    'Cognitive load / pacing': 'cognitiveLoad',
    'Cultural responsiveness': 'culturalResponsiveness'
  };
  if (overall && Array.isArray(overall.blockingIssues)) {
    overall.blockingIssues.forEach(function (b) {
      var issueText = auditText(b && b.issue);
      if (!issueText) return;
      var dimLabelStr = auditText(b && b.dimension) || 'Critical';
      var blockedKey = Object.prototype.hasOwnProperty.call(labelToKey, dimLabelStr) ? labelToKey[dimLabelStr] : null;
      all.push({
        priority: 0,
        dimension: blockedKey ? dimLabel(blockedKey) : dimLabelStr,
        dimensionKey: blockedKey,
        text: issueText
      });
    });
  }
  ALL_DIMENSIONS_FOR_RENDER.forEach(function (dim) {
    var d = comprehensive[dim];
    if (!d || d.computeFailed || d.notApplicable || d.status === 'Aligned') return;
    var priority = d.status === 'Not Aligned' ? 1 : 2;
    var label = dimLabel(dim);
    if (Array.isArray(d.recommendations)) d.recommendations.forEach(function (r) {
      var recTxt = auditText(r);
      if (recTxt) all.push({
        priority: priority,
        dimension: label,
        dimensionKey: dim,
        text: recTxt
      });
    });
    if (d.llmReview) {
      if (Array.isArray(d.llmReview.fixes)) d.llmReview.fixes.forEach(function (r) {
        var recTxt = auditText(r);
        if (recTxt) all.push({
          priority: priority,
          dimension: label,
          dimensionKey: dim,
          text: recTxt
        });
      });
      if (Array.isArray(d.llmReview.formatGaps)) d.llmReview.formatGaps.forEach(function (r) {
        var recTxt = auditText(r);
        if (recTxt) all.push({
          priority: priority,
          dimension: label,
          dimensionKey: dim,
          text: recTxt
        });
      });
      if (Array.isArray(d.llmReview.recommendations)) d.llmReview.recommendations.forEach(function (r) {
        var recTxt = auditText(r);
        if (recTxt) all.push({
          priority: priority + 0.5,
          dimension: label,
          dimensionKey: dim,
          text: 'Add Tier 2 word: "' + recTxt + '"'
        });
      });
      // Plan R+ new-dimension fields
      if (Array.isArray(d.llmReview.priorityAdditions)) d.llmReview.priorityAdditions.forEach(function (r) {
        var recTxt = auditText(r);
        if (recTxt) all.push({
          priority: priority,
          dimension: label,
          dimensionKey: dim,
          text: recTxt
        });
      });
      if (Array.isArray(d.llmReview.specificAdjustments)) d.llmReview.specificAdjustments.forEach(function (r) {
        var recTxt = auditText(r);
        if (recTxt) all.push({
          priority: priority,
          dimension: label,
          dimensionKey: dim,
          text: recTxt
        });
      });
    }
    // Cultural responsiveness stores additions at the dimension top level (not under llmReview)
    if (dim === 'culturalResponsiveness' && Array.isArray(d.additions)) d.additions.forEach(function (r) {
      var recTxt = auditText(r);
      if (recTxt) all.push({
        priority: priority,
        dimension: label,
        dimensionKey: dim,
        text: recTxt
      });
    });
  });
  // UDL pillar recommendations — all anchor to the single UDL card
  if (comprehensive.udl && !comprehensive.udl.computeFailed) {
    ['representation', 'engagement', 'actionExpression'].forEach(function (pillar) {
      var p = comprehensive.udl[pillar];
      var recText = auditText(p && p.recommendation);
      if (p && recText && p.status !== 'Aligned') {
        all.push({
          priority: p.status === 'Not Aligned' ? 1 : 2,
          dimension: dimLabel('udl'),
          dimensionKey: 'udl',
          text: recText
        });
      }
    });
  }
  all.sort(function (a, b) {
    return a.priority - b.priority;
  });
  var seenRecommendations = new Set();
  var uniqueRecommendations = all.filter(function (item) {
    var normalizedText = String(item.text || '').replace(/\s+/g, ' ').trim().toLowerCase();
    var key = String(item.dimensionKey || item.dimension || '') + '|' + normalizedText;
    if (!normalizedText || seenRecommendations.has(key)) return false;
    seenRecommendations.add(key);
    return true;
  });
  // One check with many suggestions should not push the others off the short list.
  var shown = Object.create(null);
  var leads = [],
    others = [];
  uniqueRecommendations.forEach(function (item) {
    var key = String(item.dimensionKey || item.dimension || '');
    (shown[key] ? others : leads).push(item);
    shown[key] = true;
  });
  return leads.concat(others).slice(0, typeof n === 'number' ? n : 4);
}
var AUDIT_CARD_CLASS = 'bg-white p-5 rounded-2xl border border-slate-300 shadow-sm';
// Saved audits keep the dispatcher's own label; the report says it plainly.
function auditHeadline(overall, score, evaluated) {
  if (score === null || !evaluated) return atr('not_enough_artifacts', 'Not enough to check yet');
  var blocked = Array.isArray(overall.blockingIssues) && overall.blockingIssues.length > 0;
  var status = typeof overall.status === 'string' ? overall.status : '';
  if (blocked || status === 'Revise') return atr('headline_revise', 'Fix these before teaching');
  if (status === 'Incomplete' || overall.incomplete) return atr('headline_incomplete', 'Some checks are missing');
  if (status === 'Pass' || !status && score >= 90) return atr('headline_pass', 'Ready to teach');
  if (status === 'Pass with notes' || !status && score >= 70) return atr('headline_notes', 'Ready to teach, with small fixes');
  return atr('headline_revise', 'Fix these before teaching');
}
// Open a check's fold, then go to it.
function openAuditCheck(ev, key) {
  var el = typeof document !== 'undefined' ? document.getElementById('audit-' + key) : null;
  if (!el) return;
  if (ev && typeof ev.preventDefault === 'function') ev.preventDefault();
  var fold = typeof el.closest === 'function' ? el.closest('details') : null;
  if (fold) fold.open = true;
  var reduceMotion = !!document.querySelector('.reduce-motion') || !!(typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  if (typeof el.scrollIntoView === 'function') el.scrollIntoView({
    behavior: reduceMotion ? 'auto' : 'smooth',
    block: 'start'
  });
  if (typeof el.focus === 'function') el.focus({
    preventScroll: true
  });
}
function ExecutiveSummary(p) {
  var _copyState = typeof React !== 'undefined' && typeof React.useState === 'function' ? React.useState('') : ['', function () {}];
  var copyStatus = _copyState[0],
    setCopyStatus = _copyState[1];
  var copyTimerRef = typeof React !== 'undefined' && typeof React.useRef === 'function' ? React.useRef(null) : {
    current: null
  };
  var mountedRef = typeof React !== 'undefined' && typeof React.useRef === 'function' ? React.useRef(true) : {
    current: true
  };
  if (typeof React !== 'undefined' && typeof React.useEffect === 'function') {
    React.useEffect(function () {
      mountedRef.current = true;
      return function () {
        mountedRef.current = false;
        if (copyTimerRef.current) {
          clearTimeout(copyTimerRef.current);
          copyTimerRef.current = null;
        }
      };
    }, []);
    React.useEffect(function () {
      setCopyStatus('');
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
        copyTimerRef.current = null;
      }
    }, [p && p.resourceKey]);
  }
  var c = p.comp;
  var t = typeof p.t === 'function' ? p.t : function () {
    return 'Lesson audit summary';
  };
  var standardsReportCount = p.standardsReportCount || 0;
  var onApplyFixes = p.onApplyFixes;
  var generatedAt = c && c.auditMetadata && c.auditMetadata.generatedAt;
  var generatedDateLabel = null;
  if (generatedAt) {
    var generatedDate = new Date(generatedAt);
    if (!isNaN(generatedDate.getTime())) {
      generatedDateLabel = generatedDate.toLocaleString();
    }
  }
  if (!c) return null;
  var overall = c.overall || {};
  var certifiedScore = boundedReportPercent(overall.score);
  var score = certifiedScore !== null ? certifiedScore : boundedReportPercent(overall.provisionalScore);
  var scoreIsProvisional = certifiedScore === null && score !== null;
  var dimTotal = boundedReportCount(overall.totalDimensions, ALL_DIMENSIONS_FOR_RENDER.length);
  var dimApplicable = boundedReportCount(overall.dimensionsApplicable, dimTotal, dimTotal);
  var dimEvaluated = boundedReportCount(overall.dimensionsEvaluated, 0, dimApplicable);
  var failedDims = ALL_DIMENSIONS_FOR_RENDER.filter(function (d) {
    return c[d] && c[d].computeFailed;
  });
  var allRecs = extractTopRecommendations(c, 500);
  var topRecs = allRecs.slice(0, 4);
  var firstFixes = allRecs.slice(0, 3);
  var headline = auditHeadline(overall, score, dimEvaluated);
  var ringColor = overall.blockingIssues && overall.blockingIssues.length > 0 ? '#dc2626' : scoreIsProvisional || score === null ? '#94a3b8' : score >= 90 ? '#059669' : score >= 70 ? '#65a30d' : score >= 50 ? '#d97706' : '#dc2626';
  var textDoor = typeof window !== 'undefined' && typeof window.__alloAiSetupDoorway === 'function' ? window.__alloAiSetupDoorway('text', t) : null;
  var aiBusyOrBlocked = !!p.isProcessing || _arHardAiBlocked() || !!(textDoor && textDoor.disabled);
  var buildAdminSummaryText = function () {
    var lines = [];
    lines.push('AlloFlow Lesson Audit Summary');
    lines.push(score !== null && dimEvaluated > 0 ? 'Score: ' + score + '/100' + (scoreIsProvisional ? ' (so far)' : '') + '. ' + headline : headline);
    lines.push(dimEvaluated + ' of ' + dimApplicable + ' checks done' + (standardsReportCount > 0 ? ' · ' + standardsReportCount + (standardsReportCount === 1 ? ' standard' : ' standards') : ''));
    if (failedDims.length > 0) lines.push('Did not run: ' + failedDims.map(dimLabel).join(', '));
    lines.push('The checks:');
    ALL_DIMENSIONS_FOR_RENDER.forEach(function (d) {
      var kind = checkKind(c[d]);
      var sentence = checkSentence(d, c[d], kind);
      lines.push('  - ' + dimLabel(d) + ': ' + checkWord(kind) + (sentence ? '. ' + sentence : ''));
    });
    if (topRecs.length > 0) {
      lines.push('What to fix first:');
      topRecs.forEach(function (r, idx) {
        lines.push('  ' + (idx + 1) + '. ' + r.text + ' (' + r.dimension + ')');
      });
    }
    return lines.join('\n');
  };
  var handleCopyAdminSummary = function () {
    var summary = buildAdminSummaryText();
    var onCopied = function () {
      if (!mountedRef.current) return;
      var msg = atr('summary_copied', 'Summary copied.');
      setCopyStatus(msg);
      _arAnnounce(p, msg);
      _arToast(p, msg, 'success');
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(function () {
        copyTimerRef.current = null;
        if (mountedRef.current) setCopyStatus('');
      }, 2500);
    };
    var onCopyFail = function () {
      if (mountedRef.current) setCopyStatus(atr('summary_copy_failed', 'Could not copy summary.'));
    };
    _arCopyPlainText(summary, onCopied, onCopyFail);
  };
  var briefText = alignmentBuildBriefText(c, {
    title: p.reportTitle,
    standardsReportCount: standardsReportCount,
    topRecs: extractTopRecommendations(c, 12)
  });
  var handleBriefStatusChange = function (msg) {
    if (!mountedRef.current) return;
    setCopyStatus(msg);
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    copyTimerRef.current = setTimeout(function () {
      copyTimerRef.current = null;
      if (mountedRef.current) setCopyStatus('');
    }, 2500);
  };
  var handlePrintAuditSummary = function () {
    if (typeof window === 'undefined') return;
    var esc = function (v) {
      return String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    };
    var sanitizeHtml = function (rawHtml) {
      var s = String(rawHtml == null ? '' : rawHtml);
      if (!s) return '';
      if (typeof window !== 'undefined' && typeof window.sanitizeHtml === 'function') {
        try {
          return String(window.sanitizeHtml(s) || '');
        } catch (_) {}
      }
      if (typeof DOMParser !== 'undefined') {
        try {
          var doc = new DOMParser().parseFromString('<!DOCTYPE html><body>' + s + '</body>', 'text/html');
          doc.body.querySelectorAll('script,style,iframe,frame,frameset,object,embed,form,link,meta,base,noscript,template,svg,math,foreignObject').forEach(function (node) {
            node.remove();
          });
          doc.body.querySelectorAll('*').forEach(function (el) {
            Array.from(el.attributes || []).forEach(function (attr) {
              var name = attr.name.toLowerCase();
              var compact = String(attr.value || '').replace(/[\u0000-\u0020\u007f-\u00a0]+/g, '').toLowerCase();
              if (name.startsWith('on') || name === 'srcdoc' || name === 'srcset' || name === 'autofocus' || name === 'formaction' || name === 'action') {
                el.removeAttribute(attr.name);
              } else if (/^(?:href|xlink:href|src|action|formaction|data|poster|background|cite|lowsrc|dynsrc)$/.test(name) && /^(?:javascript|vbscript|data):/.test(compact)) {
                el.removeAttribute(attr.name);
              } else if (name === 'style' && /(?:@import|expression\s*\(|javascript:|vbscript:|url\s*\()/i.test(String(attr.value || ''))) {
                el.removeAttribute(attr.name);
              }
            });
          });
          return doc.body.innerHTML;
        } catch (_) {}
      }
      return esc(s);
    };
    var reportLang = resolveAuditLanguageTag(c);
    var safeLang = reportLang && reportLang !== 'und' ? reportLang : 'en';
    var summaryRaw = buildAdminSummaryText();
    var langPrimary = String(reportLang || '').toLowerCase().split('-')[0];
    var isPrintRtl = ['ar', 'he', 'iw', 'fa', 'ur', 'ps', 'yi', 'dv', 'sd', 'ug', 'ku', 'ckb'].indexOf(langPrimary) !== -1 || /[\u0590-\u08FF]/.test(summaryRaw);
    var summaryHtml = summaryRaw.split('\n').map(function (line) {
      return '<p dir="auto" style="margin:4px 0">' + esc(line) + '</p>';
    }).join('');
    var docHtml = '<!doctype html><html lang="' + esc(safeLang) + '" dir="' + (isPrintRtl ? 'rtl' : 'ltr') + '"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; base-uri \'none\'; form-action \'none\'; object-src \'none\'; connect-src \'none\';"><meta name="referrer" content="no-referrer"><title>Lesson Audit Summary</title><style>:root{color-scheme:light;-webkit-print-color-adjust:exact;print-color-adjust:exact}@page{margin:14mm}body{font-family:system-ui,-apple-system,sans-serif;max-width:800px;margin:0 auto;padding:24px;color:#0f172a;background:#ffffff;line-height:1.5}h1{font-size:20px;border-bottom:2px solid #4f46e5;padding-bottom:8px}</style></head><body><main><h1>Lesson Audit Summary</h1>' + sanitizeHtml(summaryHtml) + '</main></body></html>';
    var popup = typeof window.open === 'function' ? window.open('', '_blank', 'width=850,height=700') : null;
    if (popup) {
      try {
        popup.opener = null;
      } catch (_) {}
      popup.document.write('<!doctype html><html lang="' + esc(safeLang) + '" dir="' + (isPrintRtl ? 'rtl' : 'ltr') + '">' + '<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' + '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; base-uri \'none\'; form-action \'none\'; object-src \'none\'; connect-src \'none\';">' + '<meta name="referrer" content="no-referrer"><title>Lesson Audit Summary</title>' + '<style>:root{color-scheme:light;-webkit-print-color-adjust:exact;print-color-adjust:exact}@page{margin:14mm}body{font-family:system-ui,-apple-system,sans-serif;max-width:800px;margin:0 auto;padding:24px;color:#0f172a;background:#ffffff;line-height:1.5}h1{font-size:20px;border-bottom:2px solid #4f46e5;padding-bottom:8px}</style>' + '</head><body><main><h1>Lesson Audit Summary</h1>' + sanitizeHtml(summaryHtml) + '</main></body></html>');
      popup.document.close();
      try {
        popup.focus();
        popup.print();
      } catch (_) {}
      return;
    }
    try {
      var frame = document.createElement('iframe');
      frame.setAttribute('aria-hidden', 'true');
      frame.style.cssText = 'position:fixed;width:0;height:0;border:0;opacity:0;pointer-events:none';
      frame.srcdoc = docHtml;
      document.body.appendChild(frame);
      frame.onload = function () {
        try {
          frame.contentWindow.focus();
          frame.contentWindow.print();
        } catch (_) {}
        setTimeout(function () {
          try {
            if (frame.parentNode) frame.parentNode.removeChild(frame);
          } catch (_) {}
        }, 2000);
      };
    } catch (_) {
      if (canDownloadAuditHtml) {
        var b = new Blob([docHtml], {
          type: 'text/html;charset=utf-8'
        });
        var u = URL.createObjectURL(b);
        var a = document.createElement('a');
        a.href = u;
        a.download = 'lesson_audit_summary.html';
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(function () {
          try {
            URL.revokeObjectURL(u);
          } catch (_) {}
        }, 1500);
      }
    }
  };
  var canDownloadAuditHtml = typeof document !== 'undefined' && typeof document.createElement === 'function' && typeof Blob === 'function' && typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function';
  var handleDownloadAuditHtml = function () {
    if (!canDownloadAuditHtml) return;
    try {
      var activeReadingTheme = 'default';
      try {
        var rootEl = typeof document !== 'undefined' ? document.documentElement : null;
        var bodyEl = typeof document !== 'undefined' ? document.body : null;
        var rt = typeof window !== 'undefined' && window.__alloActiveReadingTheme && window.__alloActiveReadingTheme() || (rootEl && rootEl.getAttribute ? rootEl.getAttribute('data-reading-theme') : '');
        if (rt && rt !== 'default') activeReadingTheme = rt;else if (rootEl && rootEl.classList.contains('theme-contrast') || bodyEl && bodyEl.classList.contains('theme-contrast')) activeReadingTheme = 'highContrast';else if (rootEl && (rootEl.classList.contains('theme-dark') || rootEl.classList.contains('dark')) || bodyEl && (bodyEl.classList.contains('theme-dark') || bodyEl.classList.contains('dark'))) activeReadingTheme = 'dark';
      } catch (_) {}
      var html = alignmentBuildReportHtml(c, {
        standardsReportCount: standardsReportCount,
        topRecs: topRecs,
        summaryLines: buildAdminSummaryText().split('\n'),
        readingTheme: activeReadingTheme
      });
      var blob = new Blob([html], {
        type: 'text/html;charset=utf-8'
      });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = 'lesson_audit.html';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(function () {
        try {
          URL.revokeObjectURL(url);
        } catch (_) {}
      }, 1000);
      if (mountedRef.current) {
        setCopyStatus(atr('html_downloaded', 'Report downloaded.'));
        if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
        copyTimerRef.current = setTimeout(function () {
          copyTimerRef.current = null;
          if (mountedRef.current) setCopyStatus('');
        }, 2500);
      }
    } catch (_) {}
  };
  var closeMenu = function (ev) {
    var menu = ev && ev.currentTarget && ev.currentTarget.closest ? ev.currentTarget.closest('details') : null;
    if (menu) menu.open = false;
    return menu;
  };
  var shareItem = function (label, handler, props) {
    return /*#__PURE__*/React.createElement("button", _extends({
      type: "button"
    }, props, {
      onClick: function (ev) {
        closeMenu(ev);
        handler();
      },
      className: "w-full min-h-11 px-3 py-2 rounded-lg border border-transparent bg-white hover:bg-slate-100 text-slate-800 text-sm font-semibold text-start disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-700"
    }), label);
  };
  var plainButton = 'min-h-11 px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed print:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-700 focus-visible:ring-offset-2';
  var scored = score !== null && dimEvaluated > 0;
  var hasFixCard = firstFixes.length > 0 || typeof onApplyFixes === 'function' && (p.hasFixes || dimEvaluated > 0);
  return /*#__PURE__*/React.createElement("div", {
    className: "space-y-4",
    role: "region",
    "aria-label": t("a11y.curriculum_audit_summary")
  }, /*#__PURE__*/React.createElement("div", {
    className: AUDIT_CARD_CLASS + ' flex items-center gap-5 flex-wrap',
    "data-audit-top": "true"
  }, scored && /*#__PURE__*/React.createElement("div", {
    className: "relative flex-shrink-0 text-slate-900",
    style: {
      width: '88px',
      height: '88px'
    }
  }, /*#__PURE__*/React.createElement("span", {
    className: "sr-only"
  }, (scoreIsProvisional ? atr('score_so_far_spoken', 'Score so far: {score} out of 100.', {
    score: score
  }) : atr('score_spoken', 'Score: {score} out of 100.', {
    score: score
  })) + ' '), /*#__PURE__*/React.createElement("svg", {
    viewBox: "0 0 88 88",
    style: {
      width: '88px',
      height: '88px'
    },
    "aria-hidden": "true"
  }, /*#__PURE__*/React.createElement("circle", {
    cx: 44,
    cy: 44,
    r: 38,
    fill: "none",
    stroke: "currentColor",
    strokeOpacity: 0.15,
    strokeWidth: 8
  }), /*#__PURE__*/React.createElement("circle", {
    cx: 44,
    cy: 44,
    r: 38,
    fill: "none",
    stroke: ringColor,
    strokeWidth: 8,
    strokeDasharray: (Math.PI * 2 * 38).toFixed(2),
    strokeDashoffset: (Math.PI * 2 * 38 * (1 - score / 100)).toFixed(2),
    strokeLinecap: "round",
    transform: "rotate(-90 44 44)"
  }), /*#__PURE__*/React.createElement("text", {
    x: 44,
    y: 53,
    textAnchor: "middle",
    fontSize: 26,
    fontWeight: 800,
    fill: "currentColor",
    fontFamily: "system-ui, sans-serif"
  }, score))), /*#__PURE__*/React.createElement("div", {
    className: "flex-1",
    style: {
      minWidth: 'min(100%, 15rem)'
    }
  }, /*#__PURE__*/React.createElement("h2", {
    className: "text-xl font-bold text-slate-900 m-0"
  }, headline), !scored && /*#__PURE__*/React.createElement("p", {
    className: "m-0 mt-1 text-sm text-slate-700"
  }, atr('not_enough_artifacts_body', 'Make a few resources first, such as a reading, a quiz or a glossary. Then run the audit.')), /*#__PURE__*/React.createElement(AuditChangeNote, {
    earlier: p.earlier,
    onSwitchAudit: p.onSwitchAudit,
    isProcessing: p.isProcessing
  }), /*#__PURE__*/React.createElement("p", {
    className: "m-0 mt-1 text-xs text-slate-600"
  }, atr('checks_done', '{n} of {m} checks done', {
    n: dimEvaluated,
    m: dimApplicable
  }), scored && scoreIsProvisional ? ' · ' + atr('score_so_far', 'the score may change when the rest are done') : '', generatedDateLabel ? /*#__PURE__*/React.createElement(React.Fragment, null, " · ", /*#__PURE__*/React.createElement("time", {
    dateTime: generatedAt
  }, generatedDateLabel)) : null)), /*#__PURE__*/React.createElement("div", {
    className: "flex flex-col items-start gap-1 print:hidden"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex flex-wrap items-center gap-2"
  }, /*#__PURE__*/React.createElement(CopyAlignmentBriefButton, {
    briefText: briefText,
    resourceKey: p.resourceKey,
    addToast: p.addToast,
    announceToSR: p.announceToSR,
    onStatusChange: handleBriefStatusChange
  }), /*#__PURE__*/React.createElement("details", {
    className: "relative",
    "data-audit-share": "true",
    onKeyDown: function (ev) {
      if (ev.key !== 'Escape' || !ev.currentTarget.open) return;
      ev.currentTarget.open = false;
      var top = ev.currentTarget.querySelector('summary');
      if (top) top.focus();
    },
    onBlur: function (ev) {
      var to = ev.relatedTarget;
      if (to && !ev.currentTarget.contains(to) && !to.contains(ev.currentTarget)) ev.currentTarget.open = false;
    }
  }, /*#__PURE__*/React.createElement("summary", {
    className: plainButton + ' cursor-pointer list-none inline-flex items-center gap-2'
  }, atr('share_or_print', 'Share or print'), " ", /*#__PURE__*/React.createElement("span", {
    "aria-hidden": "true"
  }, "▾")), /*#__PURE__*/React.createElement("div", {
    className: "allo-audit-menu absolute z-20 mt-1 w-56 p-1 rounded-xl border border-slate-300 bg-white shadow-lg"
  }, shareItem(atr('copy_admin_summary', 'Copy a summary'), handleCopyAdminSummary, {
    'data-alignment-copy-summary': 'true'
  }), shareItem(atr('print_summary', 'Print a summary'), handlePrintAuditSummary, {
    'data-alignment-print-report': 'true'
  }), shareItem(atr('download_report', 'Download as a web page'), handleDownloadAuditHtml, {
    'data-alignment-download-html': 'true',
    disabled: !canDownloadAuditHtml
  })))), /*#__PURE__*/React.createElement("span", {
    role: "status",
    "aria-live": "polite",
    className: "text-xs font-semibold text-emerald-800"
  }, copyStatus))), hasFixCard && /*#__PURE__*/React.createElement("div", {
    className: AUDIT_CARD_CLASS,
    "data-audit-fix-first": "true"
  }, /*#__PURE__*/React.createElement("h2", {
    className: "text-lg font-bold text-slate-900 m-0 mb-2"
  }, firstFixes.length === 0 ? atr('nothing_to_fix', 'Nothing to fix') : overall.status === 'Pass' ? atr('make_it_better', 'What could be better') : atr('fix_first', 'What to fix first')), firstFixes.length > 0 && /*#__PURE__*/React.createElement("ol", {
    className: "list-none m-0 p-0"
  }, firstFixes.map(function (r, i) {
    var area = auditText(r.dimension);
    return /*#__PURE__*/React.createElement("li", {
      key: i,
      className: 'flex items-start gap-3 py-2 text-slate-900' + (i > 0 ? ' border-t border-slate-200' : '')
    }, /*#__PURE__*/React.createElement("span", {
      "aria-hidden": "true",
      className: "flex-shrink-0 w-7 h-7 rounded-full bg-indigo-100 text-indigo-900 text-sm font-bold inline-flex items-center justify-center"
    }, i + 1), /*#__PURE__*/React.createElement("div", {
      className: "flex-1 min-w-0 text-base leading-snug"
    }, /*#__PURE__*/React.createElement("span", {
      className: "block"
    }, auditText(r.text)), r.dimensionKey ? /*#__PURE__*/React.createElement("a", {
      href: '#audit-' + r.dimensionKey,
      onClick: function (ev) {
        openAuditCheck(ev, r.dimensionKey);
      },
      className: "allo-audit-link min-h-11 inline-flex items-center text-sm text-indigo-700 underline rounded print:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-700"
    }, area) : /*#__PURE__*/React.createElement("span", {
      className: "block mt-1 text-sm text-slate-600"
    }, area)));
  })), firstFixes.length === 0 && /*#__PURE__*/React.createElement("p", {
    className: "m-0 text-sm text-slate-700"
  }, atr('nothing_to_fix_body', 'No check needs work. The reviewers may still have ideas you can look at.')), allRecs.length > firstFixes.length && /*#__PURE__*/React.createElement("p", {
    className: "m-0 mt-1 text-sm text-slate-600"
  }, atr('more_ideas', 'There are more ideas in the checks below.')), /*#__PURE__*/React.createElement("div", {
    className: "flex flex-wrap gap-2.5 mt-3 print:hidden"
  }, typeof onApplyFixes === 'function' && (topRecs.length > 0 || dimEvaluated > 0) && (firstFixes.length > 0 ? /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: onApplyFixes,
    disabled: aiBusyOrBlocked,
    className: "min-h-11 px-5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed text-white text-base font-bold shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-700 focus-visible:ring-offset-2",
    title: textDoor && textDoor.title || atr('apply_fixes_tip', 'See the fixes and choose which ones to make')
  }, atr('apply_fixes', 'Fix these for me')) : /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: onApplyFixes,
    disabled: aiBusyOrBlocked,
    className: plainButton,
    title: textDoor && textDoor.title || undefined
  }, atr('see_suggestions', 'See suggestions'))), p.hasFixes && typeof onApplyFixes === 'function' && /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-audit-see-changes": "true",
    onClick: function () {
      onApplyFixes('changes');
    },
    className: plainButton
  }, atr('see_changes', 'What changed')),
  // The audit's gaps seed a short quiz students take before the lesson.
  typeof p.onGeneratePreCheck === 'function' && topRecs.length > 0 && /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: function () {
      p.onGeneratePreCheck(topRecs);
    },
    disabled: aiBusyOrBlocked,
    className: plainButton,
    title: textDoor && textDoor.title || atr('precheck_tip', 'Make a short quiz that checks what students need to know before this lesson.')
  }, atr('precheck_from_gaps', 'Make a pre-check quiz')))));
}
function formatCoverageMetric(numerator, denominator, percent, unitLabel) {
  var safeDenominator = boundedReportCount(denominator, null);
  if (safeDenominator === null || safeDenominator <= 0) return 'N/A — no eligible ' + unitLabel;
  var safeNumerator = boundedReportCount(numerator, null, safeDenominator);
  if (safeNumerator === null) return 'Not recorded in this saved audit';
  var resolvedPercent = boundedReportPercent(percent);
  if (resolvedPercent === null) resolvedPercent = boundedReportPercent(safeNumerator / safeDenominator * 100);
  return safeNumerator + ' of ' + safeDenominator + ' ' + unitLabel + ' (' + resolvedPercent + '%)';
}
function AudioMetric(p) {
  return /*#__PURE__*/React.createElement("div", {
    className: "p-3 rounded-lg bg-white border border-indigo-200"
  }, /*#__PURE__*/React.createElement("dt", {
    className: "text-xs font-bold text-indigo-950"
  }, p.label), /*#__PURE__*/React.createElement("dd", {
    className: "mt-1 text-sm font-semibold text-slate-900"
  }, p.value), p.detail && /*#__PURE__*/React.createElement("dd", {
    className: "mt-1 text-xs text-slate-700"
  }, p.detail));
}
function AudioCoverageSummary(p) {
  var a = p.audio;
  if (!a) return null;
  var exactUnscopedCount = boundedReportCount(a.unscopedAudioArtifacts, null);
  var hasExactUnscopedCount = exactUnscopedCount !== null;
  var legacyEmbeddedCount = boundedReportCount(a.unscopedEmbeddedAudioArtifacts, 0);
  var legacyPreparedCount = boundedReportCount(a.unscopedPreparedAudioArtifacts, 0);
  var unscopedCount = hasExactUnscopedCount ? exactUnscopedCount : Math.max(legacyEmbeddedCount, legacyPreparedCount);
  var runtimeFallbackCount = boundedReportCount(a.runtimeFallbackArtifacts, null);
  return /*#__PURE__*/React.createElement("section", {
    "aria-labelledby": "audit-audio-coverage-heading",
    className: "mb-4 p-4 rounded-xl border border-indigo-300 bg-indigo-50 text-indigo-950"
  }, /*#__PURE__*/React.createElement("h3", {
    id: "audit-audio-coverage-heading",
    className: "font-bold text-base"
  }, atr('audio_coverage', 'Audio access coverage')), /*#__PURE__*/React.createElement("p", {
    className: "mt-1 text-sm text-indigo-950"
  }, _alloW2T("alignment_report.ui.capability_dedicated_controls_embedded_files", "Capability, dedicated controls, embedded files, and synchronized audio are different evidence levels. Counts below use readable resources or readable sentences as their denominator.")), /*#__PURE__*/React.createElement("dl", {
    className: "mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3"
  }, /*#__PURE__*/React.createElement(AudioMetric, {
    label: _alloW2T("alignment_report.ui.app_wide_read_aloud", "App-wide read aloud"),
    value: formatCoverageMetric(a.readAloudCapableArtifacts, a.readableArtifacts, a.readAloudCapabilityPct, 'readable resources'),
    detail: "Counts resources that can use the global Read This Page text-to-speech pathway."
  }), /*#__PURE__*/React.createElement(AudioMetric, {
    label: _alloW2T("alignment_report.ui.dedicated_read_aloud_controls", "Dedicated read-aloud controls"),
    value: formatCoverageMetric(a.dedicatedReadAloudArtifacts, a.readableArtifacts, a.dedicatedReadAloudPct, 'readable resources'),
    detail: "Counts resources with their own Listen or read-aloud controls."
  }), /*#__PURE__*/React.createElement(AudioMetric, {
    label: _alloW2T("alignment_report.ui.embedded_audio_files", "Embedded audio files"),
    value: formatCoverageMetric(a.embeddedAudioArtifacts, a.readableArtifacts, a.embeddedAudioPct, 'readable resources'),
    detail: "Counts audio already attached to a readable resource; on-demand TTS is not counted here."
  }), /*#__PURE__*/React.createElement(AudioMetric, {
    label: _alloW2T("alignment_report.ui.prepared_synchronized_audio", "Prepared synchronized audio"),
    value: formatCoverageMetric(a.preparedSentences, a.expectedSentences, a.preparedSentenceCoveragePct, 'readable sentences'),
    detail: "Counts saved sentence clips that match readable sentences in the audited resources."
  })), a.runtimeFallbackAvailable && /*#__PURE__*/React.createElement("p", {
    className: "mt-3 text-xs text-indigo-950"
  }, /*#__PURE__*/React.createElement("strong", null, _alloW2T("alignment_report.ui.runtime_fallback", "Runtime fallback:")), runtimeFallbackCount !== null ? ' ' + runtimeFallbackCount + (" " + _alloW2T("alignment_report.ui.readable_resource", "readable resource")) + (runtimeFallbackCount === 1 ? ' relies' : _alloW2T("alignment_report.ui.s_rely", "s rely")) + (" " + _alloW2T("alignment_report.ui.on_on_demand_speech_for_one", "on on-demand speech for one or more sentences because prepared synchronized audio is incomplete.")) : " " + _alloW2T("alignment_report.ui.at_least_one_readable_resource_can", "At least one readable resource can be spoken on demand but does not have complete prepared synchronized audio.")), unscopedCount > 0 && /*#__PURE__*/React.createElement("p", {
    className: "mt-2 text-xs text-amber-950 bg-amber-50 border border-amber-300 rounded p-2"
  }, /*#__PURE__*/React.createElement("strong", null, _alloW2T("alignment_report.ui.unscoped_audio", "Unscoped audio:")), (hasExactUnscopedCount ? ' ' : " " + _alloW2T("alignment_report.ui.at_least", "At least") + " ") + unscopedCount + (" " + _alloW2T("alignment_report.ui.audio_bearing_artifact", "audio-bearing artifact")) + (unscopedCount === 1 ? ' was' : _alloW2T("alignment_report.ui.s_were", "s were")) + (" " + _alloW2T("alignment_report.ui.excluded_from_coverage_percentages_because_n", "excluded from coverage percentages because no readable source text could be matched to the audio."))), a.notes && /*#__PURE__*/React.createElement("p", {
    className: "mt-2 text-xs text-slate-700 italic"
  }, a.notes));
}
function FailedDimensionCard(p) {
  var d = p.data;
  if (!d || !d.computeFailed) return null;
  var notesText = auditText(d.notes);
  var errText = auditText(d.error);
  return /*#__PURE__*/React.createElement("section", {
    id: p.id || undefined,
    "aria-labelledby": p.id ? p.id + '-heading' : undefined,
    tabIndex: -1,
    className: CHECK_SECTION_CLASS
  }, /*#__PURE__*/React.createElement("p", {
    className: "text-sm text-slate-800 m-0"
  }, notesText || atr('check_failed', 'This check didn’t run. Run the audit again.')), errText && /*#__PURE__*/React.createElement("details", {
    className: "text-xs text-slate-700 mt-2"
  }, /*#__PURE__*/React.createElement("summary", {
    className: "cursor-pointer min-h-11 flex items-center font-semibold rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
  }, atr('show_error', 'Show error')), /*#__PURE__*/React.createElement("pre", {
    className: "mt-1 p-2 bg-slate-100 rounded overflow-x-auto whitespace-pre-wrap"
  }, errText)));
}
function NotEvaluatedCard(p) {
  var d = p.data;
  if (!d || !d.notEvaluated) return null;
  var reason = auditText(d.reason) || Array.isArray(d.recommendations) && auditText(d.recommendations[0]) || auditText(d.notes) || atr('not_evaluated_reason', 'There wasn’t enough in the lesson for this check.');
  return /*#__PURE__*/React.createElement("section", {
    id: p.id || undefined,
    "aria-labelledby": p.id ? p.id + '-heading' : undefined,
    tabIndex: -1,
    className: CHECK_SECTION_CLASS
  }, /*#__PURE__*/React.createElement("p", {
    className: "text-sm text-slate-800 m-0"
  }, reason), Array.isArray(d.recommendations) && d.recommendations.length > 1 && /*#__PURE__*/React.createElement("ul", {
    className: "list-disc ms-5 mt-2 text-sm text-slate-800 space-y-1"
  }, d.recommendations.slice(1, 5).map(function (item, index) {
    return /*#__PURE__*/React.createElement("li", {
      key: index
    }, auditText(item));
  })));
}
function MissingDimensionCard(p) {
  return /*#__PURE__*/React.createElement(NotEvaluatedCard, {
    id: p.id,
    label: p.label,
    data: {
      notEvaluated: true,
      reason: atr('missing_dimension_reason', 'This check is missing from the saved audit. Run the audit again to get it.')
    }
  });
}

// Plan R+: N/A card for dimensions explicitly flagged as Not Applicable
// (e.g., standards alignment when the teacher hasn't entered any target
// standards, or the future cultural-responsiveness dimension when content
// has no human-context surface area). Excluded from the readiness score.
function NotApplicableCard(p) {
  var d = p.data;
  if (!d || !d.notApplicable) return null;
  return /*#__PURE__*/React.createElement("section", {
    id: p.id || undefined,
    "aria-labelledby": p.id ? p.id + '-heading' : undefined,
    tabIndex: -1,
    className: CHECK_SECTION_CLASS
  }, /*#__PURE__*/React.createElement("p", {
    className: "text-sm text-slate-800 m-0"
  }, auditText(d.reason) || atr('check_na', 'This check isn’t needed for this lesson.')));
}
// Each dimension card renders inside its own boundary, so one bad AI field degrades to a
// single "could not be displayed" card instead of tripping the error boundary above the
// whole report (2026-09-13: one object entry in an accessibility list blanked the entire
// Lesson Audit). Written as a hybrid: React constructs it as a class and routes render
// errors to getDerivedStateFromError; a plain function-call harness gets the children back.
// Keyed by report generation time so a regenerated audit remounts a clean boundary.
var _ReactBase = typeof React !== 'undefined' && React && React.Component ? React.Component : function () {};
function _dimensionBoundaryKey(comp, id) {
  var meta = comp && comp.auditMetadata;
  return id + ':' + (meta && meta.generatedAt || '');
}
function DimensionBoundary(props) {
  if (props && typeof props.t === 'function') _alloW2PropT = props.t;
  if (!(this instanceof DimensionBoundary)) return props && props.children !== undefined ? props.children : null;
  _ReactBase.call(this, props);
  this.state = {
    failed: false,
    message: ''
  };
}
DimensionBoundary.prototype = Object.create(_ReactBase.prototype);
DimensionBoundary.prototype.constructor = DimensionBoundary;
DimensionBoundary.getDerivedStateFromError = function (error) {
  return {
    failed: true,
    message: error && error.message ? String(error.message).slice(0, 240) : 'The section could not be rendered.'
  };
};
DimensionBoundary.prototype.componentDidCatch = function (error) {
  try {
    (typeof window !== 'undefined' && window.warnLog || console.warn)('[Alignment] ' + this.props.label + ' section failed to render: ' + (error && error.message ? error.message : error));
  } catch (_) {}
};
DimensionBoundary.prototype.render = function () {
  if (!this.state.failed) return this.props.children;
  var p = this.props;
  var headingId = p.id ? p.id + '-problem-heading' : undefined;
  return /*#__PURE__*/React.createElement("section", {
    id: p.id || undefined,
    "aria-labelledby": headingId,
    tabIndex: -1,
    "data-audit-section-failed": "true",
    className: "bg-amber-50 p-4 rounded-xl border border-amber-300 mb-4 scroll-mt-28 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex items-center gap-2 mb-2"
  }, /*#__PURE__*/React.createElement("span", {
    "aria-hidden": "true",
    className: "text-lg"
  }, "⚠"), /*#__PURE__*/React.createElement("h3", {
    id: headingId,
    className: "font-bold text-amber-900"
  }, atr('could_not_display', '{label} could not be displayed', {
    label: p.label
  })), /*#__PURE__*/React.createElement("span", {
    className: "ml-auto text-xs uppercase font-bold px-2 py-0.5 rounded bg-amber-200 text-amber-900"
  }, atr('badge_display_error', 'Display error'))), /*#__PURE__*/React.createElement("p", {
    className: "text-sm text-amber-900 mb-2"
  }, atr('display_error_body', 'This part of the saved audit couldn’t be shown. The rest of the report is fine. Run the audit again to fix it.')), /*#__PURE__*/React.createElement("details", {
    className: "text-xs text-amber-800"
  }, /*#__PURE__*/React.createElement("summary", {
    className: "cursor-pointer min-h-11 flex items-center font-semibold rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
  }, atr('show_error', 'Show error')), /*#__PURE__*/React.createElement("pre", {
    className: "mt-1 p-2 bg-amber-100 rounded overflow-x-auto whitespace-pre-wrap"
  }, this.state.message)));
};

// The nine checks: which component shows each one, and the prop it reads.
var CHECK_VIEWS = {
  standards: [StandardsSection, 'standards'],
  vocabulary: [VocabularySection, 'vocab'],
  engagement: [EngagementSection, 'eng'],
  accessibility: [AccessibilitySection, 'access'],
  udl: [UdlSection, 'udl'],
  accuracy: [AccuracySection, 'acc'],
  differentiation: [DifferentiationSection, 'diff'],
  cognitiveLoad: [CognitiveLoadSection, 'load'],
  culturalResponsiveness: [CulturalResponsivenessSection, 'cr']
};
// The fact check can be unrated and still have results worth showing.
function checkHasResults(c, key) {
  var d = c[key];
  if (!d || d.computeFailed || d.notApplicable) return false;
  return !d.notEvaluated || key === 'standards' || key === 'accuracy' && !(c.accuracy.notEvaluated && !(c.accuracy.totalAnalyses > 0));
}
function checkView(p, key, part) {
  var c = p.comp;
  var props = {
    key: key,
    part: part,
    auditScope: c.auditScope,
    alignmentMapGraph: p.alignmentMapGraph,
    onConfirmAttribution: p.onConfirmAttribution,
    onExportAlignmentGraph: p.onExportAlignmentGraph,
    onOpenArtifact: p.onOpenArtifact,
    parentHasFilter: p.parentHasFilter,
    resourceKey: p.resourceKey,
    announceToSR: p.announceToSR
  };
  props[CHECK_VIEWS[key][1]] = c[key];
  return React.createElement(CHECK_VIEWS[key][0], props);
}
function CheckRow(p) {
  var key = p.dim,
    d = p.comp[key],
    id = 'audit-' + key;
  var kind = checkKind(d);
  return /*#__PURE__*/React.createElement("details", {
    className: "allo-audit-check border-t border-slate-200",
    "data-audit-check": key,
    "data-audit-result": kind
  }, /*#__PURE__*/React.createElement("summary", {
    className: "allo-audit-row"
  }, /*#__PURE__*/React.createElement("h3", {
    id: id + '-heading',
    className: "text-base font-bold text-slate-900 m-0"
  }, dimLabel(key)), /*#__PURE__*/React.createElement("span", {
    className: "allo-audit-one text-sm text-slate-600"
  }, checkSentence(key, d, kind)), /*#__PURE__*/React.createElement("span", {
    className: 'allo-audit-pill is-' + kind
  }, checkWord(kind))), /*#__PURE__*/React.createElement(DimensionBoundary, {
    key: _dimensionBoundaryKey(p.comp, id),
    id: id,
    label: dimLabel(key)
  }, !d ? /*#__PURE__*/React.createElement(MissingDimensionCard, {
    id: id,
    label: dimLabel(key)
  }) : d.computeFailed ? /*#__PURE__*/React.createElement(FailedDimensionCard, {
    id: id,
    data: d
  }) : d.notApplicable ? /*#__PURE__*/React.createElement(NotApplicableCard, {
    id: id,
    data: d
  }) : checkHasResults(p.comp, key) ? checkView(p, key, 'words') : /*#__PURE__*/React.createElement(NotEvaluatedCard, {
    id: id,
    data: d,
    label: dimLabel(key)
  })), key === 'accessibility' && /*#__PURE__*/React.createElement("p", {
    className: "m-0 pb-4 text-xs text-slate-600"
  }, atr('accessibility_scope_body', 'This looks at a few things, such as picture descriptions. It is not a WCAG conformance assessment: someone still needs to test the lesson with a keyboard, a screen reader, zoom and contrast.')));
}
function AuditFold(p) {
  return /*#__PURE__*/React.createElement("details", {
    className: "border-t border-slate-200",
    "data-audit-fold": p.name
  }, /*#__PURE__*/React.createElement("summary", {
    className: "allo-audit-row allo-audit-fold text-sm font-semibold text-slate-700"
  }, p.title), /*#__PURE__*/React.createElement("div", {
    className: "pb-4"
  }, p.children));
}
function ComprehensiveBlock(p) {
  var _filterState = typeof React !== 'undefined' && typeof React.useState === 'function' ? React.useState('all') : ['all', function () {}];
  var statusFilter = _filterState[0],
    setStatusFilter = _filterState[1];
  var _filterNoticeState = typeof React !== 'undefined' && typeof React.useState === 'function' ? React.useState('') : ['', function () {}];
  var filterNotice = _filterNoticeState[0],
    setFilterNotice = _filterNoticeState[1];
  if (typeof React !== 'undefined' && typeof React.useEffect === 'function') {
    React.useEffect(function () {
      setStatusFilter('all');
      setFilterNotice('');
    }, [p && p.resourceKey]);
  }
  var c = p.comp;
  if (!c) return null;
  var order = ['fix', 'better', 'none', 'good', 'na'];
  var dims = ALL_DIMENSIONS_FOR_RENDER.map(function (key, i) {
    return {
      key: key,
      at: order.indexOf(checkKind(c[key])) * 100 + i
    };
  }).sort(function (x, y) {
    return x.at - y.at;
  }).map(function (row) {
    return row.key;
  });
  var alignedCheckCount = dims.filter(function (key) {
    return checkKind(c[key]) === 'good';
  }).length;
  var gapCheckCount = dims.filter(function (key) {
    var kind = checkKind(c[key]);
    return kind === 'fix' || kind === 'better';
  }).length;
  var hasMixedChecks = alignedCheckCount > 0 && gapCheckCount > 0;
  var effectiveFilter = hasMixedChecks ? statusFilter : 'all';
  var visibleDims = effectiveFilter === 'aligned' ? dims.filter(function (key) {
    return checkKind(c[key]) === 'good';
  }) : effectiveFilter === 'gaps' ? dims.filter(function (key) {
    var kind = checkKind(c[key]);
    return kind === 'fix' || kind === 'better';
  }) : dims;
  var selectFilter = function (nextFilter, count) {
    setStatusFilter(nextFilter);
    var lbl = nextFilter === 'aligned' ? atr('filter_aligned', 'Aligned') : nextFilter === 'gaps' ? atr('filter_gaps', 'Gaps') : atr('filter_all', 'All');
    var msg = atr('filter_checks_sr', 'Showing {label} checks ({count} of {total}).', {
      label: lbl,
      count: count,
      total: dims.length
    });
    setFilterNotice(msg);
    _arAnnounce(p, msg);
  };
  var scope = c.auditScope && typeof c.auditScope === 'object' ? c.auditScope : null;
  var checked = scope && Array.isArray(scope.includedArtifactIds) ? scope.includedArtifactIds.length : 0;
  var titles = scope && Array.isArray(scope.includedArtifacts) ? scope.includedArtifacts.map(function (item) {
    return auditText(item && (item.title || item.type));
  }).filter(Boolean) : [];
  var warnings = scope && Array.isArray(scope.warnings) ? scope.warnings.map(auditText).filter(Boolean) : [];
  var leftOut = scope ? boundedReportCount(scope.excludedArtifactCount, 0) : 0;
  var shortened = !!(scope && scope.contextTruncated);
  var audio = c.differentiation && c.differentiation.audioCoverage;
  var counted = ALL_DIMENSIONS_FOR_RENDER.filter(function (key) {
    return key !== 'culturalResponsiveness' && checkHasResults(c, key);
  });
  return /*#__PURE__*/React.createElement("section", {
    "aria-labelledby": "audit-findings-heading",
    className: "space-y-4"
  }, /*#__PURE__*/React.createElement("div", {
    "data-audit-checks-list": "true",
    onKeyDown: function (event) {
      if (event.isComposing || event.nativeEvent && event.nativeEvent.isComposing || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey) return;
      var key = event.key;
      if (key !== 'ArrowDown' && key !== 'ArrowUp' && key !== 'Home' && key !== 'End') return;
      var summaries = Array.prototype.slice.call(event.currentTarget.querySelectorAll('details.allo-audit-check > summary'));
      var idx = summaries.indexOf(document.activeElement);
      if (summaries.length < 2 || idx === -1) return;
      var nextIdx = key === 'Home' ? 0 : key === 'End' ? summaries.length - 1 : key === 'ArrowDown' ? (idx + 1) % summaries.length : (idx - 1 + summaries.length) % summaries.length;
      event.preventDefault();
      event.stopPropagation();
      try {
        summaries[nextIdx].focus();
      } catch (_) {}
    },
    className: AUDIT_CARD_CLASS
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex flex-wrap items-center justify-between gap-2 mb-2"
  }, /*#__PURE__*/React.createElement("h2", {
    id: "audit-findings-heading",
    className: "text-lg font-bold text-slate-900 m-0"
  }, atr('findings_heading', 'All 9 checks')), hasMixedChecks && /*#__PURE__*/React.createElement("div", {
    role: "group",
    "data-alignment-filter": "true",
    "aria-label": atr('filter_status_aria', 'Filter checks by alignment status'),
    className: "flex flex-wrap items-center gap-1.5 print:hidden"
  }, [['all', atr('filter_all', 'All'), dims.length], ['aligned', atr('filter_aligned', 'Aligned'), alignedCheckCount], ['gaps', atr('filter_gaps', 'Gaps'), gapCheckCount]].map(function (opt) {
    var key = opt[0],
      lbl = opt[1],
      cnt = opt[2];
    var active = effectiveFilter === key;
    return /*#__PURE__*/React.createElement("button", {
      key: key,
      type: "button",
      "data-alignment-filter-option": key,
      "aria-pressed": active,
      onClick: function () {
        selectFilter(key, cnt);
      },
      className: 'min-h-11 rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-700 ' + (active ? 'border-indigo-600 bg-indigo-600 text-white' : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50')
    }, lbl + ' (' + cnt + ')');
  }))), hasMixedChecks && /*#__PURE__*/React.createElement("span", {
    role: "status",
    "aria-live": "polite",
    className: "sr-only"
  }, filterNotice), visibleDims.map(function (key) {
    return /*#__PURE__*/React.createElement(CheckRow, _extends({}, p, {
      key: key,
      dim: key,
      comp: c,
      parentHasFilter: hasMixedChecks
    }));
  })), /*#__PURE__*/React.createElement("div", {
    className: AUDIT_CARD_CLASS + ' py-2',
    "data-audit-more": "true"
  }, /*#__PURE__*/React.createElement(AuditFold, {
    name: "score",
    title: atr('how_scoring_works', 'How the score works')
  }, /*#__PURE__*/React.createElement("p", {
    className: "m-0 text-sm text-slate-800"
  }, atr('scoring_body', 'Each check that applies counts the same. Good earns full points, Could be better earns some, and Fix before teaching earns none. The lesson isn’t called ready while a check says Fix before teaching or is missing.'))), scope && /*#__PURE__*/React.createElement(AuditFold, {
    name: "scope",
    title: /*#__PURE__*/React.createElement("span", null, checked === 1 ? atr('what_was_checked_one', 'What was checked: 1 resource') : atr('what_was_checked', 'What was checked: {n} resources', {
      n: checked
    }), warnings.length > 0 || shortened ? ' · ' + atr('checked_in_part', 'some parts were left out') : '')
  }, titles.length > 0 && /*#__PURE__*/React.createElement("p", {
    className: "m-0 text-sm text-slate-800"
  }, titles.join(' · ')), shortened && warnings.length === 0 && /*#__PURE__*/React.createElement("p", {
    className: "m-0 mt-2 text-sm text-slate-800"
  }, atr('checked_shortened', 'The lesson is long, so the AI read only part of it.')), warnings.length > 0 && /*#__PURE__*/React.createElement("ul", {
    className: "list-disc ms-5 mt-2 text-sm text-slate-800 space-y-1"
  }, warnings.map(function (w, i) {
    return /*#__PURE__*/React.createElement("li", {
      key: i
    }, auditText(w));
  })), leftOut > 0 && /*#__PURE__*/React.createElement("p", {
    className: "m-0 mt-2 text-sm text-slate-600"
  }, leftOut === 1 ? atr('not_checked_one', '1 other resource was not part of this audit.') : atr('not_checked_many', '{n} other resources were not part of this audit.', {
    n: leftOut
  }))), (counted.length > 0 || audio) && /*#__PURE__*/React.createElement(AuditFold, {
    name: "numbers",
    title: atr('numbers_heading', 'The numbers behind the checks')
  }, counted.map(function (key) {
    return /*#__PURE__*/React.createElement(DimensionBoundary, {
      key: _dimensionBoundaryKey(c, 'audit-numbers-' + key),
      id: 'audit-numbers-' + key,
      label: dimLabel(key)
    }, checkView(p, key, 'numbers'));
  }), audio && /*#__PURE__*/React.createElement(AudioCoverageSummary, {
    audio: audio
  }))));
}
function auditResourceFingerprint(resource) {
  return typeof window !== 'undefined' && window.AlloModules?.ResourceContentFingerprint?.fingerprint(resource) || null;
}
function auditResourceSnapshot(resources) {
  return typeof window !== 'undefined' && window.AlloModules?.ResourceContentFingerprint?.snapshot(resources) || {};
}
// Types the audit never scores; a new one of these does not make a report stale.
var FRESHNESS_IGNORED_TYPES = {
  'alignment-report': true,
  'udl-advice': true
};
function computeAuditFreshness(generatedContent, history) {
  var comp = generatedContent && generatedContent.data && generatedContent.data.comprehensive;
  if (!comp || !Array.isArray(history)) return null;
  var generatedAt = comp.auditMetadata && comp.auditMetadata.generatedAt ? Date.parse(comp.auditMetadata.generatedAt) : NaN;
  if (isNaN(generatedAt)) generatedAt = generatedContent.timestamp ? Date.parse(generatedContent.timestamp) : NaN;
  var unknownDate = isNaN(generatedAt);
  var included = Object.create(null);
  var includedIds = comp.auditScope && Array.isArray(comp.auditScope.includedArtifactIds) ? comp.auditScope.includedArtifactIds : [];
  includedIds.forEach(function (id) {
    var sid = String(id);
    if (!_arIsBlockedKey(sid)) included[sid] = true;
  });
  var auditId = String(generatedContent.id || '');
  var present = Object.create(null);
  var added = [],
    modified = [],
    unverified = 0;
  var fingerprints = Object.create(null);
  var rawFingerprints = comp.auditScope && comp.auditScope.artifactFingerprints;
  if (rawFingerprints && typeof rawFingerprints === 'object') {
    Object.keys(rawFingerprints).forEach(function (k) {
      if (!_arIsBlockedKey(k)) fingerprints[k] = rawFingerprints[k];
    });
  }
  (Array.isArray(comp.auditScope?.includedArtifacts) ? comp.auditScope.includedArtifacts : []).forEach(item => {
    if (!item || typeof item !== 'object') return;
    var sid = String(item.id || '');
    if (sid && !_arIsBlockedKey(sid) && item.contentFingerprint && !fingerprints[sid]) fingerprints[sid] = item.contentFingerprint;
  });
  history.forEach(function (item) {
    if (!item || !item.type || Object.prototype.hasOwnProperty.call(FRESHNESS_IGNORED_TYPES, item.type)) return;
    var id = String(item.id || '');
    if (id && !_arIsBlockedKey(id)) present[id] = true;
    if (id && !_arIsBlockedKey(id) && included[id]) {
      var fp = auditResourceFingerprint(item);
      if (fingerprints[id] && fp) {
        if (fingerprints[id] !== fp) modified.push(item.title || item.type);
      } else {
        const changedAt = Date.parse(item.updatedAt || item.timestamp || '');
        if (!isNaN(changedAt) && changedAt > generatedAt) modified.push(item.title || item.type);else unverified++;
      }
      return;
    }
    if (id && id === auditId) return;
    var ts = item.timestamp ? Date.parse(item.timestamp) : NaN;
    if (!isNaN(ts) && ts > generatedAt) added.push(item.title || item.type);
  });
  var removed = includedIds.filter(function (id) {
    var sid = String(id);
    return !_arIsBlockedKey(sid) && !present[sid];
  }).length;
  return {
    added: added,
    removed: removed,
    modified: modified,
    unverified: unverified,
    unknownDate: unknownDate,
    stale: added.length > 0 || removed > 0 || modified.length > 0
  };
}
// ---- the lesson's earlier audit (a re-run replaces it; it stays inside the new one) ----
function swapAudit(history, auditId) {
  return (Array.isArray(history) ? history : []).map(function (h) {
    var trail = h && h.type === 'alignment-report' && Array.isArray(h.auditTrail) ? h.auditTrail : [];
    var back = trail.filter(function (old) {
      return old && String(old.id) === String(auditId);
    })[0];
    if (!back) return h;
    var away = Object.assign({}, h);
    delete away.auditTrail;
    return Object.assign({}, back, {
      auditTrail: [away].concat(trail.filter(function (old) {
        return old && old !== back;
      }))
    });
  });
}
function earlierAudit(generatedContent, history) {
  if (!generatedContent || generatedContent.id == null || !Array.isArray(history)) return null;
  var here = history.filter(function (h) {
    return h && String(h.id) === String(generatedContent.id);
  })[0];
  var other = here && Array.isArray(here.auditTrail) ? here.auditTrail[0] : null;
  if (!other || !other.data || !other.data.comprehensive) return null;
  var when = function (item) {
    var c = item.data && item.data.comprehensive;
    return Date.parse(c && c.auditMetadata && c.auditMetadata.generatedAt || item.timestamp || '') || 0;
  };
  var now = generatedContent.data && generatedContent.data.comprehensive;
  var scoreOf = function (c) {
    var o = c && c.overall || {};
    var n = boundedReportPercent(o.score);
    return n !== null ? n : boundedReportPercent(o.provisionalScore);
  };
  var rank = {
    'Aligned': 2,
    'Partially Aligned': 1,
    'Not Aligned': 0
  };
  var up = [],
    down = [];
  ALL_DIMENSIONS_FOR_RENDER.forEach(function (key) {
    var a = rank[other.data.comprehensive[key] && other.data.comprehensive[key].status],
      b = rank[now && now[key] && now[key].status];
    if (a === undefined || b === undefined || a === b) return;
    (b > a ? up : down).push(key);
  });
  return {
    audit: other,
    at: when(other),
    newer: when(other) > when(generatedContent),
    was: scoreOf(other.data.comprehensive),
    now: scoreOf(now),
    up: up,
    down: down
  };
}
function auditDay(at) {
  if (!at) return '';
  var day = function (value) {
    var d = new Date(value);
    d.setHours(0, 0, 0, 0);
    return d.getTime();
  };
  var days = Math.round((day(Date.now()) - day(at)) / 86400000);
  if (days === 0) return atr('today_at', 'today at {time}', {
    time: new Date(at).toLocaleTimeString([], {
      timeStyle: 'short'
    })
  });
  return days === 1 ? atr('yesterday', 'yesterday') : new Date(at).toLocaleDateString([], {
    dateStyle: 'medium'
  });
}
function AuditChangeNote(p) {
  var e = p.earlier;
  if (!e) return null;
  var date = auditDay(e.at);
  var scored = e.was !== null && e.now !== null;
  var names = function (keys) {
    return keys.map(dimLabel).join(', ');
  };
  return /*#__PURE__*/React.createElement("div", {
    "data-audit-change-note": e.newer ? 'newer' : 'earlier',
    className: "mt-1 text-sm text-slate-800"
  }, /*#__PURE__*/React.createElement("span", null, e.newer ? /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("strong", null, atr('viewing_earlier', 'This is an earlier audit.')), scored ? ' ' + atr('newer_scored', 'The newer one ({date}) scored {score}.', {
    date: date,
    score: e.was
  }) : '') : scored && e.was === e.now ? /*#__PURE__*/React.createElement("span", null, atr('score_same', 'The same score as the last audit, {date}.', {
    date: date
  })) : scored ? /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("strong", {
    className: "text-base"
  }, /*#__PURE__*/React.createElement("span", {
    "aria-hidden": "true"
  }, e.was, " → ", e.now), /*#__PURE__*/React.createElement("span", {
    className: "sr-only"
  }, atr('score_change_spoken', 'was {was}, now {now}', {
    was: e.was,
    now: e.now
  }))), " ", atr('since_last', 'since the last audit, {date}.', {
    date: date
  })) : /*#__PURE__*/React.createElement("span", null, atr('replaced_last', 'This replaced the last audit, {date}.', {
    date: date
  }))), typeof p.onSwitchAudit === 'function' && /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: function () {
      p.onSwitchAudit(e.audit.id);
    },
    disabled: !!p.isProcessing,
    className: "allo-audit-link min-h-11 ms-2 px-1 text-sm text-indigo-700 underline rounded disabled:opacity-50 disabled:cursor-not-allowed print:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-700"
  }, e.newer ? atr('back_to_newer', 'Go back to the newer audit') : atr('bring_back', 'Bring back the last audit')), !e.newer && e.up.length > 0 && /*#__PURE__*/React.createElement("p", {
    className: "m-0 text-xs text-slate-600"
  }, atr('areas_up', 'Went up: {list}', {
    list: names(e.up)
  })), !e.newer && e.down.length > 0 && /*#__PURE__*/React.createElement("p", {
    className: "m-0 text-xs text-slate-600"
  }, atr('areas_down', 'Went down: {list}', {
    list: names(e.down)
  })));
}
function FailedReviewsNotice(p) {
  var failed = ALL_DIMENSIONS_FOR_RENDER.filter(function (key) {
    return p.comp && p.comp[key] && p.comp[key].reviewFailed;
  });
  if (!failed.length) return null;
  return /*#__PURE__*/React.createElement("div", {
    role: "status",
    "data-audit-failed-reviews": failed.join(' '),
    className: "p-3 rounded-lg border border-amber-300 bg-amber-50 text-sm text-amber-950"
  }, /*#__PURE__*/React.createElement("strong", null, failed.length === 1 ? atr('review_failed_one', '1 AI check didn’t run.') : atr('review_failed_many', '{n} AI checks didn’t run.', {
    n: failed.length
  })), ' ' + failed.map(dimLabel).join(', ') + '. ', atr('review_failed_body', 'The score uses only the app’s own checks there, so it may be too high. Run the audit again to try them.'));
}

// Did audit fixes change anything here that can still be looked at or undone?
function lessonHasFixes(history) {
  return Array.isArray(history) && history.some(function (item) {
    return !!item && (Array.isArray(item.auditTrail) && lessonHasFixes(item.auditTrail) || item.auditChanges && Array.isArray(item.auditChanges.changes) && item.auditChanges.changes.length > 0 || Array.isArray(item.previousVersions) && item.previousVersions.length > 0);
  });
}
// Re-run with the scope this audit recorded. Explicit id sets and curriculum
// ids are reused; heuristic scopes re-select by the same rule, so resources
// added since the audit are picked up, and the notice says which applies.
function auditRerunScope(generatedContent, history) {
  var scope = generatedContent && generatedContent.data && generatedContent.data.comprehensive && generatedContent.data.comprehensive.auditScope;
  if (!scope || typeof scope !== 'object') return {
    config: {},
    kind: 'rederive'
  };
  var present = Object.create(null);
  (Array.isArray(history) ? history : []).forEach(function (item) {
    if (item && item.id != null) {
      var sid = String(item.id);
      if (!_arIsBlockedKey(sid)) present[sid] = true;
    }
  });
  if (scope.selectionMode === 'explicit artifact IDs') {
    var saved = Array.isArray(scope.requestedArtifactIds) && scope.requestedArtifactIds.length ? scope.requestedArtifactIds : Array.isArray(scope.includedArtifactIds) ? scope.includedArtifactIds : [];
    var ids = saved.map(String).filter(function (id) {
      return !_arIsBlockedKey(id) && present[id];
    });
    if (ids.length) return {
      config: {
        artifactIds: ids
      },
      kind: 'ids',
      count: ids.length
    };
  }
  if (scope.selectionMode === 'curriculum identifier' && scope.curriculumId) return {
    config: {
      curriculumId: String(scope.curriculumId)
    },
    kind: 'curriculum'
  };
  return {
    config: {},
    kind: 'rederive'
  };
}
function AuditFreshnessNotice(p) {
  var f = p.freshness;
  if (!f || !f.stale && !f.unverified && !f.unknownDate) return null;
  var parts = [];
  var list = function (names) {
    return names.slice(0, 4).join(', ') + (names.length > 4 ? ', …' : '');
  };
  if (f.unknownDate) parts.push(atr('fresh_no_date', 'This saved audit has no reliable generation date; re-run it to check whether new resources were added'));
  if (f.modified?.length) parts.push(atr('fresh_edited', '{n} audited resource(s) were edited ({list})', {
    n: f.modified.length,
    list: list(f.modified)
  }));
  if (f.unverified) parts.push(atr('fresh_unverified', 'This older audit has no content version for {n} resource(s); re-run it to check for edits', {
    n: f.unverified
  }));
  if (f.added.length > 0) parts.push(f.added.length === 1 ? atr('fresh_added_one', '1 resource was created after this audit ran ({list})', {
    list: list(f.added)
  }) : atr('fresh_added_many', '{n} resources were created after this audit ran ({list})', {
    n: f.added.length,
    list: list(f.added)
  }));
  if (f.removed > 0) parts.push(f.removed === 1 ? atr('fresh_removed_one', '1 audited resource is no longer in this lesson') : atr('fresh_removed_many', '{n} audited resources are no longer in this lesson', {
    n: f.removed
  }));
  var rerun = p.rerunScope || {
    config: {},
    kind: 'rederive'
  };
  var scopeNote = rerun.kind === 'ids' ? atr('rerun_scope_ids', 'Re-run audits the same {n} resources this audit selected.', {
    n: rerun.count
  }) : rerun.kind === 'curriculum' ? atr('rerun_scope_curriculum', 'Re-run audits the same curriculum this audit selected.') : atr('rerun_scope_rederive', 'Re-run selects resources from the current lesson again, by the same rule this audit used.');
  var textDoor = typeof window !== 'undefined' && typeof window.__alloAiSetupDoorway === 'function' ? window.__alloAiSetupDoorway('text', _auditT) : null;
  var rerunDisabled = !!p.isProcessing || _arHardAiBlocked() || !!(textDoor && textDoor.disabled);
  return /*#__PURE__*/React.createElement("div", {
    role: "status",
    className: "p-3 rounded-lg border border-amber-300 bg-amber-50 flex flex-wrap items-center gap-3 print:hidden"
  }, /*#__PURE__*/React.createElement("p", {
    className: "text-sm text-amber-950 flex-1 min-w-[16rem] m-0"
  }, /*#__PURE__*/React.createElement("strong", null, f.stale ? atr('out_of_date', 'This audit may be out of date.') : atr('verify_older', 'Verify this older audit.')), " ", parts.join('; '), ". ", f.stale ? atr('stale_note', 'Findings and the score do not reflect those changes.') : f.unverified ? atr('unverified_note', 'Content versions were not stored with this report.') : atr('checked_note', 'Existing resource versions were checked where available.')), typeof p.onRerunAudit === 'function' && /*#__PURE__*/React.createElement("div", {
    className: "flex flex-col items-end gap-1 min-w-0 max-w-full"
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: function () {
      p.onRerunAudit(rerun.config);
    },
    disabled: rerunDisabled,
    title: textDoor && textDoor.title || undefined,
    "aria-describedby": "audit-rerun-scope-note",
    className: "min-h-11 px-3 py-1.5 rounded-md bg-amber-700 text-white text-sm font-semibold hover:bg-amber-800 disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-700 focus-visible:ring-offset-2"
  }, p.isProcessing ? atr('rerunning', 'Re-running…') : atr('rerun', 'Re-run audit')), /*#__PURE__*/React.createElement("p", {
    id: "audit-rerun-scope-note",
    className: "m-0 max-w-xs text-end text-xs text-amber-950",
    "data-audit-rerun-scope": rerun.kind
  }, scopeNote)));
}
function _ensureAlignmentReportA11yCss() {
  if (typeof document === 'undefined' || !document.head || typeof document.getElementById !== 'function' || typeof document.createElement !== 'function') return;
  if (document.getElementById('allo-alignment-report-a11y-css')) return;
  var style = document.createElement('style');
  style.id = 'allo-alignment-report-a11y-css';
  style.textContent = ['.curriculum-audit-report :where(button, a, summary, input, select, textarea, label) { touch-action: manipulation; box-sizing: border-box; }', '.curriculum-audit-report :where(button, a, summary, input, select, textarea, [tabindex]):focus-visible { outline: 3px solid #4f46e5; outline-offset: 2px; }', '.theme-contrast .curriculum-audit-report :focus-visible, [data-reading-theme="highContrast"] .curriculum-audit-report :focus-visible { outline: 3px solid #ffff00 !important; outline-offset: 2px !important; }', '.curriculum-audit-report .allo-audit-check:first-of-type, .curriculum-audit-report [data-audit-more] > details:first-of-type { border-top-width: 0; }', '.curriculum-audit-report .allo-audit-row { display: grid; grid-template-columns: minmax(0, 1fr) auto 1rem; column-gap: 0.75rem; align-items: center; min-height: 56px; padding: 8px 4px; border-radius: 8px; cursor: pointer; list-style: none; }', '.curriculum-audit-report .allo-audit-row::-webkit-details-marker { display: none; }', '.curriculum-audit-report .allo-audit-row:hover { background-color: rgba(99, 102, 241, 0.08); }', '.curriculum-audit-report .allo-audit-row > h3 { grid-column: 1; grid-row: 1; }', '.curriculum-audit-report .allo-audit-one { grid-column: 1; grid-row: 2; }', '.curriculum-audit-report .allo-audit-row > .allo-audit-pill { grid-column: 2; grid-row: 1 / span 2; }', '.curriculum-audit-report .allo-audit-row::after { content: "▾"; grid-column: 3; grid-row: 1 / span 2; color: #64748b; }', '.curriculum-audit-report details[open] > .allo-audit-row::after { content: "▴"; }', '.curriculum-audit-report .allo-audit-fold { grid-template-columns: minmax(0, 1fr) 1rem; min-height: 44px; }', '.curriculum-audit-report .allo-audit-fold::after { grid-column: 2; grid-row: 1; }', '.curriculum-audit-report .allo-audit-pill { font-size: 13px; font-weight: 700; line-height: 1.4; border-radius: 9999px; padding: 3px 12px; white-space: nowrap; border: 1px solid transparent; color: #334155; background-color: #e2e8f0; }', '.curriculum-audit-report .allo-audit-pill.is-good { color: #065f46; background-color: #d1fae5; }', '.curriculum-audit-report .allo-audit-pill.is-better { color: #92400e; background-color: #fef3c7; }', '.curriculum-audit-report .allo-audit-pill.is-fix { color: #9f1239; background-color: #ffe4e6; }', '@media (max-width: 560px) { .curriculum-audit-report .allo-audit-row { grid-template-columns: minmax(0, 1fr) 1rem; } .curriculum-audit-report .allo-audit-row > .allo-audit-pill { grid-column: 1; grid-row: 3; justify-self: start; margin-top: 4px; } .curriculum-audit-report .allo-audit-row::after { grid-column: 2; grid-row: 1; } }', '.curriculum-audit-report .allo-audit-menu { inset-inline-end: 0; } @media (max-width: 560px) { .curriculum-audit-report .allo-audit-menu { inset-inline-end: auto; inset-inline-start: 0; } }', '@media print { .curriculum-audit-report .allo-audit-row::after { content: ""; } }', '@media screen {', '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) .curriculum-audit-report :where(div, section, article, details, p, table, thead, th, td)[class*="bg-"] { background-color: var(--allo-rt-surface-raised, #fffaf5) !important; background-image: none !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }', '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) .curriculum-audit-report :where(span[class*="bg-"], thead th) { background-color: var(--allo-rt-surface-muted, #f6dcc9) !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }', '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) .curriculum-audit-report :where(h1, h2, h3, h4, h5, p, span, strong, li, label, summary, dt, dd, th, td, div, time) { color: var(--allo-rt-fg, #432714) !important; }', '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) .curriculum-audit-report a:not(.allo-audit-link) { background-color: var(--allo-rt-control, #fffaf5) !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-link, #1e4ed2) !important; }', '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) .curriculum-audit-report a span { color: var(--allo-rt-link, #1e4ed2) !important; }', '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) .curriculum-audit-report.curriculum-audit-report :is(button:not(.allo-audit-link):not(:disabled):not([aria-pressed="true"]):not([class*="bg-indigo-600"]):not([class*="bg-amber-700"]), input, select, textarea, summary:not(.allo-audit-row)) { background-color: var(--allo-rt-control, #fffaf5) !important; border: 1px solid var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }', '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) .curriculum-audit-report.curriculum-audit-report button:is([aria-pressed="true"], [class*="bg-indigo-600"], [class*="bg-amber-700"]):not(:disabled) { background-color: var(--allo-rt-link, #1e4ed2) !important; border-color: var(--allo-rt-link, #1e4ed2) !important; color: #ffffff !important; }', '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) .curriculum-audit-report.curriculum-audit-report button:is([aria-pressed="true"], [class*="bg-indigo-600"], [class*="bg-amber-700"]):not(:disabled) :where(span, svg) { color: #ffffff !important; }', '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) .curriculum-audit-report.curriculum-audit-report button:disabled { background-color: var(--allo-rt-surface-muted, #f6dcc9) !important; border: 1.5px dashed var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-muted, #6b4423) !important; opacity: 1 !important; cursor: not-allowed !important; }', '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) .curriculum-audit-report.curriculum-audit-report button:disabled * { color: var(--allo-rt-muted, #6b4423) !important; }', '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) .curriculum-audit-report.curriculum-audit-report { color-scheme: dark; color: #f1f5f9; }', '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) .curriculum-audit-report.curriculum-audit-report :where(div, section, article, details, p, table, td)[class*="bg-"] { background-color: #1e293b !important; background-image: none !important; border-color: #475569 !important; color: #f1f5f9 !important; }', '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) .curriculum-audit-report.curriculum-audit-report :where(span[class*="bg-"], thead th) { background-color: #0f172a !important; border-color: #64748b !important; color: #f1f5f9 !important; }', '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) .curriculum-audit-report.curriculum-audit-report :where(h1, h2, h3, h4, h5, p, span, strong, li, label, summary, dt, dd, th, td, div, time) { color: #f1f5f9 !important; }', '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) .curriculum-audit-report.curriculum-audit-report :where(.text-emerald-700, .text-emerald-800, .text-emerald-900, .text-green-700, .text-green-800) { color: #a7f3d0 !important; }', '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) .curriculum-audit-report.curriculum-audit-report :where(.text-amber-800, .text-amber-900, .text-amber-950) { color: #fde68a !important; }', '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) .curriculum-audit-report.curriculum-audit-report :where(.text-rose-800, .text-rose-900, .text-red-700, .text-red-800) { color: #fecdd3 !important; }', '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) .curriculum-audit-report.curriculum-audit-report :where(.text-indigo-700, .text-indigo-800, .text-indigo-900, .text-indigo-950, .text-blue-700, .text-blue-800) { color: #c7d2fe !important; }', '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) .curriculum-audit-report.curriculum-audit-report a:not(.allo-audit-link) { background-color: #0f172a !important; border-color: #64748b !important; color: #93c5fd !important; }', '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) .curriculum-audit-report.curriculum-audit-report a span { color: #93c5fd !important; }', '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) .curriculum-audit-report.curriculum-audit-report :is(button:not(.allo-audit-link):not(:disabled):not([aria-pressed="true"]):not([class*="bg-indigo-600"]):not([class*="bg-amber-700"]), input, select, textarea, summary:not(.allo-audit-row)) { background-color: #0f172a !important; border: 1px solid #64748b !important; color: #f8fafc !important; color-scheme: dark !important; }', '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) .curriculum-audit-report.curriculum-audit-report button:is([aria-pressed="true"], [class*="bg-indigo-600"], [class*="bg-amber-700"]):not(:disabled) { background-color: #4338ca !important; border-color: #a5b4fc !important; color: #ffffff !important; }', '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) .curriculum-audit-report.curriculum-audit-report button:is([aria-pressed="true"], [class*="bg-indigo-600"], [class*="bg-amber-700"]):not(:disabled) :where(span, svg) { color: #ffffff !important; }', '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) .curriculum-audit-report.curriculum-audit-report button:disabled { background-color: #0f172a !important; border: 1px dashed #475569 !important; color: #94a3b8 !important; opacity: 1 !important; cursor: not-allowed !important; }', '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) .curriculum-audit-report.curriculum-audit-report button:disabled * { color: #94a3b8 !important; }', '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) .curriculum-audit-report.curriculum-audit-report :focus-visible { outline: 3px solid #fbbf24 !important; outline-offset: 2px !important; }', '  :is(.theme-contrast, [data-reading-theme="highContrast"]) .curriculum-audit-report.curriculum-audit-report { color-scheme: dark; color: #ffff00; }', '  :is(.theme-contrast, [data-reading-theme="highContrast"]) .curriculum-audit-report.curriculum-audit-report :where(div, section, article, details, p, table, thead, th, td, span, a)[class*="bg-"] { background-color: #000000 !important; background-image: none !important; border-color: #ffff00 !important; color: #ffff00 !important; }', '  :is(.theme-contrast, [data-reading-theme="highContrast"]) .curriculum-audit-report.curriculum-audit-report :where(th, td) { background-color: #000000 !important; border: 2px solid #ffff00 !important; color: #ffff00 !important; }', '  :is(.theme-contrast, [data-reading-theme="highContrast"]) .curriculum-audit-report.curriculum-audit-report :where(h1, h2, h3, h4, h5, p, span, strong, li, label, summary, dt, dd, th, td, div, time, a) { color: #ffff00 !important; }', '  :is(.theme-contrast, [data-reading-theme="highContrast"]) .curriculum-audit-report.curriculum-audit-report :is(button:not(.allo-audit-link):not(:disabled):not([aria-pressed="true"]):not([class*="bg-indigo-600"]):not([class*="bg-amber-700"]), input, select, textarea, summary:not(.allo-audit-row)) { background-color: #000000 !important; border: 2px solid #ffff00 !important; color: #ffff00 !important; color-scheme: dark !important; }', '  :is(.theme-contrast, [data-reading-theme="highContrast"]) .curriculum-audit-report.curriculum-audit-report button:not(.allo-audit-link):not(:disabled):not([aria-pressed="true"]):not([class*="bg-indigo-600"]):not([class*="bg-amber-700"]) * { color: #ffff00 !important; }', '  :is(.theme-contrast, [data-reading-theme="highContrast"]) .curriculum-audit-report.curriculum-audit-report button:is([aria-pressed="true"], [class*="bg-indigo-600"], [class*="bg-amber-700"]):not(:disabled) { background-color: #ffff00 !important; border: 2px solid #ffff00 !important; color: #000000 !important; }', '  :is(.theme-contrast, [data-reading-theme="highContrast"]) .curriculum-audit-report.curriculum-audit-report button:is([aria-pressed="true"], [class*="bg-indigo-600"], [class*="bg-amber-700"]):not(:disabled) * { color: #000000 !important; }', '  :is(.theme-contrast, [data-reading-theme="highContrast"]) .curriculum-audit-report.curriculum-audit-report button:disabled { background-color: #000000 !important; border: 2px dashed #94a3b8 !important; color: #cbd5e1 !important; opacity: 1 !important; cursor: not-allowed !important; }', '  :is(.theme-contrast, [data-reading-theme="highContrast"]) .curriculum-audit-report.curriculum-audit-report button:disabled * { color: #cbd5e1 !important; }', '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) .curriculum-audit-report.curriculum-audit-report .allo-audit-pill.is-good { color: #6ee7b7 !important; background-color: #064e3b !important; }', '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) .curriculum-audit-report.curriculum-audit-report .allo-audit-pill.is-better { color: #fcd34d !important; background-color: #4a2c08 !important; }', '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) .curriculum-audit-report.curriculum-audit-report .allo-audit-pill.is-fix { color: #fda4af !important; background-color: #5c0f24 !important; }', '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) .curriculum-audit-report.curriculum-audit-report .allo-audit-pill.is-none { color: #e2e8f0 !important; background-color: #334155 !important; }', '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) .curriculum-audit-report.curriculum-audit-report .allo-audit-pill.is-na { color: #e2e8f0 !important; background-color: #334155 !important; }', '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) .curriculum-audit-report.curriculum-audit-report .allo-audit-row::after { color: #cbd5e1; }', '  :is(.theme-contrast, [data-reading-theme="highContrast"]) .curriculum-audit-report.curriculum-audit-report .allo-audit-pill { color: #ffff00 !important; background-color: #000000 !important; border-color: #ffff00 !important; }', '  :is(.theme-contrast, [data-reading-theme="highContrast"]) .curriculum-audit-report.curriculum-audit-report .allo-audit-link { color: #ffff00 !important; background-color: #000000 !important; }', '  :is(.theme-contrast, [data-reading-theme="highContrast"]) .curriculum-audit-report.curriculum-audit-report .allo-audit-row::after { color: #ffff00; }', '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) .curriculum-audit-report.curriculum-audit-report .allo-audit-pill { color: var(--allo-rt-fg, #432714) !important; background-color: var(--allo-rt-surface-muted, #f6dcc9) !important; border-color: var(--allo-rt-border, #a85b2f) !important; }', '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) .curriculum-audit-report.curriculum-audit-report .allo-audit-link { color: var(--allo-rt-link, #1e4ed2) !important; }', '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) .curriculum-audit-report.curriculum-audit-report .allo-audit-row::after { color: var(--allo-rt-fg, #432714); }', '}', '@media (forced-colors: active) { .curriculum-audit-report :focus-visible { outline: 2px solid Highlight !important; outline-offset: 2px !important; } }', '@media (prefers-reduced-motion: reduce) { .curriculum-audit-report, .curriculum-audit-report * { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; scroll-behavior: auto !important; } }'].join('\n');
  document.head.appendChild(style);
}
_ensureAlignmentReportA11yCss();
function AlignmentReportView(props) {
  if (props && typeof props.t === 'function') _alloW2PropT = props.t;
  props = props && typeof props === 'object' ? props : {};
  var _aiPolicyTick = typeof React !== 'undefined' && typeof React.useState === 'function' ? React.useState(0) : [0, function () {}];
  var setAiPolicyTick = _aiPolicyTick[1];
  if (typeof React !== 'undefined' && typeof React.useEffect === 'function') {
    React.useEffect(function () {
      _ensureAlignmentReportA11yCss();
      if (typeof window === 'undefined' || typeof window.addEventListener !== 'function') return;
      var bump = function () {
        setAiPolicyTick(function (n) {
          return n + 1;
        });
      };
      window.addEventListener('alloflow:ai-config-changed', bump);
      window.addEventListener('alloflow:student-ai-config-changed', bump);
      window.addEventListener('alloflow:ai-key-lock-changed', bump);
      // Paper cannot be clicked: print every fold open, then close the ones that were closed.
      var printed = [];
      var beforePrint = function () {
        printed = Array.prototype.slice.call(document.querySelectorAll('.curriculum-audit-report details:not([open]):not([data-audit-share])'));
        printed.forEach(function (fold) {
          fold.open = true;
        });
      };
      var afterPrint = function () {
        printed.forEach(function (fold) {
          fold.open = false;
        });
        printed = [];
      };
      window.addEventListener('beforeprint', beforePrint);
      window.addEventListener('afterprint', afterPrint);
      return function () {
        window.removeEventListener('beforeprint', beforePrint);
        window.removeEventListener('afterprint', afterPrint);
        window.removeEventListener('alloflow:ai-config-changed', bump);
        window.removeEventListener('alloflow:student-ai-config-changed', bump);
        window.removeEventListener('alloflow:ai-key-lock-changed', bump);
      };
    }, []);
  }
  var t = props.t;
  _auditT = typeof t === 'function' ? t : null;
  var generatedContent = props.generatedContent;
  var freshness = computeAuditFreshness(generatedContent, props.history);
  var comprehensive = generatedContent && generatedContent.data && generatedContent.data.comprehensive;
  var reports = generatedContent && generatedContent.data && Array.isArray(generatedContent.data.reports) ? generatedContent.data.reports : [];
  var canonicalPerStandard = comprehensive && comprehensive.standards && Array.isArray(comprehensive.standards.perStandard) ? comprehensive.standards.perStandard : [];
  var standardsReportCount = canonicalPerStandard.length || (comprehensive && comprehensive.standards && typeof comprehensive.standards.totalStandards === 'number' ? comprehensive.standards.totalStandards : 0) || reports.length;
  var textDoor = typeof window !== 'undefined' && typeof window.__alloAiSetupDoorway === 'function' ? window.__alloAiSetupDoorway('text', t) : null;
  var showAiNotice = (_arHardAiBlocked() || !!(textDoor && textDoor.disabled)) && typeof window !== 'undefined' && window.AlloAiSetupNotice;
  // All-chrome empty state: follows the page language when its strings are translated.
  var emptyTranslated = typeof t === 'function' && typeof t('audit_report.unavailable_title') === 'string' && t('audit_report.unavailable_title') !== 'audit_report.unavailable_title';
  var auditResourceKey = String(generatedContent && generatedContent.id || '') + ':' + String(comprehensive && comprehensive.auditMetadata && comprehensive.auditMetadata.generatedAt || generatedContent && generatedContent.timestamp || '');
  var handleReportKeyDown = function (event) {
    if (event.key !== 'Escape' || event.defaultPrevented || event.isComposing || event.nativeEvent && event.nativeEvent.isComposing || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey) return;
    var activeEl = document.activeElement;
    try {
      if (activeEl && activeEl.tagName === 'SELECT' && typeof activeEl.matches === 'function' && activeEl.matches(':open')) return;
    } catch (_) {}
    var openDetails = activeEl && typeof activeEl.closest === 'function' && activeEl.closest('details[open]') || event.target && typeof event.target.closest === 'function' && event.target.closest('details[open]');
    if (openDetails && event.currentTarget.contains(openDetails)) {
      event.preventDefault();
      event.stopPropagation();
      openDetails.open = false;
      var summary = openDetails.querySelector(':scope > summary');
      if (summary && typeof summary.focus === 'function') {
        try {
          summary.focus();
        } catch (_) {}
      }
    }
  };
  if (!comprehensive && reports.length > 0) {
    var legacyPass = reports.filter(_arIsStandardAligned).length;
    var legacyRevise = reports.filter(_arIsStandardGap).length;
    var legacyStatus = legacyRevise > 0 ? 'Needs Attention' : legacyPass > 0 ? 'Aligned' : 'Not evaluated';
    var legacyStandards = {
      totalStandards: reports.length,
      passCount: legacyPass,
      reviseCount: legacyRevise,
      status: legacyStatus,
      perStandard: reports
    };
    var legacyBrief = alignmentBuildBriefText({
      standards: legacyStandards
    }, {
      title: generatedContent && generatedContent.title,
      reports: reports,
      standardsReportCount: reports.length
    });
    return /*#__PURE__*/React.createElement("section", {
      "data-help-key": "alignment_report_panel",
      "data-alignment-legacy-reports": "true",
      onKeyDown: handleReportKeyDown,
      className: "curriculum-audit-report space-y-6 max-w-4xl mx-auto h-full overflow-y-auto p-6",
      role: "region",
      "aria-labelledby": "curriculum-audit-report-heading",
      tabIndex: 0
    }, /*#__PURE__*/React.createElement("div", {
      className: "flex flex-wrap items-center justify-between gap-3"
    }, /*#__PURE__*/React.createElement("h1", {
      id: "curriculum-audit-report-heading",
      className: "text-xl font-black text-slate-800 m-0"
    }, atr('report_title', 'Lesson audit report')), /*#__PURE__*/React.createElement(CopyAlignmentBriefButton, {
      briefText: legacyBrief,
      resourceKey: auditResourceKey,
      addToast: props.addToast,
      announceToSR: props.announceToSR
    })), /*#__PURE__*/React.createElement("div", {
      role: "status",
      className: "rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950 flex flex-wrap items-center justify-between gap-3"
    }, /*#__PURE__*/React.createElement("span", null, atr('legacy_notice', 'This audit was saved in an older format, so it only covers standards. Run it again to get all nine checks.')), typeof props.onRerunAudit === 'function' && /*#__PURE__*/React.createElement("button", {
      type: "button",
      onClick: props.onRerunAudit,
      disabled: !!props.isProcessing,
      className: "min-h-11 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-bold text-white hover:bg-indigo-700 disabled:opacity-50"
    }, atr('rerun_audit', 'Run the audit again'))), /*#__PURE__*/React.createElement("div", {
      className: AUDIT_CARD_CLASS
    }, /*#__PURE__*/React.createElement("h2", {
      id: "audit-standards-heading",
      className: "text-lg font-bold text-slate-900 m-0 mb-2"
    }, dimLabel('standards')), /*#__PURE__*/React.createElement(StandardsSection, {
      standards: legacyStandards,
      resourceKey: auditResourceKey,
      announceToSR: props.announceToSR
    }), /*#__PURE__*/React.createElement(StandardsSection, {
      standards: legacyStandards,
      part: "numbers"
    })));
  }
  if (!comprehensive) return /*#__PURE__*/React.createElement("section", {
    "data-help-key": "alignment_report_panel",
    onKeyDown: handleReportKeyDown,
    className: "curriculum-audit-report max-w-4xl mx-auto h-full overflow-y-auto p-6",
    role: "region",
    "aria-labelledby": "curriculum-audit-report-heading",
    tabIndex: 0,
    lang: emptyTranslated ? undefined : 'en'
  }, /*#__PURE__*/React.createElement("h1", {
    id: "curriculum-audit-report-heading",
    className: "text-xl font-black text-slate-800"
  }, atr('report_title', 'Lesson audit report')), /*#__PURE__*/React.createElement("div", {
    role: "status",
    className: "mt-4 rounded-xl border border-slate-300 bg-slate-50 p-4"
  }, /*#__PURE__*/React.createElement("h2", {
    className: "font-bold text-slate-800"
  }, atr('unavailable_title', 'Audit details are unavailable')), /*#__PURE__*/React.createElement("p", {
    className: "mt-1 text-sm text-slate-700"
  }, atr('unavailable_body', 'This saved audit has no results in it. Regenerate the lesson audit to get all nine checks.'))));
  return /*#__PURE__*/React.createElement("section", {
    "data-help-key": "alignment_report_panel",
    onKeyDown: handleReportKeyDown,
    className: "curriculum-audit-report space-y-4 max-w-4xl mx-auto h-full overflow-y-auto pe-2 pb-10 print:h-auto print:overflow-visible print:pr-0",
    role: "region",
    "aria-labelledby": "curriculum-audit-report-heading",
    tabIndex: 0,
    lang: resolveAuditLanguageTag(comprehensive)
  }, /*#__PURE__*/React.createElement("h1", {
    id: "curriculum-audit-report-heading",
    className: "sr-only"
  }, atr('report_title', 'Lesson audit report')), showAiNotice ? React.createElement(window.AlloAiSetupNotice, {
    t: t,
    kind: 'text'
  }) : null, /*#__PURE__*/React.createElement(AuditFreshnessNotice, {
    freshness: freshness,
    onRerunAudit: props.onRerunAudit,
    isProcessing: props.isProcessing,
    rerunScope: auditRerunScope(generatedContent, props.history)
  }), /*#__PURE__*/React.createElement(FailedReviewsNotice, {
    comp: comprehensive
  }), comprehensive && /*#__PURE__*/React.createElement(ExecutiveSummary, {
    t: t,
    comp: comprehensive,
    reportTitle: generatedContent && generatedContent.title,
    resourceKey: auditResourceKey,
    addToast: props.addToast,
    announceToSR: props.announceToSR,
    isProcessing: props.isProcessing,
    standardsReportCount: standardsReportCount,
    onApplyFixes: props.onApplyFixes,
    hasFixes: lessonHasFixes(props.history),
    earlier: earlierAudit(generatedContent, props.history),
    onSwitchAudit: props.onSwitchAudit,
    onGeneratePreCheck: props.onGeneratePreCheck
  }), comprehensive && /*#__PURE__*/React.createElement(ComprehensiveBlock, {
    comp: comprehensive,
    resourceKey: auditResourceKey,
    announceToSR: props.announceToSR,
    alignmentMapGraph: comprehensive.alignmentMapGraph,
    onConfirmAttribution: props.onConfirmAttribution,
    onExportAlignmentGraph: props.onExportAlignmentGraph,
    onOpenArtifact: props.onOpenArtifact || props.onSelectArtifact || (typeof props.handleRestoreView === 'function' && Array.isArray(props.history) ? function (art) {
      var found = props.history.find(function (h) {
        return h && String(h.id) === String(art && art.id);
      });
      if (found) props.handleRestoreView(found);
    } : undefined)
  }));
}
function alignmentEscapeHtml(v) {
  return String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
function alignmentAuditSummary(comp, opts) {
  var c = comp && typeof comp === 'object' ? comp : {};
  var cfg = opts && typeof opts === 'object' ? opts : {};
  var overall = c.overall && typeof c.overall === 'object' ? c.overall : {};
  var rawScore = typeof overall.score === 'number' && isFinite(overall.score) ? overall.score : typeof overall.provisionalScore === 'number' && isFinite(overall.provisionalScore) ? overall.provisionalScore : null;
  var score = rawScore !== null ? Math.round(rawScore) : null;
  var isProvisional = typeof overall.score !== 'number' && typeof overall.provisionalScore === 'number' && isFinite(overall.provisionalScore);
  var label = auditText(overall.label) || (score !== null ? score + ' / 100' + (isProvisional ? ' (Provisional)' : '') : 'Lesson Audit');
  var dims = [];
  Object.keys(AUDIT_DIMENSION_FALLBACKS).forEach(function (key) {
    var entry = c[key];
    if (!entry || typeof entry !== 'object') return;
    var status = String(entry.status || entry.rating || '').trim();
    // When the AI review set the rating, its reason says more than the scoring note.
    var reviewReason = entry.loweredByReview && entry.llmReview ? entry.llmReview.narrative : '';
    var summary = auditText(entry.overallNarrative || entry.narrative || reviewReason || entry.notes || entry.summary || entry.reason || entry.overview || '');
    dims.push({
      key: key,
      label: dimLabel(key),
      status: status || 'Evaluated',
      word: entry.status ? checkWord(checkKind(entry)) : status || 'Evaluated',
      summary: summary
    });
  });
  var perStandard = c.standards && Array.isArray(c.standards.perStandard) && c.standards.perStandard.length ? c.standards.perStandard : Array.isArray(cfg.reports) ? cfg.reports : [];
  var standards = perStandard.filter(function (s) {
    return s && typeof s === 'object';
  }).map(function (s) {
    return {
      code: String(s.standard || s.code || s.standardCode || s.id || '').trim(),
      status: String(s.overallDetermination || s.status || s.alignment || s.rating || '').trim(),
      summary: auditText(s.adminRecommendation || s.summary || s.analysis && s.analysis.textAlignment && s.analysis.textAlignment.evidence || s.evidence || s.reason || '')
    };
  });
  var standardsCount = Number.isFinite(cfg.standardsReportCount) ? cfg.standardsReportCount : standards.length || (c.standards && typeof c.standards.totalStandards === 'number' ? c.standards.totalStandards : 0);
  var topRecs = Array.isArray(cfg.topRecs) ? cfg.topRecs : Array.isArray(overall.topRecommendations) ? overall.topRecommendations : [];
  var blockingIssues = Array.isArray(overall.blockingIssues) ? overall.blockingIssues.filter(Boolean) : [];
  return {
    score: score,
    isProvisional: isProvisional,
    label: label,
    dimensions: dims,
    dimensionCount: dims.length,
    standards: standards,
    standardsCount: standardsCount,
    topRecs: topRecs.filter(Boolean),
    blockingIssues: blockingIssues
  };
}
function alignmentBuildReportHtml(comp, opts) {
  var cfg = opts && typeof opts === 'object' ? opts : {};
  var esc = alignmentEscapeHtml;
  var audit = alignmentAuditSummary(comp, cfg);
  var title = String(cfg.title || 'Lesson Audit').trim() || 'Lesson Audit';
  var reportLang = resolveAuditLanguageTag(comp) || 'en';
  var reportDir = /^(ar|he|fa|ur|yi|ps|dv)\b/i.test(reportLang) ? 'rtl' : 'ltr';
  var exportedDate = '';
  try {
    exportedDate = new Date().toLocaleDateString(reportLang || typeof document !== 'undefined' && document.documentElement && document.documentElement.lang || undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  } catch (_) {}
  var blockingHtml = audit.blockingIssues && audit.blockingIssues.length ? '<section class="card"><h2>Fix before teaching (' + audit.blockingIssues.length + ')</h2><ul>' + audit.blockingIssues.map(function (b) {
    var txt = typeof b === 'string' ? b : auditText(b.issue || b.message || b.text || b.title || b);
    return '<li>' + esc(txt) + '</li>';
  }).join('') + '</ul></section>' : '';
  var recsHtml = audit.topRecs.length ? '<section class="card"><h2>What to fix first</h2><ol>' + audit.topRecs.map(function (r) {
    var dim = typeof r === 'object' && r.dimension ? '<strong>[' + esc(r.dimension) + ']</strong> ' : '';
    var txt = typeof r === 'string' ? r : auditText(r.text || r.fix || r.recommendation || r.action || r);
    return '<li>' + dim + esc(txt) + '</li>';
  }).join('') + '</ol></section>' : '';
  var stdHtml = audit.standards.length ? '<section class="card"><h2>Standards (' + audit.standardsCount + ')</h2><table><thead><tr><th scope="col">Standard</th><th scope="col">Status</th><th scope="col">Evidence / Notes</th></tr></thead><tbody>' + audit.standards.map(function (s) {
    return '<tr><th scope="row">' + esc(s.code || '—') + '</th><td>' + esc(s.status || '—') + '</td><td>' + esc(s.summary || '—') + '</td></tr>';
  }).join('') + '</tbody></table></section>' : '';
  var dimsHtml = audit.dimensions.length ? '<section class="card"><h2>The checks (' + audit.dimensionCount + ')</h2><table><thead><tr><th scope="col">Check</th><th scope="col">Result</th><th scope="col">Summary</th></tr></thead><tbody>' + audit.dimensions.map(function (d) {
    return '<tr><th scope="row">' + esc(d.label) + '</th><td>' + esc(d.word) + '</td><td>' + esc(d.summary || '—') + '</td></tr>';
  }).join('') + '</tbody></table></section>' : '';
  var summaryLinesHtml = !dimsHtml && !stdHtml && Array.isArray(cfg.summaryLines) && cfg.summaryLines.length ? '<section class="card"><h2>Audit Summary</h2>' + cfg.summaryLines.map(function (l) {
    return '<p>' + esc(l) + '</p>';
  }).join('') + '</section>' : '';
  var readingTheme = String(cfg.readingTheme || 'default');
  var palettes = {
    warm: {
      bg: '#fff1e6',
      fg: '#432714',
      cardBg: '#fffaf5',
      thBg: '#f6dcc9',
      border: '#a85b2f',
      accent: '#c2410c',
      title: '#432714',
      heading: '#7c2d12',
      muted: '#5c3318',
      scheme: 'light'
    },
    sepia: {
      bg: '#f3eadb',
      fg: '#2a1f13',
      cardBg: '#fbf6ec',
      thBg: '#ede0ca',
      border: '#8c6d46',
      accent: '#92400e',
      title: '#2a1f13',
      heading: '#78350f',
      muted: '#574229',
      scheme: 'light'
    },
    blue: {
      bg: '#eef5fc',
      fg: '#16304b',
      cardBg: '#f8fbff',
      thBg: '#dcebfa',
      border: '#3b82f6',
      accent: '#1d4ed8',
      title: '#16304b',
      heading: '#1e3a8a',
      muted: '#2c4c6e',
      scheme: 'light'
    },
    green: {
      bg: '#eef7ec',
      fg: '#123f21',
      cardBg: '#f7fcf6',
      thBg: '#d9eed6',
      border: '#15803d',
      accent: '#15803d',
      title: '#123f21',
      heading: '#14532d',
      muted: '#215732',
      scheme: 'light'
    },
    rose: {
      bg: '#fdf0f4',
      fg: '#561530',
      cardBg: '#fff8fa',
      thBg: '#f9dce5',
      border: '#be185d',
      accent: '#be123c',
      title: '#561530',
      heading: '#881337',
      muted: '#752344',
      scheme: 'light'
    },
    dyslexia: {
      bg: '#faf6e8',
      fg: '#1c1917',
      cardBg: '#fffdf5',
      thBg: '#f2ead2',
      border: '#a16207',
      accent: '#92400e',
      title: '#1c1917',
      heading: '#78350f',
      muted: '#44403c',
      scheme: 'light'
    },
    dim: {
      bg: '#b7bec6',
      fg: '#0b0e14',
      cardBg: '#c9cfd6',
      thBg: '#d7dbe0',
      border: '#475569',
      accent: '#1e3a8a',
      title: '#0b0e14',
      heading: '#0b0e14',
      muted: '#1e293b',
      scheme: 'light'
    },
    dark: {
      bg: '#0f172a',
      fg: '#f1f5f9',
      cardBg: '#1e293b',
      thBg: '#0f172a',
      border: '#475569',
      accent: '#818cf8',
      title: '#e0e7ff',
      heading: '#c7d2fe',
      muted: '#cbd5e1',
      scheme: 'dark'
    },
    highContrast: {
      bg: '#000000',
      fg: '#ffff00',
      cardBg: '#000000',
      thBg: '#000000',
      border: '#ffff00',
      accent: '#ffff00',
      title: '#ffff00',
      heading: '#ffff00',
      muted: '#ffff00',
      scheme: 'dark'
    }
  };
  var pal = palettes[readingTheme] || {
    bg: '#f8fafc',
    fg: '#0f172a',
    cardBg: '#ffffff',
    thBg: '#eef2ff',
    border: '#cbd5e1',
    accent: '#4f46e5',
    title: '#1e1b4b',
    heading: '#4338ca',
    muted: '#475569',
    scheme: 'light'
  };
  var bw = readingTheme === 'highContrast' ? '2px' : '1px';
  return '<!DOCTYPE html><html lang="' + esc(reportLang) + '" dir="' + reportDir + '"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">' + '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; base-uri \'none\'; form-action \'none\'; object-src \'none\'; connect-src \'none\';"><meta name="referrer" content="no-referrer">' + '<title>' + esc(title) + '</title>' + '<style>:root{color-scheme:' + pal.scheme + ';-webkit-print-color-adjust:exact;print-color-adjust:exact}@page{margin:12mm}body{font-family:system-ui,-apple-system,sans-serif;max-width:840px;margin:0 auto;padding:24px 18px;color:' + pal.fg + ';line-height:1.55;background:' + pal.bg + '}header{border-bottom:3px solid ' + pal.accent + ';padding-bottom:10px;margin-bottom:16px}h1{margin:0 0 6px;font-size:20px;color:' + pal.title + '}.meta{display:flex;flex-wrap:wrap;gap:12px;font-size:12px;color:' + pal.muted + '}.stats{display:flex;flex-wrap:wrap;gap:10px;margin-bottom:16px}.stat{flex:1;min-width:120px;background:' + pal.cardBg + ';border:' + bw + ' solid ' + pal.border + ';border-radius:10px;padding:10px;text-align:center}.stat-val{font-size:19px;font-weight:800;color:' + pal.title + '}.stat-lbl{font-size:11px;color:' + pal.muted + ';text-transform:uppercase}.card{background:' + pal.cardBg + ';border:' + bw + ' solid ' + pal.border + ';border-radius:10px;padding:14px 16px;margin-bottom:14px;page-break-inside:avoid}h2{margin:0 0 8px;font-size:13px;text-transform:uppercase;letter-spacing:.05em;color:' + pal.heading + '}table{width:100%;border-collapse:collapse;font-size:12.5px;page-break-inside:auto}thead{display:table-header-group}tr{break-inside:avoid;page-break-inside:avoid}th,td{border:' + bw + ' solid ' + pal.border + ';padding:7px 9px;text-align:start;vertical-align:top;color:' + pal.fg + '}thead th{background:' + pal.thBg + ';color:' + pal.heading + '}ol,ul{margin:0;padding-inline-start:18px}li{margin:4px 0;font-size:13px}footer{margin-top:16px;font-size:11px;color:' + pal.muted + ';text-align:center}@media print{:root{color-scheme:light}body{background:#fff;color:#0f172a;padding:0}header{border-bottom-color:#4f46e5}h1,.stat-val{color:#1e1b4b}.stat,.card{background:#fff;border:1px solid #cbd5e1}h2{color:#4338ca}th,td{border:1px solid #cbd5e1;color:#0f172a}thead th{background:#eef2ff;color:#312e81}.meta,.stat-lbl,footer{color:#475569}}</style>' + '</head><body>' + '<header><h1>' + esc(title) + '</h1><div class="meta">' + '<span><strong>Result:</strong> ' + esc(audit.score !== null && comp && comp.overall && comp.overall.status ? auditHeadline(comp.overall, audit.score, true) : audit.label) + '</span>' + '<span><strong>Standards checked:</strong> ' + audit.standardsCount + '</span>' + (exportedDate ? '<span><strong>Exported:</strong> ' + esc(exportedDate) + '</span>' : '') + '</div></header><main>' + '<div class="stats">' + '<div class="stat"><div class="stat-val">' + (audit.score !== null ? audit.score + '/100' + (audit.isProvisional ? '*' : '') : '—') + '</div><div class="stat-lbl">Score</div></div>' + '<div class="stat"><div class="stat-val">' + audit.standardsCount + '</div><div class="stat-lbl">Standards</div></div>' + '<div class="stat"><div class="stat-val">' + audit.dimensionCount + '</div><div class="stat-lbl">Checks</div></div>' + '</div>' + blockingHtml + recsHtml + stdHtml + dimsHtml + summaryLinesHtml + '</main><footer>Made with AlloFlow Lesson Audit</footer>' + '</body></html>';
}
function alignmentBuildBriefText(comp, opts) {
  var c = comp && typeof comp === 'object' ? comp : {};
  var cfg = opts && typeof opts === 'object' ? opts : {};
  var overall = c.overall && typeof c.overall === 'object' ? c.overall : {};
  var certifiedScore = boundedReportPercent(overall.score);
  var score = certifiedScore !== null ? certifiedScore : boundedReportPercent(overall.provisionalScore);
  var scoreIsProvisional = certifiedScore === null && score !== null;
  var dimTotal = boundedReportCount(overall.totalDimensions, ALL_DIMENSIONS_FOR_RENDER.length);
  var dimApplicable = boundedReportCount(overall.dimensionsApplicable, dimTotal, dimTotal);
  var dimEvaluated = boundedReportCount(overall.dimensionsEvaluated, 0, dimApplicable);
  var perStandard = c.standards && Array.isArray(c.standards.perStandard) && c.standards.perStandard.length ? c.standards.perStandard : Array.isArray(cfg.reports) ? cfg.reports : [];
  var standardsCount = Number.isFinite(cfg.standardsReportCount) ? cfg.standardsReportCount : perStandard.length || (c.standards && typeof c.standards.totalStandards === 'number' ? c.standards.totalStandards : 0);
  var title = auditText(cfg.title) || 'AlloFlow Alignment Brief';
  var lines = [title];
  if (score !== null && (dimEvaluated > 0 || overall.status || overall.label)) {
    lines.push('Overall Alignment: ' + score + '/100' + (scoreIsProvisional ? ' (provisional)' : '') + ' · ' + auditHeadline(overall, score, Math.max(1, dimEvaluated)));
  } else if (c.standards && c.standards.status) {
    lines.push('Overall Alignment: ' + alignmentMapStatus(c.standards.status));
  } else {
    lines.push('Overall Alignment: ' + auditHeadline(overall, score, dimEvaluated));
  }
  var metaParts = [];
  if (dimEvaluated > 0) metaParts.push(dimEvaluated + ' of ' + dimApplicable + ' checks evaluated');
  if (standardsCount > 0) metaParts.push(standardsCount + (standardsCount === 1 ? ' standard covered' : ' standards covered'));
  if (metaParts.length) lines.push(metaParts.join(' · '));
  if (perStandard.length > 0) {
    lines.push('', 'STANDARDS COVERED');
    perStandard.forEach(function (rep, idx) {
      if (!rep || typeof rep !== 'object') return;
      var code = auditText(rep.standard || rep.code || rep.standardCode || rep.id) || 'Standard ' + (idx + 1);
      var st = alignmentMapStatus(rep.overallDetermination || rep.status || rep.alignment || rep.rating);
      var ev = auditText(rep.analysis && rep.analysis.textAlignment && rep.analysis.textAlignment.evidence || rep.summary || rep.evidence);
      lines.push('- ' + code + ' [' + st + ']' + (ev ? ': ' + ev : ''));
    });
  }
  var alignedItems = [];
  ALL_DIMENSIONS_FOR_RENDER.forEach(function (dim) {
    if (checkKind(c[dim]) === 'good') {
      var sent = checkSentence(dim, c[dim], 'good');
      alignedItems.push('- ' + dimLabel(dim) + (sent ? ': ' + sent : ''));
    }
  });
  perStandard.forEach(function (rep) {
    if (_arIsStandardAligned(rep)) {
      var code = auditText(rep.standard || rep.code || rep.standardCode);
      if (code) alignedItems.push('- Standard ' + code + ': Aligned');
    }
  });
  if (alignedItems.length > 0) {
    lines.push('', 'ALIGNED ITEMS');
    alignedItems.forEach(function (item) {
      lines.push(item);
    });
  }
  var gapLines = [];
  var seenGaps = Object.create(null);
  var pushGap = function (label, text) {
    var clean = String(text || '').replace(/\s+/g, ' ').trim();
    if (!clean) return;
    var dedupKey = clean.toLowerCase();
    if (seenGaps[dedupKey]) return;
    seenGaps[dedupKey] = true;
    gapLines.push('- ' + (label ? '[' + label + '] ' : '') + clean);
  };
  var recs = Array.isArray(cfg.topRecs) && cfg.topRecs.length ? cfg.topRecs : extractTopRecommendations(c, 12);
  recs.forEach(function (r) {
    if (!r) return;
    if (typeof r === 'string') pushGap('', r);else pushGap(auditText(r.dimension), auditText(r.text || r.fix || r.recommendation || r.action));
  });
  ALL_DIMENSIONS_FOR_RENDER.forEach(function (dim) {
    var kind = checkKind(c[dim]);
    if (kind === 'fix' || kind === 'better') {
      pushGap(dimLabel(dim), checkSentence(dim, c[dim], kind));
    }
  });
  perStandard.forEach(function (rep) {
    if (!_arIsStandardGap(rep)) return;
    var code = auditText(rep.standard || rep.code || rep.standardCode || 'Standard');
    if (Array.isArray(rep.gaps)) {
      rep.gaps.forEach(function (g) {
        pushGap(code, auditText(g));
      });
    }
    if (rep.adminRecommendation || rep.recommendation) pushGap(code, auditText(rep.adminRecommendation || rep.recommendation));
  });
  if (gapLines.length > 0) {
    lines.push('', 'GAP RECOMMENDATIONS');
    gapLines.forEach(function (item) {
      lines.push(item);
    });
  }
  return lines.join('\n').trim();
}
AlignmentReportView.helpers = Object.freeze({
  swapAudit: swapAudit,
  earlierAudit: earlierAudit,
  alignmentAuditSummary: alignmentAuditSummary,
  alignmentBuildReportHtml: alignmentBuildReportHtml,
  alignmentBuildBriefText: alignmentBuildBriefText
});

  window.AlloModules = window.AlloModules || {};
  window.AlloModules.AlignmentReportView = AlignmentReportView;
  window.AlloModules.AuditResourceFreshness = { fingerprint: auditResourceFingerprint, snapshot: auditResourceSnapshot, compute: computeAuditFreshness };
  window.AlloModules.ViewAlignmentReportModule = true;
})();
