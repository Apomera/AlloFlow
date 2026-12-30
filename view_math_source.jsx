
// ── Inline parametric diagram renderer — DELEGATE (canonical impl in utils_pure / UtilsPure) ──
function _renderDiagramSvg(tool, state, titleText) {
  try {
    // Canonical impl lives in utils_pure (window.AlloModules.UtilsPure) — shared with QuizView so
    // math + quiz never drift. Delegate to it; null if not loaded (caller falls back to the button).
    var _U = (typeof window !== 'undefined' && window.AlloModules && window.AlloModules.UtilsPure);
    return (_U && typeof _U._renderDiagramSvg === 'function') ? _U._renderDiagramSvg(tool, state, titleText) : null;
  } catch (error) {
    try { console.warn('[MathView] Could not render restored manipulative diagram:', error); } catch (_) {}
    return null;
  }
}

function _mathIsGlobalMuted() {
  if (typeof window === 'undefined') return false;
  try {
    if (typeof window.__alloIsGlobalMuted === 'function' && window.__alloIsGlobalMuted()) return true;
  } catch (_) {}
  return !!(window.__alloGlobalMuted || window._alloGlobalMute || window.__alloMuted);
}

var _MATH_CRISIS_SELF_RE = /\b(kill\s+my\s*self|suicid\w*|end\s+my\s+life|want\s+to\s+die|wanna\s+die|don['’]?t\s+want\s+to\s+live|better\s+off\s+dead|hurt\s+my\s*self|harm(?:ing)?\s+my\s*self|cut(?:ting)?\s+my\s*self|self[- ]?harm|overdos\w*|hang\s+my\s*self|shoot\s+my\s*self|jump\s+off\s+a\s+bridge)\b/i;
var _MATH_CRISIS_ABUSE_RE = /\b(?:(?:my\s+(?:dad|mom|father|mother|stepdad|stepmom|uncle|aunt|brother|sister|parent|coach|teacher|babysitter|neighbor)\s+(?:hits?|beats?|hurts?|abuses?|touches?|molests?)\s+me)|(?:being\s+(?:abused|beaten|molested|hurt)\s+at\s+home)|(?:not\s+safe\s+at\s+home)|(?:hits?\s+me\s+(?:at\s+home|every\s+day|all\s+the\s+time))|(?:touched\s+me\s+(?:inappropriately|badly|where))|(?:afraid\s+to\s+go\s+home)|(?:sexually\s+abused?))\b/i;
var _MATH_CRISIS_OTHERS_RE = /\b(?:shoot\s+up\s+(?:the\s+|my\s+)?school|bring\s+a\s+(?:gun|knife|weapon)\s+to\s+school|bomb\s+(?:the\s+|my\s+)?school|kill\s+(?:my\s+)?(?:classmates|teacher|everyone|them)|hurt\s+(?:my\s+)?(?:classmates|teacher|everyone)|stab\s+(?:someone|my\s+classmate|him|her|them))\b/i;
var _MATH_CRISIS_MSG = 'If you or someone you know is struggling or in crisis, please reach out for free, confidential support right away: call or text 988 (Suicide & Crisis Lifeline), text HOME to 741741 (Crisis Text Line), or call 911 in an emergency. Please also talk to a trusted teacher, counselor, or family member.';
function _mathScreenCrisis(value, onSafetyFlag) {
  var text = String(value == null ? '' : value);
  try { text = text.normalize('NFKC'); } catch (_) {}
  text = text.replace(/[\u00AD\u034F\u061C\u180E\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF]/g, '').trim();
  if (!text) return { blocked: false, message: '' };
  var hit = null;
  var flagFn = typeof onSafetyFlag === 'function' ? onSafetyFlag : null;
  try {
    if (typeof window !== 'undefined') {
      if (window.SelHub && typeof window.SelHub.safeRehearseCheck === 'function') {
        var sr = window.SelHub.safeRehearseCheck(text, { toolId: 'view_math', onSafetyFlag: flagFn });
        if (sr && (sr.action === 'block' || sr.action === 'crisis' || sr.safe === false || sr.tier >= 3 || sr.blocked === true)) hit = sr;
      }
      if (!hit && window.SelHub && typeof window.SelHub.scanForCrisis === 'function') {
        var sc = window.SelHub.scanForCrisis(text);
        if (sc && (sc.tier >= 3 || sc.crisis === true || sc.flagged === true)) hit = sc;
      }
      if (!hit) {
        var checker = (window.__alloShared && window.__alloShared.SafetyContentChecker)
          || window.SafetyContentChecker
          || (window.AlloModules && (window.AlloModules.SafetyChecker || window.AlloModules.SafetyContentChecker));
        if (checker) {
          var fn = typeof checker.check === 'function' ? checker.check
            : typeof checker.checkContent === 'function' ? checker.checkContent
            : typeof checker.checkText === 'function' ? checker.checkText
            : typeof checker.screenText === 'function' ? checker.screenText : null;
          if (fn) {
            var res = fn.call(checker, text);
            hit = Array.isArray(res)
              ? res.find(function (f) { return f && (f.severity === 'critical' || f.category === 'self_harm' || f.category === 'abuse_disclosure' || f.category === 'harm_to_others'); })
              : (res && (res.isCrisis || res.blocked || res.flagged || res.level === 'critical' || res.severity === 'critical' || res.category === 'self_harm' || res.category === 'abuse_disclosure' || res.category === 'harm_to_others') ? res : null);
          }
        }
      }
    }
  } catch (_) {}
  if (!hit) {
    if (_MATH_CRISIS_SELF_RE.test(text)) hit = { category: 'self_harm', severity: 'critical' };
    else if (_MATH_CRISIS_ABUSE_RE.test(text)) hit = { category: 'abuse_disclosure', severity: 'critical' };
    else if (_MATH_CRISIS_OTHERS_RE.test(text)) hit = { category: 'harm_to_others', severity: 'critical' };
  }
  if (hit) {
    if (flagFn) { try { flagFn({ tool: 'view_math', source: 'view_math', category: hit.category || 'self_harm', severity: 'critical', context: text.slice(0, 120), timestamp: Date.now() }); } catch (_) {} }
    try { if (typeof window !== 'undefined' && window.SelHub && typeof window.SelHub.showCrisisModal === 'function') window.SelHub.showCrisisModal({ toolName: 'Math Practice', contentSnippet: text.slice(0, 200) }); } catch (_) {}
    return { blocked: true, category: hit.category || 'self_harm', message: (typeof hit.message === 'string' && hit.message.indexOf('988') !== -1) ? hit.message : _MATH_CRISIS_MSG };
  }
  return { blocked: false, message: '' };
}

function _mathSanitizeInlineSvg(rawSvg) {
  if (typeof rawSvg !== 'string' || !rawSvg.trim()) return '';
  if (typeof window !== 'undefined' && typeof window.sanitizeSvgGraph === 'function') {
    try {
      var sanitized = window.sanitizeSvgGraph(rawSvg);
      return typeof sanitized === 'string' ? sanitized : '';
    } catch (_) {
      return '';
    }
  }
  if (/<\s*(?:script|foreignObject|iframe|object|embed)\b|\bon[a-z]+\s*=|javascript:|data\s*:\s*text\/html/i.test(rawSvg)) {
    return '';
  }
  return rawSvg;
}

// Student AI-off: without usable AI, hints come from authored steps (math_helpers
// holds back the final step when there are several), so the button shows only
// while an authored hint is left. Host-blocked or policy-off = unusable. The AI
// call goes through the host handler, so an absent global alone does not hide it.
function _mathViewAiUsable() {
  if (typeof window === 'undefined') return false;
  try {
    if (window.__alloStudentAiDisabled === true || window.__alloOfflineOnly === true || window.__alloAiSecretsLocked === true) return false;
    var qr = window.__alloQrStudentMode;
    if (qr === true || (qr && typeof qr === 'object' && (qr.aiDisabled === true || qr.aiPolicy === 'off'))) return false;
    var managed = window.ALLOFLOW_MANAGED_AI_POLICY;
    if (managed && typeof managed === 'object' && (managed.aiEnabled === false || managed.aiDisabled === true || managed.mode === 'off' || managed.locked === true)) return false;
    var sp = window.AlloModules && window.AlloModules.StudentPolicy;
    if (sp && typeof sp.isAiDisabled === 'function' && sp.isAiDisabled() === true) return false;
    if (window.callGemini && window.callGemini._alloQrBlocked) return false;
    if (typeof window.__alloAiUsable === 'function') return !!window.__alloAiUsable('text', window.callGemini);
    return true;
  } catch (_) {
    return false;
  }
}
function _mathHintLimit(problem, question, ai) {
  var available = typeof window !== 'undefined' && window.AlloModules?.MathHelpers?.mathHintLimit;
  return typeof available === 'function' ? available(problem.steps, question, problem.answer, ai)
    : ai ? 3 : problem.steps?.length || /\d/.test(question) ? 2 : 0;
}

function _mathStableHash(value) {
  var text = String(value == null ? '' : value);
  var hash = 2166136261;
  for (var i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(36);
}

function _mathProblemKey(problem, index, resourceId) {
  var suppliedKey = problem && _mathScalarText(problem.id != null ? problem.id : problem.problemId).trim();
  if (suppliedKey) {
    return Object.prototype.hasOwnProperty.call(Object.prototype, suppliedKey)
      ? 'problem-id-' + _mathStableHash((resourceId || 'math') + '|' + suppliedKey)
      : suppliedKey;
  }
  var seed = [
    resourceId || 'legacy-math',
    problem && (problem.question || problem.problem || ''),
    problem && (problem.answer || problem.correct_answer || ''),
    problem && (problem.taskType || ''),
  ].join('|');
  return 'problem-' + _mathStableHash(seed) + '-' + index;
}

function _mathEscapeHtml(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function _mathUniqueProblemKey(base, index, used) {
  var key = base;
  var collision = 0;
  while (used.has(key)) key = `${base}-duplicate-${index}-${++collision}`;
  used.add(key);
  return key;
}

function mathAuditWork(problems, studentAnswers, checkResults, hintData, resourceId) {
  var list = Array.isArray(problems) ? problems.filter(p => p && typeof p === 'object' && !Array.isArray(p)) : [];
  var ans = studentAnswers && typeof studentAnswers === 'object' ? studentAnswers : {};
  var checks = checkResults && typeof checkResults === 'object' ? checkResults : {};
  var hints = hintData && typeof hintData === 'object' ? hintData : {};
  var attemptedCount = 0;
  var checkedCount = 0;
  var correctCount = 0;
  var partialCount = 0;
  var scoreSum = 0;
  var scoredCount = 0;
  var totalHintsUsed = 0;
  var solutionsViewedCount = 0;
  var usedKeys = new Set();
  var keys = list.map((prob, idx) =>
    _mathUniqueProblemKey(String(prob.__viewKey || _mathProblemKey(prob, idx, resourceId)), idx, usedKeys));
  var rows = list.map(function (prob, idx) {
    var key = keys[idx];
    // Row numbers in legacy files must never reuse another problem's explicit id.
    var allowIndex = !usedKeys.has(String(idx));
    var answerVal = Object.prototype.hasOwnProperty.call(ans, key) ? ans[key]
      : (allowIndex && Object.prototype.hasOwnProperty.call(ans, idx) ? ans[idx] : '');
    var studentWork = String(answerVal == null ? '' : answerVal).trim();
    var cr = Object.prototype.hasOwnProperty.call(checks, key) ? checks[key]
      : (allowIndex && Object.prototype.hasOwnProperty.call(checks, idx) ? checks[idx] : null);
    var hintEntry = Object.prototype.hasOwnProperty.call(hints, key) ? hints[key]
      : (allowIndex && Object.prototype.hasOwnProperty.call(hints, idx) ? hints[idx] : null);
    var hintsUsed = Math.max(
      Number(cr && cr.hintsUsed) || 0,
      Number(hintEntry && hintEntry.count) || (Array.isArray(hintEntry && hintEntry.hints) ? hintEntry.hints.length : 0)
    );
    var solutionViewed = !!(cr && cr.solutionViewed === true);
    if (studentWork) attemptedCount += 1;
    var verdict = cr && cr.checked === true && ['correct', 'partial', 'incorrect'].indexOf(cr.verdict) !== -1 ? cr.verdict : null;
    var rawScore = verdict ? cr.score : null;
    var numeric = typeof rawScore === 'number' || (typeof rawScore === 'string' && rawScore.trim() !== '');
    var score = numeric && Number.isFinite(Number(rawScore)) ? Math.max(0, Math.min(100, Math.round(Number(rawScore)))) : null;
    if (verdict) {
      checkedCount += 1;
      if (verdict === 'correct') correctCount += 1;
      if (verdict === 'partial') partialCount += 1;
      if (score !== null) { scoreSum += score; scoredCount += 1; }
    }
    totalHintsUsed += hintsUsed;
    if (solutionViewed) solutionsViewedCount += 1;
    return {
      index: idx,
      key: key,
      title: String(prob.title || ('Problem ' + (idx + 1))),
      question: String(prob.question || prob.problem || ''),
      answer: prob.answer != null ? String(prob.answer) : '',
      steps: Array.isArray(prob.steps) ? prob.steps : [],
      studentWork: studentWork,
      verdict: verdict,
      score: score,
      feedback: cr && typeof cr.feedback === 'string' ? cr.feedback : '',
      hintsUsed: hintsUsed,
      solutionViewed: solutionViewed
    };
  });
  return {
    totalProblems: rows.length,
    attemptedCount: attemptedCount,
    checkedCount: checkedCount,
    correctCount: correctCount,
    partialCount: partialCount,
    scoredCount: scoredCount,
    avgScore: scoredCount > 0 ? Math.round(scoreSum / scoredCount) : null,
    totalHintsUsed: totalHintsUsed,
    solutionsViewedCount: solutionsViewedCount,
    rows: rows
  };
}

function _mathExportPalette(themeKey) {
  var palettes = {
    'default': {
      scheme: 'light', bg: '#ffffff', text: '#0f172a', h1: '#1e1b4b', h2: '#1e293b',
      muted: '#475569', accent: '#4338ca', border: '#cbd5e1', footerBorder: '#e2e8f0',
      cardBg: '#ffffff', overrideBg: '#ecfdf5', overrideBorder: '#059669',
      badgeBg: '#f1f5f9', badgeText: '#334155', badgeBorder: '#cbd5e1',
      okBg: '#dcfce7', okText: '#166534', okBorder: '#86efac',
      partialBg: '#fef3c7', partialText: '#92400e', partialBorder: '#fcd34d',
      badBg: '#fee2e2', badText: '#991b1b', badBorder: '#fca5a5',
      metaBg: '#eef2ff', metaText: '#3730a3', metaBorder: '#c7d2fe',
      workBg: '#f8fafc', workBorder: '#4f46e5',
      fbBg: '#fffbeb', fbText: '#334155', fbBorder: '#fde68a',
      keyBg: '#f0fdf4', keyText: '#065f46', keyBorder: '#bbf7d0'
    },
    warm: {
      scheme: 'light', bg: '#fdf6e7', text: '#241b12', h1: '#312e81', h2: '#241b12',
      muted: '#4b3b2c', accent: '#3730a3', border: '#d4c3a3', footerBorder: '#d4c3a3',
      cardBg: '#fffaf0', overrideBg: '#eef6ee', overrideBorder: '#15803d',
      badgeBg: '#f5ead6', badgeText: '#241b12', badgeBorder: '#c9b38f',
      okBg: '#e2f4e7', okText: '#14532d', okBorder: '#86c89a',
      partialBg: '#faecc8', partialText: '#78350f', partialBorder: '#d4a74a',
      badBg: '#fae0e0', badText: '#7f1d1d', badBorder: '#d99898',
      metaBg: '#ece8f8', metaText: '#312e81', metaBorder: '#b8b0de',
      workBg: '#f5ead6', workBorder: '#3730a3',
      fbBg: '#f9efd4', fbText: '#3b2608', fbBorder: '#d4b46a',
      keyBg: '#e6f4ea', keyText: '#14532d', keyBorder: '#86c89a'
    },
    sepia: {
      scheme: 'light', bg: '#f5ecd9', text: '#2a2016', h1: '#2e2214', h2: '#2a2016',
      muted: '#4a3a28', accent: '#4338ca', border: '#cab798', footerBorder: '#cab798',
      cardBg: '#faf3e3', overrideBg: '#e8f2e6', overrideBorder: '#166534',
      badgeBg: '#ede0c7', badgeText: '#2a2016', badgeBorder: '#bfa986',
      okBg: '#dfefe0', okText: '#14532d', okBorder: '#7ab88a',
      partialBg: '#f5e4bc', partialText: '#78350f', partialBorder: '#c89b44',
      badBg: '#f5dada', badText: '#7f1d1d', badBorder: '#cf8e8e',
      metaBg: '#e8e4f0', metaText: '#312e81', metaBorder: '#aea7ce',
      workBg: '#ede0c7', workBorder: '#4338ca',
      fbBg: '#f2e4c2', fbText: '#3a270b', fbBorder: '#c8a560',
      keyBg: '#e2f0e3', keyText: '#14532d', keyBorder: '#7ab88a'
    },
    blue: {
      scheme: 'light', bg: '#ebf4ff', text: '#0c1c30', h1: '#1e3a8a', h2: '#0f2744',
      muted: '#334e6e', accent: '#1d4ed8', border: '#b3cdec', footerBorder: '#b3cdec',
      cardBg: '#f5f9ff', overrideBg: '#e4f7ef', overrideBorder: '#047857',
      badgeBg: '#dceafb', badgeText: '#0f2744', badgeBorder: '#9ec0e6',
      okBg: '#d8f3e5', okText: '#14532d', okBorder: '#74c69d',
      partialBg: '#f8ecc9', partialText: '#78350f', partialBorder: '#d6ae55',
      badBg: '#fadcdc', badText: '#7f1d1d', badBorder: '#dc9393',
      metaBg: '#dde8fc', metaText: '#1e3a8a', metaBorder: '#9bb8ef',
      workBg: '#e1eefa', workBorder: '#1d4ed8',
      fbBg: '#f7eed2', fbText: '#3b2608', fbBorder: '#d4b36a',
      keyBg: '#ddf3e8', keyText: '#065f46', keyBorder: '#7cc7a2'
    },
    green: {
      scheme: 'light', bg: '#ebf6ee', text: '#0f2618', h1: '#14532d', h2: '#143822',
      muted: '#31523d', accent: '#15803d', border: '#b2d4bc', footerBorder: '#b2d4bc',
      cardBg: '#f4fbf6', overrideBg: '#def3e5', overrideBorder: '#15803d',
      badgeBg: '#dceee2', badgeText: '#143822', badgeBorder: '#9cc4a8',
      okBg: '#d4f0dc', okText: '#14532d', okBorder: '#6ebe88',
      partialBg: '#f6ecc7', partialText: '#78350f', partialBorder: '#cfa74e',
      badBg: '#f8dcdc', badText: '#7f1d1d', badBorder: '#d99393',
      metaBg: '#e2ecf8', metaText: '#1e3a8a', metaBorder: '#a3bde0',
      workBg: '#e1f1e6', workBorder: '#15803d',
      fbBg: '#f5edd0', fbText: '#3b2608', fbBorder: '#ccb068',
      keyBg: '#d9f0e0', keyText: '#14532d', keyBorder: '#78c08e'
    },
    rose: {
      scheme: 'light', bg: '#fdf1f3', text: '#2b121a', h1: '#881337', h2: '#4c1125',
      muted: '#5e3040', accent: '#be123c', border: '#e5bcc6', footerBorder: '#e5bcc6',
      cardBg: '#fff7f8', overrideBg: '#e8f5ee', overrideBorder: '#15803d',
      badgeBg: '#f6e1e6', badgeText: '#4c1125', badgeBorder: '#d9a6b3',
      okBg: '#def3e6', okText: '#14532d', okBorder: '#7ac294',
      partialBg: '#f9ecd0', partialText: '#78350f', partialBorder: '#d6ae55',
      badBg: '#fad8de', badText: '#881337', badBorder: '#dd94a2',
      metaBg: '#efe5f8', metaText: '#4c1d95', metaBorder: '#c2ace0',
      workBg: '#f7e5ea', workBorder: '#be123c',
      fbBg: '#f9efd5', fbText: '#3b2608', fbBorder: '#d4b46a',
      keyBg: '#e2f4ea', keyText: '#065f46', keyBorder: '#82c59d'
    },
    dyslexia: {
      scheme: 'light', bg: '#faf6dc', text: '#1c1b12', h1: '#1e1b4b', h2: '#1c1b12',
      muted: '#454229', accent: '#3730a3', border: '#d2ca98', footerBorder: '#d2ca98',
      cardBg: '#fdfbe9', overrideBg: '#e7f4e8', overrideBorder: '#15803d',
      badgeBg: '#f0e9c2', badgeText: '#1c1b12', badgeBorder: '#c4ba80',
      okBg: '#dff2e1', okText: '#14532d', okBorder: '#78bf86',
      partialBg: '#f7e6b7', partialText: '#713f12', partialBorder: '#cca040',
      badBg: '#f8dbdb', badText: '#7f1d1d', badBorder: '#d89090',
      metaBg: '#ebe8f5', metaText: '#312e81', metaBorder: '#b2acd6',
      workBg: '#f2ecc8', workBorder: '#3730a3',
      fbBg: '#f6ebc0', fbText: '#3a270b', fbBorder: '#c9aa5c',
      keyBg: '#e3f3e5', keyText: '#14532d', keyBorder: '#7ec28b'
    },
    dim: {
      scheme: 'light', bg: '#cfd5dc', text: '#111827', h1: '#1e1b4b', h2: '#111827',
      muted: '#26303d', accent: '#312e81', border: '#8c96a4', footerBorder: '#8c96a4',
      cardBg: '#dce1e7', overrideBg: '#cde6d8', overrideBorder: '#14532d',
      badgeBg: '#e4e8ed', badgeText: '#111827', badgeBorder: '#7d8796',
      okBg: '#cae6d5', okText: '#0f3d21', okBorder: '#5ca377',
      partialBg: '#ebe0be', partialText: '#5c2808', partialBorder: '#b08938',
      badBg: '#ebd0d0', badText: '#6e1414', badBorder: '#b87676',
      metaBg: '#d8dff0', metaText: '#1e1b4b', metaBorder: '#8c9ac4',
      workBg: '#e4e8ed', workBorder: '#312e81',
      fbBg: '#eae0c4', fbText: '#2c1d06', fbBorder: '#a88c48',
      keyBg: '#cce6d8', keyText: '#0f3d21', keyBorder: '#5ca377'
    },
    dark: {
      scheme: 'dark', bg: '#0f172a', text: '#f1f5f9', h1: '#e0e7ff', h2: '#f8fafc',
      muted: '#cbd5e1', accent: '#818cf8', border: '#334155', footerBorder: '#334155',
      cardBg: '#1e293b', overrideBg: '#064e3b', overrideBorder: '#34d399',
      badgeBg: '#334155', badgeText: '#f1f5f9', badgeBorder: '#475569',
      okBg: '#064e3b', okText: '#a7f3d0', okBorder: '#34d399',
      partialBg: '#451a03', partialText: '#fde68a', partialBorder: '#f59e0b',
      badBg: '#450a0a', badText: '#fecaca', badBorder: '#f87171',
      metaBg: '#1e1b4b', metaText: '#c7d2fe', metaBorder: '#6366f1',
      workBg: '#0f172a', workBorder: '#818cf8',
      fbBg: '#422006', fbText: '#fef3c7', fbBorder: '#d97706',
      keyBg: '#052e16', keyText: '#bbf7d0', keyBorder: '#22c55e'
    },
    highContrast: {
      scheme: 'dark', bg: '#000000', text: '#ffffff', h1: '#ffff00', h2: '#ffff00',
      muted: '#ffffff', accent: '#ffff00', border: '#ffffff', footerBorder: '#ffffff',
      cardBg: '#000000', overrideBg: '#000000', overrideBorder: '#ffff00',
      badgeBg: '#000000', badgeText: '#ffff00', badgeBorder: '#ffff00',
      okBg: '#000000', okText: '#00ff88', okBorder: '#00ff88',
      partialBg: '#000000', partialText: '#ffff00', partialBorder: '#ffff00',
      badBg: '#000000', badText: '#ff8080', badBorder: '#ff8080',
      metaBg: '#000000', metaText: '#00ffff', metaBorder: '#00ffff',
      workBg: '#000000', workBorder: '#ffff00',
      fbBg: '#000000', fbText: '#ffff00', fbBorder: '#ffff00',
      keyBg: '#000000', keyText: '#00ff88', keyBorder: '#00ff88'
    }
  };
  var key = typeof themeKey === 'string' && Object.prototype.hasOwnProperty.call(palettes, themeKey) ? themeKey : 'default';
  return palettes[key];
}

function _ensureMathViewA11yCss() {
  try {
    if (typeof document === 'undefined' || !document.head) return;
    if (document.getElementById('allo-math-view-a11y-css')) return;
    var st = document.createElement('style');
    st.id = 'allo-math-view-a11y-css';
    st.textContent = [
      '[data-math-view="true"] :is(button,a,input,select,textarea,summary){touch-action:manipulation;box-sizing:border-box}',
      '[data-math-view="true"] :is([data-math-feedback],[data-help-key="math_problem"]):focus-visible{outline:3px solid currentColor;outline-offset:3px}',
      // Reuse the compact lesson layout after leaving full-page mode. Otherwise
      // the three toolbars can reduce a large-text worksheet to a single line.
      '@media screen {',
      '  [data-student-lesson-activity="math"][data-activity-notices-inline]:not([data-student-activity-shell]):has(#workspace-preview-pane > [data-lesson-resource-bar]) { container:allo-lesson / size }',
      '  [data-math-view="true"] { overflow-wrap:anywhere; container:math-worksheet / inline-size }',
      '  [data-math-view="true"] :is(button,summary,[data-math-continue]) { max-inline-size:100%; white-space:normal; overflow-wrap:anywhere }',
      '  [data-math-view="true"] :is([data-math-hint] > div,[data-math-feedback] div,[data-math-feedback] span) { min-inline-size:0 }',
      '  [data-math-view="true"] :is([data-math-feedback],[data-math-hint],[data-math-practice-input],[data-math-self-input]) { scroll-margin-block:10px }',
      '}',
      '@media screen and (pointer:coarse) {',
      '  [data-math-view="true"] :is(textarea, input[type=text]) { font-size:max(16px,1rem)!important }',
      '}',
      '@media screen and (max-width:767px) {',
      '  [data-math-view="true"] { padding-inline-end:0!important }',
      '}',
      '@container allo-lesson (max-height:24rem) or ((max-width:17rem) and (max-height:32rem)) or ((max-height:31rem) and (orientation:landscape)) or ((min-width:640px) and (max-width:48rem) and (max-height:44rem)) {',
      '  [data-student-lesson-activity="math"] #workspace-preview-pane :is(#screenshot-target,[data-math-view="true"]) { height:auto; overflow:visible }',
      '}',
      '@container math-worksheet (max-width:23rem) {',
      '  [data-math-view="true"] :is(button:not([data-math-jump]),summary,[data-math-continue]) { padding-inline:8px }',
      '  [data-math-view="true"] :is([data-math-heading],[data-math-question],[data-math-diagram],[data-math-hint],[data-math-marker-line],[data-math-compare],[data-math-feedback] > div:not([role]),[data-math-feedback]:not([data-math-compare]) > div[role] > div) { padding-inline:10px }',
      '  [data-math-view="true"] :is([data-math-question],[data-math-feedback] > div[role] > div,summary) { flex-wrap:wrap; gap:8px }',
      '  [data-math-view="true"] section [data-math-indent] { margin-inline-start:0 }',
      '  [data-math-view="true"] [data-math-hint] { column-gap:6px }',
      '  [data-math-view="true"] [data-math-practice-input] { padding-inline:12px!important; min-height:4.5em }',
      '  [data-math-view="true"] [data-math-writing-icon] { display:none }',
      '  [data-math-view="true"] [data-math-marker-controls] { display:grid; grid-template-columns:1fr 1fr; gap:6px }',
      '  [data-math-marker-controls] > div { grid-row:1; grid-column:1/-1 }',
      '  [data-math-marker-controls] > button { justify-self:center; min-inline-size:44px }',
      '}',
    // The slider thumb and the ticks share exactly the same travel.
      '[data-math-marker-line] input[type=range]{-webkit-appearance:none;appearance:none;position:absolute;inset:0;display:block;width:100%;height:56px;margin:0;padding:0;border:0!important;border-radius:9px;background:transparent!important;cursor:pointer;touch-action:pan-y}',
      '[data-math-marker-line] input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;appearance:none;width:28px;height:28px;border:3px solid white;border-radius:50%;background:#0f766e;box-shadow:0 0 0 2px #134e4a}',
      '[data-math-marker-line] input[type=range]::-moz-range-thumb{box-sizing:border-box;width:28px;height:28px;border:3px solid white;border-radius:50%;background:#0f766e;box-shadow:0 0 0 2px #134e4a}',
      '[data-math-marker-line] input[type=range]::-moz-range-track{background:transparent}',
      '[data-math-marker-line] input[type=range]:disabled{opacity:1;cursor:default}',
      '@media(forced-colors:active){[data-math-marker-line] input[type=range]{appearance:auto;accent-color:Highlight}[data-math-marker-line] [aria-hidden=true]{forced-color-adjust:none;color:CanvasText!important}}',
      '[data-math-view="true"] [data-math-steps-rail="true"]{padding-inline-start:1rem;border-inline-start:2px solid #e2e8f0}',
      '[data-math-view="true"] :is(button,a,input,select,textarea,summary,[tabindex="0"]):focus-visible{outline:3px solid #4338ca;outline-offset:2px}',
      '[data-math-figure]{max-inline-size:100%;margin-block:4px 8px}[data-math-figure][data-model]{max-inline-size:460px;margin-inline:auto}',
      '[data-math-zoom]{display:flex;align-items:center;flex-wrap:wrap;justify-content:center;gap:6px;margin-block-end:8px;color:#243e64;font-size:max(.875rem,15px);font-weight:700}',
      '[data-math-zoom] button{min-inline-size:44px;min-block-size:44px;line-height:1.15;padding:4px 10px;background:white;color:#3730a3;border:1px solid #8888ba;border-radius:10px;font:inherit;cursor:pointer}',
      '[data-math-zoom] button:not([data-math-fit]){padding-inline:4px;font-size:max(22px,1em)}',
      '[data-math-zoom] button:hover:not([aria-disabled=true]){background:#eef2ff;border-color:#4338ca}',
      '[data-math-zoom] button[aria-disabled=true]{color:#536276;background:#f1f5f9;border-color:#cbd5e1;cursor:default}',
      '[data-math-zoom] output{text-align:center;min-inline-size:4.3ch;font-variant-numeric:tabular-nums;color:inherit}',
      '[data-math-figure] .svg-container{display:block;position:relative;overflow:auto;max-inline-size:100%;max-block-size:60vh;max-block-size:min(60dvh,36rem);scroll-behavior:auto;touch-action:pan-x pan-y pinch-zoom}',
      '[data-math-picture]{line-height:0;width:100%}',
      '[data-math-picture]>svg[viewBox]{display:block;margin-inline:auto;width:calc(100% * var(--diagram-scale))!important;max-width:none!important;height:auto!important;max-height:none!important}',
      '@media screen{[data-math-picture]>svg[viewBox]{width:calc(min(100%, min(59dvh,35rem) * var(--math-figure-ratio,100)) * var(--diagram-scale))!important}}',
      '[data-math-picture]>svg:not([viewBox]){display:block;zoom:var(--diagram-scale);max-width:none!important}',
      '[data-math-graphic-text] summary{display:list-item;min-height:44px;line-height:1.35;padding:10px 4px;color:#3730a3;font-size:max(.875rem,15px);font-weight:700;cursor:pointer;list-style:disclosure-closed inside}',
      '[data-math-graphic-text][open] summary{list-style-type:disclosure-open}',
      '[data-math-graphic-text] p{margin:0 0 6px;white-space:pre-line;overflow-wrap:anywhere;line-height:1.5;color:#1e293b}',
      '[data-math-figure] :is(.svg-container,button,summary):focus-visible{outline:3px solid #4338ca;outline-offset:2px}',
      '@media print{[data-math-zoom]{display:none}[data-math-figure] .svg-container{max-block-size:none;overflow:visible}[data-math-picture]{--diagram-scale:1!important}}',
      '@media(forced-colors:active){[data-math-picture]{forced-color-adjust:none;background:white}[data-math-zoom] button[aria-disabled=true]{color:GrayText}}',
      '@media(prefers-reduced-motion:reduce){[data-math-view="true"] *{animation:none!important;transition:none!important}}',
      '@media(forced-colors:active){[data-math-view="true"] :focus-visible{outline:3px solid Highlight!important;outline-offset:2px}[data-math-view="true"] :is(button,a,input,select,textarea,summary){border-color:ButtonText!important}}',
      '@media screen{',
      '/* Reading themes (tinted & dim) */',
      ':is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-math-view="true"] :where(div,section,header,article,aside,details,summary,pre,blockquote)[class*="bg-"]:not([class*="bg-indigo-600"]):not([class*="bg-indigo-700"]):not([class*="bg-emerald-700"]):not([class*="bg-blue-700"]):not([class*="bg-purple-700"]):not([class*="from-indigo-600"]):not([class*="from-indigo-700"]):not([class*="from-emerald-700"]):not([class*="from-blue-700"]):not([data-math-svg-frame="true"]):not(.svg-container){background-color:var(--allo-rt-surface-raised,#fffdf8)!important;background-image:none!important;border-color:var(--allo-rt-border,#cbd5e1)!important;color:var(--allo-rt-fg,#1e293b)!important}',
      ':is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-math-view="true"] :where([class*="bg-slate-50"],[class*="bg-indigo-50"],[class*="bg-amber-50"],[class*="bg-emerald-50"],[class*="bg-green-50"],[class*="bg-red-50"],[class*="bg-blue-50"],[class*="bg-purple-50"],[class*="bg-green-100"],[class*="bg-amber-100"],[class*="bg-red-100"],[class*="bg-green-200"],[class*="bg-amber-200"],[class*="bg-red-200"]):not(button):not(input):not(textarea):not(select):not([data-math-svg-frame="true"]):not(.svg-container){background-color:var(--allo-rt-surface-muted,#f5efe2)!important;background-image:none!important;border-color:var(--allo-rt-border,#cbd5e1)!important;color:var(--allo-rt-fg,#1e293b)!important}',
      ':is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-math-view="true"] :where(h1,h2,h3,h4,p,span,li,label,strong,em,small,code,summary,div){color:var(--allo-rt-fg,#1e293b)!important}',
      ':is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-math-view="true"] :is([data-math-svg-frame="true"],.svg-container),:is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-math-view="true"] :is([data-math-svg-frame="true"],.svg-container) *{color:#0f172a!important}',
      ':is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-math-view="true"][data-math-view="true"] :is([class*="bg-indigo-600"],[class*="bg-indigo-700"],[class*="bg-emerald-700"],[class*="from-indigo-600"],[class*="from-indigo-700"],[class*="from-emerald-700"],[class*="from-blue-700"]),:is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-math-view="true"][data-math-view="true"] :is([class*="bg-indigo-600"],[class*="bg-indigo-700"],[class*="bg-emerald-700"],[class*="from-indigo-600"],[class*="from-indigo-700"],[class*="from-emerald-700"],[class*="from-blue-700"]) *{color:#ffffff!important}',
      ':is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-math-view="true"] button:not([class*="bg-indigo-600"]):not([class*="bg-indigo-700"]):not([class*="bg-emerald-700"]):not([class*="from-indigo-600"]):not([class*="from-indigo-700"]):not([class*="from-emerald-700"]){background-color:var(--allo-rt-control,#fffaf0)!important;background-image:none!important;border-color:var(--allo-rt-border,#94a3b8)!important;color:var(--allo-rt-fg,#1e293b)!important}',
      ':is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-math-view="true"] button:not([class*="bg-indigo-600"]):not([class*="bg-indigo-700"]):not([class*="bg-emerald-700"]):not([class*="from-indigo-600"]):not([class*="from-indigo-700"]):not([class*="from-emerald-700"]) *{color:var(--allo-rt-fg,#1e293b)!important}',
      ':is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-math-view="true"] :is(input,textarea,select){background-color:var(--allo-rt-control,#fffaf0)!important;border-color:var(--allo-rt-border,#64748b)!important;color:var(--allo-rt-fg,#1e293b)!important}',
      ':is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-math-view="true"] a:not([class*="bg-indigo-600"]):not([class*="bg-indigo-700"]):not([class*="bg-emerald-700"]){background-color:var(--allo-rt-control,#fffaf0)!important;border-color:var(--allo-rt-border,#94a3b8)!important;color:var(--allo-rt-link,#1d4ed8)!important}',
      /* Dark theme */
      ':is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-math-view="true"]{color:#f1f5f9!important}',
      ':is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-math-view="true"] :where(div,section,header,article,aside,details,summary,pre,blockquote)[class*="bg-"]:not([class*="bg-indigo-600"]):not([class*="bg-indigo-700"]):not([class*="bg-emerald-700"]):not([class*="from-indigo-600"]):not([class*="from-indigo-700"]):not([class*="from-emerald-700"]):not([class*="from-blue-700"]):not([data-math-svg-frame="true"]):not(.svg-container){background-color:#1e293b!important;background-image:none!important;border-color:#334155!important;color:#f1f5f9!important}',
      ':is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-math-view="true"] :where([class*="bg-slate-50"],[class*="bg-indigo-50"],[class*="bg-amber-50"],[class*="bg-emerald-50"],[class*="bg-green-50"],[class*="bg-red-50"],[class*="bg-blue-50"],[class*="bg-purple-50"],[class*="bg-green-100"],[class*="bg-amber-100"],[class*="bg-red-100"],[class*="bg-green-200"],[class*="bg-amber-200"],[class*="bg-red-200"]):not(button):not(input):not(textarea):not(select):not([data-math-svg-frame="true"]):not(.svg-container){background-color:#0f172a!important;background-image:none!important;border-color:#475569!important;color:#f1f5f9!important}',
      ':is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-math-view="true"] :where([data-math-svg-frame="true"],.svg-container){background-color:#ffffff!important;border-color:#475569!important;color:#0f172a!important}',
      ':is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-math-view="true"] :where(h1,h2,h3,h4,p,span,li,label,strong,em,small,code,summary,div){color:#f1f5f9!important}',
      ':is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-math-view="true"] :is([data-math-svg-frame="true"],.svg-container),:is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-math-view="true"] :is([data-math-svg-frame="true"],.svg-container) *{color:#0f172a!important}',
      ':is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-math-view="true"] :where(.text-indigo-700,.text-indigo-800,.text-blue-700,.text-blue-800,.text-purple-700){color:#c7d2fe!important}',
      ':is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-math-view="true"] :where(.text-emerald-700,.text-emerald-800,.text-green-700,.text-green-800){color:#a7f3d0!important}',
      ':is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-math-view="true"] :where(.text-amber-800,.text-amber-900){color:#fde68a!important}',
      ':is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-math-view="true"] :where(.text-red-700,.text-red-800,.text-red-900){color:#fecaca!important}',
      ':is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-math-view="true"] [data-math-steps-rail="true"]{border-inline-start-color:#334155!important}',
      ':is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-math-view="true"] :is([class*="bg-indigo-600"],[class*="bg-indigo-700"],[class*="from-indigo-600"],[class*="from-indigo-700"],[class*="from-blue-700"]):not(:disabled):not([aria-disabled="true"]){background-color:#4338ca!important;background-image:none!important;border-color:#818cf8!important;color:#ffffff!important}',
      ':is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-math-view="true"] :is([class*="bg-emerald-700"],[class*="from-emerald-700"]):not(:disabled):not([aria-disabled="true"]){background-color:#047857!important;background-image:none!important;border-color:#34d399!important;color:#ffffff!important}',
      ':is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-math-view="true"] :is([class*="bg-indigo-600"],[class*="bg-indigo-700"],[class*="bg-emerald-700"],[class*="from-indigo-600"],[class*="from-indigo-700"],[class*="from-emerald-700"],[class*="from-blue-700"]):not(:disabled):not([aria-disabled="true"]) *{color:#ffffff!important}',
      ':is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-math-view="true"] a:not([data-math-jump]):not([class*="bg-indigo-600"]):not([class*="bg-indigo-700"]):not([class*="bg-emerald-700"]){background-color:#1e293b!important;border-color:#64748b!important;color:#93c5fd!important}',
      ':is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-math-view="true"] a[data-math-jump]:not([class*="bg-emerald-700"]){background-color:#1e293b!important;border:1px solid #64748b!important;color:#93c5fd!important}',
      ':is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-math-view="true"] a[data-math-jump][class*="bg-indigo-100"]{background-color:#312e81!important;border:1px solid #818cf8!important;color:#e0e7ff!important}',
      ':is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-math-view="true"] a[data-math-jump][class*="bg-amber-100"]{background-color:#451a03!important;border:1px solid #fbbf24!important;color:#fde68a!important}',
      ':is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-math-view="true"] a[data-math-jump][class*="bg-rose-100"]{background-color:#4c0519!important;border:1px solid #fb7185!important;color:#fecdd3!important}',
      ':is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-math-view="true"] a[data-math-jump][class*="bg-white"]{background-color:#0f172a!important;border:1px dashed #64748b!important;color:#cbd5e1!important}',
      ':is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-math-view="true"] button:not(:disabled):not([aria-disabled="true"]):not([class*="bg-indigo-600"]):not([class*="bg-indigo-700"]):not([class*="bg-emerald-700"]):not([class*="from-indigo-600"]):not([class*="from-indigo-700"]):not([class*="from-emerald-700"]){background-color:#1e293b!important;background-image:none!important;border:1px solid #64748b!important;color:#f1f5f9!important}',
      ':is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-math-view="true"] button:not(:disabled):not([aria-disabled="true"]):not([class*="bg-indigo-600"]):not([class*="bg-indigo-700"]):not([class*="bg-emerald-700"]):not([class*="from-indigo-600"]):not([class*="from-indigo-700"]):not([class*="from-emerald-700"]) *{color:#f1f5f9!important}',
      ':is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-math-view="true"] button:is(:disabled,[aria-disabled="true"]){background-color:#0f172a!important;background-image:none!important;border:1px dashed #64748b!important;color:#94a3b8!important;opacity:1!important}',
      ':is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-math-view="true"] button:is(:disabled,[aria-disabled="true"]) *{color:#94a3b8!important}',
      ':is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-math-view="true"] :is(input,textarea,select){background-color:#0f172a!important;border-color:#64748b!important;color:#f8fafc!important}',
      ':is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-math-view="true"] :is(input,textarea)::placeholder{color:#cbd5e1!important}',
      ':is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-math-view="true"] :focus-visible{outline:3px solid #93c5fd!important;outline-offset:2px}',
      /* High contrast theme */
      ':is(.theme-contrast,[data-reading-theme="highContrast"]) [data-math-view="true"]{color:#ffffff!important}',
      ':is(.theme-contrast,[data-reading-theme="highContrast"]) [data-math-view="true"] :where(div,section,header,article,aside,details,summary,pre,blockquote)[class*="bg-"]:not([class*="bg-indigo-600"]):not([class*="bg-indigo-700"]):not([class*="bg-emerald-700"]):not([class*="from-indigo-600"]):not([class*="from-indigo-700"]):not([class*="from-emerald-700"]):not([class*="from-blue-700"]):not([data-math-svg-frame="true"]):not(.svg-container){background-color:#000000!important;background-image:none!important;border-color:#ffffff!important;color:#ffffff!important}',
      ':is(.theme-contrast,[data-reading-theme="highContrast"]) [data-math-view="true"] :where([data-math-svg-frame="true"],.svg-container){background-color:#ffffff!important;border:2px solid #ffff00!important;color:#000000!important}',
      ':is(.theme-contrast,[data-reading-theme="highContrast"]) [data-math-view="true"] :where(h1,h2,h3,h4,p,span,li,label,strong,em,small,code,summary,div){color:#ffffff!important}',
      ':is(.theme-contrast,[data-reading-theme="highContrast"]) [data-math-view="true"] :is([data-math-svg-frame="true"],.svg-container),:is(.theme-contrast,[data-reading-theme="highContrast"]) [data-math-view="true"] :is([data-math-svg-frame="true"],.svg-container) *{color:#000000!important}',
      ':is(.theme-contrast,[data-reading-theme="highContrast"]) [data-math-view="true"] :where(h1,h2,h3,h4,summary){color:#ffff00!important}',
      ':is(.theme-contrast,[data-reading-theme="highContrast"]) [data-math-view="true"] [data-math-steps-rail="true"]{border-inline-start-color:#ffffff!important}',
      ':is(.theme-contrast,[data-reading-theme="highContrast"]) [data-math-view="true"] :is([class*="bg-indigo-600"],[class*="bg-indigo-700"],[class*="bg-emerald-700"],[class*="from-indigo-600"],[class*="from-indigo-700"],[class*="from-emerald-700"],[class*="from-blue-700"]):not(:disabled):not([aria-disabled="true"]){background-color:#ffff00!important;background-image:none!important;border:2px solid #ffff00!important;color:#000000!important}',
      ':is(.theme-contrast,[data-reading-theme="highContrast"]) [data-math-view="true"] :is([class*="bg-indigo-600"],[class*="bg-indigo-700"],[class*="bg-emerald-700"],[class*="from-indigo-600"],[class*="from-indigo-700"],[class*="from-emerald-700"],[class*="from-blue-700"]):not(:disabled):not([aria-disabled="true"]) *{color:#000000!important}',
      ':is(.theme-contrast,[data-reading-theme="highContrast"]) [data-math-view="true"] a:not([data-math-jump]):not([class*="bg-indigo-600"]):not([class*="bg-indigo-700"]):not([class*="bg-emerald-700"]){background-color:#000000!important;border:2px solid #00ffff!important;color:#00ffff!important}',
      ':is(.theme-contrast,[data-reading-theme="highContrast"]) [data-math-view="true"] a[data-math-jump]:not([class*="bg-emerald-700"]){background-color:#000000!important;border:2px solid #00ffff!important;color:#00ffff!important}',
      ':is(.theme-contrast,[data-reading-theme="highContrast"]) [data-math-view="true"] a[data-math-jump][class*="bg-white"]{background-color:#000000!important;border:2px dashed #ffffff!important;color:#ffffff!important}',
      ':is(.theme-contrast,[data-reading-theme="highContrast"]) [data-math-view="true"] button:not(:disabled):not([aria-disabled="true"]):not([class*="bg-indigo-600"]):not([class*="bg-indigo-700"]):not([class*="bg-emerald-700"]):not([class*="from-indigo-600"]):not([class*="from-indigo-700"]):not([class*="from-emerald-700"]){background-color:#000000!important;background-image:none!important;border:2px solid #ffff00!important;color:#ffff00!important}',
      ':is(.theme-contrast,[data-reading-theme="highContrast"]) [data-math-view="true"] button:not(:disabled):not([aria-disabled="true"]):not([class*="bg-indigo-600"]):not([class*="bg-indigo-700"]):not([class*="bg-emerald-700"]):not([class*="from-indigo-600"]):not([class*="from-indigo-700"]):not([class*="from-emerald-700"]) *{color:#ffff00!important}',
      ':is(.theme-contrast,[data-reading-theme="highContrast"]) [data-math-view="true"] button:hover:not(:disabled):not([aria-disabled="true"]){background-color:#ffff00!important;background-image:none!important;border-color:#ffff00!important;color:#000000!important}',
      ':is(.theme-contrast,[data-reading-theme="highContrast"]) [data-math-view="true"] button:hover:not(:disabled):not([aria-disabled="true"]) *{color:#000000!important}',
      ':is(.theme-contrast,[data-reading-theme="highContrast"]) [data-math-view="true"] button:is([class*="bg-indigo-600"],[class*="bg-indigo-700"],[class*="bg-emerald-700"],[class*="from-indigo-600"],[class*="from-indigo-700"],[class*="from-emerald-700"]):hover:not(:disabled):not([aria-disabled="true"]){background-color:#000000!important;border-color:#ffff00!important;color:#ffff00!important;outline:2px solid #ffffff!important;outline-offset:1px!important}',
      ':is(.theme-contrast,[data-reading-theme="highContrast"]) [data-math-view="true"] button:is([class*="bg-indigo-600"],[class*="bg-indigo-700"],[class*="bg-emerald-700"],[class*="from-indigo-600"],[class*="from-indigo-700"],[class*="from-emerald-700"]):hover:not(:disabled):not([aria-disabled="true"]) *{color:#ffff00!important}',
      '@media (min-width:640px){[data-math-view="true"] [data-math-indent="12"]{margin-inline-start:3rem}}',
      ':is(.theme-contrast,[data-reading-theme="highContrast"]) [data-math-view="true"] button:is(:disabled,[aria-disabled="true"]){background-color:#000000!important;background-image:none!important;border:2px dashed #94a3b8!important;color:#cbd5e1!important;opacity:1!important}',
      ':is(.theme-contrast,[data-reading-theme="highContrast"]) [data-math-view="true"] button:is(:disabled,[aria-disabled="true"]) *{color:#cbd5e1!important}',
      ':is(.theme-contrast,[data-reading-theme="highContrast"]) [data-math-view="true"] :is(input,textarea,select){background-color:#000000!important;border:2px solid #ffffff!important;color:#ffffff!important}',
      ':is(.theme-contrast,[data-reading-theme="highContrast"]) [data-math-view="true"] :is(input,textarea)::placeholder{color:#ffff00!important}',
      ':is(.theme-contrast,[data-reading-theme="highContrast"]) [data-math-view="true"] :focus-visible{outline:3px solid #ffff00!important;outline-offset:2px}',
      '}'
    ].join('\n');
    document.head.appendChild(st);
  } catch (_) {}
}
_ensureMathViewA11yCss();

function mathBuildPortfolioHtml(opts) {
  var cfg = opts && typeof opts === 'object' ? opts : {};
  // A self-grade draft shares problem ids with practice but none of its evidence.
  var draft = cfg.selfGradeMode === true;
  var audit = draft
    ? mathAuditWork(cfg.problems, cfg.studentAnswers, {}, {}, cfg.resourceId)
    : (cfg.audit && typeof cfg.audit === 'object'
      ? cfg.audit
      : mathAuditWork(cfg.problems, cfg.studentAnswers, cfg.checkResults, cfg.hintData, cfg.resourceId));
  var title = String(cfg.title || 'Math Practice Portfolio');
  var subject = String(cfg.subject || '').trim();
  var studentName = String(cfg.studentName || '').trim();
  var includeAnswerKey = !draft && cfg.includeAnswerKey === true;
  var teacherOverride = !draft && cfg.teacherOverride && typeof cfg.teacherOverride === 'object' ? cfg.teacherOverride : null;
  var p = _mathExportPalette(cfg.readingTheme);
  var esc = _mathEscapeHtml;
  var exportedDate = '';
  try { exportedDate = new Date().toLocaleDateString(((typeof document !== 'undefined' && document.documentElement && document.documentElement.lang) || undefined), { year: 'numeric', month: 'long', day: 'numeric' }); } catch (_) { exportedDate = ''; }

  var overrideGrade = [teacherOverride?.score, teacherOverride?.grade].find(value =>
    Number.isFinite(value) || (typeof value === 'string' && value.trim()));
  var overrideHtml = teacherOverride && (overrideGrade != null || teacherOverride.note)
    ? '<section class="card override-card"><h2>Teacher Grade Override</h2><p><strong>Final Grade:</strong> ' + esc(overrideGrade ?? 'Reviewed') + (teacherOverride.note ? ' &mdash; ' + esc(teacherOverride.note) : '') + '</p></section>'
    : '';

  var problemsHtml = audit.rows.map(function (row) {
    var statusBadge = row.verdict
      ? '<span class="badge ' + esc(row.verdict) + '">' + esc(row.verdict.toUpperCase()) + (row.score !== null ? ' · ' + row.score + '%' : '') + '</span>'
      : '<span class="badge">' + esc(row.practiceLabel || 'Unchecked') + '</span>';
    var metaBadges = (row.hintsUsed > 0 ? '<span class="badge meta">' + row.hintsUsed + ' hint' + (row.hintsUsed === 1 ? '' : 's') + '</span>' : '')
      + (row.solutionViewed ? '<span class="badge meta">Worked solution viewed</span>' : '');
    var allowKey = includeAnswerKey || row.solutionViewed || row.verdict === 'correct';
    var keyHtml = allowKey && row.answer
      ? '<p class="key"><strong>Verified Answer:</strong> ' + esc(row.answer) + '</p>'
      : '';
    return '<section class="card"><div class="row-head"><h2>' + (row.index + 1) + '. ' + esc(row.title) + '</h2><div class="badges">' + statusBadge + metaBadges + '</div></div>'
      + '<p class="q">' + esc(row.question) + '</p>'
      + '<div class="work"><strong>Student Work:</strong><div class="work-body">' + (row.studentWork ? esc(row.studentWork) : '<em>(No work entered yet.)</em>') + '</div></div>'
      + (row.feedback ? '<p class="fb"><strong>Coaching Feedback:</strong> ' + esc(row.feedback) + '</p>' : '')
      + keyHtml
      + '</section>';
  }).join('');

  const _mRawLang = String(cfg.lang || cfg.language || (typeof document !== 'undefined' && document.documentElement && document.documentElement.lang) || 'en').trim();
  const _mLangMap = { english: 'en', spanish: 'es', french: 'fr', german: 'de', italian: 'it', portuguese: 'pt', arabic: 'ar', hebrew: 'he', persian: 'fa', farsi: 'fa', urdu: 'ur', pashto: 'ps', chinese: 'zh', 'chinese (simplified)': 'zh-Hans', 'chinese (traditional)': 'zh-Hant', vietnamese: 'vi', korean: 'ko', japanese: 'ja', russian: 'ru', ukrainian: 'uk', somali: 'so', 'haitian creole': 'ht', swahili: 'sw', tagalog: 'tl', hindi: 'hi' };
  const _mLang = _mLangMap[_mRawLang.toLowerCase()] || (/^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/i.test(_mRawLang) ? _mRawLang : 'en');
  const _mDir = (typeof document !== 'undefined' && document.documentElement && document.documentElement.dir === 'rtl') || /^(?:ar|he|iw|fa|ur|ps|sd|yi|ckb|dv)(?:$|[-_])/i.test(_mLang) ? 'rtl' : 'ltr';
  return '<!DOCTYPE html><html lang="' + esc(_mLang) + '" dir="' + _mDir + '"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
    + '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; base-uri \'none\'; form-action \'none\'; object-src \'none\';"><meta name="referrer" content="no-referrer">'
    + '<title>Math Portfolio: ' + esc(title) + '</title>'
    + '<style>:root{color-scheme:' + p.scheme + ';-webkit-print-color-adjust:exact;print-color-adjust:exact}@page{margin:14mm}body{font-family:system-ui,-apple-system,sans-serif;max-width:820px;margin:0 auto;padding:24px;color:' + p.text + ';line-height:1.6;background:' + p.bg + '}header{border-bottom:3px solid ' + p.accent + ';padding-bottom:12px;margin-bottom:18px}h1{font-size:21px;margin:0 0 6px;color:' + p.h1 + '}h2{font-size:15px;margin:0;color:' + p.h2 + '}.meta-row{display:flex;flex-wrap:wrap;gap:10px;font-size:12px;color:' + p.muted + '}.card{background:' + p.cardBg + ';border:1px solid ' + p.border + ';border-radius:10px;padding:14px 16px;margin-bottom:14px;page-break-inside:avoid}.override-card{background:' + p.overrideBg + ';border:2px solid ' + p.overrideBorder + '}.row-head{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px}.badges{display:flex;flex-wrap:wrap;gap:6px}.badge{display:inline-block;font-size:11px;font-weight:700;padding:2px 8px;border-radius:999px;background:' + p.badgeBg + ';color:' + p.badgeText + ';border:1px solid ' + p.badgeBorder + '}.badge.correct{background:' + p.okBg + ';color:' + p.okText + ';border-color:' + p.okBorder + '}.badge.partial{background:' + p.partialBg + ';color:' + p.partialText + ';border-color:' + p.partialBorder + '}.badge.incorrect{background:' + p.badBg + ';color:' + p.badText + ';border-color:' + p.badBorder + '}.badge.meta{background:' + p.metaBg + ';color:' + p.metaText + ';border-color:' + p.metaBorder + '}.q{margin:0 0 10px;font-size:14px;color:' + p.text + '}.work{background:' + p.workBg + ';border-inline-start:3px solid ' + p.workBorder + ';padding:10px 12px;border-radius:6px;font-size:13px;color:' + p.text + '}.work-body{white-space:pre-wrap;font-family:ui-monospace,Consolas,monospace;margin-top:4px}.fb{margin:8px 0 0;font-size:12px;color:' + p.fbText + ';background:' + p.fbBg + ';border:1px solid ' + p.fbBorder + ';border-radius:6px;padding:7px 10px}.key{margin:8px 0 0;font-size:12px;color:' + p.keyText + ';background:' + p.keyBg + ';border:1px solid ' + p.keyBorder + ';border-radius:6px;padding:6px 10px}footer{margin-top:18px;padding-top:8px;border-top:1px solid ' + p.footerBorder + ';font-size:11px;color:' + p.muted + ';text-align:center}@media print{:root{color-scheme:light}body{padding:0.4in;font-size:11px;background:#ffffff!important;color:#0f172a!important}header{border-bottom-color:#4338ca!important}h1{color:#1e1b4b!important}h2{color:#1e293b!important}.meta-row,footer{color:#475569!important}.card{background:#ffffff!important;border-color:#cbd5e1!important;color:#0f172a!important}.override-card{background:#ecfdf5!important;border-color:#059669!important}.badge{background:#f1f5f9!important;color:#334155!important;border-color:#cbd5e1!important}.badge.correct{background:#dcfce7!important;color:#166534!important;border-color:#86efac!important}.badge.partial{background:#fef3c7!important;color:#92400e!important;border-color:#fcd34d!important}.badge.incorrect{background:#fee2e2!important;color:#991b1b!important;border-color:#fca5a5!important}.badge.meta{background:#eef2ff!important;color:#3730a3!important;border-color:#c7d2fe!important}.q,.work{color:#0f172a!important}.work{background:#f8fafc!important;border-left-color:#4f46e5!important}.fb{background:#fffbeb!important;color:#334155!important;border-color:#fde68a!important}.key{background:#f0fdf4!important;color:#065f46!important;border-color:#bbf7d0!important}}</style>'
    + '</head><body><header><h1>&#129518; ' + esc(title) + '</h1><div class="meta-row">'
    + (studentName ? '<span><strong>Student:</strong> ' + esc(studentName) + '</span>' : '')
    + (subject ? '<span><strong>Subject:</strong> ' + esc(subject) + '</span>' : '')
    + '<span><strong>Exported:</strong> ' + esc(exportedDate) + '</span>'
    + '<span><strong>Attempted:</strong> ' + audit.attemptedCount + '/' + audit.totalProblems + '</span>'
    + (audit.avgScore !== null ? '<span><strong>Checked Avg:</strong> ' + audit.avgScore + '% (' + (audit.scoredCount ?? audit.checkedCount) + ' scored)</span>' : '')
    + (draft ? '<span>' + esc(cfg.draftLabel || 'Self-grade draft') + '</span>'
      : cfg.hintLabel ? '<span>' + esc(cfg.hintLabel) + '</span>' : '<span><strong>Hints Used:</strong> ' + audit.totalHintsUsed + '</span>')
    + '<span><strong>UDL Policy:</strong> 0% spelling/language penalty</span>'
    + '</div></header><main>'
    + overrideHtml
    + (!draft && cfg.practiceSummary ? '<p>' + esc(cfg.practiceSummary) + '</p>' : '')
    + (problemsHtml || '<p>No math problems included.</p>')
    + '</main><footer>Generated by AlloFlow Math Lab &bull; Offline-safe CSP Export &bull; ' + esc(exportedDate) + '</footer></body></html>';
}

function _mathScalarText(value, maxLength = 12000) {
  try {
    if (typeof value !== 'string' && typeof value !== 'number') return '';
    var limit = Number.isFinite(maxLength)
      ? Math.max(0, Math.min(250000, Math.floor(maxLength)))
      : 12000;
    return String(value).slice(0, limit);
  } catch (_) {
    return '';
  }
}

function _mathPlainRecord(value) {
  try {
    return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
  } catch (_) {
    return {};
  }
}

function _mathSafeShallowCopy(value) {
  var copy = {};
  try {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return copy;
    var visited = 0;
    for (var key in value) {
      if (visited++ >= 256) break;
      var ownsKey = false;
      try { ownsKey = Object.prototype.hasOwnProperty.call(value, key); } catch (_) {}
      if (!ownsKey) continue;
      if (key === '__proto__' || key === 'prototype' || key === 'constructor') continue;
      try { copy[key] = value[key]; } catch (_) {}
    }
  } catch (_) {}
  return copy;
}

function _mathSafeArraySnapshot(value, maxLength) {
  var copy = [];
  try {
    if (!Array.isArray(value)) return copy;
    var length = Number(value.length);
    var limit = Number.isFinite(maxLength) ? Math.max(0, Math.floor(maxLength)) : 0;
    if (!Number.isInteger(length) || length < 0) return copy;
    var count = Math.min(length, limit);
    for (var index = 0; index < count; index += 1) {
      try { copy.push(value[index]); } catch (_) { copy.push(undefined); }
    }
  } catch (_) {}
  return copy;
}

var _MATH_MANIPULATIVE_TOOLS = Object.freeze([
  'coordinate', 'base10', 'numberline', 'fractions', 'volume', 'protractor',
  'funcGrapher', 'physics', 'chemBalance', 'punnett', 'circuit', 'dataPlot',
  'inequality', 'molecule', 'calculus', 'wave', 'cell'
]);

var _MATH_FRIENDLY_TOOL_NAMES = Object.freeze({
  coordinate: 'Coordinate Grid',
  base10: 'Base-10 Blocks',
  numberline: 'Number Line',
  fractions: 'Fraction Bars',
  volume: '3D Volume Builder',
  protractor: 'Angle Protractor',
  funcGrapher: 'Function Grapher',
  physics: 'Physics Lab',
  chemBalance: 'Chemistry Balancer',
  punnett: 'Punnett Square',
  circuit: 'Circuit Builder',
  dataPlot: 'Data Plot',
  inequality: 'Inequality Grapher',
  molecule: 'Molecule Builder',
  calculus: 'Calculus Explorer',
  wave: 'Wave Lab',
  cell: 'Cell Explorer'
});

function _mathFriendlyToolName(tool) {
  var key = String(tool || '').trim();
  if (!key) return '';
  if (Object.prototype.hasOwnProperty.call(_MATH_FRIENDLY_TOOL_NAMES, key)) {
    return _MATH_FRIENDLY_TOOL_NAMES[key];
  }
  try {
    var reg = typeof window !== 'undefined' && Array.isArray(window.STEM_TOOL_REGISTRY) ? window.STEM_TOOL_REGISTRY : [];
    var hit = reg.find(function (item) { return item && item.id === key; });
    if (hit && hit.name) return String(hit.name);
  } catch (_) {}
  return key;
}

function _mathIsSupportedManipulativeTool(tool) {
  return typeof tool === 'string'
    && tool.length <= 32
    && _MATH_MANIPULATIVE_TOOLS.includes(tool);
}

function _mathManipulativeResponseAvailability(response) {
  if (!response || !_mathIsSupportedManipulativeTool(response.tool)) {
    return { available: false, reason: 'invalid-tool' };
  }
  try {
    var grader = typeof window !== 'undefined' && window.AlloModules
      ? window.AlloModules.MathManipulativeGrader
      : null;
    var hasViewGrader = grader && (
      typeof grader.evaluateMathViewManipulativeResponse === 'function'
      || typeof grader.gradeMathViewManipulativeResponse === 'function'
    );
    if (!hasViewGrader || typeof grader.evaluateManipulativeResponse !== 'function') {
      return { available: false, reason: 'checker-unavailable' };
    }
    if (Array.isArray(grader.supportedTools) && !grader.supportedTools.includes(response.tool)) {
      return { available: false, reason: 'checker-unavailable' };
    }
    // A structured probe with no actual state must reach `invalid-actual` only
    // after the canonical grader has accepted the target. This avoids trapping
    // learners in a manipulative-only UI for malformed restored/generated data.
    var targetCheck = grader.evaluateManipulativeResponse(response.tool, undefined, response.state);
    if (targetCheck && targetCheck.supported === true && targetCheck.reason === 'invalid-actual') {
      return { available: true, reason: 'ready' };
    }
    if (targetCheck && targetCheck.reason === 'invalid-target') {
      return { available: false, reason: 'invalid-target' };
    }
    return { available: false, reason: 'checker-unavailable' };
  } catch (_) {
    return { available: false, reason: 'checker-unavailable' };
  }
}

function _mathManipulativeFallbackMessage(availability) {
  if (availability && availability.reason === 'lab-unavailable') {
    return 'This problem\u2019s manipulative lab is unavailable here. Type your work instead.';
  }
  if (availability && availability.reason === 'invalid-tool') {
    return 'This problem\u2019s manipulative response is unavailable because its tool type is invalid. Type your work instead.';
  }
  if (availability && availability.reason === 'invalid-target') {
    return 'This problem has an invalid manipulative target. Type your work instead; your answer will not be marked wrong because of this setup issue.';
  }
  return 'This problem\u2019s manipulative checker is unavailable. Type your work instead.';
}

function _mathFractionDenominatorLimit() {
  try {
    var grader = typeof window !== 'undefined' && window.AlloModules && window.AlloModules.MathManipulativeGrader;
    var configured = Number(grader && grader.limits && grader.limits.maxFractionDenominator);
    return Number.isInteger(configured) && configured >= 2 ? Math.min(20, configured) : 20;
  } catch (_) {
    return 20;
  }
}

// "Try with cubes" volume from the answer's final quantity: "V = 4 × 3 × 2 =
// 24 cm^3" is 24. Digits of separate numbers must never be joined ("8 cm^3"
// used to become 83), and a decimal, fraction or list sets no challenge.
function _mathCubeChallengeVolume(answer) {
  try {
    var tail = _mathScalarText(answer, 500).split('=').pop()
      .replace(/\\text\s*\{([^}]*)\}/g, ' $1 ')
      .replace(/\^\s*\{?\s*\d+\s*\}?|[\u00b2\u00b3]/g, ' ');
    var numbers = tail.match(/\d+(?:[.,]\d+)*(?:\s*\/\s*\d+)?/g) || [];
    if (numbers.length !== 1 || !/^\d+$/.test(numbers[0])) return null;
    var volume = Number(numbers[0]);
    return volume > 0 && volume <= 100 ? volume : null;
  } catch (_) {
    return null;
  }
}

function _mathRequestActivity(kind, resourceId, problemKey) {
  try {
    var helpers = typeof window !== 'undefined' && window.AlloModules && window.AlloModules.MathHelpers;
    var query = kind === 'check'
      ? helpers && helpers.isMathCheckRequestActive
      : helpers && helpers.isMathHintRequestActive;
    return typeof query === 'function' ? query(resourceId, problemKey) === true : null;
  } catch (_) {
    return null;
  }
}

function _markMathSolutionViewed(resourceId, problemKey) {
  try {
    var helpers = typeof window !== 'undefined' && window.AlloModules && window.AlloModules.MathHelpers;
    if (helpers && typeof helpers.markMathSolutionViewed === 'function') helpers.markMathSolutionViewed(resourceId, problemKey);
  } catch (_) {}
}

// t() with an English fallback; {name} tokens are filled from params either way.
function _mathT(t, key, fallback, params) {
  var text = '';
  try { text = t(key, params); } catch (_) { text = ''; }
  if (typeof text !== 'string' || !text || text === key) {
    text = String(fallback);
    Object.keys(params || {}).forEach(function (name) {
      text = text.split('{' + name + '}').join(String(params[name]));
    });
  }
  return text;
}

function _normalizeMathManipulative(value) {
  var raw = _mathSafeShallowCopy(value);
  var tool = _mathScalarText(raw.tool);
  if (!tool) return null;
  return { tool, state: _mathSafeShallowCopy(raw.state), __source: value };
}

function _normalizeMathCheckResult(value) {
  try {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
    var raw = _mathSafeShallowCopy(value);
    var verdict = typeof raw.verdict === 'string' && ['correct', 'partial', 'incorrect', 'error', 'review'].includes(raw.verdict)
      ? raw.verdict
      : 'incorrect';
    var score = Number.isFinite(raw.score) ? Math.max(0, Math.min(100, Math.round(raw.score))) : 0;
    var hintsUsed = Number.isFinite(raw.hintsUsed) ? Math.max(0, Math.min(3, Math.floor(raw.hintsUsed))) : 0;
    return {
      ...raw,
      checking: raw.checking === true,
      checked: raw.checked === true && verdict !== 'review',
      verdict,
      score: verdict === 'review' ? null : score,
      hintsUsed,
      feedback: _mathScalarText(raw.feedback) || 'Your saved result could not be fully restored. Try checking your work again.',
      xpEarned: Number.isFinite(raw.xpEarned) ? Math.max(0, Math.floor(raw.xpEarned)) : 0
    };
  } catch (_) {
    return null;
  }
}

function _normalizeMathHintState(value) {
  try {
    var raw = _mathSafeShallowCopy(value);
    var hints = [];
    var rawHints = _mathSafeArraySnapshot(raw.hints, 12);
    for (var hintIndex = 0; hintIndex < rawHints.length && hints.length < 3; hintIndex += 1) {
      if (typeof rawHints[hintIndex] !== 'string') continue;
      var hint = rawHints[hintIndex].slice(0, 1000).trim();
      if (hint) hints.push(hint);
    }
    var declaredCount = Number(raw.count);
    var count = Math.max(hints.length, Number.isFinite(declaredCount) ? Math.floor(declaredCount) : 0);
    return {
      hints,
      loading: raw.loading === true,
      count: Math.max(0, Math.min(3, count))
    };
  } catch (_) {
    return { hints: [], loading: false, count: 0 };
  }
}

function _normalizeMathSteps(steps) {
  try {
    if (!Array.isArray(steps)) {
      var singleStep = _mathScalarText(steps).trim();
      if (singleStep) return [{ explanation: singleStep, latex: '', __stepIndex: 0 }];
      return [];
    }
    var normalizedSteps = [];
    var rawSteps = _mathSafeArraySnapshot(steps, 50);
    for (var stepIndex = 0; stepIndex < rawSteps.length; stepIndex += 1) {
      var step = rawSteps[stepIndex];
      var isStepRecord = false;
      try { isStepRecord = !!step && typeof step === 'object' && !Array.isArray(step); } catch (_) {}
      if (typeof step !== 'string' && !isStepRecord) continue;
      if (typeof step === 'string') {
        var explanation = _mathScalarText(step);
        if (explanation) normalizedSteps.push({ explanation, latex: '', __stepIndex: stepIndex });
      } else {
        var safeStep = _mathSafeShallowCopy(step);
        var normalizedStep = {
          ...safeStep,
        __stepIndex: stepIndex,
        hint: typeof safeStep.hint === 'string' ? safeStep.hint : '',
          explanation: _mathScalarText(safeStep.explanation),
          latex: _mathScalarText(safeStep.latex),
          expression: _mathScalarText(safeStep.expression),
        };
        if (normalizedStep.explanation || normalizedStep.latex || normalizedStep.expression) {
          normalizedSteps.push(normalizedStep);
        }
      }
    }
    return normalizedSteps;
  } catch (_) {
    return [];
  }
}

// Accessible-math prompts can outlive the render that opened them. These pure
// comparisons operate on per-MathView refs so separate or concurrent instances
// cannot invalidate one another.
function _mathAccessibleContextMatches(registry, request) {
  if (!request || registry.resourceId !== request.resourceId || registry.artifact !== request.artifact) return false;
  var current = registry.contexts.get(request.contextKey);
  return !!current
    && current.enabled === true
    && current.value === request.value
    && current.problemToken === request.problemToken;
}

function _mathAccessibleRequestIsCurrent(registry, pending, request) {
  return pending.get(request.contextKey) === request.requestId
    && _mathAccessibleContextMatches(registry, request);
}

function _mathManipulativeActualState(tool, snapshot) {
  try {
    var adapter = window.AlloModules?.MathManipulativeGrader;
    if (typeof adapter?.readMathViewState === 'function') return adapter.readMathViewState(tool, snapshot);
    var state = _mathPlainRecord(snapshot);
    var directKeys = {
      coordinate: 'gridPoints',
      base10: 'base10Value',
      numberline: 'numberLineMarkers',
      fractions: 'fractionPieces',
      volume: 'cubeDims',
      protractor: 'angleValue'
    };
    if (Object.prototype.hasOwnProperty.call(directKeys, tool)) return state[directKeys[tool]];
    var toolData = _mathPlainRecord(state.labToolData);
    if (tool === 'circuit' && Object.prototype.hasOwnProperty.call(toolData, '_circuit')) return toolData._circuit;
    return Object.prototype.hasOwnProperty.call(toolData, tool) ? toolData[tool] : undefined;
  } catch (_) {
    return undefined;
  }
}

function _mathManipulativeDiagnostic(evaluation) {
  var result = _mathPlainRecord(evaluation);
  if (result.supported !== true || result.reason === 'unsupported-tool') {
    return { response: null, message: 'This manipulative checker is temporarily unavailable. Your work was not marked wrong.', tone: 'error' };
  }
  if (result.correct === true && result.reason === 'match') {
    return { response: '(Manipulative: CORRECT ✅)', message: 'Manipulative match correct! 🎉', tone: 'success' };
  }
  if (result.reason === 'mismatch') {
    return { response: '(Manipulative: INCORRECT ❌)', message: 'That manipulative setup does not match yet. Keep trying!', tone: 'error' };
  }
  if (result.reason === 'invalid-actual') {
    return { response: null, message: 'Complete every required part of the manipulative before checking. Your work was not marked wrong.', tone: 'info' };
  }
  if (result.reason === 'invalid-target') {
    return { response: null, message: 'This problem has an invalid manipulative target. Your work was not marked wrong.', tone: 'error' };
  }
  return { response: null, message: 'The manipulative state could not be checked safely. Reopen it and try again.', tone: 'error' };
}

function _normalizeMathProblems(generatedContent, resourceId) {
  try {
    var data = generatedContent && generatedContent.data;
    if (!data || typeof data !== 'object' || Array.isArray(data)) return [];
    var rawProblems = Array.isArray(data.problems)
      ? data.problems
      : (data.problem != null || data.question != null)
        ? [{
            question: data.problem != null ? data.problem : data.question,
            answer: data.answer,
            taskType: data.taskType,
            expression: data.expression,
            steps: data.steps,
            realWorld: data.realWorld,
            manipulativeSupport: data.manipulativeSupport,
            manipulativeResponse: data.manipulativeResponse,
            _verification: data._verification,
          }]
        : [];
    var usedViewKeys = new Set();
    return _mathSafeArraySnapshot(rawProblems, 200)
      .map((problem, sourceIndex) => ({ problem, sourceIndex }))
      .filter(({ problem }) => {
        try { return problem && typeof problem === 'object' && !Array.isArray(problem); } catch (_) { return false; }
      })
      .map(({ problem, sourceIndex }, index) => {
        var safeProblem = _mathSafeShallowCopy(problem);
        var viewKey = _mathUniqueProblemKey(_mathProblemKey(safeProblem, index, resourceId), index, usedViewKeys);
        return {
          ...safeProblem,
          question: _mathScalarText(safeProblem.question),
          problem: _mathScalarText(safeProblem.problem),
          answer: _mathScalarText(safeProblem.answer ?? safeProblem.correct_answer),
          correct_answer: _mathScalarText(safeProblem.correct_answer),
          taskType: _mathScalarText(safeProblem.taskType),
          expression: _mathScalarText(safeProblem.expression),
          realWorld: _mathScalarText(safeProblem.realWorld),
          manipulativeSupport: _normalizeMathManipulative(safeProblem.manipulativeSupport),
          manipulativeResponse: _normalizeMathManipulative(safeProblem.manipulativeResponse),
          _verification: safeProblem._verification ? _mathSafeShallowCopy(safeProblem._verification) : null,
          steps: _normalizeMathSteps(safeProblem.steps),
          __viewKey: viewKey,
          __sourceIndex: sourceIndex,
        };
      })
      .filter(problem => problem.question.trim() || problem.problem.trim());
  } catch (_) {
    return [];
  }
}

// Convert common LaTeX math expressions into clear spoken phrasing for read-aloud.
function _mathToSpokenText(raw) {
  return String(raw == null ? '' : raw)
    .replace(/\\frac\s*\{([^}]+)\}\s*\{([^}]+)\}/g, '$1 over $2')
    .replace(/\\sqrt\s*\{([^}]+)\}/g, 'square root of $1')
    .replace(/\\times|\\cdot/g, ' times ')
    .replace(/\\div/g, ' divided by ')
    .replace(/\\le(?:q)?\b/g, ' less than or equal to ')
    .replace(/\\ge(?:q)?\b/g, ' greater than or equal to ')
    .replace(/\\ne(?:q)?\b/g, ' not equal to ')
    .replace(/\\pm\b/g, ' plus or minus ')
    .replace(/\\pi\b/g, ' pi ')
    .replace(/\^2\b|\^\{2\}/g, ' squared')
    .replace(/\^3\b|\^\{3\}/g, ' cubed')
    .replace(/\\text\s*\{([^}]*)\}/g, '$1')
    .replace(/\$\$/g, ' ')
    .replace(/\$/g, ' ')
    .replace(/\\[a-zA-Z]+/g, ' ')
    .replace(/[{}]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

// A single authored point on a subdivided unit interval can be answered in
// place. Never infer the number of parts from the key. Other lines keep the
// full STEAM Lab (including free estimates and multiple markers).
function _mathUnitLineParts(response) {
  try {
    if (response?.tool !== 'numberline') return 0;
    var state = response.state, d = state.divisions;
    if (state.match !== 'exact' || !Number.isInteger(d) || d < 2 || d > 24
      || state.range?.min !== 0 || state.range?.max !== 1
      || !Array.isArray(state.markers) || state.markers.length !== 1) return 0;
    var marker = state.markers[0];
    var value = typeof marker === 'number' ? marker : marker?.value;
    return Number.isFinite(value) && value >= 0 && value <= 1 && Math.round(value * d) / d === value ? d : 0;
  } catch (_) { return 0; }
}

function _mathLinePosition(answer, parts) {
  var resolve = typeof window !== 'undefined' && window.AlloModules?.MathHelpers?.unitLinePosition;
  if (typeof resolve === 'function') return resolve(answer, parts);
  // The checker can arrive before MathHelpers. Accept only unambiguous
  // ticks while the full number parser loads. Never round onto a tick.
  var text = _mathScalarText(answer).trim();
  var ratio = /^(\d{1,7})\s*\/\s*(\d{1,7})$/.exec(text);
  for (var n = 0; n <= parts; n++) {
    if (ratio && Number(ratio[2]) > 0 && n * Number(ratio[2]) === parts * Number(ratio[1])) return n;
    if (n * 1000000 % parts === 0 && text === String(n / parts)) return n;
  }
  return null;
}

function _mathEditedLine(response, answer) {
  var parts = _mathUnitLineParts(response);
  if (!parts) return response;
  var n = _mathLinePosition(answer, parts);
  if (n === null) return response;
  var state = response.state, original = state.markers[0], value = n / parts;
  var marker = typeof original === 'number' ? value : { ...original, value };
  return { ...response, state: { ...state, markers: [marker] } };
}

function _mathMarkerRecord(raw, parts, work) {
  var saved = _mathSafeShallowCopy(raw);
  var inRange = n => Number.isInteger(n) && n >= 0 && n <= parts;
  if (!parts || saved.parts !== parts || !inRange(saved.position) || work !== saved.position + '/' + parts) return null;
  var first = inRange(saved.first) ? saved.first : null;
  return { position: saved.position, first, parts, checked: saved.checked === true && first !== null };
}

// Keep reading preferences in the diagram, outside of answer and hint state.
// Both call sites pass only sanitized graphics. Text is read from the rendered
// SVG when a generated model includes its own description.
function MathDiagram({ graphHtml, description, support, tr }) {
  const viewport = React.useRef(null);
  const center = React.useRef(null);
  const [embeddedText, setEmbeddedText] = React.useState('');
  const [index, setIndex] = React.useState(0);
  const scales = [100, 150, 200, 300, 400];
  const mathGraphAlt = description?.trim() || embeddedText;

  React.useLayoutEffect(() => {
    const svg = viewport.current?.querySelector('svg');
    if (!svg) return;
    // Older authored drawings sometimes carry only an explicit pixel size.
    // Retain that coordinate system so the complete picture can fit the frame.
    if (!svg.hasAttribute('viewBox')) {
      const [w, h] = ['width','height'].map(name => Number(svg.getAttribute(name)));
      if ([w,h].every(n => Number.isFinite(n) && n > 0)) svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
    }
    const bounds = svg.viewBox?.baseVal;
    if (bounds?.width > 0 && bounds.height > 0) {
      viewport.current.style.setProperty('--math-figure-ratio', String(bounds.width / bounds.height));
    }
    if (description?.trim()) return;
    const words = svg.querySelector('desc')?.textContent || svg.getAttribute('aria-label');
    if (words) setEmbeddedText(_mathScalarText(words, 4000).trim());
  }, [graphHtml, description]);

  React.useLayoutEffect(() => {
    const frame = viewport.current;
    if (!frame || !center.current) return;
    // Preserve the point being examined. Fit always returns to the start.
    frame.scrollLeft = index ? frame.scrollWidth * center.current.x - frame.clientWidth / 2 : 0;
    frame.scrollTop = index ? frame.scrollHeight * center.current.y - frame.clientHeight / 2 : 0;
    center.current = null;
  }, [index]);

  // Hold the panned position when the lesson pane changes shape. Preserve the
  // last position on either axis while that entire axis is temporarily visible.
  React.useLayoutEffect(() => {
    const frame = viewport.current;
    if (!index || !frame || typeof ResizeObserver === 'undefined') return;
    const limits = () => [frame.scrollWidth - frame.clientWidth, frame.scrollHeight - frame.clientHeight];
    let [width, height] = limits();
    let x = 0.5, y = 0.5;
    const remember = () => {
      const [w, h] = limits();
      if (w && w === width) x = frame.scrollLeft / w;
      if (h && h === height) y = frame.scrollTop / h;
    };
    remember();
    const observer = new ResizeObserver(() => {
      const [w, h] = limits();
      if (w !== width) frame.scrollLeft = w * x;
      if (h !== height) frame.scrollTop = h * y;
      width = w;
      height = h;
    });
    observer.observe(frame);
    const image = frame.querySelector('svg');
    if (image) observer.observe(image);
    frame.addEventListener('scroll', remember, { passive: true });
    return () => {
      observer.disconnect();
      frame.removeEventListener('scroll', remember);
    };
  }, [index]);

  const resize = next => {
    const frame = viewport.current;
    if (!frame || next === index || next < 0 || next >= scales.length) return;
    center.current = {
      x: (frame.scrollLeft + frame.clientWidth / 2) / Math.max(1, frame.scrollWidth),
      y: (frame.scrollTop + frame.clientHeight / 2) / Math.max(1, frame.scrollHeight)
    };
    setIndex(next);
  };
  const onKey = e => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.defaultPrevented) return;
    const frame = e.currentTarget;
    const delta = Math.max(40, Math.floor(frame.clientWidth / 3));
    const vertical = Math.max(40, Math.floor(frame.clientHeight / 3));
    switch (e.key) {
      case '+': case '=': resize(index + 1); break;
      case '-': resize(index - 1); break;
      case '0': resize(0); break;
      case 'Escape':
        if (!index) return;
        resize(0);
        break;
      case 'ArrowLeft': case 'ArrowRight':
        if (frame.scrollWidth <= frame.clientWidth) return;
        frame.scrollLeft += e.key === 'ArrowLeft' ? -delta : delta;
        break;
      case 'ArrowUp': case 'ArrowDown':
        if (frame.scrollHeight <= frame.clientHeight) return;
        frame.scrollTop += e.key === 'ArrowUp' ? -vertical : vertical;
        break;
      case 'Home': case 'End':
        if (!index) return;
        frame.scrollLeft = e.key === 'Home' ? 0 : frame.scrollWidth;
        frame.scrollTop = e.key === 'Home' ? 0 : frame.scrollHeight;
        break;
      default: return;
    }
    e.preventDefault();
    e.stopPropagation();
  };
  const minus = tr('common.stem_controls.zoom_out', 'Zoom out');
  const plus = tr('common.stem_controls.zoom_in', 'Zoom in');
  const fit = tr('outline.fit_to_screen', 'Fit');
  return (
    <div data-math-figure="" data-model={support ? true : undefined} className="min-w-0 w-full">
      <div data-math-zoom="" role="group" aria-label={tr('math.display.visual_header', 'Visual diagram')} onKeyDown={e => {
        if (e.defaultPrevented || e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229 || e.altKey || e.ctrlKey || e.metaKey) return;
        if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(e.key)) return;
        const btns = Array.from(e.currentTarget.querySelectorAll('button')).filter(b => !b.disabled && !b.hidden && !b.closest('[hidden], [inert]'));
        const cur = btns.indexOf(e.target);
        if (cur < 0 || btns.length < 2) return;
        let rtl = false;
        try { rtl = getComputedStyle(e.currentTarget).direction === 'rtl'; } catch (_) { rtl = false; }
        let nextIdx = cur;
        if (e.key === 'Home') nextIdx = 0;
        else if (e.key === 'End') nextIdx = btns.length - 1;
        else if ((e.key === 'ArrowRight' && !rtl) || (e.key === 'ArrowLeft' && rtl)) nextIdx = (cur + 1) % btns.length;
        else nextIdx = (cur - 1 + btns.length) % btns.length;
        e.preventDefault();
        btns[nextIdx]?.focus();
      }}>
        <button type="button" data-math-zoom-out="" aria-label={minus} title={minus} aria-disabled={!index} onClick={() => resize(index - 1)}>−</button>
        <output dir="ltr" aria-live="polite" aria-atomic="true">{scales[index]}%</output>
        <button type="button" data-math-zoom-in="" aria-label={plus} title={plus} aria-disabled={index === scales.length - 1} onClick={() => resize(index + 1)}>+</button>
        <button type="button" data-math-fit="" title={tr('outline.fit_complete', 'Fit to screen')} aria-disabled={!index} onClick={() => resize(0)}>{fit}</button>
      </div>
      <div ref={viewport} tabIndex={0} dir="ltr" role="img" onKeyDown={onKey}
        data-math-svg-frame="true" data-help-key={support ? undefined : 'math_graph'}
        className="w-full bg-slate-50 rounded-lg border border-slate-200 overflow-x-auto svg-container"
        aria-label={mathGraphAlt || tr('math.visual_diagram_alt', 'Visual diagram for this problem')}>
        <div data-math-picture="" style={{ '--diagram-scale': scales[index] / 100 }}
          dangerouslySetInnerHTML={{ __html: graphHtml }} />
      </div>
      {mathGraphAlt && <details data-math-graphic-text="" onKeyDown={e => {
        if (e.key !== 'Escape' || e.defaultPrevented || !e.currentTarget.open || e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229) return;
        e.preventDefault();
        e.stopPropagation();
        e.currentTarget.open = false;
        e.currentTarget.querySelector('summary')?.focus();
      }}>
        <summary className="min-h-11">{tr('a11y.alt.field_label', 'Image description')}</summary>
        <p dir="auto">{mathGraphAlt}</p>
      </details>}
    </div>
  );
}

