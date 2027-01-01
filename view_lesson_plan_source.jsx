function _ensureLessonPlanA11yCss() {
  if (typeof document === 'undefined' || !document.head || typeof document.getElementById !== 'function' || typeof document.createElement !== 'function') return;
  if (document.getElementById('allo-lesson-plan-a11y-css')) return;
  var style = document.createElement('style');
  style.id = 'allo-lesson-plan-a11y-css';
  style.textContent = [
    '[data-lesson-plan="true"] :where(button, a, summary, input, select, textarea, label) { touch-action: manipulation; box-sizing: border-box; }',
    '[data-lesson-plan="true"] :where(button, a, summary, input, select, textarea, [tabindex]):focus-visible { outline: 3px solid #4f46e5; outline-offset: 2px; }',
    ':is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-lesson-plan="true"] :focus-visible { outline: 3px solid #fbbf24 !important; outline-offset: 2px !important; }',
    '.theme-contrast [data-lesson-plan="true"] :focus-visible, [data-reading-theme="highContrast"] [data-lesson-plan="true"] :focus-visible { outline: 3px solid #ffff00 !important; outline-offset: 2px !important; }',
    '@media screen {',
    '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) [data-lesson-plan="true"] :where(div, section, article, p, details, li)[class*="bg-"] { background-color: var(--allo-rt-surface-raised, #fffaf5) !important; background-image: none !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }',
    '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) [data-lesson-plan="true"] :where(span[class*="bg-"], [data-unit-path-node], [data-plan-added-resources], [data-plan-added-phase]) { background-color: var(--allo-rt-surface-muted, #f6dcc9) !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }',
    '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) [data-lesson-plan="true"] :where(h1, h2, h3, h4, h5, p, span, strong, li, label, legend, summary, kbd, div, svg) { color: var(--allo-rt-fg, #432714) !important; }',
    '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) [data-lesson-plan="true"] a { background-color: var(--allo-rt-control, #fffaf5) !important; color: var(--allo-rt-link, #1e4ed2) !important; }',
    '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) [data-lesson-plan="true"] :where(button, input:not([type="checkbox"]), select, textarea, summary) { background-color: var(--allo-rt-control, #fffaf5) !important; border: 1px solid var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }',
    '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) [data-lesson-plan="true"] :where(input, textarea)::placeholder { color: var(--allo-rt-muted, #5c3318) !important; opacity: 1 !important; }',
    '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) [data-lesson-plan="true"] button:is([aria-pressed="true"], [class~="bg-indigo-600"], [class~="bg-indigo-700"]):not(:disabled) { background-color: var(--allo-rt-link, #1e4ed2) !important; border-color: var(--allo-rt-link, #1e4ed2) !important; color: #ffffff !important; }',
    '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) [data-lesson-plan="true"] button:is([aria-pressed="true"], [class~="bg-indigo-600"], [class~="bg-indigo-700"]):not(:disabled) :where(span, svg) { color: #ffffff !important; }',
    '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-lesson-plan="true"][data-lesson-plan="true"] { color-scheme: dark; color: #f1f5f9; }',
    '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-lesson-plan="true"][data-lesson-plan="true"] :where(div, section, article, p, details, li)[class*="bg-"] { background-color: #1e293b !important; background-image: none !important; border-color: #475569 !important; color: #f1f5f9 !important; }',
    '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-lesson-plan="true"][data-lesson-plan="true"] :where(span[class*="bg-"], [data-unit-path-node], [data-plan-added-resources], [data-plan-added-phase]) { background-color: #0f172a !important; border-color: #64748b !important; color: #f1f5f9 !important; }',
    '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-lesson-plan="true"][data-lesson-plan="true"] :where(h1, h2, h3, h4, h5, p, span, strong, li, label, legend, summary, kbd, div) { color: #f1f5f9 !important; }',
    '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-lesson-plan="true"][data-lesson-plan="true"] :where(.text-indigo-600, .text-indigo-700, .text-indigo-800, .text-indigo-900, .text-blue-700, .text-blue-800) { color: #c7d2fe !important; }',
    '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-lesson-plan="true"][data-lesson-plan="true"] :where(.text-amber-800, .text-amber-900, .text-amber-950, .text-orange-700, .text-orange-800) { color: #fde68a !important; }',
    '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-lesson-plan="true"][data-lesson-plan="true"] :where(.text-emerald-700, .text-emerald-800, .text-green-700, .text-green-800) { color: #a7f3d0 !important; }',
    '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-lesson-plan="true"][data-lesson-plan="true"] :where(.text-purple-700, .text-purple-800, .text-violet-700) { color: #e9d5ff !important; }',
    '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-lesson-plan="true"][data-lesson-plan="true"] :where(.text-rose-800, .text-rose-900, .text-red-700) { color: #fecdd3 !important; }',
    '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-lesson-plan="true"][data-lesson-plan="true"] a { color: #93c5fd !important; }',
    '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-lesson-plan="true"][data-lesson-plan="true"] :where(button, input:not([type="checkbox"]), select, textarea, summary) { background-color: #0f172a !important; border: 1px solid #64748b !important; color: #f8fafc !important; }',
    '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-lesson-plan="true"][data-lesson-plan="true"] :where(input, textarea)::placeholder { color: #94a3b8 !important; opacity: 1 !important; }',
    '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-lesson-plan="true"][data-lesson-plan="true"] button:is([aria-pressed="true"], [class~="bg-indigo-600"], [class~="bg-indigo-700"]):not(:disabled) { background-color: #4338ca !important; border-color: #a5b4fc !important; color: #ffffff !important; }',
    '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-lesson-plan="true"][data-lesson-plan="true"] button:is([aria-pressed="true"], [class~="bg-indigo-600"], [class~="bg-indigo-700"]):not(:disabled) :where(span, svg) { color: #ffffff !important; }',
    '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-lesson-plan="true"][data-lesson-plan="true"] button:disabled { background-color: #0f172a !important; border: 1px dashed #64748b !important; color: #94a3b8 !important; opacity: 1 !important; }',
    '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-lesson-plan="true"][data-lesson-plan="true"] button:disabled :where(span, div, svg) { color: #94a3b8 !important; }',
    '  :is(.theme-contrast, [data-reading-theme="highContrast"]) [data-lesson-plan="true"][data-lesson-plan="true"] { color-scheme: dark; color: #ffff00; }',
    '  :is(.theme-contrast, [data-reading-theme="highContrast"]) [data-lesson-plan="true"][data-lesson-plan="true"] :where(div, section, article, p, details, li, span)[class*="bg-"] { background-color: #000000 !important; background-image: none !important; border-color: #ffff00 !important; color: #ffff00 !important; }',
    '  :is(.theme-contrast, [data-reading-theme="highContrast"]) [data-lesson-plan="true"][data-lesson-plan="true"] :where(h1, h2, h3, h4, h5, p, span, strong, li, label, legend, summary, kbd, div, a, svg) { color: #ffff00 !important; }',
    '  :is(.theme-contrast, [data-reading-theme="highContrast"]) [data-lesson-plan="true"][data-lesson-plan="true"] :where(button, input:not([type="checkbox"]), select, textarea, summary) { background-color: #000000 !important; border: 2px solid #ffff00 !important; color: #ffff00 !important; }',
    '  :is(.theme-contrast, [data-reading-theme="highContrast"]) [data-lesson-plan="true"][data-lesson-plan="true"] :where(input, textarea)::placeholder { color: #cbd5e1 !important; opacity: 1 !important; }',
    '  :is(.theme-contrast, [data-reading-theme="highContrast"]) [data-lesson-plan="true"][data-lesson-plan="true"] button:is([aria-pressed="true"], [class~="bg-indigo-600"], [class~="bg-indigo-700"]):not(:disabled) { background-color: #ffff00 !important; border: 2px solid #ffff00 !important; color: #000000 !important; }',
    '  :is(.theme-contrast, [data-reading-theme="highContrast"]) [data-lesson-plan="true"][data-lesson-plan="true"] button:is([aria-pressed="true"], [class~="bg-indigo-600"], [class~="bg-indigo-700"]):not(:disabled) :where(span, div, strong, svg) { color: #000000 !important; }',
    '  :is(.theme-contrast, [data-reading-theme="highContrast"]) [data-lesson-plan="true"][data-lesson-plan="true"] button:is([aria-pressed="true"], [class~="bg-indigo-600"], [class~="bg-indigo-700"]):not(:disabled) svg { color: #000000 !important; stroke: #000000 !important; }',
    '  :is(.theme-contrast, [data-reading-theme="highContrast"]) [data-lesson-plan="true"][data-lesson-plan="true"] button:hover:not(:disabled) { background-color: #ffff00 !important; border-color: #ffff00 !important; color: #000000 !important; }',
    '  :is(.theme-contrast, [data-reading-theme="highContrast"]) [data-lesson-plan="true"][data-lesson-plan="true"] button:hover:not(:disabled) :where(span, div, strong, svg) { color: #000000 !important; stroke: #000000 !important; }',
    '  :is(.theme-contrast, [data-reading-theme="highContrast"]) [data-lesson-plan="true"][data-lesson-plan="true"] button:is([aria-pressed="true"], [class~="bg-indigo-600"], [class~="bg-indigo-700"]):hover:not(:disabled) { background-color: #000000 !important; border-color: #ffff00 !important; color: #ffff00 !important; outline: 2px solid #ffffff !important; outline-offset: 1px !important; }',
    '  :is(.theme-contrast, [data-reading-theme="highContrast"]) [data-lesson-plan="true"][data-lesson-plan="true"] button:is([aria-pressed="true"], [class~="bg-indigo-600"], [class~="bg-indigo-700"]):hover:not(:disabled) :where(span, div, strong, svg) { color: #ffff00 !important; stroke: #ffff00 !important; }',
    '  :is(.theme-contrast, [data-reading-theme="highContrast"]) [data-lesson-plan="true"][data-lesson-plan="true"] button:disabled { background-color: #000000 !important; border: 2px dashed #94a3b8 !important; color: #cbd5e1 !important; opacity: 1 !important; }',
    '  :is(.theme-contrast, [data-reading-theme="highContrast"]) [data-lesson-plan="true"][data-lesson-plan="true"] button:disabled :where(span, div, svg) { color: #cbd5e1 !important; }',
    '}',
    '@media (forced-colors: active) { [data-lesson-plan="true"] :focus-visible { outline: 2px solid Highlight !important; outline-offset: 2px !important; } }',
    '@media (prefers-reduced-motion: reduce) { [data-lesson-plan="true"], [data-lesson-plan="true"] * { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; scroll-behavior: auto !important; } }'
  ].join('\n');
  document.head.appendChild(style);
}
_ensureLessonPlanA11yCss();

function projectStudentGuideValue(value, depth, seen) {
    if (typeof value === 'string' || typeof value === 'number') return value;
    var d = depth || 0;
    if (d > 20) return null;
    if (Array.isArray(value)) return value.map(function (entry) { return projectStudentGuideValue(entry, d + 1, seen); }).filter(function (entry) { return entry != null; });
    if (!value || typeof value !== 'object') return null;
    var stack = seen || [];
    if (stack.indexOf(value) !== -1) return null;
    stack.push(value);
    var kept = {};
    ['en', 'text', 'description', 'title', 'label', 'name', 'item', 'statement', 'instructions', 'studentTask', 'activity', 'steps', 'questions', 'prompt'].forEach(function (key) {
      if (Object.prototype.hasOwnProperty.call(value, key) && value[key] != null) {
        var next = projectStudentGuideValue(value[key], d + 1, stack);
        if (next != null) kept[key] = next;
      }
    });
    // Preserve home-language translation strings (e.g. es, fr, ar, zh-CN, text_en)
    // matching session_transport_module.js while keeping teacher-only keys excluded.
    Object.keys(value).forEach(function (key) {
      if (key === '__proto__' || key === 'constructor' || key === 'prototype' || Object.prototype.hasOwnProperty.call(kept, key)) return;
      if (typeof value[key] !== 'string') return;
      if (key === 'id' || key === 'q' || key === 'a') return;
      if (/^[a-z]{2,3}(?:-[A-Za-z0-9]{2,8})*$/.test(key) || /^(?:text|title|description|label|statement|instructions|prompt)_en$/.test(key)) {
        kept[key] = value[key];
      }
    });
    stack.pop();
    return Object.keys(kept).length ? kept : null;
  }
function projectStudentGuideData(data, mode) {
    var out = {};
    data = data && typeof data === 'object' && !Array.isArray(data) ? data : {};
    ["essentialQuestion","objectives","materialsNeeded","hook","directInstruction","guidedPractice","independentPractice","closure"].concat(['successCriteria', 'extensions', 'activities']).forEach(function (key) {
      if (mode !== 'study' && mode !== 'family' && ['hook', 'directInstruction', 'guidedPractice', 'independentPractice', 'closure'].indexOf(key) !== -1 && (typeof data[key] === 'string' || typeof data[key] === 'number')) return;
      if (data[key] != null) { var next = projectStudentGuideValue(data[key]); if (next != null) out[key] = next; }
    });
    return out;
  }

// Older saved plans may contain scalar lists or structured language/text fields.
// Select by presence, not truthiness: an intentionally cleared field or zero is meaningful.
function _lessonPlanTextKey(value) {
  const std = ['en', 'text', 'studentTask', 'activity', 'instructions', 'steps', 'description', 'title', 'label', 'name', 'item'].find(key =>
    Object.prototype.hasOwnProperty.call(value, key) && (
      typeof value[key] === 'string' || typeof value[key] === 'number'
      || (value[key] && typeof value[key] === 'object')
    ));
  if (std) return std;
  return Object.keys(value).find(key =>
    key !== '__proto__' && key !== 'constructor' && key !== 'prototype'
    && key !== 'id' && key !== 'q' && key !== 'a'
    && typeof value[key] === 'string'
    && (/^[a-z]{2,3}(?:-[A-Za-z0-9]{2,8})*$/.test(key) || /^(?:text|title|description|label|statement|instructions|prompt)_en$/.test(key)));
}
function _lessonPlanText(value) {
  if (typeof value === 'string' || typeof value === 'number') return String(value);
  if (Array.isArray(value)) return value.map(_lessonPlanText).filter(Boolean).join('\n');
  if (value && typeof value === 'object') {
    const key = _lessonPlanTextKey(value);
    return key ? _lessonPlanText(value[key]) : '';
  }
  return '';
}
function _lessonPlanEditedText(previous, value) {
  if (previous && typeof previous === 'object' && !Array.isArray(previous)) {
    const key = _lessonPlanTextKey(previous);
    return key ? { ...previous, [key]: _lessonPlanEditedText(previous[key], value) } : { ...previous, text: value };
  }
  return value;
}

