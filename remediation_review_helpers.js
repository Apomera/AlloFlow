(function (rawRoot, factory) {
  'use strict';
  var root = (rawRoot && (typeof rawRoot === 'object' || typeof rawRoot === 'function')) ? rawRoot : null;
  var api = factory(root);
  if (typeof module === 'object' && module !== null && module.exports) module.exports = api;
  if (root) {
    try {
      if (!root.AlloModules || typeof root.AlloModules !== 'object') root.AlloModules = {};
      root.AlloModules.RemediationReview = api;
    } catch (_) {}
  }
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : null), function (root) {
  'use strict';
  var MAX_RECORDS = 100, MAX_REFERENCES = 700;
  var hasOwn = Object.prototype.hasOwnProperty;
  function _rrStr(v) {
    if (v == null || typeof v === 'symbol') return '';
    if (typeof v === 'string') return v;
    if (typeof v === 'number') return Number.isFinite(v) ? String(v) : '';
    if (typeof v === 'boolean') return String(v);
    try { return String(v); } catch (_) { return ''; }
  }
  var reasons = Object.freeze({
    "source-visibility-changed": "The suggestion hid source content from view or assistive technology; the original was retained.",
    "table-semantics-changed": "Existing table headers or associations lost their meaning; the original table was retained.",
    "form-state-changed": "A form value, state, label association, or destination changed; the original form was retained.",
    "math-content-changed": "Mathematical notation or structure changed; the original expression was retained.",
    'no-original': 'The suggestion had no usable source for comparison and was rejected.',
    'empty-output': 'The suggestion was empty; the original content was retained.',
    'no-doc-markers': 'The suggestion did not contain a complete document; the original was retained.',
    'size-shrink': 'The suggestion removed too much document structure; the original was retained.',
    'text-shrink': 'The suggestion omitted too much text; the original was retained.',
    'size-growth-unexpected': 'The suggestion added too much document structure; the original was retained.',
    'text-growth-unexpected': 'The suggestion added too much text; the original was retained.',
    'table-cell-transposition': 'Table values changed position; the original table content was retained.',
    'image-reference-uncheckable': 'The image references could not be verified; the original images were retained.',
    'image-reference-changed': 'Image identity or order changed; the original images were retained.',
    'invalid-json-wrapper': 'The suggestion could not be read as HTML; the original was retained.',
    "table-content-changed": "Table values, cells, or spans changed; the original table was retained.",
    "source-value-changed": "A source number, sign, or unit changed or was added; the original content was retained.",
    "link-destination-changed": "A link destination or link order changed; the original links were retained.",
    "image-association-changed": "An image moved relative to its source content or caption; the original placement was retained.",
    "source-reading-order-changed": "Source wording or reading order changed; the original content was retained.",
    "source-content-added": "The suggestion added unsupported source content; the original was retained.",
    "source-contract-uncheckable": "Source preservation could not be checked; the original content was retained.",
    'content-not-preserved': 'The suggestion did not preserve the document; the original was retained.'
  });
  function count(value) { return Number.isSafeInteger(value) && value >= 0 ? Math.min(value, 1000000) : 0; }
  function records(value) {
    if (!Array.isArray(value)) return [];
    return value.slice(0, MAX_RECORDS).filter(function (r) {
      return r && typeof r === 'object' && !Array.isArray(r)
        && hasOwn.call(r, 'chunkId') && typeof r.chunkId === 'string'
        && /^(?:all|[0-9]{1,8}(?:\.[0-9]{1,8})?)$/.test(r.chunkId)
        && hasOwn.call(r, 'phase') && ['single', 'chunk', 'image-retry', 'half', 'half-assembly', 'assembly'].includes(r.phase)
        && hasOwn.call(r, 'reason') && hasOwn.call(reasons, r.reason);
    }).map(function (r) {
      var item = { chunkId: r.chunkId, phase: r.phase, reason: r.reason };
      if (hasOwn.call(r, 'pass') && Number.isSafeInteger(r.pass) && r.pass >= 1 && r.pass <= 1000000) item.pass = r.pass;
      if (hasOwn.call(r, 'sourceLocation') && typeof r.sourceLocation === 'string' && /^(?:document|(?:table|row|cell|link|figure|control|math):[1-9][0-9]{0,7}(?:\/(?:row|cell):[1-9][0-9]{0,7}){0,2})$/.test(r.sourceLocation)) item.sourceLocation = r.sourceLocation;
      return item;
    });
  }
  function evidence(value) {
    var list = records(value && value.candidateRejections);
    return { candidateRejectionCount: Math.max(count(value && value.candidateRejectionCount), list.length), candidateRejections: list };
  }
  // Each pass callback carries a delta once. Metadata never changes readiness or HTML.
  function mergeEvidence(previous, delta) {
    var a = evidence(previous), b = evidence(delta);
    return { candidateRejectionCount: Math.min(1000000, a.candidateRejectionCount + b.candidateRejectionCount), candidateRejections: a.candidateRejections.concat(b.candidateRejections).slice(0, MAX_RECORDS) };
  }
  function acknowledgments(value) {
    var result = {};
    if (!value || typeof value !== 'object' || Array.isArray(value)) return result;
    Object.keys(value).slice(0, MAX_RECORDS).forEach(function (key) {
      if (/^preservation\|/.test(key) && key.length <= 180 && Number.isSafeInteger(value[key]) && value[key] > 0) result[key] = value[key];
    });
    return result;
  }
  var MAX_ACTION_NOTE_LENGTH = 400;
  var MAX_UNDO_STACK = 50;
  var REVIEW_ACTION_TYPES = Object.freeze(['keep-source', 'correct', 'specialist']);
  var IMPACT_TIERS = Object.freeze({
    1: Object.freeze({
      tier: 1,
      key: 'tier-1',
      label: 'Tier 1: High learner impact',
      shortLabel: 'Tier 1 · High impact',
      description: 'Signed values, negations, units, missing passages, mislabeled form inputs, or unreadable OCR.'
    }),
    2: Object.freeze({
      tier: 2,
      key: 'tier-2',
      label: 'Tier 2: Structure & access',
      shortLabel: 'Tier 2 · Structure',
      description: 'Tables, reading order, alt text, image placement, or links.'
    }),
    3: Object.freeze({
      tier: 3,
      key: 'tier-3',
      label: 'Tier 3: Cosmetic & metadata',
      shortLabel: 'Tier 3 · Cosmetic',
      description: 'Formatting, visual style cues, or non-blocking metadata.'
    })
  });
  var REASON_IMPACT_MAP = Object.freeze({
    'source-value-changed': Object.freeze({ tier: 1, category: 'signed-values-units' }),
    'math-content-changed': Object.freeze({ tier: 1, category: 'signed-values-units' }),
    'form-state-changed': Object.freeze({ tier: 1, category: 'form-inputs' }),
    'text-shrink': Object.freeze({ tier: 1, category: 'missing-passages' }),
    'size-shrink': Object.freeze({ tier: 1, category: 'missing-passages' }),
    'source-visibility-changed': Object.freeze({ tier: 1, category: 'missing-passages' }),
    'empty-output': Object.freeze({ tier: 1, category: 'missing-passages' }),
    'no-original': Object.freeze({ tier: 1, category: 'missing-passages' }),
    'no-doc-markers': Object.freeze({ tier: 1, category: 'missing-passages' }),
    'content-not-preserved': Object.freeze({ tier: 1, category: 'missing-passages' }),
    'source-content-added': Object.freeze({ tier: 1, category: 'missing-passages' }),
    'source-contract-uncheckable': Object.freeze({ tier: 1, category: 'unreadable-source' }),
    'invalid-json-wrapper': Object.freeze({ tier: 1, category: 'unreadable-source' }),
    'table-cell-transposition': Object.freeze({ tier: 2, category: 'tables' }),
    'table-content-changed': Object.freeze({ tier: 2, category: 'tables' }),
    'table-semantics-changed': Object.freeze({ tier: 2, category: 'tables' }),
    'source-reading-order-changed': Object.freeze({ tier: 2, category: 'reading-order' }),
    'image-association-changed': Object.freeze({ tier: 2, category: 'alt-text-images' }),
    'image-reference-changed': Object.freeze({ tier: 2, category: 'alt-text-images' }),
    'image-reference-uncheckable': Object.freeze({ tier: 2, category: 'alt-text-images' }),
    'link-destination-changed': Object.freeze({ tier: 2, category: 'links' }),
    'size-growth-unexpected': Object.freeze({ tier: 3, category: 'cosmetic-metadata' }),
    'text-growth-unexpected': Object.freeze({ tier: 3, category: 'cosmetic-metadata' })
  });
  function classifyImpactTier(item) {
    var obj = (item && typeof item === 'object') ? item : { reason: _rrStr(item) };
    var reason = _rrStr(obj.reason).trim();
    if (reason && hasOwn.call(REASON_IMPACT_MAP, reason)) {
      var mapped = REASON_IMPACT_MAP[reason];
      var meta = IMPACT_TIERS[mapped.tier];
      return { tier: meta.tier, key: meta.key, label: meta.label, shortLabel: meta.shortLabel, category: mapped.category };
    }
    var fingerprint = [obj.reason, obj.kind, obj.id, obj.ruleId, obj.category, obj.description].map(_rrStr).join(' ').toLowerCase();
    var tier = 3;
    var category = 'cosmetic-metadata';
    if (/\b(?:numeric|signed|negat\w*|unit\w*|math\w*|formula\w*|equation\w*|changed-numbers)\b/.test(fingerprint)) {
      tier = 1; category = 'signed-values-units';
    } else if (/\b(?:coverage|missing[_ -]?words?|missing[_ -]?passages?|omitted|dropped|visibility|hidden|content_coverage)\b/.test(fingerprint)) {
      tier = 1; category = 'missing-passages';
    } else if (/\b(?:formfields?|fillable|form[_ -]?(?:label|input|control|state)|input[_ -]?label|select-name|aria-input|mislabeled)\b/.test(fingerprint)) {
      tier = 1; category = 'form-inputs';
    } else if (/\b(?:ocr\w*|lowocr\w*|scan-corrections|unreadable|garbled)\b/.test(fingerprint)) {
      tier = 1; category = 'unreadable-ocr';
    } else if (/\b(?:table\w*|colspan|rowspan|table_headers|caption)\b/.test(fingerprint)) {
      tier = 2; category = 'tables';
    } else if (/\b(?:reading[_ -]?order|sourcereadingorder\w*|meaningful[_ -]?sequence|tab[_ -]?order)\b/.test(fingerprint)) {
      tier = 2; category = 'reading-order';
    } else if (/\b(?:alt[_ -]?text|altquality|alt-quality|image-alt|media_alt\w*|imagepairing|image-description|picture-placement|image|figure|chart)\b/.test(fingerprint)) {
      tier = 2; category = 'alt-text-images';
    } else if (/\b(?:link[_ -]?(?:text|purpose|destination)|download_keyboard)\b/.test(fingerprint)) {
      tier = 2; category = 'links';
    }
    var tierMeta = IMPACT_TIERS[tier];
    return { tier: tierMeta.tier, key: tierMeta.key, label: tierMeta.label, shortLabel: tierMeta.shortLabel, category: category };
  }
  function sortByImpact(items) {
    if (!Array.isArray(items)) return [];
    return items.map(function (item, idx) {
      var impact = classifyImpactTier(item);
      return { item: item, tier: impact.tier, idx: idx };
    }).sort(function (a, b) {
      return (a.tier - b.tier) || (a.idx - b.idx);
    }).map(function (entry) { return entry.item; });
  }
  function normalizeReviewDecisions(value) {
    var result = {};
    if (!value || typeof value !== 'object' || Array.isArray(value)) return result;
    Object.keys(value).slice(0, MAX_RECORDS).forEach(function (key) {
      if (!/^preservation\|/.test(key) || key.length > 180) return;
      var raw = value[key];
      if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return;
      var action = _rrStr(raw.action).trim();
      if (REVIEW_ACTION_TYPES.indexOf(action) === -1) return;
      var note = _rrStr(raw.note).replace(/\s+/g, ' ').trim().slice(0, MAX_ACTION_NOTE_LENGTH);
      var at = (Number.isSafeInteger(raw.at) && raw.at > 0) ? raw.at : 0;
      var entry = { action: action, note: note, at: at };
      if (Number.isSafeInteger(raw.impactTier) && raw.impactTier >= 1 && raw.impactTier <= 3) entry.impactTier = raw.impactTier;
      result[key] = entry;
    });
    return result;
  }
  function createReviewActionState(initialDecisions) {
    return { decisions: normalizeReviewDecisions(initialDecisions), undoStack: [] };
  }
  function applyReviewAction(state, key, action, options) {
    var safeKey = _rrStr(key);
    var safeAction = _rrStr(action).trim();
    var opts = (options && typeof options === 'object') ? options : {};
    var prevDecisions = normalizeReviewDecisions(state && state.decisions);
    var prevStack = (state && Array.isArray(state.undoStack)) ? state.undoStack.slice(-MAX_UNDO_STACK) : [];
    var safeState = { decisions: prevDecisions, undoStack: prevStack };
    if (!/^preservation\|/.test(safeKey) || safeKey.length > 180) {
      return { ok: false, error: 'Invalid review item key.', state: safeState };
    }
    if (safeAction !== 'clear' && REVIEW_ACTION_TYPES.indexOf(safeAction) === -1) {
      return { ok: false, error: 'Unsupported review action.', state: safeState };
    }
    var rawNote = opts.note != null ? opts.note : (opts.correction != null ? opts.correction : '');
    var note = _rrStr(rawNote).replace(/\s+/g, ' ').trim().slice(0, MAX_ACTION_NOTE_LENGTH);
    if (safeAction === 'correct' && !note && !opts.allowEmptyNote) {
      return { ok: false, error: 'Enter a correction value or note before saving.', state: safeState };
    }
    var now = (Number.isSafeInteger(opts.at) && opts.at > 0) ? opts.at : Date.now();
    var prevDecision = hasOwn.call(prevDecisions, safeKey) ? Object.assign({}, prevDecisions[safeKey]) : null;
    var nextDecisions = Object.assign({}, prevDecisions);
    var nextDecision = null;
    if (safeAction === 'clear') {
      delete nextDecisions[safeKey];
    } else {
      nextDecision = { action: safeAction, note: note, at: now };
      if (Number.isSafeInteger(opts.impactTier) && opts.impactTier >= 1 && opts.impactTier <= 3) {
        nextDecision.impactTier = opts.impactTier;
      }
      nextDecisions[safeKey] = nextDecision;
    }
    var nextStack = prevStack.concat([{
      key: safeKey,
      previousDecision: prevDecision,
      nextDecision: nextDecision ? Object.assign({}, nextDecision) : null,
      at: now
    }]).slice(-MAX_UNDO_STACK);
    return {
      ok: true,
      decision: nextDecision,
      state: { decisions: nextDecisions, undoStack: nextStack }
    };
  }
  function undoReviewAction(state) {
    var prevDecisions = normalizeReviewDecisions(state && state.decisions);
    var prevStack = (state && Array.isArray(state.undoStack)) ? state.undoStack.slice(-MAX_UNDO_STACK) : [];
    if (!prevStack.length) {
      return { ok: false, undone: null, state: { decisions: prevDecisions, undoStack: [] } };
    }
    var entry = prevStack[prevStack.length - 1];
    var remaining = prevStack.slice(0, -1);
    var nextDecisions = Object.assign({}, prevDecisions);
    if (entry && entry.key && /^preservation\|/.test(entry.key)) {
      if (entry.previousDecision) {
        nextDecisions[entry.key] = Object.assign({}, entry.previousDecision);
      } else {
        delete nextDecisions[entry.key];
      }
    }
    return {
      ok: true,
      undone: entry,
      state: { decisions: nextDecisions, undoStack: remaining }
    };
  }
  function summarizeReviewQueue(items, decisions, reviewed) {
    var list = Array.isArray(items) ? items : [];
    var safeDecisions = normalizeReviewDecisions(decisions);
    var safeReviewed = (reviewed && typeof reviewed === 'object' && !Array.isArray(reviewed)) ? reviewed : null;
    var summary = {
      total: list.length,
      pending: 0,
      resolved: 0,
      acknowledged: 0,
      keepSource: 0,
      corrected: 0,
      specialist: 0,
      byTier: { 1: 0, 2: 0, 3: 0 },
      pendingByTier: { 1: 0, 2: 0, 3: 0 }
    };
    list.forEach(function (item) {
      if (!item || typeof item !== 'object') return;
      var tier = Number.isSafeInteger(item.impactTier) && item.impactTier >= 1 && item.impactTier <= 3
        ? item.impactTier
        : classifyImpactTier(item).tier;
      summary.byTier[tier] += 1;
      var key = _rrStr(item.key);
      var decision = (key && hasOwn.call(safeDecisions, key)) ? safeDecisions[key] : (item.decision || null);
      var acked = !!(item.reviewed || (safeReviewed && key && hasOwn.call(safeReviewed, key) && safeReviewed[key]));
      if (acked) summary.acknowledged += 1;
      if (decision && decision.action === 'keep-source') summary.keepSource += 1;
      else if (decision && decision.action === 'correct') summary.corrected += 1;
      else if (decision && decision.action === 'specialist') summary.specialist += 1;
      if (acked || (decision && REVIEW_ACTION_TYPES.indexOf(decision.action) !== -1)) {
        summary.resolved += 1;
      } else {
        summary.pending += 1;
        summary.pendingByTier[tier] += 1;
      }
    });
    return summary;
  }
  function reviewItems(value, reviewed, decisions) {
    var safeReviewed = reviewed && typeof reviewed === 'object' && !Array.isArray(reviewed) ? reviewed : null;
    var safeDecisions = normalizeReviewDecisions(decisions || (value && value.preservationReviewDecisions));
    return records(value && value.candidateRejections).map(function (r, index) {
      var key = ['preservation', index, r.pass, r.chunkId, r.phase, r.reason].join('|');
      var impact = classifyImpactTier(r);
      var decision = hasOwn.call(safeDecisions, key) ? safeDecisions[key] : null;
      return Object.assign({}, r, {
        key: key,
        sourceIndex: index,
        reviewed: !!(safeReviewed && hasOwn.call(safeReviewed, key) && safeReviewed[key]),
        decision: decision,
        impactTier: impact.tier,
        impactKey: impact.key,
        impactLabel: impact.label,
        impactShortLabel: impact.shortLabel,
        impactCategory: impact.category,
        description: reasons[r.reason] || reasons['content-not-preserved'],
        locationLabel: r.sourceLocation ? 'Location in the input for this attempt: ' + r.sourceLocation.replace(/:/g, ' ').replace(/\//g, ', ') + '.' : '',
        referenceKind: /table/i.test(r.reason) ? 'table' : /image|asset|placeholder/i.test(r.reason) ? 'figure' : null
      });
    }).sort(function (a, b) {
      return (a.impactTier - b.impactTier) || (a.sourceIndex - b.sourceIndex);
    });
  }
  var LEARNER_TASKS = Object.freeze([
    Object.freeze({ id: 'read', label: 'Read', shortHint: 'Screen reader, browser, e-reader, or large print' }),
    Object.freeze({ id: 'fill', label: 'Fill', shortHint: 'Type, check, or select answers in a form or worksheet' }),
    Object.freeze({ id: 'edit', label: 'Edit', shortHint: 'Revise, annotate, or adapt in Word, Docs, or LibreOffice' }),
    Object.freeze({ id: 'listen', label: 'Listen', shortHint: 'Audio narration, read-along ebook, or spoken study' }),
    Object.freeze({ id: 'print-aligned', label: 'Print-aligned', shortHint: 'Keep page numbers and layout aligned with a printed packet' })
  ]);
  function analyzeDocumentForLearnerTask(result, options) {
    var opts = (options && typeof options === 'object') ? options : {};
    var res = (result && typeof result === 'object') ? result : {};
    var html = _rrStr(opts.html != null ? opts.html : res.accessibleHtml);
    var strippedText = html
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    var textWordCount = strippedText ? strippedText.split(' ').length : 0;
    var inputMatches = html.match(/<(?:input|textarea|select)\b[^>]*>/gi) || [];
    var interactiveInputCount = inputMatches.filter(function (tag) {
      return !/\btype\s*=\s*(?:"hidden"|'hidden'|hidden\b)/i.test(tag);
    }).length;
    var imgMatches = html.match(/<img\b[^>]*>/gi) || [];
    var imageCount = Math.max(count(res.imageCount), imgMatches.length);
    var missingAltCount = imgMatches.filter(function (tag) {
      if (/\brole\s*=\s*(?:"(?:presentation|none)"|'(?:presentation|none)')/i.test(tag)) return false;
      var altMatch = tag.match(/\balt\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
      if (!altMatch) return true;
      var altText = (altMatch[1] != null ? altMatch[1] : (altMatch[2] || '')).trim();
      return altText.length === 0;
    }).length;
    var fidelityNotes = Array.isArray(res.fidelityNotes) ? res.fidelityNotes : [];
    var rejections = Array.isArray(res.candidateRejections) ? res.candidateRejections : [];
    var hasFormFieldLoss = !!(opts.sourceHadFormFields && interactiveInputCount === 0)
      || fidelityNotes.some(function (n) { return n && n.kind === 'formFields'; })
      || rejections.some(function (r) { return r && r.reason === 'form-state-changed'; });
    var hasNativePdfFormFields = !!(opts.hasNativePdfFormFields || res.hasFormFields || res.fillableFormPreserved);
    var hasInteractiveHtmlControls = interactiveInputCount > 0;
    var hasMath = /<math\b|class\s*=\s*["'][^"']*\b(?:katex|mathjax|math|equation|formula)\b|\\\(|\\\[|\$\$|[≤≥≠±√∑∫π÷×]/.test(html)
      || /(?:^|[\s(])-?\d+(?:\.\d+)?\s*[°%](?:[CFK])?(?=[\s.,;)]|$)/.test(strippedText)
      || /\b\d+\s*\/\s*\d+\b/.test(strippedText);
    var hasUnverifiedMath = !!(opts.hasUnverifiedMath || (hasMath && (
      res.afterScoreVerified === false
      || rejections.some(function (r) { return r && (r.reason === 'math-content-changed' || r.reason === 'source-value-changed'); })
      || fidelityNotes.some(function (n) { return n && n.kind === 'numeric'; })
    )));
    var hasTables = /<table\b/i.test(html);
    var hasComplexTables = hasTables && /\b(?:colspan|rowspan|headers)\s*=/i.test(html);
    var imageHeavy = !!(opts.imageHeavy || imageCount >= 3 || (imageCount >= 1 && textWordCount > 0 && textWordCount < imageCount * 40));
    var hasExecutableActiveContent = !!(opts.hasExecutableActiveContent
      || fidelityNotes.some(function (n) { return n && n.kind === 'activeContent'; }));
    var inputIsPdf = opts.inputIsPdf !== false;
    var brailleHasOmissions = !!opts.brailleHasOmissions;
    var hasDerivatives = !!(opts.hasDerivatives || res._translation || res._plainLanguage);
    var taggedPdfWithheld = !!opts.taggedPdfWithheld;
    return {
      inputIsPdf: inputIsPdf,
      interactiveInputCount: interactiveInputCount,
      hasInteractiveHtmlControls: hasInteractiveHtmlControls,
      hasNativePdfFormFields: hasNativePdfFormFields,
      hasFormFieldLoss: hasFormFieldLoss,
      imageCount: imageCount,
      missingAltCount: missingAltCount,
      imageHeavy: imageHeavy,
      hasMath: hasMath,
      hasUnverifiedMath: hasUnverifiedMath,
      hasTables: hasTables,
      hasComplexTables: hasComplexTables,
      hasExecutableActiveContent: hasExecutableActiveContent,
      brailleHasOmissions: brailleHasOmissions,
      hasDerivatives: hasDerivatives,
      taggedPdfWithheld: taggedPdfWithheld
    };
  }
  function evaluateLearnerTask(taskId, resultOrContext, maybeOptions) {
    var normalizedTask = _rrStr(taskId).trim().toLowerCase();
    var taskMeta = LEARNER_TASKS.find(function (t) { return t.id === normalizedTask; }) || LEARNER_TASKS[0];
    var result = resultOrContext;
    var options = maybeOptions;
    if (resultOrContext && typeof resultOrContext === 'object' && !maybeOptions
        && (hasOwn.call(resultOrContext, 'result') || hasOwn.call(resultOrContext, 'html') || hasOwn.call(resultOrContext, 'inputIsPdf'))) {
      result = resultOrContext.result || resultOrContext;
      options = resultOrContext;
    }
    var signals = analyzeDocumentForLearnerTask(result, options);
    var recommendedFormats = [];
    var staticOrLossFormats = [];
    var warnings = [];
    var summary = '';
    if (taskMeta.id === 'read') {
      summary = 'Prioritize reflowable, screen-reader-ready formats with headings, reading order, and zoom support.';
      recommendedFormats = [
        { id: 'html', label: 'Tagged HTML', primary: true, reason: 'Preserves headings, tables, math, language tags, and reader controls in any browser.' },
        { id: 'epub', label: 'EPUB 3', primary: true, reason: 'Reflows cleanly for large print, e-readers, and mobile reading apps.' },
        { id: 'daisy', label: 'DAISY 3', primary: false, reason: 'Full-text talking book for dedicated assistive reading systems.' },
        { id: 'tagged-pdf', label: 'Tagged PDF', primary: false, reason: 'Best when readers also need fixed pagination alongside tags.' }
      ];
      staticOrLossFormats = [
        { id: 'plain-text', label: 'Plain Text (.txt)', lossReason: 'Removes heading hierarchy, table header links, alt text, and math structure.' },
        { id: 'braille', label: 'Grade-1 Braille (BRF)', lossReason: 'Plain ASCII braille strips visual formatting and may omit non-Latin scripts.' }
      ];
      if (signals.hasFormFieldLoss || signals.hasInteractiveHtmlControls || signals.hasNativePdfFormFields) {
        warnings.push({
          code: 'read-forms-static',
          severity: 'info',
          message: 'Interactive form controls become static in EPUB 3, DAISY 3, and Plain Text. Switch to Fill if students need to type answers.'
        });
      }
      if (signals.brailleHasOmissions) {
        warnings.push({
          code: 'read-braille-omissions',
          severity: 'warning',
          message: 'Grade-1 BRF omits non-Latin characters in this document (-REVIEW.brf). Share Tagged HTML, EPUB 3, or Word (.docx) to keep all scripts.'
        });
      }
      if (signals.hasComplexTables || signals.hasMath) {
        warnings.push({
          code: 'read-plain-text-structure-loss',
          severity: 'info',
          message: 'Plain Text strips complex table headers and mathematical notation. Prefer Tagged HTML or EPUB 3 for full structure.'
        });
      }
    } else if (taskMeta.id === 'fill') {
      summary = 'Preserve keyboard-accessible inputs, labels, and answer entry; avoid flattened read-only exports.';
      if (signals.hasInteractiveHtmlControls) {
        recommendedFormats.push({ id: 'html', label: 'Tagged HTML (interactive controls)', primary: true, reason: 'Keeps labeled form inputs, checkboxes, and keyboard tab order intact.' });
      }
      recommendedFormats.push({ id: 'docx', label: 'Accessible Word (.docx)', primary: !signals.hasInteractiveHtmlControls, reason: 'Allows learners to type answers directly using Word, Google Docs, or assistive tech.' });
      if (signals.inputIsPdf && signals.hasNativePdfFormFields && !signals.hasExecutableActiveContent) {
        recommendedFormats.push({ id: 'tagged-pdf', label: 'Original fillable PDF (verified)', primary: false, reason: 'Retains native PDF form widgets when verified with accessible labels (/TU).' });
      }
      staticOrLossFormats = [
        { id: 'typeset-pdf', label: 'Typeset / Flattened PDF', lossReason: 'Static reading layout — interactive inputs cannot be typed into.' },
        { id: 'epub', label: 'EPUB 3 / DAISY 3', lossReason: 'Reading-only packages that do not support typing or saving worksheet answers.' },
        { id: 'audio', label: 'Audio Narration / Plain Text / BRF', lossReason: 'Non-interactive formats — learners cannot enter or submit responses.' }
      ];
      if (!signals.hasInteractiveHtmlControls && !signals.hasNativePdfFormFields) {
        warnings.push({
          code: 'fill-no-form-fields',
          severity: 'high',
          message: 'Static/interactive loss: This document has no active fillable form fields in the current HTML or PDF export (flattened copy). Use Word (.docx) so learners can type answers, or add accessible labeled form fields before sharing for Fill.'
        });
      }
      if (signals.hasFormFieldLoss) {
        warnings.push({
          code: 'fill-form-fields-flattened',
          severity: 'high',
          message: 'Static/interactive loss: Fillable form controls from the source became static in the reading copy. Offer an accessible fillable form or Word (.docx) alongside Tagged HTML.'
        });
      }
      if (signals.hasExecutableActiveContent) {
        warnings.push({
          code: 'fill-active-content-blocked',
          severity: 'warning',
          message: 'Original-layout fillable PDF export is disabled because the source contains executable scripts/actions. Use Word (.docx) or clean interactive HTML instead.'
        });
      }
    } else if (taskMeta.id === 'edit') {
      summary = 'Export to an editable document format that preserves heading styles, lists, tables, and alt text.';
      recommendedFormats = [
        { id: 'docx', label: 'Accessible Word (.docx)', primary: true, reason: 'Preserves real heading styles, alt text, table headers, and lists for editing in Word or Google Docs.' },
        { id: 'odt', label: 'ODT (LibreOffice / Google Docs)', primary: true, reason: 'Open editable format with native heading and table structure.' },
        { id: 'markdown', label: 'Markdown (.md)', primary: false, reason: 'Lightweight plain-text editing for wikis and LMS pages.' },
        { id: 'html', label: 'Tagged HTML', primary: false, reason: 'Editable source markup with full semantic fidelity.' }
      ];
      staticOrLossFormats = [
        { id: 'tagged-pdf', label: 'Tagged PDF', lossReason: 'Read-only layout; editing PDFs often breaks structure tags and reading order.' },
        { id: 'epub', label: 'EPUB 3 / DAISY 3 / Audio', lossReason: 'Packaged reading/listening outputs that are not meant for direct editing.' }
      ];
      if (signals.hasMath) {
        warnings.push({
          code: 'edit-math-check',
          severity: 'warning',
          message: 'Math notation is present. Spot-check equations, signs, and units after opening in Word, Google Docs, or LibreOffice.'
        });
      }
      if (signals.hasComplexTables) {
        warnings.push({
          code: 'edit-complex-tables',
          severity: 'info',
          message: 'Markdown (.md) and Plain Text flatten merged table cells and row/column headers. Use Word (.docx) or ODT to keep table structure while editing.'
        });
      }
    } else if (taskMeta.id === 'listen') {
      summary = 'Use spoken narration or synced read-along formats, and verify non-text visuals and math read clearly aloud.';
      recommendedFormats = [
        { id: 'audio-sr', label: 'Audio (screen-reader style)', primary: true, reason: 'Announces headings, lists, tables, and image descriptions aloud.' },
        { id: 'epub-mo', label: 'Read-along EPUB 3 (synced audio)', primary: true, reason: 'Highlights text while speaking so listeners can follow along and navigate.' },
        { id: 'daisy', label: 'DAISY 3', primary: false, reason: 'Structured talking book for assistive audio players.' },
        { id: 'audio', label: 'Audio narration (standard)', primary: false, reason: 'Natural voice read-aloud for straightforward prose.' }
      ];
      staticOrLossFormats = [
        { id: 'audio-static', label: 'MP3/WAV Audio only', lossReason: 'Static audio stream — learners cannot fill inputs, copy text, or inspect unlabelled diagrams without a companion copy.' },
        { id: 'braille', label: 'Braille (BRF)', lossReason: 'Tactile text format, not audio.' }
      ];
      if (signals.imageHeavy || signals.missingAltCount > 0) {
        warnings.push({
          code: 'listen-image-heavy',
          severity: signals.missingAltCount > 0 ? 'high' : 'warning',
          message: signals.missingAltCount > 0
            ? ('Listening loss: ' + signals.missingAltCount + ' image(s) lack descriptive alt text and will be silent or unclear in audio. Add image descriptions before exporting audio.')
            : ('Listening warning: This document is image-heavy (' + signals.imageCount + ' images/charts). Audio listeners lose visual layout and chart data unless descriptions and captions carry the full meaning.')
        });
      }
      if (signals.hasUnverifiedMath || signals.hasMath) {
        warnings.push({
          code: 'listen-unverified-math',
          severity: signals.hasUnverifiedMath ? 'high' : 'warning',
          message: signals.hasUnverifiedMath
            ? 'Listening warning (unverified math): Mathematical expressions, fractions, or signed values have not been fully verified and may be spoken ambiguously in audio. Review math values and pair audio with Tagged HTML.'
            : 'Listening note (math notation): Verify that fractions, units, and negative signs read unambiguously aloud, or pair audio with Tagged HTML.'
        });
      }
      if (signals.hasTables) {
        warnings.push({
          code: 'listen-tables-repeat-headers',
          severity: 'info',
          message: 'Tables detected: turn on "Repeat table row & column headers" before generating screen-reader-style audio so cell context is spoken clearly.'
        });
      }
    } else {
      summary = 'Keep visual pagination and page references aligned with a printed classroom packet while pairing an accessible companion copy.';
      if (signals.inputIsPdf && !signals.hasExecutableActiveContent) {
        recommendedFormats = [
          { id: 'tagged-pdf', label: 'Tagged PDF (original layout)', primary: true, reason: 'Preserves the original visual pages and page numbers while injecting accessibility tags.' },
          { id: 'html', label: 'Tagged HTML (companion copy)', primary: false, reason: 'Provides reflow, zoom, and custom colors alongside the fixed-page packet.' }
        ];
      } else {
        recommendedFormats = [
          { id: 'tagged-pdf', label: signals.inputIsPdf ? 'Clean Tagged PDF (regenerated layout)' : 'Tagged PDF (generated layout)', primary: true, reason: 'Produces a printable tagged PDF, though pagination is regenerated.' },
          { id: 'html', label: 'Tagged HTML (companion copy)', primary: false, reason: 'Best accessible companion for screen-reader and large-print users.' }
        ];
      }
      staticOrLossFormats = [
        { id: 'reflowable', label: 'Tagged HTML / Word (.docx) / EPUB 3 / Plain Text', lossReason: 'Reflowable formats change line breaks and page numbers, so they will not match printed packet page citations.' }
      ];
      if (!signals.inputIsPdf) {
        warnings.push({
          code: 'print-no-original-pdf',
          severity: 'warning',
          message: 'Print-alignment loss: Office inputs have no original PDF page layer. Generated Tagged PDF uses a clean reflowed layout whose page numbers may differ from a printed packet.'
        });
      }
      if (signals.hasExecutableActiveContent) {
        warnings.push({
          code: 'print-clean-rebuild-reflows',
          severity: 'warning',
          message: 'Print-alignment loss: Original PDF contains executable scripts/actions. The recommended Clean Tagged PDF regenerates pages and will not preserve exact print pagination.'
        });
      }
      if (signals.taggedPdfWithheld) {
        warnings.push({
          code: 'print-tagged-pdf-withheld',
          severity: 'high',
          message: 'Tagged PDF is currently held by verification or fidelity checks. Resolve flagged review items before distributing as a print-aligned copy.'
        });
      }
    }
    var derivativeNote = signals.hasDerivatives
      ? 'Keep translated or plain-language copies as separately named derivatives linked to the faithful accessible version.'
      : null;
    return {
      taskId: taskMeta.id,
      label: taskMeta.label,
      summary: summary,
      recommendedFormats: recommendedFormats,
      staticOrLossFormats: staticOrLossFormats,
      warnings: warnings,
      derivativeNote: derivativeNote,
      signals: signals
    };
  }
  function text(value) { return _rrStr(value).normalize('NFKC').replace(/\s+/g, ' ').trim(); }
  function documentFor(html, options) {
    var Parser = (options && options.DOMParser) || (root && root.DOMParser);
    if (!Parser) throw new Error('Document references need an HTML parser.');
    return new Parser().parseFromString(_rrStr(html), 'text/html');
  }
  async function hash(value, options) {
    var str = _rrStr(value);
    if (options && typeof options.digest === 'function') return options.digest(str);
    var subtle = root && root.crypto && root.crypto.subtle;
    if (!subtle) throw new Error('Document references need SHA-256 support.');
    var Encoder = (root && root.TextEncoder) || (typeof globalThis !== 'undefined' && globalThis.TextEncoder);
    if (typeof Encoder !== 'function') throw new Error('Document references need SHA-256 support.');
    var bytes = await subtle.digest('SHA-256', new Encoder().encode(str));
    return Array.from(new Uint8Array(bytes)).map(function (b) { return b.toString(16).padStart(2, '0'); }).join('');
  }
  function ownedRows(table) { return Array.from(table.querySelectorAll('tr')).filter(function (row) { return row.closest('table') === table; }); }
  // This sidecar identifies source elements. It is not accessibility or fidelity proof.
  // No IDs/attributes are injected into the document being verified.
  async function inventory(doc, options) {
    var refs = [], tables = Array.from(doc.querySelectorAll('table')).slice(0, 100), images = Array.from(doc.querySelectorAll('img')).slice(0, 200);
    // Deduplicate identical payloads (e.g. repeated empty/numeric cells) and run
    // WebCrypto SHA-256 digests concurrently instead of 700+ serial round-trips.
    var hashCache = new Map();
    var hashCached = function (payload) {
      var key = String(payload);
      if (hashCache.has(key)) return hashCache.get(key);
      var p = hash(key, options);
      hashCache.set(key, p);
      return p;
    };
    var pending = [];
    for (var ti = 0; ti < tables.length && pending.length < MAX_REFERENCES; ti++) {
      var table = tables[ti], rows = ownedRows(table), cellData = [];
      rows.forEach(function (row, ri) {
        Array.from(row.children).filter(function (cell) { return /^(TD|TH)$/.test(cell.tagName); }).forEach(function (cell, ci) {
          cellData.push({ node: cell, row: ri, column: ci, value: text(cell.textContent), rowSpan: cell.rowSpan || 1, colSpan: cell.colSpan || 1 });
        });
      });
      var tableFpPromise = hashCached(JSON.stringify(cellData.map(function (cell) { return [cell.row, cell.column, cell.value, cell.rowSpan, cell.colSpan]; })));
      var caption = Array.from(table.children).find(function (child) { return child.tagName === 'CAPTION'; });
      pending.push({ kind: 'table', table: ti, fpPromise: tableFpPromise, label: 'Table ' + (ti + 1) + (caption ? ': ' + text(caption.textContent).slice(0, 120) : ''), node: table });
      for (var ci = 0; ci < cellData.length && pending.length < MAX_REFERENCES; ci++) {
        var cell = cellData[ci];
        pending.push({ kind: 'cell', table: ti, row: cell.row, column: cell.column, tableFpPromise: tableFpPromise,
          fpPromise: hashCached(JSON.stringify([cell.value, cell.rowSpan, cell.colSpan])),
          label: 'Table ' + (ti + 1) + ', row ' + (cell.row + 1) + ', cell ' + (cell.column + 1), node: cell.node });
      }
    }
    for (var ii = 0; ii < images.length && pending.length < MAX_REFERENCES; ii++) {
      var img = images[ii];
      pending.push({ kind: 'figure', index: ii, fpPromise: hashCached(JSON.stringify([img.getAttribute('src') || '', img.getAttribute('srcset') || ''])),
        label: 'Image ' + (ii + 1) + (img.getAttribute('alt') ? ': ' + text(img.getAttribute('alt')).slice(0, 120) : ''), node: img });
    }
    refs = await Promise.all(pending.map(async function (entry) {
      if (entry.kind === 'cell') {
        var pair = await Promise.all([entry.tableFpPromise, entry.fpPromise]);
        return { kind: 'cell', table: entry.table, row: entry.row, column: entry.column, tableFingerprint: pair[0], fingerprint: pair[1], label: entry.label, node: entry.node };
      }
      var fp = await entry.fpPromise;
      if (entry.kind === 'table') return { kind: 'table', table: entry.table, fingerprint: fp, label: entry.label, node: entry.node };
      return { kind: 'figure', index: entry.index, fingerprint: fp, label: entry.label, node: entry.node };
    }));
    var signature = await hash(JSON.stringify([text(doc.body && doc.body.textContent), refs.map(function (ref) { return [ref.kind, ref.fingerprint]; })]), options);
    return { refs: refs, signature: signature, truncated: refs.length >= MAX_REFERENCES || doc.querySelectorAll('table').length > tables.length || doc.querySelectorAll('img').length > images.length };
  }
  async function createSourceModel(html, options) {
    try {
      var doc = documentFor(html, options), inv = await inventory(doc, options), sourceDigest = await hash(_rrStr(html), options);
      return { version: 1, sourceDigest: sourceDigest, signature: inv.signature, truncated: inv.truncated,
        references: inv.refs.map(function (ref, index) {
          var result = Object.assign({}, ref, { id: 'src-' + sourceDigest.slice(0, 16) + '-' + (index + 1) });
          delete result.node;
          return result;
        }) };
    } catch (_) { return null; }
  }
  function normalizeSourceModel(value) {
    if (!value || typeof value !== 'object' || Array.isArray(value) || value.version !== 1 || typeof value.sourceDigest !== 'string' || !/^[a-f0-9]{64}$/.test(value.sourceDigest) || typeof value.signature !== 'string' || !/^[a-f0-9]{64}$/.test(value.signature) || !Array.isArray(value.references)) return null;
    var ids = new Set(), refs = [];
    for (var raw of value.references.slice(0, MAX_REFERENCES)) {
      if (!raw || typeof raw !== 'object' || Array.isArray(raw) || !['table', 'cell', 'figure'].includes(raw.kind) || typeof raw.id !== 'string' || !new RegExp('^src-' + value.sourceDigest.slice(0, 16) + '-[1-9][0-9]{0,3}$').test(raw.id) || ids.has(raw.id) || typeof raw.fingerprint !== 'string' || !/^[a-f0-9]{64}$/.test(raw.fingerprint)) return null;
      var ref = { id: raw.id, kind: raw.kind, fingerprint: raw.fingerprint, label: _rrStr(raw.label).slice(0, 160) };
      var keys = raw.kind === 'figure' ? ['index'] : raw.kind === 'cell' ? ['table', 'row', 'column'] : ['table'];
      for (var key of keys) { if (!Number.isSafeInteger(raw[key]) || raw[key] < 0 || raw[key] > 100000) return null; ref[key] = raw[key]; }
      if (raw.kind === 'cell') { if (typeof raw.tableFingerprint !== 'string' || !/^[a-f0-9]{64}$/.test(raw.tableFingerprint)) return null; ref.tableFingerprint = raw.tableFingerprint; }
      ids.add(ref.id); refs.push(ref);
    }
    return { version: 1, sourceDigest: value.sourceDigest, signature: value.signature, truncated: value.truncated === true || value.references.length >= MAX_REFERENCES, references: refs };
  }
  async function resolveSourceReference(doc, model, id, options) {
    model = normalizeSourceModel(model);
    var ref = model && model.references.find(function (item) { return item.id === id; });
    if (!ref || !doc) return { status: 'unavailable', node: null };
    // An incomplete sidecar or current inventory cannot establish uniqueness: an
    // unseen duplicate may be the surviving element. Never infer identity from a cap.
    if (model.truncated) return { status: 'unavailable', node: null, reason: 'reference-inventory-truncated' };
    var inv;
    try { inv = await inventory(doc, options); } catch (_) { return { status: 'unavailable', node: null }; }
    if (inv.truncated) return { status: 'unavailable', node: null, reason: 'reference-inventory-truncated' };
    var sameIdentity = function (item) {
      return item.kind === ref.kind && item.fingerprint === ref.fingerprint
        && (ref.kind !== 'cell' || (item.tableFingerprint === ref.tableFingerprint && item.row === ref.row && item.column === ref.column));
    };
    var sourceCandidates = model.references.filter(sameIdentity);
    var candidates = inv.refs.filter(sameIdentity);
    if (!candidates.length) return { status: 'changed', node: null };
    // Both sides must identify a unique element. Matching the remaining target
    // alone maps two old IDs onto one survivor after a duplicate is removed.
    // Document signatures and positions do not prove which identical duplicate
    // survived or moved, even if unchanged text makes the signatures equal.
    if (sourceCandidates.length !== 1 || candidates.length !== 1) return { status: 'ambiguous', node: null };
    return { status: 'matched', node: candidates[0].node, reference: ref };
  }
  // One interpretation for the browser DOM and parse5's inert MCP tree.
  // Return locations and counts only. Do not copy source words into logs or receipts.
  function inspectReadingLayout(tree, sourceVisuals) {
    var nodes = 0, chars = 0, limited = false, images = 0, long = 0, severe = 0, longest = 0;
    var tables = [], notes = [], active = [ { node: tree } ];
    var attr = function (n, key) {
      if (n.getAttribute) return n.getAttribute(key);
      var a = (n.attrs || []).find(function (p) { return p.name === key; });
      return a ? a.value : null;
    };
    function checkWords(s) {
      if (s.length < 24) return;
      var words = s.split(/\s+/);
      for (var i = 0; i < words.length; i++) {
        var w = words[i];
        if (w.length < 24 || /[\/@_\\]|^www\.|^data:|[a-f0-9]{32}/i.test(w)) continue;
        var runs = w.match(/[a-zA-Z\u00c0-\u00d6\u00d8-\u00f6\u00f8-\u024f\u1e00-\u1eff\u0370-\u03ff\u0400-\u04ff]{24,}/g) || [];
        for (var j = 0; j < runs.length; j++) {
          var size = runs[j].length;
          longest = Math.max(longest, size); long++;
          if (size >= 36) severe++;
        }
      }
    }
    // The limits bound both work and memory on very large tables and text nodes.
    while (active.length) {
      var part = active.pop(), node = part.node;
      if (!node) continue;
      if (++nodes > 200000 || chars >= 4000000) { limited = true; break; }
      var tag = String(node.nodeName || node.tagName || '').toLowerCase();
      var t = part.table, row = part.row, cell = part.cell;
      if (tag === '#text') {
        var s = String(node.nodeValue || node.value || '');
        if (chars + s.length > 4000000) { limited = true; s = s.slice(0, 4000000 - chars); }
        chars += s.length;
        if (!part.skipWords) checkWords(s);
        if (cell && cell.text.length < 256) cell.text += s.slice(0, 256 - cell.text.length);
        continue;
      }
      if (/^(script|style|template|noscript|code|pre|kbd|samp|nav|textarea|button|math|canvas|audio|video|iframe|select|form-control)$/.test(tag) ||
          attr(node, 'hidden') != null || attr(node, 'inert') != null || attr(node, 'aria-hidden') === 'true' ||
          /(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*(?:hidden|collapse))\s*(?:!important\s*)?(?:;|$)/i.test(attr(node, 'style') || '')) continue;
      var role = attr(node, 'role');
      if (tag === 'table') {
        if (t) t.complex = true;
        row = null; cell = null;
        t = role === 'presentation' || role === 'none' ? null : { rows: [], complex: false };
        if (t) tables.push(t);
      } else if (t && tag === 'tr') {
        row = []; cell = null; t.rows.push(row);
      } else if (row && (tag === 'td' || tag === 'th')) {
        cell = { text: '', visual: false, name: !!(attr(node, 'aria-label') || attr(node, 'aria-labelledby')) };
        if (+attr(node, 'colspan') > 1 || +attr(node, 'rowspan') > 1 || attr(node, 'rowspan') === '0') t.complex = true;
        row.push(cell);
      } else if (tag === 'img' || tag === 'svg' || role === 'img') {
        if (tag === 'img' ? !!String(attr(node, 'src') || attr(node, 'srcset') || '').trim() : (tag === 'svg' || role === 'img')) images++;
        if (cell) {
          cell.visual = true;
          if (String(attr(node, 'alt') || attr(node, 'aria-label') || attr(node, 'aria-labelledby') || '').trim()) cell.name = true;
        }
        if (tag === 'svg') continue;
      }
      var children = node.childNodes || [];
      var skip = part.skipWords || tag === 'a' || tag === 'var';
      var start = Math.min(children.length, 200000 - active.length - nodes);
      if (start < children.length) limited = true;
      for (var k = start - 1; k >= 0; k--) active.push({ node: children[k], table: t, row: row, cell: cell, skipWords: skip });
    }
    var suspect = [], nameless = [], widths = [];
    tables.forEach(function (table, index) {
      var rs = table.rows, head = rs[0], nr = rs.length;
      if (table.complex || !head || nr < 3 || head.length < 2 || rs.some(function (r) { return r.length !== head.length; })) return;
      var nc = head.length, empty = 0, headers = 0, pct = 0, orphan = 0, singles = 0, lost = 0, reversed = false;
      rs.forEach(function (r, rid) {
        var used = 0;
        r.forEach(function (c, col) {
          var value = c.text.trim();
          if (value || c.name || c.visual) used++;
          else empty++;
          if (!rid && (value || c.name)) headers++;
          if (rid && !col && c.visual && !value && !c.name) lost++;
          if (rid && /[%٪]/.test(value)) pct++;
          if (rid && /^(?:%|٪|‰|\$)$/.test(value)) orphan++;
          if (/\b(?:stneduts|stnedu|fotnuoc|egatnecrep)\b/i.test(value)) reversed = true;
        });
        if (rid && used <= 1) singles++;
      });
      var ratio = empty / (nr * nc);
      // A sparse timetable with good headers, a merged heading, or a wide
      // comparison on its own is not evidence of a failed extraction.
      var sparse = nc >= 5 && headers < nc * 0.5 && ratio >= 0.52;
      if ((reversed && nc >= 4 && headers < nc / 2) ||
          (sparse && ((nc >= 8 && ratio >= 0.65) || pct >= 4 || orphan || singles >= (nr - 1) / 2))) {
        suspect.push({ table: index + 1, rows: nr, columns: nc, empty: empty, headers: headers });
      }
      if (lost && headers === nc) nameless.push(index + 1);
      widths.push({ rows: nr, columns: nc, cells: rs });
    });
    if (suspect.length) notes.push({
      kind: 'tableLayout', tables: suspect.slice(0, 20),
      msg: 'Check table ' + suspect.slice(0, 8).map(function (v) { return v.table; }).join(', ') +
        ' against the original. Blank headings and scattered values can come from a chart or calendar. Rebuild the labels and values together.'
    });
    if (severe >= 3 || longest >= 80 || (long >= 6 && longest >= 34)) notes.push({
      kind: 'wordSpacing', longRuns: long, longest: longest,
      msg: 'Check word spacing. The reading copy contains ' + long + ' unusually long text run(s), up to ' + longest + ' letters. Compare word boundaries and column order with the original before translation or narration.'
    });
    if (nameless.length) notes.push({
      kind: 'unlabeledRowImage', tables: nameless.slice(0, 20), caution: true,
      msg: 'Check the first column of table ' + nameless.slice(0, 8).join(', ') + '. An image has no row label. If it identifies a product or category, include its name in text.'
    });
    var baseline = sourceVisuals || {};
    var evidence = Array.isArray(baseline.cells) ? baseline.cells.slice(0, 100) : [];
    var missing = [];
    evidence.forEach(function (at) {
      if (!at || !at.onlyImage || !(at.row > 1) || at.column !== 1) return;
      var candidates = widths.filter(function (v) { return v.columns === at.columns && v.rows === at.rows; });
      if (candidates.length > 1) return; // no unambiguous match
      var cell = candidates.length && candidates[0].cells[at.row - 1] && candidates[0].cells[at.row - 1][0];
      if (!cell || (!cell.text.trim() && !cell.name)) missing.push({ page: at.page, row: at.row, column: 1 });
    });
    if (missing.length) notes.push({
      kind: 'imageRowLabels', cells: missing.slice(0, 20),
      msg: 'The source has image-only row labels on page ' + Array.from(new Set(missing.map(function (v) { return v.page; }))).slice(0, 8).join(', ') +
        '. Check the first column and restore the images or their names next to the correct rows.'
    });
    if (Number.isSafeInteger(baseline.candidates) && baseline.candidates > images) {
      var pages = (Array.isArray(baseline.pages) ? baseline.pages : []).filter(function (v) { return Number.isSafeInteger(v) && v > 0; }).slice(0, 10);
      notes.push({ kind: 'sourcePictures', caution: true, pages: pages, candidates: baseline.candidates, outputImages: images,
        msg: 'Compare the original pictures' + (pages.length ? ' on page(s) ' + pages.join(', ') : '') + '. The source has ' + baseline.candidates +
          ' candidate image region(s) and the reading copy has ' + images + ' image(s). Some may be decorative, repeated or described in text. Check logos, charts and other information before sharing.' });
    }
    if (limited) notes.push({ kind: 'readingLayoutLimit', caution: true, msg: 'Only part of this large reading copy could be checked for spacing and table layout. Check the rest against the source.' });
    return { notes: notes, tables: tables.length, images: images, limited: limited };
  }

  return {
    inspectReadingLayout: inspectReadingLayout,
    reasons: reasons,
    acknowledgments: acknowledgments,
    evidence: evidence,
    mergeEvidence: mergeEvidence,
    reviewItems: reviewItems,
    impactTiers: IMPACT_TIERS,
    reviewActionTypes: REVIEW_ACTION_TYPES,
    classifyImpactTier: classifyImpactTier,
    sortByImpact: sortByImpact,
    normalizeReviewDecisions: normalizeReviewDecisions,
    createReviewActionState: createReviewActionState,
    applyReviewAction: applyReviewAction,
    undoReviewAction: undoReviewAction,
    summarizeReviewQueue: summarizeReviewQueue,
    learnerTasks: LEARNER_TASKS,
    analyzeDocumentForLearnerTask: analyzeDocumentForLearnerTask,
    evaluateLearnerTask: evaluateLearnerTask,
    createSourceModel: createSourceModel,
    normalizeSourceModel: normalizeSourceModel,
    resolveSourceReference: resolveSourceReference
  };
});

// Decision guides for the judgment calls a remediation leaves to a person (2026-10-28).
// One guide per KIND of call: what the automated check found, what it cannot know, the question a person
// answers, the usual answers with what each leads to, and a short lesson with examples. The same data feeds
// the app's "Needs your judgment" list, the connector's report (deliveryExplanation.decisions) and, later,
// professional-development modules. Content is written for teachers and staff, not accessibility experts.
// Matching keys: '<source>:<id>' with source equalAccess | axe | ai | fidelity | delivery.
// An option with settles:true needs no change to the document: choosing it marks the finding reviewed. Other options
// record the decision and leave the finding open until a later check no longer flags it.
// Lives in this file because every build path (per-module builder, build.js deploy path, desktop app-build) appends
// it to doc_pipeline_module.js: window.AlloModules.RemediationDecisionGuides in the browser, and
// require('remediation_review_helpers.js').decisionGuides in Node (added to the helpers' exports, not replacing them).
(function (rawRoot, factory) {
  'use strict';
  var root = (rawRoot && (typeof rawRoot === 'object' || typeof rawRoot === 'function')) ? rawRoot : null;
  var api = factory();
  if (typeof module === 'object' && module !== null && module.exports && typeof module.exports === 'object') module.exports.decisionGuides = api;
  if (root) {
    try {
      if (!root.AlloModules || typeof root.AlloModules !== 'object') root.AlloModules = {};
      root.AlloModules.RemediationDecisionGuides = api;
    } catch (_) {}
  }
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : null), function () {
  'use strict';
  var UNSURE = { id: 'unsure', label: 'Not sure', choose: 'You cannot tell from the page, or it depends on how the document will be used.', then: 'Leave it open and ask a colleague who knows the content. It stays in the review list until someone decides.' };
  var GUIDES = [
    {
      id: 'sensory-words', title: 'Words that point by position, shape or colour', wcag: ['1.3.3'],
      match: ['equalAccess:text_sensory_misuse'],
      checkerCannot: 'The checker spots words such as below, above, left, right, round, red or large. It cannot tell whether a reader has to SEE the page to follow the sentence, or whether the word means something else ("your right to appeal", "the largest group").',
      question: 'Could someone who cannot see the layout still follow this sentence?',
      options: [
        { id: 'fine', settles: true, label: 'Fine as written', choose: 'The word is not about position or appearance ("the largest share", "a legal right"), or the thing is also named ("Table 2 below"), or "below" just means the text that comes next.', then: 'Record it as fine. Nothing in the document changes.' },
        { id: 'reword', label: 'Reword it', choose: 'The reader must see where something is or what it looks like ("click the green button", "see the box on the right").', then: 'Name the thing as well: "select Submit (the green button)", "see the Contact box". Edit the sentence, then run the check again.' },
        UNSURE],
      lesson: {
        steps: ['Read the whole sentence aloud without looking at the page.', 'Ask: would I know which thing is meant, or what to do?', 'Position words are fine when the thing is also named, or when "below" simply means "next in the text": a screen reader reaches that text next.'],
        fine: 'The steps below explain how to apply.  /  Hispanic students were the largest group.',
        fix: 'Use the form on the right.  ->  Use the Contact form (on the right).'
      }
    },
    {
      id: 'colour-only', title: 'Colour as the only signal', wcag: ['1.4.1'],
      match: ['equalAccess:style_color_misuse'],
      checkerCannot: 'Equal Access asks this of every document whose styles use colour. It cannot tell whether colour is ever the ONLY way a meaning is shown.',
      question: 'Does any part of this document show meaning by colour alone?',
      options: [
        { id: 'fine', settles: true, label: 'No, colour is never the only signal', choose: 'Colour is decorative, or every coloured meaning is also given in words, symbols, labels or patterns.', then: 'Confirm it for this document. The confirmation is recorded and asked again if the document changes.' },
        { id: 'fix', label: 'Yes, add another signal', choose: 'For example "answers in red", required fields shown only in red, or a chart key that uses colours alone.', then: 'Add a word, symbol or label next to the colour ("(required)", "Correct:", labels on chart slices). Edit, then run the check again.' },
        UNSURE],
      lesson: {
        steps: ['Look for colour keys and legends, coloured words that carry meaning, highlighted rows, and charts.', 'Print preview in grayscale: is anything lost?', 'If every meaning survives without colour, it is fine.'],
        fine: 'Headings are dark blue for style; nothing depends on the colour.',
        fix: 'Overdue items are in red.  ->  Overdue items are marked "Overdue" (and shown in red).'
      }
    },
    {
      id: 'heading-or-emphasis', title: 'Is this bold text a heading?', wcag: ['1.3.1', '2.4.6'],
      match: ['equalAccess:text_block_heading'],
      checkerCannot: 'The checker sees short, bold or large text on its own line. It cannot tell whether the text names a section (a heading) or is emphasis, a label, a caption or a repeated page header.',
      question: 'Does this text introduce the content that follows it?',
      options: [
        { id: 'heading', label: 'Yes, make it a heading', choose: 'It names a section, like "Materials" or "Step 2: Mix the solution".', then: 'Mark it as a heading one level below the section it sits in (use the Workbench or edit it), then run the check again.' },
        { id: 'fine', settles: true, label: 'No, it is not a heading', choose: 'It is emphasis, a label ("Due:"), a caption, or a header repeated on every page.', then: 'Record it as fine.' },
        UNSURE],
      lesson: {
        steps: ['Screen-reader users jump between headings the way sighted readers skim bold titles.', 'Ask: would this line belong in a table of contents?', 'Text shown twice (a caption repeated by the description) is a caption, not a heading.'],
        fine: 'Note: bring a calculator.  (a label inside a paragraph)',
        fix: 'A bold line "Materials" above a list of supplies  ->  heading "Materials".'
      }
    },
    {
      id: 'quotation', title: 'Is this a quotation?', wcag: ['1.3.1'],
      match: ['equalAccess:text_quoted_correctly'],
      checkerCannot: 'The checker sees text in quotation marks. It cannot tell a real quotation (someone\'s words) from a title, a term, a button label, or words printed in a logo.',
      question: 'Is this someone else\'s words being quoted, set apart as a passage?',
      options: [
        { id: 'quote', label: 'Yes, a block quotation', choose: 'A passage quoted from a person or a source, set apart from the text.', then: 'Mark it as a block quotation (Workbench), keeping the source if the page names one.' },
        { id: 'fine', settles: true, label: 'No, leave it', choose: 'A title, a term in quotes, a menu or button label, words in a picture, or a short quote inside a sentence (quotation marks are enough).', then: 'Record it as fine.' },
        UNSURE],
      lesson: {
        steps: ['Only quoted passages set apart from the text need quotation markup.', 'Short quotes inside a sentence are fine with quotation marks.', 'Words shown in a logo or picture are part of its description.'],
        fine: 'Select "Submit".  /  The logo reads "cds".',
        fix: 'A paragraph from the law, indented and in quotes  ->  block quotation.'
      }
    },
    {
      id: 'list-or-paragraphs', title: 'Is this really a list?', wcag: ['1.3.1'],
      match: ['equalAccess:list_markup_review'],
      checkerCannot: 'The checker sees lines that look like a series (numbers, bullets, short repeated lines). It cannot tell whether they belong together as a list or are separate paragraphs, table rows or an address.',
      question: 'Are these related items meant to be read as one group?',
      options: [
        { id: 'list', label: 'Yes, mark it as a list', choose: 'Steps, options, materials, rules: items that belong together.', then: 'Mark it as a list, numbered when the order matters (Workbench or edit).' },
        { id: 'fine', settles: true, label: 'No, leave the paragraphs', choose: 'Separate paragraphs, an address, or a table.', then: 'Record it as fine.' },
        UNSURE],
      lesson: {
        steps: ['A screen reader announces "list, 5 items", so the listener knows how much is coming.', 'Use a numbered list when the order matters (steps), bullets when it does not.'],
        fine: 'A mailing address on three lines.',
        fix: '(1) Shuffle (2) Deal (3) Score  ->  a numbered list.'
      }
    },
    {
      id: 'download-link', title: 'Do the download links work with the keyboard?', wcag: ['2.1.1', '2.4.4'],
      match: ['equalAccess:download_keyboard_controllable'],
      checkerCannot: 'The checker sees a link to a file (PDF, Word, spreadsheet). It cannot press it to find out whether the file opens with the keyboard alone, or whether the link is the one the document meant.',
      question: 'Does each file link open with the keyboard, and point to the right file?',
      options: [
        { id: 'fine', settles: true, label: 'Yes, it works', choose: 'Tab reaches the link, Enter opens the file, and it is the file the original linked.', then: 'Record it as fine.' },
        { id: 'fix', label: 'No, fix or remove it', choose: 'It does not open, opens the wrong file, or was not a link in the original.', then: 'Correct the address from the original document, or remove the link, then run the check again.' },
        UNSURE],
      lesson: {
        steps: ['Press Tab until the link is highlighted, then press Enter.', 'Compare the address with the original document.', 'Good link text says what the file is: "2024 budget (PDF)".'],
        fine: 'Download the application form (PDF).',
        fix: 'A link added to a page footer that was plain text in the original  ->  remove it.'
      }
    },
    {
      id: 'long-image-description', title: 'Image descriptions over 150 characters', wcag: ['1.1.1'],
      match: ['equalAccess:media_alt_brief'],
      checkerCannot: 'The checker counts characters. It cannot judge whether the description gives the point of the image, or whether the long detail belongs in visible text where everyone can read it.',
      question: 'Does the description give the purpose of the image in a sentence or two?',
      options: [
        { id: 'fine', settles: true, label: 'Keep it', choose: 'It is long because the image carries information that is not in the text, and the description stays on point.', then: 'Record it as fine. Consider putting the detail in a visible caption or table as well.' },
        { id: 'shorten', label: 'Shorten it', choose: 'It describes appearance (colours, shapes, layout) rather than what the image is for.', then: 'Rewrite it to the purpose ("Step 1 of 6: choose your assurance level"); keep data in the chart table or text.' },
        UNSURE],
      lesson: {
        steps: ['Start with why the image is there.', 'A screen reader reads the whole description every time: keep it to what the reader needs.', 'Detail that everyone needs belongs in visible text, not hidden in the description.'],
        fine: 'Bar chart: average math scores rose from 240 in 2000 to 282 in 2019.',
        fix: 'A green circle with the number 1 beside a grey rounded label reading...  ->  Step 1: decide which assurance level applies.'
      }
    },
    {
      id: 'blockquote-indent', title: 'An indented block marked as a quotation', wcag: ['1.3.1'],
      match: ['equalAccess:blockquote_cite_exists'],
      checkerCannot: 'The checker sees a block quotation. It cannot tell whether it really is a quotation or was used only to indent text.',
      question: 'Is this indented block a quotation?',
      options: [
        { id: 'fine', settles: true, label: 'Yes, it is a quotation', choose: 'Someone\'s words or a passage from a source.', then: 'Record it as fine; name the source in the text if the page gives one.' },
        { id: 'fix', label: 'No, it is only indented', choose: 'Ordinary text that was indented for looks.', then: 'Make it a normal paragraph (Workbench). Indentation is styling, not meaning.' },
        UNSURE],
      lesson: { steps: ['Quotation markup tells a screen reader "this is quoted".', 'Using it for indentation announces a quotation that is not there.'], fine: 'A quoted paragraph from a court decision.', fix: 'An indented note to parents  ->  a normal paragraph.' }
    },
    {
      id: 'changed-numbers', title: 'Numbers that may have changed', wcag: [],
      match: ['fidelity:numeric'],
      checkerCannot: 'AlloFlow compares every number in the original with the accessible version. A number can be flagged because it was dropped or changed, or harmlessly: a page number, a chart axis label, a list number, or the same value written another way.',
      question: 'Is each listed number either present (perhaps written differently) or harmless?',
      options: [
        { id: 'fine', settles: true, label: 'All accounted for', choose: 'Each one is a page number, an axis label, a list number, a footnote mark, or the same value written differently.', then: 'Record it as checked.' },
        { id: 'fix', label: 'A value is wrong or missing', choose: 'A score, date, amount, count or percentage is missing or different.', then: 'Correct it in the document from the original, then run the check again. Do not share until it is fixed.' },
        UNSURE],
      lesson: {
        steps: ['Check scores, dates, money and percentages first: they matter most.', 'Search the original for each listed number and look at what it was.', 'Harmless: 10, 20, 30... on a chart axis; page numbers; "(1)...(10)" numbering a list.'],
        fine: '16 and 17 were the printed page numbers.',
        fix: 'The original says 32%; the accessible version says 23%  ->  correct it.'
      }
    },
    {
      id: 'missing-words', title: 'Words that may be missing', wcag: [],
      match: ['delivery:content_coverage_requires_review', 'fidelity:coverage'],
      checkerCannot: 'AlloFlow checks that every word of the original appears in the accessible version. A word can be flagged because it was dropped, or because the PDF\'s hidden text split or glued words, repeats a page header, or holds chart labels.',
      question: 'Is each listed word really in the accessible version, or harmless?',
      options: [
        { id: 'fine', settles: true, label: 'Nothing is lost', choose: 'Each word is there (perhaps split, joined or styled differently), or it is a page number, chart label or decoration.', then: 'Record it as checked. The tagged PDF stays held until the check passes on a later run.' },
        { id: 'fix', label: 'Something is missing', choose: 'A sentence, name, heading or answer choice is not in the accessible version.', then: 'Add the missing text in the right place (Workbench or edit), then run the check again.' },
        UNSURE],
      lesson: {
        steps: ['Search the accessible version for each listed word.', 'A run of missing words in one place usually means a passage was dropped: compare that part of the page.', 'Odd fragments ("hey", "2010fall", "http") usually come from how the PDF stores text, not from a loss.'],
        fine: '"Racial/Ethnic" was split across two lines in the PDF.',
        fix: 'The last paragraph of page 3 is not in the accessible version  ->  add it.'
      }
    },
    {
      id: 'reading-order', title: 'Reading order differs from the original', wcag: ['1.3.2'],
      match: ['fidelity:sourceReadingOrder', 'fidelity:sourceReadingOrderRegrouped'],
      checkerCannot: 'AlloFlow measures how far the order of the words moved from the original. It cannot tell whether the new order is better (a two-column form grouped by section) or wrong (columns mixed together, a caption far from its picture).',
      question: 'Reading from top to bottom, does the accessible version make sense in this order?',
      options: [
        { id: 'fine', settles: true, label: 'The order makes sense', choose: 'Sections follow sensibly, and each passage reads in order inside.', then: 'Record it as checked.' },
        { id: 'fix', label: 'Something is out of place', choose: 'Sentences are jumbled, a section is in the wrong place, or instructions come after the fields they describe.', then: 'Move the passage to where it belongs (Workbench or edit), then run the check again.' },
        UNSURE],
      lesson: {
        steps: ['Read the headings in order: do they follow the document\'s logic?', 'Read the first and last sentence of each section.', 'Check that instructions come before the questions they explain, and captions sit next to their pictures.'],
        fine: 'A two-column intake form read section by section (child, then parent).',
        fix: 'Two newsletter columns mixed line by line  ->  restore each article in full.'
      }
    },
    {
      id: 'picture-placement', title: 'Is each picture in the right place?', wcag: ['1.1.1', '1.3.2'],
      match: ['fidelity:imagePairing', 'fidelity:placement'],
      checkerCannot: 'AlloFlow matches pictures to captions by what they describe. When the counts or descriptions disagree, it cannot be sure each picture sits under the right caption, or where a leftover picture belongs.',
      question: 'Is each picture next to the caption and text it belongs to?',
      options: [
        { id: 'fine', settles: true, label: 'All in place', choose: 'Every picture matches its caption and nearby text.', then: 'Record it as checked.' },
        { id: 'fix', label: 'Move or replace a picture', choose: 'A picture is under the wrong caption, or sits in the "review" section at the end.', then: 'Use the image review panel to move or replace it, then run the check again.' },
        UNSURE],
      lesson: { steps: ['Compare each picture with the original page.', 'Pictures gathered at the end (placement review) need a home or can be removed if decorative.'], fine: 'The photo of the launch sits under "Artemis I".', fix: 'A chart of enrollment under the caption for test scores  ->  swap them.' }
    },
    {
      id: 'scan-corrections', title: 'Words corrected in a scanned page', wcag: [],
      match: ['fidelity:ocrVisionAlignment', 'fidelity:lowOcrAccuracy', 'fidelity:lowOcrConfidence'],
      checkerCannot: 'The page is a scan. Text recognition misread some words, and AlloFlow corrected them from a second reading. It cannot be certain every correction matches the paper.',
      question: 'Do the corrected words match the scanned page?',
      options: [
        { id: 'fine', settles: true, label: 'They match', choose: 'The listed corrections match what the scan shows.', then: 'Record it as checked.' },
        { id: 'fix', label: 'A word is wrong', choose: 'A name, number or word does not match the scan.', then: 'Correct it from the scan, then run the check again.' },
        UNSURE],
      lesson: { steps: ['Check names, numbers and dates first.', 'Zoom into the scan where the corrected word sits.'], fine: '"normaI" was corrected to "normal".', fix: 'A corrected date that does not match the scan  ->  fix it.' }
    },
    {
      id: 'fillable-form', title: 'A fillable form became a page you cannot type into', wcag: ['4.1.2'],
      match: ['fidelity:formFields'],
      checkerCannot: 'The original is a fillable PDF form. The accessible HTML shows the questions clearly but cannot be typed into, and AlloFlow cannot know how families will fill it in.',
      question: 'Will people need to fill this in, and how?',
      options: [
        { id: 'reading', settles: true, label: 'Reading copy is enough', choose: 'People read it, or fill in a paper copy, or answer another way.', then: 'Share the accessible HTML as the reading copy.' },
        { id: 'fillable', label: 'A fillable version is needed', choose: 'People must type into it.', then: 'Offer the original fillable PDF as well, or ask whoever owns the form for an accessible fillable version or an online form.' },
        UNSURE],
      lesson: { steps: ['An accessible form needs labelled fields a screen reader announces.', 'The HTML here is a reading version; it does not replace the form itself.'], fine: 'A permission slip families print and sign.', fix: 'An online enrollment form  ->  needs an accessible fillable version.' }
    },
    {
      id: 'active-content', title: 'Scripts or attached files in the original', wcag: [],
      match: ['fidelity:activeContent', 'delivery:active_content_requires_review'],
      checkerCannot: 'The original PDF contains scripts, launch actions or attached files. AlloFlow never runs or opens them, so it cannot say what they do or whether anyone needs them.',
      question: 'Does anyone need what these do?',
      options: [
        { id: 'fine', settles: true, label: 'No, the HTML is enough', choose: 'They are form helpers (date or phone formatting) or extras nobody uses.', then: 'Share the accessible HTML; it carries no active content.' },
        { id: 'fix', label: 'Yes, ask the author', choose: 'The document depends on them (a calculator, an attachment people must open).', then: 'Ask whoever made the PDF for a version without them, or for the attachment as its own file.' },
        UNSURE],
      lesson: { steps: ['Fillable forms often contain small scripts that format dates or phone numbers.', 'Attachments (like printer settings files) are usually leftovers from how the PDF was made.'], fine: 'An embedded "Press Quality.joboptions" printer settings file.', fix: 'A budget workbook attached inside the PDF that people need  ->  share it separately.' }
    },
    {
      id: 'image-description', title: 'Does the image description fit the image?', wcag: ['1.1.1'],
      match: ['ai:alt-quality', 'ai:image-alt', 'fidelity:altQuality'],
      checkerCannot: 'Only someone who knows why the image is in the document can say whether its description gives a reader what they need.',
      question: 'Does the description say what matters about this image for this document?',
      options: [
        { id: 'fine', settles: true, label: 'It fits', choose: 'It says what the image shows that matters here.', then: 'Record it as fine.' },
        { id: 'rewrite', label: 'Rewrite it', choose: 'It is vague ("image"), wrong, or describes looks instead of purpose.', then: 'Rewrite it in the image review panel, then run the check again.' },
        { id: 'decorative', label: 'It is decorative', choose: 'A border, divider or clip art that adds nothing.', then: 'Mark it decorative so screen readers skip it.' },
        UNSURE],
      lesson: { steps: ['Purpose first: why is the image here?', 'Charts: the trend and the key values.', 'Pictures of text: the text itself.', 'Decoration: an empty description, so screen readers skip it.'], fine: 'Photo: students measuring rainfall in a jar.', fix: 'image001.png  ->  Map of the district\'s five school zones.' }
    },
    {
      id: 'link-wording', title: 'Can you tell where a link goes from its words?', wcag: ['2.4.4'],
      match: ['ai:link-text', 'ai:link-purpose', 'fidelity:links'],
      checkerCannot: 'Screen-reader users often list all links on a page. The checker cannot tell whether "click here" or a bare web address makes sense out of context.',
      question: 'Read only the link\'s words: do you know where it goes?',
      options: [
        { id: 'fine', settles: true, label: 'Yes', choose: 'The words name the destination ("Apply for free meals").', then: 'Record it as fine.' },
        { id: 'rewrite', label: 'Reword the link', choose: '"Click here", "more", or a long address with no description.', then: 'Change the link words to name the destination (Workbench or edit), then run the check again.' },
        UNSURE],
      lesson: { steps: ['Read the link words on their own.', 'Name the destination or the action.', 'A printed web address can stay, next to a descriptive link.'], fine: 'Read the full board policy.', fix: 'Click here  ->  Register for the open house.' }
    }
  ];
  // (2026-10-28) WCAG 2.1 success criteria the guides cite: name, level and the W3C "Understanding" page slug. WCAG 2.1 AA is
  // the standard the 2024 ADA Title II rule names for public schools; the URLs match the review list's "Learn more" links.
  var WCAG = {
    '1.1.1': ['Non-text Content', 'A', 'non-text-content'],
    '1.3.1': ['Info and Relationships', 'A', 'info-and-relationships'],
    '1.3.2': ['Meaningful Sequence', 'A', 'meaningful-sequence'],
    '1.3.3': ['Sensory Characteristics', 'A', 'sensory-characteristics'],
    '1.4.1': ['Use of Color', 'A', 'use-of-color'],
    '2.1.1': ['Keyboard', 'A', 'keyboard'],
    '2.4.4': ['Link Purpose (In Context)', 'A', 'link-purpose-in-context'],
    '2.4.6': ['Headings and Labels', 'AA', 'headings-and-labels'],
    '4.1.2': ['Name, Role, Value', 'A', 'name-role-value']
  };
  function wcagRefs(list) {
    return (Array.isArray(list) ? list : []).filter(function (sc) { return Object.prototype.hasOwnProperty.call(WCAG, sc); }).map(function (sc) {
      return { sc: sc, name: WCAG[sc][0], level: WCAG[sc][1], url: 'https://www.w3.org/WAI/WCAG21/Understanding/' + WCAG[sc][2] + '.html' };
    });
  }
  var ACCURACY = 'Not a WCAG rule. This is about accuracy: an accessible copy has to say what the original says, or the people who rely on it get different information.';
  var NO_WCAG = {
    'changed-numbers': ACCURACY, 'missing-words': ACCURACY, 'scan-corrections': ACCURACY,
    'active-content': 'Not a single WCAG rule. This is about whether the accessible copy can do everything the original does.'
  };
  // Practice items for professional development (catalog/pd, built by dev-tools/build_remediation_judgment_pd.cjs).
  // Each is a short case like the documents seen in real runs; answer is an option id (never 'unsure'), and why is the
  // feedback shown after answering. Keep each guide's answers mixed so "it needs a change" is not always right.
  var PRACTICE = {
    'sensory-words': [
      { scenario: 'A budget summary says: "Special education was the largest share of new spending."', answer: 'fine', why: '"Largest" is about the amount, not how anything looks on the page.' },
      { scenario: 'A worksheet says: "Write your answers in the box on the right."', answer: 'reword', why: 'Someone using a screen reader cannot tell which box is "on the right". Name it: "Write your answers in the Answers box."' },
      { scenario: 'A district notice says: "The steps below explain how to ask for an evaluation."', answer: 'fine', why: '"Below" means the text that comes next, and a screen reader reaches that text next.' }
    ],
    'colour-only': [
      { scenario: 'A quiz key says "Correct answers are shown in green." The answers have no other mark.', answer: 'fix', why: 'Colour is the only signal. Add a word or symbol, such as "(correct)" or a check mark.' },
      { scenario: 'A newsletter prints its section headings in blue. Each heading is also larger, bold, and names the section.', answer: 'fine', why: 'The colour is decoration; the words and the heading structure carry the meaning.' }
    ],
    'heading-or-emphasis': [
      { scenario: 'A lab sheet has the bold line "Materials", followed by a list of supplies.', answer: 'heading', why: 'It names a section, so screen reader users should be able to jump to it like any heading.' },
      { scenario: 'A permission slip has the bold label "Due:" followed by a date on the same line.', answer: 'fine', why: 'It is a label inside a sentence, not the name of a section.' }
    ],
    'quotation': [
      { scenario: 'An English handout sets apart a four-line passage from a novel, with the author named after it.', answer: 'quote', why: 'It is a passage quoted from a source. Marking it as a quotation tells screen reader users where it starts and ends.' },
      { scenario: 'A how-to sheet says: Select "Submit" when you are done.', answer: 'fine', why: 'The quotation marks show a button label, not a quotation.' }
    ],
    'list-or-paragraphs': [
      { scenario: 'A syllabus has five lines that each start with a dash: textbook, calculator, lab notebook, goggles, folder.', answer: 'list', why: 'These items belong together. As a list, a screen reader announces "list, 5 items" and the reader knows what to expect.' },
      { scenario: 'A letter ends with the school address on three short lines.', answer: 'fine', why: 'An address is not a list of items; separate lines are fine.' }
    ],
    'download-link': [
      { scenario: 'In the accessible copy, pressing Enter on "Download the form" opens a "page not found" message.', answer: 'fix', why: 'The link does not work. Correct the address from the original, or remove the link and say where to get the form.' },
      { scenario: 'Tab reaches "Download the permission slip (PDF)" and Enter opens the same file the original linked.', answer: 'fine', why: 'It works with the keyboard and says where it goes.' }
    ],
    'long-image-description': [
      { scenario: 'A 300-character description of the school logo describes its colours, its font and the swirl around the letters.', answer: 'shorten', why: 'A logo needs its name ("Riverside School logo"), not its appearance.' },
      { scenario: 'A 250-character description of a bar chart gives the riders on each of the four bus routes. The numbers appear nowhere else.', answer: 'fine', why: 'The chart carries information that is not in the text, so the long description is doing real work.' }
    ],
    'blockquote-indent': [
      { scenario: 'A paragraph of instructions was indented only to line up with a picture, and it is marked as a quotation.', answer: 'fix', why: 'It is ordinary text. As a quotation, a screen reader announces a quote that is not there.' },
      { scenario: 'An indented paragraph is a passage from the state law, with the citation after it.', answer: 'fine', why: 'Someone else\'s words, set apart from the text: a real quotation.' }
    ],
    'changed-numbers': [
      { scenario: 'The flagged values are 1, 2, 3 and 4. In the original they are the page numbers at the bottom of each page.', answer: 'fine', why: 'Page numbers are left out on purpose; the content did not change.' },
      { scenario: 'The original says the meeting is on March 14. The accessible copy says March 4.', answer: 'fix', why: 'A date changed. Correct it from the original before sharing.' }
    ],
    'missing-words': [
      { scenario: 'The flagged words are "Page 3 of 8", the footer printed on each page of the original.', answer: 'fine', why: 'Page footers are left out on purpose; nothing a reader needs is lost.' },
      { scenario: 'Answer choice B of question 4 ("12 hours") is not in the accessible copy.', answer: 'fix', why: 'A reader would see only three choices. Add the missing choice from the original.' }
    ],
    'reading-order': [
      { scenario: 'The original had two columns. The accessible copy reads the whole left column, then the right, and each article reads in order.', answer: 'fine', why: 'That is the order a sighted reader would follow.' },
      { scenario: 'On a form, the instructions for section B now come after the section B questions.', answer: 'fix', why: 'Someone listening would answer the questions before hearing how. Move the instructions before the questions.' }
    ],
    'picture-placement': [
      { scenario: 'A photo of the science fair winners sits under the caption "Cafeteria menu".', answer: 'fix', why: 'The picture and caption do not match. Move the photo to its own caption.' },
      { scenario: 'Each picture in a recipe handout sits next to the step it shows, and matches its caption.', answer: 'fine', why: 'Every picture is where the original put it.' }
    ],
    'scan-corrections': [
      { scenario: 'The scan shows "Mr. Okafor". The corrected text says "Mr. Okafar".', answer: 'fix', why: 'The correction got a name wrong. Fix it from the scan.' },
      { scenario: 'A correction changed "rn eeting" to "meeting", which matches the scan.', answer: 'fine', why: 'The correction matches what the page shows.' }
    ],
    'fillable-form': [
      { scenario: 'A field trip notice had fillable boxes, but families sign and return a paper copy.', answer: 'reading', why: 'Nobody needs to type into it, so an accessible reading copy is enough.' },
      { scenario: 'Staff must send an absence request by typing into the form and emailing it.', answer: 'fillable', why: 'People must type into it. Offer the original fillable PDF too, or ask whoever owns the form for an accessible fillable version.' }
    ],
    'active-content': [
      { scenario: 'The original PDF has a script that only formats the phone number field as people type.', answer: 'fine', why: 'A formatting helper; the HTML copy does the job without it.' },
      { scenario: 'The original PDF carries an attached spreadsheet that families must fill in and return.', answer: 'fix', why: 'People need the attachment, and the HTML copy does not include it. Ask the author for an accessible version.' }
    ],
    'image-description': [
      { scenario: 'A photo of the new bus loop has the description "image1.png".', answer: 'rewrite', why: 'A file name tells a reader nothing. Say what the photo shows that matters.' },
      { scenario: 'A row of clip-art stars separates two sections of a newsletter.', answer: 'decorative', why: 'It adds nothing a reader needs, so screen readers should skip it.' },
      { scenario: 'A map has the description "Map: the drop-off loop is on Elm Street, behind the gym."', answer: 'fine', why: 'It gives what the map is for: where the drop-off loop is.' }
    ],
    'link-wording': [
      { scenario: 'A notice says: "To apply for free meals, click here."', answer: 'rewrite', why: '"Click here" says nothing when read alone. Make the link words "Apply for free meals".' },
      { scenario: 'A link reads "Free and reduced-price meal application".', answer: 'fine', why: 'The words name where the link goes.' }
    ]
  };
  function _dgStr(v) {
    if (v == null || typeof v === 'symbol') return '';
    if (typeof v === 'string') return v;
    if (typeof v === 'number') return Number.isFinite(v) ? String(v) : '';
    if (typeof v === 'boolean') return String(v);
    try { return String(v); } catch (_) { return ''; }
  }
  function _dgNum(v) {
    if (typeof v === 'number') return v;
    if (typeof v === 'string' && v.trim() !== '') return Number(v);
    return NaN;
  }
  function _dgDeepFreeze(obj) {
    if (!obj || typeof obj !== 'object' || Object.isFrozen(obj)) return obj;
    Object.keys(obj).forEach(function (k) { _dgDeepFreeze(obj[k]); });
    return Object.freeze(obj);
  }
  GUIDES.forEach(function (g) {
    g.wcagRefs = wcagRefs(g.wcag);
    if (NO_WCAG[g.id]) g.wcagNote = NO_WCAG[g.id];
    g.practice = PRACTICE[g.id] || [];
  });
  _dgDeepFreeze(UNSURE);
  _dgDeepFreeze(WCAG);
  _dgDeepFreeze(NO_WCAG);
  _dgDeepFreeze(PRACTICE);
  _dgDeepFreeze(GUIDES);
  var BY_KEY = Object.create(null);
  GUIDES.forEach(function (g) { g.match.forEach(function (k) { BY_KEY[k] = g; }); });
  function guideFor(source, id) {
    var s = _dgStr(source), i = _dgStr(id);
    if (!s || !i) return null;
    return BY_KEY[s + ':' + i] || null;
  }
  function guideById(id) { for (var i = 0; i < GUIDES.length; i++) if (GUIDES[i].id === id) return GUIDES[i]; return null; }
  // The guides a finished run needs, each with the findings it covers: ea review rule ids, fidelity note kinds,
  // AI audit rule ids and the tagged-PDF withhold code. Plain data (JSON-safe) for reports.
  function guidesForRun(input) {
    var o = (input && typeof input === 'object' && !Array.isArray(input)) ? input : {}, out = [], seen = Object.create(null);
    var add = function (source, id) {
      var sid = _dgStr(id);
      if (!sid) return;
      var g = guideFor(source, sid);
      if (!g) return;
      if (!seen[g.id]) { seen[g.id] = { guide: g, findings: [] }; out.push(seen[g.id]); }
      var key = source + ':' + sid;
      if (seen[g.id].findings.indexOf(key) === -1) seen[g.id].findings.push(key);
    };
    if (Array.isArray(o.equalAccess)) o.equalAccess.slice(0, 500).forEach(function (id) { add('equalAccess', id); });
    if (Array.isArray(o.fidelity)) o.fidelity.slice(0, 500).forEach(function (id) { add('fidelity', id); });
    if (Array.isArray(o.ai)) o.ai.slice(0, 500).forEach(function (id) { add('ai', id); });
    var withhold = _dgStr(o.withhold);
    if (withhold) add('delivery', withhold.replace(/ \(.*$/, ''));
    return out.map(function (x) { var g = Object.assign({ findings: x.findings }, JSON.parse(JSON.stringify(x.guide))); delete g.practice; return g; });
  }
  // (2026-10-28, phase 3) Where a phrase or number sits in the ORIGINAL: page number and the words around it, so a
  // person sees how the source read without opening it. pages: [{ pageNum, text }] (the run's ground-truth page map).
  // Numbers match whole numbers only ("16" never inside "2016" or "16.5"); words match case-insensitively with
  // whitespace collapsed. Returns up to `limit` hits: { page, before, match, after }.
  function sourceContext(pages, needle, limit) {
    var parsedLimit = _dgNum(limit);
    var max = Math.max(1, Math.min(Number.isFinite(parsedLimit) && parsedLimit > 0 ? Math.floor(parsedLimit) : 2, 5)), out = [];
    var n = _dgStr(needle).replace(/\s+/g, ' ').trim();
    if (!Array.isArray(pages) || !n || n.length > 200) return out;
    var esc = n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ /g, '\\s+');
    // Sign and operator are part of a measurement. Show the printed glyph,
    // including a PDF's spaced minus, and never locate "3" inside "-3" or "30".
    var value = n.match(/^([<>≤≥≠]?)([+±-]?)(\p{Sc}?)([.,]?\p{Nd}+(?:[.,:\/\u066b\u066c]\p{Nd}+)*)(°[cfk]|[%\u066a]|\p{Sc}|kg|mg|km|cm|mm|ml|ms|mph|lbs?|oz|ft|hz|g|m|l)?$/iu);
    var re;
    if (value) {
      var op = ({ '≤': '(?:≤|<=)', '≥': '(?:≥|>=)', '≠': '(?:≠|!=)' })[value[1]] || value[1];
      var sign = value[2] === '-' ? '[-\\u2010-\\u2015\\u2212]' : value[2] === '+' ? '\\+' : value[2];
      var currency = value[3] === '$' ? '\\$' : value[3];
      var prefix = sign && currency ? '(?:' + sign + '\\s*' + currency + '|' + currency + '\\s*' + sign + ')' : sign || currency;
      var number = value[4].replace(/^0(?=[.,])/, '0?').replace(/\./g, '[.\\u066b]');
      number = number.replace(/\//g, '\\s*[/\\u2044\\u2215]\\s*').replace(/:/g, '\\s*:\\s*');
      number += value[4].indexOf('.') >= 0 ? '0*' : '(?:[.\\u066b]0+)?';
      var unit = value[5] ? '\\s*' + value[5].replace('$', '\\$').replace('°', '°\\s*').replace(/^lb$/, 'lbs?') + '(?!\\p{L})' : '';
      if (value[4].includes('/')) {
        var glyph = Array.from('¼½¾⅐⅑⅒⅓⅔⅕⅖⅗⅘⅙⅚⅛⅜⅝⅞').find(function (f) { return f.normalize('NFKC').replace('⁄', '/') === value[4]; });
        if (glyph) number = '(?:' + number + '|' + glyph + ')';
      }
      var prior = '(?<![\\p{Nd}.,\\u066b\\u066c])(?<![\\p{Sc}+±<>≤≥≠\\u2010-\\u2015\\u2212-]\\s?)(?<!\\p{Nd}\\s?[:/\\u2044\\u2215]\\s?)';
      var end = '(?!\\p{Nd}|[.,\\u066b\\u066c]\\p{Nd}|\\s?[:/\\u2044\\u2215]\\s?\\p{Nd})';
      re = new RegExp(prior + (op ? op + '\\s*' : '') + (prefix ? prefix + '\\s*' : '') + number + end + unit, 'giu');
    } else re = new RegExp(esc, 'gi');
    var maxPages = Math.min(pages.length, 5000);
    for (var i = 0; i < maxPages && out.length < max; i++) {
      var pg = pages[i], text = _dgStr(pg && pg.text).slice(0, 500000).replace(/\s+/g, ' ');
      var rawPageNum = _dgNum(pg && pg.pageNum);
      var pageNum = (Number.isFinite(rawPageNum) && rawPageNum > 0) ? Math.floor(rawPageNum) : (i + 1);
      re.lastIndex = 0;
      var m;
      while (out.length < max && (m = re.exec(text))) {
        var s = Math.max(0, m.index - 70), e = Math.min(text.length, m.index + m[0].length + 70);
        out.push({ page: pageNum, before: (s > 0 ? '\u2026' : '') + text.slice(s, m.index).replace(/^\S*\s/, s > 0 ? '' : '$&'), match: m[0], after: text.slice(m.index + m[0].length, e).replace(/\s\S*$/, e < text.length ? '' : '$&') + (e < text.length ? '\u2026' : '') });
        if (m[0].length === 0) re.lastIndex++;
      }
    }
    return out;
  }
  return Object.freeze({ version: 1, guides: GUIDES, guideFor: guideFor, guideById: guideById, guidesForRun: guidesForRun, unsureOption: UNSURE, sourceContext: sourceContext, wcagRefs: wcagRefs });
});