function MathUnitLine({ parts, placement, checked, verdict, feedback, tr, onMove, onCheck, onType }) {
  var slider = React.useRef(null);
  var revising = React.useRef(false);
  React.useLayoutEffect(() => {
    if (!checked && revising.current) {
      revising.current = false;
      slider.current?.focus();
    }
  }, [checked]);
  var position = placement ? placement.position : 0;
  var solved = checked && verdict === 'correct';
  var spoken = tr('math.line_position', '{n} of {d} spaces from zero', { n: position, d: parts });
  var step = amount => {
    if (solved) return;
    var next = Math.max(0, Math.min(parts, position + amount));
    if (!placement || next !== position) onMove(next);
  };
  var bumpClass = 'min-h-[44px] min-w-[44px] rounded-lg border border-indigo-500 bg-white text-indigo-900 text-xl font-bold disabled:opacity-50';
  return (
    <div data-math-marker-line="" className="space-y-3 rounded-xl border border-slate-300 bg-white p-3 sm:p-4 text-slate-900">
      <p className="text-sm font-bold">{tr('math.line_prompt', 'Place one marker. Each space is 1/{d} of the whole.', { d: parts })}</p>
      <div dir="ltr">
        <div className="relative" style={{ height: 56 }}>
          <div aria-hidden="true" className="absolute text-slate-700" style={{ left: 14, right: 14, top: 26, height: 4, background: 'currentColor' }}>
            <div style={{ width: (position * 100 / parts) + '%', height: 4, background: '#0f766e' }} />
            {Array.from({ length: parts + 1 }, (_, k) => (
              <span key={k} style={{ position: 'absolute', left: (100 * k / parts) + '%', width: 2, marginLeft: -1, top: -9, height: 22, background: 'currentColor' }} />
            ))}
          </div>
          <input ref={slider} type="range" min={0} max={parts} step={1} value={position} dir="ltr"
            aria-label={tr('math.line_marker', 'Marker on the number line')} aria-valuetext={spoken} disabled={solved}
            onClick={e => { if (!placement && e.currentTarget.value === '0') onMove(0); }}
            onKeyDown={e => { if (!placement && e.key === 'Home') onMove(0); }}
            onChange={e => onMove(Number(e.currentTarget.value))} />
        </div>
        <div aria-hidden="true" className="flex justify-between px-2 font-bold text-sm"><span>0</span><span>1</span></div>
        <div data-math-marker-controls="" className="flex items-center gap-2 justify-between mt-2">
          <button type="button" aria-label={!placement ? tr('math.line_zero', 'Choose zero') : tr('math.line_less', 'Move one space toward zero')} className={bumpClass}
            onClick={() => step(-1)} disabled={solved || (placement && position === 0)}>{placement ? '−' : '0'}</button>
          <div className="text-center min-w-0">
            <strong className="text-xl tabular-nums">{position}/{parts}</strong>
            <p className="text-xs" dir="auto" aria-live="polite" aria-atomic="true">{spoken}</p>
          </div>
          <button type="button" aria-label={tr('math.line_more', 'Move one space toward one')} className={bumpClass}
            onClick={() => step(1)} disabled={solved || position === parts}>+</button>
        </div>
      </div>
      <div role="status" aria-live="polite" aria-atomic="true" className="text-sm leading-relaxed">
        {checked && <p className={solved ? 'p-3 bg-emerald-50 text-emerald-900 rounded-lg' : 'p-3 bg-amber-50 text-amber-950 rounded-lg'}>{feedback}</p>}
      </div>
      <button type="button" className="min-h-[44px] w-full px-3 py-2 rounded-lg bg-indigo-700 hover:bg-indigo-800 text-white font-bold text-sm disabled:opacity-60"
        disabled={!placement} onClick={() => {
          if (!checked) onCheck();
          else { revising.current = true; onMove(position); }
        }}>
        {checked ? tr('math.line_revise', 'Revise marker') : tr('math.line_check', 'Check marker')}
      </button>
      {!placement && <button type="button" className="w-full min-h-[44px] text-sm font-bold underline text-indigo-800 rounded-lg" onClick={onType}>
        {tr('math.line_type', 'Type an answer instead')}
      </button>}
    </div>
  );
}