function _lessonPlanHeaderMode(resource, isIndependentMode, isParentMode) {
  const saved = resource && resource.config && resource.config.generationInputs ? resource.config.generationInputs.mode : null;
  if (saved === 'study') return 'student';
  if (saved === 'family') return 'parent';
  if (saved === 'teacher') return 'teacher';
  return isIndependentMode ? 'student' : (isParentMode ? 'parent' : 'teacher');
}
// Shared criterion key and rollup rules live in UtilsPure; the fallbacks below
// apply the same rules if that module has not loaded yet.
function _lessonPlanCriterionKey(value) {
  const modules = typeof window !== 'undefined' && window.AlloModules;
  if (modules && modules.UtilsPure && typeof modules.UtilsPure.successCriterionKey === 'function') return modules.UtilsPure.successCriterionKey(value);
  if (modules && modules.QuizLiveAggregators && typeof modules.QuizLiveAggregators.normalizeConceptId === 'function') return modules.QuizLiveAggregators.normalizeConceptId(value);
  let s = String(value == null ? '' : value).trim().toLowerCase().replace(/^["'`(\[]+|["'`)\]]+$/g, '');
  while (/^(the |a |an )/.test(s)) s = s.replace(/^(the |a |an )/, '');
  return s.replace(/\s+/g, ' ').replace(/[.,;:!?]+$/, '').trim();
}
function _lessonPlanRollup(planData, rollup) {
  const utils = typeof window !== 'undefined' && window.AlloModules && window.AlloModules.UtilsPure;
  if (utils && typeof utils.resolvePlanCriterionRollup === 'function') return utils.resolvePlanCriterionRollup(planData, rollup);
  const r = rollup && typeof rollup === 'object' && rollup.byConcept && typeof rollup.byConcept === 'object' ? rollup : null;
  if (!r) return { status: 'none', byKey: {} };
  const info = { quizId: r.quizId == null ? null : String(r.quizId), quizTitle: typeof r.quizTitle === 'string' ? r.quizTitle.trim() : '', quizMode: String(r.quizMode || 'exit-ticket'), sessionLabel: typeof r.sessionLabel === 'string' ? r.sessionLabel : '', sessionCode: typeof r.sessionCode === 'string' ? r.sessionCode : '' };
  if (info.quizMode === 'pre-check') return { status: 'pre-check', byKey: {}, ...info };
  const savedQuizId = planData && planData.successCriteriaQuizId != null && planData.successCriteriaQuizId !== '' ? String(planData.successCriteriaQuizId) : '';
  if (savedQuizId && info.quizId !== savedQuizId) return { status: 'other-quiz', byKey: {}, ...info };
  const byKey = Object.create(null);
  Object.keys(r.byConcept).forEach(label => {
    const key = _lessonPlanCriterionKey(label), s = r.byConcept[label];
    if (!key || key === '__proto__' || key === 'constructor' || key === 'prototype' || !s || typeof s !== 'object') return;
    const bucket = byKey[key] || (byKey[key] = { met: 0, partial: 0, total: 0 });
    ['met', 'partial', 'total'].forEach(field => { bucket[field] += Number.isFinite(Number(s[field])) ? Number(s[field]) : 0; });
  });
  return { status: 'match', byKey, ...info };
}
function _lessonPlanCriterionText(value) {
  return _lessonPlanText(value && typeof value === 'object' && !Array.isArray(value) && 'statement' in value ? value.statement : value);
}
function _lessonPlanEditedCriterion(previous, value) {
  if (previous && typeof previous === 'object' && !Array.isArray(previous) && 'statement' in previous) return { ...previous, statement: _lessonPlanEditedText(previous.statement, value) };
  return _lessonPlanEditedText(previous, value);
}

function PlanningInputsSummary(props) {
  const record = props.resource?.config?.generationInputs;
  const [expanded, setExpanded] = React.useState(null);
  const resourceKey = String(props.resource?.id);
  const isExpanded = expanded === resourceKey;
  const label = (key, fallback) => { const value = typeof props.t === 'function' ? props.t('lesson_plan.inputs.' + key) : ''; return typeof value === 'string' && value && value !== 'lesson_plan.inputs.' + key ? value : fallback; };
  const valid = record?.version === 1 && ['teacher','study','family'].includes(record.mode)
    && Array.isArray(record.summaries) && Array.isArray(record.inventory);
  if (!valid) return <p className="mb-4 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700">{label('not_recorded', 'Input versions were not recorded for this saved guide.')}</p>;
  const history = Array.isArray(props.history) ? props.history : [];
  const comparison = isExpanded ? window.AlloModules?.UtilsPure?.getPlanningInputStatus?.(record, props.history) : null;
  const _statusLabels = {
    same: 'Recorded contribution matches', changed: 'Recorded contribution differs',
    missing: 'Resource missing', ambiguous: 'Resource ID is ambiguous', unavailable: 'Comparison unavailable'
  };
  const statusLabel = status => label('comparison_' + status + '_item',
    (status && Object.prototype.hasOwnProperty.call(_statusLabels, status)) ? _statusLabels[status] : 'Comparison unavailable');
  const statusRank = { changed: 5, missing: 4, ambiguous: 3, unavailable: 2, same: 1 };
  const pickStatus = (a, b) => {
    if (!a) return b;
    if (!b) return a;
    return (statusRank[b] || 0) > (statusRank[a] || 0) ? b : a;
  };
  const isDirectEntry = (item) => Boolean(item && (item.id === '__input__' || (item.id == null && item.type === 'source-input')));
  // Merge summaries + inventory into one compact row per resource (deduplicating direct source entries and repeated library items).
  const unifiedRows = [];
  const rowByKey = new Map();
  const addEntry = (item, index, fromInventory) => {
    if (!item || typeof item !== 'object' || typeof item.title !== 'string') return;
    const direct = isDirectEntry(item);
    const key = direct ? '__direct__' : (item.id != null ? 'id:' + String(item.id) + ':' + String(item.type || '') : 'anon:' + (fromInventory ? 'inv:' : 'sum:') + index);
    const compItem = comparison?.[fromInventory ? 'inventory' : 'summaries']?.[index] || null;
    const st = compItem?.status || null;
    const previewText = !fromInventory
      ? (typeof item.preview === 'string' && item.preview.trim() ? item.preview.trim() : (typeof compItem?.resolvedText === 'string' && compItem.resolvedText.trim() ? compItem.resolvedText.trim() : ''))
      : '';
    let row = rowByKey.get(key);
    if (!row) {
      row = {
        key,
        id: direct ? '__input__' : item.id,
        type: item.type,
        title: item.title,
        direct,
        inSummary: false,
        inInventory: false,
        kinds: [],
        partial: false,
        status: null,
        totalChars: 0,
        previews: [],
      };
      rowByKey.set(key, row);
      unifiedRows.push(row);
    }
    if (fromInventory) {
      row.inInventory = true;
    } else {
      row.inSummary = true;
      if (typeof item.kind === 'string' && item.kind.trim() && !row.kinds.includes(item.kind.trim())) row.kinds.push(item.kind.trim());
      if (item.partial) row.partial = true;
      if (Number.isFinite(Number(item.characters))) row.totalChars += Number(item.characters);
      if (previewText) {
        const heading = typeof item.kind === 'string' && item.kind.trim() ? item.kind.trim() : '';
        row.previews.push({ heading, text: previewText, partial: !!item.partial, chars: Number(item.characters) || previewText.length });
      }
    }
    row.status = pickStatus(row.status, st);
  };
  record.summaries.forEach((item, index) => addEntry(item, index, false));
  if (record.inventoryStatus === 'recorded') {
    record.inventory.forEach((item, index) => addEntry(item, index, true));
  }
  const renderUnifiedRow = (row) => {
    const matches = row.id == null || row.direct ? [] : history.filter(resource => resource && String(resource.id) === String(row.id));
    const canOpen = !row.direct && row.id != null && matches.length === 1 && matches[0].type === row.type && typeof props.onOpen === 'function';
    const inclusionBadge = row.inSummary && row.inInventory
      ? label('badge_summary_and_link', 'Summary + Linkable')
      : row.inSummary
        ? label('badge_summary_only', 'Summary supplied')
        : label('badge_inventory_only', 'Title & ID only');
    const inclusionCls = row.inSummary && row.inInventory
      ? 'bg-indigo-50 text-indigo-800 border-indigo-200'
      : row.inSummary
        ? 'bg-sky-50 text-sky-800 border-sky-200'
        : 'bg-slate-100 text-slate-700 border-slate-200';
    const statusCls = row.status === 'same'
      ? 'text-emerald-800'
      : (row.status === 'unavailable' && row.direct ? 'text-slate-600' : 'text-amber-900');
    return <li key={row.key} data-planning-input-row={row.key} className="rounded-lg border border-slate-200 bg-white p-3">
      <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
        <div className="min-w-0 flex-1 basis-48 break-words">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-semibold text-slate-900">{row.title}</span>
            <span className={'inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-semibold ' + inclusionCls}>{inclusionBadge}</span>
          </div>
          {(row.kinds.length > 0 || row.partial) && <span className="block text-xs text-slate-600 mt-0.5">{row.kinds.join(' · ')}{row.partial ? (row.kinds.length ? ' · ' : '') + label('partial', 'partial excerpt') : ''}</span>}
          {row.status && <span className={'mt-1 block text-xs font-semibold ' + statusCls}>{statusLabel(row.status)}</span>}
          {row.direct && <span className="block text-xs text-slate-600 mt-0.5">{label('direct_input', 'Source text was supplied directly; it is not a saved library resource.')}</span>}
          {!row.direct && row.id != null && matches.length !== 1 && <span className="block text-xs text-amber-900 mt-0.5">{matches.length ? label('ambiguous', 'More than one resource has this ID; opening is unavailable.') : label('missing', 'This resource is not in the current library.')}</span>}
        </div>
        {canOpen && <button type="button" onClick={() => props.onOpen(row.id)} aria-label={label('open', 'Open current resource') + ': ' + row.title} className="min-h-11 rounded-lg border border-indigo-600 px-3 py-2 text-sm font-semibold text-indigo-800 hover:bg-indigo-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2">{label('open', 'Open current resource')}</button>}
      </div>
      {row.previews.length > 0 && (
        <details data-planning-summary-preview onKeyDown={e => { if (e.key !== 'Escape' || e.defaultPrevented || !e.currentTarget.open || e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229) return; e.preventDefault(); e.stopPropagation(); e.currentTarget.open = false; e.currentTarget.querySelector('summary')?.focus(); }} className="mt-2 rounded-md border border-slate-200 bg-slate-50/80 text-xs text-slate-700">
          <summary className="min-h-11 flex items-center cursor-pointer select-none px-2.5 py-1.5 font-semibold text-indigo-800 hover:text-indigo-950 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600">
            {label('view_summary', 'View supplied summary')}{row.totalChars > 0 ? ` (${row.totalChars.toLocaleString()} chars)` : ''}
          </summary>
          <div className="space-y-2 border-t border-slate-200 px-2.5 py-2">
            {row.previews.map((pv, pIdx) => (
              <div key={pIdx}>
                {row.previews.length > 1 && pv.heading && <p className="mb-1 text-xs font-bold text-slate-600">{pv.heading}</p>}
                <pre className="m-0 max-h-48 overflow-y-auto whitespace-pre-wrap break-words font-sans text-xs leading-relaxed text-slate-800">{pv.text}</pre>
              </div>
            ))}
          </div>
        </details>
      )}
    </li>;
  };
  return <details key={String(props.resource?.id)} data-planning-recorded-inputs onKeyDown={e => { if (e.key !== 'Escape' || e.defaultPrevented || !e.currentTarget.open || e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229) return; e.preventDefault(); e.stopPropagation(); e.currentTarget.open = false; e.currentTarget.querySelector('summary')?.focus(); }} onToggle={event => setExpanded(event.currentTarget.open ? resourceKey : null)} className="mb-4 rounded-xl border border-indigo-200 bg-white/80 text-slate-900">
    <summary className="min-h-11 cursor-pointer rounded-xl px-4 py-3 font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600">{label('title', 'Inputs supplied at generation time')}</summary>
    <div className="space-y-3 px-4 pb-4">
      <p className="text-sm text-slate-700">{label(record.mode, record.mode === 'teacher' ? 'Teacher lesson plan' : record.mode === 'study' ? 'Student study guide' : 'Family guide')}. {label('scope', 'This records the summaries and inventory supplied to generation. It does not prove every resource was used or verify the plan’s accuracy.')}</p>
      {isExpanded && <section className="rounded-lg border border-slate-200 bg-white p-3" aria-label={label('comparison_title', 'Compare recorded inputs')} data-planning-comparison>
        <h3 className="text-sm font-bold">{label('comparison_title', 'Compare recorded inputs')}</h3>
        <p role="status" aria-live="polite" aria-atomic="true" className="mt-1 text-sm font-semibold">{comparison ? label('comparison_' + comparison.status, comparison.status === 'attention' ? 'Some recorded inputs need review.' : comparison.status === 'same' ? 'The comparable recorded inputs match.' : 'Some inputs cannot be compared reliably.') : label('comparison_tools', 'Comparison tools are not available yet. Close and reopen this section to try again.')}</p>
        <p className="mt-1.5 text-xs text-slate-700">{label('comparison_note', 'Checks the recorded summaries and inventory entries against the same resources in your current library. It does not check every teaching detail or change this guide.')}</p>
        {comparison?.status === 'unavailable' || comparison?.summaries.some(item => item.status === 'unavailable') || comparison?.inventory.some(item => item.status === 'unavailable') ? <p className="mt-1.5 text-xs text-slate-600">{label('comparison_limits', 'Reading selections and source-input settings are not reconstructed from older records. Missing versions, changed resource types, or incomplete tracking are shown as unavailable.')}</p> : null}
        {record.summaries.some(item => item?.partial) && <p className="mt-1.5 text-xs text-slate-600">{label('comparison_partial', 'Only the recorded excerpt length is compared.')}</p>}
      </section>}
      {!record.traceComplete && <p className="text-sm text-amber-900">{label('untraced', 'Detailed input tracking was unavailable for this generation.')}</p>}
      {unifiedRows.length > 0 && <section aria-label={label('supplied_resources', 'Supplied resources')}>
        <h3 className="mb-2 text-sm font-bold">{label('supplied_resources', 'Supplied resources')} ({unifiedRows.length})</h3>
        <ul className="space-y-2">{unifiedRows.map(renderUnifiedRow)}</ul>
      </section>}
      {record.inventoryStatus === 'untraced' && <p className="text-sm text-amber-900">{label('custom_inventory', 'A custom inventory was supplied, but its resource identities were not recorded.')}</p>}
      {record.projection === 'local-excerpt-v1' && <p className="text-sm text-slate-700">{label('local', 'Only the context excerpt supplied to the local model is listed. No asset inventory was supplied.')}</p>}
    </div>
  </details>;
}

// Resources in the plan's unit that its recorded inventory never listed, i.e. made or
// added after it. Worked out on every render and never saved into the plan, so teacher
// edits stay untouched and a deleted resource simply drops out.
const _LESSON_PLAN_PHASE_TYPES = {
  hook: ['image', 'adventure', 'persona'],
  directInstruction: ['analysis', 'simplified', 'glossary', 'anchor-chart', 'note-taking', 'word-sounds'],
  guidedPractice: ['outline', 'brainstorm', 'timeline', 'concept-sort', 'dbq', 'faq', 'memory-aid'],
  independentPractice: ['sentence-frames', 'math', 'storyforge-config', 'applied-challenge'],
  closure: ['quiz', 'stem-assessment']
};
function _lessonPlanUnit(value) {
  const unit = value == null ? '' : String(value).trim();
  return !unit || unit === 'all' || unit === 'uncategorized' ? null : unit;
}
function _lessonPlanAddedResources(plan, history) {
  const record = plan && plan.config && plan.config.generationInputs;
  if (!record || record.version !== 1 || record.mode !== 'teacher' || record.inventoryStatus !== 'recorded'
    || !Array.isArray(record.inventory) || !Array.isArray(record.summaries)) return null;
  const known = new Set(record.inventory.concat(record.summaries).map(item => item && item.id != null ? String(item.id) : '').filter(Boolean));
  const unit = _lessonPlanUnit(plan.unitId != null ? plan.unitId : plan.config.unitId);
  const items = Array.isArray(history) ? history.filter(Boolean) : [];
  const counts = Object.create(null);
  items.forEach(item => { if (item.id != null) counts[String(item.id)] = (counts[String(item.id)] || 0) + 1; });
  const seen = new Set();
  // UtilsPure also honours a teacher's own choice of lesson part; the table is its fallback copy.
  const shared = window.AlloModules && window.AlloModules.UtilsPure && window.AlloModules.UtilsPure.lessonPhaseFor;
  const phaseOf = item => typeof shared === 'function' ? shared(item).phase
    : Object.keys(_LESSON_PLAN_PHASE_TYPES).find(phase => _LESSON_PLAN_PHASE_TYPES[phase].includes(item.type));
  return items.filter(item => {
    if (item.id == null || typeof item.type !== 'string' || item._fullPackPlannedArtifact) return false;
    const id = String(item.id);
    if (id === String(plan.id) || known.has(id) || seen.has(id)) return false;
    if (['lesson-plan', 'udl-advice', 'alignment-report', 'gemini-bridge'].includes(item.type) || item.type.indexOf('submission') !== -1) return false;
    if (_lessonPlanUnit(item.unitId != null ? item.unitId : item.config && item.config.unitId) !== unit) return false;
    seen.add(id);
    return true;
  }).map(item => ({
    id: String(item.id), type: item.type, title: _lessonPlanText(item.title).trim(), openable: counts[String(item.id)] === 1,
    phase: phaseOf(item) || 'other'
  }));
}
function LessonPlanAddedList(props) {
  const { items, onOpen, tl } = props;
  return <ul className="mt-1 space-y-1">{items.map(item => {
    const title = item.title || tl('lesson_plan.added_untitled', 'Untitled resource');
    return <li key={item.id} className="flex min-w-0 flex-wrap items-center justify-between gap-2 text-sm text-slate-800">
      <span className="min-w-0 flex-1 basis-40 break-words">{title}</span>
      {item.openable && typeof onOpen === 'function' && <button type="button" onClick={() => onOpen(item.id)} aria-label={tl('lesson_plan.added_open', 'Open') + ': ' + title} className="min-h-11 rounded-lg border border-indigo-600 bg-white px-3 py-1 text-sm font-semibold text-indigo-800 hover:bg-indigo-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600">{tl('lesson_plan.added_open', 'Open')}</button>}
    </li>;
  })}</ul>;
}
function LessonPlanAddedPhase(props) {
  return <div data-plan-added-phase={props.phase} className="mt-3 rounded-lg border border-dashed border-amber-500 bg-amber-50 p-2 no-print">
    <p className="text-xs font-bold text-amber-950">{props.tl('lesson_plan.added_heading', 'Added after this plan')}</p>
    <LessonPlanAddedList items={props.items} onOpen={props.onOpen} tl={props.tl} />
  </div>;
}
function _lessonPlanAiDoor(t) {
  try {
    if (typeof window !== 'undefined' && typeof window.__alloAiSetupDoorway === 'function') {
      return window.__alloAiSetupDoorway('text', t);
    }
    if (typeof window !== 'undefined') {
      if (window.__alloStudentAiDisabled === true || window.__alloAiSecretsLocked === true) {
        return { disabled: true, available: false, title: (typeof t === 'function' && t('ai.setup_required')) || 'AI is currently unavailable' };
      }
      if (typeof window.__alloAiUsable === 'function' && window.__alloAiUsable('text') === false) {
        return { disabled: true, available: false, title: (typeof t === 'function' && t('ai.setup_required')) || 'Set up AI to use this feature' };
      }
    }
  } catch (_) {}
  return { disabled: false };
}
// Which added resources the teacher chose to leave out of view. Kept on this device, not in the
// plan: a change to the plan would mark its script and audit as out of date. Storage can be
// blocked, so the same list also lives in memory.
const _LESSON_PLAN_KEPT_STORE = 'alloflow_plan_added_kept';
let _lessonPlanKeptMemory = null;
function _lessonPlanKeptAll() {
  if (_lessonPlanKeptMemory) return _lessonPlanKeptMemory;
  let rows = [];
  try { rows = JSON.parse(localStorage.getItem(_LESSON_PLAN_KEPT_STORE) || '[]', function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; }); } catch (_) {}
  _lessonPlanKeptMemory = (Array.isArray(rows) ? rows : []).filter(row => Array.isArray(row) && typeof row[0] === 'string' && Array.isArray(row[1]));
  return _lessonPlanKeptMemory;
}
function _lessonPlanKeptIds(planId) {
  const row = _lessonPlanKeptAll().find(entry => entry[0] === planId);
  return row ? row[1].map(String) : [];
}
function _lessonPlanKeep(planId, ids) {
  _lessonPlanKeptMemory = _lessonPlanKeptAll().filter(entry => entry[0] !== planId).concat([[planId, ids]]).slice(-60);
  try { if (typeof window !== 'undefined' && typeof window.__alloSafeSetItem === 'function') window.__alloSafeSetItem(_LESSON_PLAN_KEPT_STORE, JSON.stringify(_lessonPlanKeptMemory)); else localStorage.setItem(_LESSON_PLAN_KEPT_STORE, JSON.stringify(_lessonPlanKeptMemory)); } catch (_) {}
}
function LessonPlanKeptLine({ count, onShow, showRef, tl }) {
  return <p data-plan-added-kept className="mb-4 flex flex-wrap items-center gap-x-2 text-sm text-slate-700 no-print">
    <span>{count === 1 ? tl('lesson_plan.added_kept_one', '1 resource added after this plan') : tl('lesson_plan.added_kept_many', '{count} resources added after this plan').replace('{count}', count)}</span>
    <button type="button" ref={showRef} onClick={onShow} aria-label={tl('lesson_plan.added_show_label', 'Show resources added after this plan')} className="min-h-11 rounded-lg px-2 text-sm font-bold text-indigo-700 underline hover:bg-indigo-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600">{tl('lesson_plan.added_show', 'Show')}</button>
  </p>;
}
function LessonPlanAddedNotice(props) {
  const { items, tl } = props;
  const aiDoor = props.aiDoor || _lessonPlanAiDoor(props.t);
  const aiOff = !!(aiDoor && (aiDoor.disabled || aiDoor.available === false));
  const aiTitle = aiOff ? (aiDoor.title || (typeof props.t === 'function' && props.t('ai.setup_required')) || 'Set up AI to use this feature') : undefined;
  const other = items.filter(item => item.phase === 'other');
  const titles = items.map(item => item.title || tl('lesson_plan.added_untitled', 'Untitled resource')).join(', ');
  return <section data-plan-added-resources aria-label={tl('lesson_plan.added_heading', 'Added after this plan')} className="mb-4 rounded-xl border border-amber-400 bg-amber-50 p-3 text-sm text-amber-950 no-print">
    <div className="flex items-start justify-between gap-2">
      <p className="font-bold min-w-0">{items.length === 1 ? tl('lesson_plan.added_one', 'One resource was made after this plan:') : tl('lesson_plan.added_many', '{count} resources were made after this plan:').replace('{count}', items.length)} <span className="font-normal">{titles}</span></p>
      <button type="button" data-plan-added-dismiss ref={props.keepRef} onClick={props.onKeep} aria-label={tl('lesson_plan.keep_as_is_label', 'Keep as-is: hide resources added after this plan')} title={tl('lesson_plan.keep_as_is_label', 'Keep as-is: hide resources added after this plan')} className="shrink-0 min-h-11 rounded-lg border border-amber-300 bg-white px-2.5 py-1.5 text-xs font-bold text-amber-950 hover:bg-amber-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600">
        {tl('lesson_plan.keep_as_is', 'Keep as-is')}
      </button>
    </div>
    <p className="mt-1">{tl('lesson_plan.added_note', 'They are listed under the matching parts of the plan below. The plan text has not changed.')}</p>
    {other.length > 0 && <div className="mt-2"><p className="font-semibold">{tl('lesson_plan.added_other', 'Other resources')}</p><LessonPlanAddedList items={other} onOpen={props.onOpen} tl={tl} /></div>}
    {props.canUpdate ? <div className="mt-2 flex flex-wrap items-center gap-2">
      <button type="button" data-plan-update onClick={props.onUpdate} disabled={!!props.isProcessing || aiOff} title={aiTitle} className="min-h-11 rounded-lg bg-indigo-700 px-3 py-2 text-sm font-bold text-white hover:bg-indigo-800 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2">{tl('lesson_plan.update_plan', 'Make an updated plan')}</button>
      <span>{tl('lesson_plan.update_plan_note', 'Writes a new plan that includes these resources. This plan stays in your history.')}</span>
      {aiOff && typeof window !== 'undefined' && typeof window.AlloAiSetupNotice === 'function' ? React.createElement(window.AlloAiSetupNotice, { t: props.t, className: 'inline-flex min-h-11 items-center gap-2 rounded-lg border border-amber-300 bg-white px-3 py-2 text-start text-xs font-semibold text-amber-900' }) : null}
    </div> : props.otherUnit ? <p className="mt-2">{tl('lesson_plan.update_plan_other_unit', 'To make an updated plan, open this plan’s unit first.')}</p> : null}
  </section>;
}

LessonPlanView.addedResources = _lessonPlanAddedResources;



function LessonPlanListEditor({ field, value, onChange, t }) {
  const list = Array.isArray(value) ? value : value == null ? [] : [value];
  const tr = (key, fallback) => t('lesson_plan.' + key) || fallback;
  const noun = field === 'objectives' ? tr('objective_item', 'Objective') : tr('material_item', 'Material');
  const inputs = React.useRef([]), add = React.useRef(null), focus = React.useRef(null);
  const [removed, setRemoved] = React.useState(null);
  const safeStringify = (v) => { try { return JSON.stringify(v); } catch (_) { return String(v); } };
  const signature = safeStringify(list);
  React.useEffect(() => { if (removed && removed.after !== signature) setRemoved(null); }, [signature, removed]);
  const undo = () => {
    if (!removed || removed.after !== signature) return;
    focus.current = removed.index;
    onChange(field, previous => {
      const next = Array.isArray(previous) ? previous.slice() : previous == null ? [] : [previous];
      if (safeStringify(next) !== removed.after) return previous;
      next.splice(removed.index, 0, removed.item);
      return next;
    });
    setRemoved(null);
  };
  React.useLayoutEffect(() => { if (focus.current !== null) { (inputs.current[focus.current] || add.current)?.focus(); focus.current = null; } }, [value]);
  const action = (index, kind) => {
    const expected = safeStringify(list[index]);
    focus.current = kind === 'add' ? list.length : kind === 'up' ? index - 1 : kind === 'down' ? index + 1 : Math.min(index, list.length - 2);
    if (kind === 'remove') setRemoved({ item: list[index], index, after: safeStringify(list.filter((_, itemIndex) => itemIndex !== index)) });
    else setRemoved(null);
    onChange(field, previous => {
      const next = Array.isArray(previous) ? previous.slice() : previous == null ? [] : [previous];
      if (kind === 'add') return next.concat('');
      if (safeStringify(next[index]) !== expected) return previous;
      if (kind === 'remove') next.splice(index, 1);
      else { const target = index + (kind === 'up' ? -1 : 1); if (target < 0 || target >= next.length) return previous; [next[index], next[target]] = [next[target], next[index]]; }
      return next;
    });
  };
  const button = 'min-h-11 rounded-lg border border-indigo-300 bg-white px-3 py-2 text-sm font-semibold text-indigo-900 hover:bg-indigo-50 focus-visible:ring-2 focus-visible:ring-indigo-600 disabled:opacity-50';
  return <div className="space-y-3" data-lesson-list={field}>
    {list.map((item, index) => <div key={index} className="space-y-2 rounded-lg border border-slate-200 p-2">
      <label className="block text-sm font-bold text-slate-900">{noun} {index + 1}<textarea aria-label={noun + ' ' + (index + 1)} ref={node => { inputs.current[index] = node; }} className="mt-1 w-full rounded-lg border border-slate-400 bg-white p-2 text-sm font-normal text-slate-900 focus-visible:ring-2 focus-visible:ring-indigo-600" rows={2} value={_lessonPlanText(item)} onChange={event => { const value = event.target.value; onChange(field, previous => _lessonPlanEditedText(previous, value), index); }} /></label>
      <div className="flex flex-wrap gap-2">
        <button type="button" className={button} disabled={index === 0} aria-label={tr('move_up', 'Move up') + ': ' + noun + ' ' + (index + 1)} onClick={() => action(index, 'up')}>{tr('move_up', 'Move up')}</button>
        <button type="button" className={button} disabled={index === list.length - 1} aria-label={tr('move_down', 'Move down') + ': ' + noun + ' ' + (index + 1)} onClick={() => action(index, 'down')}>{tr('move_down', 'Move down')}</button>
        <button type="button" className={button} aria-label={tr('remove_item', 'Remove') + ': ' + noun + ' ' + (index + 1)} onClick={() => action(index, 'remove')}>{tr('remove_item', 'Remove')}</button>
      </div>
    </div>)}
    {removed && removed.after === signature && <div className="flex flex-wrap items-center gap-2 rounded-lg border border-indigo-200 bg-indigo-50 p-2"><span role="status" className="text-sm text-slate-900">{noun} {tr('item_removed', 'removed.')}</span><button type="button" className={button} onClick={undo}>{tr('undo_remove', 'Undo removal')}</button></div>}
    <button ref={add} type="button" className={button} onClick={() => action(-1, 'add')}>{field === 'objectives' ? tr('add_objective', 'Add objective') : tr('add_material', 'Add material')}</button>
  </div>;
}
function _lessonPlanScriptTiming(data) {
  const versions = Array.isArray(data.teachingScripts) ? data.teachingScripts : [];
  const latestWhole = [...versions].reverse().find(version => version?.schemaVersion !== 1 && version?.scope === 'lesson');
  const timed = latestWhole && Number.isInteger(latestWhole.durationMinutes) && latestWhole.durationMinutes > 0 && latestWhole.durationMinutes <= 240
    && Array.isArray(latestWhole.steps) && latestWhole.steps.length && latestWhole.steps.every(step => Number.isInteger(step?.minutes) && step.minutes > 0 && step.minutes <= 60)
    && latestWhole.steps.reduce((sum, step) => sum + step.minutes, 0) === latestWhole.durationMinutes ? latestWhole : null;
  return { latestWhole, timed };
}
// Authored phase timing ({ label, minutes }) for plans without a timed whole-lesson script.
function _lessonPlanPlannedTiming(data) {
  return (Array.isArray(data.timing) ? data.timing : []).filter(step => step && typeof step === 'object'
    && _lessonPlanText(step.label).trim() && Number.isInteger(step.minutes) && step.minutes > 0 && step.minutes <= 240);
}
function _lessonPlanBilingualText(value) {
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    const localeKeys = Object.keys(value).filter(k =>
      k !== 'en' && k !== 'id' && k !== 'q' && k !== 'a'
      && k !== '__proto__' && k !== 'constructor' && k !== 'prototype'
      && typeof value[k] === 'string' && value[k].trim()
      && /^[a-z]{2,3}(?:-[A-Za-z0-9]{2,8})*$/.test(k));
    if (localeKeys.length > 0 && typeof value.en === 'string' && value.en.trim()) {
      const targetStr = String(value[localeKeys[0]]).trim();
      const enStr = String(value.en).trim();
      if (targetStr && enStr && targetStr !== enStr) {
        return targetStr + '\n\n--- ENGLISH TRANSLATION ---\n\n' + enStr;
      }
    }
  }
  return _lessonPlanText(value);
}
// A list prints its own language first and then one translation block, so the label and box
// are not repeated under every line.
const _LESSON_PLAN_TRANSLATION_MARK = '--- ENGLISH TRANSLATION ---';
function _lessonPlanSplitTranslation(value) {
  const text = _lessonPlanBilingualText(value);
  const at = text.indexOf(_LESSON_PLAN_TRANSLATION_MARK);
  const source = at < 0 ? '' : text.slice(0, at).trim();
  // Nothing before the marker: keep the text whole instead of showing an empty line.
  return source ? { source, translation: text.slice(at + _LESSON_PLAN_TRANSLATION_MARK.length).trim() } : { source: text, translation: '' };
}
function _lessonPlanBoldTranslation(value) {
  const part = _lessonPlanSplitTranslation(value);
  return { source: part.source, translation: part.translation ? '**' + part.translation.replace(/\*\*/g, '') + '**' : '' };
}
function LessonPlanTranslations({ parts, heading, BilingualFieldRenderer }) {
  const rows = parts.map(part => part ? part.translation : '').filter(Boolean);
  if (!rows.length) return null;
  const body = heading ? rows.join('\n\n')
    : rows.length === 1 ? rows[0]
    : rows.map(row => /^(?:[-*•]|\d+\.)\s/.test(row) ? row : '- ' + row).join('\n');
  return <div data-lesson-translations><BilingualFieldRenderer text={'\n\n' + _LESSON_PLAN_TRANSLATION_MARK + '\n\n' + body} /></div>;
}
function _lessonPlanPlain(value) {
  return _lessonPlanBilingualText(value).replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/\*\*|__/g, '').replace(/^#+\s*/gm, '').trim();
}
function _lessonPlanExportPalette(readingTheme) {
  const key = String(readingTheme || 'default');
  const palettes = {
    warm:         { bg: '#fff1e6', fg: '#432714', cardBg: '#fffaf5', eqBg: '#f6dcc9', border: '#a85b2f', accent: '#c2410c', title: '#432714', heading: '#7c2d12', muted: '#5c3318', scheme: 'light' },
    sepia:        { bg: '#f3eadb', fg: '#2a1f13', cardBg: '#fbf6ec', eqBg: '#ede0ca', border: '#8c6d46', accent: '#92400e', title: '#2a1f13', heading: '#78350f', muted: '#574229', scheme: 'light' },
    blue:         { bg: '#eef5fc', fg: '#16304b', cardBg: '#f8fbff', eqBg: '#dcebfa', border: '#3b82f6', accent: '#1d4ed8', title: '#16304b', heading: '#1e3a8a', muted: '#2c4c6e', scheme: 'light' },
    green:        { bg: '#eef7ec', fg: '#123f21', cardBg: '#f7fcf6', eqBg: '#d9eed6', border: '#15803d', accent: '#15803d', title: '#123f21', heading: '#14532d', muted: '#215732', scheme: 'light' },
    rose:         { bg: '#fdf0f4', fg: '#561530', cardBg: '#fff8fa', eqBg: '#f9dce5', border: '#be185d', accent: '#be123c', title: '#561530', heading: '#881337', muted: '#752344', scheme: 'light' },
    dyslexia:     { bg: '#faf6e8', fg: '#1c1917', cardBg: '#fffdf5', eqBg: '#f2ead2', border: '#a16207', accent: '#92400e', title: '#1c1917', heading: '#78350f', muted: '#44403c', scheme: 'light' },
    dim:          { bg: '#b7bec6', fg: '#0b0e14', cardBg: '#c9cfd6', eqBg: '#d7dbe0', border: '#475569', accent: '#1e3a8a', title: '#0b0e14', heading: '#0b0e14', muted: '#1e293b', scheme: 'light' },
    dark:         { bg: '#0f172a', fg: '#f1f5f9', cardBg: '#1e293b', eqBg: '#1e1b4b', border: '#475569', accent: '#818cf8', title: '#e0e7ff', heading: '#c7d2fe', muted: '#cbd5e1', scheme: 'dark' },
    highContrast: { bg: '#000000', fg: '#ffff00', cardBg: '#000000', eqBg: '#000000', border: '#ffff00', accent: '#ffff00', title: '#ffff00', heading: '#ffff00', muted: '#ffff00', scheme: 'dark' }
  };
  return palettes[key] || { bg: '#ffffff', fg: '#0f172a', cardBg: '#ffffff', eqBg: '#eef2ff', border: '#cbd5e1', accent: '#4338ca', title: '#1e1b4b', heading: '#312e81', muted: '#475569', scheme: 'light' };
}
function _lessonPlanResolveLangDir(plan, sampleText) {
  const rawLang = String(
    (plan && plan.config && (plan.config.language || (plan.config.generationInputs && plan.config.generationInputs.language)))
    || (plan && plan.language)
    || (typeof document !== 'undefined' && document.documentElement && document.documentElement.lang)
    || 'en'
  ).trim();
  const map = {
    english: 'en', spanish: 'es', french: 'fr', german: 'de', portuguese: 'pt', italian: 'it',
    arabic: 'ar', hebrew: 'he', persian: 'fa', farsi: 'fa', urdu: 'ur', pashto: 'ps', yiddish: 'yi',
    chinese: 'zh', 'mandarin chinese': 'zh', mandarin: 'zh', cantonese: 'yue', japanese: 'ja', korean: 'ko',
    russian: 'ru', ukrainian: 'uk', hindi: 'hi', bengali: 'bn', vietnamese: 'vi', thai: 'th',
    turkish: 'tr', polish: 'pl', dutch: 'nl', tagalog: 'tl', filipino: 'fil', somali: 'so', swahili: 'sw',
    haitian: 'ht', 'haitian creole': 'ht', khmer: 'km', lao: 'lo', burmese: 'my'
  };
  const lower = rawLang.toLowerCase();
  const baseTag = map[lower] || (/^[a-z]{2,3}(?:-[A-Za-z0-9]{2,8})*$/.test(rawLang) ? rawLang : 'en');
  const primary = baseTag.toLowerCase().split('-')[0];
  const isRtlLang = ['ar', 'he', 'iw', 'fa', 'ur', 'ps', 'yi', 'dv', 'sd', 'ug', 'ku', 'ckb'].includes(primary);
  const sample = String(sampleText || '');
  const rtlChars = (sample.match(/[\u0590-\u08FF]/g) || []).length;
  const ltrChars = (sample.match(/[A-Za-z]/g) || []).length;
  const dir = (isRtlLang || (rtlChars >= 6 && rtlChars > ltrChars)) ? 'rtl' : 'ltr';
  return { lang: baseTag, dir };
}
// The facts of "Lesson at a glance" as one printable page of escaped HTML.
function _lessonPlanSummaryHtml(plan, { t, normalizeMaterialItem, title, gradeLevel, readingTheme } = {}) {
  const safeT = typeof t === 'function' ? t : () => '';
  const tr = (key, fallback) => safeT('lesson_plan.' + key) || fallback;
  const esc = value => String(value == null ? '' : value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const data = (plan && plan.data && typeof plan.data === 'object') ? plan.data : {};
  const list = value => (Array.isArray(value) ? value : value == null ? [] : [value]);
  const items = (values, map) => values.map(map || _lessonPlanPlain).map(text => String(text || '').trim()).filter(Boolean);
  const { timed } = _lessonPlanScriptTiming(data);
  const steps = timed ? timed.steps.map(step => ({ label: _lessonPlanPlain(step.title), minutes: step.minutes })) : _lessonPlanPlannedTiming(data).map(step => ({ label: _lessonPlanPlain(step.label), minutes: step.minutes }));
  const minutes = tr('overview_minutes', 'minutes');
  const section = (heading, values, ordered) => values.length ? `<section dir="auto"><h2>${esc(heading)}</h2><${ordered ? 'ol' : 'ul'}>${values.map(v => `<li>${esc(v)}</li>`).join('')}</${ordered ? 'ol' : 'ul'}></section>` : '';
  const body = [
    section(tr('overview_objectives', 'Objectives'), items(list(data.objectives))),
    section(tr('summary_success_criteria', 'Success criteria'), items(list(data.successCriteria), value => _lessonPlanPlain(_lessonPlanCriterionText(value)))),
    section(tr('overview_materials', 'Materials'), items(list(data.materialsNeeded), value => _lessonPlanPlain(normalizeMaterialItem ? normalizeMaterialItem(value) : value))),
    steps.length ? section(tr('overview_timing', 'Phase timing'), steps.map(step => step.label + ' · ' + step.minutes + ' ' + minutes), true).replace('</ol></section>', `</ol><p class="total">${esc(tr('overview_total', 'Total:') + ' ' + steps.reduce((sum, step) => sum + step.minutes, 0) + ' ' + minutes)}</p></section>`) : '',
    section(tr('summary_assessment', 'Assessment ideas'), items(list(data.assessmentIdeas))),
  ].join('');
  const question = _lessonPlanPlain(data.essentialQuestion);
  const { lang, dir } = _lessonPlanResolveLangDir(plan, [title, question, body].join(' '));
  const rt = String(readingTheme || 'default');
  const pal = _lessonPlanExportPalette(rt);
  const bw = rt === 'highContrast' ? '2px' : '1px';
  return `<!doctype html><html lang="${esc(lang)}" dir="${dir}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; object-src 'none';"><meta name="referrer" content="no-referrer"><title>${esc(title + ' · ' + tr('summary_title', 'One-page summary'))}</title><style>`
    + `:root{color-scheme:${pal.scheme};-webkit-print-color-adjust:exact;print-color-adjust:exact}@page{margin:12mm}body{font:10.5pt/1.4 system-ui,-apple-system,"Segoe UI",Arial,sans-serif;color:${pal.fg};background:${pal.bg};margin:0 auto;max-width:820px;padding:18px}header{border-bottom:2px solid ${pal.accent};padding-bottom:8px;margin-bottom:10px}h1{font-size:15pt;margin:0 0 2px;color:${pal.title}}`
    + `.meta{color:${pal.muted};margin:0}.eq{border:${bw} solid ${pal.border};border-inline-start:4px solid ${pal.accent};background:${pal.eqBg};color:${pal.fg};padding:6px 10px;border-radius:4px;margin:0 0 12px}.grid{display:grid;grid-template-columns:1fr 1fr;gap:10px 16px}`
    + `section{break-inside:avoid;background:${pal.cardBg};border:${bw} solid ${pal.border};border-radius:8px;padding:8px 10px}h2{font-size:11pt;margin:0 0 4px;color:${pal.heading}}ul,ol{margin:0;padding-inline-start:16px}li{margin:0 0 2px}.total{font-weight:700;margin:4px 0 0}footer{margin-top:12px;font-size:8.5pt;color:${pal.muted}}@media print{:root{color-scheme:light}body{background:#fff;color:#111;padding:0}header{border-bottom-color:#4338ca}h1{color:#1e1b4b}h2{color:#312e81}section{background:#fff;border:1px solid #cbd5e1}.eq{background:#eef2ff;border-color:#c7d2fe;border-inline-start-color:#4338ca;color:#111}.meta,footer{color:#475569}}`
    + `</style></head><body><header><h1 dir="auto">${esc(title)}</h1>${gradeLevel ? `<p class="meta">${esc(gradeLevel)}</p>` : ''}</header><main>`
    + (question ? `<p class="eq" dir="auto"><strong>${esc(tr('summary_essential_question', 'Essential question:'))}</strong> ${esc(question)}</p>` : '')
    + `<div class="grid">${body}</div></main><footer>${esc(tr('summary_footer', 'One-page summary from AlloFlow. The full teacher guide has every step.'))}</footer></body></html>`;
}
// Audience-safe Study Guide / Family Guide offline HTML export — strictly omits
// teacher-only scripts, assessment answer guides, and facilitator prompts.
function _lessonPlanStudyHtml(plan, { t, normalizeMaterialItem, title, gradeLevel, audienceMode, readingTheme } = {}) {
  const safeT = typeof t === 'function' ? t : () => '';
  const tr = (key, fallback) => safeT('lesson_plan.' + key) || fallback;
  const esc = value => String(value == null ? '' : value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const rawData = (plan && plan.data && typeof plan.data === 'object') ? plan.data : {};
  const savedMode = plan && plan.config && plan.config.generationInputs && plan.config.generationInputs.mode;
  const effectiveMode = (savedMode === 'study' || savedMode === 'family')
    ? savedMode
    : ((audienceMode === 'parent' || audienceMode === 'family') ? 'family' : (audienceMode === 'student' || audienceMode === 'study' ? 'study' : savedMode));
  const data = projectStudentGuideData(rawData, effectiveMode);
  const list = value => (Array.isArray(value) ? value : value == null ? [] : [value]);
  const items = (values, map) => values.map(map || _lessonPlanPlain).map(text => String(text || '').trim()).filter(Boolean);
  const modeLabel = audienceMode === 'parent' || audienceMode === 'family' || effectiveMode === 'family'
    ? tr('family_guide_title', 'Family Guide')
    : tr('study_guide_title', 'Study Guide');
  const section = (heading, values, ordered) => values.length ? `<section class="card" dir="auto"><h2>${esc(heading)}</h2><${ordered ? 'ol' : 'ul'}>${values.map(v => `<li>${esc(v)}</li>`).join('')}</${ordered ? 'ol' : 'ul'}></section>` : '';
  const proseSection = (heading, value) => {
    const txt = _lessonPlanPlain(value).trim();
    return txt ? `<section class="card" dir="auto"><h2>${esc(heading)}</h2><p style="margin:0;white-space:pre-wrap;">${esc(txt)}</p></section>` : '';
  };
  const objectives = items(list(data.objectives));
  const criteria = items(list(data.successCriteria), value => _lessonPlanPlain(_lessonPlanCriterionText(value)));
  const materials = items(list(data.materialsNeeded), value => _lessonPlanPlain(normalizeMaterialItem ? normalizeMaterialItem(value) : value));
  const activities = items(list(data.activities));
  const extensions = items(list(data.extensions), value => {
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      return [_lessonPlanPlain(value.title), _lessonPlanPlain(value.description)].filter(Boolean).join(': ');
    }
    return _lessonPlanPlain(value);
  });
  const question = _lessonPlanPlain(data.essentialQuestion);
  const safeTitle = String(title || _lessonPlanPlain(plan && plan.title) || modeLabel).trim() || modeLabel;
  const rt = String(readingTheme || 'default');
  const pal = _lessonPlanExportPalette(rt);
  const pageBg = rt === 'default' ? '#f8fafc' : pal.bg;
  const bw = rt === 'highContrast' ? '2px' : '1px';
  const body = [
    section(tr('overview_objectives', 'Learning Goals'), objectives),
    section(tr('summary_success_criteria', 'What Success Looks Like'), criteria),
    section(tr('overview_materials', 'Materials Needed'), materials),
    proseSection(tr('phase_hook', 'Warm-Up / Hook'), data.hook),
    proseSection(tr('phase_direct_instruction', 'Key Concepts'), data.directInstruction),
    proseSection(tr('phase_guided_practice', 'Guided Practice'), data.guidedPractice),
    proseSection(tr('phase_independent_practice', 'Independent Practice'), data.independentPractice),
    section(tr('activities_heading', 'Activities & Practice'), activities, true),
    proseSection(tr('phase_closure', 'Wrap-Up & Reflection'), data.closure),
    section(tr('extensions_header', 'Extensions & Further Practice'), extensions),
  ].join('');
  const { lang, dir } = _lessonPlanResolveLangDir(plan, [safeTitle, question, objectives.join(' '), body].join(' '));
  return `<!doctype html><html lang="${esc(lang)}" dir="${dir}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; object-src 'none';"><meta name="referrer" content="no-referrer"><title>${esc(safeTitle + ' · ' + modeLabel)}</title><style>`
    + `:root{color-scheme:${pal.scheme};-webkit-print-color-adjust:exact;print-color-adjust:exact}@page{margin:12mm}body{font:11pt/1.55 system-ui,-apple-system,"Segoe UI",Arial,sans-serif;color:${pal.fg};background:${pageBg};max-width:800px;margin:0 auto;padding:22px 16px}`
    + `header{border-bottom:3px solid ${pal.accent};padding-bottom:10px;margin-bottom:16px}h1{font-size:18pt;margin:0 0 4px;color:${pal.title}}.meta{color:${pal.muted};font-size:10pt;margin:0}`
    + `.eq{border:${bw} solid ${pal.border};border-inline-start:4px solid ${pal.accent};background:${pal.eqBg};color:${pal.fg};padding:8px 12px;border-start-end-radius:8px;border-end-end-radius:8px;margin:0 0 14px}`
    + `.card{background:${pal.cardBg};border:${bw} solid ${pal.border};border-radius:10px;padding:14px 16px;margin-bottom:12px;break-inside:avoid}`
    + `h2{font-size:11.5pt;margin:0 0 6px;color:${pal.heading};text-transform:uppercase;letter-spacing:.04em}ul,ol{margin:0;padding-inline-start:18px}li{margin:0 0 4px}`
    + `footer{margin-top:16px;font-size:9pt;color:${pal.muted};text-align:center}@media print{:root{color-scheme:light}body{background:#fff;color:#0f172a;padding:0}header{border-bottom-color:#4f46e5}h1{color:#1e1b4b}h2{color:#312e81}.eq{background:#eef2ff;border-color:#c7d2fe;border-inline-start-color:#4338ca;color:#0f172a}.card{background:#fff;border:1px solid #cbd5e1}.meta,footer{color:#475569}}`
    + `</style></head><body><header><h1 dir="auto">${esc(safeTitle)}</h1><p class="meta">${esc(modeLabel)}${gradeLevel ? ' · ' + esc(gradeLevel) : ''}</p></header><main>`
    + (question ? `<p class="eq" dir="auto"><strong>${esc(tr('summary_essential_question', 'Essential question:'))}</strong> ${esc(question)}</p>` : '')
    + (body || '<section class="card"><p>No study guide items recorded.</p></section>')
    + `</main><footer>${esc(modeLabel)} &bull; Generated by AlloFlow &bull; Offline-safe CSP HTML Export</footer></body></html>`;
}
function _lessonPlanBuildPlainText(plan, { t, normalizeMaterialItem, title, gradeLevel, audienceView, headerMode } = {}) {
  const safeT = typeof t === 'function' ? t : () => '';
  const tr = (key, fallback) => { const v = safeT(key); return typeof v === 'string' && v && v !== key ? v : fallback; };
  const data = (plan && plan.data && typeof plan.data === 'object') ? plan.data : {};
  const mode = headerMode || 'teacher';
  const list = value => (Array.isArray(value) ? value : value == null ? [] : [value]);
  const cleanList = (values, mapFn) => values.map(mapFn || _lessonPlanPlain).map(v => String(v || '').trim()).filter(Boolean);
  const headingTitle = String(title || _lessonPlanPlain(plan && plan.title) || tr('lesson_plan.title', 'Lesson Plan')).trim();
  const lines = [headingTitle];
  if (gradeLevel) lines.push(tr('lesson_plan.grade_label', 'Grade') + ': ' + gradeLevel);
  lines.push('');
  const addSection = (heading, body) => {
    const clean = String(body || '').trim();
    if (!clean) return;
    lines.push(heading.toUpperCase());
    lines.push(clean);
    lines.push('');
  };
  addSection(tr(`lesson_headers.${mode}.essentialQuestion`, 'Essential Question'), _lessonPlanPlain(data.essentialQuestion));
  const objectives = cleanList(list(data.objectives));
  if (objectives.length) addSection(tr(`lesson_headers.${mode}.objectives`, 'Objectives'), objectives.map((o, i) => `${i + 1}. ${o}`).join('\n'));
  const criteria = cleanList(list(data.successCriteria), v => _lessonPlanPlain(_lessonPlanCriterionText(v)));
  if (criteria.length) addSection(tr('lesson_headers.success_criteria', 'Success Criteria'), criteria.map(c => `- ${c}`).join('\n'));
  const materials = cleanList(list(data.materialsNeeded), v => _lessonPlanPlain(normalizeMaterialItem ? normalizeMaterialItem(v) : v));
  if (materials.length) addSection(tr('lesson_plan.materials_header', 'Materials'), materials.map(m => `- ${m}`).join('\n'));
  addSection(tr(`lesson_headers.${mode}.hook`, 'Warm-Up / Hook'), _lessonPlanPlain(data.hook));
  addSection(tr(`lesson_headers.${mode}.directInstruction`, 'Direct Instruction'), _lessonPlanPlain(data.directInstruction));
  addSection(tr(`lesson_headers.${mode}.guidedPractice`, 'Guided Practice'), _lessonPlanPlain(data.guidedPractice));
  addSection(tr(`lesson_headers.${mode}.independentPractice`, 'Independent Practice'), _lessonPlanPlain(data.independentPractice));
  const diffParts = [data.differentiation, data.accommodations, data.udlSupports]
    .map(v => Array.isArray(v) ? cleanList(v).map(x => `- ${x}`).join('\n') : _lessonPlanPlain(v))
    .filter(Boolean);
  if (diffParts.length) addSection(tr('lesson_plan.differentiation_header', 'Differentiation'), diffParts.join('\n'));
  const closureText = _lessonPlanPlain(data.closure);
  const assessments = !audienceView ? cleanList(list(data.assessmentIdeas)).map(a => `- ${a}`).join('\n') : '';
  const assessmentCombined = [closureText, assessments].filter(Boolean).join('\n\n');
  if (assessmentCombined) addSection(tr(`lesson_headers.${mode}.closure`, 'Assessment & Closure'), assessmentCombined);
  const activities = cleanList(list(data.activities));
  if (activities.length) addSection(tr('lesson_plan.activities_heading', 'Activities'), activities.map((a, i) => `${i + 1}. ${a}`).join('\n'));
  const extensions = cleanList(list(data.extensions), ext => {
    if (ext && typeof ext === 'object' && !Array.isArray(ext)) {
      const parts = [_lessonPlanPlain(ext.title), _lessonPlanPlain(ext.description)];
      if (!audienceView && ext.guide) parts.push(_lessonPlanPlain(ext.guide));
      return parts.filter(Boolean).join(': ');
    }
    return _lessonPlanPlain(ext);
  });
  if (extensions.length) addSection(tr('lesson_headers.extensions_header', 'Extensions'), extensions.map((e, i) => `${i + 1}. ${e}`).join('\n'));
  return lines.join('\n').trim();
}

// Woven teaching view (read-only): lines from the latest saved teaching script, shown under the plan phase
// each step teaches. Editing, versions and regeneration stay in the Teaching script section.
const _LESSON_SCRIPT_PHASES = ['hook', 'directInstruction', 'guidedPractice', 'independentPractice', 'closure'];
function _lessonPlanWovenScript(plan) {
  const saved = Array.isArray(plan?.data?.teachingScripts) ? plan.data.teachingScripts : [];
  const versions = saved.filter(version => version && version.id && Array.isArray(version.steps) && version.steps.length && version.steps.every(step => step && typeof step === 'object' && !Array.isArray(step)));
  const version = versions[versions.length - 1];
  if (!version) return null;
  const recommendations = new Map();
  (Array.isArray(version.sources) ? version.sources : []).forEach(source => {
    if (!source || typeof source !== 'object') return;
    (Array.isArray(source.recommendations) ? source.recommendations : []).forEach(recommendation => {
      if (recommendation && typeof recommendation === 'object' && recommendation.id != null) recommendations.set(String(recommendation.id), { source, recommendation });
    });
  });
  const byPhase = {}, other = [];
  version.steps.forEach((step, index) => {
    if (_LESSON_SCRIPT_PHASES.includes(step.phase)) (byPhase[step.phase] = byPhase[step.phase] || []).push({ step, index });
    else other.push({ step, index });
  });
  // Same plan fingerprint the script panel compares; if the runtime has not loaded, no warning is claimed either way.
  let stale = false;
  try {
    const runtime = typeof window !== 'undefined' && window.AlloModules && window.AlloModules.LessonTeachingScript;
    const recorded = version.inputSnapshot && version.inputSnapshot.planFingerprint;
    if (recorded && runtime && typeof runtime.captureInputs === 'function') stale = runtime.captureInputs(plan, {}, []).planFingerprint !== recorded;
  } catch (_) {}
  return { version, versionCount: versions.length, byPhase, other, recommendations, stale };
}
const _lessonPlanLabel = (t, namespace, key, fallback) => {
  const value = typeof t === 'function' ? t(namespace + '.' + key) : '';
  return typeof value === 'string' && value && value !== namespace + '.' + key ? value : fallback;
};
function LessonPlanScriptLines({ woven, phase, t }) {
  const entries = phase ? woven.byPhase[phase] : woven.other;
  if (!entries || !entries.length) return null;
  const lt = (key, fallback) => _lessonPlanLabel(t, 'lesson_script', key, fallback);
  const pt = (key, fallback) => _lessonPlanLabel(t, 'lesson_plan', key, fallback);
  const text = value => _lessonPlanText(value);
  const supportFields = [['studentDoes', lt('student_does', 'Learners do')], ['possibleResponse', lt('possible_response', 'Possible learner response')], ['ifStruggling', lt('if_struggling', 'If learners need support (likely misconception)')], ['ifReady', lt('if_ready', 'If learners are ready to go further')]];
  return <ol className="mt-3 space-y-3 border-s-4 border-indigo-300 ps-3" aria-label={pt('script_lines_label', 'Teaching script for this part')} data-plan-script-phase={phase || 'other'}>
    {entries.map(({ step, index }) => {
      const support = supportFields.filter(([key]) => text(step[key]).trim());
      const cited = (Array.isArray(step.recommendationIds) ? step.recommendationIds : []).map(id => woven.recommendations.get(String(id))).filter(Boolean);
      const minutes = Number(step.minutes);
      return <li key={step.id || index} dir="auto" className="min-w-0 break-words text-sm text-slate-800">
        <p className="text-xs font-bold text-indigo-900">{index + 1}. {text(step.title)}{Number.isFinite(minutes) && minutes > 0 && step.minutes !== '' && step.minutes != null ? ' · ' + minutes + ' ' + lt('minutes', 'minutes') : ''}</p>
        {text(step.teacherSays).trim() && <p className="mt-1"><span className="font-bold text-indigo-900">{lt('say_aloud', 'Say aloud')}:</span> <span className="whitespace-pre-wrap">{text(step.teacherSays)}</span></p>}
        {text(step.checkQuestion).trim() && <p className="mt-1"><span className="font-bold text-indigo-900">{lt('ask_aloud', 'Ask aloud')}:</span> <span className="whitespace-pre-wrap">{text(step.checkQuestion)}</span></p>}
        {support.length > 0 && <details data-lesson-script-support onKeyDown={e => { if (e.key !== 'Escape' || e.defaultPrevented || !e.currentTarget.open || e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229) return; e.preventDefault(); e.stopPropagation(); e.currentTarget.open = false; e.currentTarget.querySelector('summary')?.focus(); }} className="mt-1">
          <summary className="min-h-11 cursor-pointer rounded py-3 text-xs leading-5 font-bold text-indigo-800 underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-600">{pt('script_step_more', 'Learner moves and support')}</summary>
          <dl className="mt-1 space-y-1">{support.map(([key, label]) => <div key={key}><dt className="text-xs font-bold text-slate-700">{label}</dt><dd className="whitespace-pre-wrap">{text(step[key])}</dd></div>)}</dl>
        </details>}
        {cited.length > 0 && <p className="mt-1 text-xs text-slate-700">{pt('script_based_on', 'Based on:')} {cited.map(({ source, recommendation }, position) => {
          const locator = text(recommendation.locator).replace(/;\s*retrieved page text offset \d+/i, '').trim();
          return <span key={String(recommendation.id)}>{position ? '; ' : ''}{[text(source.title) || text(source.author), locator].filter(Boolean).join(' · ')}</span>;
        })}</p>}
      </li>;
    })}
  </ol>;
}
function LessonPlanOverview({ plan, t, BilingualFieldRenderer, normalizeMaterialItem }) {
  const tr = (key, fallback) => t('lesson_plan.' + key) || fallback;
  const list = value => (Array.isArray(value) ? value : value == null ? [] : [value]).map(_lessonPlanText).filter(text => text.trim());
  const data = (plan && plan.data && typeof plan.data === 'object') ? plan.data : {};
  const safeNormMat = typeof normalizeMaterialItem === 'function' ? normalizeMaterialItem : (v => v);
  const { latestWhole, timed } = _lessonPlanScriptTiming(data);
  const planned = timed ? [] : _lessonPlanPlannedTiming(data);
  const criteria = Array.isArray(data.successCriteria) ? data.successCriteria : data.successCriteria == null ? [] : [data.successCriteria];
  const assessment = list(data.assessmentIdeas).concat(criteria.map(_lessonPlanCriterionText).filter(text => text.trim()));
  const sections = [[tr('overview_objectives', 'Objectives'), list(data.objectives)], [tr('overview_materials', 'Materials'), list(data.materialsNeeded).map(safeNormMat)], [tr('overview_assessment', 'Assessment and success criteria'), assessment]];
  return <details className="mb-4 rounded-xl border border-indigo-200 bg-white text-slate-900" data-lesson-overview onKeyDown={e => { if (e.key !== 'Escape' || e.defaultPrevented || !e.currentTarget.open || e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229) return; e.preventDefault(); e.stopPropagation(); e.currentTarget.open = false; e.currentTarget.querySelector('summary')?.focus(); }}>
    <summary className="min-h-11 cursor-pointer rounded-xl px-4 py-3 font-bold focus-visible:ring-2 focus-visible:ring-indigo-600">{tr('overview', 'Lesson at a glance')}</summary>
    <div className="grid gap-4 p-4 pt-0 sm:grid-cols-2">
      {sections.map(([title, items]) => <section key={title} className="min-w-0 break-words"><h3 className="mb-2 font-bold">{title}</h3>{items.length ? <><ul className="list-disc space-y-1 ps-5 text-sm">{items.map((item,index) => <li key={index}><BilingualFieldRenderer text={_lessonPlanSplitTranslation(item).source} /></li>)}</ul><LessonPlanTranslations parts={items.map(_lessonPlanSplitTranslation)} BilingualFieldRenderer={BilingualFieldRenderer} /></> : <p className="text-sm text-slate-700">{tr('overview_not_recorded', 'Not recorded in this plan.')}</p>}</section>)}
      <section className="min-w-0 break-words"><h3 className="mb-2 font-bold">{tr('overview_timing', 'Phase timing')}</h3>{timed ? <><p className="mb-2 text-sm text-slate-700">{tr('overview_timing_source', 'From the latest whole-lesson script; review against the current plan.')} {_lessonPlanText(timed.title)}</p><ol className="space-y-1 text-sm">{timed.steps.map((step,index) => <li key={index}>{_lessonPlanText(step.title)} · {step.minutes} {tr('overview_minutes', 'minutes')}</li>)}</ol><p className="mt-2 text-sm font-bold">{tr('overview_total', 'Total:')} {timed.steps.reduce((sum,step) => sum + step.minutes,0)} {tr('overview_minutes', 'minutes')}</p></> : planned.length ? <><p className="mb-2 text-sm text-slate-700">{tr('overview_timing_planned', 'Planned timing from this guide; adjust for your group.')}</p><ol className="space-y-1 text-sm" data-lesson-planned-timing>{planned.map((step,index) => <li key={index}>{_lessonPlanText(step.label)} · {step.minutes} {tr('overview_minutes', 'minutes')}</li>)}</ol><p className="mt-2 text-sm font-bold">{tr('overview_total', 'Total:')} {planned.reduce((sum,step) => sum + step.minutes,0)} {tr('overview_minutes', 'minutes')}</p></> : <p className={'text-sm ' + (latestWhole ? 'text-amber-900' : 'text-slate-700')}>{latestWhole ? tr('overview_invalid_timing', 'The latest whole-lesson script has incomplete or inconsistent timing. Review its step times before teaching.') : tr('overview_no_timing', 'No whole-lesson script timing is recorded. Segment scripts cover only part of the lesson.')}</p>}</section>
    </div>
  </details>;
}

function LessonPlanView(props) {
  var _bionicHookRef = React.useRef(typeof window !== 'undefined' && typeof window.__alloUseBionic === 'function' ? window.__alloUseBionic : function () { return false; });
  _bionicHookRef.current();
  var t = key => { const value = typeof props.t === 'function' ? props.t(key) : ''; return typeof value === 'string' && value !== key ? value : ''; };
  var generatedContent = { ...props.generatedContent, data: props.generatedContent?.data && typeof props.generatedContent.data === 'object' ? props.generatedContent.data : {} };
  if (!props.isTeacherMode || props.isParentMode || props.isIndependentMode || generatedContent.studentProjection === true) {
    const transport = typeof window !== 'undefined' && window.AlloModules && window.AlloModules.SessionTransport;
    generatedContent.data = transport && typeof transport.projectStudentGuideData === 'function'
      ? transport.projectStudentGuideData(generatedContent.data, generatedContent.config?.generationInputs?.mode) : projectStudentGuideData(generatedContent.data, generatedContent.config?.generationInputs?.mode);
  }
  var lessonList = value => Array.isArray(value) ? value : (value == null ? [] : [value]);
  var successCriteria = lessonList(generatedContent.data.successCriteria);
  var materialsNeeded = lessonList(generatedContent.data.materialsNeeded);
  var objectives = lessonList(generatedContent.data.objectives);
  var recommendedStemTools = Array.isArray(generatedContent.data.recommendedStemTools) ? generatedContent.data.recommendedStemTools.filter(tool => tool && typeof tool === 'object' && typeof tool.id === 'string') : [];
  var sourceTopic = _lessonPlanText(generatedContent.config?.sourceTopic || generatedContent.config?.topic || generatedContent.sourceTopic || generatedContent.title || props.defaultSettings?.topic);
  var gradeLevel = _lessonPlanText(generatedContent.config?.gradeLevel ?? generatedContent.config?.grade ?? generatedContent.targetGradeLevel ?? generatedContent.instructionalText?.complexity?.requestedGrade ?? generatedContent.gradeLevel ?? generatedContent.grade ?? props.defaultSettings?.grade) || t('lesson_plan.grade_not_recorded') || 'Not recorded';
  var isTeacherMode = props.isTeacherMode;
  var isIndependentMode = props.isIndependentMode;
  var isParentMode = props.isParentMode;
  // Headings follow the audience the guide was generated for; older plans fall back to the viewer's role.
  var headerMode = _lessonPlanHeaderMode(generatedContent, isIndependentMode, isParentMode);
  var tl = (key, fallback) => t(key) || fallback;
  var tr = tl;
  // Students, families, self-study learners and any delivered copy read the guide
  // as-is: no editing, teaching scripts, criteria results, stations or next-lesson tools.
  var audienceView = !isTeacherMode || !!isParentMode || !!isIndependentMode || generatedContent.studentProjection === true;
  var isEditingLessonPlan = !audienceView && props.isEditingLessonPlan;
  var history = Array.isArray(props.history) ? props.history : [];
  var isGeneratingExtensionGuide = props.isGeneratingExtensionGuide || {};
  var progressionData = props.progressionData;
  var isGeneratingProgression = props.isGeneratingProgression;
  var setActiveStation = props.setActiveStation;
  var setStemLabTool = props.setStemLabTool;
  var setShowStemLab = props.setShowStemLab;
  var setStemLabTab = props.setStemLabTab;
  var handleToggleIsEditingLessonPlan = props.handleToggleIsEditingLessonPlan;
  var handleCopyToClipboard = props.handleCopyToClipboard;
  var handleExportPDF = props.handleExportPDF;
  // One Edit toggle covers the plan and its teaching script; Done saves the script draft first
  // and stays in edit mode when the script's checks fail (the panel shows what to fix).
  var scriptEditBridge = React.useRef(null);
  var editingToggleLockRef = React.useRef(false);
  var toggleLessonPlanEditing = async () => {
    if (editingToggleLockRef.current) return;
    editingToggleLockRef.current = true;
    try {
      if (isEditingLessonPlan && typeof scriptEditBridge.current === 'function') {
        let finished = false;
        try { finished = await scriptEditBridge.current(); } catch (_) { finished = false; }
        if (!finished || !lessonPlanMountedRef.current) return;
      }
      if (typeof handleToggleIsEditingLessonPlan === 'function') handleToggleIsEditingLessonPlan();
    } finally {
      editingToggleLockRef.current = false;
    }
  };
  var handleLessonPlanChange = (field, value, index = null) => {
    // Merge text into the latest saved value so arriving metadata survives.
    props.handleLessonPlanChange(field, typeof value === 'string' ? previous => _lessonPlanEditedText(previous, value) : value, index);
  };
  var handleGenerateExtensionGuide = props.handleGenerateExtensionGuide;
  var printFramesRef = React.useRef([]);
  // Print window first (Canvas ignores window.print on the app frame); hidden iframe if pop-ups are blocked.
  var printLessonSummary = () => {
    const rawHtml = _lessonPlanSummaryHtml(generatedContent, { t, normalizeMaterialItem, title: _lessonPlanText(generatedContent.title) || sourceTopic || '', gradeLevel });
    const html = (typeof window !== 'undefined' && typeof window.__alloIsBionicOn === 'function' && window.__alloIsBionicOn() && typeof window.__alloBionicHtml === 'function') ? window.__alloBionicHtml(rawHtml) : rawHtml;
    let popup = null;
    try { popup = window.open('', '_blank'); } catch (_) { popup = null; }
    if (popup) {
      try {
        try { popup.opener = null; } catch (_) {}
        popup.document.write(html); popup.document.close();
        try { popup.focus(); } catch (_) {}
        try { popup.print(); } catch (_) {}
        return;
      } catch (_) {}
    }
    const frame = document.createElement('iframe');
    frame.setAttribute('aria-hidden', 'true');
    frame.style.cssText = 'position:fixed;width:0;height:0;border:0;';
    document.body.appendChild(frame);
    let iframePrinted = false;
    try {
      if (frame.contentDocument) {
        frame.contentDocument.open(); frame.contentDocument.write(html); frame.contentDocument.close();
      }
      if (frame.contentWindow && typeof frame.contentWindow.print === 'function') {
        frame.contentWindow.focus(); frame.contentWindow.print();
        iframePrinted = true;
      }
    } catch (_) { iframePrinted = false; }
    if (!iframePrinted && typeof Blob === 'function' && typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
      try {
        const bUrl = URL.createObjectURL(new Blob([html], { type: 'text/html;charset=utf-8' }));
        const a = document.createElement('a'); a.href = bUrl; a.download = 'lesson-plan-summary.html';
        document.body.appendChild(a); try { a.click(); } finally { a.remove(); }
        setTimeout(() => { try { URL.revokeObjectURL(bUrl); } catch (_) {} }, 1500);
      } catch (_) {}
    }
    const entry = { frame, timer: null };
    entry.timer = setTimeout(() => {
      try { frame.remove(); } catch (_) {}
      printFramesRef.current = printFramesRef.current.filter(e => e !== entry);
    }, 60000);
    printFramesRef.current.push(entry);
  };
  var canDownloadLessonHtml = typeof document !== 'undefined' && typeof document.createElement === 'function' && typeof Blob === 'function' && typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function';
  var downloadLessonSummaryHtml = () => {
    if (!canDownloadLessonHtml) return;
    try {
      const titleText = _lessonPlanText(generatedContent.title) || sourceTopic || 'Lesson Plan';
      let activeReadingTheme = 'default';
      try {
        const rootEl = typeof document !== 'undefined' ? document.documentElement : null;
        const bodyEl = typeof document !== 'undefined' ? document.body : null;
        const rt = (typeof window !== 'undefined' && window.__alloActiveReadingTheme && window.__alloActiveReadingTheme()) || (rootEl && rootEl.getAttribute ? rootEl.getAttribute('data-reading-theme') : '');
        if (rt && rt !== 'default') activeReadingTheme = rt;
        else if ((rootEl && rootEl.classList.contains('theme-contrast')) || (bodyEl && bodyEl.classList.contains('theme-contrast'))) activeReadingTheme = 'highContrast';
        else if ((rootEl && (rootEl.classList.contains('theme-dark') || rootEl.classList.contains('dark'))) || (bodyEl && (bodyEl.classList.contains('theme-dark') || bodyEl.classList.contains('dark')))) activeReadingTheme = 'dark';
      } catch (_) {}
      const html = audienceView
        ? _lessonPlanStudyHtml(generatedContent, { t, normalizeMaterialItem, title: titleText, gradeLevel, audienceMode: headerMode, readingTheme: activeReadingTheme })
        : _lessonPlanSummaryHtml(generatedContent, { t, normalizeMaterialItem, title: titleText, gradeLevel, readingTheme: activeReadingTheme });
      const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const slug = String(titleText).replace(/[^a-z0-9]+/gi, '_').replace(/^_|_$/g, '').slice(0, 48) || 'lesson_plan';
      a.download = `${slug}_${audienceView ? 'study_guide' : 'summary'}.html`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => { try { URL.revokeObjectURL(url); } catch (_) {} }, 1000);
      if (typeof addToast === 'function') addToast(audienceView ? tr('lesson_plan.study_guide_html_downloaded', 'Study guide HTML downloaded.') : tr('lesson_plan.summary_html_downloaded', '1-page lesson summary HTML downloaded.'), 'success');
    } catch (_) {}
  };
  var handleExport = props.handleExport;
  var handleGenerateProgression = props.handleGenerateProgression;
  var handleSetProgressionDataToNull = props.handleSetProgressionDataToNull;
  var handleActivateNextLesson = props.handleActivateNextLesson;
  var getRows = value => typeof props.getRows === 'function' ? props.getRows(_lessonPlanText(value)) : 3;
  var normalizeMaterialItem = value => typeof props.normalizeMaterialItem === 'function' ? props.normalizeMaterialItem(_lessonPlanText(value)) : _lessonPlanText(value);
  var renderFormattedText = value => typeof props.renderFormattedText === 'function' ? props.renderFormattedText(_lessonPlanText(value)) : _lessonPlanText(value);
  var addToast = props.addToast;
  // Success-criteria rollup: the live quiz controls publish class results per
  // concept label on window and announce them; re-render when they change so
  // the strip on the plan is live without threading session data through props.
  var _rollupTick = React.useState(0);
  React.useEffect(function () {
    _ensureLessonPlanA11yCss();
    if (typeof window === 'undefined') return undefined;
    var onRollup = function () { _rollupTick[1](function (v) { return v + 1; }); };
    window.addEventListener('alloflow:criterion-rollup', onRollup);
    return function () { window.removeEventListener('alloflow:criterion-rollup', onRollup); };
  }, []);
  var _scriptInPlan = React.useState(true);
  var woven = React.useMemo(function () { return audienceView ? null : _lessonPlanWovenScript(generatedContent); }, [generatedContent, audienceView, props.teachingScriptLoadState]);
  var showWoven = !!woven && !isEditingLessonPlan && _scriptInPlan[0];
  var added = React.useMemo(function () { return audienceView ? null : _lessonPlanAddedResources(generatedContent, history); }, [generatedContent, props.history, audienceView]);
  var openAdded = typeof props.onOpenPlanningResource === 'function' ? props.onOpenPlanningResource : null;
  var planUnit = _lessonPlanUnit(generatedContent.unitId != null ? generatedContent.unitId : generatedContent.config && generatedContent.config.unitId);
  var sameUnit = planUnit === _lessonPlanUnit(props.activeUnitId);
  // "Keep as-is" hides what the teacher has already seen; anything made later still shows up.
  var keptPlanId = String(generatedContent.id == null ? 'active' : generatedContent.id);
  var _keptTick = React.useState(0);
  var _shownKept = React.useState('');
  var _keptFocus = React.useRef('');
  var keepRef = React.useRef(null), showKeptRef = React.useRef(null);
  var keptIds = added && added.length ? _lessonPlanKeptIds(keptPlanId) : [];
  var freshAdded = (added || []).filter(item => !keptIds.includes(item.id));
  var shownAdded = _shownKept[0] === keptPlanId ? (added || []) : freshAdded;
  var hiddenAdded = (added || []).length - shownAdded.length;
  var keepAdded = function () {
    _lessonPlanKeep(keptPlanId, (added || []).map(item => item.id));
    _keptFocus.current = 'show'; _shownKept[1](''); _keptTick[1](value => value + 1);
  };
  var showKept = function () { _keptFocus.current = 'keep'; _shownKept[1](keptPlanId); };
  React.useEffect(function () {
    var target = _keptFocus.current === 'show' ? showKeptRef.current : _keptFocus.current === 'keep' ? keepRef.current : null;
    _keptFocus.current = '';
    if (target) target.focus();
  }, [_keptTick[0], _shownKept[0]]);
  var addedFor = phase => {
    const items = !isEditingLessonPlan ? shownAdded.filter(item => item.phase === phase) : [];
    return items.length ? <LessonPlanAddedPhase phase={phase} items={items} onOpen={openAdded} tl={tl} /> : null;
  };
  var BilingualFieldRenderer = fieldProps =>props.BilingualFieldRenderer ? React.createElement(props.BilingualFieldRenderer, { ...fieldProps, artifact: generatedContent, text: _lessonPlanBilingualText(fieldProps.text) }) : <div className={fieldProps.className}>{_lessonPlanBilingualText(fieldProps.text)}</div>;
  var lessonPlanAiDoor = _lessonPlanAiDoor(t);
  var lessonPlanAiOff = !!(lessonPlanAiDoor && (lessonPlanAiDoor.disabled || lessonPlanAiDoor.available === false));
  var lessonPlanAiTitle = lessonPlanAiOff ? (lessonPlanAiDoor.title || t('ai.setup_required') || 'Set up AI to use this feature') : undefined;
  var headerTitle = headerMode === 'student'
    ? tl('lesson_plan.study_guide_title', 'Study Guide')
    : headerMode === 'parent'
      ? tl('lesson_plan.family_guide_title', 'Family Guide')
      : tl('lesson_plan.title', 'Lesson Plan');
  var _listenState = React.useState(false);
  var isSpeakingGuide = _listenState[0], setIsSpeakingGuide = _listenState[1];
  var handleSpeak = props.handleSpeak;
  var isPlaying = props.isPlaying;
  var playingContentId = props.playingContentId;
  var playbackState = props.playbackState;
  var stopPlayback = props.stopPlayback;
  var selectedVoice = props.selectedVoice;
  var voiceSpeed = props.voiceSpeed;
  var effectiveLanguage = props.effectiveLanguage;
  var _krLpRef = React.useRef(typeof window !== 'undefined' && window.AlloModules ? window.AlloModules.KaraokeResourceReadAloud : null);
  var KR = _krLpRef.current;
  var lpLang = generatedContent?.config?.language || generatedContent?.language || effectiveLanguage || 'English';
  var lpAudioData = React.useMemo(function () {
    if (!KR || !generatedContent) return { entries: [], sentences: [], firstIndexByGroup: {}, entriesByGroup: {} };
    return KR.buildEntries(KR.collectParts(generatedContent, { audienceView: audienceView }), { language: lpLang });
  }, [KR, generatedContent, audienceView, lpLang]);
  var lpAudio = KR ? KR.useKaraokeResourceAudio({
    contentId: 'lesson-plan-active',
    entries: lpAudioData.entries,
    language: lpLang,
    handleSpeak: handleSpeak,
    isPlaying: isPlaying,
    playingContentId: playingContentId,
    playbackState: playbackState,
    stopPlayback: stopPlayback,
    selectedVoice: selectedVoice,
    voiceSpeed: voiceSpeed,
  }) : null;
  var useLpKaraoke = Boolean(lpAudio && typeof handleSpeak === 'function');
  var lpListenActive = useLpKaraoke ? lpAudio.isPlaying : isSpeakingGuide;
  var lpClickPlayGroup = function (groupKey, event) {
    if (isEditingLessonPlan || !lpAudio) return;
    if (typeof window !== 'undefined' && window.getSelection && String(window.getSelection()).trim()) return;
    var tgt = event && event.target;
    if (tgt && typeof tgt.closest === 'function' && tgt.closest('button,a,input,textarea,select,summary,details')) return;
    var idx = lpAudioData.firstIndexByGroup[groupKey];
    if (idx !== undefined) lpAudio.playFrom(idx);
  };
  var lpGroupRing = function (groupKey) {
    return lpAudio && lpAudio.isPlaying && lpAudio.activeGroupKey === groupKey ? ' ring-2 ring-amber-400 bg-amber-50/40' : '';
  };
  var lpSectionListenBtn = function (groupKey, sectionLabel) {
    if (isEditingLessonPlan || !lpAudio) return null;
    var idx = lpAudioData.firstIndexByGroup[groupKey];
    if (idx === undefined) return null;
    var active = Boolean(lpAudio.isPlaying && lpAudio.activeGroupKey === groupKey);
    var listenLabel = (t('common.listen') || 'Listen') + (sectionLabel ? ': ' + sectionLabel : '');
    return (
      <button
        type="button"
        data-lesson-plan-section-listen={groupKey}
        aria-pressed={active}
        aria-label={listenLabel}
        title={listenLabel}
        onClick={(e) => { e.stopPropagation(); lpAudio.playFrom(idx); }}
        className="no-print ms-auto shrink-0 min-h-11 inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold normal-case tracking-normal text-indigo-700 hover:bg-indigo-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
      >
        <span aria-hidden="true">🔊</span>
        <span>{t('common.listen') || 'Listen'}</span>
      </button>
    );
  };
  var materialsStorageKey = 'alloflow:lesson-materials:' + String(generatedContent && generatedContent.id || 'default');
  var readCheckedMaterials = function (key) {
    try {
      var raw = typeof window !== 'undefined' && window.localStorage ? window.localStorage.getItem(key) : null;
      var parsed = raw ? JSON.parse(raw, function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; }) : null;
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
    } catch (_) { return {}; }
  };
  var _checkedMaterialsState = React.useState(function () { return readCheckedMaterials(materialsStorageKey); });
  var checkedMaterials = _checkedMaterialsState[0], setCheckedMaterials = _checkedMaterialsState[1];
  React.useEffect(function () {
    setCheckedMaterials(readCheckedMaterials('alloflow:lesson-materials:' + String(generatedContent && generatedContent.id || 'default')));
  }, [generatedContent && generatedContent.id]);
  var toggleMaterialChecked = function (idx) {
    setCheckedMaterials(function (prev) {
      var next = Object.assign({}, prev);
      if (next[idx]) delete next[idx]; else next[idx] = true;
      try {
        if (typeof window !== 'undefined' && window.localStorage) {
          if (Object.keys(next).length) (typeof window !== 'undefined' && typeof window.__alloSafeSetItem === 'function' ? window.__alloSafeSetItem(materialsStorageKey, JSON.stringify(next)) : window.localStorage.setItem(materialsStorageKey, JSON.stringify(next)));
          else window.localStorage.removeItem(materialsStorageKey);
        }
      } catch (_) {}
      return next;
    });
  };
  var _lessonCopiedState = React.useState(false);
  var lessonPlanCopied = _lessonCopiedState[0], setLessonPlanCopied = _lessonCopiedState[1];
  var lessonPlanCopyTimerRef = React.useRef(null);
  var _activeJumpState = React.useState('');
  var activeJumpSection = _activeJumpState[0], setActiveJumpSection = _activeJumpState[1];
  var jumpToLessonSection = function (sectionId) {
    setActiveJumpSection(sectionId);
    var target = typeof document !== 'undefined' ? document.getElementById(sectionId) : null;
    if (!target) return;
    try {
      var tag = target.tagName ? target.tagName.toUpperCase() : '';
      var nativelyFocusable = tag === 'BUTTON' || tag === 'A' || tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
      if (!nativelyFocusable && !target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
      if (typeof target.focus === 'function') target.focus({ preventScroll: true });
    } catch (_) {}
    if (typeof target.scrollIntoView !== 'function') return;
    var reduce = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  };
  var lessonPlanMountedRef = React.useRef(true);
  var lessonPlanSpeechTokenRef = React.useRef(0);
  var stopLessonPlanSpeech = React.useCallback(() => {
    lessonPlanSpeechTokenRef.current += 1;
    if (typeof window !== 'undefined') {
      try { if (window.AlloSpeechPlayer && typeof window.AlloSpeechPlayer.stop === 'function') window.AlloSpeechPlayer.stop(); } catch (_) {}
      try { if (window.speechSynthesis && typeof window.speechSynthesis.cancel === 'function') window.speechSynthesis.cancel(); } catch (_) {}
    }
    if (lessonPlanMountedRef.current) setIsSpeakingGuide(false);
  }, []);
  React.useEffect(() => {
    lessonPlanMountedRef.current = true;
    setLessonPlanCopied(false);
    setActiveJumpSection('');
    return () => {
      lessonPlanMountedRef.current = false;
      stopLessonPlanSpeech();
      if (lessonPlanCopyTimerRef.current) { clearTimeout(lessonPlanCopyTimerRef.current); lessonPlanCopyTimerRef.current = null; }
      printFramesRef.current.forEach(entry => {
        if (entry.timer) clearTimeout(entry.timer);
        try { entry.frame.remove(); } catch (_) {}
      });
      printFramesRef.current = [];
    };
  }, [generatedContent?.id, stopLessonPlanSpeech]);
  var handleLessonPlanCopy = () => {
    var markCopied = (emitToast) => {
      if (!lessonPlanMountedRef.current) return;
      setLessonPlanCopied(true);
      if (emitToast && typeof addToast === 'function') {
        try { addToast(tl('toasts.copied_to_clipboard', 'Copied lesson plan to clipboard.'), 'success'); } catch (_) {}
      }
      if (lessonPlanCopyTimerRef.current) clearTimeout(lessonPlanCopyTimerRef.current);
      lessonPlanCopyTimerRef.current = setTimeout(() => {
        lessonPlanCopyTimerRef.current = null;
        if (lessonPlanMountedRef.current) setLessonPlanCopied(false);
      }, 2000);
    };
    if (typeof handleCopyToClipboard === 'function') {
      Promise.resolve(handleCopyToClipboard()).then((res) => {
        if (res !== false) markCopied(false);
      }).catch(() => {});
      return;
    }
    var payload = _lessonPlanBuildPlainText(generatedContent, {
      t: props.t,
      normalizeMaterialItem,
      title: headerTitle + (sourceTopic ? ': ' + sourceTopic : ''),
      gradeLevel,
      audienceView,
      headerMode
    });
    if (!payload) return;
    var fallbackCopy = () => {
      var ta = null;
      try {
        if (typeof document !== 'undefined' && document.body) {
          ta = document.createElement('textarea');
          ta.value = payload;
          ta.setAttribute('readonly', '');
          ta.setAttribute('aria-hidden', 'true');
          ta.style.cssText = 'position:fixed;left:-9999px;top:-9999px;opacity:0;pointer-events:none';
          document.body.appendChild(ta);
          ta.select();
          if (typeof document.execCommand === 'function' && document.execCommand('copy')) markCopied(true);
        }
      } catch (_) {} finally {
        try { if (ta && ta.parentNode) ta.parentNode.removeChild(ta); } catch (_) {}
      }
    };
    var navCopy = () => {
      if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        Promise.resolve(navigator.clipboard.writeText(payload)).then(() => markCopied(true)).catch(fallbackCopy);
      } else {
        fallbackCopy();
      }
    };
    if (typeof window !== 'undefined' && typeof window.alloCopyText === 'function') {
      Promise.resolve(window.alloCopyText(payload)).then((ok) => {
        if (ok) markCopied(true);
        else navCopy();
      }).catch(navCopy);
    } else {
      navCopy();
    }
  };
  var handleListenLessonPlan = () => {
    if (useLpKaraoke) {
      lpAudio.togglePlayAll();
      return;
    }
    if (typeof window === 'undefined') return;
    const player = window.AlloSpeechPlayer;
    if (isSpeakingGuide) {
      stopLessonPlanSpeech();
      return;
    }
    const d = generatedContent.data || {};
    const parts = [headerTitle + (sourceTopic ? ': ' + sourceTopic : '')];
    const objs = lessonList(d.objectives).map(_lessonPlanText).filter(Boolean);
    if (objs.length) parts.push((tl('lesson_plan.objectives', 'Objectives')) + ': ' + objs.join('. '));
    const acts = lessonList(d.activities).map(_lessonPlanText).filter(Boolean);
    if (acts.length) parts.push((tl('lesson_plan.activities_heading', 'Activities')) + ': ' + acts.join('. '));
    ['hook', 'directInstruction', 'guidedPractice', 'independentPractice', 'closure'].forEach(field => {
      const txt = _lessonPlanText(d[field]).trim();
      if (txt) parts.push(txt);
    });
    const speechText = parts.join('. ').replace(/\s+/g, ' ').trim();
    if (!speechText) return;
    const lang = generatedContent?.config?.language || undefined;
    const token = ++lessonPlanSpeechTokenRef.current;
    if (player && typeof player.speak === 'function') {
      setIsSpeakingGuide(true);
      Promise.resolve(player.speak(speechText, lang ? { language: lang } : undefined))
        .catch(() => {})
        .finally(() => {
          if (lessonPlanMountedRef.current && lessonPlanSpeechTokenRef.current === token) setIsSpeakingGuide(false);
        });
    } else if (window.speechSynthesis && typeof window.SpeechSynthesisUtterance === 'function') {
      try {
        if (typeof window.__alloIsGlobalMuted === 'function' ? window.__alloIsGlobalMuted() : !!(window._alloGlobalMute || window.__alloMuted)) return;
        window.speechSynthesis.cancel();
        const u = new window.SpeechSynthesisUtterance(speechText);
        u.onend = () => { if (lessonPlanMountedRef.current && lessonPlanSpeechTokenRef.current === token) setIsSpeakingGuide(false); };
        u.onerror = () => { if (lessonPlanMountedRef.current && lessonPlanSpeechTokenRef.current === token) setIsSpeakingGuide(false); };
        setIsSpeakingGuide(true);
        (function(_u){try{if(typeof window!=="undefined"){if((typeof window.__alloIsGlobalMuted==="function"&&window.__alloIsGlobalMuted())||window._alloGlobalMute===true||window._alloGlobalMuted===true||window.__alloFlowMuted===true||window.__alloSoundMuted===true||(typeof window.__alloIsTtsOff==="function"&&window.__alloIsTtsOff())||(typeof window.__alloIsTtsDisabled==="function"&&window.__alloIsTtsDisabled())){try{if(_u&&typeof _u.onend==="function")_u.onend();}catch(_){}return;}try{var _rc=window.localStorage&&window.localStorage.getItem("alloflow_ai_config");if(_rc){var _pc=JSON.parse(_rc,function(k,v){return(k==="__proto__"||k==="constructor"||k==="prototype")?undefined:v;});if(_pc&&_pc.ttsProvider==="off"){try{if(_u&&typeof _u.onend==="function")_u.onend();}catch(_){}return;}}}catch(_){}if(_u){if(!_u.lang||!/^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/i.test(String(_u.lang))){var _dl=(typeof document!=="undefined"&&document.documentElement&&document.documentElement.lang)||"en";_u.lang=/^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/i.test(_dl)?_dl:"en";}if(typeof window.__alloVoiceVolume==="number"&&isFinite(window.__alloVoiceVolume))_u.volume=Math.max(0,Math.min(1,window.__alloVoiceVolume));if(typeof window.__alloPlaybackRate==="number"&&isFinite(window.__alloPlaybackRate)&&window.__alloPlaybackRate>0)_u.rate=Math.max(0.5,Math.min(2,window.__alloPlaybackRate));}}}catch(_){}window.speechSynthesis.speak(_u);})(u);
      } catch (_) {
        if (lessonPlanMountedRef.current) setIsSpeakingGuide(false);
      }
    }
  };
  const handleLessonPlanActionsKeyDown = (e) => {
    if (e.defaultPrevented || e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229 || e.altKey || e.ctrlKey || e.metaKey) return;
    if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(e.key)) return;
    const btns = Array.from(e.currentTarget.querySelectorAll('button:not([disabled])')).filter(b => !b.hidden && b.getAttribute('aria-hidden') !== 'true' && !b.closest('[hidden], [inert]'));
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
  };
  return (
                    <div data-lesson-plan="true" data-help-key="lesson_plan_workspace" className="min-w-0 space-y-6 max-w-4xl mx-auto h-full overflow-y-auto pe-0 sm:pe-2 pb-10 text-start">
                        {audienceView && !['study', 'family'].includes(generatedContent.config?.generationInputs?.mode) && <p role="status" className="rounded-lg border border-slate-300 p-3 text-sm">{tl('lesson_plan.learner_projection_notice', 'This learner view includes structured tasks and learning goals. Teacher narrative sections are omitted because this saved plan does not identify separate learner text.')}</p>}
                        {audienceView && lessonList(generatedContent.data.activities).length > 0 && <section className="rounded-lg border border-slate-300 p-3"><h3 className="font-bold">{tl('lesson_plan.activities_heading', 'Activities')}</h3><ul className="list-disc ps-5">{lessonList(generatedContent.data.activities).map((activity, index) => <li key={index}>{_lessonPlanText(activity)}</li>)}</ul></section>}
                        <div className="bg-indigo-50 p-4 sm:p-6 rounded-xl border border-indigo-100 shadow-sm">
                             <div className="flex flex-wrap justify-between items-start gap-3 mb-4">
                                 <div>
                                     <h2 className="text-2xl font-bold text-indigo-900 mb-1">{headerTitle}</h2>
                                     {generatedContent?.data?.unitPath && generatedContent.data.unitPath.nodeId && (
                                         <div className="mb-1 inline-flex flex-wrap items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-800" data-unit-path-node={generatedContent.data.unitPath.nodeId}>
                                             <span><span aria-hidden="true">🗺️</span> {t('lesson_plan.unit_path_label') || 'Unit Path'}</span>
                                             <span className="font-normal">{[
                                                 generatedContent.data.unitPath.title,
                                                 generatedContent.data.unitPath.index && generatedContent.data.unitPath.count ? `node ${generatedContent.data.unitPath.index} of ${generatedContent.data.unitPath.count}` : '',
                                                 generatedContent.data.unitPath.label
                                             ].filter(Boolean).join(' · ')}</span>
                                         </div>
                                     )}
                                     <div className="flex flex-wrap gap-x-3 gap-y-1 break-words text-sm font-bold text-indigo-700"><span>{t('lesson_plan.topic_label')}: {sourceTopic || tl('lesson_plan.topic_general', 'General')}</span><span>{t('lesson_plan.grade_label')}: {gradeLevel}</span></div>
                                 </div>
                                 <div data-lesson-plan-actions="true" role="toolbar" aria-label={headerTitle} onKeyDown={handleLessonPlanActionsKeyDown} className="flex flex-wrap items-center gap-2 no-print">
                                    {!audienceView && (
                                        <button
                                            id="lp-edit-plan-btn"
                                            data-help-key="lesson_plan_edit_toggle"
                                            type="button"
                                            aria-pressed={!!isEditingLessonPlan}
                                            onClick={toggleLessonPlanEditing}
                                            className={`flex min-h-11 items-center gap-1 text-sm font-bold px-3 py-1.5 rounded-full transition-colors motion-reduce:transition-none shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 ${isEditingLessonPlan ? 'bg-indigo-600 text-white hover:bg-indigo-700' : 'bg-white text-indigo-600 hover:bg-indigo-100 border border-indigo-200'}`}
                                            title={t('lesson_plan.edit_plan') || 'Edit plan'}
                                        >
                                            {isEditingLessonPlan ? <CheckCircle2 size={14} aria-hidden="true" /> : <Pencil size={14} aria-hidden="true" />}
                                            {isEditingLessonPlan ? (t('common.done') || 'Done') : (t('common.edit') || 'Edit')}
                                        </button>
                                    )}
                                    <button
                                        type="button"
                                        data-lesson-plan-listen="true"
                                        data-help-key="lesson_plan_listen"
                                        aria-pressed={lpListenActive}
                                        onClick={handleListenLessonPlan}
                                        className={`flex min-h-11 items-center gap-1 text-sm font-bold border px-3 py-1.5 rounded-full transition-colors motion-reduce:transition-none shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 ${lpListenActive ? 'bg-rose-100 text-rose-900 border-rose-300 hover:bg-rose-200' : 'bg-white text-indigo-700 hover:bg-indigo-100 border-indigo-200'}`}
                                        title={lpListenActive ? tl('common.stop', 'Stop') : tl('lesson_plan.listen_guide', 'Listen')}
                                        aria-label={lpListenActive ? tl('common.stop', 'Stop reading') : tl('lesson_plan.listen_guide_aria', 'Listen to ' + headerTitle)}
                                    >
                                        <span aria-hidden="true">{lpListenActive ? '⏹️' : '🔊'}</span> {lpListenActive ? tl('common.stop', 'Stop') : tl('common.listen', 'Listen')}
                                    </button>
                                    {KR && lpAudio && <KR.KaraokeAudioControls audio={lpAudio} isTeacherMode={isTeacherMode && !audienceView} t={t} hidePlayButton />}
                                    <button
                                        type="button"
                                        onClick={handleLessonPlanCopy}
                                        data-lesson-plan-copy="true"
                                        data-help-key="export_copy_button"
                                        className="flex min-h-11 items-center gap-1 text-sm font-bold bg-white text-indigo-600 hover:bg-indigo-100 border border-indigo-200 px-3 py-1.5 rounded-full transition-colors motion-reduce:transition-none shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                                        title={t('lesson_plan.tooltip_copy') || 'Copy lesson plan for Google Docs or LMS'}
                                        aria-label={t('lesson_plan.tooltip_copy') || 'Copy lesson plan'}
                                    >
                                        {lessonPlanCopied ? <span aria-hidden="true">✓</span> : <Copy size={14} aria-hidden="true" />} {lessonPlanCopied ? tl('common.copied_short', 'Copied') : (t('common.copy') || 'Copy')}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={handleExportPDF}
                                        data-help-key="export_pdf_button"
                                        className="flex min-h-11 items-center gap-1 text-sm font-bold bg-indigo-600 text-white hover:bg-indigo-700 border border-indigo-600 px-3 py-1.5 rounded-full transition-colors motion-reduce:transition-none shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                                        data-lesson-plan-print-pdf
                                        title={t('lesson_plan.print_pdf_tooltip') || 'Opens the print window. Choose Save as PDF there to keep a file.'}
                                    >
                                        {/* It opens the print window (Save as PDF lives there); it never downloaded a file. */}
                                        <Printer size={14} aria-hidden="true" /> {t('lesson_plan.print_pdf_button') || 'Print / PDF'}
                                    </button>
                                    {!audienceView && <button
                                        type="button"
                                        onClick={printLessonSummary}
                                        data-lesson-plan-print-summary
                                        data-help-key="lesson_plan_print_summary"
                                        className="flex min-h-11 items-center gap-1 text-sm font-bold bg-white text-indigo-700 hover:bg-indigo-100 border border-indigo-300 px-3 py-1.5 rounded-full transition-colors motion-reduce:transition-none shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                                        title={t('lesson_plan.print_summary_tooltip') || 'Prints the objectives, success criteria, materials and timing on one page.'}
                                    >
                                        <Printer size={14} aria-hidden="true" /> {t('lesson_plan.print_summary_button') || 'Print 1-page summary'}
                                    </button>}
                                    {!audienceView ? (
                                        <button
                                            type="button"
                                            onClick={downloadLessonSummaryHtml}
                                            disabled={!canDownloadLessonHtml}
                                            data-lesson-plan-download-summary="true"
                                            data-help-key="lesson_plan_download_html"
                                            className="flex min-h-11 items-center gap-1 text-sm font-bold bg-white text-indigo-700 hover:bg-indigo-100 border border-indigo-300 px-3 py-1.5 rounded-full transition-colors motion-reduce:transition-none shadow-sm disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                                            title={tr('lesson_plan.download_summary_html_title', 'Download the 1-page lesson summary as an offline-safe HTML file.')}
                                        >
                                            <span aria-hidden="true">📄</span> Download HTML
                                        </button>
                                    ) : (
                                        <button
                                            type="button"
                                            onClick={downloadLessonSummaryHtml}
                                            disabled={!canDownloadLessonHtml}
                                            data-lesson-plan-download-study="true"
                                            data-help-key="lesson_plan_download_html"
                                            className="flex min-h-11 items-center gap-1 text-sm font-bold bg-white text-indigo-700 hover:bg-indigo-100 border border-indigo-300 px-3 py-1.5 rounded-full transition-colors motion-reduce:transition-none shadow-sm disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                                            title={tr('lesson_plan.download_study_guide_html_title', 'Download a clean offline-safe HTML study guide.')}
                                        >
                                            <span aria-hidden="true">📄</span> Study Guide HTML
                                        </button>
                                    )}
                                 </div>
                             </div>
                             {!audienceView && <LessonPlanOverview plan={generatedContent} t={t} BilingualFieldRenderer={BilingualFieldRenderer} normalizeMaterialItem={normalizeMaterialItem} />}
                             {!isEditingLessonPlan && (() => {
                                 const hasCriteriaSection = successCriteria.some(item => item != null && _lessonPlanCriterionText(item).trim());
                                 const hasExtensionsSection = Array.isArray(generatedContent?.data?.extensions) ? generatedContent.data.extensions.length > 0 : !!generatedContent?.data?.extensions;
                                 const jumpSections = [
                                     materialsNeeded.length > 0 ? { id: 'lp-section-materials', label: tl('lesson_plan.jump_materials', 'Materials') } : null,
                                     objectives.length > 0 ? { id: 'lp-section-objectives', label: tl('lesson_plan.jump_objectives', 'Objectives') } : null,
                                     _lessonPlanText(generatedContent?.data?.hook).trim() ? { id: 'lp-section-hook', label: tl('lesson_plan.jump_hook', 'Warm-Up') } : null,
                                     hasCriteriaSection ? { id: 'lp-section-criteria', label: tl('lesson_plan.jump_criteria', 'Success criteria') } : null,
                                     _lessonPlanText(generatedContent?.data?.directInstruction).trim() ? { id: 'lp-section-instruction', label: tl('lesson_plan.jump_instruction', 'Instruction') } : null,
                                     (_lessonPlanText(generatedContent?.data?.guidedPractice).trim() || _lessonPlanText(generatedContent?.data?.independentPractice).trim()) ? { id: 'lp-section-practice', label: tl('lesson_plan.jump_practice', 'Practice') } : null,
                                     _lessonPlanText(generatedContent?.data?.closure).trim() ? { id: 'lp-section-closure', label: tl('lesson_plan.jump_closure', 'Closure') } : null,
                                     hasExtensionsSection ? { id: 'lp-section-extensions', label: tl('lesson_plan.jump_extensions', 'Extensions') } : null,
                                     (!audienceView && typeof props.onGenerateTeachingScript === 'function') ? { id: 'lp-section-script', label: tl('lesson_plan.jump_script', 'Teaching script') } : null,
                                 ].filter(Boolean);
                                 if (jumpSections.length < 3) return null;
                                 return (
                                     <nav data-lesson-plan-jump-nav data-lesson-plan-jump="true" aria-label={tl('lesson_plan.jump_nav_aria', 'Jump to lesson section')} onKeyDown={e => {
                                         if (e.defaultPrevented || e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229 || e.altKey || e.ctrlKey || e.metaKey) return;
                                         if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(e.key)) return;
                                         const btns = Array.from(e.currentTarget.querySelectorAll('button:not([disabled])')).filter(b => !b.hidden && !b.closest('[hidden], [inert]'));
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
                                     }} className="sticky top-0 z-20 mb-4 flex flex-wrap items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50/95 backdrop-blur-sm px-3 py-2 shadow-sm no-print">
                                         <span className="text-xs font-bold text-indigo-800 me-1">{tl('lesson_plan.jump_to', 'Jump to:')}</span>
                                         {jumpSections.map(sec => (
                                             <button
                                                 key={sec.id}
                                                 type="button"
                                                 data-lp-jump={sec.id}
                                                 aria-current={activeJumpSection === sec.id ? 'location' : undefined}
                                                 onClick={() => jumpToLessonSection(sec.id)}
                                                 className={`min-h-11 rounded-full border px-3 py-1 text-xs font-bold transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 ${activeJumpSection === sec.id ? 'border-indigo-600 bg-indigo-600 text-white hover:bg-indigo-700' : 'border-indigo-200 bg-white text-indigo-800 hover:bg-indigo-100'}`}
                                             >
                                                 {sec.label}
                                             </button>
                                         ))}
                                     </nav>
                                 );
                             })()}
                             {!audienceView && hiddenAdded > 0 && <LessonPlanKeptLine count={hiddenAdded} onShow={showKept} showRef={showKeptRef} tl={tl} />}
                             {!audienceView && shownAdded.length > 0 && <LessonPlanAddedNotice items={shownAdded} onKeep={keepAdded} keepRef={keepRef} onOpen={openAdded} tl={tl}
                                 canUpdate={sameUnit && typeof props.onUpdateLessonPlan === 'function'} otherUnit={!sameUnit}
                                 onUpdate={props.onUpdateLessonPlan} isProcessing={props.isProcessing} aiDoor={lessonPlanAiDoor} t={t} />}
                             {woven && !isEditingLessonPlan && (
                                 <div className="mb-4 rounded-xl border border-indigo-200 bg-white p-3 text-sm text-slate-800 no-print" data-plan-script-woven>
                                     <div className="flex flex-wrap items-center justify-between gap-2">
                                         <p className="min-w-0 break-words"><span className="font-bold text-indigo-900">{tl('lesson_plan.script_woven_title', 'Teaching script')}</span>{' · '}{_lessonPlanText(woven.version.title)}{woven.versionCount > 1 ? ' · ' + tl('lesson_plan.script_woven_latest', 'latest saved version') : ''}</p>
                                         <button type="button" aria-pressed={showWoven} onClick={() => _scriptInPlan[1](value => !value)} className={`min-h-11 rounded-full border px-3 py-1.5 text-sm font-bold transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 ${showWoven ? 'border-indigo-600 bg-indigo-600 text-white hover:bg-indigo-700' : 'border-indigo-300 bg-white text-indigo-700 hover:bg-indigo-50'}`}>{tl('lesson_plan.script_woven_toggle', 'Show script lines in the plan')}</button>
                                     </div>
                                     {showWoven && woven.stale && <p role="status" className="mt-2 rounded-lg border border-amber-300 bg-amber-50 p-2 text-amber-950">{tl('lesson_plan.script_woven_stale', 'This lesson changed after the script was written. Check each script line against the plan, or create a new script version below.')}</p>}
                                     <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                                         <p className="text-xs text-slate-600">{tl('lesson_plan.script_woven_edit_hint', 'To edit, regenerate or choose another version, use the Teaching script section below the lesson.')}</p>
                                         {typeof props.onGenerateTeachingScript === 'function' && (
                                             <button
                                                 type="button"
                                                 data-plan-jump-script="true"
                                                 onClick={() => jumpToLessonSection('lp-section-script')}
                                                 className="min-h-11 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-800 hover:bg-indigo-100 transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                                             >
                                                 {tl('lesson_plan.jump_to_script', 'Jump to Teaching script ↓')}
                                             </button>
                                         )}
                                     </div>
                                 </div>
                             )}
                             <div className="space-y-6">
                                 {(materialsNeeded.length > 0 || isEditingLessonPlan) && (
                                     <div id="lp-section-materials" data-help-key="lesson_plan_materials_checklist" className="bg-white p-4 rounded-lg border border-indigo-100 scroll-mt-20">
                                         <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                                             <h3 className="text-xs font-black text-slate-600 uppercase tracking-widest flex items-center gap-2">
                                                 <Backpack size={14} /> {t('lesson_plan.materials_header')}
                                             </h3>
                                             {!isEditingLessonPlan && materialsNeeded.filter(m => m != null).length > 0 && (() => {
                                                 const totalMats = materialsNeeded.filter(m => m != null).length;
                                                 const readyMats = materialsNeeded.reduce((n, m, i) => n + (m != null && checkedMaterials[i] ? 1 : 0), 0);
                                                 return (
                                                     <span data-lesson-materials-progress className={`no-print text-xs font-bold rounded-full border px-2.5 py-0.5 ${readyMats === totalMats ? 'bg-emerald-50 text-emerald-800 border-emerald-300' : 'bg-slate-50 text-slate-700 border-slate-300'}`}>
                                                         {readyMats === totalMats
                                                             ? '✓ ' + tl('lesson_plan.materials_all_ready', 'All {total} ready').replace('{total}', String(totalMats))
                                                             : tl('lesson_plan.materials_ready_count', '{ready}/{total} ready').replace('{ready}', String(readyMats)).replace('{total}', String(totalMats))}
                                                     </span>
                                                 );
                                             })()}
                                         </div>
                                         {isEditingLessonPlan ? <LessonPlanListEditor key={String(generatedContent.id) + ":materials"} field="materialsNeeded" value={generatedContent.data.materialsNeeded} onChange={handleLessonPlanChange} t={t} /> : (<><ul className="list-none text-sm text-slate-700 space-y-1.5">
                                             {materialsNeeded.map((mat, i) => mat == null ? null : (
                                                 <li key={i} className="flex items-start gap-2.5">
                                                     <input
                                                         type="checkbox"
                                                         data-lesson-material-check={i}
                                                         checked={!!checkedMaterials[i]}
                                                         onChange={() => toggleMaterialChecked(i)}
                                                         aria-label={tl('lesson_plan.mark_material_ready', 'Mark material {n} ready').replace('{n}', String(i + 1))}
                                                         className="no-print mt-1 h-4 w-4 shrink-0 rounded border-slate-400 text-indigo-600 accent-indigo-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 cursor-pointer"
                                                     />
                                                     <div className={`w-full ${checkedMaterials[i] ? 'line-through text-slate-600' : ''}`}>
                                                         <BilingualFieldRenderer text={_lessonPlanSplitTranslation(normalizeMaterialItem(mat)).source} />
                                                     </div>
                                                 </li>
                                             ))}
                                         </ul><LessonPlanTranslations parts={materialsNeeded.map(mat => mat == null ? null : _lessonPlanSplitTranslation(normalizeMaterialItem(mat)))} BilingualFieldRenderer={BilingualFieldRenderer} /></>)}
                                     </div>
                                 )}
                                 <div data-karaoke-group="eq" data-karaoke-active={lpAudio && lpAudio.isPlaying && lpAudio.activeGroupKey === 'eq' ? 'true' : undefined} onClick={(e) => lpClickPlayGroup('eq', e)} className={`bg-white p-4 rounded-lg border border-indigo-100${!isEditingLessonPlan && lpAudioData.firstIndexByGroup.eq !== undefined ? ' cursor-pointer' : ''}${lpGroupRing('eq')}`}>
                                     <h3 className="text-xs font-black text-indigo-600 uppercase tracking-widest mb-2 flex items-center gap-2"><Lightbulb size={14} aria-hidden="true"/> {t(`lesson_headers.${headerMode}.essentialQuestion`)}{lpSectionListenBtn('eq', t(`lesson_headers.${headerMode}.essentialQuestion`))}</h3>
                                     {isEditingLessonPlan ? (
                                         <textarea
                                            aria-label={t('lesson_plan.edit_essential_question') || 'Edit essential question'}
                                            placeholder={tl('lesson_plan.placeholder_essential_question', 'Write the big question students will explore...')}
                                            value={_lessonPlanText(generatedContent.data.essentialQuestion)}
                                            onChange={(e) => handleLessonPlanChange('essentialQuestion', e.target.value)}
                                            className="w-full text-lg text-slate-800 bg-transparent border border-indigo-200 focus:border-indigo-500 focus:bg-indigo-50 focus:ring-2 focus:ring-indigo-200 rounded p-2 outline-none resize-y transition-all motion-reduce:transition-none"
                                            rows={2}
                                         />
                                     ) : (
                                         <BilingualFieldRenderer
                                            text={generatedContent?.data.essentialQuestion}
                                            className="text-lg text-slate-800 italic leading-relaxed"
                                         />
                                     )}
                                 </div>
                                 <div id="lp-section-objectives" className="grid grid-cols-1 md:grid-cols-2 gap-4 scroll-mt-20">
                                     <div className="bg-white p-4 rounded-lg border border-indigo-100">
                                         <h3 className="text-xs font-black text-indigo-600 uppercase tracking-widest mb-2 flex items-center gap-2"><Flag size={14}/> {t(`lesson_headers.${headerMode}.objectives`)}</h3>
                                         {isEditingLessonPlan ? <LessonPlanListEditor key={String(generatedContent.id) + ":objectives"} field="objectives" value={generatedContent.data.objectives} onChange={handleLessonPlanChange} t={t} /> : (<><ul className="list-disc list-inside text-sm text-slate-700 space-y-2">
                                             {objectives.map((obj, i) => obj == null ? null : (
                                                 <li key={i} className="flex items-start gap-2">
                                                     <div className="w-full">
                                                         <BilingualFieldRenderer text={_lessonPlanSplitTranslation(obj).source} />
                                                     </div>
                                                 </li>
                                             ))}
                                         </ul><LessonPlanTranslations parts={objectives.map(obj => obj == null ? null : _lessonPlanSplitTranslation(obj))} BilingualFieldRenderer={BilingualFieldRenderer} /></>)}
                                     </div>
                                     <div id="lp-section-hook" data-karaoke-group="hook" data-karaoke-active={lpAudio && lpAudio.isPlaying && lpAudio.activeGroupKey === 'hook' ? 'true' : undefined} onClick={(e) => lpClickPlayGroup('hook', e)} className={`bg-white p-4 rounded-lg border border-indigo-100 scroll-mt-20${!isEditingLessonPlan && lpAudioData.firstIndexByGroup.hook !== undefined ? ' cursor-pointer' : ''}${lpGroupRing('hook')}`}>
                                         <h3 className="text-xs font-black text-indigo-600 uppercase tracking-widest mb-2 flex items-center gap-2"><Sparkles size={14} aria-hidden="true"/> {t(`lesson_headers.${headerMode}.hook`)}{lpSectionListenBtn('hook', t(`lesson_headers.${headerMode}.hook`))}</h3>
                                         {isEditingLessonPlan ? (
                                             <textarea
                                                aria-label={t('lesson_plan.edit_hook') || 'Edit hook or opener'}
                                                placeholder={tl('lesson_plan.placeholder_hook', 'How will you open the lesson and spark curiosity?')}
                                                value={_lessonPlanText(generatedContent.data.hook)}
                                                onChange={(e) => handleLessonPlanChange('hook', e.target.value)}
                                                className="w-full text-sm text-slate-700 bg-transparent border border-indigo-200 focus:border-indigo-500 focus:bg-indigo-50 focus:ring-2 focus:ring-indigo-200 rounded p-2 outline-none resize-y transition-all motion-reduce:transition-none"
                                                rows={getRows(generatedContent?.data.hook)}
                                             />
                                         ) : (
                                             <BilingualFieldRenderer text={generatedContent?.data.hook} className="text-sm text-slate-700" />
                                         )}
                                         {showWoven && <LessonPlanScriptLines woven={woven} phase="hook" t={t} />}
                                         {addedFor('hook')}
                                     </div>
                                 </div>
                                 {successCriteria.some(item => item != null && (isEditingLessonPlan || _lessonPlanCriterionText(item).trim())) && (() => {
                                     // Success criteria: derived from the exit ticket generated before this
                                     // plan (each id IS that quiz's concept label) or from the objectives.
                                     // The live quiz controls roll class results up by the same ids and
                                     // publish them; Reteach hands a criterion to the existing next-lesson
                                     // machinery as a Remediation follow-up, nothing new is generated here.
                                     const criteria = successCriteria;
                                     const rollup = audienceView ? { status: 'none', byKey: {} } : _lessonPlanRollup(generatedContent.data, typeof window !== 'undefined' ? window.__alloCriterionRollup : null);
                                     const stat = (id) => { const k = _lessonPlanCriterionKey(id); return (k && rollup.byKey && Object.prototype.hasOwnProperty.call(rollup.byKey, k)) ? rollup.byKey[k] : null; };
                                     const sourceName = rollup.quizTitle || (rollup.quizMode === 'exit-ticket' ? tl('lesson_plan.criteria_source_exit_ticket', 'the exit ticket') : tl('lesson_plan.criteria_source_live_quiz', 'the live quiz'));
                                     const promptSource = rollup.quizTitle ? '"' + rollup.quizTitle + '"' : (rollup.quizMode === 'exit-ticket' ? 'the exit ticket' : 'the live quiz');
                                     const footer = !criteria.some(item => typeof item?.id === 'string' && item.id || typeof item?.id === 'number') ? tl('lesson_plan.criteria_no_links', 'These saved criteria have no quiz links. Review them alongside student work.')
                                         : rollup.status === 'match' ? tl('lesson_plan.criteria_results_from', 'Class results from {quiz}, {session}.').replace('{quiz}', sourceName).replace('{session}', rollup.sessionCode ? tl('lesson_plan.criteria_session_code', 'live session {code}').replace('{code}', rollup.sessionCode) : (rollup.sessionLabel || tl('lesson_plan.criteria_live_session', 'the live session')))
                                         : rollup.status === 'pre-check' ? tl('lesson_plan.criteria_precheck_ignored', 'The latest live results come from a pre-check, which runs before teaching, so they are not shown as criteria met.')
                                         : rollup.status === 'other-quiz' ? tl('lesson_plan.criteria_other_quiz', 'The latest live results come from {quiz}, not the quiz these criteria were built from, so they are not shown here.').replace('{quiz}', sourceName)
                                         : tl('lesson_plan.criteria_hint', 'Run the exit ticket in a live session and the share of students meeting each criterion appears here.');
                                     return <div id="lp-section-criteria" className="bg-white p-4 rounded-lg border border-indigo-100 scroll-mt-20" data-success-criteria="plan" data-help-key="lesson_plan_success_criteria">
                                         <h3 className="text-xs font-black text-indigo-600 uppercase tracking-widest mb-2 flex items-center gap-2"><Flag size={14}/> {t('lesson_headers.success_criteria') || 'Success criteria'}</h3>
                                         <ul className="text-sm text-slate-700 space-y-2">
                                             {criteria.map((c, i) => {
                                                 if (c == null || !isEditingLessonPlan && !_lessonPlanCriterionText(c).trim()) return null;
                                                 const criterionId = typeof c?.id === 'string' || typeof c?.id === 'number' ? String(c.id) : '';
                                                 const s = criterionId ? stat(criterionId) : null;
                                                 const pct = s && s.total > 0 ? Math.round((s.met / s.total) * 100) : null;
                                                 const statement = _lessonPlanCriterionText(c);
                                                 return <li key={c.id || i} className="flex flex-wrap items-start gap-2">
                                                     {isEditingLessonPlan ? (
                                                         <textarea
                                                            aria-label={(t('lesson_plan.edit_success_criterion') || 'Edit success criterion') + ' ' + (i + 1)}
                                                            value={statement}
                                                            onChange={(e) => { const text = e.target.value; handleLessonPlanChange('successCriteria', previous => _lessonPlanEditedCriterion(previous, text), i); }}
                                                            className="w-full min-h-20 resize-y rounded-lg border border-indigo-300 bg-white p-2 text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-300 outline-none"
                                                            rows={Math.max(3, Math.ceil(statement.length / 40))}
                                                         />
                                                     ) : (
                                                         <span className="min-w-0 flex-1 basis-48 break-words"><BilingualFieldRenderer text={_lessonPlanSplitTranslation(statement).source} /></span>
                                                     )}
                                                     {criterionId && !audienceView && <span className="max-w-full break-all text-xs font-mono px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-100" title={c.source === 'quiz' ? tl('lesson_plan.criteria_chip_quiz', 'Rolls up from the quiz questions carrying this concept label') : tl('lesson_plan.criteria_chip_objective', 'Derived from an objective')}>{criterionId}</span>}
                                                     {pct !== null && (
                                                         <span className={`text-xs font-bold px-2 py-0.5 rounded-full border ${pct >= 80 ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : pct >= 60 ? 'bg-amber-50 text-amber-800 border-amber-200' : 'bg-rose-50 text-rose-800 border-rose-200'}`} data-criterion-mastery={c.id}>{tl('lesson_plan.criteria_met', '{pct}% met ({met}/{total})').replace('{pct}', pct).replace('{met}', s.met).replace('{total}', s.total)}</span>
                                                     )}
                                                     {pct !== null && pct < 80 && !audienceView && typeof handleActivateNextLesson === 'function' && (
                                                         <button type="button" disabled={lessonPlanAiOff} title={lessonPlanAiTitle} onClick={() => handleActivateNextLesson({
                                                             nextTopic: statement,
                                                             focus: `Reteach so students can meet this success criterion: ${statement}. Only ${pct}% of the class met it on ${promptSource} (concept label: ${c.id}).`,
                                                             type: 'Remediation',
                                                             rationale: `${pct}% of the class met this criterion on ${promptSource}.`
                                                         }, { synthetic: true })} className="min-h-11 text-xs font-bold px-3 py-1 rounded-full bg-white border border-indigo-300 text-indigo-700 hover:bg-indigo-50 disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600">{t('lesson_plan.reteach') || 'Reteach'}</button>
                                                     )}
                                                 </li>;
                                             })}
                                         </ul>
                                         {!isEditingLessonPlan && <LessonPlanTranslations parts={criteria.map(c => c == null ? null : _lessonPlanSplitTranslation(_lessonPlanCriterionText(c)))} BilingualFieldRenderer={BilingualFieldRenderer} />}
                                         {!audienceView && <p className="mt-2 text-xs text-slate-600" data-criteria-source={rollup.status}>{footer}</p>}
                                     </div>;
                                 })()}
                                 <div id="lp-section-instruction" data-karaoke-group="directInstruction" data-karaoke-active={lpAudio && lpAudio.isPlaying && lpAudio.activeGroupKey === 'directInstruction' ? 'true' : undefined} onClick={(e) => lpClickPlayGroup('directInstruction', e)} className={`bg-white p-4 rounded-lg border border-indigo-100 scroll-mt-20${!isEditingLessonPlan && lpAudioData.firstIndexByGroup.directInstruction !== undefined ? ' cursor-pointer' : ''}${lpGroupRing('directInstruction')}`}>
                                     <h3 className="text-xs font-black text-indigo-600 uppercase tracking-widest mb-2 flex items-center gap-2"><BookOpen size={14} aria-hidden="true"/> {t(`lesson_headers.${headerMode}.directInstruction`)}{lpSectionListenBtn('directInstruction', t(`lesson_headers.${headerMode}.directInstruction`))}</h3>
                                     {isEditingLessonPlan ? (
                                         <textarea
                                            aria-label={t('lesson_plan.edit_direct_instruction') || 'Edit direct instruction'}
                                            placeholder={tl('lesson_plan.placeholder_direct_instruction', 'Outline the core modeling, mini-lesson, or key concept...')}
                                            value={_lessonPlanText(generatedContent.data.directInstruction)}
                                            onChange={(e) => handleLessonPlanChange('directInstruction', e.target.value)}
                                            className="w-full text-sm text-slate-700 bg-transparent border border-indigo-200 focus:border-indigo-500 focus:bg-indigo-50 focus:ring-2 focus:ring-indigo-200 rounded p-2 outline-none resize-y transition-all motion-reduce:transition-none font-medium"
                                            rows={getRows(generatedContent?.data.directInstruction)}
                                            data-help-key="lesson_edit_instruction"
                                         />
                                     ) : (
                                         <BilingualFieldRenderer text={generatedContent?.data.directInstruction} className="text-sm text-slate-700" />
                                     )}
                                     {showWoven && <LessonPlanScriptLines woven={woven} phase="directInstruction" t={t} />}
                                     {addedFor('directInstruction')}
                                 </div>
                                 <div id="lp-section-practice" className="grid grid-cols-1 md:grid-cols-2 gap-4 scroll-mt-20">
                                     <div data-karaoke-group="guidedPractice" data-karaoke-active={lpAudio && lpAudio.isPlaying && lpAudio.activeGroupKey === 'guidedPractice' ? 'true' : undefined} onClick={(e) => lpClickPlayGroup('guidedPractice', e)} className={`bg-white p-4 rounded-lg border border-indigo-100${!isEditingLessonPlan && lpAudioData.firstIndexByGroup.guidedPractice !== undefined ? ' cursor-pointer' : ''}${lpGroupRing('guidedPractice')}`}>
                                         <h3 className="text-xs font-black text-indigo-600 uppercase tracking-widest mb-2 flex items-center gap-2"><Users size={14} aria-hidden="true"/> {t(`lesson_headers.${headerMode}.guidedPractice`)}{lpSectionListenBtn('guidedPractice', t(`lesson_headers.${headerMode}.guidedPractice`))}</h3>
                                         {isEditingLessonPlan ? (
                                             <textarea
                                                aria-label={t('lesson_plan.edit_guided_practice') || 'Edit guided practice'}
                                                placeholder={tl('lesson_plan.placeholder_guided_practice', 'Describe how students will practice together with support...')}
                                                value={_lessonPlanText(generatedContent.data.guidedPractice)}
                                                onChange={(e) => handleLessonPlanChange('guidedPractice', e.target.value)}
                                                className="w-full text-sm text-slate-700 bg-transparent border border-indigo-200 focus:border-indigo-500 focus:bg-indigo-50 focus:ring-2 focus:ring-indigo-200 rounded p-2 outline-none resize-y transition-all motion-reduce:transition-none"
                                                rows={getRows(generatedContent?.data.guidedPractice)}
                                             />
                                         ) : (
                                             <BilingualFieldRenderer text={generatedContent?.data.guidedPractice} className="text-sm text-slate-700" />
                                         )}
                                         {showWoven && <LessonPlanScriptLines woven={woven} phase="guidedPractice" t={t} />}
                                         {addedFor('guidedPractice')}
                                     </div>
                                     <div data-karaoke-group="independentPractice" data-karaoke-active={lpAudio && lpAudio.isPlaying && lpAudio.activeGroupKey === 'independentPractice' ? 'true' : undefined} onClick={(e) => lpClickPlayGroup('independentPractice', e)} className={`bg-white p-4 rounded-lg border border-indigo-100${!isEditingLessonPlan && lpAudioData.firstIndexByGroup.independentPractice !== undefined ? ' cursor-pointer' : ''}${lpGroupRing('independentPractice')}`}>
                                         <h3 className="text-xs font-black text-indigo-600 uppercase tracking-widest mb-2 flex items-center gap-2"><PenTool size={14} aria-hidden="true"/> {t(`lesson_headers.${headerMode}.independentPractice`)}{lpSectionListenBtn('independentPractice', t(`lesson_headers.${headerMode}.independentPractice`))}</h3>
                                         {isEditingLessonPlan ? (
                                             <textarea
                                                aria-label={t('lesson_plan.edit_independent_practice') || 'Edit independent practice'}
                                                placeholder={tl('lesson_plan.placeholder_independent_practice', 'Describe what students will create or practice independently...')}
                                                value={_lessonPlanText(generatedContent.data.independentPractice)}
                                                onChange={(e) => handleLessonPlanChange('independentPractice', e.target.value)}
                                                className="w-full text-sm text-slate-700 bg-transparent border border-indigo-200 focus:border-indigo-500 focus:bg-indigo-50 focus:ring-2 focus:ring-indigo-200 rounded p-2 outline-none resize-y transition-all motion-reduce:transition-none"
                                                rows={getRows(generatedContent?.data.independentPractice)}
                                             />
                                         ) : (
                                             <BilingualFieldRenderer text={generatedContent?.data.independentPractice} className="text-sm text-slate-700" />
                                         )}
                                         {showWoven && <LessonPlanScriptLines woven={woven} phase="independentPractice" t={t} />}
                                         {addedFor('independentPractice')}
                                     </div>
                                 </div>
                                 <div id="lp-section-closure" data-karaoke-group="closure" data-karaoke-active={lpAudio && lpAudio.isPlaying && lpAudio.activeGroupKey === 'closure' ? 'true' : undefined} onClick={(e) => lpClickPlayGroup('closure', e)} className={`bg-white p-4 rounded-lg border border-indigo-100 scroll-mt-20${!isEditingLessonPlan && lpAudioData.firstIndexByGroup.closure !== undefined ? ' cursor-pointer' : ''}${lpGroupRing('closure')}`}>
                                     <h3 className="text-xs font-black text-indigo-600 uppercase tracking-widest mb-2 flex items-center gap-2"><CheckCircle2 size={14} aria-hidden="true"/> {t(`lesson_headers.${headerMode}.closure`)}{lpSectionListenBtn('closure', t(`lesson_headers.${headerMode}.closure`))}</h3>
                                     {isEditingLessonPlan ? (
                                         <textarea
                                            aria-label={t('lesson_plan.edit_closure') || 'Edit closure'}
                                            placeholder={tl('lesson_plan.placeholder_closure', 'How will students reflect, share, or check understanding?')}
                                            value={_lessonPlanText(generatedContent.data.closure)}
                                            onChange={(e) => handleLessonPlanChange('closure', e.target.value)}
                                            className="w-full text-sm text-slate-700 bg-transparent border border-indigo-200 focus:border-indigo-500 focus:bg-indigo-50 focus:ring-2 focus:ring-indigo-200 rounded p-2 outline-none resize-y transition-all motion-reduce:transition-none"
                                            rows={getRows(generatedContent?.data.closure)}
                                         />
                                     ) : (
                                         <BilingualFieldRenderer text={generatedContent?.data.closure} className="text-sm text-slate-700" />
                                     )}
                                     {showWoven && <LessonPlanScriptLines woven={woven} phase="closure" t={t} />}
                                         {addedFor('closure')}
                                 </div>
                                 {showWoven && woven.other.length > 0 && (
                                     <div className="bg-white p-4 rounded-lg border border-indigo-100" data-plan-script-other>
                                         <h3 className="text-xs font-black text-indigo-600 uppercase tracking-widest mb-2">{tl('lesson_plan.script_other_steps', 'More script steps')}</h3>
                                         <LessonPlanScriptLines woven={woven} phase={null} t={t} />
                                     </div>
                                 )}
                                 {(Array.isArray(generatedContent?.data.extensions) ? generatedContent.data.extensions.length > 0 : !!generatedContent?.data.extensions) && (
                                     <div id="lp-section-extensions" className="bg-white p-4 rounded-lg border border-indigo-100 mt-4 scroll-mt-20">
                                         <h3 className="text-xs font-black text-indigo-600 uppercase tracking-widest mb-4 flex items-center gap-2">
                                             <Sparkles size={14}/> {t('lesson_headers.extensions_header')}
                                         </h3>
                                         {Array.isArray(generatedContent?.data.extensions) ? (
                                             <div className="grid grid-cols-1 gap-4">
                                                 {generatedContent?.data.extensions.map((ext, idx) => ext == null ? null : (
                                                     <div key={idx} className="bg-slate-50 p-4 rounded-xl border border-slate-400">
                                                         <h4 className="font-bold text-indigo-900 mb-2 text-sm">
                                                             {isEditingLessonPlan && typeof ext !== 'string' ? (
                                                                <input aria-label={(t('lesson_plan.edit_extension_title') || 'Edit extension title') + ' ' + (idx + 1)}
                                                                    value={_lessonPlanText(ext.title)}
                                                                    onChange={(e) => { const title = e.target.value; handleLessonPlanChange('extensions', previous => ({ ...previous, title: _lessonPlanEditedText(previous?.title, title) }), idx); }}
                                                                    className="w-full bg-white border border-indigo-600 rounded px-2 py-1 text-sm font-bold text-indigo-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                                                />
                                                             ) : (
                                                                <BilingualFieldRenderer text={typeof ext === 'string' ? t('lesson_headers.extension_idea_fallback') : _lessonPlanSplitTranslation(ext.title).source} />
                                                             )}
                                                         </h4>
                                                         <div className="text-sm text-slate-700 leading-relaxed mb-4">
                                                             {isEditingLessonPlan ? (
                                                                <textarea
                                                                    aria-label={t('lesson_plan.edit_extension_description') || `Edit extension ${idx + 1} description`}
                                                                    value={typeof ext === 'string' ? ext : _lessonPlanText(ext.description)}
                                                                    onChange={(e) => {
                                                                        const description = e.target.value;
                                                                        const newVal = typeof ext === 'string' ? description : previous => ({ ...previous, description: _lessonPlanEditedText(previous?.description, description) });
                                                                        handleLessonPlanChange('extensions', newVal, idx);
                                                                    }}
                                                                    className="w-full bg-white border border-indigo-200 rounded px-2 py-1 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-y"
                                                                    rows={4}
                                                                />
                                                             ) : (
                                                                <><BilingualFieldRenderer text={_lessonPlanSplitTranslation(typeof ext === 'string' ? ext : ext.description).source} />
                                                                <LessonPlanTranslations heading parts={typeof ext === 'string' ? [_lessonPlanSplitTranslation(ext)] : [_lessonPlanBoldTranslation(ext.title), _lessonPlanSplitTranslation(ext.description)]} BilingualFieldRenderer={BilingualFieldRenderer} /></>
                                                             )}
                                                         </div>
                                                         {typeof ext !== 'string' && !audienceView && (
                                                         <div className="border-t border-slate-200 pt-3">
                                                             {ext.guide ? (
                                                                 <div className="bg-white rounded-lg p-4 text-sm text-slate-700 border border-slate-400 shadow-sm">
                                                                     <h5 className="font-bold text-slate-800 mb-2 flex items-center gap-2 text-xs uppercase tracking-wider">
                                                                        <ListChecks size={14}/> {t('lesson_headers.teacher_guide_header')}
                                                                     </h5>
                                                                     {isEditingLessonPlan ? (
                                                                         <textarea
                                                                             aria-label={t('lesson_plan.edit_teacher_guide') || `Edit extension ${idx + 1} teacher guide`}
                                                                             value={_lessonPlanText(ext.guide)}
                                                                             onChange={(e) => { const guide = e.target.value; handleLessonPlanChange('extensions', previous => ({ ...previous, guide: _lessonPlanEditedText(previous?.guide, guide) }), idx); }}
                                                                             className="w-full bg-slate-50 border border-slate-400 rounded p-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-y"
                                                                             rows={6}
                                                                         />
                                                                     ) : (
                                                                         <div className="prose prose-sm max-w-none">
                                                                             {renderFormattedText(ext.guide)}
                                                                         </div>
                                                                     )}
                                                                 </div>
                                                             ) : (
                                                                 <button
                                                                     type="button"
                                                                     aria-busy={!!isGeneratingExtensionGuide[idx]}
                                                                    onClick={() => handleGenerateExtensionGuide(idx)}
                                                                    disabled={isGeneratingExtensionGuide[idx] || lessonPlanAiOff}
                                                                    title={lessonPlanAiTitle}
                                                                    className="min-h-11 flex items-center gap-2 text-xs font-bold text-indigo-600 hover:bg-indigo-100 px-3 py-2 rounded-lg transition-colors motion-reduce:transition-none border border-indigo-200 bg-white disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                                                                 >
                                                                     {isGeneratingExtensionGuide[idx] ? <RefreshCw size={12} className="animate-spin motion-reduce:animate-none"/> : <ListChecks size={14}/>}
                                                                     {isGeneratingExtensionGuide[idx] ? t('brainstorm.creating_guide') : t('brainstorm.generate_guide')}
                                                                 </button>
                                                             )}
                                                         </div>
                                                         )}
                                                     </div>
                                                 ))}
                                             </div>
                                         ) : (
                                             <>
                                                {isEditingLessonPlan ? (
                                                    <textarea
                                                        aria-label={t('lesson_plan.edit_extensions') || 'Edit extensions'}
                                                        value={_lessonPlanText(generatedContent.data.extensions)}
                                                        onChange={(e) => handleLessonPlanChange('extensions', e.target.value)}
                                                        className="w-full text-sm text-slate-700 bg-transparent border border-indigo-200 focus:border-indigo-500 focus:bg-indigo-50 focus:ring-2 focus:ring-indigo-200 rounded p-2 outline-none resize-y transition-all motion-reduce:transition-none"
                                                        rows={getRows(generatedContent?.data.extensions)}
                                                    />
                                                ) : (
                                                    <div className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                                                        <BilingualFieldRenderer text={generatedContent?.data.extensions} />
                                                    </div>
                                                )}
                                             </>
                                         )}
                                     </div>
                                 )}
                             </div>
                             {/* Plan first; the script and the generation inputs support it from below. */}
                             {!audienceView && typeof props.onGenerateTeachingScript === 'function' && (
                                 <div id="lp-section-script" tabIndex={-1} className="mt-8 border-t border-indigo-200 pt-6 scroll-mt-20">
                                     {window.AlloModules?.LessonTeachingScriptView && (!props.teachingScriptLoadState || props.teachingScriptLoadState === 'ready') ? React.createElement(window.AlloModules.LessonTeachingScriptView, {
                                         key: String(generatedContent.id), generatedContent,
                                         history: props.teachingScriptMaterials || [], isTeacherMode, isParentMode, isIndependentMode, t,
                                         capabilities: props.capabilities, defaultSettings: props.defaultSettings,
                                         scriptRun: props.scriptRun, draftScope: props.teachingScriptDraftScope,
                                         planEditing: !!isEditingLessonPlan, planEditBridge: scriptEditBridge,
                                         onJumpToPlanEdit: () => {
                                             jumpToLessonSection('lp-edit-plan-btn');
                                             try {
                                                 const btn = typeof document !== 'undefined' ? document.getElementById('lp-edit-plan-btn') : null;
                                                 if (btn && typeof btn.focus === 'function') btn.focus();
                                             } catch (_) {}
                                         },
                                           createTeachingScriptAudio: props.createTeachingScriptAudio, audioProfile: props.teachingScriptAudioProfile,
                                           audioVoice: props.teachingScriptVoice, audioSpeed: props.teachingScriptSpeed, onOpenVoiceSettings: props.onOpenTeachingScriptVoiceSettings, onDeleteTeachingScript: props.onDeleteTeachingScript,
                                         onGenerateTeachingScript: props.onGenerateTeachingScript,
                                         onCancelTeachingScript: props.onCancelTeachingScript,
                                         onGetTeachingScriptRecovery: props.onGetTeachingScriptRecovery,
                                         onDiscardTeachingScriptRecovery: props.onDiscardTeachingScriptRecovery,
                                         onRegenerateTeachingStep: props.onRegenerateTeachingStep,
                                         onUpdateTeachingScript: props.onUpdateTeachingScript,
                                         onOpenTeachingMaterial: props.onOpenTeachingMaterial
                                     }) : (
                                         <section className="rounded-xl border border-indigo-200 bg-white p-4" aria-label={t('lesson_script.title') || 'Teaching script'}>
                                             <p role="status" className="text-sm text-slate-800">{props.teachingScriptLoadState === 'error' ? (t('lesson_script.load_error') || 'Teaching script tools could not load. Your lesson plan is still available.') : (t('lesson_script.loading') || 'Loading teaching script tools…')}</p>
                                             {props.teachingScriptLoadState === 'error' && typeof props.onRetryTeachingScriptLoad === 'function' && <button type="button" onClick={props.onRetryTeachingScriptLoad} className="mt-3 min-h-11 rounded-lg border border-indigo-600 px-3 py-2 text-sm font-bold text-indigo-900 focus-visible:ring-2 focus-visible:ring-indigo-600">{t('lesson_script.retry_load') || 'Try loading again'}</button>}
                                         </section>
                                     )}
                                 </div>
                             )}
                             {!audienceView && <div className="mt-4"><PlanningInputsSummary resource={generatedContent} history={history} t={t} onOpen={props.onOpenPlanningResource} /></div>}
                        </div>
                        {/* ── STEM Station Recommendations ── */}
                        {recommendedStemTools.length > 0 && (
                            <div data-help-key="lesson_plan_stem_stations" className="mt-6 mb-4 border-2 border-emerald-200 rounded-2xl bg-gradient-to-br from-emerald-50 to-teal-50 p-5 animate-in motion-reduce:animate-none fade-in duration-300">
                                <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                                    <h3 className="text-base font-black text-emerald-900 flex items-center gap-2">
                                        <span aria-hidden="true">🔬</span> {tl('lesson_plan.stem_tools_header', 'Recommended STEAM Lab Tools')}
                                    </h3>
                                    {!audienceView && <button
                                        type="button"
                                        onClick={() => {
                                            const tools = recommendedStemTools.map(t => t.id);
                                            const station = {
                                                id: 'station_' + Date.now(),
                                                name: (sourceTopic || 'Lesson') + ' Station',
                                                tools: tools,
                                                teacherNote: '',
                                                createdAt: new Date().toISOString(),
                                                lessonTitle: _lessonPlanText(generatedContent.data.essentialQuestion) || sourceTopic || ''
                                            };
                                            try {
                                                const existing = JSON.parse(localStorage.getItem('alloflow_stem_stations') || '[]', function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; });
                                                if (!Array.isArray(existing)) throw new Error('Station storage is not a list');
                                                if (typeof window !== 'undefined' && typeof window.__alloSafeSetItem === 'function') window.__alloSafeSetItem('alloflow_stem_stations', JSON.stringify(existing.concat(station)));
            else localStorage.setItem('alloflow_stem_stations', JSON.stringify(existing.concat(station)));
                                            } catch (_) {
                                                addToast && addToast(tr('lesson_plan.stem_station_save_failed', 'The STEAM station could not be saved on this device. Your saved stations have been kept. Try again after checking device storage.'), 'error');
                                                return;
                                            }
                                            setActiveStation && setActiveStation(station);
                                            addToast && addToast(t('lesson_plan.stem_station_created'));
                                        }}
                                        className="min-h-11 flex items-center gap-1.5 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold px-4 py-2 rounded-full shadow-md hover:shadow-lg transition-all motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2"
                                    >
                                        <span aria-hidden="true">📌</span> {tl('lesson_plan.stem_create_station', 'Create Station')}
                                    </button>}
                                </div>
                                <div className="space-y-2">
                                    {recommendedStemTools.map((tool, idx) => {
                                        const registry = Array.isArray(window.STEM_TOOL_REGISTRY) ? window.STEM_TOOL_REGISTRY : [];
                                        const meta = registry.find(r => r && r.id === tool.id) || registry.find(r => r && typeof r.id === 'string' && r.id.toLowerCase() === tool.id.toLowerCase());
                                        const openLabel = tl('lesson_plan.stem_open_tool', 'Open Tool');
                                        return (
                                            <div key={tool.id || idx} className="flex flex-wrap items-start gap-3 bg-white/80 rounded-xl p-3 border border-emerald-100">
                                                <span className="text-2xl mt-0.5" aria-hidden="true">{meta ? '🧪' : '🔧'}</span>
                                                <div className="flex-1 min-w-0">
                                                    <p className="font-bold text-sm text-emerald-900">{meta ? meta.name : tool.id}</p>
                                                    <p className="text-xs text-emerald-700 mt-0.5">{tool.rationale}</p>
                                                    {tool.suggestedActivity && (
                                                        <p className="text-xs text-teal-800 mt-1 italic"><span aria-hidden="true">💡</span> {tool.suggestedActivity}</p>
                                                    )}
                                                </div>
                                                <button
                                                    type="button"
                                                    aria-label={openLabel + ': ' + (meta ? meta.name : tool.id)}
                                                    onClick={() => {
                                                        const toolId = meta ? meta.id : tool.id;
                                                        // Setting the active tool does not load its plugin; request it like every other STEAM entry point.
                                                        try { if (typeof window.__alloEnsureStemPluginLoaded === 'function') window.__alloEnsureStemPluginLoaded(String(toolId)); } catch (_) {}
                                                        setStemLabTool && setStemLabTool(toolId);
                                                        setShowStemLab && setShowStemLab(true);
                                                        setStemLabTab && setStemLabTab('explore');
                                                    }}
                                                    className="min-h-11 text-xs font-bold text-emerald-800 hover:text-emerald-900 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 px-3 py-1.5 rounded-lg transition-all motion-reduce:transition-none whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700"
                                                >
                                                    {openLabel} <span aria-hidden="true">→</span>
                                                </button>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        )}

                        <div className="no-print flex flex-wrap items-center justify-center gap-3 pb-8">
                             <button type="button" onClick={handleExportPDF} data-lesson-plan-print-bottom title={t('lesson_plan.print_pdf_tooltip') || 'Opens the print window. Choose Save as PDF there to keep a file.'} className="flex items-center gap-2 bg-indigo-600 text-white px-8 py-3 rounded-full font-bold hover:bg-indigo-700 transition-colors motion-reduce:transition-none shadow-lg">
                                <Printer size={18}/> {t('lesson_plan.print_pdf_button') || 'Print / PDF'}
                             </button>
                             {!audienceView && (
                               <button
                                 type="button"
                                 data-lesson-plan-open-block="true"
                                 title={t('lesson_plan.open_offline_block_title') || 'Open a zero-AI timed small-group intervention block in AlloFlow Packets pre-filled from this lesson plan.'}
                                 onClick={() => {
                                   const rawTitle = String(generatedContent.data.title || sourceTopic || 'Small-Group Lesson Block').trim().slice(0, 100);
                                   const blobText = [rawTitle, sourceTopic, ...(objectives || []).map(o => _lessonPlanText(o))].join(' ').toLowerCase();
                                   let preset = 'literacy_upper_20';
                                   if (/\b(fraction|denominator|numerator|mixed number|equivalent)\b/.test(blobText)) preset = 'fractions_mastery_20';
                                   else if (/\b(equation|algebra|variable|balance|solve for x|expression)\b/.test(blobText)) preset = 'algebra_balance_20';
                                   else if (/\b(multiplic|area model|partial product|array|factor)\b/.test(blobText)) preset = 'area_model_20';
                                   else if (/\b(place value|regroup|base.?10|tens and ones|hundreds)\b/.test(blobText)) preset = 'place_value_regroup_20';
                                   else if (/\b(clock|elapsed time|telling time|minute|hour)\b/.test(blobText)) preset = 'time_elapsed_20';
                                   else if (/\b(number line|integer|negative|decimal|coordinate)\b/.test(blobText)) preset = 'number_line_20';
                                   else if (/\b(math|word problem|add|subtract|divid|ratio|percent|geometry)\b/.test(blobText)) preset = 'math_schema_20';
                                   else if (/\b(morpholog|prefix|suffix|root|syllab|multisyllab)\b/.test(blobText)) preset = 'morphology_upper_20';
                                   else if (/\b(phonics|phoneme|digraph|blend|cvc|sound|decod)\b/.test(blobText)) preset = 'literacy_k3_20';
                                   const rawVocab = lessonList(generatedContent.data.vocabulary || generatedContent.data.keyVocabulary || generatedContent.data.keyTerms);
                                   const words = rawVocab.map(v => {
                                     if (typeof v === 'string') return v.split(/[:\-—(]/)[0].trim();
                                     if (v && typeof v === 'object') return String(v.term || v.word || v.label || '').trim();
                                     return '';
                                   }).filter(Boolean).slice(0, 10);
                                   const base = (typeof window !== 'undefined' && /^(?:localhost|127\.0\.0\.1)$/i.test(window.location?.hostname || ''))
                                     ? './packets-lesson-block.html'
                                     : 'https://alloflow-cdn.pages.dev/packets-lesson-block.html';
                                   let url = base + '#preset=' + encodeURIComponent(preset) + '&title=' + encodeURIComponent(rawTitle);
                                   if (words.length) url += '&words=' + encodeURIComponent(words.join(', '));
                                   if (typeof window !== 'undefined' && typeof window.open === 'function') window.open(url, '_blank', 'noopener,noreferrer');
                                 }}
                                 className="flex items-center gap-2 bg-white text-indigo-800 border-2 border-indigo-300 px-6 py-3 rounded-full font-bold hover:bg-indigo-50 transition-colors motion-reduce:transition-none shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                               >
                                 Run Offline Small-Group Block <span aria-hidden="true">→</span>
                               </button>
                             )}
                        </div>
                        {!audienceView && <div className="mt-8 pt-8 border-t-2 border-dashed border-slate-200">
                            <h3 className="text-sm font-black text-slate-600 uppercase tracking-widest mb-4 text-center">
                                {t('progression.title') || 'Learning Progression'}
                            </h3>
                            {!progressionData ? (
                                <button type="button" data-help-key="lesson_plan_progression" aria-busy={!!isGeneratingProgression}
                                    onClick={handleGenerateProgression}
                                    disabled={isGeneratingProgression || lessonPlanAiOff}
                                    title={lessonPlanAiTitle}
                                    className="w-full py-6 rounded-2xl border-2 border-dashed border-indigo-600 hover:border-indigo-400 hover:bg-indigo-50 transition-all motion-reduce:transition-none group flex flex-col items-center justify-center gap-2 text-indigo-700 hover:text-indigo-900 disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2"
                                >
                                    {isGeneratingProgression ? (
                                        <RefreshCw size={24} className="animate-spin motion-reduce:animate-none"/>
                                    ) : (
                                        <GitMerge size={24} className="rotate-90"/>
                                    )}
                                    <span className="font-bold text-sm">
                                        {isGeneratingProgression ? (t('progression.analyzing_btn') || 'Analyzing learning progression…') : (t('progression.analyze_btn') || 'Analyze Learning Progression')}
                                    </span>
                                    <span className="text-xs font-normal text-slate-700">
                                        {t('progression.helper_text')}
                                    </span>
                                </button>
                            ) : (
                                <div className="animate-in motion-reduce:animate-none slide-in-from-bottom-4 space-y-4">
                                    <div className="flex justify-between items-center mb-2 px-2">
                                         <h4 className="text-xs font-bold text-indigo-900 uppercase tracking-wider">{t('progression.recommended_header') || 'Recommended Progression'}</h4>
                                         <button
                                             type="button"
                                             aria-label={t('common.close') || 'Close'}
                                            onClick={handleSetProgressionDataToNull}
                                            className="min-h-11 min-w-11 inline-flex items-center justify-center text-slate-600 hover:text-indigo-600 p-1 rounded-full transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                                            title={t('common.close') || 'Close'}
                                         >
                                            <X size={20} />
                                         </button>
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                        {(Array.isArray(progressionData) ? progressionData : [progressionData]).filter(option => option && typeof option === 'object').map((option, idx) => (
                                            <div key={idx} className="bg-white border-2 border-indigo-100 rounded-xl p-4 shadow-sm hover:border-indigo-400 hover:shadow-md transition-all motion-reduce:transition-none flex flex-col h-full">
                                                <div className="mb-3">
                                                    <span className={`text-xs font-black uppercase px-2 py-1 rounded-full border ${
                                                        option.type === 'Deep Dive' ? 'bg-purple-100 text-purple-700 border-purple-200' :
                                                        option.type === 'Remediation' ? 'bg-orange-100 text-orange-700 border-orange-200' :
                                                        'bg-blue-100 text-blue-700 border-blue-200'
                                                    }`}>
                                                        {option.type || tl('lesson_plan.progression_linear', 'Linear')}
                                                    </span>
                                                </div>
                                                <h5 className="font-bold text-slate-800 text-sm mb-2 leading-tight" title={option.nextTopic}>
                                                    {option.nextTopic}
                                                </h5>
                                                <p className="text-xs text-slate-600 italic mb-4 flex-grow leading-relaxed border-s-2 border-indigo-50 ps-2">
                                                    "{option.rationale}"
                                                </p>
                                                <button
                                                    type="button"
                                                    aria-label={`${t('progression.build_btn')}: ${option.nextTopic || t('progression.recommended_header')}`}
                                                    onClick={() => handleActivateNextLesson(option)}
                                                    disabled={lessonPlanAiOff}
                                                    title={lessonPlanAiTitle}
                                                    className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-lg transition-colors motion-reduce:transition-none flex items-center justify-center gap-2 mt-auto active:scale-95 motion-reduce:transform-none shadow-sm disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2"
                                                >
                                                    <Sparkles size={14} className="text-yellow-300 fill-current" aria-hidden="true"/>
                                                    {t('progression.build_btn')}
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>}
                    </div>
  );
}
LessonPlanView.helpers = Object.freeze({
  buildSummaryHtml: _lessonPlanSummaryHtml,
  buildStudyHtml: _lessonPlanStudyHtml,
  buildPlainText: _lessonPlanBuildPlainText,
});