function MathView(props) {
  props = _mathSafeShallowCopy(props);
  var noop = () => {};
  var bionicOn = (typeof window !== 'undefined' && typeof window.__alloUseBionic === 'function') ? window.__alloUseBionic() : false;
  var bt = function (s) {
    return (bionicOn && typeof s === 'string' && typeof window !== 'undefined' && typeof window.__alloBionicReact === 'function')
      ? window.__alloBionicReact(s)
      : s;
  };
  var accessibleInputRegistryRef = React.useRef({ resourceId: null, artifact: null, contexts: new Map() });
  var nextAccessibleInputRegistry = { resourceId: null, artifact: null, contexts: new Map() };
  var mathWork = [];
  var accessibleInputPendingRef = React.useRef(new Map());
  var accessibleInputSequenceRef = React.useRef(0);
  var activeManipulativeSessionRef = React.useRef(null);
  var mathSpokenSlotRef = React.useRef(null);
  var spokenMathAudioRef = React.useRef(null);
  var spokenMathSeqRef = React.useRef(0);
  var mathMountedRef = React.useRef(true);
  var editFocusTimerRef = React.useRef(null);
  var _safeState = function (initial) { return typeof React.useState === 'function' ? React.useState(initial) : [initial, noop]; };
  var _aiRevState = _safeState(0);
  var setMathAiRev = _aiRevState[1];
  var _crisisState = _safeState('');
  var mathCrisisAlert = _crisisState[0];
  var setMathCrisisAlert = _crisisState[1];
  var _srState = _safeState('');
  var mathSrAnnouncement = _srState[0];
  var setMathSrAnnouncement = _srState[1];
  var _spokenSlotState = _safeState(null);
  var activeSpokenSlot = _spokenSlotState[0];
  var setActiveSpokenSlot = _spokenSlotState[1];
  var copyWorkTimerRef = React.useRef(null);
  var _copiedWorkState = _safeState(false);
  var mathWorkCopied = _copiedWorkState[0];
  var setMathWorkCopied = _copiedWorkState[1];
  var announceMath = function (message) {
    var text = String(message == null ? '' : message).trim();
    if (!text) return;
    setMathSrAnnouncement(text);
    try {
      if (typeof props.announceToSR === 'function') props.announceToSR(text);
      else if (typeof window !== 'undefined' && typeof window.announceToSR === 'function') window.announceToSR(text);
    } catch (_) {}
  };
  var stopSpokenMathAudio = function () {
    spokenMathSeqRef.current += 1;
    var activeAudio = spokenMathAudioRef.current;
    spokenMathAudioRef.current = null;
    if (activeAudio) {
      try { activeAudio.pause(); activeAudio.currentTime = 0; } catch (_) {}
    }
    try {
      var player = typeof window !== 'undefined' ? window.AlloSpeechPlayer : null;
      if (player && typeof player.stop === 'function' && (typeof player.isPlaying !== 'function' || player.isPlaying())) player.stop();
    } catch (_) {}
    try {
      if (typeof window !== 'undefined' && window.speechSynthesis) window.speechSynthesis.cancel();
    } catch (_) {}
    mathSpokenSlotRef.current = null;
    if (mathMountedRef.current) setActiveSpokenSlot(null);
  };
  React.useEffect(function () {
    mathMountedRef.current = true;
    var onMuteChange = function () {
      if (_mathIsGlobalMuted()) {
        stopSpokenMathAudio();
      }
    };
    var onSpeechState = function (e) {
      if (e && e.detail && e.detail.isPlaying === false && mathSpokenSlotRef.current !== null) {
        mathSpokenSlotRef.current = null;
        if (mathMountedRef.current) setActiveSpokenSlot(null);
      }
    };
    var onAiConfigChange = function () {
      if (mathMountedRef.current) setMathAiRev(function (r) { return r + 1; });
    };
    if (typeof window !== 'undefined') {
      window.addEventListener('alloflow-mute-changed', onMuteChange);
      window.addEventListener('allo-speech-state', onSpeechState);
      window.addEventListener('alloflow:ai-config-changed', onAiConfigChange);
      window.addEventListener('alloflow:student-ai-config-changed', onAiConfigChange);
    }
    return function () {
      mathMountedRef.current = false;
      if (typeof window !== 'undefined') {
        window.removeEventListener('alloflow-mute-changed', onMuteChange);
        window.removeEventListener('allo-speech-state', onSpeechState);
        window.removeEventListener('alloflow:ai-config-changed', onAiConfigChange);
        window.removeEventListener('alloflow:student-ai-config-changed', onAiConfigChange);
      }
      if (editFocusTimerRef.current) { clearTimeout(editFocusTimerRef.current); editFocusTimerRef.current = null; }
      if (copyWorkTimerRef.current) { clearTimeout(copyWorkTimerRef.current); copyWorkTimerRef.current = null; }
      stopSpokenMathAudio();
    };
  }, []);
  var canSpeakMath = typeof window !== 'undefined' && Boolean(
    (window.AlloSpeechPlayer && typeof window.AlloSpeechPlayer.speak === 'function')
    || typeof window.callTTS === 'function'
    || (window.speechSynthesis && typeof window.SpeechSynthesisUtterance === 'function')
  );
  var speakWithBrowserFallback = function (text, slotKey) {
    if (_mathIsGlobalMuted() || !mathMountedRef.current) return;
    if (typeof window !== 'undefined' && window.speechSynthesis && typeof window.SpeechSynthesisUtterance === 'function') {
      window.speechSynthesis.cancel();
      var utt = new window.SpeechSynthesisUtterance(text);
      utt.rate = Number.isFinite(window.__alloPlaybackRate) ? Math.max(0.5, Math.min(2, window.__alloPlaybackRate)) : 1;
      utt.volume = Number.isFinite(window.__alloVoiceVolume) ? Math.max(0, Math.min(1, window.__alloVoiceVolume)) : 1;
      var clearIfSame = function () {
        if (mathSpokenSlotRef.current === slotKey) {
          mathSpokenSlotRef.current = null;
          if (mathMountedRef.current) setActiveSpokenSlot(null);
        }
      };
      utt.onend = clearIfSame;
      utt.onerror = clearIfSame;
      (function(_u){try{if(typeof window!=="undefined"){if((typeof window.__alloIsGlobalMuted==="function"&&window.__alloIsGlobalMuted())||window._alloGlobalMute===true||window._alloGlobalMuted===true||window.__alloFlowMuted===true||window.__alloSoundMuted===true||(typeof window.__alloIsTtsOff==="function"&&window.__alloIsTtsOff())||(typeof window.__alloIsTtsDisabled==="function"&&window.__alloIsTtsDisabled())){try{if(_u&&typeof _u.onend==="function")_u.onend();}catch(_){}return;}try{var _rc=window.localStorage&&window.localStorage.getItem("alloflow_ai_config");if(_rc){var _pc=JSON.parse(_rc,function(k,v){return(k==="__proto__"||k==="constructor"||k==="prototype")?undefined:v;});if(_pc&&_pc.ttsProvider==="off"){try{if(_u&&typeof _u.onend==="function")_u.onend();}catch(_){}return;}}}catch(_){}if(_u){if(!_u.lang||!/^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/i.test(String(_u.lang))){var _dl=(typeof document!=="undefined"&&document.documentElement&&document.documentElement.lang)||"en";_u.lang=/^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/i.test(_dl)?_dl:"en";}if(typeof window.__alloVoiceVolume==="number"&&isFinite(window.__alloVoiceVolume))_u.volume=Math.max(0,Math.min(1,window.__alloVoiceVolume));if(typeof window.__alloPlaybackRate==="number"&&isFinite(window.__alloPlaybackRate)&&window.__alloPlaybackRate>0)_u.rate=Math.max(0.5,Math.min(2,window.__alloPlaybackRate));}}}catch(_){}window.speechSynthesis.speak(_u);})(utt);
    }
  };
  var mathKrRef = React.useRef(typeof window !== 'undefined' && window.AlloModules ? window.AlloModules.KaraokeResourceReadAloud : null);
  var mathKR = mathKrRef.current;
  // Hook availability is fixed for the life of the environment, so call order stays invariant.
  var mathKrHooksOk = Boolean(mathKR && typeof React.useMemo === 'function' && typeof React.useState === 'function' && typeof React.useEffect === 'function' && typeof React.useCallback === 'function');
  var mathKaraokeLang = props.effectiveLanguage || props.leveledTextLanguage || 'English';
  var _mathEmptyKaraoke = { entries: [], firstIndexByGroup: {}, entriesByGroup: {} };
  var mathKaraokeModel = mathKrHooksOk ? React.useMemo(function () {
    if (!props.generatedContent) return _mathEmptyKaraoke;
    try {
      var parts = mathKR.collectParts(props.generatedContent, {
        toSpokenText: _mathToSpokenText,
        formatQuestion: typeof props.formatMathQuestion === 'function' ? props.formatMathQuestion : undefined,
      });
      return mathKR.buildEntries(parts, { language: mathKaraokeLang });
    } catch (_) { return _mathEmptyKaraoke; }
  }, [props.generatedContent, props.formatMathQuestion, mathKaraokeLang]) : _mathEmptyKaraoke;
  var mathAudio = mathKrHooksOk ? mathKR.useKaraokeResourceAudio({
    contentId: 'math-active',
    entries: mathKaraokeModel.entries,
    language: mathKaraokeLang,
    handleSpeak: props.handleSpeak,
    isPlaying: props.isPlaying,
    playingContentId: props.playingContentId,
    playbackState: props.playbackState,
    stopPlayback: props.stopPlayback,
    selectedVoice: props.selectedVoice,
    voiceSpeed: props.voiceSpeed,
  }) : null;
  var useMathKaraoke = Boolean(mathAudio && typeof props.handleSpeak === 'function');
  var isMathProblemKaraokeActive = function (pIdx) {
    return Boolean(mathAudio && mathAudio.isPlaying && mathAudio.activeGroupKey === 'p:' + pIdx);
  };
  var handleSpeakMathProblem = function (slotKey, problemNum, questionText) {
    if (useMathKaraoke) {
      var mathGroupKey = 'p:' + (problemNum - 1);
      var mathStartIdx = mathKaraokeModel.firstIndexByGroup[mathGroupKey];
      if (mathStartIdx !== undefined) {
        if (isMathProblemKaraokeActive(problemNum - 1)) mathAudio.stop();
        else mathAudio.playFrom(mathStartIdx);
        return;
      }
    }
    var spoken = _mathToSpokenText('Problem ' + problemNum + '. ' + questionText);
    if (!spoken) return;
    try {
      if (_mathIsGlobalMuted()) return;
      var player = typeof window !== 'undefined' ? window.AlloSpeechPlayer : null;
      var playerBusy = player && typeof player.isPlaying === 'function' && player.isPlaying();
      var synthBusy = typeof window !== 'undefined' && window.speechSynthesis && window.speechSynthesis.speaking;
      if (mathSpokenSlotRef.current === slotKey && (playerBusy || synthBusy || activeSpokenSlot === slotKey)) {
        stopSpokenMathAudio();
        return;
      }
      stopSpokenMathAudio();
      var seq = ++spokenMathSeqRef.current;
      mathSpokenSlotRef.current = slotKey;
      if (mathMountedRef.current) setActiveSpokenSlot(slotKey);
      if (player && typeof player.speak === 'function') {
        Promise.resolve(player.speak(spoken)).catch(function () {
          if (mathMountedRef.current && spokenMathSeqRef.current === seq) {
            mathSpokenSlotRef.current = null;
            setActiveSpokenSlot(null);
          }
        });
      } else if (typeof window !== 'undefined' && typeof window.callTTS === 'function' && _mathViewAiUsable()) {
        Promise.resolve(window.callTTS(spoken)).then(function (res) {
          if (!mathMountedRef.current || spokenMathSeqRef.current !== seq || _mathIsGlobalMuted()) return;
          if (!res) speakWithBrowserFallback(spoken, slotKey);
        }).catch(function () {
          if (!mathMountedRef.current || spokenMathSeqRef.current !== seq || _mathIsGlobalMuted()) return;
          speakWithBrowserFallback(spoken, slotKey);
        });
      } else {
        speakWithBrowserFallback(spoken, slotKey);
      }
    } catch (_) {}
  };
  React.useLayoutEffect(() => {
    var previousRegistry = accessibleInputRegistryRef.current;
    var pending = accessibleInputPendingRef.current;
    pending.forEach((requestId, contextKey) => {
      var previousContext = previousRegistry && previousRegistry.contexts
        ? previousRegistry.contexts.get(contextKey)
        : null;
      var nextContext = nextAccessibleInputRegistry.contexts.get(contextKey);
      var unchanged = previousRegistry.resourceId === nextAccessibleInputRegistry.resourceId
        && previousRegistry.artifact === nextAccessibleInputRegistry.artifact
        && previousContext
        && nextContext
        && previousContext.enabled === nextContext.enabled
        && previousContext.value === nextContext.value
        && previousContext.problemToken === nextContext.problemToken;
      if (!unchanged) pending.delete(contextKey);
    });
    accessibleInputRegistryRef.current = nextAccessibleInputRegistry;
    if (props.voiceEditorRef) {
      var editor = { resource: props.generatedContent, mathWork };
      props.voiceEditorRef.current = editor;
      return () => { if (props.voiceEditorRef.current === editor) props.voiceEditorRef.current = null; };
    }
  });
  React.useEffect(() => () => {
    accessibleInputRegistryRef.current = { resourceId: null, artifact: null, contexts: new Map() };
    accessibleInputPendingRef.current.clear();
    activeManipulativeSessionRef.current = null;
  }, []);
  // State reads
  var t = typeof props.t === 'function' ? props.t : (key => key);
  var tr = function (key, fallback, vars) {
    var value = typeof t === 'function' ? t(key) : '';
    var text = typeof value === 'string' && value.trim() && value !== key ? value : fallback;
    Object.keys(vars || {}).forEach(function (name) { text = text.split('{' + name + '}').join(String(vars[name])); });
    return text;
  };
  var generatedContentArtifact = props.generatedContent;
  React.useLayoutEffect(() => {
    if (activeManipulativeSessionRef.current
      && activeManipulativeSessionRef.current.artifact !== generatedContentArtifact) {
      activeManipulativeSessionRef.current = null;
    }
  }, [generatedContentArtifact]);
  var generatedContent = _mathSafeShallowCopy(generatedContentArtifact);
  var rawGeneratedMathData = generatedContent.data;
  var plainGeneratedMathData = _mathPlainRecord(rawGeneratedMathData);
  var hasGeneratedMathData = !!rawGeneratedMathData && plainGeneratedMathData === rawGeneratedMathData;
  generatedContent.data = _mathSafeShallowCopy(plainGeneratedMathData);
  var isProcessing = props.isProcessing === true;
  var mathTitle = _mathScalarText(generatedContent.data.title, 2000);
  var mathMeta = _mathScalarText(generatedContent.meta, 2000);
  var mathGraphAlt = _mathScalarText(generatedContent.data.graphAlt, 4000);
  var resourceSeed = mathTitle
    || _mathScalarText(generatedContent.data.problem, 12000)
    || _mathScalarText(generatedContent.timestamp, 500)
    || 'math';
  var suppliedResourceId = _mathScalarText(generatedContent.id, 500).trim();
  var rawSuppliedMathResourceId = _mathScalarText(props.mathResourceId).trim().slice(0, 1000);
  var suppliedMathResourceId = rawSuppliedMathResourceId && !Object.prototype.hasOwnProperty.call(Object.prototype, rawSuppliedMathResourceId) && rawSuppliedMathResourceId !== '__proto__'
    ? rawSuppliedMathResourceId
    : '';
  var mathResourceId = suppliedMathResourceId || (
    suppliedResourceId
      ? Object.prototype.hasOwnProperty.call(Object.prototype, suppliedResourceId)
        ? 'math-resource-' + _mathStableHash(resourceSeed + '|' + suppliedResourceId)
        : suppliedResourceId
      : 'legacy-math-' + _mathStableHash(resourceSeed)
  );
  var mathProblems = generatedContent.type === 'math' && hasGeneratedMathData
    ? _normalizeMathProblems(generatedContent, mathResourceId) : [];
  // A fast lesson jump can promote MathView minutes before the idle queue
  // reaches its checker. Ask only for activities that actually use it.
  var [checkerResult, setCheckerResult] = _safeState(null);
  var [typedChoice, setTypedChoice] = _safeState(null);
  // The optional parser also handles LaTeX, local digits and percentages.
  // Don't hold up a simple, already usable line on a slow connection.
  var practiceAI = mathProblems.length > 0 && _mathViewAiUsable();
  var [lineParserTried, setLineParserTried] = _safeState(null);
  var waitingForLineParser = typeof window !== 'undefined' && typeof window.__alloEnsureLazyModule === 'function'
    && !window.AlloModules?.MathHelpers?.unitLinePosition && lineParserTried !== mathResourceId
    && !props.mathSelfGradeMode && mathProblems.some(problem => {
      // An offline response needs the appropriate prompt before the first
      // check. A teacher editing a hint needs the same answer guard.
      if (!props.isTeacherMode && !practiceAI && !problem.manipulativeResponse
          && !problem._verification?.reviewRequired && typeof props.handleCheckMathWork === 'function') return true;
      if (props.isTeacherMode && problem.steps.some(step => step.hint)) return true;
      if (!props.isTeacherMode && props.studentResponses?.[mathResourceId]?._mathPractice?.[problem.__viewKey]?.checked === true) return true;
      var d = _mathUnitLineParts(problem.manipulativeResponse);
      return d && (props.isTeacherMode || _mathLinePosition(problem.answer, d) === null);
    });
  React.useEffect(function () {
    if (!waitingForLineParser) return;
    var current = true, name = 'MathHelpersModule';
    var finish = () => { if (current) setLineParserTried(mathResourceId); };
    try {
      Promise.resolve(window.__alloEnsureLazyModule(name, () => window.__alloPromoteModule?.(name), 'MathHelpers')).then(finish, finish);
    } catch (_) { finish(); }
    return () => { current = false; };
  }, [waitingForLineParser, mathResourceId]);
  // Software keyboards can resize just the visual viewport or move this
  // field into a different scroller. Only follow the current answer field.
  var worksheetRef = React.useRef(null);
  React.useEffect(() => {
    if (typeof window === 'undefined' || typeof document === 'undefined' || !window.requestAnimationFrame) return;
    const view = window.visualViewport;
    let frame;
    const resize = () => {
      const field = document.activeElement;
      if (!worksheetRef.current?.contains(field) || !field.matches('textarea, input[type="text"]') || view?.scale > 1) return;
      if (frame != null) window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(() => {
        if (!field.isConnected || document.activeElement !== field || view?.scale > 1) return;
        const rect = field.getBoundingClientRect();
        const top = (view?.offsetTop || 0) + 10;
        const bottom = top + (view?.height || window.innerHeight) - 20;
        if (bottom <= top || (rect.top >= top && rect.bottom <= bottom)) return;
        if (rect.top <= top && rect.bottom >= bottom) return;
        field.scrollIntoView?.({ block:'center', inline:'nearest', behavior:'instant' });
        // If the layout viewport stayed tall, use the smaller keyboard-safe
        // region for the last adjustment. Never move focus or the selection.
        const next = field.getBoundingClientRect();
        if (view && view.height < window.innerHeight && (next.top < top || next.bottom > bottom)) {
          const delta = next.top < top || next.height > bottom - top ? next.top - top : next.bottom - bottom;
          for (let parent = field.parentElement; parent; parent = parent.parentElement) {
            if (parent === document.scrollingElement || (/auto|scroll/.test(getComputedStyle(parent).overflowY) && parent.scrollHeight > parent.clientHeight)) {
              const before = parent.scrollTop;
              parent.scrollTop += delta;
              if (parent.scrollTop !== before) break;
            }
          }
        }
      });
    };
    window.addEventListener('resize', resize);
    view?.addEventListener('resize', resize);
    return () => {
      if (frame != null) window.cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
      view?.removeEventListener('resize', resize);
    };
  }, []);
  // The check/revise button goes away after the response changes.
  // Move focus only for the activating learner, and only in this problem.
  var practiceFocus = React.useRef(null);
  var requestPracticeFocus = (event, index, revising, hintIndex) => {
    var from = event?.currentTarget;
    if (!from || typeof document === 'undefined') return;
    practiceFocus.current = { from, index, key: mathProblems[index].__viewKey, resource: mathResourceId, revising, hintIndex };
  };
  React.useLayoutEffect(() => {
    var request = practiceFocus.current;
    if (!request || typeof document === 'undefined') return;
    practiceFocus.current = null;
    if (request.resource !== mathResourceId || request.key !== mathProblems[request.index]?.__viewKey
        || props.mathSelfGradeMode || props.isTeacherMode) return;
    var active = document.activeElement;
    if (active && active !== document.body && active !== request.from) return;
    var section = document.getElementById('math-problem-' + request.index);
    if (!section) return;
    var target = section.querySelector(request.hintIndex != null ? '[data-math-hint="' + request.hintIndex + '"]'
      : request.revising ? '[data-math-practice-input]:not(:disabled)' : '[data-math-feedback]');
    if (target) {
      target.focus({ preventScroll: true });
      target.scrollIntoView?.({ block: 'nearest' });
    } else if (section.contains(request.from) && !section.querySelector('[data-math-check-error]')) {
      practiceFocus.current = request;
    }
  });
  var requestedEntry = React.useRef(null);
  React.useLayoutEffect(() => {
    var request = requestedEntry.current;
    if (!request || typeof document === 'undefined') return;
    requestedEntry.current = null;
    var section = document.getElementById('math-problem-' + request.index);
    section?.querySelector(request.type ? 'textarea' : '[data-math-marker-line] input, [data-math-manipulative-response] button')?.focus();
  });
  var switchMathEntry = (key, type) => {
    requestedEntry.current = { type, index: mathProblems.findIndex(problem => problem.__viewKey === key) };
    setTypedChoice(type ? { id: mathResourceId, key } : null);
  };
  var canLoadChecker = typeof window !== 'undefined' && typeof window.__alloEnsureLazyModule === 'function'
    && !window.AlloModules?.MathManipulativeGrader;
  var waitingForChecker = canLoadChecker && !props.mathSelfGradeMode
    && !(checkerResult?.id === mathResourceId && checkerResult.failed)
    && mathProblems.some(problem => !problem._verification?.reviewRequired && _mathIsSupportedManipulativeTool(problem.manipulativeResponse?.tool));
  React.useEffect(function () {
    if (!waitingForChecker) return;
    var current = true;
    function settled() {
      if (current) setCheckerResult({ id: mathResourceId, failed: !window.AlloModules?.MathManipulativeGrader });
    }
    try {
      var name = 'MathManipulativeGraderModule';
      Promise.resolve(window.__alloEnsureLazyModule(name, () => window.__alloPromoteModule?.(name), 'MathManipulativeGrader')).then(settled, settled);
    } catch (_) { settled(); }
    return () => { current = false; };
  }, [waitingForChecker, mathResourceId]);
  if (generatedContent.type !== 'math' || !hasGeneratedMathData) {
    return <div role="status" aria-live="polite">{isProcessing ? tr('math.preparing_content', 'Preparing math content...') : tr('math.no_activity_ready', 'No math activity is ready. Generate one or select one from history.')}</div>;
  }
  if (!mathProblems.length) return <div role="alert">{_mathT(t, 'math.display.no_problems', 'This math activity has no displayable problems. Try regenerating it.')}</div>;
  var isTeacherMode = props.isTeacherMode === true;
  var isIndependentMode = props.isIndependentMode === true;
  var showMathAnswers = props.showMathAnswers === true;
  var mathSelfGradeMode = props.mathSelfGradeMode === true;
  var mathStudentAnswers = _mathSafeShallowCopy(props.mathStudentAnswers);
  var mathEditInput = _mathScalarText(props.mathEditInput);
  var isMathEditingChat = props.isMathEditingChat === true;
  var mathHintData = _mathSafeShallowCopy(props.mathHintData);
  var mathCheckResults = _mathSafeShallowCopy(props.mathCheckResults);
  var mathSubject = _mathScalarText(props.mathSubject) || 'Math';
  var studentResponses = _mathSafeShallowCopy(props.studentResponses);
  var gridPoints = props.gridPoints;
  var base10Value = props.base10Value;
  var numberLineMarkers = props.numberLineMarkers;
  var fractionPieces = props.fractionPieces;
  var cubeDims = props.cubeDims;
  var angleValue = props.angleValue;
  var labToolData = props.labToolData;
  var cubeBuilderMode = props.cubeBuilderMode;
  var cubePositions = props.cubePositions;
  // Setters
  var setStemLabTool = typeof props.setStemLabTool === 'function' ? props.setStemLabTool : noop;
  var setStemLabTab = typeof props.setStemLabTab === 'function' ? props.setStemLabTab : noop;
  var setShowStemLab = typeof props.setShowStemLab === 'function' ? props.setShowStemLab : noop;
  var canSetLabToolData = typeof props.setLabToolData === 'function';
  var setLabToolData = canSetLabToolData ? props.setLabToolData : noop;
  var workspaceAdapter = typeof window !== 'undefined' && window.AlloModules ? window.AlloModules.MathManipulativeGrader : null;
  var canUseWorkspaceAdapter = canSetLabToolData && typeof workspaceAdapter?.writeMathViewState === 'function';
  var workspaceSetter = (tool, legacySetter) => value => {
    if (canUseWorkspaceAdapter) setLabToolData(previous => workspaceAdapter.writeMathViewState(tool, previous, value));
    else if (typeof legacySetter === 'function') legacySetter(value);
  };
  var canSetGridPoints = canUseWorkspaceAdapter || typeof props.setGridPoints === 'function';
  var setGridPoints = workspaceSetter('coordinate', props.setGridPoints);
  var canSetBase10Value = canUseWorkspaceAdapter || typeof props.setBase10Value === 'function';
  var setBase10Value = workspaceSetter('base10', props.setBase10Value);
  var canSetNumberLineMarkers = canUseWorkspaceAdapter || typeof props.setNumberLineMarkers === 'function';
  var setNumberLineMarkers = workspaceSetter('numberline', props.setNumberLineMarkers);
  var setNumberLineRange = range => {
    if (canUseWorkspaceAdapter) setLabToolData(previous => ({ ..._mathPlainRecord(previous), _numberline: { ..._mathPlainRecord(previous?._numberline), range } }));
    else if (typeof props.setNumberLineRange === 'function') props.setNumberLineRange(range);
  };
  var canSetFractionPieces = canUseWorkspaceAdapter || typeof props.setFractionPieces === 'function';
  var setFractionPieces = workspaceSetter('fractions', props.setFractionPieces);
  var canSetCubeDims = canUseWorkspaceAdapter || typeof props.setCubeDims === 'function';
  var setCubeDims = workspaceSetter('volume', props.setCubeDims);
  var canSetAngleValue = typeof props.setAngleValue === 'function';
  var setAngleValue = value => {
    if (canSetAngleValue) props.setAngleValue(value);
    if (canSetLabToolData) setLabToolData(previous => ({ ..._mathPlainRecord(previous), protractor: { ..._mathPlainRecord(previous?.protractor), activeTab: 'explore', snapEnabled: false, estimateActive: false, speedActive: false } }));
  };
  var canSetMathEditInput = typeof props.setMathEditInput === 'function';
  var setMathEditInput = canSetMathEditInput ? props.setMathEditInput : noop;
  var canSetMathStudentAnswers = typeof props.setMathStudentAnswers === 'function';
  var setMathStudentAnswers = canSetMathStudentAnswers ? props.setMathStudentAnswers : noop;
  var setCubeBuilderMode = typeof props.setCubeBuilderMode === 'function' ? props.setCubeBuilderMode : noop;
  var setCubePositions = typeof props.setCubePositions === 'function' ? props.setCubePositions : noop;
  var setCubeBuilderChallenge = typeof props.setCubeBuilderChallenge === 'function' ? props.setCubeBuilderChallenge : noop;
  var setCubeBuilderFeedback = typeof props.setCubeBuilderFeedback === 'function' ? props.setCubeBuilderFeedback : noop;
  // Handlers
  var canToggleShowMathAnswers = typeof props.handleToggleShowMathAnswers === 'function';
  var canToggleMathSelfGrade = typeof props.handleToggleMathSelfGrade === 'function';
  var canSubmitMathSelfGrade = typeof props.submitMathSelfGrade === 'function';
  var canHandleStudentInput = typeof props.handleStudentInput === 'function';
  var canHandleMathProblemEdit = typeof props.handleMathProblemEdit === 'function';
  var canHandleCheckMathWork = typeof props.handleCheckMathWork === 'function';
  var canHandleResetMathCheck = typeof props.handleResetMathCheck === 'function';
  var canHandleGetMathHint = typeof props.handleGetMathHint === 'function';
  var canHandleGenerateSimilar = typeof props.handleGenerateSimilar === 'function';
  var canHandleMathEdit = typeof props.handleMathEdit === 'function';
  var canToggleMathEdit = typeof props.toggleMathEdit === 'function';
  var canCopyToClipboard = typeof props.copyToClipboard === 'function';
  var canCopyMathWork = Boolean(
    (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function')
    || (typeof document !== 'undefined' && document.body && typeof document.createElement === 'function')
  );
  var canDownloadMathPortfolio = typeof document !== 'undefined'
    && typeof document.createElement === 'function'
    && typeof Blob === 'function'
    && typeof URL !== 'undefined'
    && typeof URL.createObjectURL === 'function';
  var canSetShowMathAnswers = typeof props.handleSetShowMathAnswersToTrue === 'function';
  var canOpenStemLab = typeof props.setStemLabTool === 'function'
    && typeof props.setStemLabTab === 'function'
    && typeof props.setShowStemLab === 'function';
  var canPrepareMathManipulativeTool = (tool, target = {}) => {
    if (tool === 'base10' && target.mode && target.mode !== 'blocks') return canUseWorkspaceAdapter && typeof workspaceAdapter.prepareHubActivity === 'function';
    if (tool === 'coordinate') return canSetGridPoints;
    if (tool === 'base10') return canSetBase10Value;
    if (tool === 'numberline') return canSetNumberLineMarkers;
    if (tool === 'fractions') return canSetFractionPieces;
    if (tool === 'volume') return canSetCubeDims;
    if (tool === 'protractor') return canSetAngleValue;
    return canSetLabToolData;
  };
  var canOpenCubeLab = canOpenStemLab
    && typeof props.setCubeBuilderMode === 'function'
    && typeof props.setCubePositions === 'function'
    && typeof props.setCubeBuilderChallenge === 'function'
    && typeof props.setCubeBuilderFeedback === 'function';
  var handleToggleShowMathAnswers = canToggleShowMathAnswers ? props.handleToggleShowMathAnswers : noop;
  var handleSetShowMathAnswersToTrue = canSetShowMathAnswers ? props.handleSetShowMathAnswersToTrue : noop;
  var handleToggleMathSelfGrade = canToggleMathSelfGrade ? props.handleToggleMathSelfGrade : noop;
  var submitMathSelfGrade = canSubmitMathSelfGrade ? props.submitMathSelfGrade : noop;
  var handleStudentInput = canHandleStudentInput ? (resource, key, value) => {
    // A comparison is guidance, so typing or the math keyboard can revise
    // immediately. Retire the old note on the first change.
    if (resource === mathResourceId && canHandleResetMathCheck &&
        resourceCheckResults?.[key]?.verdict === 'review' && resourceStudentResponses?.[key] !== value) {
      handleResetMathCheck(resource, key);
    }
    props.handleStudentInput(resource, key, value);
  } : noop;
  var handleMathProblemEdit = canHandleMathProblemEdit ? props.handleMathProblemEdit : noop;
  var handleCheckMathWork = canHandleCheckMathWork ? props.handleCheckMathWork : noop;
  var handleResetMathCheck = canHandleResetMathCheck ? props.handleResetMathCheck : noop;
  var handleGetMathHint = canHandleGetMathHint ? props.handleGetMathHint : noop;
  var handleGenerateSimilar = canHandleGenerateSimilar ? props.handleGenerateSimilar : noop;
  var handleMathEdit = canHandleMathEdit ? props.handleMathEdit : noop;
  var isMathEditing = typeof props.isMathEditing === 'function' ? props.isMathEditing : (() => false);
  var toggleMathEdit = canToggleMathEdit ? props.toggleMathEdit : noop;
  // Pure helpers
  var formatMathQuestion = typeof props.formatMathQuestion === 'function'
    ? props.formatMathQuestion
    : (problem => problem.question || problem.problem || problem.expression || '');
  // Check My Work and hints get the question as displayed, directive included
  // ("Simplify: 4/6"). The raw field drops it, so a copied "4/6" passed as correct.
  var mathQuestionForGrading = problem => {
    var shown = '';
    try { shown = _mathScalarText(formatMathQuestion(problem)).trim(); } catch (_) {}
    return shown || problem.question || problem.problem;
  };
  var formatInlineText = typeof props.formatInlineText === 'function' ? props.formatInlineText : (text => _mathScalarText(text));
  var sanitizeHtml = typeof props.sanitizeHtml === 'function' ? props.sanitizeHtml : (() => '');
  var copyToClipboard = canCopyToClipboard ? props.copyToClipboard : noop;
  var addToast = typeof props.addToast === 'function' ? props.addToast : noop;
  // Components
  var MathSymbol = typeof props.MathSymbol === 'function' ? props.MathSymbol : (symbolProps => <span>{_mathScalarText(symbolProps?.text)}</span>);
  var callTTS = props.callTTS;
  var selectedVoice = props.selectedVoice;

  // Shared accessible math entry: this only inserts notation into the existing
  // response/edit flows. It does not generate problems or grade answers.
  var ensureAccessibleMathInput = () => {
    if (typeof window === 'undefined') return Promise.reject(new Error('Math input is unavailable outside the browser'));
    if (window.AlloMathInput) return Promise.resolve(window.AlloMathInput);
    if (typeof window.__alloLoadPlugin !== 'function') return Promise.reject(new Error('Math input loader is unavailable'));
    return window.__alloLoadPlugin('mathlive_loader.js').then(() => window.AlloMathInput);
  };
  var playSpokenMath = async (formats) => {
    const spoken = formats?.spoken || formats?.plainText || formats?.latex || '';
    if (!spoken) return;
    const isMuted = () => typeof window !== 'undefined' && (
      (typeof window.__alloIsGlobalMuted === 'function' && window.__alloIsGlobalMuted())
      || window.__alloGlobalMute === true || window._alloGlobalMute === true || window.__alloMuted === true
    );
    if (isMuted()) return;
    stopSpokenMathAudio();
    if (typeof callTTS === 'function') {
      try {
        const url = await callTTS(spoken, selectedVoice);
        const revokeUrl = () => { try { if (url && /^blob:/i.test(String(url))) URL.revokeObjectURL(url); } catch (_) {} };
        if (url && isMuted()) { revokeUrl(); return; }
        if (url) {
          const audio = new Audio(url);
          if (typeof window !== 'undefined') {
            if (Number.isFinite(window.__alloPlaybackRate) && window.__alloPlaybackRate > 0) audio.playbackRate = window.__alloPlaybackRate;
            if (Number.isFinite(window.__alloVoiceVolume)) audio.volume = Math.max(0, Math.min(1, window.__alloVoiceVolume));
          }
          spokenMathAudioRef.current = audio;
          const finishAudio = () => { revokeUrl(); if (spokenMathAudioRef.current === audio) spokenMathAudioRef.current = null; };
          audio.onended = finishAudio;
          audio.onerror = finishAudio;
          await audio.play();
          return;
        }
        if (url || typeof window === 'undefined' || window.__alloStudentAiDisabled !== true) return;
      } catch (_) {
        stopSpokenMathAudio();
        return;
      }
    } else if (typeof window !== 'undefined' && window.AlloSpeechPlayer && typeof window.AlloSpeechPlayer.speak === 'function') {
      try {
        await window.AlloSpeechPlayer.speak(spoken, { voice: selectedVoice });
        return;
      } catch (_) {}
    }
    if (typeof window !== 'undefined' && window.speechSynthesis && typeof SpeechSynthesisUtterance === 'function') {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(spoken);
      utterance.rate = window.__alloPlaybackRate || 1;
      utterance.volume = Number.isFinite(window.__alloVoiceVolume) ? Math.max(0, Math.min(1, window.__alloVoiceVolume)) : 1;
      (function(_u){try{if(typeof window!=="undefined"){if((typeof window.__alloIsGlobalMuted==="function"&&window.__alloIsGlobalMuted())||window._alloGlobalMute===true||window._alloGlobalMuted===true||window.__alloFlowMuted===true||window.__alloSoundMuted===true||(typeof window.__alloIsTtsOff==="function"&&window.__alloIsTtsOff())||(typeof window.__alloIsTtsDisabled==="function"&&window.__alloIsTtsDisabled())){try{if(_u&&typeof _u.onend==="function")_u.onend();}catch(_){}return;}try{var _rc=window.localStorage&&window.localStorage.getItem("alloflow_ai_config");if(_rc){var _pc=JSON.parse(_rc,function(k,v){return(k==="__proto__"||k==="constructor"||k==="prototype")?undefined:v;});if(_pc&&_pc.ttsProvider==="off"){try{if(_u&&typeof _u.onend==="function")_u.onend();}catch(_){}return;}}}catch(_){}if(_u){if(!_u.lang||!/^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/i.test(String(_u.lang))){var _dl=(typeof document!=="undefined"&&document.documentElement&&document.documentElement.lang)||"en";_u.lang=/^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/i.test(_dl)?_dl:"en";}if(typeof window.__alloVoiceVolume==="number"&&isFinite(window.__alloVoiceVolume))_u.volume=Math.max(0,Math.min(1,window.__alloVoiceVolume));if(typeof window.__alloPlaybackRate==="number"&&isFinite(window.__alloPlaybackRate)&&window.__alloPlaybackRate>0)_u.rate=Math.max(0.5,Math.min(2,window.__alloPlaybackRate));}}}catch(_){}window.speechSynthesis.speak(_u);})(utterance);
    }
  };
  var appendInlineMath = (currentValue, latex) => {
    const current = String(currentValue || '').trimEnd();
    const normalizedLatex = String(latex || '').trim();
    if (!normalizedLatex) return current;
    const math = `\\(${normalizedLatex}\\)`;
    return current ? `${current} ${math}` : math;
  };
  var openAccessibleMathInput = (rawOptions) => {
    var options = _mathPlainRecord(rawOptions);
    var contextKey = _mathScalarText(options.contextKey);
    var registry = accessibleInputRegistryRef.current;
    var pending = accessibleInputPendingRef.current;
    var currentContext = registry.contexts.get(contextKey);
    if (!contextKey || !currentContext || currentContext.enabled !== true || typeof options.onInsert !== 'function') return;
    var request = {
      requestId: ++accessibleInputSequenceRef.current,
      contextKey,
      resourceId: registry.resourceId,
      artifact: registry.artifact,
      value: currentContext.value,
      problemToken: currentContext.problemToken
    };
    pending.set(contextKey, request.requestId);
    ensureAccessibleMathInput().then((mathInput) => {
      if (!mathInput || typeof mathInput.promptEquation !== 'function') throw new Error('Accessible math input did not initialize');
      return mathInput.promptEquation({
        title: options.title || tr('math.enter_math', 'Enter math'),
        initialLatex: options.initialLatex || '',
        insertLabel: options.insertLabel || tr('math.insert_math', 'Insert math'),
        onSpeak: playSpokenMath
      });
    }).then((result) => {
      if (!result || !_mathAccessibleRequestIsCurrent(accessibleInputRegistryRef.current, pending, request)) return;
      var latestContext = accessibleInputRegistryRef.current.contexts.get(contextKey);
      options.onInsert(result, latestContext.value, () => _mathAccessibleContextMatches(accessibleInputRegistryRef.current, request));
    }).catch((error) => {
      if (_mathAccessibleRequestIsCurrent(accessibleInputRegistryRef.current, pending, request)) {
        addToast(_mathT(t, 'math.accessible_input_unavailable', 'Accessible math input is unavailable: {error}', { error: error?.message || _mathT(t, 'common.unknown_error', 'unknown error') }), 'error');
      }
    }).then(() => {
      if (pending.get(contextKey) === request.requestId) {
        pending.delete(contextKey);
      }
    });
  };
  var mathKeyboardButton = (onClick, label = tr('math.keyboard_open_aria', 'Open accessible math keyboard'), disabled = false) => (
    <button
      type="button"
      data-math-input-launch="math-work"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={disabled ? undefined : onClick}
      className="mt-2 inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-700 hover:bg-indigo-100 focus:outline-none focus:ring-2 focus:ring-indigo-300 disabled:cursor-not-allowed disabled:opacity-50"
    >
      <span aria-hidden="true">⌨</span> {tr('math.keyboard_btn', 'Math keyboard')}
    </button>
  );
  var resourceCheckResults = mathSelfGradeMode ? {} : _mathSafeShallowCopy(mathCheckResults[mathResourceId]);
  var resourceStudentResponses = mathSelfGradeMode ? {} : _mathSafeShallowCopy(studentResponses[mathResourceId]);
  // Only an exact, current numeric match can regain a completed state on
  // reopening. A draft or open response keeps its work and can be rechecked.
  var practiceRecords = new Map();
  if (!mathSelfGradeMode && !isTeacherMode && resourceStudentResponses._mathPractice
      && typeof window !== 'undefined' && !mathProblems.some(p => p.__viewKey === '_mathPractice')) {
    const read = window.AlloArtifactIdentity?.mathPracticeFor;
    const confirm = window.AlloModules?.MathHelpers?.restoresExactMathPractice;
    mathProblems.forEach(problem => {
      const key = problem.__viewKey;
      if (problem._verification?.reviewRequired || resourceStudentResponses._mathLineWork?.[key]) return;
      const saved = read?.(resourceStudentResponses, key);
      if (!saved) return;
      practiceRecords.set(key, saved);
      const answer = _mathScalarText(resourceStudentResponses[key]);
      if (!saved.checked || resourceCheckResults[key] || !answer.trim() || typeof confirm !== 'function') return;
      if (confirm(answer, problem.answer, mathQuestionForGrading(problem))) {
        resourceCheckResults[key] = { checked: true, verdict: 'correct', score: 100,
          feedback: tr('math.practice_restored', 'Your saved answer matches the problem. You can explain it or try another one.'),
          hintsUsed: saved.hintsUsed, solutionViewed: saved.solutionViewed, xpAwarded: saved.credited, xpEarned: 0 };
      }
    });
  }
  var renderPracticeHistory = (key, result) => {
    const saved = practiceRecords.get(key);
    if (!saved || result?.checked || result?.checking || result?.verdict === 'review' || !saved.checks) return null;
    return (
      <p data-math-practice-history="" className="text-sm leading-relaxed text-slate-800">
        {saved.checked ? tr('math.practice_recheck', 'You checked this answer earlier. Check again for feedback.')
          : tr('math.practice_unchecked', 'Check your latest answer when you are ready.')}
        {saved.hintsUsed > 0 && <span className="block">{_mathT(t, 'math.practice_hints', 'Hints recorded · {count}', { count: saved.hintsUsed })}</span>}
        {saved.solutionViewed && <span className="block">{tr('math.practice_solution', 'Worked solution opened')}</span>}
      </p>
    );
  };
  var getMathCheckResult = problemKey => {
    var result = _normalizeMathCheckResult(resourceCheckResults[problemKey]);
    if (result?.checking === true && _mathRequestActivity('check', mathResourceId, problemKey) === false) {
      return { ...result, checking: false };
    }
    return result;
  };
  var getMathHintState = problemKey => {
    var resourceHints = _mathSafeShallowCopy(mathHintData[mathResourceId]);
    var nestedHint = Object.prototype.hasOwnProperty.call(resourceHints, String(problemKey))
      ? resourceHints[String(problemKey)]
      : undefined;
    var legacyKey = `${mathResourceId}_${problemKey}`;
    var legacyHint = Object.prototype.hasOwnProperty.call(mathHintData, legacyKey) ? mathHintData[legacyKey] : undefined;
    var state = _normalizeMathHintState(nestedHint !== undefined ? nestedHint : legacyHint);
    return state.loading === true && _mathRequestActivity('hint', mathResourceId, problemKey) === false
      ? { ...state, loading: false }
      : state;
  };
  var isMathResponseLocked = problemKey => {
    var result = getMathCheckResult(problemKey);
    return result?.checking === true || result?.checked === true;
  };
  // Re-evaluate saved learner positions against this particular problem.
  // Neither a saved verdict nor an arbitrary typed fraction can confer credit.
  var markerWork = _mathSafeShallowCopy(resourceStudentResponses._mathLineWork);
  var canPlaceHere = typeof props.onMathMarker === 'function'
    && !mathProblems.some(problem => problem.__viewKey === '_mathLineWork');
  var markerResult = (problem, placement) => {
    var { position, parts, first, checked } = placement;
    if (!checked) return { marker: placement, checked: false };
    var evaluation = workspaceAdapter.evaluateManipulativeResponse(
      'numberline', [position / parts], problem.manipulativeResponse.state
    );
    if (evaluation?.reason !== 'match' && evaluation?.reason !== 'mismatch') return { marker: placement, checked: false };
    var correct = evaluation.correct === true;
    var fraction = position + '/' + parts;
    var feedback = '';
    var point = position / parts;
    var name = (position * 1000000) % parts === 0 ? fraction + ' = ' + point : fraction;
    if (correct) {
      feedback = tr('math.line_correct', 'You placed the marker at {point}. Count the equal spaces from zero to check it.', { point: name });
    } else {
      var target = problem.manipulativeResponse.state.markers[0];
      var expected = typeof target === 'number' ? target : target.value;
      feedback = point > expected
        ? tr('math.line_far', 'You marked {value}. Count spaces from zero and try moving toward 0.', { value: fraction })
        : tr('math.line_short', 'You marked {value}. Count spaces from zero and try moving toward 1.', { value: fraction });
    }
    if (first !== position) feedback += ' ' + tr('math.line_first', 'Your first marker was at {point}.', { point: first + '/' + parts });
    return { marker: placement, checked: true, verdict: correct ? 'correct' : 'incorrect', score: correct ? 100 : 0, feedback };
  };
  var manipulativeResponseAvailability = new Map(mathProblems.map(problem => {
    var availability = _mathManipulativeResponseAvailability(problem.manipulativeResponse);
    var parts = _mathUnitLineParts(problem.manipulativeResponse);
    if (parts) {
      var keyPosition = _mathLinePosition(problem.answer, parts);
      var marker = problem.manipulativeResponse.state.markers[0];
      var value = typeof marker === 'number' ? marker : marker.value;
      if (keyPosition === null || keyPosition / parts !== value) {
        // Never grade against an older marker after an import or an edit.
        return [problem.__viewKey, { available: false, reason: waitingForLineParser ? 'loading-checker' : 'line-conflict', parts }];
      }
    }
    if (!canPlaceHere) parts = 0;
    var saved = getMathCheckResult(problem.__viewKey);
    var previousWork = _mathScalarText(resourceStudentResponses[problem.__viewKey]);
    var placement = _mathMarkerRecord(markerWork[problem.__viewKey], parts, previousWork);
    if (availability.available && placement && !saved?.checking && !saved?.checked) {
      resourceCheckResults[problem.__viewKey] = markerResult(problem, placement);
    }
    if (availability.available && parts && (placement || (!previousWork && !saved?.checked && !saved?.checking))) {
      availability = { ...availability, parts, placement };
    } else if (availability.available && (!canOpenStemLab
      || !canPrepareMathManipulativeTool(problem.manipulativeResponse.tool, problem.manipulativeResponse.state))) {
      availability = { available: false, reason: 'lab-unavailable' };
    }
    // Never swap out a focused fallback field or treat a previous written
    // response as a marker when the optional checker finishes loading.
    if (availability.available || (availability.reason === 'checker-unavailable' && waitingForChecker)) {
      var hasText = !!previousWork && !previousWork.startsWith('(Manipulative: ');
      var choseText = typedChoice?.id === mathResourceId && typedChoice.key === problem.__viewKey;
      if (choseText || (!placement && (hasText || isMathResponseLocked(problem.__viewKey)))) {
        availability = { available: false, reason: 'typed-work', canSwitch: availability.available && !hasText && !isMathResponseLocked(problem.__viewKey) };
      } else if (waitingForChecker) {
        availability = { available: false, reason: 'loading-checker' };
      }
    }
    return [problem.__viewKey, availability];
  }));
  var getMathManipulativeResponseAvailability = problem => (
    manipulativeResponseAvailability.get(problem.__viewKey)
    || { available: false, reason: 'checker-unavailable' }
  );
  var mathAccessibleContextKey = (kind, problemKey) => [mathResourceId, kind, String(problemKey)].join('|');
  var accessibleContexts = new Map();
  mathProblems.forEach((problem, problemIndex) => {
    var usesManipulativeResponse = getMathManipulativeResponseAvailability(problem).available === true;
    var problemToken = _mathStableHash([
      problem.__viewKey,
      problem.question,
      problem.problem,
      problem.answer,
      problem.taskType,
      JSON.stringify(problem.steps),
      problemIndex
    ].join('|'));
    var responseValue = _mathScalarText(resourceStudentResponses[problem.__viewKey]);
    accessibleContexts.set(mathAccessibleContextKey('problem-question', problem.__viewKey), {
      enabled: canHandleMathProblemEdit && isMathEditing(problemIndex, problem.__viewKey, mathResourceId),
      value: problem.question || problem.problem || '',
      problemToken
    });
    var teacherSolutionEditing = isTeacherMode && !mathSelfGradeMode
      && canHandleMathProblemEdit && isMathEditing(problemIndex, problem.__viewKey, mathResourceId);
    accessibleContexts.set(mathAccessibleContextKey('teacher-answer', problem.__viewKey), {
      enabled: teacherSolutionEditing,
      value: problem.answer || '',
      problemToken
    });
    problem.steps.forEach((step, stepIndex) => {
      accessibleContexts.set(mathAccessibleContextKey('step-explanation-' + stepIndex, problem.__viewKey), {
        enabled: teacherSolutionEditing,
        value: step.explanation || '',
        problemToken
      });
      accessibleContexts.set(mathAccessibleContextKey('step-latex-' + stepIndex, problem.__viewKey), {
        enabled: teacherSolutionEditing,
        value: step.latex || '',
        problemToken
      });
    });
    accessibleContexts.set(mathAccessibleContextKey('self-answer', problem.__viewKey), {
      enabled: mathSelfGradeMode && canSetMathStudentAnswers,
      value: _mathScalarText(mathStudentAnswers[problem.__viewKey]),
      problemToken
    });
    accessibleContexts.set(mathAccessibleContextKey('teacher-work', problem.__viewKey), {
      enabled: isTeacherMode && isIndependentMode && !mathSelfGradeMode && !usesManipulativeResponse && canHandleStudentInput,
      value: responseValue,
      problemToken
    });
    accessibleContexts.set(mathAccessibleContextKey('student-work', problem.__viewKey), {
      enabled: !isTeacherMode
        && !mathSelfGradeMode
        && !usesManipulativeResponse
        && canHandleStudentInput
        && !isMathResponseLocked(problem.__viewKey),
      value: responseValue,
      problemToken
    });
    // Dictation uses the same visible rows and lock checks as the accessible math keyboard.
    var workKind = isTeacherMode ? 'teacher-work' : 'student-work';
    if (props.voiceEditorRef && accessibleContexts.get(mathAccessibleContextKey(workKind, problem.__viewKey)).enabled) {
      mathWork.push({
        index: problemIndex,
        value: responseValue,
        setValue: next => {
          if (props.voiceEditorRef.current?.mathWork !== mathWork) return;
          handleStudentInput(mathResourceId, problem.__viewKey, next);
        }
      });
    }
  });
  nextAccessibleInputRegistry = { resourceId: mathResourceId, artifact: generatedContentArtifact, contexts: accessibleContexts };
  var mathResponseInputId = problemKey => 'math-response-' + _mathStableHash(mathResourceId + '|' + problemKey);
  var mathSelfAnswerInputId = problemKey => 'math-self-answer-' + _mathStableHash(mathResourceId + '|' + problemKey);
  var mathEditButtonId = problemKey => 'math-edit-toggle-' + _mathStableHash(mathResourceId + '|' + problemKey);
  var answeredSelfGradeCount = mathProblems.filter(problem => _mathScalarText(mathStudentAnswers[problem.__viewKey]).trim()).length;
  var hasAllSelfGradeAnswers = answeredSelfGradeCount === mathProblems.length && !mathProblems.some(problem => problem._verification?.reviewRequired);
  // A problem awaiting teacher review has no answer box in self-grade mode, so
  // the help counts the problems the student can answer and names the rest.
  var selfGradeReviewCount = mathProblems.filter(problem => problem._verification?.reviewRequired).length;
  var selfGradeAnswerable = mathProblems.filter(problem => !problem._verification?.reviewRequired);
  var answeredAnswerableCount = selfGradeAnswerable.filter(problem => _mathScalarText(mathStudentAnswers[problem.__viewKey]).trim()).length;
  var selfGradeReviewHelp = (() => {
    if (!selfGradeReviewCount) return '';
    var key = selfGradeAnswerable.length ? 'math.self_grade_review_pending' : 'math.self_grade_review_pending_all';
    var fallback = (selfGradeAnswerable.length ? `Answered ${answeredAnswerableCount} of ${selfGradeAnswerable.length}. ` : '')
      + `Problems waiting for teacher review: ${selfGradeReviewCount}. Submit Assessment stays off until teacher review is done.`;
    var translated = t(key, { answered: answeredAnswerableCount, answerable: selfGradeAnswerable.length, count: selfGradeReviewCount });
    return typeof translated === 'string' && translated.trim() && translated !== key ? translated : fallback;
  })();
  var selfGradeHelpId = 'math-self-grade-help-' + _mathStableHash(mathResourceId);
  var activeCheckIndex = mathProblems.findIndex(problem => getMathCheckResult(problem.__viewKey)?.checking === true);
  var activeHintIndex = mathProblems.findIndex(problem => getMathHintState(problem.__viewKey).loading === true);
  var mathAsyncStatus = isMathEditingChat
    ? 'Updating math problems...'
    : activeCheckIndex >= 0
      ? `Evaluating work for problem ${activeCheckIndex + 1}.`
      : activeHintIndex >= 0
        ? `Preparing a hint for problem ${activeHintIndex + 1}.`
        : isProcessing ? 'Generating math content...' : '';
  var graphHtml = '';
  if (typeof generatedContent.data.graphData === 'string' && generatedContent.data.graphData) {
    try {
      var graphSource = _mathScalarText(generatedContent.data.graphData, 120001);
      // Math graphs have a stricter boundary than rich instructional HTML.
      // Fail closed on an older host rather than inserting arbitrary markup.
      graphHtml = typeof window.sanitizeSvgGraph === 'function' ? window.sanitizeSvgGraph(graphSource) : '';
    } catch (_) {
      graphHtml = '';
    }
  }
  var currentManipulativeSnapshot = () => ({
    gridPoints,
    base10Value,
    numberLineMarkers,
    fractionPieces,
    cubeDims,
    angleValue,
    labToolData
  });
  var openMathManipulativeSupport = problem => {
    try {
      var support = problem.manipulativeSupport;
      if (!support) return;
      var tool = support.tool;
      var target = _mathPlainRecord(support.state);
      if (!_mathIsSupportedManipulativeTool(tool)) {
        addToast(_mathT(t, 'math.manipulative_invalid_tool', 'This visual support is unavailable because its tool type is invalid.'), 'error');
        return;
      }
      if (!canOpenStemLab) {
        addToast(_mathT(t, 'math.manipulative_lab_unavailable', 'This visual support cannot open because the manipulative lab is unavailable.'), 'error');
        return;
      }
      if (!canPrepareMathManipulativeTool(tool, target)) {
        addToast(_mathT(t, 'math.manipulative_state_unavailable', 'This visual support cannot open because its lab state controls are unavailable.'), 'error');
        return;
      }
      var ownsSupportValue = key => {
        try { return Object.prototype.hasOwnProperty.call(target, key); } catch (_) { return false; }
      };
      var finiteSupportValue = (value, fallback, required) => {
        if (value == null && !required) return fallback;
        var numeric;
        try { numeric = Number(value); } catch (_) { throw new Error('invalid numeric support state'); }
        if (!Number.isFinite(numeric)) {
          if (required) throw new Error('invalid numeric support state');
          return fallback;
        }
        return numeric;
      };
      var applySupportState = noop;
      if (tool === 'coordinate') {
        var supportPoints = _mathSafeArraySnapshot(target.points, 128)
          .map(point => _mathSafeShallowCopy(point));
        applySupportState = () => setGridPoints(supportPoints);
      } else if (tool === 'base10') {
        var supportBase10 = { ...target };
        applySupportState = target.mode && target.mode !== 'blocks' && canUseWorkspaceAdapter
          ? () => setLabToolData(previous => workspaceAdapter.prepareHubActivity(previous, target, true))
          : () => setBase10Value(supportBase10);
      } else if (tool === 'numberline') {
        var rawSupportRange = target.range;
        var supportRange = null;
        if (rawSupportRange != null) {
          if (_mathPlainRecord(rawSupportRange) !== rawSupportRange) throw new Error('invalid number-line range');
          supportRange = _mathSafeShallowCopy(rawSupportRange);
        }
        var supportMarkers = _mathSafeArraySnapshot(target.markers, 128).map(marker => (
          marker && typeof marker === 'object' ? _mathSafeShallowCopy(marker) : marker
        ));
        applySupportState = () => {
          setNumberLineMarkers(supportMarkers);
          if (supportRange) setNumberLineRange(supportRange);
        };
      } else if (tool === 'fractions') {
        var supportFractionLimit = _mathFractionDenominatorLimit();
        var supportDenominatorRaw = finiteSupportValue(target.denominator, 8, ownsSupportValue('denominator'));
        var supportDenominator = Number.isInteger(supportDenominatorRaw) && supportDenominatorRaw >= 2
          ? Math.min(supportFractionLimit, supportDenominatorRaw)
          : Math.min(8, supportFractionLimit);
        var supportNumeratorRaw = finiteSupportValue(target.numerator, 0, ownsSupportValue('numerator'));
        if (!Number.isInteger(supportDenominatorRaw) || supportDenominatorRaw < 2 || supportDenominatorRaw > supportFractionLimit || !Number.isInteger(supportNumeratorRaw) || supportNumeratorRaw < 0 || supportNumeratorRaw > supportDenominatorRaw) throw new Error('unsupported fraction representation');
        var supportFraction = {
          numerator: Math.max(0, Math.min(supportDenominator, Math.floor(supportNumeratorRaw))),
          denominator: supportDenominator
        };
        applySupportState = () => setFractionPieces(supportFraction);
      } else if (tool === 'volume') {
        var rawSupportDims = target.dims;
        if (rawSupportDims != null && _mathPlainRecord(rawSupportDims) !== rawSupportDims) {
          throw new Error('invalid volume dimensions');
        }
        var supportDims = _mathSafeShallowCopy(rawSupportDims);
        var normalizedSupportDims = {
          l: finiteSupportValue(supportDims.l, 1, Object.prototype.hasOwnProperty.call(supportDims, 'l')),
          w: finiteSupportValue(supportDims.w, 1, Object.prototype.hasOwnProperty.call(supportDims, 'w')),
          h: finiteSupportValue(supportDims.h, 1, Object.prototype.hasOwnProperty.call(supportDims, 'h'))
        };
        applySupportState = () => setCubeDims(normalizedSupportDims);
      } else if (tool === 'protractor') {
        var supportAngle = finiteSupportValue(target.angle, 0, ownsSupportValue('angle'));
        applySupportState = () => setAngleValue(supportAngle);
      } else {
        var seeded = { ...target };
        if (tool === 'chemBalance') seeded = { ...seeded, subtool: 'balance', _everPicked: true, tierFilter: 'all' };
        if (tool === 'wave') {
          if (Object.prototype.hasOwnProperty.call(target, 'wave2')) seeded.showSecond = target.wave2;
          if (Object.prototype.hasOwnProperty.call(target, 'amp2')) seeded.amplitude2 = target.amp2;
          if (Object.prototype.hasOwnProperty.call(target, 'freq2')) seeded.frequency2 = target.freq2;
        } else if (tool === 'cell') {
          seeded.mode = 'interior';
          if (typeof target.type === 'string') seeded.interiorCellType = target.type;
          if (typeof target.selectedOrganelle === 'string') seeded.interiorSel = target.selectedOrganelle;
        }
        applySupportState = () => setLabToolData(previous => {
          var next = { ..._mathPlainRecord(previous) };
          if (tool === 'circuit') next._circuit = seeded;
          else next[tool] = seeded;
          return next;
        });
      }
      activeManipulativeSessionRef.current = null;
      applySupportState();
      setStemLabTool(tool);
      setShowStemLab(true);
      setStemLabTab('explore');
    } catch (_) {
      activeManipulativeSessionRef.current = null;
      addToast(_mathT(t, 'math.manipulative_invalid_data', 'This visual support contains invalid data and could not be opened safely.'), 'error');
    }
  };
  var openMathManipulativeResponse = problem => {
    var response = problem.manipulativeResponse;
    var availability = getMathManipulativeResponseAvailability(problem);
    if (!response || availability.available !== true) {
      addToast(_mathManipulativeFallbackMessage(availability), 'error');
      return;
    }
    try {
      var tool = response.tool;
      var target = _mathPlainRecord(response.state);
      var baseline = _mathManipulativeActualState(tool, currentManipulativeSnapshot());
      var resetAvailable = true;
      if (tool === 'base10' && target.mode && target.mode !== 'blocks' && canUseWorkspaceAdapter) {
        setLabToolData(previous => workspaceAdapter.prepareHubActivity(previous, target));
      } else if (problem.manipulativeResponse.tool === 'coordinate') {
        resetAvailable = canSetGridPoints;
        setGridPoints([]);
      } else if (problem.manipulativeResponse.tool === 'base10') {
        resetAvailable = canSetBase10Value;
        setBase10Value({ ones: 0, tens: 0, hundreds: 0, thousands: 0 });
      } else if (problem.manipulativeResponse.tool === 'numberline') {
        resetAvailable = canSetNumberLineMarkers;
        setNumberLineMarkers([]);
        var rangeRec = _mathPlainRecord(target.range);
        if (rangeRec === target.range && Number.isFinite(Number(rangeRec.min)) && Number.isFinite(Number(rangeRec.max))) {
          setNumberLineRange({ min: Number(rangeRec.min), max: Number(rangeRec.max) });
        } else {
          var rawMarkers = Array.isArray(target.markers) ? target.markers : [];
          var markerValues = rawMarkers.map(marker => Number(typeof marker === 'number' ? marker : marker?.value)).filter(Number.isFinite);
          setNumberLineRange({ min: Math.min(0, ...markerValues), max: Math.max(20, ...markerValues) });
        }
      } else if (problem.manipulativeResponse.tool === 'fractions') {
        var fractionLimit = _mathFractionDenominatorLimit();
        var denominator = Number(target.denominator);
        setFractionPieces({
          numerator: 0,
          denominator: Number.isInteger(denominator) && denominator >= 2
            ? Math.min(fractionLimit, denominator)
            : Math.min(8, fractionLimit)
        });
        resetAvailable = canSetFractionPieces;
      } else if (problem.manipulativeResponse.tool === 'volume') {
        setCubeDims({ l: 1, w: 1, h: 1 });
        resetAvailable = canSetCubeDims;
      } else if (problem.manipulativeResponse.tool === 'protractor') {
        setAngleValue(0);
        resetAvailable = canSetAngleValue;
      } else if (tool === 'chemBalance') {
        var rawCoeffs = Array.isArray(target.coefficients) ? target.coefficients : [];
        setLabToolData(previous => ({ ..._mathPlainRecord(previous), chemBalance: { equation: target.equation, coefficients: rawCoeffs.map(() => 1), subtool: 'balance', _everPicked: true, tierFilter: 'all' } }));
      } else {
        resetAvailable = canSetLabToolData;
        setLabToolData(previous => {
          var next = { ..._mathPlainRecord(previous) };
          delete next[tool];
          if (tool === 'circuit') delete next._circuit;
          return next;
        });
      }
      activeManipulativeSessionRef.current = {
        artifact: generatedContentArtifact,
        resourceId: mathResourceId,
        problemKey: problem.__viewKey,
        responseSource: response.__source,
        tool,
        baseline,
        requiresChange: !resetAvailable
      };
      setStemLabTool(tool);
      setShowStemLab(true);
      setStemLabTab('explore');
    } catch (_) {
      activeManipulativeSessionRef.current = null;
      addToast(_mathT(t, 'math.manipulative_invalid_data', 'This visual support contains invalid data and could not be opened safely.'), 'error');
    }
  };
  var checkMathManipulativeResponse = problem => {
    var response = problem.manipulativeResponse;
    var availability = getMathManipulativeResponseAvailability(problem);
    if (!response || availability.available !== true) {
      addToast(_mathManipulativeFallbackMessage(availability), 'error');
      return;
    }
    var tool = response.tool;
    var session = activeManipulativeSessionRef.current;
    if (!session
      || session.artifact !== generatedContentArtifact
      || session.resourceId !== mathResourceId
      || session.problemKey !== problem.__viewKey
      || session.responseSource !== response.__source
      || session.tool !== tool) {
      addToast(_mathT(t, 'math.manipulative_open_before_check', 'Open this problem’s manipulative before checking so its workspace can be prepared safely.'), 'info');
      return;
    }
    var currentActual = _mathManipulativeActualState(tool, currentManipulativeSnapshot());
    if (session.requiresChange && currentActual === session.baseline) {
      addToast(_mathT(t, 'math.manipulative_complete_before_check', 'Complete this problem’s manipulative before checking. Previous problem work is not reused.'), 'info');
      return;
    }
    var evaluation;
    try {
      const manipulativeGrader = typeof window !== 'undefined' && window.AlloModules
        ? window.AlloModules.MathManipulativeGrader
        : null;
      if (manipulativeGrader && typeof manipulativeGrader.evaluateMathViewManipulativeResponse === 'function') {
        evaluation = manipulativeGrader.evaluateMathViewManipulativeResponse(response, currentManipulativeSnapshot());
      } else if (manipulativeGrader && typeof manipulativeGrader.gradeMathViewManipulativeResponse === 'function') {
        var supported = !Array.isArray(manipulativeGrader.supportedTools) || manipulativeGrader.supportedTools.includes(tool);
        var correct = supported && manipulativeGrader.gradeMathViewManipulativeResponse(response, currentManipulativeSnapshot());
        evaluation = { correct, supported, reason: supported ? (correct ? 'match' : 'mismatch') : 'unsupported-tool', tool };
      } else {
        evaluation = { correct: false, supported: false, reason: 'unsupported-tool', tool };
      }
    } catch (_) {
      evaluation = { correct: false, supported: true, reason: 'invalid-state', tool };
    }
    var diagnostic = _mathManipulativeDiagnostic(evaluation);
    if (diagnostic.response) handleStudentInput(mathResourceId, problem.__viewKey, diagnostic.response);
    addToast(diagnostic.message, diagnostic.tone);
  };
  var renderMathManipulativeSupport = problem => (<>
                                            {problem.manipulativeSupport && (() => {
                                               // Inline accessible diagram (step 2): show the parametric scaffold inline +
                                               // screen-readable for supported types; the Open-in-Lab button below stays for full editing.
                                               var _suppSvg = _mathSanitizeInlineSvg(_renderDiagramSvg(problem.manipulativeSupport.tool, problem.manipulativeSupport.state, mathTitle));
                                               return _suppSvg ? <MathDiagram key={mathResourceId + '|' + problem.__viewKey + '|' + _mathStableHash(_suppSvg)} graphHtml={_suppSvg} support tr={tr} /> : null;
                                            })()}
                                            {problem.manipulativeSupport && (
                                               <button type="button" disabled={!canOpenStemLab} onClick={() => openMathManipulativeSupport(problem)} className="flex min-h-[44px] items-center gap-2 px-3 py-1.5 bg-blue-50 text-blue-700 font-bold rounded-lg border border-blue-600 hover:bg-blue-100 transition-all motion-reduce:transition-none text-sm mb-2 disabled:cursor-not-allowed disabled:opacity-50">
                                                   <span aria-hidden="true" className="text-lg">📂</span> {tr('math.open_visual_support', 'Open Visual Support ({tool})', { tool: _mathFriendlyToolName(problem.manipulativeSupport.tool) })}
                                               </button>
                                            )}
  </>);
  var jumpToMathProblem = (event, index) => {
    var target = typeof document !== 'undefined' ? document.getElementById('math-problem-' + index) : null;
    if (!target) return;
    event?.preventDefault();
    practiceFocus.current = null;
    target.focus?.({ preventScroll: true });
    var reduce = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    target.scrollIntoView?.({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  };
  var mathJumpName = (index, status) => {
    var label = _mathT(t, 'math.jump_to_problem_n', 'Jump to problem {n}', { n: index + 1 });
    if (status === 'correct') return label + '. ' + tr('math.check.verdict_correct', 'Correct!');
    if (status === 'partial') return label + '. ' + tr('math.check.verdict_partial', 'Partially Correct');
    if (status === 'incorrect') return label + '. ' + tr('math.check.try_again', 'Try Again');
    if (status === 'review') return label + '. ' + tr('math.review_label', 'For review · no score');
    return label;
  };
  var practiceStops = mathProblems.map((item) => {
    if (isTeacherMode || mathSelfGradeMode || item._verification?.reviewRequired) return null;
    var result = getMathCheckResult(item.__viewKey);
    return result?.checking ? null : result?.verdict === 'review' || (result?.checked && result.verdict === 'correct') ? 'done' : 'open';
  });
  var renderMathContinue = index => {
    if (practiceStops[index] !== 'done') return null;
    var next = practiceStops.indexOf('open', index + 1);
    if (next === -1) next = practiceStops.indexOf('open');
    if (next === -1) return null;
    return <a data-math-continue="" href={'#math-problem-' + next} onClick={event => jumpToMathProblem(event, next)}
      className="inline-flex items-center justify-center min-h-[44px] px-4 py-2 rounded-lg bg-indigo-700 text-white hover:bg-indigo-800 text-sm font-bold">
      {mathJumpName(next)}
    </a>;
  };
  var renderMathStepHint = (problem, pIdx, step, idx, editing) => {
    if (!isTeacherMode || idx >= 3) return null;
    var hint = typeof step.hint === 'string' ? step.hint : '';
    if (!editing && !hint.trim()) return null;
    var blocked = hint.trim() && (hint.trim() === step.explanation.trim() ||
      window.AlloModules?.MathHelpers?.isDirectMathAnswerHint?.(hint, problem.answer));
    return (
      <div data-math-step-hint="" className="min-w-0 rounded-lg border border-teal-300 bg-teal-50 px-3 py-2 text-sm text-teal-950">
        <label className="block">
          <span className="font-semibold">{tr('math.hint_optional', 'Learner hint (optional)')}</span>
          {editing ? (
            <textarea className="mt-1 block min-h-[64px] w-full rounded border border-teal-600 bg-white p-2 text-slate-900 focus:ring-2 focus:ring-teal-600"
              aria-label={_mathT(t, 'math.hint_edit', 'Hint for step {step} of problem {p}', { step: idx + 1, p: pIdx + 1 })}
              placeholder={tr('math.hint_prompt', 'Suggest one next step. Leave the answer in the solution.')}
              maxLength={1000} value={hint} disabled={!canHandleMathProblemEdit}
              onChange={event => handleMathProblemEdit(pIdx, 'step_hint', event.target.value, step.__stepIndex, problem.__viewKey, mathResourceId)} />
          ) : <span className="mt-1 block break-words" dir="auto">{hint}</span>}
        </label>
        {blocked ? <p role="status" className="mt-1 font-semibold text-amber-950">
          {tr('math.hint_blocked', 'This hint is hidden. Try a question that leaves the last step to the learner.')}
        </p> : null}
      </div>
    );
  };
  var jumpToMathInput = (event, index) => {
    var field = event.currentTarget.closest('[id="math-problem-' + index + '"]')?.querySelector('[data-math-practice-input]');
    if (!field || field.disabled) return;
    practiceFocus.current = null;
    field.focus({ preventScroll: true });
    field.scrollIntoView?.({ block: 'nearest' });
  };
  var practiceField = (problem, index) => {
    var kind = typeof window !== 'undefined' && !practiceAI
      && window.AlloModules?.MathHelpers?.practiceAnswerKind?.(problem.answer, mathQuestionForGrading(problem));
    if (kind === 'measurement') return {
      'aria-label': tr('math.your_answer_for_problem', 'Your answer for problem {n}', { n: index + 1 }),
      placeholder: tr('math.measure_placeholder', 'Enter a number and its unit')
    };
    return kind === 'number' ? {
      'aria-label': tr('math.your_answer_for_problem', 'Your answer for problem {n}', { n: index + 1 }),
      'aria-description': tr('math.practice_value', 'Enter the final value here. Keep your steps for your explanation.'),
      placeholder: tr('math.practice_value_placeholder', 'Enter your final answer')
    } : {
      'aria-label': t('math.display.student_work') || `Show your work for problem ${index + 1}`,
      placeholder: t('math.display.placeholder_work') || 'Show your work here... Type your answer and explain your thinking.'
    };
  };
  var renderMathToolNotice = problem => {
    if (!problem.manipulativeResponse || mathSelfGradeMode || problem._verification?.reviewRequired) return null;
    var availability = getMathManipulativeResponseAvailability(problem);
    if (availability.available) return null;
    var style = 'ms-0 sm:ms-12 rounded-xl border p-3 text-sm font-semibold';
    if (availability.reason === 'line-conflict') {
      return <p role="status" data-math-indent="12" className={style + ' border-amber-300 bg-amber-50 text-amber-950'}>
        {isTeacherMode
          ? tr('math.line_teacher', 'The answer key and marker need to match. Enter a fraction or decimal on the line from 0 to 1 with {d} equal spaces. Learners can type their answer for now.', { d: availability.parts })
          : tr('math.line_fallback', 'This question needs a written answer. You can use the math keyboard.')}
      </p>;
    }
    if (availability.reason === 'loading-checker') {
      return <div data-math-checker-loading="true" data-math-indent="12" role="status" className={style + ' border-sky-200 bg-sky-50 text-sky-900'}>
        {tr('math.checker_pending', 'Getting the tool ready. You can type your answer now.')}
      </div>;
    }
    if (availability.reason === 'typed-work') {
      return availability.canSwitch ? <button type="button" className="min-h-[44px] px-3 py-2 text-sm font-bold rounded-lg border border-blue-600 text-blue-800 bg-white"
        onClick={() => switchMathEntry(problem.__viewKey, false)}>{tr('math.use_tool', 'Use the interactive tool')}</button> : null;
    }
    return <div data-math-indent="12" role="alert" data-math-manipulative-error={availability.reason}
      className={style + ' border-red-300 bg-red-50 text-red-800'}>
      {_mathManipulativeFallbackMessage(availability)}
      {availability.reason === 'checker-unavailable' && canLoadChecker &&
        <button type="button" onClick={() => setCheckerResult(null)} className="block mt-2 px-3 py-2 min-h-[44px] rounded-lg border border-red-600 bg-white text-red-900 font-bold">
          {tr('common.retry', 'Retry')}
        </button>}
    </div>;
  };
  var keepTypedChoice = problem => {
    if (problem.manipulativeResponse) setTypedChoice({ id: mathResourceId, key: problem.__viewKey });
  };
  var renderMathUnitLine = (problem, { parts, placement }) => {
    var key = problem.__viewKey;
    var result = getMathCheckResult(key);
    var save = (position, checked) => {
      if (!Number.isInteger(position) || position < 0 || position > parts) return;
      var first = placement?.first ?? (checked ? position : null);
      props.onMathMarker(key, { parts, position, first, checked });
    };
    return <MathUnitLine key={mathResourceId + '|' + key} parts={parts} placement={placement} tr={tr}
      checked={!!placement && result?.checked === true} verdict={result?.verdict} feedback={result?.feedback}
      onMove={n => save(n, false)} onCheck={() => { if (placement && !result?.checked) save(placement.position, true); }}
      onType={() => switchMathEntry(key, true)} />;
  };
  var renderMathManipulativeResponse = problem => {
    var response = problem.manipulativeResponse;
    var displayTool = response?.state?.mode && response.state.mode !== 'blocks'
      ? workspaceAdapter?.activityOptions?.find(option => option.id === response.tool + ':' + response.state.mode)?.label || _mathFriendlyToolName(response.tool)
      : _mathFriendlyToolName(response?.tool);
    var availability = getMathManipulativeResponseAvailability(problem);
    if (!response || availability.available !== true) return null;
    if (availability.parts) return renderMathUnitLine(problem, availability);
    return (
      <div
        data-math-manipulative-response={response.tool}
        className="bg-emerald-50 bg-opacity-50 p-4 rounded-xl border border-emerald-200"
      >
        <p className="text-sm text-emerald-800 font-bold mb-3 flex items-center gap-2">
          🧩 {tr('math.solve_with_manipulative', 'Solve this problem using the {tool} manipulative instead of typing.', { tool: displayTool })}
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={!canOpenStemLab}
            onClick={() => openMathManipulativeResponse(problem)}
            className="min-h-[44px] px-4 py-2 bg-white text-emerald-700 font-bold rounded-lg border border-emerald-300 hover:bg-emerald-100 transition-all motion-reduce:transition-none text-sm shadow-sm flex items-center gap-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {tr('math.open_manipulative_tool', 'Open {tool}', { tool: displayTool })}
          </button>
          <button
            type="button"
            disabled={!canHandleStudentInput}
            onClick={() => checkMathManipulativeResponse(problem)}
            className="min-h-[44px] px-4 py-2 bg-emerald-700 text-white font-bold rounded-lg hover:bg-emerald-700 transition-all motion-reduce:transition-none text-sm shadow-sm disabled:cursor-not-allowed disabled:opacity-50"
          >
            {tr('math.check_my_manipulative', 'Check My Manipulative')}
          </button>
        </div>
        {typeof resourceStudentResponses[problem.__viewKey] === 'string' && resourceStudentResponses[problem.__viewKey] && (
          <div role="status" aria-live="polite" className={`mt-3 text-sm font-bold ${resourceStudentResponses[problem.__viewKey].startsWith('(Manipulative: CORRECT') ? 'text-green-800' : 'text-red-800'}`}>
            {resourceStudentResponses[problem.__viewKey]}
          </div>
        )}
      </div>
    );
  };
  var copyMathTextWithFallback = function (text) {
    var payload = String(text == null ? '' : text);
    var copyViaTextarea = function () {
      try {
        if (typeof document === 'undefined' || !document.body || typeof document.createElement !== 'function') return false;
        var ta = document.createElement('textarea');
        ta.value = payload;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.top = '-9999px';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        try {
          ta.focus();
          ta.select();
          return typeof document.execCommand === 'function' ? !!document.execCommand('copy') : true;
        } finally {
          ta.remove();
        }
      } catch (_) {
        return false;
      }
    };
    var markCopied = function () {
      if (!mathMountedRef.current) return;
      setMathWorkCopied(true);
      if (copyWorkTimerRef.current) clearTimeout(copyWorkTimerRef.current);
      copyWorkTimerRef.current = setTimeout(function () {
        copyWorkTimerRef.current = null;
        if (mathMountedRef.current) setMathWorkCopied(false);
      }, 2200);
      announceMath(_mathT(t, 'math.copied_work_sr', 'Copied your math work to clipboard.'));
      addToast(_mathT(t, 'math.copied_work_toast', 'Copied your math work to clipboard!'), 'success');
    };
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        Promise.resolve(navigator.clipboard.writeText(payload)).then(
          function () { markCopied(); },
          function () { if (copyViaTextarea()) markCopied(); }
        );
        return;
      }
    } catch (_) {}
    if (copyViaTextarea()) markCopied();
  };
  var handleCopyMathWork = function () {
    if (!mathProblems.length) return;
    var answersSource = mathSelfGradeMode ? mathStudentAnswers : resourceStudentResponses;
    var heading = mathTitle || tr('math.default_title', 'Math Practice');
    var lines = mathProblems.map(function (p, i) {
      var work = _mathScalarText(answersSource[p.__viewKey]).trim();
      var cr = mathSelfGradeMode ? null : getMathCheckResult(p.__viewKey);
      var statusNote = cr && cr.checked && cr.verdict && cr.verdict !== 'error'
        ? '\nStatus: ' + cr.verdict + (Number.isFinite(Number(cr.score)) ? ' (' + Math.round(Number(cr.score)) + '%)' : '')
        : '';
      return (i + 1) + '. ' + formatMathQuestion(p)
        + '\nMy work: ' + (work || tr('math.not_answered_yet', '(not answered yet)'))
        + statusNote;
    });
    copyMathTextWithFallback(heading + '\n\n' + lines.join('\n\n'));
  };
  const handleMathGroupNavKey = (e) => {
    if (e.defaultPrevented || e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229 || e.altKey || e.ctrlKey || e.metaKey) return;
    if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(e.key)) return;
    const items = Array.from(e.currentTarget.querySelectorAll('button:not([disabled]), a[href]')).filter(el => !el.hidden && el.getAttribute('aria-hidden') !== 'true' && !el.closest('[hidden], [inert]'));
    const cur = items.indexOf(e.target);
    if (cur < 0 || items.length < 2) return;
    let rtl = false;
    try { rtl = getComputedStyle(e.currentTarget).direction === 'rtl'; } catch (_) { rtl = false; }
    let nextIdx = cur;
    if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = items.length - 1;
    else if ((e.key === 'ArrowRight' && !rtl) || (e.key === 'ArrowLeft' && rtl)) nextIdx = (cur + 1) % items.length;
    else nextIdx = (cur - 1 + items.length) % items.length;
    e.preventDefault();
    items[nextIdx]?.focus();
  };
  _ensureMathViewA11yCss();
  return (
                    <div data-math-view="true" ref={worksheetRef} style={{ paddingInlineEnd: '0.5rem' }} className="min-w-0 space-y-6 max-w-4xl mx-auto h-full overflow-y-auto pb-10 text-start" data-help-key="math_panel">
                        <div role="status" aria-live="polite" aria-atomic="true" className="sr-only">{mathAsyncStatus || mathSrAnnouncement}</div>
                        <div data-math-heading="" className="bg-indigo-50 p-4 sm:p-6 rounded-xl border border-indigo-100 shadow-sm">
                            <div className="flex flex-wrap justify-between items-start gap-3 mb-3">
                                <span className="text-xs font-black text-indigo-700 uppercase tracking-widest">
                                    {mathMeta ? mathMeta.split(' - ')[0] : mathSubject}
                                </span>
                                <div data-math-header-actions="true" role="toolbar" aria-label={mathTitle || tr('math.default_title', 'Math Practice')} onKeyDown={handleMathGroupNavKey} className="flex flex-wrap items-center gap-2">
                                    {mathKR && mathAudio && mathAudio.totalCount > 0 && (
                                        <mathKR.KaraokeAudioControls audio={mathAudio} isTeacherMode={!!isTeacherMode} t={t} />
                                    )}
                                    {isTeacherMode && !mathSelfGradeMode && (
                                        <button
                                            type="button"
                                            aria-label={showMathAnswers ? (t('math.display.hide_answers') || 'Hide answers') : (t('math.display.reveal_answers') || 'Reveal answers')}
                                            aria-pressed={showMathAnswers}
                                            onClick={() => { handleToggleShowMathAnswers(); announceMath(showMathAnswers ? 'Answers hidden.' : 'Answers revealed.'); }}
                                            disabled={!canToggleShowMathAnswers}
                                            className={`flex min-h-[44px] items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold transition-all motion-reduce:transition-none ${showMathAnswers ? 'bg-indigo-600 text-white shadow-md' : 'bg-white text-indigo-700 border border-indigo-200 hover:bg-indigo-50'}`}
                                            data-help-key="math_toggle_answers"
                                        >
                                            {showMathAnswers ? <EyeOff aria-hidden="true" size={14}/> : <Eye aria-hidden="true" size={14}/>}
                                            {showMathAnswers ? (t('math.display.hide_answers') || 'Hide answers') : (t('math.display.reveal_answers') || 'Reveal answers')}
                                        </button>
                                    )}
                                    <button type="button" onClick={() => { handleToggleMathSelfGrade(); announceMath(mathSelfGradeMode ? 'Exited self-grade mode.' : 'Entered self-grade mode.'); }}
                                        aria-pressed={mathSelfGradeMode}
                                        disabled={!canToggleMathSelfGrade}
                                        title={mathSelfGradeMode
                                            ? _mathT(t, 'math.exit_self_grade_tip', 'Return to guided practice with Hints, Manipulatives, and Check My Work')
                                            : _mathT(t, 'math.self_grade_tip', 'Switch to quiz-style Self-Grade mode (hides Hints, Manipulatives, and Check My Work until you submit)')}
                                        className={`flex min-h-[44px] items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold transition-all motion-reduce:transition-none ${mathSelfGradeMode ? 'bg-emerald-700 text-white shadow-md' : 'bg-white text-emerald-700 border border-emerald-700 hover:bg-emerald-50'}`}>
                                        <span aria-hidden="true">✏️</span> {mathSelfGradeMode ? (t('math.exit_self_grade') || 'Exit Self-Grade') : (t('math.self_grade') || 'Self-Grade')}
                                    </button>
                                    {mathSelfGradeMode && (
                                        <button type="button" onClick={() => submitMathSelfGrade(mathResourceId, mathProblems)}
                                            aria-describedby={selfGradeHelpId}
                                            disabled={!canSubmitMathSelfGrade || !hasAllSelfGradeAnswers}
                                            className="flex min-h-[44px] items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold bg-gradient-to-r from-emerald-700 to-teal-700 text-white shadow-md hover:from-emerald-800 hover:to-teal-800 transition-all motion-reduce:transition-none disabled:cursor-not-allowed disabled:opacity-50">
                                            <span aria-hidden="true">📊</span> {tr('math.submit_assessment', 'Submit Assessment')}
                                        </button>
                                    )}
                                    <button
                                        type="button"
                                        data-math-download-portfolio="true"
                                        aria-label={_mathT(t, 'math.download_portfolio_aria', 'Download math work portfolio HTML')}
                                        disabled={!canDownloadMathPortfolio || mathProblems.length === 0 || (mathSelfGradeMode
                                            ? answeredAnswerableCount === 0
                                            : !isTeacherMode && !mathProblems.some(p => _mathScalarText(resourceStudentResponses[p.__viewKey]).trim() || getMathCheckResult(p.__viewKey)?.checked))}
                                        onClick={() => {
                                            const answersSource = mathSelfGradeMode ? mathStudentAnswers : resourceStudentResponses;
                                            const checksMap = {};
                                            const hintsMap = {};
                                            if (!mathSelfGradeMode) mathProblems.forEach(p => {
                                                if (!isTeacherMode && p._verification?.reviewRequired) return;
                                                const cr = getMathCheckResult(p.__viewKey);
                                                if (cr) checksMap[p.__viewKey] = cr;
                                                const hd = (mathHintData && mathHintData[mathResourceId] && mathHintData[mathResourceId][p.__viewKey]) || null;
                                                if (hd) hintsMap[p.__viewKey] = hd;
                                            });
                                            const activeReadingTheme = (typeof document !== 'undefined' && document.documentElement)
                                                ? (((typeof window !== 'undefined' && window.__alloActiveReadingTheme && window.__alloActiveReadingTheme()) || document.documentElement.getAttribute('data-reading-theme')) || (document.documentElement.classList.contains('theme-contrast') ? 'highContrast' : (document.documentElement.classList.contains('theme-dark') || document.documentElement.classList.contains('dark')) ? 'dark' : 'default'))
                                                : 'default';
                                            const html = mathBuildPortfolioHtml({
                                                studentName: props.studentName || '',
                                                title: mathTitle || tr('math.default_title', 'Math Practice'),
                                                subject: mathSubject || '',
                                                problems: mathProblems,
                                                studentAnswers: answersSource,
                                                checkResults: checksMap,
                                                hintData: hintsMap,
                                                resourceId: mathResourceId,
                                                selfGradeMode: mathSelfGradeMode,
                                                draftLabel: tr('math.practice_draft_title', 'Self-grade draft'),
                                                includeAnswerKey: Boolean(!mathSelfGradeMode && isTeacherMode && showMathAnswers),
                                                readingTheme: activeReadingTheme
                                            });
                                            const slug = String(mathTitle || 'math').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 36) || 'math';
                                            const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
                                            const url = URL.createObjectURL(blob);
                                            const a = document.createElement('a');
                                            a.href = url;
                                            a.download = `math-portfolio-${slug}.html`;
                                            document.body.appendChild(a);
                                            try { a.click(); } finally { a.remove(); setTimeout(() => { try { URL.revokeObjectURL(url); } catch (_) {} }, 1500); }
                                            announceMath(_mathT(t, 'math.portfolio_downloaded_sr', 'Math work portfolio HTML downloaded.'));
                                        }}
                                        className="flex min-h-[44px] items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-white text-indigo-800 border border-indigo-300 hover:bg-indigo-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                                        title={_mathT(t, 'math.download_portfolio_tip', 'Download an offline-safe HTML portfolio of your math work')}
                                    >
                                        <span aria-hidden="true">📄</span> {_mathT(t, 'math.download_portfolio', 'Portfolio HTML')}
                                    </button>
                                    {isTeacherMode && (
                                        <button
                                            type="button"
                                            data-math-open-packets="true"
                                            onClick={() => {
                                                const probsList = Array.isArray(mathProblems) ? mathProblems : [];
                                                const sampleText = [mathTitle || '', ...probsList.slice(0, 8).map(p => (p && (p.question || p.prompt || p.problem || '')) || '')].join(' ');
                                                const gradeRaw = String((generatedContent && (generatedContent.grade || generatedContent.gradeLevel)) || (props && (props.gradeLevel || props.grade)) || '').trim();
                                                const gradeMatch = /\b(?:grade\s*)?(6|7|8|9|10|11|12)\b/i.exec(gradeRaw + ' ' + (mathTitle || ''));
                                                const isSecondaryGeo = /slope|intercept|pythag|hypotenuse|triangle|circle|cylinder|prism|volume|surface\s*area|coordinate|quadrant|angle|median|mean|iqr|interquartile|box\s*plot|scatter|probability|statistic|data\s*plot/i.test(sampleText);
                                                const isSecondaryAlg = /inequalit|ratio|proportion|unit\s*rate|percent|scale\s*factor|distributive|binomial|quadratic|polynomial|scientific\s*notation|absolute\s*value|system\s+of\s+equations|two[- ]?step|linear\s+equation|function|\b\d*[a-z]\s*[+\-\u2212]\s*\d+\s*=/i.test(sampleText);
                                                const isSecondaryRat = /signed\s+integer|rational\s+number|order\s+of\s+operations|exponent|\^[2-9]|[²³]|negative\s+(?:integer|fraction|decimal)/i.test(sampleText);
                                                const isSecondary = !!(gradeMatch || isSecondaryGeo || isSecondaryAlg || isSecondaryRat);
                                                const secStrand = isSecondaryGeo ? 'geometry' : (isSecondaryAlg ? 'algebra' : 'rational');
                                                const resolvePacketHref = (relHref) => {
                                                    const cleanRel = String(relHref || '').replace(/^\.?\//, '');
                                                    if (props && typeof props.resolvePacketsPageUrl === 'function') {
                                                        try {
                                                            const r = props.resolvePacketsPageUrl(cleanRel);
                                                            if (r && typeof r === 'string') return r;
                                                        } catch (_) {}
                                                    }
                                                    const proto = String((typeof window !== 'undefined' && window.location && window.location.protocol) || '').toLowerCase();
                                                    const host = String((typeof window !== 'undefined' && window.location && window.location.hostname) || '').toLowerCase();
                                                    const isLocalOrElectron = proto === 'file:' || proto === 'app:' || !host
                                                        || /^(?:localhost|127\.0\.0\.1|0\.0\.0\.0|\[::1\])$/i.test(host)
                                                        || /(?:^|\.)(?:local|localhost)$|staging/i.test(host)
                                                        || !!(typeof window !== 'undefined' && (window.electronAPI || window.__alloElectron));
                                                    return (isLocalOrElectron ? './' : 'https://alloflow-cdn.pages.dev/') + cleanRel;
                                                };
                                                const bridgeItems = probsList.slice(0, 18).map(p => ({
                                                    prompt: formatMathQuestion(p),
                                                    answer: p && p.answer != null ? String(p.answer).trim() : '',
                                                    hint: p && (p.hint || (Array.isArray(p.hints) && p.hints[0])) ? String(p.hint || p.hints[0]).trim() : '',
                                                    steps: Array.isArray(p && p.steps) ? p.steps.map(st => typeof st === 'string' ? st : String((st && (st.text || st.step || st.explanation)) || '')).filter(Boolean).slice(0, 6) : [],
                                                    diag: p && (p.diag || p.diagnosticCode) ? String(p.diag || p.diagnosticCode).trim() : ''
                                                })).filter(it => it.prompt);
                                                const problemLines = [];
                                                let lineChars = 0;
                                                for (let i = 0; i < bridgeItems.length; i++) {
                                                    const it = bridgeItems[i];
                                                    const ln = (isSecondary && it.answer && !it.prompt.includes('|')) ? (it.prompt + ' | ' + it.answer) : it.prompt;
                                                    if (lineChars + ln.length + 1 > 1100) break;
                                                    problemLines.push(ln);
                                                    lineChars += ln.length + 1;
                                                }
                                                const diagCodes = [...new Set(bridgeItems.map(it => it.diag).filter(Boolean))].slice(0, 6);
                                                const langRaw = String(mathKaraokeLang || 'en').trim();
                                                const langCode = /^[a-z]{2,3}(?:[-_][a-z0-9]{2,4})?$/i.test(langRaw) ? langRaw.split(/[-_]/)[0].toLowerCase() : '';
                                                if (isSecondary) {
                                                    if (props && typeof props.handleSendToSecondaryMathPacket === 'function') {
                                                        props.handleSendToSecondaryMathPacket({ title: mathTitle || 'Secondary Math Practice', grade: gradeRaw, strand: secStrand, problems: bridgeItems, lang: langRaw });
                                                        announceMath(_mathT(t, 'math.packets_opened_secondary_sr', 'Opened Grades 6–12 Secondary Math Studio (' + secStrand + ') in a new tab.'));
                                                        return;
                                                    }
                                                    const parts = ['strand=' + encodeURIComponent(secStrand), 'from=alloflow'];
                                                    if (problemLines.length) parts.push('problems=' + encodeURIComponent(problemLines.join('\n')));
                                                    if (mathTitle) parts.push('title=' + encodeURIComponent(String(mathTitle).slice(0, 120)));
                                                    if (diagCodes.length) parts.push('diag=' + encodeURIComponent(diagCodes.join(',')));
                                                    if (langCode && langCode !== 'en') parts.push('lang=' + encodeURIComponent(langCode));
                                                    const handoff = typeof window !== 'undefined' && window.AlloPacketHandoff;
                                                    if (handoff && typeof handoff.putDraft === 'function') {
                                                        try { handoff.putDraft({ kind: 'math_secondary', title: mathTitle || 'Secondary Math Practice', grade: gradeRaw, strand: secStrand, items: bridgeItems, problems: problemLines }); } catch (_) {}
                                                    }
                                                    const url = resolvePacketHref('packets-math-secondary.html#' + parts.join('&'));
                                                    if (typeof window !== 'undefined' && typeof window.open === 'function') window.open(url, '_blank', 'noopener,noreferrer');
                                                    announceMath(_mathT(t, 'math.packets_opened_secondary_sr', 'Opened Grades 6–12 Secondary Math Studio (' + secStrand + ') in a new tab.'));
                                                    return;
                                                }
                                                const smartStep = /fraction|numerator|denominator|\b\d+\s*\/\s*\d+\b/i.test(sampleText) ? 7
                                                    : /clock|elapsed|minute|hour|\b\d{1,2}:\d{2}\b/i.test(sampleText) ? 9
                                                    : /equation|solve|algebra|variable|\b\d*x\s*[+\-=]/i.test(sampleText) ? 10
                                                    : /integer|negative|signed|-\d+/i.test(sampleText) ? 11
                                                    : /area|array|multipl|product|factor|[×*]/i.test(sampleText) ? 5
                                                    : /place\s*value|regroup|hundred|tens|base.?ten/i.test(sampleText) ? 2
                                                    : 1;
                                                const k5Extra = [];
                                                if (problemLines.length) k5Extra.push('problems=' + encodeURIComponent(problemLines.join('\n')));
                                                if (mathTitle) k5Extra.push('title=' + encodeURIComponent(String(mathTitle).slice(0, 120)));
                                                if (diagCodes.length) k5Extra.push('diag=' + encodeURIComponent(diagCodes.join(',')));
                                                if (langCode && langCode !== 'en') k5Extra.push('lang=' + encodeURIComponent(langCode));
                                                const handoffK5 = typeof window !== 'undefined' && window.AlloPacketHandoff;
                                                if (handoffK5 && typeof handoffK5.putDraft === 'function') {
                                                    try { handoffK5.putDraft({ kind: 'math_practice', title: mathTitle || 'Math Practice', grade: gradeRaw, step: smartStep, items: bridgeItems, problems: problemLines }); } catch (_) {}
                                                }
                                                const url = resolvePacketHref('packets-math-pathway.html#step=' + smartStep + '&from=alloflow' + (k5Extra.length ? ('&' + k5Extra.join('&')) : ''));
                                                if (typeof window !== 'undefined' && typeof window.open === 'function') window.open(url, '_blank', 'noopener,noreferrer');
                                                announceMath(_mathT(t, 'math.packets_opened_sr', 'Opened Guided Math Pathway Step ' + smartStep + ' in a new tab.'));
                                            }}
                                            className="flex min-h-[44px] items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-white text-teal-800 border border-teal-300 hover:bg-teal-50 transition-colors motion-reduce:transition-none"
                                            title={_mathT(t, 'math.open_packets_tip', 'Open zero-AI Guided Math Pathway & Visual Manipulatives matched to this lesson (Mailbox Lite ready)')}
                                        >
                                            {_mathT(t, 'math.open_packets', 'Visual Math Packet')}
                                        </button>
                                    )}
                                    {(!isTeacherMode || isIndependentMode || mathSelfGradeMode) && (
                                        <button
                                            type="button"
                                            data-math-copy-work="true"
                                            aria-label={_mathT(t, 'math.copy_my_work_aria', 'Copy my math work to clipboard')}
                                            disabled={!canCopyMathWork || mathProblems.length === 0}
                                            onClick={handleCopyMathWork}
                                            className={`flex min-h-[44px] items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border transition-colors motion-reduce:transition-none disabled:opacity-50 disabled:cursor-not-allowed ${mathWorkCopied ? 'bg-emerald-700 text-white border-emerald-800' : 'bg-white text-indigo-800 border-indigo-300 hover:bg-indigo-50'}`}
                                            title={_mathT(t, 'math.copy_my_work_tip', 'Copy numbered problems and your work to clipboard')}
                                        >
                                            <Copy aria-hidden="true" size={14}/>
                                            {mathWorkCopied ? ('✓ ' + _mathT(t, 'common.copied', 'Copied')) : _mathT(t, 'math.copy_my_work', 'Copy my work')}
                                        </button>
                                    )}
                                    <button
                                        type="button"
                                        aria-label={t('common.copy') || 'Copy math problems'}
                                        disabled={!canCopyToClipboard}
                                        onClick={() => {
                                            const includeAnswers = !mathSelfGradeMode && isTeacherMode && showMathAnswers;
                                            const text = mathProblems.map((p, i) => {
                                                const answer = includeAnswers && p.answer != null ? `\nAnswer: ${p.answer}` : '';
                                                return `${i + 1}. ${formatMathQuestion(p)}${answer}`;
                                            }).join('\n\n');
                                            copyToClipboard(text);
                                            announceMath(_mathT(t, 'math.copied_problems_sr', 'Copied {count} math problems to clipboard.', { count: mathProblems.length }));
                                        }}
                                        className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center text-indigo-700 hover:text-indigo-800 p-1.5 rounded-md hover:bg-indigo-100 transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                                        title={t('math.display.copy_all') || 'Copy all problems'}
                                    >
                                        <Copy aria-hidden="true" size={14}/>
                                    </button>
                                </div>
                            </div>
                            <h2 dir="auto" className="text-2xl md:text-3xl font-bold text-indigo-900 font-serif leading-tight">
                                {mathTitle || tr('math.default_title', 'Math Practice')}
                            </h2>
                            {Number(generatedContent.data.preparation?.requested) > 0 && (() => {
                                const requested = Number(generatedContent.data.preparation.requested);
                                const reviewCount = mathProblems.filter(problem => problem._verification?.reviewRequired).length;
                                const verifiedCount = mathProblems.filter(problem => problem._verification?.verified && !problem._verification?.reviewRequired).length;
                                return <p role="status" className="mt-2 text-sm text-slate-700">{_mathT(t, 'math.preparation_verification_status', '{requested} requested · {prepared} prepared · {verified} answer calculations verified · {review} need teacher review', { requested, prepared: mathProblems.length, verified: verifiedCount, review: reviewCount })}{requested > mathProblems.length ? ' · ' + _mathT(t, 'math.preparation_missing', '{count} missing', { count: requested - mathProblems.length }) : ''}</p>;
                            })()}
                            {mathSelfGradeMode && (
                                <div data-math-self-grade-banner="true" className="mt-3 rounded-lg border border-emerald-200 bg-emerald-50/70 px-3 py-2.5 space-y-1">
                                <p id={selfGradeHelpId} className="text-sm font-semibold text-emerald-900">
                                    {hasAllSelfGradeAnswers
                                        ? _mathT(t, 'math.self_grade_all_answered', 'All {count} problems are answered. Review your responses, then submit.', { count: mathProblems.length })
                                        : selfGradeReviewHelp || _mathT(t, 'math.self_grade_progress', 'Answered {answered} of {total}. Answer every problem to enable Submit Assessment.', { answered: answeredSelfGradeCount, total: mathProblems.length })}
                                </p>
                                <p className="text-xs text-slate-700">
                                    {_mathT(t, 'math.assessment_draft_notice', 'Your answers are saved after Submit Assessment completes. Leaving or switching assessments before submitting clears your draft answers.')}
                                </p>
                                <p data-math-self-grade-note="true" className="text-xs text-slate-600">
                                    {_mathT(t, 'math.self_grade_vs_practice_note', 'Self-Grade hides Hints, Manipulatives, and Check My Work while you test yourself. Choose Exit Self-Grade anytime to return to guided practice.')}
                                </p>
                                </div>
                            )}
                        </div>
                        {mathProblems.length >= 2 && (!isTeacherMode || isIndependentMode || mathSelfGradeMode) && (() => {
                            var statuses = mathProblems.map((prob) => {
                                var key = prob.__viewKey;
                                if (mathSelfGradeMode) {
                                    return _mathScalarText(mathStudentAnswers[key]).trim() ? 'started' : 'empty';
                                }
                                var cr = getMathCheckResult(key);
                                if (cr?.verdict === 'review') return 'review';
                                if (cr && cr.checked && cr.verdict && cr.verdict !== 'error') return cr.verdict;
                                return _mathScalarText(resourceStudentResponses[key]).trim() ? 'started' : 'empty';
                            });
                            var startedCount = statuses.filter(s => s !== 'empty').length;
                            var checkedCount = statuses.filter(s => ['correct', 'partial', 'incorrect'].includes(s)).length;
                            var pct = Math.round((startedCount / mathProblems.length) * 100);
                            var nextUnsolvedIdx = statuses.findIndex(s => s === 'empty');
                            if (nextUnsolvedIdx === -1) nextUnsolvedIdx = statuses.findIndex(s => s === 'incorrect' || s === 'partial');
                            var jumpToNextUnsolved = () => {
                                if (nextUnsolvedIdx < 0 || typeof document === 'undefined') return;
                                var target = document.getElementById('math-problem-' + nextUnsolvedIdx);
                                if (!target) return;
                                var reduce = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
                                if (typeof target.scrollIntoView === 'function') target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
                                var focusEl = target.querySelector('input:not([disabled]), textarea:not([disabled])') || target;
                                if (focusEl && typeof focusEl.focus === 'function') {
                                    try { focusEl.focus({ preventScroll: true }); } catch (_) { focusEl.focus(); }
                                }
                            };
                            var progressLabel = mathSelfGradeMode
                                ? _mathT(t, 'math.stepper_answered', '{done} / {total} answered', { done: startedCount, total: mathProblems.length })
                                : checkedCount > 0
                                    ? _mathT(t, 'math.stepper_started_checked', '{done} / {total} started · {checked} checked', { done: startedCount, total: mathProblems.length, checked: checkedCount })
                                    : _mathT(t, 'math.stepper_started', '{done} / {total} started', { done: startedCount, total: mathProblems.length });
                            return (
                                <div data-math-progress-nav="true" data-math-progress-bar="true" className="no-print print:hidden sticky top-0 z-10 bg-white/95 backdrop-blur-sm border border-indigo-200 rounded-xl shadow-sm px-3 py-2 space-y-1.5">
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <span className="text-xs font-bold text-indigo-900">
                                                {progressLabel}
                                            </span>
                                            {nextUnsolvedIdx >= 0 && (
                                                <button
                                                    type="button"
                                                    data-math-next-unsolved="true"
                                                    onClick={jumpToNextUnsolved}
                                                    className="min-h-11 inline-flex items-center gap-1 rounded-full border border-indigo-300 bg-white px-3 py-1 text-xs font-bold text-indigo-900 hover:bg-indigo-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 transition-colors motion-reduce:transition-none"
                                                >
                                                    {statuses[nextUnsolvedIdx] === 'empty'
                                                        ? _mathT(t, 'math.next_unanswered', 'Next unanswered')
                                                        : _mathT(t, 'math.next_to_revise', 'Next to revise')} #{nextUnsolvedIdx + 1} →
                                                </button>
                                            )}
                                        </div>
                                        <div data-math-jump-nav="true" onKeyDown={handleMathGroupNavKey} className="flex flex-wrap gap-1.5" role="navigation" aria-label={_mathT(t, 'math.jump_to_problem_nav', 'Jump to problem')}>
                                            {mathProblems.map((prob, idx) => {
                                                var st = statuses[idx];
                                                var pillTone = st === 'correct'
                                                    ? 'bg-emerald-700 text-white border-emerald-800'
                                                    : st === 'partial'
                                                        ? 'bg-amber-100 text-amber-900 border-amber-400'
                                                        : st === 'incorrect'
                                                            ? 'bg-rose-100 text-rose-900 border-rose-400'
                                                            : st === 'started' || st === 'review'
                                                                ? 'bg-indigo-100 text-indigo-900 border-indigo-400'
                                                                : 'bg-white text-slate-700 border-slate-300 hover:bg-indigo-50';
                                                var stateDesc = st === 'correct' ? 'checked correct'
                                                    : st === 'partial' ? 'partially correct'
                                                    : st === 'incorrect' ? 'needs revision'
                                                    : st === 'started' ? 'answered'
                                                    : 'unanswered';
                                                return (
                                                    <a
                                                        key={prob.__viewKey}
                                                        href={`#math-problem-${idx}`}
                                                        data-math-jump={idx}
                                                        data-math-jump-state={st}
                                                        onClick={e => jumpToMathProblem(e, idx)}
                                                        aria-label={mathJumpName(idx, st)}
                                                        className={`min-h-[44px] min-w-[44px] inline-flex items-center justify-center px-2 rounded-full border text-xs font-bold no-underline transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 ${pillTone}`}
                                                    >
                                                        {st === 'correct' ? '✓ ' : st === 'incorrect' || st === 'partial' ? '↻ ' : ''}{idx + 1}
                                                    </a>
                                                );
                                            })}
                                        </div>
                                    </div>
                                    <div
                                        role="progressbar"
                                        aria-label={_mathT(t, 'math.progress_bar_label', 'Math problem progress')}
                                        aria-valuemin={0}
                                        aria-valuemax={mathProblems.length}
                                        aria-valuenow={startedCount}
                                        aria-valuetext={progressLabel}
                                        className="w-full h-1.5 bg-indigo-100 rounded-full overflow-hidden"
                                    >
                                        <div
                                            className={`h-full rounded-full transition-all duration-300 motion-reduce:transition-none ${startedCount === mathProblems.length ? 'bg-emerald-700' : 'bg-indigo-600'}`}
                                            style={{ width: `${pct}%` }}
                                        />
                                    </div>
                                </div>
                            );
                        })()}
                        {isTeacherMode && !isIndependentMode && !mathSelfGradeMode && !isMathEditingChat &&
                          !mathProblems.some((p, i) => isMathEditing(i, p.__viewKey, mathResourceId)) && props.adjustmentPanel}
                        {mathCrisisAlert && (
                            <div role="alert" data-math-crisis-alert="true" className="rounded-xl border border-amber-400 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-950">
                                {mathCrisisAlert}
                            </div>
                        )}
                        {graphHtml && (
                            <div data-math-diagram="" className="bg-white p-4 sm:p-6 rounded-xl border border-slate-400 shadow-sm animate-in motion-reduce:animate-none fade-in slide-in-from-bottom-2">
                                <h4 className="text-xs font-black text-purple-700 uppercase tracking-widest mb-2 flex items-center gap-2">
                                    <ImageIcon aria-hidden="true" size={14}/> {tr('math.display.visual_header', 'Visual diagram')}
                                </h4>
                                <MathDiagram key={mathResourceId + '|' + _mathStableHash(graphHtml)} graphHtml={graphHtml} description={mathGraphAlt} tr={tr} />
                            </div>
                        )}
                        {mathProblems.map((problem, pIdx) => (
                            <section id={`math-problem-${pIdx}`} tabIndex={-1} key={problem.__viewKey} data-karaoke-active={isMathProblemKaraokeActive(pIdx) ? 'true' : undefined} aria-label={tr('math.problem_number', 'Problem {n}', { n: pIdx + 1 })} className="space-y-4 border-b border-slate-100 pb-8 last:border-0 scroll-mt-24" data-help-key="math_problem">
                                <div data-math-question="" className={`bg-white p-4 rounded-xl border shadow-sm flex flex-wrap sm:flex-nowrap gap-4 items-start ${isMathEditing(pIdx, problem.__viewKey, mathResourceId) ? 'border-amber-300 ring-2 ring-amber-100' : isMathProblemKaraokeActive(pIdx) ? 'border-amber-400 ring-2 ring-amber-400' : 'border-indigo-100'}`}>
                                    <div aria-hidden="true" className="bg-indigo-600 text-white font-bold w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-sm mt-0.5 shadow-sm">
                                        {pIdx + 1}
                                    </div>
                                    <div className="min-w-0 flex-grow">
                                        {isMathEditing(pIdx, problem.__viewKey, mathResourceId) ? (
                                            <>
                                            <textarea
                                                autoFocus
                                                aria-label={t('math.edit_problem_question') || `Edit math problem ${pIdx + 1}`}
                                                aria-describedby={`math-edit-hint-${_mathStableHash(mathResourceId + '|' + problem.__viewKey)}`}
                                                className="w-full p-2 border border-amber-200 rounded-lg focus:ring-2 focus:ring-amber-300 focus:border-amber-400 outline-none resize-y bg-amber-50/50 font-serif text-lg leading-relaxed text-slate-800 min-h-[60px]"
                                                value={problem.question || problem.problem || ''}
                                                onChange={(e) => handleMathProblemEdit(pIdx, 'question', e.target.value, null, problem.__viewKey, mathResourceId)}
                                                disabled={!canHandleMathProblemEdit}
                                                onKeyDown={(event) => {
                                                    if (event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229 || event.nativeEvent?.keyCode === 229) return;
                                                    if (event.key !== 'Enter' || (!event.ctrlKey && !event.metaKey) || !canToggleMathEdit) return;
                                                    event.preventDefault();
                                                    toggleMathEdit(pIdx, problem.__viewKey, mathResourceId);
                                                    if (typeof window !== 'undefined') {
                                                        if (editFocusTimerRef.current) clearTimeout(editFocusTimerRef.current);
                                                        editFocusTimerRef.current = window.setTimeout(() => {
                                                            editFocusTimerRef.current = null;
                                                            if (typeof document !== 'undefined') {
                                                                var btn = document.getElementById(mathEditButtonId(problem.__viewKey));
                                                                if (btn && btn.isConnected !== false && typeof btn.focus === 'function') { try { btn.focus(); } catch (_) {} }
                                                            }
                                                        }, 0);
                                                    }
                                                }}
                                                placeholder={t('common.placeholder_enter_problem_question') || 'Enter problem question...'}
                                            />
                                            {mathKeyboardButton(() => openAccessibleMathInput({
                                                title: tr('math.add_math_to_problem', 'Add math to problem {n}', { n: pIdx + 1 }),
                                                contextKey: mathAccessibleContextKey('problem-question', problem.__viewKey),
                                                onInsert: (result, currentValue) => handleMathProblemEdit(
                                                    pIdx,
                                                    'question',
                                                    appendInlineMath(currentValue, result.latex),
                                                    null,
                                                    problem.__viewKey,
                                                    mathResourceId
                                                )
                                            }), tr('math.keyboard_problem_aria', 'Open accessible math keyboard for this problem'), !canHandleMathProblemEdit)}
                                            <p id={`math-edit-hint-${_mathStableHash(mathResourceId + '|' + problem.__viewKey)}`} className="mt-1 text-xs text-slate-600">
                                                {tr('math.edit_shortcut_hint', 'Press Ctrl+Enter or Command+Enter to finish editing.')}
                                            </p>
                                            </>
                                        ) : (
                                            <h3 className="text-lg font-medium text-slate-800 font-serif">
                                                <span className="sr-only">{tr('math.problem_number_colon', 'Problem {n}: ', { n: pIdx + 1 })}</span>
                                                <span dir="auto" className="block">{formatInlineText(formatMathQuestion(problem), false)}</span>
                                            </h3>
                                        )}
                                        {!mathSelfGradeMode && (typeof problem.practiceTask === 'string' || Array.isArray(problem.practiceCues)) && (
                                            <div data-math-practice-prompts className="mt-3 space-y-2 rounded-lg border border-indigo-200 bg-indigo-50 p-3 text-sm leading-relaxed text-slate-800" style={{ overflowWrap: 'anywhere' }}>
                                                {typeof problem.practiceTask === 'string' && <p dir="auto" className="font-semibold">{problem.practiceTask}</p>}
                                                {Array.isArray(problem.practiceCues) && <ol className="list-inside list-decimal space-y-1">
                                                    {problem.practiceCues.slice(0, 3).filter(cue => typeof cue === 'string').map((cue, i) => <li key={i} dir="auto">{cue}</li>)}
                                                </ol>}
                                            </div>
                                        )}
                                        {problem._verification?.reviewRequired && <div role="alert" className="mt-2 rounded-lg border border-amber-400 bg-amber-50 p-3 text-sm text-amber-950">
                                            {_mathT(t, 'math.verification_review_notice', 'This problem needs teacher review. Automatic checks could not confirm this question and answer. Check the question, answer key, and solution steps before using it for assessment.')}
                                            {isTeacherMode && !mathSelfGradeMode && problem.question && problem.answer
                                                && ['unsupported_verification', 'answer_needs_review'].includes(problem._verification.reason) && (
                                                <button type="button" disabled={!canHandleMathProblemEdit}
                                                    onClick={() => handleMathProblemEdit(pIdx, 'teacher_reviewed', true, null, problem.__viewKey, mathResourceId)}
                                                    className="mt-2 block min-h-[44px] rounded-lg border border-amber-800 bg-white px-3 py-2 font-bold text-amber-950 focus:outline-none focus:ring-2 focus:ring-amber-800 disabled:opacity-50">
                                                    {_mathT(t, 'math.verification_teacher_acknowledge', 'I reviewed this question and answer')}
                                                </button>
                                            )}
                                        </div>}
                                        {problem._verification && <p className="mt-2 text-xs font-semibold text-slate-700">
                                            {problem._verification.verified && !problem._verification.reviewRequired
                                                ? _mathT(t, 'math.verification_calculation_verified', 'Answer calculation verified')
                                                : problem._verification.teacherReviewed && !problem._verification.reviewRequired
                                                    ? _mathT(t, 'math.verification_teacher_reviewed', 'Teacher reviewed (not computationally verified)')
                                                    : _mathT(t, 'math.verification_needs_review', 'Needs teacher review')}
                                        </p>}
                                    </div>
                                    {!isMathEditing(pIdx, problem.__viewKey, mathResourceId) && (() => {
                                        var isSpeakingThisProblem = useMathKaraoke ? isMathProblemKaraokeActive(pIdx) : activeSpokenSlot === problem.__viewKey;
                                        return (
                                        <button
                                            type="button"
                                            data-math-listen={pIdx}
                                            aria-pressed={isSpeakingThisProblem}
                                            disabled={!canSpeakMath && !useMathKaraoke}
                                            onClick={() => handleSpeakMathProblem(problem.__viewKey, pIdx + 1, formatMathQuestion(problem))}
                                            aria-label={isSpeakingThisProblem ? _mathT(t, 'math.stop_problem_aria', 'Stop listening to problem {n}', { n: pIdx + 1 }) : _mathT(t, 'math.listen_problem_aria', 'Listen to problem {n}', { n: pIdx + 1 })}
                                            title={isSpeakingThisProblem ? _mathT(t, 'common.stop', 'Stop') : _mathT(t, 'math.listen_problem_aria', 'Listen to problem {n}', { n: pIdx + 1 })}
                                            className={`min-h-[44px] shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-bold disabled:opacity-40 disabled:cursor-not-allowed transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 ${isSpeakingThisProblem ? 'border-rose-300 bg-rose-100 text-rose-900 hover:bg-rose-200' : 'border-indigo-200 bg-indigo-50/70 text-indigo-800 hover:bg-indigo-100'}`}
                                        >
                                            <span aria-hidden="true">{isSpeakingThisProblem ? '⏹' : '🔊'}</span>
                                            <span>{isSpeakingThisProblem ? _mathT(t, 'common.stop', 'Stop') : _mathT(t, 'common.listen', 'Listen')}</span>
                                        </button>
                                        );
                                    })()}
                                    {isTeacherMode && !mathSelfGradeMode && (
                                        <button
                                            id={mathEditButtonId(problem.__viewKey)}
                                            type="button"
                                            aria-label={isMathEditing(pIdx, problem.__viewKey, mathResourceId) ? tr('math.save_edits', 'Save edits') : tr('math.edit_problem', 'Edit problem')}
                                            onClick={() => toggleMathEdit(pIdx, problem.__viewKey, mathResourceId)}
                                            disabled={!canToggleMathEdit}
                                            className={`min-h-[44px] min-w-[44px] shrink-0 p-1.5 rounded-lg transition-all motion-reduce:transition-none disabled:cursor-not-allowed disabled:opacity-50 ${isMathEditing(pIdx, problem.__viewKey, mathResourceId) ? 'bg-green-100 text-green-700 hover:bg-green-200' : 'text-slate-600 hover:text-amber-600 hover:bg-amber-50'}`}
                                            title={isMathEditing(pIdx, problem.__viewKey, mathResourceId) ? tr('math.done_editing', 'Done editing') : tr('math.edit_this_problem', 'Edit this problem')}
                                        >
                                            {isMathEditing(pIdx, problem.__viewKey, mathResourceId) ? <CheckCircle2 aria-hidden="true" size={16} /> : <Pencil aria-hidden="true" size={14} />}
                                        </button>
                                    )}
                                </div>
                                {renderMathToolNotice(problem)}
                                {problem._verification?.reviewRequired && (!isTeacherMode || mathSelfGradeMode) ? null : mathSelfGradeMode ? (
                                    <div data-math-indent="12" className="ms-0 sm:ms-12 mt-4 space-y-2">
                                        <label htmlFor={mathSelfAnswerInputId(problem.__viewKey)} className="block text-sm font-bold text-emerald-800">
                                            {tr('math.your_answer_for_problem', 'Your answer for problem {n}', { n: pIdx + 1 })}
                                        </label>
                                        <input
                                            id={mathSelfAnswerInputId(problem.__viewKey)} data-math-self-input="" dir="auto"
                                            type="text"
                                            value={_mathScalarText(mathStudentAnswers[problem.__viewKey])}
                                            onChange={(event) => setMathStudentAnswers(previous => ({ ..._mathPlainRecord(previous), [problem.__viewKey]: event.target.value }))}
                                            disabled={!canSetMathStudentAnswers}
                                            className="w-full min-h-[44px] rounded-xl border border-emerald-300 bg-white px-3 py-2 text-lg font-serif text-slate-800 outline-none focus:ring-2 focus:ring-emerald-300"
                                            autoComplete="off"
                                        />
                                        {mathKeyboardButton(() => openAccessibleMathInput({
                                            title: tr('math.enter_answer_for_problem', 'Enter answer for problem {n}', { n: pIdx + 1 }),
                                            contextKey: mathAccessibleContextKey('self-answer', problem.__viewKey),
                                            onInsert: (result, currentValue, isContextCurrent) => setMathStudentAnswers(previous => (
                                                isContextCurrent() ? {
                                                    ..._mathPlainRecord(previous),
                                                    [problem.__viewKey]: appendInlineMath(currentValue, result.latex)
                                                } : previous
                                            ))
                                        }), tr('math.keyboard_self_answer_aria', 'Open accessible math keyboard for answer {p}', { p: pIdx + 1 }), !canSetMathStudentAnswers)}
                                    </div>
                                ) : isTeacherMode ? (
                                    <>
                                    {isIndependentMode && !problem._verification?.reviewRequired && (
                                        <div data-math-indent="12" className="ms-0 sm:ms-12 mt-4 mb-4 space-y-3">
                                            {renderMathManipulativeSupport(problem)}
                                            {getMathManipulativeResponseAvailability(problem).available === true ? (
                                                renderMathManipulativeResponse(problem)
                                            ) : (
                                                <div className="relative">
                                                    <div aria-hidden="true" style={{ insetInlineStart: '0.75rem' }} className="absolute top-3 text-slate-600">
                                                        <Pencil aria-hidden="true" size={16} />
                                                    </div>
                                                    <textarea
                                                        id={mathResponseInputId(problem.__viewKey)}
                                                        onFocus={() => keepTypedChoice(problem)}
                                                        aria-label={t('math.display.student_work') || `Show your work for problem ${pIdx + 1}`}
                                                        style={{ paddingInlineStart: '2.5rem' }}
                                                        className="w-full p-3 border border-slate-400 rounded-xl focus:ring-2 focus:ring-indigo-200 focus:border-indigo-300 outline-none resize-y bg-slate-50/50 focus:bg-white transition-all motion-reduce:transition-none font-serif text-lg leading-relaxed text-slate-700 placeholder:text-slate-600 min-h-[120px]"
                                                        placeholder={t('math.display.placeholder_work') || 'Show your work here...'}
                                                        value={_mathScalarText(resourceStudentResponses[problem.__viewKey])}
                                                        onChange={(e) => handleStudentInput(mathResourceId, problem.__viewKey, e.target.value)}
                                                        disabled={!canHandleStudentInput}
                                                        data-help-key="math_student_work"
                                                    />
                                                    {mathKeyboardButton(() => openAccessibleMathInput({
                                                        title: tr('math.add_math_to_work', 'Add math to work for problem {n}', { n: pIdx + 1 }),
                                                        contextKey: mathAccessibleContextKey('teacher-work', problem.__viewKey),
                                                        onInsert: (result, currentValue) => {
                                                            const responseInput = typeof document !== 'undefined'
                                                                ? document.getElementById(mathResponseInputId(problem.__viewKey))
                                                                : null;
                                                            if (!responseInput || responseInput.disabled) return;
                                                            handleStudentInput(
                                                                mathResourceId,
                                                                problem.__viewKey,
                                                                appendInlineMath(currentValue, result.latex)
                                                            );
                                                        }
                                                    }), tr('math.keyboard_work_aria', 'Open accessible math keyboard for work on problem {p}', { p: pIdx + 1 }), !canHandleStudentInput)}
                                                </div>
                                            )}
                                        </div>
                                    )}
                                    {(showMathAnswers || isMathEditing(pIdx, problem.__viewKey, mathResourceId)) ? (
                                        <div className="animate-in motion-reduce:animate-none fade-in slide-in-from-top-2 duration-300">
                                            {problem.steps && problem.steps.length > 0 && (
                                            <div data-math-steps-rail="true" className="ms-0 sm:ms-4 space-y-4 mt-4">
                                                {problem.steps.map((step, idx) => (
                                                    <div key={idx} className="bg-white p-4 rounded-lg border border-slate-100 shadow-sm">
                                                        <div className="flex items-start gap-3">
                                                            <div className="text-xs font-bold text-slate-600 uppercase tracking-widest mt-1">{t('math.display.step_label')} {idx + 1}</div>
                                                            <div className="min-w-0 flex-grow w-full overflow-x-auto">
                                                                {isMathEditing(pIdx, problem.__viewKey, mathResourceId) ? (
                                                                    <div className="space-y-2">
                                                                        {renderMathStepHint(problem, pIdx, step, idx, true)}
                                                                        <textarea
                                                                            aria-label={t('math.edit_step_explanation') || `Edit step ${idx + 1} explanation`}
                                                                            className="w-full p-2 border border-amber-200 rounded-lg focus:ring-2 focus:ring-amber-300 outline-none resize-y bg-amber-50/50 text-sm text-slate-700 min-h-[40px]"
                                                                            value={step.explanation || ''}
                                                                            onChange={(e) => handleMathProblemEdit(pIdx, 'step_explanation', e.target.value, idx, problem.__viewKey, mathResourceId)}
                                                                            disabled={!canHandleMathProblemEdit}
                                                                            placeholder={t('common.placeholder_step_explanation')}
                                                                        />
                                                                        {mathKeyboardButton(() => openAccessibleMathInput({
                                                                            title: tr('math.add_math_to_explanation', 'Add math to explanation {step} for problem {n}', { step: idx + 1, n: pIdx + 1 }),
                                                                            contextKey: mathAccessibleContextKey('step-explanation-' + idx, problem.__viewKey),
                                                                            onInsert: (result, currentValue) => handleMathProblemEdit(pIdx, 'step_explanation', appendInlineMath(currentValue, result.latex), idx, problem.__viewKey, mathResourceId)
                                                                        }), tr('math.keyboard_explanation_aria', 'Open accessible math keyboard for explanation {n} of problem {p}', { n: idx + 1, p: pIdx + 1 }), !canHandleMathProblemEdit)}
                                                                        {step.explanation && <div role="region" className="rounded border border-slate-200 bg-white p-2 text-sm text-slate-800" aria-label={tr('math.explanation_preview_aria', 'Explanation {n} preview for problem {p}', { n: idx + 1, p: pIdx + 1 })}>{formatInlineText(step.explanation, false)}</div>}
                                                                        <input
                                                                            aria-label={t('math.edit_step_latex') || `Edit step ${idx + 1} LaTeX expression`}
                                                                            type="text"
                                                                            className="w-full p-2 border border-amber-200 rounded-lg focus:ring-2 focus:ring-amber-300 outline-none bg-amber-50/50 text-sm font-mono text-slate-600"
                                                                            value={step.latex || ''}
                                                                            onChange={(e) => handleMathProblemEdit(pIdx, 'step_latex', e.target.value, idx, problem.__viewKey, mathResourceId)}
                                                                            disabled={!canHandleMathProblemEdit}
                                                                            placeholder={t('common.placeholder_latex_expression_optional')}
                                                                        />
                                                                        {mathKeyboardButton(() => openAccessibleMathInput({
                                                                            title: tr('math.edit_expression_for_problem', 'Edit expression {step} for problem {n}', { step: idx + 1, n: pIdx + 1 }),
                                                                            contextKey: mathAccessibleContextKey('step-latex-' + idx, problem.__viewKey),
                                                                            initialLatex: step.latex || '',
                                                                            insertLabel: tr('math.use_as_step_expression', 'Use as step expression'),
                                                                            onInsert: result => handleMathProblemEdit(pIdx, 'step_latex', result.latex, idx, problem.__viewKey, mathResourceId)
                                                                        }), tr('math.keyboard_expression_aria', 'Open accessible math keyboard for expression {n} of problem {p}', { n: idx + 1, p: pIdx + 1 }), !canHandleMathProblemEdit)}
                                                                        {step.latex && <div role="region" tabIndex={0} className="overflow-x-auto rounded border border-slate-200 bg-white p-2 text-center text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-300" aria-label={tr('math.expression_preview_aria', 'Expression {n} preview for problem {p}', { n: idx + 1, p: pIdx + 1 })}><MathSymbol text={step.latex} /></div>}
                                                                    </div>
                                                                ) : (
                                                                    <>
                                                                {renderMathStepHint(problem, pIdx, step, idx, false)}
                                                                <div className="text-slate-700 mb-2 leading-relaxed font-medium text-sm">
                                                                    {formatInlineText(step.explanation, false)}
                                                                </div>
                                                                {step.latex && (
                                                                    <div role="region" tabIndex={0} aria-label={tr('math.step_expression_aria', 'Expression for step {n} of problem {p}', { n: idx + 1, p: pIdx + 1 })} className="bg-slate-50 p-3 rounded text-center border border-slate-100 overflow-x-auto flex justify-center focus:outline-none focus:ring-2 focus:ring-indigo-300">
                                                                        <span className="text-lg font-serif text-slate-800 inline-block">
                                                                            <MathSymbol text={step.latex} />
                                                                        </span>
                                                                    </div>
                                                                )}
                                                                    </>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                            )}
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 ms-0 sm:ms-4 mt-4">
                                                <div className="bg-green-50 p-4 rounded-xl border border-green-200 shadow-sm">
                                                    <h4 className="text-xs font-black text-green-800 uppercase tracking-widest mb-2 flex items-center gap-2">
                                                        <CheckCircle2 aria-hidden="true" size={14}/> {t('math.display.answer_header') || 'Answer'}
                                                    </h4>
                                                     {isMathEditing(pIdx, problem.__viewKey, mathResourceId) ? (
                                                         <>
                                                         <input
                                                             type="text"
                                                             className="w-full p-2 border border-amber-200 rounded-lg focus:ring-2 focus:ring-amber-300 outline-none bg-amber-50/50 font-serif text-lg font-bold text-green-900"
                                                             aria-label={(() => { const _lbl = t('math.edit_answer'); return (_lbl && !/\$\{/.test(_lbl)) ? _lbl : `Edit answer for problem ${pIdx + 1}`; })()}
                                                             value={problem.answer || ''}
                                                             onChange={(e) => handleMathProblemEdit(pIdx, 'answer', e.target.value, null, problem.__viewKey, mathResourceId)}
                                                             disabled={!canHandleMathProblemEdit}
                                                             placeholder={t('common.placeholder_enter_answer')}
                                                         />
                                                         {mathKeyboardButton(() => openAccessibleMathInput({
                                                             title: tr('math.edit_answer_for_problem', 'Edit answer for problem {n}', { n: pIdx + 1 }),
                                                             contextKey: mathAccessibleContextKey('teacher-answer', problem.__viewKey),
                                                             initialLatex: problem.answer || '',
                                                             insertLabel: tr('math.use_as_answer_key', 'Use as answer key'),
                                                             onInsert: result => handleMathProblemEdit(pIdx, 'answer', result.latex, null, problem.__viewKey, mathResourceId)
                                                         }), tr('math.keyboard_answer_key_aria', 'Open accessible math keyboard for answer key {p}', { p: pIdx + 1 }), !canHandleMathProblemEdit)}
                                                         {problem.answer && <div role="region" tabIndex={0} className="mt-2 overflow-x-auto rounded border border-green-200 bg-white p-2 text-lg text-green-900 focus:outline-none focus:ring-2 focus:ring-green-500" aria-label={tr('math.answer_key_preview_aria', 'Answer key {p} preview', { p: pIdx + 1 })}><MathSymbol text={problem.answer} /></div>}
                                                         </>
                                                     ) : (
                                                         <div className="text-lg font-bold text-green-900 font-serif">
                                                             <MathSymbol text={problem.answer} />
                                                         </div>
                                                     )}
                                                </div>
                                                {problem.realWorld && (
                                                <div className="bg-orange-50 p-4 rounded-xl border border-orange-200 shadow-sm">
                                                    <h4 className="text-xs font-black text-orange-800 uppercase tracking-widest mb-2 flex items-center gap-2">
                                                        <Globe aria-hidden="true" size={14}/> {t('math.display.connection_header') || 'Real-World Connection'}
                                                    </h4>
                                                     {isMathEditing(pIdx, problem.__viewKey, mathResourceId) ? (
                                                         <textarea
                                                             aria-label={t('math.edit_real_world') || 'Edit real-world connection'}
                                                             className="w-full p-2 border border-amber-200 rounded-lg focus:ring-2 focus:ring-amber-300 outline-none resize-y bg-amber-50/50 text-sm text-orange-900 min-h-[40px]"
                                                             value={problem.realWorld || ''}
                                                             onChange={(e) => handleMathProblemEdit(pIdx, 'realWorld', e.target.value, null, problem.__viewKey, mathResourceId)}
                                                             disabled={!canHandleMathProblemEdit}
                                                             placeholder={t('common.placeholder_real_world_connection')}
                                                         />
                                                     ) : (
                                                    <p className="text-sm text-orange-900 leading-relaxed font-medium">
                                                        {typeof formatInlineText === 'function' ? formatInlineText(problem.realWorld, false) : bt(problem.realWorld)}
                                                    </p>
                                                     )}
                                                </div>
                                                )}
                                            </div>
                                        </div>
                                    ) : (
                                        <div data-math-indent="12" className="ms-0 sm:ms-12 p-3 bg-slate-50 border border-slate-400 rounded-lg text-center text-sm text-slate-600 italic flex items-center justify-center gap-2 mt-4">
                                            {isIndependentMode ? (
                                                <button
                                                    type="button"
                                                    onClick={handleSetShowMathAnswersToTrue}
                                                    disabled={!canSetShowMathAnswers}
                                                    className="flex min-h-[44px] items-center gap-2 text-indigo-700 hover:text-indigo-800 font-bold transition-colors motion-reduce:transition-none py-2 px-4 hover:bg-white rounded-lg disabled:cursor-not-allowed disabled:opacity-50"
                                                >
                                                    <Eye aria-hidden="true" size={16} /> {t('math.display.reveal_solution') || 'Reveal Solution'}
                                                </button>
                                            ) : (
                                                <><EyeOff aria-hidden="true" size={14} /> {t('math.display.answer_hidden') || 'Answer hidden'}</>
                                            )}
                                        </div>
                                    )}
                                    </>
                                ) : (
                                    <div data-math-indent="12" className="ms-0 sm:ms-12 mt-4 space-y-3">
                                        {!problem._verification?.reviewRequired && renderMathManipulativeSupport(problem)}
                                        {getMathManipulativeResponseAvailability(problem).available === true ? (
                                            renderMathManipulativeResponse(problem)
                                        ) : (
                                        <>
                                        <div className="relative">
                                            <div data-math-writing-icon="" aria-hidden="true" style={{ insetInlineStart: '0.75rem' }} className="absolute top-3 text-slate-600">
                                                <Pencil aria-hidden="true" size={16} />
                                            </div>
                                            <textarea
                                                id={mathResponseInputId(problem.__viewKey)}
                                                onFocus={() => keepTypedChoice(problem)}
                                                data-math-practice-input="" dir="auto"
                                                style={{ paddingInlineStart: '2.5rem' }}
                                                className="w-full p-3 border border-slate-400 rounded-xl focus:ring-2 focus:ring-indigo-200 focus:border-indigo-300 outline-none resize-y bg-slate-50/50 focus:bg-white transition-all motion-reduce:transition-none font-serif text-lg leading-relaxed text-slate-700 placeholder:text-slate-600 min-h-[120px]"
                                                {...practiceField(problem, pIdx)}
                                                value={_mathScalarText(resourceStudentResponses[problem.__viewKey])}
                                                onChange={(e) => handleStudentInput(mathResourceId, problem.__viewKey, e.target.value)}
                                                disabled={!canHandleStudentInput || isMathResponseLocked(problem.__viewKey)}
                                            />
                                            {mathKeyboardButton(() => openAccessibleMathInput({
                                                title: tr('math.add_math_to_work', 'Add math to work for problem {n}', { n: pIdx + 1 }),
                                                contextKey: mathAccessibleContextKey('student-work', problem.__viewKey),
                                                onInsert: (result, currentValue) => {
                                                    const responseInput = typeof document !== 'undefined'
                                                        ? document.getElementById(mathResponseInputId(problem.__viewKey))
                                                        : null;
                                                    if (!responseInput || responseInput.disabled) return;
                                                    handleStudentInput(
                                                        mathResourceId,
                                                        problem.__viewKey,
                                                        appendInlineMath(currentValue, result.latex)
                                                    );
                                                }
                                            }), tr('math.keyboard_work_aria', 'Open accessible math keyboard for work on problem {p}', { p: pIdx + 1 }), !canHandleStudentInput || isMathResponseLocked(problem.__viewKey))}
                                        </div>
                                        {(() => {
                                            const checkResult = getMathCheckResult(problem.__viewKey);
                                            const studentWork = _mathScalarText(resourceStudentResponses[problem.__viewKey]);
                                            return (
                                                <>
                                                    {renderPracticeHistory(problem.__viewKey, checkResult)}
                                                    {!checkResult?.checked && (checkResult?.verdict !== 'review' || !canHandleResetMathCheck) && (
                                                        <button
                                                            type="button"
                                                            aria-busy={checkResult?.checking === true}
                                                            onClick={(event) => {
                                                                var crisis = _mathScreenCrisis(studentWork);
                                                                if (crisis.blocked) { setMathCrisisAlert(crisis.message); return; }
                                                                if (mathCrisisAlert) setMathCrisisAlert('');
                                                                requestPracticeFocus(event, pIdx, false);
                                                                handleCheckMathWork(
                                                                    mathResourceId, problem.__viewKey,
                                                                    mathQuestionForGrading(problem),
                                                                    problem.answer,
                                                                    problem.steps,
                                                                    studentWork
                                                                );
                                                            }}
                                                            disabled={!canHandleCheckMathWork || !studentWork.trim() || checkResult?.checking === true}
                                                            className="flex min-h-[44px] items-center justify-center gap-2 w-full py-3 px-4 rounded-xl font-bold text-sm transition-all motion-reduce:transition-none shadow-sm disabled:opacity-40 disabled:cursor-not-allowed bg-gradient-to-r from-indigo-600 to-purple-700 text-white hover:from-indigo-700 hover:to-purple-800 hover:shadow-md active:scale-[0.98]"
                                                            data-help-key="math_check_work"
                                                        >
                                                            {checkResult?.checking ? (
                                                                <><RefreshCw aria-hidden="true" size={16} className="animate-spin motion-reduce:animate-none" /> {t('math.check.checking') || 'Evaluating your work...'}</>
                                                            ) : (
                                                                <><Sparkles aria-hidden="true" size={16} /> {checkResult?.verdict === 'error' ? _mathT(t, 'math.check.try_checking_again', 'Try checking again') : (t('math.check.button') || 'Check My Work')}</>
                                                            )}
                                                        </button>
                                                    )}
{/* 💡 Hint System */ }
{
    !checkResult?.checked && (() => {
        const hintInfo = getMathHintState(problem.__viewKey);
        const hintLimit = _mathHintLimit(problem, mathQuestionForGrading(problem), practiceAI);
        return (
            <div className="space-y-2" aria-live="polite">
                {hintInfo.hints.map((hint, hIdx) => (
                    <div key={hIdx} data-math-hint={hIdx} tabIndex={-1} className="flex gap-2 items-start p-3 rounded-xl focus-visible:ring-2 focus-visible:ring-indigo-600 bg-gradient-to-r from-amber-50 to-yellow-50 border border-amber-200 animate-in motion-reduce:animate-none fade-in slide-in-from-top-1 duration-200">
                        <span aria-hidden="true" className="text-lg flex-shrink-0">{hIdx === 0 ? '💡' : hIdx === 1 ? '🔦' : '🔍'}</span>
                        <div className="flex-1">
                            <span className="text-xs font-black text-amber-800 uppercase tracking-widest">{hintLimit === 3 ? _mathT(t, 'math.hint.label', 'Hint {n} of 3', { n: hIdx + 1 }) : _mathT(t, 'math.hint.label_of_total', 'Hint {n} of {total}', { n: hIdx + 1, total: Math.max(hintLimit, hintInfo.hints.length) })}</span>
                            <p dir="auto" className="text-sm text-amber-900 font-medium leading-relaxed mt-0.5">{typeof formatInlineText === 'function' ? formatInlineText(hint, false) : bt(hint)}</p>
                        </div>
                    </div>
                ))}
                {hintInfo.hints.length > 0 && canHandleStudentInput && (
                    <button type="button" data-math-hint-return="" className="min-h-[44px] px-2 text-sm font-bold underline text-indigo-800"
                        onClick={event => jumpToMathInput(event, pIdx)}>
                        {tr('math.hint_return', 'Go to my answer')}
                    </button>
                )}
                {hintInfo.count < hintLimit && (
                    <button
                        type="button"
                        data-math-hint-request=""
                        aria-busy={hintInfo.loading}
                        onClick={event => {
                            requestPracticeFocus(event, pIdx, false, hintInfo.hints.length);
                            handleGetMathHint(mathResourceId, problem.__viewKey, mathQuestionForGrading(problem), problem.answer, problem.steps);
                        }}
                        disabled={!canHandleGetMathHint || hintInfo.loading}
                        className="flex min-h-[44px] items-center justify-center gap-2 w-full py-2.5 px-4 rounded-xl font-bold text-xs transition-all motion-reduce:transition-none border-2 border-dashed border-amber-400 text-amber-800 hover:bg-amber-50 hover:border-amber-500 disabled:opacity-40 disabled:cursor-not-allowed active:scale-[0.98]"
                    >
                        {hintInfo.loading ? (
                            <><RefreshCw aria-hidden="true" size={14} className="animate-spin motion-reduce:animate-none" /> {_mathT(t, 'math.hint.thinking', 'Thinking...')}</>
                        ) : (
                            <><span aria-hidden="true" className="text-sm">💡</span> {hintInfo.count === 0 ? _mathT(t, 'math.hint.request_first', 'Give me a hint (-25% XP)') : hintInfo.count === 1 ? _mathT(t, 'math.hint.request_second', 'Another hint (-50% XP)') : _mathT(t, 'math.hint.request_final', 'Final hint (-75% XP)')}</>
                        )}
                    </button>
                )}
            </div>
        );
    })()
}
                                                    {checkResult?.verdict === 'error' && !checkResult.checking && (
                                                        <div role="alert" data-math-check-error="" className="rounded-xl border-2 border-red-300 bg-red-50 p-4 text-sm text-red-900">
                                                            <p className="font-bold">{_mathT(t, 'math.check.not_graded', 'Your work has not been graded.')}</p>
                                                            <p>{checkResult.feedback}</p>
                                                            <p>{_mathT(t, 'math.check.answer_saved_retry', 'Your answer is saved. Use the check button above to try again.')}</p>
                                                        </div>
                                                    )}
                                                    {checkResult?.verdict === 'review' && !checkResult.checking && (
                                                      <div data-math-feedback="" data-math-compare="" tabIndex={-1} className="min-w-0 rounded-xl border border-indigo-300 bg-indigo-50 p-3 text-sm text-indigo-950">
                                                        <div role="status" aria-atomic="true">
                                                          <p className="font-bold">{tr('math.review_label', 'For review · no score')}</p>
                                                          <p className="mt-1 leading-relaxed">{checkResult.feedback}</p>
                                                        </div>
                                                        <div className="mt-2 flex flex-wrap items-center gap-2">
                                                          {canHandleResetMathCheck && <button type="button" data-math-revise=""
                                                            onClick={event => {
                                                              requestPracticeFocus(event, pIdx, true);
                                                              handleResetMathCheck(mathResourceId, problem.__viewKey);
                                                            }}
                                                            className="min-h-[44px] rounded-lg border border-indigo-700 bg-white px-3 py-2 font-bold text-indigo-800">
                                                            {tr('math.check.try_another', 'Revise Answer')}
                                                          </button>}
                                                          {renderMathContinue(pIdx)}
                                                        </div>
                                                      </div>
                                                    )}
                                                    {checkResult?.checked && checkResult.verdict !== 'error' && (
                                                        <div data-math-feedback="" tabIndex={-1} className={`rounded-xl border-2 overflow-hidden shadow-sm animate-in motion-reduce:animate-none fade-in slide-in-from-bottom-2 duration-300 ${
                                                            checkResult.verdict === 'correct' ? 'border-green-300 bg-green-50' :
                                                            checkResult.verdict === 'partial' ? 'border-amber-300 bg-amber-50' :
                                                            'border-red-300 bg-red-50'
                                                        }`}>
                                                            <div role="status" aria-live="polite" aria-atomic="true">
                                                                <div className={`px-4 py-3 flex flex-wrap items-center justify-between gap-2 ${
                                                                    checkResult.verdict === 'correct' ? 'bg-green-100' :
                                                                    checkResult.verdict === 'partial' ? 'bg-amber-100' :
                                                                    'bg-red-100'
                                                                }`}>
                                                                    <div className="flex items-center gap-2">
                                                                        <span aria-hidden="true" className="text-xl">
                                                                            {checkResult.verdict === 'correct' ? '✅' : checkResult.verdict === 'partial' ? '🟡' : '❌'}
                                                                        </span>
                                                                        <span className={`font-black text-sm uppercase tracking-wider ${
                                                                            checkResult.verdict === 'correct' ? 'text-green-800' :
                                                                            checkResult.verdict === 'partial' ? 'text-amber-900' :
                                                                            'text-red-800'
                                                                        }`}>
                                                                            {checkResult.verdict === 'correct' ? (t('math.check.verdict_correct') || 'Correct!')
                                                                             : checkResult.verdict === 'partial' ? (t('math.check.verdict_partial') || 'Partially Correct')
                                                                             : (t('math.check.verdict_incorrect') || 'Not Quite Right')}
                                                                        </span>
                                                                    </div>
                                                                    <div className={`max-w-full [overflow-wrap:anywhere] px-3 py-1 rounded-xl text-xs font-black ${
                                                                        checkResult.score >= 80 ? 'bg-green-200 text-green-800' :
                                                                        checkResult.score >= 40 ? 'bg-amber-200 text-amber-800' :
                                                                        'bg-red-200 text-red-800'
                                                                    }`}>
                                                                        {checkResult.score}%
                                                                        {checkResult.hintsUsed > 0 ? ' · ' + _mathT(t, 'math.practice_hints', 'Hints recorded · {count}', { count: checkResult.hintsUsed }) : ''}
                                                                        {checkResult.solutionViewed === true && checkResult.verdict !== 'incorrect' ? ' · ' + _mathT(t, 'math.check.answer_viewed', 'answer viewed') : ''}
                                                                        {checkResult.xpEarned > 0 ? <> · <bdi dir="ltr">{_mathT(t, 'math.check.xp_earned', '+{xp} XP', { xp: checkResult.xpEarned })}</bdi></> : null}
                                                                    </div>
                                                                </div>
                                                                <div className="px-4 py-3">
                                                                    <p className={`text-sm leading-relaxed font-medium ${
                                                                        checkResult.verdict === 'correct' ? 'text-green-800' :
                                                                        checkResult.verdict === 'partial' ? 'text-amber-800' :
                                                                        'text-red-800'
                                                                    }`}>
                                                                        {typeof formatInlineText === 'function' ? formatInlineText(checkResult.feedback, false) : bt(checkResult.feedback)}
                                                                    </p>
                                                                </div>
                                                            </div>
                                                            <div className="px-3 pb-3 flex flex-wrap items-center justify-between gap-2">
                                                                {renderMathContinue(pIdx)}
                                                                <button
                                                                    type="button"
                                                                    data-math-revise=""
                                                                    onClick={event => {
                                                                        requestPracticeFocus(event, pIdx, true);
                                                                        handleResetMathCheck(mathResourceId, problem.__viewKey);
                                                                    }}
                                                                    disabled={!canHandleResetMathCheck}
                                                                    className={`flex min-h-[44px] items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full transition-colors motion-reduce:transition-none disabled:cursor-not-allowed disabled:opacity-50 ${
                                                                        checkResult.verdict === 'correct'
                                                                            ? 'text-green-800 hover:bg-green-100'
                                                                            : 'bg-indigo-700 hover:bg-indigo-800 text-white text-sm justify-center flex-1'
                                                                    }`}
                                                                >
                                                                    <RefreshCw aria-hidden="true" size={12} />
                                                                    {checkResult.verdict === 'correct'
                                                                        ? (t('math.check.try_another') || 'Revise Answer')
                                                                        : (t('math.check.try_again') || 'Try Again')
                                                                    }
                                                                </button>
                                                            </div>
                                                        </div>
                                                    )}
                                                    {(checkResult?.checked || checkResult?.verdict === 'review') && problem.steps && problem.steps.length > 0 && (
                                                        <details data-math-solution-steps="true" className="mt-3 group" onKeyDown={(e) => {
                                                            if (e.key !== 'Escape' || e.defaultPrevented || !e.currentTarget.open || e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229) return;
                                                            e.preventDefault();
                                                            e.stopPropagation();
                                                            e.currentTarget.open = false;
                                                            e.currentTarget.querySelector('summary')?.focus();
                                                        }} onToggle={(e) => {
                                                            if (!e.currentTarget.open || checkResult.xpAwarded) return;
                                                            _markMathSolutionViewed(mathResourceId, problem.__viewKey);
                                                            props.onMathSolutionViewed?.(problem.__viewKey);
                                                        }}>
                                                            <summary className="flex min-h-[44px] items-center gap-2 cursor-pointer select-none px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 hover:from-blue-100 hover:to-indigo-100 transition-all motion-reduce:transition-none">
                                                                <span aria-hidden="true" className="text-sm">📖</span>
                                                                <span className="text-xs font-bold text-blue-800">{t('math.show_solution_steps') || 'Show Solution Steps'}</span>
                                                                {!checkResult.xpAwarded && <span className="text-xs text-blue-800">{_mathT(t, 'math.solution.xp_note', '(shows the answer: XP for this problem drops to the final-hint level)')}</span>}
                                                                <ChevronDown aria-hidden="true" size={14} style={{ marginInlineStart: 'auto' }} className="text-blue-700 group-open:rotate-180 transition-transform motion-reduce:transition-none" />
                                                            </summary>
                                                            <div style={{ paddingInlineStart: '0.5rem', borderInlineStartWidth: '3px', borderInlineStartStyle: 'solid' }} className="mt-2 space-y-2 border-blue-200">
                                                                {problem.steps.map((step, sIdx) => (
                                                                    <div key={sIdx} className="flex gap-3 items-start p-3 bg-white rounded-lg border border-slate-100 shadow-sm animate-in motion-reduce:animate-none fade-in slide-in-from-top-1 duration-200" style={{ animationDelay: `${sIdx * 80}ms` }}>
                                                                        <div className="flex-shrink-0 w-7 h-7 bg-gradient-to-br from-blue-700 to-indigo-700 text-white rounded-full flex items-center justify-center text-xs font-black shadow-sm">
                                                                            {sIdx + 1}
                                                                        </div>
                                                                        <div className="flex-1 min-w-0">
                                                                            <p className="text-sm text-slate-700 font-medium leading-relaxed">{typeof formatInlineText === 'function' ? formatInlineText(step.explanation, false) : bt(step.explanation)}</p>
                                                                            {step.latex && (
                                                                                <div role="region" tabIndex={0} aria-label={tr('math.step_expression_aria', 'Expression for step {n} of problem {p}', { n: sIdx + 1, p: pIdx + 1 })} className="mt-1.5 px-3 py-1.5 bg-slate-50 rounded-md border border-slate-400 text-xs text-indigo-700 overflow-x-auto focus:outline-none focus:ring-2 focus:ring-indigo-300">
                                                                                    <MathSymbol text={step.latex} />
                                                                                </div>
                                                                            )}
                                                                            {step.expression && !step.latex && (
                                                                                <div role="region" tabIndex={0} aria-label={tr('math.step_expression_aria', 'Expression for step {n} of problem {p}', { n: sIdx + 1, p: pIdx + 1 })} className="mt-1.5 max-w-full overflow-x-auto px-3 py-1.5 bg-slate-50 rounded-md border border-slate-400 font-mono text-xs text-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-300">
                                                                                    <MathSymbol text={step.expression} />
                                                                                </div>
                                                                            )}
                                                                        </div>
                                                                    </div>
                                                                ))}
                                                                {problem.answer && (
                                                                    <div className="p-3 bg-green-50 rounded-lg border border-green-200 flex items-center gap-2">
                                                                        <span className="text-sm">✅</span>
                                                                        <span className="text-sm font-bold text-green-800">{_mathT(t, 'math.solution.answer_label', 'Answer:')} <MathSymbol text={problem.answer} /></span>
                                                                        {(mathSubject === 'Geometry' || /volum|prism|cube|dimension|rectangular/i.test(problem.question || problem.title || '')) && (
                                                                            <button type="button" disabled={!canOpenCubeLab} onClick={() => { setShowStemLab(true); setStemLabTab('explore'); setStemLabTool('volume'); setCubeBuilderMode('freeform'); setCubePositions(new Set()); const vol = _mathCubeChallengeVolume(problem.answer); setCubeBuilderChallenge(vol ? {type:'volume', answer: vol, shape:'any'} : null); setCubeBuilderFeedback(null); }} style={{ marginInlineStart: 'auto' }} className="min-h-[44px] text-xs font-bold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-600 rounded-full px-2.5 py-0.5 transition-all motion-reduce:transition-none hover:shadow-sm disabled:cursor-not-allowed disabled:opacity-50">
                                                                                📦 {_mathT(t, 'math.solution.try_with_cubes', 'Try with cubes')}
                                                                            </button>
                                                                        )}
                                                                    </div>
                                                                )}
                                                            </div>
                                                        </details>
                                                    )}
                                                </>
                                            );
                                        })()}
                                        </>
                                        )}
                                    </div>
                                )}
                                {getMathManipulativeResponseAvailability(problem).parts && renderMathContinue(pIdx)}
                            </section>
                        ))}
                        {mathProblems.length === 1 && practiceAI && (
                            <div className="mt-8 flex justify-center pb-4">
                                <button type="button"
                                    onClick={handleGenerateSimilar}
                                    disabled={!canHandleGenerateSimilar || isProcessing} aria-busy={isProcessing}
                                    className="flex min-h-[44px] items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-full font-bold shadow-lg hover:bg-indigo-700 hover:scale-105 transition-all motion-reduce:transition-none disabled:opacity-50 disabled:cursor-not-allowed disabled:scale-100"
                                    data-help-key="math_generate_similar"
                                >
                                    {isProcessing ? <RefreshCw aria-hidden="true" size={18} className="animate-spin motion-reduce:animate-none"/> : <RefreshCw aria-hidden="true" size={18}/>}
                                    {t('math.display.generate_similar') || 'Generate Similar Problem'}
                                </button>
                            </div>
                        )}
                        {isTeacherMode && mathProblems.length > 0 && practiceAI && (
                            <div className="mt-6 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-xl border border-indigo-200 p-3">
                                <div className="flex items-center gap-2 mb-2">
                                    <span aria-hidden="true" className="text-sm">✏️</span>
                                    <span className="text-xs font-bold text-indigo-800">{t('math.edit_with_allobot') || 'Edit with AlloBot'}</span>
                                    <span className="text-xs text-indigo-700 font-medium">{t('math.edit_helper') || 'Ask for changes to these problems'}</span>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    <input
                                        type="text"
                                        value={mathEditInput}
                                        onChange={(e) => { if (mathCrisisAlert) setMathCrisisAlert(''); setMathEditInput(e.target.value); }}
                                        onKeyDown={(e) => {
                                            if (e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229 || e.nativeEvent?.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
                                            if (e.key === 'Escape' && mathEditInput && canSetMathEditInput) {
                                                e.preventDefault();
                                                setMathEditInput('');
                                                if (mathCrisisAlert) setMathCrisisAlert('');
                                                announceMath('Cleared math edit prompt.');
                                                return;
                                            }
                                            if (e.key !== "Enter" || !mathEditInput.trim() || isMathEditingChat || isProcessing || !canHandleMathEdit) return;
                                            e.preventDefault();
                                            var crisis = _mathScreenCrisis(mathEditInput);
                                            if (crisis.blocked) { setMathCrisisAlert(crisis.message); return; }
                                            handleMathEdit(mathEditInput, mathResourceId);
                                        }}
                                        placeholder={tr('math.edit_placeholder_examples', 'e.g. Make these easier, add 2 more division problems, change to a space theme...')}
                                        className="flex-1 min-h-[44px] px-3 py-2 text-sm border border-indigo-200 rounded-lg focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400 outline-none bg-white placeholder-slate-500"
                                        aria-label={t("a11y.edit_math_problems") || "Edit math problems with AlloBot"}
                                        aria-busy={isMathEditingChat || isProcessing}
                                        disabled={!canSetMathEditInput || isMathEditingChat || isProcessing}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => {
                                            var crisis = _mathScreenCrisis(mathEditInput);
                                            if (crisis.blocked) { setMathCrisisAlert(crisis.message); return; }
                                            if (mathCrisisAlert) setMathCrisisAlert('');
                                            handleMathEdit(mathEditInput, mathResourceId);
                                        }}
                                        aria-busy={isMathEditingChat || isProcessing}
                                        disabled={!canHandleMathEdit || !mathEditInput.trim() || isMathEditingChat || isProcessing}
                                        className="min-h-[44px] px-4 py-2 bg-gradient-to-r from-indigo-700 to-purple-700 text-white font-bold text-sm rounded-lg hover:from-indigo-800 hover:to-purple-800 disabled:opacity-40 transition-all motion-reduce:transition-none flex items-center gap-2 shadow-md"
                                    >
                                        {isMathEditingChat ? <><RefreshCw aria-hidden="true" size={14} className="animate-spin motion-reduce:animate-none" /> {tr('math.editing_status', 'Editing...')}</> : tr('math.apply_edit_btn', '✏️ Apply')}
                                    </button>
                                </div>
                                <div className="flex flex-wrap gap-1 mt-2">
                                    {[
                                        { key: 'math.suggest_make_easier', fallback: 'Make easier' },
                                        { key: 'math.suggest_make_harder', fallback: 'Make harder' },
                                        { key: 'math.suggest_add_word_problems', fallback: 'Add word problems' },
                                        { key: 'math.suggest_add_more_problems', fallback: 'Add more problems' },
                                        { key: 'math.suggest_change_theme', fallback: 'Change theme' },
                                        { key: 'math.suggest_simplify_steps', fallback: 'Simplify steps' }
                                    ].map(item => {
                                        const suggestion = tr(item.key, item.fallback);
                                        return (
                                        <button key={item.key} type="button"
                                            onClick={() => { setMathEditInput(suggestion); handleMathEdit(suggestion, mathResourceId); }}
                                            disabled={!canSetMathEditInput || !canHandleMathEdit || isMathEditingChat || isProcessing}
                                            className="min-h-[44px] px-2.5 py-1 text-xs font-bold text-indigo-700 bg-white border border-indigo-600 rounded-full hover:bg-indigo-100 transition-all motion-reduce:transition-none disabled:opacity-40"
                                        >
                                            {suggestion}
                                        </button>
                                        );
                                    })}
                                </div>
                            </div>
                        )}
                    </div>
  );
}
// Shared with KaraokeResourceReadAloud so host-side audio prep speaks Math stems the same way.
MathView.toSpokenText = _mathToSpokenText;
MathView.helpers = {
  mathProblemKey: _mathProblemKey,
  mathEditedLine: _mathEditedLine,
  // Rows can be hidden or share an id. Only accept the live displayed key at this position.
  mathSourceIndex: (resource, resourceId, index, key) => {
    const row = _normalizeMathProblems(resource, resourceId)[index];
    return row && row.__viewKey === String(key) ? row.__sourceIndex : -1;
  },
  mathAuditWork: mathAuditWork,
  mathBuildPortfolioHtml: mathBuildPortfolioHtml
};
