var _alloW2PropT = null;
function _alloW2T(key, fallback, params) {
  var fn = (typeof _alloW2PropT === 'function' ? _alloW2PropT : null) || (typeof window !== 'undefined' && typeof window.__alloT === 'function' ? window.__alloT : null);
  var val = null;
  if (fn) {
    try { val = params !== undefined ? fn(key, params) : fn(key); } catch (_) { val = null; }
  }
  var out = (typeof val === 'string' && val.trim() && val !== key) ? val : fallback;
  if (params && typeof params === 'object' && typeof out === 'string') {
    Object.keys(params).forEach(function (name) { out = out.split('{' + name + '}').join(String(params[name])); });
  }
  return out;
}
function _alloW2Plural(count, key, enBase, sgSuffix, plSuffix) {
  var out = _alloW2T(key, enBase);
  if (out === enBase) return enBase + (count === 1 ? sgSuffix : plSuffix);
  return out;
}
/**
 * AlloFlow - Live Lesson Run
 *
 * A teacher-facing sequence and audience controller for the existing Live
 * Session Center. This module intentionally owns no lesson/deck state and
 * performs no session writes. The shell supplies:
 *   - the active unit's existing History order,
 *   - the single student-safe resource filter,
 *   - handleRestoreView for class presentation, and
 *   - the existing group and individual resource-push handlers.
 *
 * Keeping those boundaries makes this a presentation layer over the current
 * implementation instead of a competing deck, assignment, or transport model.
 */

function buildLiveLessonSteps(history, getStudentSafeResources) {
  if (typeof getStudentSafeResources !== 'function') return [];
  const safe = getStudentSafeResources(Array.isArray(history) ? history : []);
  if (!Array.isArray(safe)) return [];
  return safe.filter(item => item && item.id && item.type);
}

function resolveLiveLessonIndex(steps, currentItemId, currentResourceId) {
  if (!Array.isArray(steps) || steps.length === 0) return -1;
  const localIndex = currentItemId
    ? steps.findIndex(item => item.id === currentItemId)
    : -1;
  if (localIndex >= 0) return localIndex;
  return currentResourceId
    ? steps.findIndex(item => item.id === currentResourceId)
    : -1;
}

function adjacentLiveLessonIndex(stepCount, currentIndex, direction) {
  if (!Number.isInteger(stepCount) || stepCount <= 0) return -1;
  if (direction === 'previous') {
    return currentIndex > 0 ? currentIndex - 1 : -1;
  }
  if (currentIndex < 0) return 0;
  return currentIndex + 1 < stepCount ? currentIndex + 1 : -1;
}

function buildWalkthroughSequence(history, getStudentSafeResources, options = {}) {
  const raw = Array.isArray(history) ? history.filter(item => item && item.id && item.type) : [];
  const safeSteps = buildLiveLessonSteps(raw, getStudentSafeResources);
  const safeIds = new Set(safeSteps.map(item => item.id));
  const includeTeacherOnly = !!(options && options.includeTeacherResources);
  const base = includeTeacherOnly ? raw : safeSteps;
  return base.map((item, idx) => ({
    ...item,
    walkthroughPosition: idx + 1,
    studentSafe: typeof getStudentSafeResources === 'function' ? safeIds.has(item.id) : true,
  }));
}

function _walkthroughAutoSummary(step) {
  if (!step || typeof step !== 'object') return '';
  const data = step.data;
  if (!data) return '';
  if (step.type === 'quiz') {
    const qs = Array.isArray(data.questions) ? data.questions : (Array.isArray(data) ? data : []);
    if (qs.length) return `${qs.length} question${qs.length === 1 ? '' : 's'}.`;
  }
  if (step.type === 'glossary') {
    const terms = Array.isArray(data.terms) ? data.terms : (Array.isArray(data) ? data : []);
    if (terms.length) return `${terms.length} vocabulary term${terms.length === 1 ? '' : 's'}.`;
  }
  if (step.type === 'faq') {
    const items = Array.isArray(data.faqs) ? data.faqs : (Array.isArray(data.items) ? data.items : (Array.isArray(data) ? data : []));
    if (items.length) return `${items.length} study question${items.length === 1 ? '' : 's'}.`;
  }
  const textCandidate = typeof data === 'string'
    ? data
    : (data.text || data.adaptedText || data.content || data.summary || '');
  const clean = String(textCandidate || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  if (!clean) return '';
  const firstSentence = clean.split(/(?<=[.!?])\s+/)[0] || clean;
  return firstSentence.length > 140 ? firstSentence.slice(0, 137).trimEnd() + '…' : firstSentence;
}

function buildWalkthroughTransitionNarration(step, index, total, options = {}) {
  if (!step || typeof step !== 'object') return '';
  const pos = Number.isInteger(index) && index >= 0 ? index + 1 : 1;
  const count = Number.isInteger(total) && total > 0 ? total : 1;
  const getTitle = typeof options.getTitle === 'function'
    ? options.getTitle
    : (it => String((it && (it.title || it.label || it.type)) || 'Resource'));
  const title = String(getTitle(step) || 'Resource').replace(/\s+/g, ' ').trim();
  const grade = String(step.gradeLevel || (step.config && step.config.grade) || '').trim();
  const lang = String(step.language || (step.config && step.config.language) || '').trim();
  const meta = [grade, lang && lang !== 'English' ? lang : ''].filter(Boolean).join(', ');
  const parts = [`${options.prefixPreview ? 'Private walkthrough preview. ' : ''}Step ${pos} of ${count}: ${title}${meta ? ` (${meta})` : ''}.`];

  if (step.studentSafe === false) {
    parts.push('Teacher-only resource, not shown to students.');
  }

  const cueMap = options.presenterCuesByResourceId && typeof options.presenterCuesByResourceId === 'object'
    ? options.presenterCuesByResourceId
    : null;
  const rawCue = cueMap && Object.prototype.hasOwnProperty.call(cueMap, step.id) ? cueMap[step.id] : null;
  const cue = rawCue ? normalizeLivePresenterCue(rawCue) : null;
  if (cue && (cue.sayAsk || cue.nextMove)) {
    if (cue.sayAsk) parts.push(`Transition cue: ${cue.sayAsk}`);
    if (cue.nextMove) parts.push(`Next move: ${cue.nextMove}`);
  } else if (options.teachingScriptStep && options.teachingScriptStep.teacherSays) {
    const say = String(options.teachingScriptStep.teacherSays).replace(/\s+/g, ' ').trim().slice(0, 180);
    if (say) parts.push(`Teaching cue: ${say}`);
  } else {
    const auto = _walkthroughAutoSummary(step);
    if (auto) parts.push(auto);
  }

  if (options.includeHelp === true || pos === 1) {
    parts.push(options.allowCues === false
      ? 'Say read this, next step, previous step, or exit preview.'
      : 'Say read this, next step, previous step, add a cue, or exit preview.');
  } else if (pos === count) {
    parts.push('This is the last step. Say read this, save lesson file, or exit preview.');
  }
  return parts.join(' ');
}

function buildWalkthroughReadinessSummary(steps, presenterCuesByResourceId = {}, options = {}) {
  const list = Array.isArray(steps) ? steps.filter(Boolean) : [];
  if (!list.length) return 'No resources are ready in this lesson yet.';
  const isTeacher = options.isTeacher !== false;
  const studentSafeCount = list.filter(item => item.studentSafe !== false).length;
  const teacherOnlyCount = list.length - studentSafeCount;
  const cueMap = presenterCuesByResourceId && typeof presenterCuesByResourceId === 'object' ? presenterCuesByResourceId : {};
  let cueCount = 0;
  const grades = [];
  const langs = [];
  list.forEach(item => {
    const rawCue = Object.prototype.hasOwnProperty.call(cueMap, item.id) ? cueMap[item.id] : null;
    const norm = rawCue ? normalizeLivePresenterCue(rawCue) : null;
    if (norm && (norm.sayAsk || norm.nextMove)) cueCount += 1;
    const g = String(item.gradeLevel || (item.config && item.config.grade) || '').trim();
    if (g && !grades.includes(g)) grades.push(g);
    const l = String(item.language || (item.config && item.config.language) || '').trim();
    if (l && !langs.includes(l)) langs.push(l);
  });
  const parts = [`Lesson readiness check: ${list.length} step${list.length === 1 ? '' : 's'} ready.`];
  if (isTeacher) {
    parts.push(`${studentSafeCount} student-facing${teacherOnlyCount ? ` and ${teacherOnlyCount} teacher-only` : ''}.`);
    parts.push(cueCount > 0
      ? `${cueCount} step${cueCount === 1 ? ' has' : 's have'} private presenter cues.`
      : 'No private presenter cues added yet.');
  }
  if (grades.length) parts.push(`Grade levels: ${grades.slice(0, 4).join(', ')}.`);
  if (langs.length) parts.push(`Languages: ${langs.slice(0, 4).join(', ')}.`);
  parts.push(isTeacher
    ? 'Say teach live, share assignment, save lesson file, or print or export when ready.'
    : 'Say save lesson file, print or export, or exit preview when ready.');
  return parts.join(' ');
}

function _collectLiveLessonPaceUidSet(labels = {}, options = {}) {
  const out = new Set();
  const addList = (list) => {
    if (!list) return;
    if (list instanceof Set) {
      list.forEach(uid => { if (uid) out.add(String(uid)); });
    } else if (Array.isArray(list)) {
      list.forEach(uid => { if (uid) out.add(String(uid)); });
    }
  };
  if (labels && typeof labels === 'object') {
    addList(labels.excludeUids);
    addList(labels.needsMoreTimeUids);
  }
  if (options && typeof options === 'object') {
    addList(options.excludeUids);
    addList(options.needsMoreTimeUids);
  }
  return out;
}

function _isLiveLessonEntryNeedingMoreTime(uid, entry, explicitUidSet) {
  if (!entry || typeof entry !== 'object') return false;
  if (explicitUidSet && explicitUidSet.has(uid)) return true;
  if (entry.needsMoreTime === true) return true;
  if (entry.paceSignal === 'needs-more-time' || entry.paceSignal === 'needs_more_time') return true;
  return false;
}

function buildLiveLessonAudiences(groups, roster, labels = {}, options = {}) {
  const safeRoster = roster && typeof roster === 'object' ? roster : {};
  const validEntries = Object.entries(safeRoster).filter(([, entry]) => entry && typeof entry === 'object');
  const explicitPaceSet = _collectLiveLessonPaceUidSet(labels, options);
  const needsTimeUids = validEntries
    .filter(([uid, entry]) => _isLiveLessonEntryNeedingMoreTime(uid, entry, explicitPaceSet))
    .map(([uid]) => uid);
  const needsTimeSet = new Set(needsTimeUids);
  const readyUids = validEntries
    .filter(([uid]) => !needsTimeSet.has(uid))
    .map(([uid]) => uid);

  const audiences = [{
    key: 'class',
    kind: 'class',
    id: null,
    label: labels.classLabel || _alloW2T("live_lesson.ui.whole_class", "Whole class"),
    memberCount: Object.keys(safeRoster).length,
  }];

  const paceRows = needsTimeUids.length > 0 ? [
    {
      key: 'ready-only',
      kind: 'ready-only',
      id: null,
      label: labels.readyOnlyLabel || _alloW2T("live_lesson.ui.ready_only", "Everyone except needing time"),
      memberCount: readyUids.length,
      uids: readyUids,
      excludedCount: needsTimeUids.length,
    },
    {
      key: 'needs-time',
      kind: 'needs-time',
      id: null,
      label: labels.needsTimeLabel || _alloW2T("live_lesson.ui.needs_more_time_only", "Only students needing more time"),
      memberCount: needsTimeUids.length,
      uids: needsTimeUids,
    },
  ] : [];

  const groupRows = Object.entries(groups && typeof groups === 'object' ? groups : {})
    .filter(([, group]) => group && typeof group === 'object')
    .map(([id, group], index) => {
      const rawColor = typeof group.color === 'string' ? group.color.trim() : '';
      return {
        key: `group:${id}`,
        kind: 'group',
        id,
        label: String(group.name || `${labels.groupLabel || 'Group'} ${index + 1}`),
        color: /^#[0-9a-f]{3,8}$/i.test(rawColor) ? rawColor : '',
        memberCount: Object.values(safeRoster).filter(entry => entry && entry.groupId === id).length,
      };
    })
    .sort((a, b) => a.label.localeCompare(b.label));

  const studentRows = validEntries
    .map(([id, entry], index) => ({
      key: `student:${id}`,
      kind: 'student',
      id,
      label: String(entry.name || `${labels.studentLabel || 'Student'} ${index + 1}`),
      memberCount: 1,
    }))
    .sort((a, b) => a.label.localeCompare(b.label));

  return audiences.concat(paceRows, groupRows, studentRows);
}

function resolveLiveLessonAudience(audiences, audienceKey) {
  if (!Array.isArray(audiences) || audiences.length === 0) return null;
  return audiences.find(audience => audience.key === audienceKey)
    || audiences.find(audience => audience.kind === 'class')
    || audiences[0];
}

function summarizeLiveLessonDelivery(resourceId, audience, roster, options = {}) {
  const explicitPaceSet = _collectLiveLessonPaceUidSet({}, options);
  const audienceUidSet = audience && Array.isArray(audience.uids) ? new Set(audience.uids) : null;
  const entries = Object.entries(roster && typeof roster === 'object' ? roster : {})
    .filter(([, entry]) => entry && typeof entry === 'object')
    .filter(([uid, entry]) => {
      if (!audience || audience.kind === 'class') return true;
      if (audience.kind === 'ready-only') {
        if (audienceUidSet) return audienceUidSet.has(uid);
        return !_isLiveLessonEntryNeedingMoreTime(uid, entry, explicitPaceSet);
      }
      if (audience.kind === 'needs-time') {
        if (audienceUidSet) return audienceUidSet.has(uid);
        return _isLiveLessonEntryNeedingMoreTime(uid, entry, explicitPaceSet);
      }
      if (audience.kind === 'group') return entry.groupId === audience.id;
      return audience.kind === 'student' && uid === audience.id;
    });
  return {
    total: entries.length,
    viewing: resourceId
      ? entries.filter(([, entry]) => entry.viewingResourceId === resourceId).length
      : 0,
  };
}

const LIVE_PRESENTER_CUE_LIMITS = Object.freeze({
  sayAsk: 1200,
  lookFor: 600,
  nextMove: 600,
});
const LIVE_PRESENTER_CUE_FIELDS = Object.freeze(Object.keys(LIVE_PRESENTER_CUE_LIMITS));
const LIVE_PRESENTER_CUE_MAX_RESOURCES = 250;
const LIVE_PRESENTER_CUE_RESERVED_IDS = new Set(['__proto__', 'prototype', 'constructor']);
const LIVE_PREPARED_CHECKPOINT_KINDS = new Set([
  'quick_check',
  'word_cloud',
  'open_response',
  'feedback_response',
  'sketch_response',
  'live_quiz',
]);
const LIVE_POLL_CHECKPOINT_KINDS = new Set([
  'quick_check',
  'word_cloud',
  'open_response',
  'feedback_response',
]);
const LIVE_PREPARED_CHECKPOINT_LIMITS = Object.freeze({
  prompt: 600,
  criteria: 1000,
  sketchPrompt: 500,
  sketchCriteria: 400,
});

function normalizeLivePreparedCheckpoint(input) {
  const source = input && typeof input === 'object' ? input : {};
  const kind = LIVE_PREPARED_CHECKPOINT_KINDS.has(source.kind) ? source.kind : '';
  const acceptsPrompt = !!kind && kind !== 'live_quiz';
  const acceptsCriteria = kind === 'feedback_response' || kind === 'sketch_response';
  return {
    kind,
    prompt: acceptsPrompt
      ? String(source.prompt || '')
        .replace(/\u0000/g, '')
        .slice(0, kind === 'sketch_response'
          ? LIVE_PREPARED_CHECKPOINT_LIMITS.sketchPrompt
          : LIVE_PREPARED_CHECKPOINT_LIMITS.prompt)
      : '',
    criteria: acceptsCriteria
      ? String(source.criteria || '')
        .replace(/\u0000/g, '')
        .slice(0, kind === 'sketch_response'
          ? LIVE_PREPARED_CHECKPOINT_LIMITS.sketchCriteria
          : LIVE_PREPARED_CHECKPOINT_LIMITS.criteria)
      : '',
  };
}

function buildLivePollPresetFromCheckpoint(input, resource, audience) {
  const checkpoint = normalizeLivePreparedCheckpoint(input);
  if (!LIVE_POLL_CHECKPOINT_KINDS.has(checkpoint.kind)) return null;
  const audienceKind = audience && audience.kind;
  const audienceMode = audienceKind === 'group'
    ? 'group'
    : audienceKind === 'student'
      ? 'individual'
      : 'class';
  const audienceId = audienceMode === 'class'
    ? ''
    : String(audience && audience.id || '').trim().slice(0, 128);
  const promptDefaults = {
    quick_check: 'How is this landing for you right now?',
    word_cloud: 'What word or short phrase best captures your thinking?',
    open_response: 'What is your strongest response to this lesson step?',
    feedback_response: 'Explain your thinking using evidence from the lesson.',
  };
  const prompt = checkpoint.prompt.trim() || promptDefaults[checkpoint.kind];
  const preset = {
    source: 'live-lesson-prepared-checkpoint',
    sourceResourceId: String(resource && resource.id || '').trim().slice(0, 128),
    prompt,
    afterSubmitMode: checkpoint.kind === 'quick_check' ? 'dismiss' : 'wait',
    audienceMode,
    audienceId,
  };
  if (checkpoint.kind === 'quick_check') {
    return {
      ...preset,
      type: 'rating',
      ratingMin: 1,
      ratingMax: 3,
      ratingLabels: '1 = Confused\n2 = Okay\n3 = Ready',
    };
  }
  if (checkpoint.kind === 'word_cloud') return { ...preset, type: 'wordcloud' };
  if (checkpoint.kind === 'open_response') {
    return {
      ...preset,
      type: 'freetext',
      feedbackEnabled: false,
      peerVoteCriterion: 'Which response best supports its thinking with clear evidence?',
    };
  }
  return {
    ...preset,
    type: 'freetext',
    feedbackEnabled: true,
    feedbackCriteria: checkpoint.criteria.trim()
      || 'Identify one accurate idea, explain it clearly, and support it with relevant evidence.',
    feedbackAudienceMode: audienceMode,
    feedbackAudienceId: audienceId,
  };
}

function buildLivePreparedInteractionDescriptor(input, resource, audience) {
  const checkpoint = normalizeLivePreparedCheckpoint(input);
  if (!checkpoint.kind) return null;
  const sourceResourceId = String(resource && resource.id || '').trim().slice(0, 128);

  if (LIVE_POLL_CHECKPOINT_KINDS.has(checkpoint.kind)) {
    const preset = buildLivePollPresetFromCheckpoint(checkpoint, resource, audience);
    return preset ? {
      owner: 'live-polling',
      kind: checkpoint.kind,
      sourceResourceId,
      preset,
    } : null;
  }

  if (checkpoint.kind === 'sketch_response') {
    const audienceKind = audience && (audience.kind === 'group' || audience.kind === 'student')
      ? audience.kind
      : 'class';
    return {
      owner: 'concept-pictionary',
      kind: 'sketch_response',
      sourceResourceId,
      mode: 'sketch',
      prompt: checkpoint.prompt.trim()
        || 'Draw a model that shows your understanding of this lesson step.',
      criterion: checkpoint.criteria.trim(),
      audience: {
        kind: audienceKind,
        id: audienceKind === 'class'
          ? ''
          : String(audience && audience.id || '').trim().slice(0, 128),
      },
    };
  }

  if (checkpoint.kind === 'live_quiz' && resource && resource.type === 'quiz') {
    return {
      owner: 'quiz',
      kind: 'live_quiz',
      sourceResourceId,
    };
  }

  return null;
}

function normalizeLivePresenterCue(input) {
  const source = input && typeof input === 'object' ? input : {};
  const cue = {};
  LIVE_PRESENTER_CUE_FIELDS.forEach(field => {
    cue[field] = String(source[field] || '').replace(/\u0000/g, '').slice(0, LIVE_PRESENTER_CUE_LIMITS[field]);
  });
  cue.checkpoint = normalizeLivePreparedCheckpoint(source.checkpoint);
  return cue;
}

function hasLivePresenterCueContent(cue) {
  const normalized = normalizeLivePresenterCue(cue);
  return LIVE_PRESENTER_CUE_FIELDS.some(field => normalized[field].trim())
    || !!normalized.checkpoint.kind;
}

function sanitizeLivePresenterCuesByResourceId(input, allowedResourceIds = null) {
  const source = input && typeof input === 'object' ? input : {};
  const allowed = Array.isArray(allowedResourceIds)
    ? new Set(allowedResourceIds.map(id => String(id || '').trim()).filter(Boolean))
    : null;
  const result = {};
  Object.entries(source).slice(-LIVE_PRESENTER_CUE_MAX_RESOURCES).forEach(([rawId, rawCue]) => {
    const resourceId = String(rawId || '').trim().slice(0, 128);
    if (!resourceId || LIVE_PRESENTER_CUE_RESERVED_IDS.has(resourceId)) return;
    if (allowed && !allowed.has(resourceId)) return;
    const cue = normalizeLivePresenterCue(rawCue);
    if (!hasLivePresenterCueContent(cue)) return;
    result[resourceId] = cue;
  });
  return result;
}

function upsertLivePresenterCue(existing, resourceId, patch) {
  const safeResourceId = String(resourceId || '').trim().slice(0, 128);
  if (!safeResourceId || LIVE_PRESENTER_CUE_RESERVED_IDS.has(safeResourceId)) {
    return sanitizeLivePresenterCuesByResourceId(existing);
  }
  const current = sanitizeLivePresenterCuesByResourceId(existing);
  const cue = normalizeLivePresenterCue({
    ...(current[safeResourceId] || {}),
    ...(patch && typeof patch === 'object' ? patch : {}),
  });
  const next = { ...current };
  delete next[safeResourceId];
  if (hasLivePresenterCueContent(cue)) {
    next[safeResourceId] = cue;
  }
  return sanitizeLivePresenterCuesByResourceId(next);
}

function liveLessonReadinessStatusLabel(status) {
  return ({
    ready: 'Ready',
    review: 'Review',
    needs_attention: 'Needs attention',
    optional: 'Optional',
  })[status] || 'Review';
}

/**
 * Builds a teacher-only, content-free readiness summary from the lesson path
 * and the existing local presenter-cue map. It intentionally accepts neither
 * roster/activity data nor callbacks, and it never mutates either input.
 */
function buildLiveLessonReadiness(steps, presenterCuesByResourceId, historyItemCount = 0) {
  const safeSteps = (Array.isArray(steps) ? steps : [])
    .filter(item => item && item.id && item.type)
    .slice(0, LIVE_PRESENTER_CUE_MAX_RESOURCES);
  const cueMap = presenterCuesByResourceId && typeof presenterCuesByResourceId === 'object'
    ? presenterCuesByResourceId
    : {};
  const parsedHistoryCount = Number(historyItemCount);
  const sourceCount = Number.isFinite(parsedHistoryCount)
    ? Math.max(safeSteps.length, Math.min(10000, Math.floor(parsedHistoryCount)))
    : safeSteps.length;
  const issues = [];
  let preparedCount = 0;
  let presenterCueCount = 0;

  if (safeSteps.length === 0) {
    issues.push({
      code: 'no_student_safe_steps',
      status: 'needs_attention',
      stepIndex: -1,
      label: _alloW2T("live_lesson.ui.add_at_least_one_student_facing", "Add at least one student-facing resource before class."),
    });
  }

  safeSteps.forEach((step, stepIndex) => {
    const rawCue = Object.prototype.hasOwnProperty.call(cueMap, step.id)
      ? cueMap[step.id]
      : null;
    const cue = normalizeLivePresenterCue(rawCue);
    if (LIVE_PRESENTER_CUE_FIELDS.some(field => cue[field].trim())) {
      presenterCueCount += 1;
    }
    const checkpoint = cue.checkpoint;
    if (!checkpoint.kind) return;
    preparedCount += 1;

    if (checkpoint.kind === 'live_quiz') {
      if (step.type !== 'quiz') {
        issues.push({
          code: 'quiz_checkpoint_resource_mismatch',
          status: 'needs_attention',
          stepIndex,
          label: _alloW2T("live_lesson.ui.step_attach_live_quiz_only_to", "Step {v1}: attach Live quiz only to a quiz resource.", { v1: stepIndex + 1 }),
        });
      } else if (!step.data || !Array.isArray(step.data.questions) || step.data.questions.length === 0) {
        issues.push({
          code: 'empty_live_quiz',
          status: 'needs_attention',
          stepIndex,
          label: _alloW2T("live_lesson.ui.step_add_at_least_one_question", "Step {v1}: add at least one question to the prepared quiz.", { v1: stepIndex + 1 }),
        });
      }
      return;
    }

    if (!checkpoint.prompt.trim()) {
      issues.push({
        code: 'suggested_prompt',
        status: 'review',
        stepIndex,
        label: _alloW2T("live_lesson.ui.step_review_the_suggested_interaction_prompt", "Step {v1}: review the suggested interaction prompt.", { v1: stepIndex + 1 }),
      });
    }
    if ((checkpoint.kind === 'feedback_response' || checkpoint.kind === 'sketch_response')
      && !checkpoint.criteria.trim()) {
      issues.push({
        code: 'missing_success_criterion',
        status: 'review',
        stepIndex,
        label: _alloW2T("live_lesson.ui.step_add_a_success_criterion_so", "Step {v1}: add a success criterion so quality is clear.", { v1: stepIndex + 1 }),
      });
    }
  });

  const needsAttentionCount = issues.filter(issue => issue.status === 'needs_attention').length;
  const reviewCount = issues.filter(issue => issue.status === 'review').length;
  const status = needsAttentionCount > 0
    ? 'needs_attention'
    : reviewCount > 0
      ? 'review'
      : 'ready';
  const filteredOutCount = Math.max(0, sourceCount - safeSteps.length);
  const interactionStatus = needsAttentionCount > 0
    ? 'needs_attention'
    : reviewCount > 0
      ? 'review'
      : preparedCount > 0
        ? 'ready'
        : 'optional';

  return {
    status,
    label: liveLessonReadinessStatusLabel(status),
    stepCount: safeSteps.length,
    sourceCount,
    filteredOutCount,
    preparedCount,
    presenterCueCount,
    needsAttentionCount,
    reviewCount,
    checks: [
      {
        id: 'student_safe_path',
        status: safeSteps.length > 0 ? 'ready' : 'needs_attention',
        label: _alloW2T("live_lesson.ui.student_safe_path", "Student-safe path"),
        detail: safeSteps.length > 0
          ? `${safeSteps.length} student-facing step${safeSteps.length === 1 ? '' : 's'} included${filteredOutCount > 0 ? `; ${filteredOutCount} kept out by the shared safety filter` : ''}.`
          : 'No student-facing steps passed the shared safety filter.',
      },
      {
        id: 'prepared_interactions',
        status: interactionStatus,
        label: _alloW2T("live_lesson.ui.prepared_interactions", "Prepared interactions"),
        detail: `${preparedCount} interaction${preparedCount === 1 ? '' : 's'} prepared${issues.length > 0 ? `; ${issues.length} item${issues.length === 1 ? '' : 's'} to check` : ''}.`,
      },
      {
        id: 'presenter_cues',
        status: presenterCueCount > 0 ? 'ready' : 'optional',
        label: _alloW2T("live_lesson.ui.private_presenter_cues", "Private presenter cues"),
        detail: presenterCueCount > 0
          ? `${presenterCueCount} of ${safeSteps.length} step${safeSteps.length === 1 ? '' : 's'} has teacher-only guidance.`
          : 'Optional: add teacher-only wording, look-fors, or next moves.',
      },
    ],
    issues: issues.slice(0, 20),
  };
}

const LIVE_ACTIVITY_SNAPSHOT_SCHEMA_VERSION = 1;
const LIVE_ACTIVITY_FAMILIES = new Set(['polling', 'pictionary', 'quiz']);
const LIVE_ACTIVITY_KINDS = new Set([
  'rating',
  'multiple_choice',
  'free_text',
  'word_cloud',
  'feedback_response',
  'pictionary',
  'sketch_response',
  'session_qa',
  'quiz',
]);
const LIVE_ACTIVITY_PHASES = new Set(['collecting', 'paused', 'review', 'revealed', 'closed']);
const LIVE_ACTIVITY_PARTICIPANT_STATUSES = new Set(['waiting', 'working', 'submitted', 'revised']);
const LIVE_ACTIVITY_EXTRA_COUNT_KEYS = ['connected', 'approved', 'hidden', 'revealed', 'feedbackSent', 'guesses', 'showcased', 'votesCast'];

function boundedLiveActivityText(value, maxLength = 96) {
  return String(value || '').trim().slice(0, maxLength);
}

function boundedLiveActivityCount(value, max = 10000) {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return 0;
  return Math.max(0, Math.min(max, Math.floor(parsed)));
}

/**
 * Finds individual resource overrides that the student has already opened.
 *
 * This intentionally uses only delivery metadata already present on the
 * roster. Releasing these overrides lets later group/class pacing take effect
 * again without copying response content into the facilitation layer.
 */
function buildAcknowledgedLiveResourceOverrides(roster, limit = 25) {
  const safeLimit = Math.max(0, Math.min(25, Math.floor(Number(limit) || 0)));
  if (safeLimit === 0) return [];
  const seen = new Set();
  const acknowledged = [];

  Object.entries(roster && typeof roster === 'object' ? roster : {})
    .slice(0, 250)
    .forEach(([rawUid, rawEntry]) => {
      if (acknowledged.length >= safeLimit) return;
      const uid = boundedLiveActivityText(rawUid, 128);
      const entry = rawEntry && typeof rawEntry === 'object' ? rawEntry : {};
      const resourceId = boundedLiveActivityText(entry.resourceId, 128);
      const viewingResourceId = boundedLiveActivityText(entry.viewingResourceId, 128);
      const resourceAt = boundedLiveActivityCount(entry.resourceAt, Number.MAX_SAFE_INTEGER);
      const viewingAt = boundedLiveActivityCount(entry.viewingAt, Number.MAX_SAFE_INTEGER);
      const hasAssignmentNonce = Object.prototype.hasOwnProperty.call(entry, 'viewingResourceAt');
      const viewingResourceAt = boundedLiveActivityCount(entry.viewingResourceAt, Number.MAX_SAFE_INTEGER);
      const statusMatchesAssignment = hasAssignmentNonce && viewingResourceAt === resourceAt;
      const deliveryStatus = statusMatchesAssignment ? entry.viewingResourceStatus : null;
      const acknowledgedThisAssignment = statusMatchesAssignment
        ? deliveryStatus !== 'loading' && deliveryStatus !== 'failed' && resourceId === viewingResourceId
        : resourceId === viewingResourceId && viewingAt >= resourceAt;
      if (!uid
        || seen.has(uid)
        || !resourceId
        || resourceAt <= 0
        || !acknowledgedThisAssignment) return;
      seen.add(uid);
      acknowledged.push(uid);
    });

  return acknowledged;
}

function normalizeLiveActivityParticipantStatus(value) {
  if (LIVE_ACTIVITY_PARTICIPANT_STATUSES.has(value)) return value;
  if (value === 'drafting' || value === 'editing' || value === 'drawing') return 'working';
  return 'waiting';
}

/**
 * Privacy boundary for activity-to-presentation metadata.
 *
 * The returned object is intentionally rebuilt from a small allowlist. Prompts,
 * answers, guesses, drawing strokes, feedback, codenames, and arbitrary
 * emitter fields cannot cross into the Live Lesson coordination layer.
 */
function sanitizeLiveActivitySnapshot(input) {
  if (!input || typeof input !== 'object') return null;
  const activityId = boundedLiveActivityText(input.activityId, 120);
  if (!activityId) return null;
  const family = LIVE_ACTIVITY_FAMILIES.has(input.family) ? input.family : null;
  const kind = LIVE_ACTIVITY_KINDS.has(input.kind) ? input.kind : null;
  const phase = LIVE_ACTIVITY_PHASES.has(input.phase) ? input.phase : null;
  if (!family || !kind || !phase) return null;

  const audienceUids = Array.from(new Set(
    (Array.isArray(input.audienceUids) ? input.audienceUids : [])
      .map(uid => boundedLiveActivityText(uid, 128))
      .filter(Boolean)
  )).slice(0, 250);
  const audienceSet = new Set(audienceUids);
  const participantStatus = Object.create(null);
  Object.entries(input.participantStatus && typeof input.participantStatus === 'object'
    ? input.participantStatus
    : {})
    .slice(0, 250)
    .forEach(([rawUid, rawStatus]) => {
      const uid = boundedLiveActivityText(rawUid, 128);
      if (!uid || !audienceSet.has(uid)) return;
      participantStatus[uid] = normalizeLiveActivityParticipantStatus(rawStatus);
    });
  audienceUids.forEach(uid => {
    if (!Object.prototype.hasOwnProperty.call(participantStatus, uid) || !participantStatus[uid]) participantStatus[uid] = 'waiting';
  });

  const statuses = Object.values(participantStatus);
  const counts = {
    invited: audienceUids.length,
    working: statuses.filter(status => status === 'working').length,
    submitted: statuses.filter(status => status === 'submitted' || status === 'revised').length,
    revised: statuses.filter(status => status === 'revised').length,
  };
  const inputCounts = input.counts && typeof input.counts === 'object' ? input.counts : {};
  LIVE_ACTIVITY_EXTRA_COUNT_KEYS.forEach(key => {
    counts[key] = boundedLiveActivityCount(inputCounts[key]);
  });

  const startedAt = boundedLiveActivityCount(input.startedAt, Number.MAX_SAFE_INTEGER);
  const updatedAt = boundedLiveActivityCount(input.updatedAt || Date.now(), Number.MAX_SAFE_INTEGER);
  const endedAt = phase === 'closed' || phase === 'revealed'
    ? boundedLiveActivityCount(input.endedAt || updatedAt, Number.MAX_SAFE_INTEGER)
    : 0;
  const durationMs = boundedLiveActivityCount(input.durationMs, 24 * 60 * 60 * 1000);

  return {
    schemaVersion: LIVE_ACTIVITY_SNAPSHOT_SCHEMA_VERSION,
    activityId,
    family,
    kind,
    phase,
    audienceUids,
    participantStatus,
    counts,
    startedAt,
    updatedAt,
    endedAt,
    durationMs,
  };
}

function upsertLiveActivitySnapshot(existing, input, limit = 60) {
  const safe = sanitizeLiveActivitySnapshot(input);
  const current = (Array.isArray(existing) ? existing : [])
    .map(sanitizeLiveActivitySnapshot)
    .filter(Boolean)
    .filter(item => !safe || item.activityId !== safe.activityId);
  if (!safe) return current.slice(-Math.max(1, limit));
  return current.concat([safe])
    .sort((a, b) => a.updatedAt - b.updatedAt)
    .slice(-Math.max(1, limit));
}

function selectLiveActivityPulse(snapshots) {
  const safe = (Array.isArray(snapshots) ? snapshots : [])
    .map(sanitizeLiveActivitySnapshot)
    .filter(Boolean)
    .sort((a, b) => b.updatedAt - a.updatedAt);
  return safe.find(item => item.phase !== 'closed' && item.phase !== 'revealed')
    || safe[0]
    || null;
}

const LIVE_ATTENTION_SIGNAL_FRESH_MS = 10 * 60 * 1000;
const LIVE_ATTENTION_WAIT_GRACE_MS = 45 * 1000;
const LIVE_ATTENTION_WORKING_LONG_MS = 3 * 60 * 1000;
const LIVE_ATTENTION_RESOURCE_GRACE_MS = 30 * 1000;
const LIVE_ATTENTION_REASON_LABELS = Object.freeze({
  signal_stuck: 'asked for help',
  signal_repeat: 'needs that repeated',
  signal_slow: 'needs more time',
  presence_disconnected: 'connection may be lost',
  presence_quiet: 'connection quiet',
  activity_waiting: 'awaiting activity response',
  activity_working_long: 'working for a while',
  resource_unopened: 'assigned resource not opened',
  resource_elsewhere: 'on a different resource',
  resource_loading: 'assigned resource still loading',
  resource_failed: 'assigned resource could not load',
});
const LIVE_ATTENTION_REASON_CODES = new Set(Object.keys(LIVE_ATTENTION_REASON_LABELS));
const LIVE_ATTENTION_REASON_SOURCES = Object.freeze({
  signal_stuck: 'student_signal',
  signal_repeat: 'student_signal',
  signal_slow: 'student_signal',
  presence_disconnected: 'connection_status',
  presence_quiet: 'connection_status',
  activity_waiting: 'activity_status',
  activity_working_long: 'activity_status',
  resource_unopened: 'delivery_status',
  resource_elsewhere: 'delivery_status',
  resource_loading: 'delivery_status',
  resource_failed: 'delivery_status',
});
const LIVE_ATTENTION_SOURCE_LABELS = Object.freeze({
  student_signal: 'Student signal',
  connection_status: 'Connection status',
  activity_status: 'Activity status',
  delivery_status: 'Delivery status',
});
const LIVE_ATTENTION_INSTRUCTIONAL_REASON_CODES = new Set([
  'signal_stuck',
  'signal_repeat',
  'signal_slow',
  'activity_waiting',
  'activity_working_long',
]);

function buildLiveActivityTimeline(snapshots, limit = 8) {
  const byId = new Map();
  (Array.isArray(snapshots) ? snapshots : []).forEach(input => {
    const safe = sanitizeLiveActivitySnapshot(input);
    if (!safe) return;
    const existing = byId.get(safe.activityId);
    if (!existing || safe.updatedAt >= existing.updatedAt) byId.set(safe.activityId, safe);
  });
  return Array.from(byId.values())
    .sort((a, b) => b.updatedAt - a.updatedAt)
    .slice(0, Math.max(1, Math.min(20, Number(limit) || 8)))
    .map(item => ({
      activityId: item.activityId,
      family: item.family,
      kind: item.kind,
      phase: item.phase,
      counts: {
        invited: item.counts.invited,
        working: item.counts.working,
        submitted: item.counts.submitted,
        revised: item.counts.revised,
        showcased: item.counts.showcased,
        votesCast: item.counts.votesCast,
      },
      startedAt: item.startedAt,
      updatedAt: item.updatedAt,
      endedAt: item.endedAt,
      durationMs: item.durationMs,
    }));
}

const LIVE_CLASS_DEBRIEF_MODERATION_KINDS = new Set([
  'free_text',
  'word_cloud',
  'feedback_response',
  'sketch_response',
  'session_qa',
]);

/**
 * Derives a compact post-activity debrief from the existing Activity Pulse
 * snapshots. Findings contain status metadata only. They never infer
 * correctness or misconceptions, and never retain prompts or response data.
 */
function buildLiveClassDebrief(input, limit = 8) {
  const sourceValue = input && typeof input === 'object' ? input : {};
  const byId = new Map();
  (Array.isArray(sourceValue.activitySnapshots) ? sourceValue.activitySnapshots : []).forEach(raw => {
    const safe = sanitizeLiveActivitySnapshot(raw);
    if (!safe) return;
    const previous = byId.get(safe.activityId);
    if (!previous || safe.updatedAt >= previous.updatedAt) byId.set(safe.activityId, safe);
  });
  const findings = [];
  Array.from(byId.values())
    .sort((a, b) => b.updatedAt - a.updatedAt)
    .slice(0, 20)
    .forEach(activity => {
      const reviewPhase = activity.phase === 'review';
      const finalPhase = activity.phase === 'revealed' || activity.phase === 'closed';
      if (!reviewPhase && !finalPhase) return;
      const statusEntries = activity.audienceUids.map(uid => ({
        uid,
        status: normalizeLiveActivityParticipantStatus(activity.participantStatus[uid]),
      }));
      const participationUids = statusEntries
        .filter(entry => entry.status === 'waiting' || entry.status === 'working')
        .map(entry => entry.uid)
        .slice(0, 250);
      const submittedWithoutRevisionUids = statusEntries
        .filter(entry => entry.status === 'submitted')
        .map(entry => entry.uid)
        .slice(0, 250);
      const invited = activity.counts.invited;
      const submitted = activity.counts.submitted;
      const approved = activity.counts.approved;
      const hidden = activity.counts.hidden;
      const feedbackSent = activity.counts.feedbackSent;
      const revised = activity.counts.revised;
      let activityHasFollowUp = false;

      if (reviewPhase && LIVE_CLASS_DEBRIEF_MODERATION_KINDS.has(activity.kind)) {
        const pendingReview = Math.max(0, submitted - approved - hidden);
        if (pendingReview > 0) {
          activityHasFollowUp = true;
          findings.push({
            id: activity.activityId + ':moderation',
            kind: 'awaiting_review',
            tone: 'review',
            priority: 140,
            label: _alloW2T("live_lesson.ui.awaiting_review", "Awaiting review"),
            detail: pendingReview + ' submitted response' + (pendingReview === 1 ? ' still needs' : 's still need') + ' moderation.',
            count: pendingReview,
            uids: [],
            activityId: activity.activityId,
            family: activity.family,
            activityKind: activity.kind,
            phase: activity.phase,
            canOpenActivity: true,
            updatedAt: activity.updatedAt,
          });
        }
      }

      if (participationUids.length > 0) {
        activityHasFollowUp = true;
        findings.push({
          id: activity.activityId + ':participation',
          kind: 'participation_follow_up',
          tone: 'support',
          priority: 120,
          label: _alloW2T("live_lesson.ui.participation_follow_up", "Participation follow-up"),
          detail: participationUids.length + ' of ' + invited + ' invited student' + (invited === 1 ? '' : 's') + ' did not submit before this activity moved to ' + (reviewPhase ? 'review' : 'completed') + '.',
          count: participationUids.length,
          uids: participationUids,
          activityId: activity.activityId,
          family: activity.family,
          activityKind: activity.kind,
          phase: activity.phase,
          canOpenActivity: reviewPhase,
          updatedAt: activity.updatedAt,
        });
      }

      if ((activity.kind === 'feedback_response' || activity.kind === 'sketch_response')
        && feedbackSent > revised
        && submittedWithoutRevisionUids.length > 0) {
        activityHasFollowUp = true;
        findings.push({
          id: activity.activityId + ':revision',
          kind: 'revision_opportunity',
          tone: 'support',
          priority: 110,
          label: _alloW2T("live_lesson.ui.revision_opportunity", "Revision opportunity"),
          detail: feedbackSent + ' feedback send' + (feedbackSent === 1 ? '' : 's') + ' and ' + revised + ' recorded revision' + (revised === 1 ? '' : 's') + '; ' + submittedWithoutRevisionUids.length + ' current participant' + (submittedWithoutRevisionUids.length === 1 ? ' remains' : 's remain') + ' submitted rather than revised.',
          count: submittedWithoutRevisionUids.length,
          uids: submittedWithoutRevisionUids,
          activityId: activity.activityId,
          family: activity.family,
          activityKind: activity.kind,
          phase: activity.phase,
          canOpenActivity: reviewPhase,
          updatedAt: activity.updatedAt,
        });
      }

      if (!activityHasFollowUp && finalPhase && invited > 0 && submitted / invited >= 0.8) {
        findings.push({
          id: activity.activityId + ':ready',
          kind: 'ready_to_advance',
          tone: 'ready',
          priority: 20,
          label: _alloW2T("live_lesson.ui.ready_to_advance", "Ready to advance"),
          detail: submitted + ' of ' + invited + ' invited student' + (invited === 1 ? '' : 's') + ' submitted before completion.',
          count: submitted,
          uids: [],
          activityId: activity.activityId,
          family: activity.family,
          activityKind: activity.kind,
          phase: activity.phase,
          canOpenActivity: false,
          updatedAt: activity.updatedAt,
        });
      }
    });
  const safeLimit = Math.max(1, Math.min(20, boundedLiveActivityCount(limit, 20) || 8));
  return findings
    .sort((a, b) => b.priority - a.priority || b.updatedAt - a.updatedAt || a.id.localeCompare(b.id))
    .slice(0, safeLimit)
    .map(({ priority, updatedAt, ...finding }) => finding);
}

function escapeLiveDebriefHtml(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sanitizeLiveDebriefExportFindings(findings) {
  const allowedTones = new Set(['review', 'support', 'ready']);
  return (Array.isArray(findings) ? findings : [])
    .filter(item => item && typeof item === 'object')
    .slice(0, 20)
    .map(item => ({
      kind: String(item.kind || '').trim().slice(0, 60),
      tone: allowedTones.has(item.tone) ? item.tone : 'support',
      label: String(item.label || 'Status update').trim().slice(0, 120) || 'Status update',
      detail: String(item.detail || '').trim().slice(0, 300),
      count: Number.isFinite(Number(item.count)) ? Math.max(0, Math.floor(Number(item.count))) : 0,
      activityKindLabel: liveActivityKindLabel(item.activityKind),
      phaseLabel: liveActivityPhaseLabel(item.phase),
    }));
}

/**
 * Formats a strictly status-only plain-text debrief for teacher planning.
 * Never reads or emits student UIDs, roster names, prompts, answers, scores,
 * feedback text, or drawings.
 */
function buildLiveClassDebriefText(findings, opts = {}) {
  const safeFindings = sanitizeLiveDebriefExportFindings(findings);
  const safeOpts = opts && typeof opts === 'object' ? opts : {};
  const unitLabel = String(safeOpts.unitLabel || '').trim().slice(0, 140);
  const exportedAt = String(safeOpts.exportedAt || new Date().toISOString().slice(0, 10)).trim().slice(0, 40);
  const lines = ['AlloFlow Live Class Debrief (Status-Only Planning Note)'];
  if (unitLabel) lines.push('Unit: ' + unitLabel);
  lines.push('Date: ' + exportedAt);
  if (Number.isFinite(Number(safeOpts.stepCount)) && Number(safeOpts.stepCount) > 0) {
    lines.push('Lesson steps: ' + Math.floor(Number(safeOpts.stepCount)));
  }
  lines.push('Privacy: Status metadata only — no student names, UIDs, prompts, answers, scores, or drawings are included.');
  lines.push('');
  if (safeFindings.length === 0) {
    lines.push('No debrief findings recorded yet.');
  } else {
    safeFindings.forEach((item, index) => {
      const meta = [item.activityKindLabel, item.phaseLabel].filter(Boolean).join(' · ');
      lines.push((index + 1) + '. [' + item.label + '] ' + (meta ? '(' + meta + ') — ' : '') + item.detail);
    });
  }
  return lines.join('\n');
}

/**
 * Builds a strict-CSP, offline printable HTML planning brief from derived
 * class debrief findings. Preserves the derived-status-only privacy invariant:
 * zero student names, UIDs, prompts, responses, scores, or drawings.
 */
function buildLiveClassDebriefHtml(findings, opts = {}) {
  const safeFindings = sanitizeLiveDebriefExportFindings(findings);
  const safeOpts = opts && typeof opts === 'object' ? opts : {};
  const unitLabel = String(safeOpts.unitLabel || '').trim().slice(0, 140);
  const exportedAt = String(safeOpts.exportedAt || new Date().toISOString().slice(0, 10)).trim().slice(0, 40);
  const stepCount = Number.isFinite(Number(safeOpts.stepCount)) && Number(safeOpts.stepCount) > 0
    ? Math.floor(Number(safeOpts.stepCount))
    : 0;
  const reviewCount = safeFindings.filter(f => f.tone === 'review').length;
  const supportCount = safeFindings.filter(f => f.tone === 'support').length;
  const readyCount = safeFindings.filter(f => f.tone === 'ready').length;
  const tonePalette = {
    review: { border: '#f59e0b', bg: '#fffbeb', text: '#92400e', badgeBg: '#fef3c7' },
    support: { border: '#8b5cf6', bg: '#f5f3ff', text: '#5b21b6', badgeBg: '#ede9fe' },
    ready: { border: '#22c55e', bg: '#f0fdf4', text: '#166534', badgeBg: '#dcfce7' },
  };
  const cardsHtml = safeFindings.length === 0
    ? '<p class="empty">No debrief findings recorded for this session yet.</p>'
    : safeFindings.map(item => {
      const p = tonePalette[item.tone] || tonePalette.support;
      return '<article class="finding" style="border-inline-start:4px solid ' + p.border + ';background:' + p.bg + ';">'
        + '<div class="finding-head">'
        + '<span class="badge" style="background:' + p.badgeBg + ';color:' + p.text + ';">' + escapeLiveDebriefHtml(item.label) + '</span>'
        + '<span class="meta">' + escapeLiveDebriefHtml(item.activityKindLabel)
        + (item.phaseLabel ? ' · ' + escapeLiveDebriefHtml(item.phaseLabel) : '')
        + '</span>'
        + '</div>'
        + '<p class="detail" style="color:' + p.text + ';">' + escapeLiveDebriefHtml(item.detail) + '</p>'
        + '</article>';
    }).join('');
  const titleText = unitLabel ? ('Live Class Debrief — ' + unitLabel) : 'Live Class Debrief';
  const debriefLang = (typeof document !== 'undefined' && document.documentElement && document.documentElement.lang) || 'en';
  const debriefDir = ((typeof document !== 'undefined' && document.documentElement && document.documentElement.dir) === 'rtl' || /^(ar|he|iw|fa|prs|ur|ps|ku|ckb|sd|ug|yi|dv)(?:[-_]|$)/i.test(debriefLang)) ? 'rtl' : 'ltr';
  return '<!DOCTYPE html><html lang="' + escapeLiveDebriefHtml(debriefLang) + '" dir="' + debriefDir + '"><head><meta charset="utf-8">'
    + '<meta name="viewport" content="width=device-width,initial-scale=1">'
    + '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; base-uri \'none\'; form-action \'none\'; object-src \'none\';">'
    + '<meta name="referrer" content="no-referrer">'
    + '<title>' + escapeLiveDebriefHtml(titleText) + '</title>'
    + '<style>'
    + ':root{color-scheme:light;-webkit-print-color-adjust:exact;print-color-adjust:exact}*{box-sizing:border-box}body{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;line-height:1.5;color:#0f172a;background:#f8fafc;max-width:780px;margin:0 auto;padding:24px;}'
    + 'header{background:#ffffff;border:1px solid #cbd5e1;border-radius:12px;padding:16px 18px;margin-bottom:16px;}'
    + 'h1{margin:0 0 6px;font-size:1.3rem;color:#1e1b4b;}'
    + '.sub{margin:0;color:#475569;font-size:0.9rem;}'
    + '.privacy{margin:10px 0 0;padding:8px 10px;border-radius:8px;background:#eef2ff;border:1px solid #c7d2fe;color:#3730a3;font-size:0.82rem;font-weight:600;}'
    + '.stats{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:16px;}'
    + '.stat{flex:1 1 140px;background:#fff;border:1px solid #e2e8f0;border-radius:10px;padding:10px 12px;}'
    + '.stat-num{display:block;font-size:1.25rem;font-weight:800;color:#0f172a;}'
    + '.stat-lbl{font-size:0.78rem;color:#475569;font-weight:600;}'
    + '.finding{border:1px solid #e2e8f0;border-radius:10px;padding:12px 14px;margin-bottom:10px;break-inside:avoid;}'
    + '.finding-head{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px;}'
    + '.badge{display:inline-block;padding:2px 10px;border-radius:999px;font-size:0.78rem;font-weight:800;}'
    + '.meta{font-size:0.78rem;font-weight:700;color:#475569;}'
    + '.detail{margin:0;font-size:0.92rem;}'
    + '.notes{margin-top:18px;background:#fff;border:1px solid #cbd5e1;border-radius:10px;padding:14px 16px;break-inside:avoid;}'
    + '.notes h2{margin:0 0 10px;font-size:0.95rem;color:#1e293b;}'
    + '.note-line{height:28px;border-bottom:1px dashed #cbd5e1;}'
    + '.empty{color:#475569;font-style:italic;}'
    + '@media print{body{background:#fff;padding:10px;}header,.stat,.notes{box-shadow:none;}}'
    + '</style></head><body>'
    + '<header>'
    + '<h1>' + escapeLiveDebriefHtml(titleText) + '</h1>'
    + '<p class="sub">Exported: ' + escapeLiveDebriefHtml(exportedAt)
    + (stepCount > 0 ? ' &nbsp;·&nbsp; Lesson steps: ' + escapeLiveDebriefHtml(String(stepCount)) : '')
    + ' &nbsp;·&nbsp; Findings: ' + escapeLiveDebriefHtml(String(safeFindings.length)) + '</p>'
    + '<p class="privacy">Privacy-safe planning summary: derived from aggregate participation, moderation, and revision statuses only. No student names, UIDs, prompts, answers, scores, feedback text, or drawings are included.</p>'
    + '</header>'
    + '<main>'
    + '<section class="stats" aria-label="Debrief status counts">'
    + '<div class="stat"><span class="stat-num">' + escapeLiveDebriefHtml(String(reviewCount)) + '</span><span class="stat-lbl">Awaiting Review</span></div>'
    + '<div class="stat"><span class="stat-num">' + escapeLiveDebriefHtml(String(supportCount)) + '</span><span class="stat-lbl">Follow-Up Opportunities</span></div>'
    + '<div class="stat"><span class="stat-num">' + escapeLiveDebriefHtml(String(readyCount)) + '</span><span class="stat-lbl">Ready to Advance</span></div>'
    + '</section>'
    + '<section aria-label="Debrief findings">' + cardsHtml + '</section>'
    + '<section class="notes" aria-label="Teacher next-lesson planning notes">'
    + '<h2>Next-Lesson Planning Notes</h2>'
    + '<div class="note-line"></div><div class="note-line"></div><div class="note-line"></div>'
    + '</section>'
    + '</main></body></html>';
}

const LIVE_COMPANION_STATUS_LABELS = Object.freeze({
  waiting: 'Waiting',
  working: 'Working',
  submitted: 'Submitted',
  revised: 'Revised',
});

/**
 * Builds the compact moderation model used by the focused companion view.
 *
 * This deliberately reuses the sanitized Activity Pulse contract. It exposes
 * only opaque live-session UIDs, status cohorts, and aggregate moderation
 * counts so the companion can target the existing resource sender without
 * becoming another response store or moderation owner.
 */
function buildLiveCompanionModel(input) {
  const source = input && typeof input === 'object' ? input : {};
  const activity = selectLiveActivityPulse(source.activitySnapshots);
  if (!activity) {
    return {
      schemaVersion: 1,
      activity: null,
      statusCohorts: [],
      moderation: {
        approved: 0,
        hidden: 0,
        revealed: 0,
        feedbackSent: 0,
        showcased: 0,
        votesCast: 0,
      },
    };
  }
  const explicitConnectedUids = Array.isArray(source.connectedUids)
    ? source.connectedUids
    : source.connectedUids instanceof Set
      ? Array.from(source.connectedUids)
      : null;
  const roster = source.roster && typeof source.roster === 'object'
    ? source.roster
    : null;
  const currentConnectedUids = explicitConnectedUids || (roster
    ? Object.entries(roster)
      .filter(([, entry]) => entry && typeof entry === 'object')
      .map(([uid]) => uid)
    : activity.audienceUids);
  const connectedUidSet = new Set(
    currentConnectedUids
      .map(uid => boundedLiveActivityText(uid, 128))
      .filter(Boolean)
      .slice(0, 250)
  );

  const statusBuckets = {
    waiting: [],
    working: [],
    submitted: [],
    revised: [],
  };
  activity.audienceUids.filter(uid => connectedUidSet.has(uid)).forEach(uid => {
    const status = normalizeLiveActivityParticipantStatus(activity.participantStatus[uid]);
    statusBuckets[status].push(uid);
  });
  const statusCohorts = Object.keys(LIVE_COMPANION_STATUS_LABELS)
    .map(status => ({
      status,
      label: LIVE_COMPANION_STATUS_LABELS[status],
      count: statusBuckets[status].length,
      // The canonical sender chunks this bounded cohort into safe patches.
      uids: statusBuckets[status].slice(0, 250),
    }))
    .filter(cohort => cohort.count > 0);

  return {
    schemaVersion: 1,
    activity: {
      activityId: activity.activityId,
      family: activity.family,
      kind: activity.kind,
      phase: activity.phase,
      invited: Object.values(statusBuckets).reduce((sum, uids) => sum + uids.length, 0),
      working: statusBuckets.working.length,
      submitted: statusBuckets.submitted.length + statusBuckets.revised.length,
      revised: statusBuckets.revised.length,
      startedAt: activity.startedAt,
      updatedAt: activity.updatedAt,
    },
    statusCohorts,
    moderation: {
      approved: activity.counts.approved,
      hidden: activity.counts.hidden,
      revealed: activity.counts.revealed,
      feedbackSent: activity.counts.feedbackSent,
      showcased: activity.counts.showcased,
      votesCast: activity.counts.votesCast,
    },
  };
}

function resolveLiveAttentionTarget(uid, entry, groups, currentResourceId, sessionMode) {
  if (entry && entry.resourceId) {
    return { resourceId: entry.resourceId, assignedAt: boundedLiveActivityCount(entry.resourceAt, Number.MAX_SAFE_INTEGER) };
  }
  const group = entry && entry.groupId && groups && groups[entry.groupId];
  if (group && group.resourceId) {
    return { resourceId: group.resourceId, assignedAt: boundedLiveActivityCount(group.resourceAt, Number.MAX_SAFE_INTEGER) };
  }
  if (sessionMode === 'sync' && currentResourceId) return { resourceId: currentResourceId, assignedAt: 0 };
  return { resourceId: null, assignedAt: 0 };
}

function buildLiveAttentionQueue(input) {
  const source = input && typeof input === 'object' ? input : {};
  const roster = source.roster && typeof source.roster === 'object' ? source.roster : {};
  const groups = source.groups && typeof source.groups === 'object' ? source.groups : {};
  const requestedNow = Number(source.now);
  const now = boundedLiveActivityCount(
    Number.isFinite(requestedNow) ? requestedNow : Date.now(),
    Number.MAX_SAFE_INTEGER
  );
  const requestedSignalFreshMs = Number(source.signalFreshMs);
  const signalFreshMs = boundedLiveActivityCount(
    Number.isFinite(requestedSignalFreshMs) && requestedSignalFreshMs > 0
      ? requestedSignalFreshMs
      : LIVE_ATTENTION_SIGNAL_FRESH_MS,
    60 * 60 * 1000
  );
  const activityPulse = selectLiveActivityPulse(source.activitySnapshots);
  const activityElapsed = activityPulse && activityPulse.startedAt
    ? Math.max(0, now - activityPulse.startedAt)
    : 0;
  const queue = [];

  Object.entries(roster).slice(0, 250).forEach(([rawUid, rawEntry]) => {
    const uid = boundedLiveActivityText(rawUid, 128);
    const entry = rawEntry && typeof rawEntry === 'object' ? rawEntry : {};
    if (!uid) return;
    const reasons = [];
    const addReason = (code, weight) => {
      if (!reasons.some(reason => reason.code === code)) reasons.push({ code, weight });
    };

    const signalAge = entry.signalAt ? Math.max(0, now - Number(entry.signalAt)) : Number.POSITIVE_INFINITY;
    if (entry.signal && entry.signal !== 'ready' && signalAge < signalFreshMs) {
      if (entry.signal === 'stuck') addReason('signal_stuck', 120);
      else if (entry.signal === 'repeat') addReason('signal_repeat', 112);
      else if (entry.signal === 'slow') addReason('signal_slow', 104);
    }

    if (entry.lastSeen) {
      const seenAge = Math.max(0, now - Number(entry.lastSeen));
      if (seenAge >= 200000) addReason('presence_disconnected', 94);
      else if (seenAge >= 95000) addReason('presence_quiet', 58);
    }

    const activityStatus = activityPulse && activityPulse.participantStatus && Object.prototype.hasOwnProperty.call(activityPulse.participantStatus, uid)
      ? activityPulse.participantStatus[uid]
      : undefined;
    if (activityPulse && activityPulse.phase === 'collecting') {
      if (activityStatus === 'waiting' && activityElapsed >= LIVE_ATTENTION_WAIT_GRACE_MS) {
        addReason('activity_waiting', 76);
      } else if (activityStatus === 'working' && activityElapsed >= LIVE_ATTENTION_WORKING_LONG_MS) {
        addReason('activity_working_long', 68);
      }
    }

    const target = resolveLiveAttentionTarget(
      uid,
      entry,
      groups,
      source.currentResourceId,
      source.sessionMode
    );
    if (target.resourceId && target.assignedAt) {
      const viewingAt = boundedLiveActivityCount(entry.viewingAt, Number.MAX_SAFE_INTEGER);
      const hasAssignmentNonce = Object.prototype.hasOwnProperty.call(entry, 'viewingResourceAt');
      const viewingResourceAt = boundedLiveActivityCount(entry.viewingResourceAt, Number.MAX_SAFE_INTEGER);
      const statusMatchesAssignment = hasAssignmentNonce && viewingResourceAt === target.assignedAt;
      const deliveryStatus = statusMatchesAssignment ? entry.viewingResourceStatus : null;
      const assignmentAcknowledged = statusMatchesAssignment
        ? deliveryStatus !== 'loading' && deliveryStatus !== 'failed' && entry.viewingResourceId === target.resourceId
        : viewingAt >= target.assignedAt;
      const assignmentIsLate = now - target.assignedAt >= LIVE_ATTENTION_RESOURCE_GRACE_MS;
      // New clients bind a fixed delivery enum to the exact assignment nonce.
      // Older clients retain the timestamp fallback so mixed-version classes
      // do not get false alerts after consuming a one-time push.
      if (deliveryStatus === 'failed') {
        addReason('resource_failed', 116);
      } else if (deliveryStatus === 'loading' && assignmentIsLate) {
        addReason('resource_loading', 64);
      } else if (!assignmentAcknowledged && assignmentIsLate) {
        addReason(entry.viewingResourceId ? 'resource_elsewhere' : 'resource_unopened', entry.viewingResourceId ? 52 : 62);
      }
    }

    if (reasons.length === 0) return;
    reasons.sort((a, b) => b.weight - a.weight);
    queue.push({
      uid,
      score: reasons.reduce((sum, reason) => sum + reason.weight, 0),
      reasons: reasons.map(reason => reason.code),
      evidenceSources: Array.from(new Set(
        reasons.map(reason => LIVE_ATTENTION_REASON_SOURCES[reason.code]).filter(Boolean)
      )),
      activityStatus: LIVE_ACTIVITY_PARTICIPANT_STATUSES.has(activityStatus) ? activityStatus : null,
      targetResourceId: target.resourceId,
    });
  });

  const sortedQueue = queue.sort((a, b) => b.score - a.score || a.uid.localeCompare(b.uid));
  const limit = Number.isFinite(Number(input && input.limit)) && Number(input.limit) > 0
    ? Math.trunc(Number(input.limit))
    : 12;
  return sortedQueue.slice(0, limit);
}


/**
 * Groups already-reduced instructional attention metadata by the teacher's
 * existing session groups. This remains a device-memory view: it intentionally
 * returns no student labels, response content, prompts, feedback, or
 * correctness data. Presence and delivery troubleshooting signals are omitted
 * so a connection problem is never presented as an instructional group need.
 */
function buildLiveAttentionCohorts(queue, roster, groups, limit = 6) {
  const safeRoster = roster && typeof roster === 'object' ? roster : {};
  const safeGroups = groups && typeof groups === 'object' ? groups : {};
  const seenUids = new Set();
  const buckets = new Map();

  (Array.isArray(queue) ? queue : []).slice(0, 25).forEach(rawItem => {
    const item = rawItem && typeof rawItem === 'object' ? rawItem : {};
    const uid = boundedLiveActivityText(item.uid, 128);
    if (!uid || seenUids.has(uid)) return;
    seenUids.add(uid);
    const entry = Object.prototype.hasOwnProperty.call(safeRoster, uid) && safeRoster[uid] && typeof safeRoster[uid] === 'object' ? safeRoster[uid] : null;
    const groupId = boundedLiveActivityText(entry && entry.groupId, 128);
    if (!groupId
      || !Object.prototype.hasOwnProperty.call(safeGroups, groupId)
      || !safeGroups[groupId]
      || typeof safeGroups[groupId] !== 'object') return;

    const reasons = Array.from(new Set(
      (Array.isArray(item.reasons) ? item.reasons : [])
        .filter(code => LIVE_ATTENTION_INSTRUCTIONAL_REASON_CODES.has(code))
    )).slice(0, 4);
    if (reasons.length === 0) return;
    const bucket = buckets.get(groupId) || {
      groupId,
      uids: [],
      score: 0,
      reasonCounts: {},
    };
    bucket.uids.push(uid);
    bucket.score += boundedLiveActivityCount(item.score, 10000);
    reasons.forEach(code => {
      bucket.reasonCounts[code] = (bucket.reasonCounts[code] || 0) + 1;
    });
    buckets.set(groupId, bucket);
  });

  const memberCounts = Object.create(null);
  Object.values(safeRoster).slice(0, 250).forEach(rawEntry => {
    const entry = rawEntry && typeof rawEntry === 'object' ? rawEntry : {};
    const groupId = boundedLiveActivityText(entry.groupId, 128);
    if (groupId && Object.prototype.hasOwnProperty.call(safeGroups, groupId)) {
      memberCounts[groupId] = (memberCounts[groupId] || 0) + 1;
    }
  });
  const safeLimit = Math.max(1, Math.min(12, boundedLiveActivityCount(limit, 12) || 6));

  return Array.from(buckets.values())
    .filter(bucket => bucket.uids.length >= 2)
    .map(bucket => {
      const memberCount = Object.prototype.hasOwnProperty.call(memberCounts, bucket.groupId) ? memberCounts[bucket.groupId] : bucket.uids.length;
      const topReasonCodes = Object.entries(bucket.reasonCounts)
        .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
        .map(([code]) => code)
        .slice(0, 3);
      return {
        groupId: bucket.groupId,
        uids: bucket.uids.slice(0, 25),
        count: bucket.uids.length,
        memberCount,
        allMembersFlagged: memberCount > 0 && bucket.uids.length === memberCount,
        topReasonCodes,
        score: bucket.score,
      };
    })
    .sort((a, b) => b.count - a.count || b.score - a.score || a.groupId.localeCompare(b.groupId))
    .slice(0, safeLimit);
}

function liveAttentionReasonLabel(code) {
  return LIVE_ATTENTION_REASON_LABELS[code] || 'needs attention';
}

function liveAttentionSourceLabel(code) {
  return LIVE_ATTENTION_SOURCE_LABELS[code] || 'Status metadata';
}

function formatLiveActivityDuration(durationMs) {
  const ms = boundedLiveActivityCount(durationMs, 24 * 60 * 60 * 1000);
  if (!ms) return '';
  const minutes = Math.max(1, Math.round(ms / 60000));
  return minutes < 60 ? `${minutes}m` : `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
}

/**
 * Builds the quiz family's shared, privacy-safe coordination view from the
 * existing merged quiz state. The caller remains responsible for merging the
 * P2P answer channel with its fallback store; this helper never retains raw
 * answers, correctness, prompts, codenames, or grading data.
 */
function buildLiveQuizActivitySnapshot(input) {
  const source = input && typeof input === 'object' ? input : {};
  const quizState = source.quizState && typeof source.quizState === 'object'
    ? source.quizState
    : {};
  const roster = source.roster && typeof source.roster === 'object'
    ? source.roster
    : {};
  const startedAt = boundedLiveActivityCount(
    quizState.startedAt || source.startedAt,
    Number.MAX_SAFE_INTEGER
  );
  const storedActivityId = boundedLiveActivityText(quizState.activityId, 120);
  const isActive = quizState.isActive === true;

  // The canonical session shape always has an inactive quizState. Do not turn
  // that placeholder into a phantom completed quiz before a quiz was launched.
  if (!isActive && !storedActivityId && !startedAt) return null;

  const sessionCode = boundedLiveActivityText(source.sessionCode, 48) || 'session';
  const activityId = storedActivityId
    || `quiz:${sessionCode}:${startedAt || 'legacy-active'}`;
  const audienceUids = Object.keys(roster)
    .map(uid => boundedLiveActivityText(uid, 128))
    .filter(Boolean)
    .slice(0, 250);
  const allResponses = quizState.allResponses && typeof quizState.allResponses === 'object'
    ? quizState.allResponses
    : {};
  const currentResponses = quizState.responses && typeof quizState.responses === 'object'
    ? quizState.responses
    : {};
  const responseReceipts = quizState.responseReceipts && typeof quizState.responseReceipts === 'object'
    ? quizState.responseReceipts
    : {};
  const currentQuestionIndex = Number.isInteger(quizState.currentQuestionIndex)
    && quizState.currentQuestionIndex >= 0
    ? quizState.currentQuestionIndex
    : 0;
  const questionCount = boundedLiveActivityCount(
    quizState.questionCount || source.questionCount,
    1000
  );
  const rawPhase = boundedLiveActivityText(quizState.phase, 40);
  const questionIsLive = rawPhase === 'answering'
    || rawPhase === 'revealed'
    || rawPhase === 'boss-defeated'
    || rawPhase === 'class-defeated';
  const participantStatus = Object.create(null);

  audienceUids.forEach(uid => {
    const bucket = Object.prototype.hasOwnProperty.call(allResponses, uid) && allResponses[uid] && typeof allResponses[uid] === 'object'
      ? allResponses[uid]
      : {};
    const records = Object.values(bucket);
    const completion = records.some(record => (
      record && typeof record === 'object' && record.itemType === 'assessment-complete'
    )) || (
      questionCount > 0
      && bucket[questionCount]
      && bucket[questionCount].itemType === 'assessment-complete'
    );
    const hasCurrentAnswer = Object.prototype.hasOwnProperty.call(currentResponses, uid)
      || Object.prototype.hasOwnProperty.call(bucket, String(currentQuestionIndex));
    const receipt = Object.prototype.hasOwnProperty.call(responseReceipts, uid) && responseReceipts[uid] && typeof responseReceipts[uid] === 'object'
      ? responseReceipts[uid]
      : null;
    const receiptKeys = receipt ? Object.keys(receipt) : [];
    const validReceipt = !!receipt
      && receiptKeys.length === 4
      && receiptKeys.every(key => ['activityId', 'questionIndex', 'submittedAt', 'flow'].includes(key))
      && boundedLiveActivityText(receipt.activityId, 120) === activityId
      && Number.isInteger(receipt.questionIndex)
      && receipt.questionIndex >= 0
      && receipt.questionIndex <= 9999
      && Number.isFinite(Number(receipt.submittedAt))
      && Number(receipt.submittedAt) > 0
      && (receipt.flow === 'assessment' || receipt.flow === 'presentation');
    const receiptCompletesAssessment = validReceipt
      && receipt.flow === 'assessment'
      && questionCount > 0
      && receipt.questionIndex === questionCount;
    const hasCurrentReceipt = validReceipt && receipt.questionIndex === currentQuestionIndex;
    const hasAnyReceiptWork = validReceipt && receipt.flow === 'assessment'
      && (questionCount === 0 || receipt.questionIndex <= questionCount);
    const hasAnyWork = records.some(record => record !== null && record !== undefined)
      || hasCurrentAnswer
      || hasAnyReceiptWork;

    participantStatus[uid] = completion
      || receiptCompletesAssessment
      || (questionIsLive && (hasCurrentAnswer || hasCurrentReceipt))
      ? 'submitted'
      : hasAnyWork
        ? 'working'
        : 'waiting';
  });

  const phase = !isActive
    ? 'closed'
    : rawPhase === 'answering'
      ? 'collecting'
      : rawPhase === 'revealed' || rawPhase === 'boss-defeated' || rawPhase === 'class-defeated'
        ? 'revealed'
        : 'paused';
  const now = boundedLiveActivityCount(source.now || Date.now(), Number.MAX_SAFE_INTEGER);

  return sanitizeLiveActivitySnapshot({
    activityId,
    family: 'quiz',
    kind: 'quiz',
    phase,
    audienceUids,
    participantStatus,
    startedAt,
    updatedAt: now,
    endedAt: phase === 'closed' || phase === 'revealed'
      ? boundedLiveActivityCount(quizState.endedAt || now, Number.MAX_SAFE_INTEGER)
      : 0,
    durationMs: startedAt ? Math.max(0, now - startedAt) : 0,
  });
}

function liveActivityKindLabel(kind) {
  return ({
    rating: 'Rating poll',
    multiple_choice: 'Multiple choice',
    free_text: 'Free-text response',
    word_cloud: 'Word cloud',
    feedback_response: 'Feedback response',
    pictionary: 'Concept Pictionary',
    sketch_response: 'Sketch response',
    session_qa: 'Live Q&A',
    quiz: 'Live quiz',
  })[kind] || 'Live activity';
}

function liveActivityPhaseLabel(phase) {
  return ({
    collecting: 'Collecting',
    paused: 'Paused',
    review: 'Review',
    revealed: 'Revealed',
    closed: 'Completed',
  })[phase] || 'Activity';
}

function _resolveLiveLessonGroupPresetCount(explicitCount) {
  if (typeof explicitCount === 'number' && Number.isFinite(explicitCount) && explicitCount >= 0) {
    return Math.floor(explicitCount);
  }
  try {
    const reader = typeof window !== 'undefined'
      && window.AlloModules
      && window.AlloModules.LiveShareView
      && window.AlloModules.LiveShareView.readLiveShareGroupPresets;
    if (typeof reader === 'function') {
      const list = reader();
      return Array.isArray(list) ? list.length : 0;
    }
  } catch (_) {}
  return 0;
}

function _ensureLiveLessonRunA11yCss() {
  if (typeof document === 'undefined' || !document.head || typeof document.getElementById !== 'function' || typeof document.createElement !== 'function') return;
  if (document.getElementById('allo-live-lesson-run-a11y-css')) return;
  const style = document.createElement('style');
  style.id = 'allo-live-lesson-run-a11y-css';
  style.textContent =
    '[data-live-lesson-run] button,[data-live-lesson-run] a,[data-live-lesson-run] summary,[data-live-lesson-run] [role="button"],[data-live-lesson-run] input,[data-live-lesson-run] select,[data-live-lesson-run] textarea,[data-live-lesson-run] label,[data-lesson-walkthrough-bar="true"] button,[data-lesson-walkthrough-bar="true"] input,[data-lesson-walkthrough-bar="true"] select,[data-lesson-walkthrough-bar="true"] textarea{touch-action:manipulation}' +
    '[data-live-lesson-run] :focus-visible,[data-lesson-walkthrough-bar="true"] :focus-visible{outline:2px solid #1d4ed8;outline-offset:2px}' +
    '@media (forced-colors: active){[data-live-lesson-run],[data-lesson-walkthrough-bar="true"]{border:2px solid CanvasText !important}[data-live-lesson-run] :focus-visible,[data-lesson-walkthrough-bar="true"] :focus-visible{outline:2px solid Highlight !important;outline-offset:2px !important}[data-live-lesson-run] button[aria-pressed="true"],[data-lesson-walkthrough-bar="true"] button[aria-pressed="true"]{border:2px solid Highlight !important}}' +
    '@media (prefers-reduced-motion: reduce){[data-live-lesson-run],[data-live-lesson-run] *,[data-lesson-walkthrough-bar="true"],[data-lesson-walkthrough-bar="true"] *{animation-duration:0.001ms !important;animation-iteration-count:1 !important;transition-duration:0.001ms !important;scroll-behavior:auto !important}}' +
    /* Warm / Sepia / Dim reading-theme parity */
    ':is([data-theme="warm"],[data-reading-theme="warm"],[data-theme="sepia"],[data-reading-theme="sepia"],[data-theme="dim"],[data-reading-theme="dim"]) [data-live-lesson-run]{background:var(--allo-rt-bg,#fdf6ec) !important;color:var(--allo-rt-fg,#432714) !important;border-color:var(--allo-rt-border,#d4b895) !important}' +
    ':is([data-theme="warm"],[data-reading-theme="warm"],[data-theme="sepia"],[data-reading-theme="sepia"],[data-theme="dim"],[data-reading-theme="dim"]) [data-live-lesson-run] :is(section,aside,article,details,header,footer,li,[style*="border"],[style*="background"]):not([role="progressbar"]):not([role="progressbar"] *):not([data-group-color-dot="true"]){background-color:var(--allo-rt-surface,#fffaf5) !important;color:var(--allo-rt-fg,#432714) !important;border-color:var(--allo-rt-border,#d4b895) !important}' +
    ':is([data-theme="warm"],[data-reading-theme="warm"],[data-theme="sepia"],[data-reading-theme="sepia"],[data-theme="dim"],[data-reading-theme="dim"]) [data-live-lesson-run] :is(div,strong,p,span,label,small,li,summary,dt,dd,h1,h2,h3,h4):not([role="progressbar"]):not([role="progressbar"] *):not(button[aria-pressed="true"] *){color:var(--allo-rt-fg,#432714) !important}' +
    ':is([data-theme="warm"],[data-reading-theme="warm"],[data-theme="sepia"],[data-reading-theme="sepia"],[data-theme="dim"],[data-reading-theme="dim"]) [data-live-lesson-run] :is(input,select,textarea,button:not([aria-pressed="true"])){background:var(--allo-rt-surface,#fffaf5) !important;color:var(--allo-rt-fg,#432714) !important;border-color:var(--allo-rt-border,#9a7449) !important}' +
    ':is([data-theme="warm"],[data-reading-theme="warm"],[data-theme="sepia"],[data-reading-theme="sepia"],[data-theme="dim"],[data-reading-theme="dim"]) [data-live-lesson-run] button[aria-pressed="true"]{background:var(--allo-rt-accent,#7c2d12) !important;color:#ffffff !important;border-color:var(--allo-rt-accent,#7c2d12) !important}' +
    ':is([data-theme="warm"],[data-reading-theme="warm"],[data-theme="sepia"],[data-reading-theme="sepia"],[data-theme="dim"],[data-reading-theme="dim"]) [data-live-lesson-run] button[aria-pressed="true"] *{color:#ffffff !important}' +
    ':is([data-theme="warm"],[data-reading-theme="warm"],[data-theme="sepia"],[data-reading-theme="sepia"],[data-theme="dim"],[data-reading-theme="dim"]) [data-live-lesson-run] [role="progressbar"]{background:var(--allo-rt-border,#d4b895) !important}' +
    ':is([data-theme="warm"],[data-reading-theme="warm"],[data-theme="sepia"],[data-reading-theme="sepia"],[data-theme="dim"],[data-reading-theme="dim"]) [data-live-lesson-run] [role="progressbar"] > span{background:var(--allo-rt-accent,#7c2d12) !important}' +
    'html:is([data-theme="warm"],[data-reading-theme="warm"],[data-theme="sepia"],[data-reading-theme="sepia"],[data-theme="dim"],[data-reading-theme="dim"]) [data-lesson-walkthrough-bar="true"]{background-color:#1e1b4b !important;color:#ffffff !important}' +
    'html:is([data-theme="warm"],[data-reading-theme="warm"],[data-theme="sepia"],[data-reading-theme="sepia"],[data-theme="dim"],[data-reading-theme="dim"]) [data-lesson-walkthrough-bar="true"] :is(span,p):not(.bg-amber-300):not(.bg-amber-400):not(.bg-white){color:#ffffff !important}' +
    'html:is([data-theme="warm"],[data-reading-theme="warm"],[data-theme="sepia"],[data-reading-theme="sepia"],[data-theme="dim"],[data-reading-theme="dim"]) [data-lesson-walkthrough-bar="true"] button:not(.bg-amber-300):not(.bg-amber-400):not(.bg-white){background-color:#312e81 !important;color:#ffffff !important;border-color:#818cf8 !important}' +
    'html:is([data-theme="warm"],[data-reading-theme="warm"],[data-theme="sepia"],[data-reading-theme="sepia"],[data-theme="dim"],[data-reading-theme="dim"]) [data-lesson-walkthrough-bar="true"] button.bg-emerald-700{background-color:#047857 !important;color:#ffffff !important}' +
    'html:is([data-theme="warm"],[data-reading-theme="warm"],[data-theme="sepia"],[data-reading-theme="sepia"],[data-theme="dim"],[data-reading-theme="dim"]) [data-lesson-walkthrough-bar="true"] :is(.bg-amber-300,.bg-amber-400){background-color:#fcd34d !important;color:#1e1b4b !important}' +
    'html:is([data-theme="warm"],[data-reading-theme="warm"],[data-theme="sepia"],[data-reading-theme="sepia"],[data-theme="dim"],[data-reading-theme="dim"]) [data-lesson-walkthrough-bar="true"] button.bg-white,html[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) [data-lesson-walkthrough-bar="true"] button.bg-white{background-color:var(--allo-rt-surface,#fffaf5) !important;color:var(--allo-rt-fg,#432714) !important}' +
    'html:is([data-theme="warm"],[data-reading-theme="warm"],[data-theme="sepia"],[data-reading-theme="sepia"],[data-theme="dim"],[data-reading-theme="dim"]) [data-lesson-walkthrough-bar="true"] :is(input,select,textarea){background:var(--allo-rt-surface,#fffaf5) !important;color:var(--allo-rt-fg,#432714) !important;border-color:var(--allo-rt-border,#9a7449) !important}' +
    /* Dark mode parity */
    'html:is(.dark,.theme-dark,[data-theme="dark"],[data-reading-theme="dark"]) [data-live-lesson-run]{background-color:#0f172a !important;color:#f1f5f9 !important;border-color:#334155 !important}' +
    'html:is(.dark,.theme-dark,[data-theme="dark"],[data-reading-theme="dark"]) [data-live-lesson-run] :is(section,aside,article,details,header,footer,li,[style*="border"],[style*="background"]):not([role="progressbar"]):not([role="progressbar"] *):not([data-group-color-dot="true"]){background-color:#1e293b !important;color:#f1f5f9 !important;border-color:#475569 !important}' +
    'html:is(.dark,.theme-dark,[data-theme="dark"],[data-reading-theme="dark"]) [data-live-lesson-run] :is(div,strong,p,span,label,small,li,summary,dt,dd,h1,h2,h3,h4):not([role="progressbar"]):not([role="progressbar"] *){color:#f1f5f9 !important}' +
    'html:is(.dark,.theme-dark,[data-theme="dark"],[data-reading-theme="dark"]) [data-live-lesson-run] :is(input,select,textarea){background-color:#0f172a !important;color:#f8fafc !important;border-color:#64748b !important}' +
    'html:is(.dark,.theme-dark,[data-theme="dark"],[data-reading-theme="dark"]) [data-live-lesson-run] button{background-color:#1e293b !important;color:#f1f5f9 !important;border-color:#64748b !important}' +
    'html:is(.dark,.theme-dark,[data-theme="dark"],[data-reading-theme="dark"]) :is([data-live-lesson-run],[data-lesson-walkthrough-bar="true"]) button:is(:disabled,[aria-disabled="true"]){opacity:.55 !important;cursor:not-allowed !important;border-color:#475569 !important}' +
    'html:is(.dark,.theme-dark,[data-theme="dark"],[data-reading-theme="dark"]) [data-live-lesson-run] button[aria-pressed="true"]{background-color:#4338ca !important;color:#ffffff !important;border-color:#818cf8 !important}' +
    'html:is(.dark,.theme-dark,[data-theme="dark"],[data-reading-theme="dark"]) [data-live-lesson-run] [role="progressbar"]{background-color:#334155 !important}' +
    'html:is(.dark,.theme-dark,[data-theme="dark"],[data-reading-theme="dark"]) [data-live-lesson-run] [role="progressbar"] > span{background-color:#60a5fa !important}' +
    'html:is(.dark,.theme-dark,[data-theme="dark"],[data-reading-theme="dark"]) [data-lesson-walkthrough-bar="true"]{background-color:#0f172a !important;border-color:#475569 !important;color:#f8fafc !important}' +
    'html:is(.dark,.theme-dark,[data-theme="dark"],[data-reading-theme="dark"]) [data-lesson-walkthrough-bar="true"] :is(.bg-amber-300,.bg-amber-400){background-color:#fcd34d !important;color:#1e1b4b !important}' +
    'html:is(.dark,.theme-dark,[data-theme="dark"],[data-reading-theme="dark"]) [data-lesson-walkthrough-bar="true"] .bg-emerald-400{background-color:#34d399 !important;color:#052e16 !important}' +
    'html:is(.dark,.theme-dark,[data-theme="dark"],[data-reading-theme="dark"]) [data-lesson-walkthrough-bar="true"] :is(input,select,textarea){background-color:#1e293b !important;color:#f8fafc !important;border-color:#64748b !important}' +
    'html:is(.dark,.theme-dark,[data-theme="dark"],[data-reading-theme="dark"]) :is([data-live-lesson-run],[data-lesson-walkthrough-bar="true"]) :focus-visible{outline:3px solid #93c5fd !important;outline-offset:2px !important}' +
    /* High Contrast parity */
    ':is(.theme-contrast,[data-theme="contrast"],[data-reading-theme="highContrast"]) :is([data-live-lesson-run],[data-lesson-walkthrough-bar="true"]){background:#000000 !important;color:#ffffff !important;border:2px solid #fbbf24 !important;box-shadow:none !important}' +
    ':is(.theme-contrast,[data-theme="contrast"],[data-reading-theme="highContrast"]) :is([data-live-lesson-run],[data-lesson-walkthrough-bar="true"]) :is(section,article,details,div[style*="border"],div[style*="background"],input,select,textarea,button:where(:not(:disabled):not([aria-disabled="true"]))):not([role="progressbar"]):not([data-group-color-dot="true"]){background:#000000 !important;color:#ffffff !important;border:2px solid #fbbf24 !important;box-shadow:none !important}' +
    ':is(.theme-contrast,[data-theme="contrast"],[data-reading-theme="highContrast"]) :is([data-live-lesson-run],[data-lesson-walkthrough-bar="true"]) :is(strong,p,span,label,small,li,summary,dt,dd,h1,h2,h3,h4):not([role="progressbar"] *):not(button[aria-pressed="true"] *):not([data-walkthrough-next="true"] *){color:#ffffff !important}' +
    ':is(.theme-contrast,[data-theme="contrast"],[data-reading-theme="highContrast"]) :is([data-live-lesson-run],[data-lesson-walkthrough-bar="true"]) :is(button[aria-pressed="true"],[data-walkthrough-next="true"]){background:#ffff00 !important;color:#000000 !important;border:2px solid #ffffff !important}' +
    ':is(.theme-contrast,[data-theme="contrast"],[data-reading-theme="highContrast"]) :is([data-live-lesson-run],[data-lesson-walkthrough-bar="true"]) :is(button[aria-pressed="true"],[data-walkthrough-next="true"]) *{color:#000000 !important}' +
    ':is(.theme-contrast,[data-theme="contrast"],[data-reading-theme="highContrast"]) [data-live-lesson-run] [role="progressbar"]{background:#000000 !important;border:1px solid #fbbf24 !important}' +
    ':is(.theme-contrast,[data-theme="contrast"],[data-reading-theme="highContrast"]) [data-live-lesson-run] [role="progressbar"] > span{background:#ffff00 !important}' +
    ':is(.theme-contrast,[data-theme="contrast"],[data-reading-theme="highContrast"]) :is([data-live-lesson-run],[data-lesson-walkthrough-bar="true"]) button:hover:not(:disabled):not([aria-disabled="true"]){background:#ffff00 !important;color:#000000 !important;border-color:#ffffff !important}' +
    ':is(.theme-contrast,[data-theme="contrast"],[data-reading-theme="highContrast"]) :is([data-live-lesson-run],[data-lesson-walkthrough-bar="true"]) button:hover:not(:disabled):not([aria-disabled="true"]) *{color:#000000 !important}' +
    ':is(.theme-contrast,[data-theme="contrast"],[data-reading-theme="highContrast"]) :is([data-live-lesson-run],[data-lesson-walkthrough-bar="true"]) button:is(:disabled,[aria-disabled="true"]),:is(.theme-contrast,[data-theme="contrast"],[data-reading-theme="highContrast"]) :is([data-live-lesson-run],[data-lesson-walkthrough-bar="true"]) button:is(:disabled,[aria-disabled="true"]):hover{background:#000000 !important;color:#cbd5e1 !important;border:2px dashed #9ca3af !important;opacity:.75 !important;cursor:not-allowed !important}' +
    ':is(.theme-contrast,[data-theme="contrast"],[data-reading-theme="highContrast"]) :is([data-live-lesson-run],[data-lesson-walkthrough-bar="true"]) button:is(:disabled,[aria-disabled="true"]) *{color:#cbd5e1 !important}' +
':is(.theme-contrast,[data-theme="contrast"],[data-reading-theme="highContrast"]) :is([data-live-lesson-run],[data-lesson-walkthrough-bar="true"]) :focus-visible{outline:3px solid #ffff00 !important;outline-offset:2px !important}' +
    '@media (prefers-contrast: more){:root:not([data-theme="light"]):not([data-theme="warm"]):not([data-theme="sepia"]):not([data-theme="dim"]):not([data-reading-theme="default"]):not([data-reading-theme="warm"]):not([data-reading-theme="sepia"]):not([data-reading-theme="dim"]) :is([data-live-lesson-run],[data-lesson-walkthrough-bar="true"]){background:#000000 !important;color:#ffffff !important;border:2px solid #fbbf24 !important;box-shadow:none !important}}';
  document.head.appendChild(style);
}
try { _ensureLiveLessonRunA11yCss(); } catch (_) {}

function LiveLessonRunPanel(props) { if (props && typeof props.t === 'function') _alloW2PropT = props.t; 
  if (typeof React.useEffect === 'function') {
    React.useEffect(() => { _ensureLiveLessonRunA11yCss(); }, []);
  } else {
    _ensureLiveLessonRunA11yCss();
  }
  const {
    history,
    getStudentSafeResources,
    currentItemId = null,
    currentResourceId = null,
    sessionMode = 'sync',
    activeUnitLabel = '',
    groups = {},
    roster = {},
    savedGroupPresetCount: propSavedGroupPresetCount = null,
    getTitle = item => item && (item.title || item.type) || 'Resource',
    getIcon = () => null,
    onOpenResource,
    onSendToGroup,
    onSendToStudent,
    onSendToStudents,
    onReleaseStudentResources,
    activitySnapshots = [],
    onOpenActivity,
    presenterCuesByResourceId = {},
    onChangePresenterCue,
    onLaunchPreparedInteraction,
    onStartWalkthrough,
    wordSoundsLivePace = null,
    onOpenWordSounds,
    onReleaseWordSoundsLivePace,
    preparationOnly = false,
    now = Date.now(),
    signalFreshMs = LIVE_ATTENTION_SIGNAL_FRESH_MS,
    t = key => key,
  } = props || {};

  const [selectedStepId, setSelectedStepId] = React.useState(null);
  const [audienceKey, setAudienceKey] = React.useState('class');
  const [companionMode, setCompanionMode] = React.useState(false);
  const [attentionSelectedUids, setAttentionSelectedUids] = React.useState([]);
  const [companionSelection, setCompanionSelection] = React.useState({
    activityId: '',
    byStatus: {},
  });
  const [attentionSending, setAttentionSending] = React.useState(false);
  const [attentionSendingUid, setAttentionSendingUid] = React.useState(null);
  const [attentionSendStatus, setAttentionSendStatus] = React.useState('');
  const [attentionReleasing, setAttentionReleasing] = React.useState(false);
  const [attentionReleaseStatus, setAttentionReleaseStatus] = React.useState('');
  const [debriefSendingId, setDebriefSendingId] = React.useState('');
  const [debriefSendStatus, setDebriefSendStatus] = React.useState('');
  const steps = React.useMemo(
    () => buildLiveLessonSteps(history, getStudentSafeResources),
    [history, getStudentSafeResources]
  );
  const liveRunReadiness = React.useMemo(
    () => buildLiveLessonReadiness(
      steps,
      presenterCuesByResourceId,
      (Array.isArray(history) ? history : []).filter(item => item && item.id && item.type).length
    ),
    [steps, presenterCuesByResourceId, history]
  );
  const liveRunReadinessTone = ({
    ready: { border: '#86efac', background: '#f0fdf4', text: '#166534' },
    review: { border: '#fcd34d', background: '#fffbeb', text: '#854d0e' },
    needs_attention: { border: '#fca5a5', background: '#fef2f2', text: '#991b1b' },
  })[liveRunReadiness.status];
  const [readinessState, setReadinessState] = React.useState(() => ({
    status: liveRunReadiness.status,
    open: liveRunReadiness.status !== 'ready',
  }));
  const readinessOpen = readinessState.status === liveRunReadiness.status
    ? readinessState.open
    : (liveRunReadiness.status !== 'ready');
  const setReadinessOpen = nextOpen => setReadinessState({ status: liveRunReadiness.status, open: !!nextOpen });
  const [stepFilter, setStepFilter] = React.useState('');
  const audiences = React.useMemo(
    () => buildLiveLessonAudiences(groups, roster, {
      classLabel: t('live_lesson.whole_class') || 'Whole class',
      groupLabel: t('common.group') || 'Group',
      studentLabel: t('live_dock.student') || 'Student',
      readyOnlyLabel: _alloW2T("live_lesson.ui.ready_only", "Everyone except needing time"),
      needsTimeLabel: _alloW2T("live_lesson.ui.needs_more_time_only", "Only students needing more time"),
    }),
    [groups, roster, t]
  );
  const currentIndex = resolveLiveLessonIndex(steps, currentItemId, currentResourceId);
  const selectedIndex = selectedStepId
    ? steps.findIndex(item => item.id === selectedStepId)
    : -1;
  const focusIndex = selectedIndex >= 0
    ? selectedIndex
    : (currentIndex >= 0 ? currentIndex : 0);
  const focusItem = steps[focusIndex] || null;
  const previousIndex = adjacentLiveLessonIndex(steps.length, focusIndex, 'previous');
  const nextIndex = adjacentLiveLessonIndex(steps.length, focusIndex, 'next');
  const selectedAudience = resolveLiveLessonAudience(audiences, audienceKey);
  const groupAudiences = audiences.filter(audience => audience.kind === 'group');
  const savedGroupPresetCount = _resolveLiveLessonGroupPresetCount(propSavedGroupPresetCount);
  const effectiveAudienceKey = selectedAudience ? selectedAudience.key : 'class';
  const delivery = summarizeLiveLessonDelivery(
    focusItem && focusItem.id,
    selectedAudience,
    roster
  );
  const teacherPaced = sessionMode === 'sync';
  const focusIsCurrent = currentIndex >= 0 && focusIndex === currentIndex;
  const presenterCue = normalizeLivePresenterCue(
    focusItem && presenterCuesByResourceId && Object.prototype.hasOwnProperty.call(presenterCuesByResourceId, focusItem.id)
      ? presenterCuesByResourceId[focusItem.id]
      : null
  );
  const hasPresenterCue = LIVE_PRESENTER_CUE_FIELDS.some(field => presenterCue[field].trim());
  const preparedCheckpoint = presenterCue.checkpoint;
  const hasPreparedCheckpoint = !!preparedCheckpoint.kind;
  const preparedCheckpointLaunchBlocked = preparedCheckpoint.kind === 'live_quiz'
    && (!focusItem || focusItem.type !== 'quiz');
  const currentCheckpointLabel = ({
    quick_check: 'Quick check',
    word_cloud: 'Word cloud',
    open_response: 'Open response',
    feedback_response: 'Feedback response',
    sketch_response: 'Sketch Response',
    live_quiz: 'Live quiz',
  })[preparedCheckpoint.kind] || '';
  const stepProgressPercent = steps.length > 0
    ? Math.min(100, Math.max(0, Math.round(((focusIndex + 1) / steps.length) * 100)))
    : 0;
  const deliveryPercent = delivery.total > 0
    ? Math.min(100, Math.max(0, Math.round((delivery.viewing / delivery.total) * 100)))
    : 0;
  const normalizedStepFilter = steps.length >= 6 ? String(stepFilter || '').trim().toLowerCase() : '';
  const filteredStepOptions = React.useMemo(() => {
    const indexed = steps.map((item, index) => ({ item, index }));
    if (!normalizedStepFilter) return indexed;
    const matches = indexed.filter(({ item, index }) => {
      const label = `${index + 1}. ${String(getTitle(item) || item.type || '')}`.toLowerCase();
      return label.includes(normalizedStepFilter);
    });
    if (focusItem && !matches.some(entry => entry.item.id === focusItem.id)) {
      const currentEntry = indexed.find(entry => entry.item.id === focusItem.id);
      if (currentEntry) return [currentEntry, ...matches];
    }
    return matches;
  }, [steps, normalizedStepFilter, getTitle, focusItem]);
  const nextItem = nextIndex >= 0 ? steps[nextIndex] : null;
  const nextPresenterCue = normalizeLivePresenterCue(
    nextItem && presenterCuesByResourceId && Object.prototype.hasOwnProperty.call(presenterCuesByResourceId, nextItem.id)
      ? presenterCuesByResourceId[nextItem.id]
      : null
  );
  const nextHasPresenterCue = LIVE_PRESENTER_CUE_FIELDS.some(
    field => nextPresenterCue[field].trim()
  );
  const nextCheckpointLabel = ({
    quick_check: 'Quick check',
    word_cloud: 'Word cloud',
    open_response: 'Open response',
    feedback_response: 'Feedback response',
    sketch_response: 'Sketch Response',
    live_quiz: 'Live quiz',
  })[nextPresenterCue.checkpoint.kind] || '';
  const nextItemTitle = nextItem
    ? String(getTitle(nextItem) || nextItem.type || 'Next step').trim().slice(0, 96)
    : '';
  const preparedCheckpointPromptPlaceholder = ({
    quick_check: 'How is this landing for you right now?',
    word_cloud: 'What word or short phrase best captures your thinking?',
    open_response: 'What is your strongest response to this lesson step?',
    feedback_response: 'Explain your thinking using evidence from the lesson.',
    sketch_response: 'Draw a model that shows your understanding of this lesson step.',
  })[preparedCheckpoint.kind] || '';
  const updatePresenterCue = (field, value) => {
    if (!focusItem || typeof onChangePresenterCue !== 'function') return;
    onChangePresenterCue(focusItem.id, { [field]: value });
  };
  const clearPresenterCue = () => {
    if (!focusItem || typeof onChangePresenterCue !== 'function') return;
    onChangePresenterCue(focusItem.id, { sayAsk: '', lookFor: '', nextMove: '' });
  };
  const updatePreparedCheckpoint = patch => {
    if (!focusItem || typeof onChangePresenterCue !== 'function') return;
    onChangePresenterCue(focusItem.id, {
      checkpoint: normalizeLivePreparedCheckpoint({ ...preparedCheckpoint, ...(patch || {}) }),
    });
  };
  const clearPreparedCheckpoint = () => updatePreparedCheckpoint({ kind: '', prompt: '', criteria: '' });
  const launchPreparedCheckpoint = () => {
    if (!focusItem
      || !hasPreparedCheckpoint
      || preparedCheckpointLaunchBlocked
      || typeof onLaunchPreparedInteraction !== 'function') return;
    onLaunchPreparedInteraction(preparedCheckpoint, focusItem, selectedAudience);
  };

  const activityPulse = selectLiveActivityPulse(activitySnapshots);
  const companionActive = !preparationOnly && companionMode;
  const companionModel = React.useMemo(
    () => buildLiveCompanionModel({ activitySnapshots, roster }),
    [activitySnapshots, roster]
  );
  const fullAttentionQueue = React.useMemo(() => buildLiveAttentionQueue({
    roster,
    groups,
    activitySnapshots,
    currentResourceId,
    sessionMode,
    now,
    signalFreshMs,
    limit: 250,
  }), [roster, groups, activitySnapshots, currentResourceId, sessionMode, now, signalFreshMs]);
  const attentionQueue = React.useMemo(() => fullAttentionQueue.slice(0, 12), [fullAttentionQueue]);
  const attentionOverflowCount = Math.max(0, fullAttentionQueue.length - attentionQueue.length);
  const attentionCohorts = React.useMemo(
    () => buildLiveAttentionCohorts(attentionQueue, roster, groups, 6),
    [attentionQueue, roster, groups]
  );
  const attentionResourceTitle = focusItem
    ? boundedLiveActivityText(getTitle(focusItem), 96) || 'Selected lesson step'
    : '';
  const activityTimeline = React.useMemo(
    () => buildLiveActivityTimeline(activitySnapshots, 8),
    [activitySnapshots]
  );
  const classDebrief = React.useMemo(
    () => buildLiveClassDebrief({ activitySnapshots }, 8),
    [activitySnapshots]
  );
  const attentionUidSet = new Set(attentionQueue.map(item => item.uid));
  const validAttentionSelectedUids = attentionSelectedUids.filter(uid => attentionUidSet.has(uid));
  const currentCompanionActivityId = boundedLiveActivityText(
    companionModel.activity && companionModel.activity.activityId,
    128
  );
  const validCompanionSelectedUids = companionActive
    && currentCompanionActivityId
    && companionSelection.activityId === currentCompanionActivityId
    ? companionModel.statusCohorts.flatMap(cohort => {
      const currentUidSet = new Set(cohort.uids);
      const selectedForStatus = Array.isArray(companionSelection.byStatus?.[cohort.status])
        ? companionSelection.byStatus[cohort.status]
        : [];
      return selectedForStatus.filter(uid => currentUidSet.has(uid));
    })
    : [];
  const validSelectedUids = Array.from(new Set(
    validAttentionSelectedUids.concat(validCompanionSelectedUids)
  )).slice(0, companionActive ? 250 : 12);
  const acknowledgedResourceOverrideUids = React.useMemo(
    () => buildAcknowledgedLiveResourceOverrides(roster, 25),
    [roster]
  );

  const toggleAttentionSelection = uid => {
    if (!attentionUidSet.has(uid)) return;
    setAttentionSendStatus('');
    setAttentionSelectedUids(current => current.includes(uid)
      ? current.filter(item => item !== uid)
      : current.concat([uid]).slice(0, 12));
  };

  const toggleAttentionCohort = cohort => {
    const cohortUids = Array.from(new Set(
      (cohort && Array.isArray(cohort.uids) ? cohort.uids : [])
        .filter(uid => attentionUidSet.has(uid))
    )).slice(0, 12);
    if (cohortUids.length === 0) return;
    setAttentionSendStatus('');
    setAttentionSelectedUids(current => {
      const allSelected = cohortUids.every(uid => current.includes(uid));
      if (allSelected) return current.filter(uid => !cohortUids.includes(uid));
      return Array.from(new Set(current.concat(cohortUids))).slice(0, 12);
    });
  };

  const toggleCompanionStatusCohort = cohort => {
    const activityId = currentCompanionActivityId;
    const status = cohort && Object.prototype.hasOwnProperty.call(LIVE_COMPANION_STATUS_LABELS, cohort.status)
      ? cohort.status
      : '';
    const cohortUids = Array.from(new Set(
      cohort && Array.isArray(cohort.uids) ? cohort.uids : []
    )).slice(0, 250);
    if (!activityId || !status || cohortUids.length === 0) return;
    setAttentionSendStatus('');
    setCompanionSelection(current => {
      const byStatus = current.activityId === activityId
        && current.byStatus
        && typeof current.byStatus === 'object'
        ? { ...current.byStatus }
        : {};
      const existing = Array.isArray(byStatus[status])
        ? byStatus[status]
        : [];
      const allSelected = cohortUids.every(uid => existing.includes(uid));
      if (allSelected) {
        delete byStatus[status];
      } else {
        byStatus[status] = cohortUids;
      }
      return { activityId, byStatus };
    });
  };

  const anySendBusy = Boolean(debriefSendingId || attentionSending || attentionReleasing || attentionSendingUid);

  const sendDebriefFinding = async finding => {
    if (!finding || !focusItem || anySendBusy) return;
    const currentUids = Array.from(new Set(
      (Array.isArray(finding.uids) ? finding.uids : [])
        .filter(uid => Object.prototype.hasOwnProperty.call(roster, uid))
    )).slice(0, 250);
    if (currentUids.length === 0) {
      setDebriefSendStatus('Those students are no longer connected. Use the saved finding to plan the next lesson.');
      return;
    }
    setDebriefSendingId(finding.id);
    setDebriefSendStatus('');
    try {
      if (typeof onSendToStudents === 'function') {
        const result = await onSendToStudents(currentUids, focusItem);
        if (result && result.pendingConfirmation) {
          setDebriefSendStatus('Confirm the audio readiness prompt to send ' + attentionResourceTitle + '.');
          return;
        }
        const sent = result && Number.isFinite(Number(result.sent)) ? Number(result.sent) : currentUids.length;
        const failed = result && Number.isFinite(Number(result.failed)) ? Number(result.failed) : 0;
        const disconnected = Math.max(0, currentUids.length - sent - failed);
        setDebriefSendStatus(disconnected > 0
          ? sent + ' assigned; ' + disconnected + ' no longer connected' + (failed ? '; ' + failed + ' could not be assigned.' : '.')
          : failed > 0
            ? sent + ' assigned; ' + failed + ' could not be assigned.'
            : 'Assigned ' + attentionResourceTitle + ' to ' + sent + ' student' + (sent === 1 ? '' : 's') + '.');
      } else if (typeof onSendToStudent === 'function') {
        await Promise.all(currentUids.map(uid => onSendToStudent(uid, focusItem)));
        setDebriefSendStatus('Assigned ' + attentionResourceTitle + ' to ' + currentUids.length + ' student' + (currentUids.length === 1 ? '' : 's') + '.');
      }
    } catch (error) {
      setDebriefSendStatus('Could not assign that follow-up resource. Please try again.');
    } finally {
      setDebriefSendingId('');
    }
  };

  const canDownloadDebriefHtml = typeof Blob !== 'undefined'
    && typeof URL !== 'undefined'
    && typeof URL.createObjectURL === 'function'
    && typeof document !== 'undefined'
    && Boolean(document.body);
  const canCopyDebriefText = typeof navigator !== 'undefined'
    && Boolean(navigator.clipboard && typeof navigator.clipboard.writeText === 'function');

  const downloadClassDebriefHtml = () => {
    if (!canDownloadDebriefHtml || classDebrief.length === 0) return;
    try {
      const html = buildLiveClassDebriefHtml(classDebrief, {
        unitLabel: activeUnitLabel,
        stepCount: steps.length,
      });
      const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'alloflow_live_class_debrief_' + new Date().toISOString().slice(0, 10) + '.html';
      document.body.appendChild(a);
      a.click();
      if (a.parentNode) a.parentNode.removeChild(a);
      setTimeout(() => {
        try { if (typeof URL.revokeObjectURL === 'function') URL.revokeObjectURL(url); } catch (_) {}
      }, 1000);
      setDebriefSendStatus(t('live_lesson.debrief_saved_html') || 'Saved privacy-safe class debrief HTML.');
    } catch (_) {
      setDebriefSendStatus(t('live_lesson.debrief_save_failed') || 'Could not save the class debrief HTML.');
    }
  };

  const copyClassDebriefText = async () => {
    if (!canCopyDebriefText || classDebrief.length === 0) return;
    try {
      const text = buildLiveClassDebriefText(classDebrief, {
        unitLabel: activeUnitLabel,
        stepCount: steps.length,
      });
      let copied = false;
      if (typeof window !== 'undefined' && typeof window.alloCopyText === 'function') {
        copied = !!(await window.alloCopyText(text));
      } else {
        try {
          if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
            await navigator.clipboard.writeText(text);
            copied = true;
          }
        } catch (_) {}
        if (!copied && typeof document !== 'undefined' && document.body) {
          const ta = document.createElement('textarea');
          ta.value = text;
          ta.setAttribute('readonly', '');
          ta.setAttribute('aria-hidden', 'true');
          ta.tabIndex = -1;
          ta.style.cssText = 'position:fixed;left:-9999px;top:0';
          document.body.appendChild(ta);
          ta.select();
          copied = !!(typeof document.execCommand === 'function' && document.execCommand('copy'));
          document.body.removeChild(ta);
        }
      }
      if (copied) {
        setDebriefSendStatus(t('live_lesson.debrief_copied') || 'Copied privacy-safe class debrief summary.');
      } else {
        setDebriefSendStatus(t('live_lesson.debrief_copy_failed') || 'Could not copy the class debrief summary.');
      }
    } catch (_) {
      setDebriefSendStatus(t('live_lesson.debrief_copy_failed') || 'Could not copy the class debrief summary.');
    }
  };

  const sendAttentionSelection = async () => {
    const selectedUids = validSelectedUids;
    if (!focusItem || anySendBusy) return;
    if (selectedUids.length === 0) {
      const hasStoredCompanionSelection = Object.values(companionSelection.byStatus || {})
        .some(uids => Array.isArray(uids) && uids.length > 0);
      if (attentionSelectedUids.length > 0 || hasStoredCompanionSelection) {
        setAttentionSelectedUids([]);
        setCompanionSelection({ activityId: '', byStatus: {} });
        setAttentionSendStatus('The selected students are no longer connected. Select a current cohort and try again.');
      }
      return;
    }
    setAttentionSending(true);
    setAttentionSendStatus('');
    try {
      if (typeof onSendToStudents === 'function') {
        const result = await onSendToStudents(selectedUids, focusItem);
        if (result && result.pendingConfirmation) {
          setAttentionSendStatus('Confirm the audio readiness prompt to send ' + attentionResourceTitle + '.');
          return;
        }
        const sent = result && Number.isFinite(Number(result.sent))
          ? Number(result.sent)
          : selectedUids.length;
        const failed = result && Number.isFinite(Number(result.failed)) ? Number(result.failed) : 0;
        const noLongerConnected = Math.max(0, selectedUids.length - sent - failed);
        if (sent === 0 && failed === 0 && noLongerConnected > 0) {
          setAttentionSendStatus('The selected students are no longer connected. Select a current cohort and try again.');
        } else if (noLongerConnected > 0) {
          setAttentionSendStatus(`${sent} assigned; ${noLongerConnected} no longer connected${failed > 0 ? `; ${failed} could not be assigned` : ''}.`);
        } else {
          setAttentionSendStatus(failed > 0
            ? `${sent} assigned; ${failed} could not be assigned.`
            : `Assigned to ${sent} student${sent === 1 ? '' : 's'}.`);
        }
      } else if (typeof onSendToStudent === 'function') {
        await Promise.all(selectedUids.map(uid => onSendToStudent(uid, focusItem)));
        setAttentionSendStatus(`Assigned to ${selectedUids.length} student${selectedUids.length === 1 ? '' : 's'}.`);
      }
      setAttentionSelectedUids([]);
      setCompanionSelection({ activityId: '', byStatus: {} });
    } catch (error) {
      setAttentionSendStatus('Could not assign that resource. Please try again.');
    } finally {
      setAttentionSending(false);
    }
  };

  const sendAttentionStudent = async uid => {
    if (!focusItem
      || !uid
      || anySendBusy
      || typeof onSendToStudent !== 'function') return;
    const entry = roster[uid] && typeof roster[uid] === 'object' ? roster[uid] : {};
    const name = String(entry.name || 'Student');
    setAttentionSendingUid(uid);
    setAttentionSendStatus('');
    try {
      const result = await onSendToStudent(uid, focusItem);
      if (result && result.pendingConfirmation) {
        setAttentionSendStatus(`Confirm audio readiness before assigning ${attentionResourceTitle || 'that resource'} to ${name}.`);
        return;
      }
      const failed = result && Number.isFinite(Number(result.failed)) ? Number(result.failed) : 0;
      setAttentionSendStatus(failed > 0
        ? `Could not assign ${attentionResourceTitle || 'that resource'} to ${name}. Please try again.`
        : `Assigned ${attentionResourceTitle || 'the selected resource'} to ${name}.`);
    } catch (error) {
      setAttentionSendStatus(`Could not assign ${attentionResourceTitle || 'that resource'} to ${name}. Please try again.`);
    } finally {
      setAttentionSendingUid(null);
    }
  };

  const releaseAcknowledgedResources = async () => {
    if (acknowledgedResourceOverrideUids.length === 0
      || anySendBusy
      || typeof onReleaseStudentResources !== 'function') return;
    setAttentionReleasing(true);
    setAttentionReleaseStatus('');
    try {
      const result = await onReleaseStudentResources(acknowledgedResourceOverrideUids);
      const released = result && Number.isFinite(Number(result.released))
        ? Number(result.released)
        : acknowledgedResourceOverrideUids.length;
      const failed = result && Number.isFinite(Number(result.failed)) ? Number(result.failed) : 0;
      setAttentionReleaseStatus(failed > 0
        ? `${released} released; ${failed} could not be released.`
        : `Released ${released} opened individual support${released === 1 ? '' : 's'}.`);
    } catch (error) {
      setAttentionReleaseStatus('Could not release opened supports. Please try again.');
    } finally {
      setAttentionReleasing(false);
    }
  };

  const selectAt = index => {
    const item = steps[index];
    if (item) setSelectedStepId(item.id);
  };

  const deliverFocused = () => {
    if (!focusItem || !selectedAudience) return;
    if (selectedAudience.kind === 'ready-only' || selectedAudience.kind === 'needs-time') {
      const targetUids = (Array.isArray(selectedAudience.uids) ? selectedAudience.uids : [])
        .filter(uid => Object.prototype.hasOwnProperty.call(roster, uid));
      if (targetUids.length === 0) return;
      if (typeof onSendToStudents === 'function') {
        onSendToStudents(targetUids, focusItem);
      } else if (typeof onSendToStudent === 'function') {
        targetUids.forEach(uid => onSendToStudent(uid, focusItem));
      }
      return;
    }
    if (selectedAudience.kind === 'group') {
      if (typeof onSendToGroup === 'function') onSendToGroup(selectedAudience.id, focusItem);
      return;
    }
    if (selectedAudience.kind === 'student') {
      if (typeof onSendToStudent === 'function') onSendToStudent(selectedAudience.id, focusItem);
      return;
    }
    if (typeof onOpenResource === 'function') onOpenResource(focusItem);
  };

  const actionAvailable = !!focusItem && !!selectedAudience && (
    (selectedAudience.kind === 'class' && typeof onOpenResource === 'function')
    || ((selectedAudience.kind === 'ready-only' || selectedAudience.kind === 'needs-time')
      && selectedAudience.memberCount > 0
      && (typeof onSendToStudents === 'function' || typeof onSendToStudent === 'function'))
    || (selectedAudience.kind === 'group' && typeof onSendToGroup === 'function')
    || (selectedAudience.kind === 'student' && typeof onSendToStudent === 'function')
  );
  const actionLabel = selectedAudience && selectedAudience.kind === 'ready-only'
    ? _alloW2T("live_lesson.ui.send_ready_only", "Send to ready students ({count})", { count: selectedAudience.memberCount })
    : selectedAudience && selectedAudience.kind === 'needs-time'
      ? _alloW2T("live_lesson.ui.send_needs_time", "Send to students needing time ({count})", { count: selectedAudience.memberCount })
      : selectedAudience && selectedAudience.kind === 'group'
        ? (t('live_lesson.send_group') || 'Send to group')
        : selectedAudience && selectedAudience.kind === 'student'
          ? (t('live_lesson.send_student') || 'Send to student')
          : teacherPaced
            ? (t('live_lesson.present_class') || 'Present to class')
            : (t('live_lesson.open_teacher') || 'Open on teacher screen');

  const buttonBase = {
    minHeight: 44,
    minWidth: 44,
    borderRadius: 8,
    border: '1px solid #cbd5e1',
    background: 'white',
    color: '#0f172a',
    padding: '0.4rem 0.55rem',
    fontFamily: 'inherit',
    fontSize: '0.72rem',
    fontWeight: 800,
    cursor: 'pointer',
  };
  const disabledButton = {
    ...buttonBase,
    color: '#64748b',
    background: '#f8fafc',
    cursor: 'not-allowed',
  };

  return (
    <section
      data-live-lesson-run=""
      data-help-key="live_lesson_run_panel"
      onKeyDown={(event) => {
        if (event.key !== 'Escape' || event.defaultPrevented || event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey) return;
        const activeEl = document.activeElement;
        try { if (activeEl && activeEl.tagName === 'SELECT' && typeof activeEl.matches === 'function' && activeEl.matches(':open')) return; } catch (_) {}
        const openDetails = (activeEl && typeof activeEl.closest === 'function' && activeEl.closest('details[open]'))
          || (event.target && typeof event.target.closest === 'function' && event.target.closest('details[open]'));
        if (openDetails && event.currentTarget.contains(openDetails)) {
          event.preventDefault();
          event.stopPropagation();
          if (event.nativeEvent && typeof event.nativeEvent.stopPropagation === 'function') event.nativeEvent.stopPropagation();
          openDetails.open = false;
          try { openDetails.querySelector(':scope > summary')?.focus(); } catch (_) {}
        }
      }}
      aria-label={preparationOnly
        ? _alloW2T("live_lesson.ui.prepare_live_run", "Prepare live run")
        : companionActive
          ? (t('live_lesson.companion_title') || 'Live moderation companion')
          : (t('live_lesson.title') || 'Lesson path')}
      data-live-companion-mode={companionActive ? 'focused' : 'off'}
      style={{
        padding: '0.55rem',
        border: '1px solid #bfdbfe',
        borderRadius: 10,
        background: '#eff6ff',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <span aria-hidden="true">▶</span>
        <strong style={{ color: '#1e3a8a', fontSize: '0.78rem' }}>
          {preparationOnly
            ? _alloW2T("live_lesson.ui.prepare_live_run", "Prepare live run")
            : companionActive
              ? (t('live_lesson.companion_title') || 'Live companion')
              : (t('live_lesson.title') || 'Lesson path')}
        </strong>
        {!preparationOnly && (
          <button
            type="button"
            data-help-key="live_lesson_companion_toggle"
            aria-pressed={companionActive}
            onClick={() => {
              setAttentionSelectedUids([]);
              setCompanionSelection({ activityId: '', byStatus: {} });
              setAttentionSendStatus('');
              setCompanionMode(current => !current);
            }}
            style={{
              marginInlineStart: 'auto',
              minHeight: 44,
              minWidth: 44,
              border: '1px solid #818cf8',
              borderRadius: 7,
              background: companionActive ? '#4338ca' : '#eef2ff',
              color: companionActive ? 'white' : '#3730a3',
              padding: '0.25rem 0.45rem',
              fontFamily: 'inherit',
              fontSize: '0.75rem',
              fontWeight: 900,
              cursor: 'pointer',
            }}
          >
            {companionActive
              ? (t('live_lesson.return_lesson_path') || 'Lesson path')
              : (t('live_lesson.open_companion') || 'Companion')}
          </button>
        )}
        <span
          style={{
            marginInlineStart: preparationOnly ? 'auto' : 0,
            color: '#1d4ed8',
            fontSize: '0.75rem',
            fontWeight: 800,
          }}
        >
          {steps.length
            ? `${focusIndex + 1} / ${steps.length}`
            : `0 ${t('live_lesson.steps') || 'steps'}`}
        </span>
      </div>

      {activeUnitLabel && !companionActive && (
        <div
          title={activeUnitLabel}
          style={{
            marginTop: 3,
            color: '#475569',
            fontSize: '0.75rem',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          {t('live_lesson.order_source') || 'History order'}: {activeUnitLabel}
        </div>
      )}

      {!companionActive && steps.length > 0 && (
        <div data-live-lesson-progress="" style={{ marginTop: 6 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 4, fontSize: '0.75rem', color: '#1e3a8a', fontWeight: 800 }}>
            <span>
              {t('live_lesson.step_progress') || 'Step'} {focusIndex + 1} {t('common.of') || 'of'} {steps.length} · {stepProgressPercent}%
            </span>
            {(liveRunReadiness.presenterCueCount > 0 || liveRunReadiness.preparedCount > 0) && (
              <span style={{ color: '#475569', fontWeight: 700 }}>
                {liveRunReadiness.presenterCueCount > 0 ? `${liveRunReadiness.presenterCueCount} cue${liveRunReadiness.presenterCueCount === 1 ? '' : 's'}` : ''}
                {liveRunReadiness.presenterCueCount > 0 && liveRunReadiness.preparedCount > 0 ? ' · ' : ''}
                {liveRunReadiness.preparedCount > 0 ? `${liveRunReadiness.preparedCount} checkpoint${liveRunReadiness.preparedCount === 1 ? '' : 's'}` : ''}
              </span>
            )}
          </div>
          <div
            role="progressbar"
            aria-label={t('live_lesson.progress_aria') || 'Lesson path progress'}
            aria-valuemin={1}
            aria-valuemax={steps.length}
            aria-valuenow={focusIndex + 1}
            style={{
              height: 6,
              marginTop: 3,
              overflow: 'hidden',
              borderRadius: 999,
              background: '#dbeafe',
            }}
          >
            <span
              style={{
                display: 'block',
                height: '100%',
                width: `${stepProgressPercent}%`,
                background: '#2563eb',
              }}
            />
          </div>
        </div>
      )}

      {companionActive && (
        <section
          data-live-companion-focus="status-only"
          aria-label={t('live_lesson.companion_focus') || 'Companion moderation focus'}
          style={{
            marginTop: 7,
            padding: '0.5rem',
            border: '1px solid #818cf8',
            borderRadius: 9,
            background: '#eef2ff',
          }}
        >
          <strong style={{ display: 'block', color: '#312e81', fontSize: '0.75rem' }}>
            {t('live_lesson.companion_focus') || 'Focused moderation'}
          </strong>
          <p style={{ margin: '0.2rem 0 0', color: '#4338ca', fontSize: '0.75rem', lineHeight: 1.35 }}>
            {t('live_lesson.companion_focus_hint') || 'Status cohorts and moderation counts stay here; reviewing responses opens the existing activity owner.'}
          </p>
          {steps.length > 0 && focusItem && (
            <label style={{ display: 'block', marginTop: 5, color: '#312e81', fontSize: '0.75rem', fontWeight: 900 }}>
              {t('live_lesson.follow_up_resource') || 'Follow-up resource'}
              <select
                value={focusItem.id}
                onChange={event => setSelectedStepId(event.target.value)}
                aria-label={t('live_lesson.companion_resource_aria') || 'Choose the resource to send from companion moderation'}
                style={{
                  display: 'block',
                  width: '100%',
                  minHeight: 44,
                  marginTop: 3,
                  border: '1px solid #a5b4fc',
                  borderRadius: 7,
                  background: 'white',
                  color: '#0f172a',
                  padding: '0.3rem',
                  fontFamily: 'inherit',
                  fontSize: '0.75rem',
                }}
              >
                {steps.map((item, index) => (
                  <option key={item.id} value={item.id}>
                    {index + 1}. {getTitle(item)}
                  </option>
                ))}
              </select>
            </label>
          )}
          {!companionModel.activity && (
            <p role="status" style={{ margin: '0.4rem 0 0', color: '#475569', fontSize: '0.75rem' }}>
              {t('live_lesson.companion_waiting') || 'No live activity yet. Start an interaction from the existing Live Session tools.'}
            </p>
          )}
        </section>
      )}

      {!preparationOnly && wordSoundsLivePace && wordSoundsLivePace.active && (
        <div
          data-live-lesson-ws-pace="true"
          role="status"
          aria-live="polite"
          style={{
            marginTop: 7,
            padding: '0.45rem 0.55rem',
            borderRadius: 8,
            border: '1px solid #6ee7b7',
            background: '#ecfdf5',
            color: '#065f46',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 6,
            fontSize: '0.75rem',
            fontWeight: 800,
          }}
        >
          <span>
            <span aria-hidden="true">📡 </span>
            {_alloW2T('live_dock.ws_paced_active', 'Word Sounds Teacher-Paced') + ' · ' + _alloW2T('live_dock.item_label', 'Item') + ' ' + ((Number(wordSoundsLivePace.itemIndex) || 0) + 1) + (Number(wordSoundsLivePace.totalItems) > 0 ? (' / ' + Number(wordSoundsLivePace.totalItems)) : '') + (wordSoundsLivePace.revealed ? (' · ' + _alloW2T('word_sounds.live_pace_revealed_short', 'Revealed')) : '')}
          </span>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
            {typeof onOpenWordSounds === 'function' && (
              <button
                type="button"
                data-live-lesson-ws-pace-open="true"
                onClick={onOpenWordSounds}
                style={{ ...buttonBase, borderColor: '#047857', background: '#047857', color: '#ffffff', fontSize: '0.75rem' }}
              >
                {_alloW2T('live_dock.open_word_sounds', 'Open Word Sounds')}
              </button>
            )}
            {typeof onReleaseWordSoundsLivePace === 'function' && (
              <button
                type="button"
                data-live-lesson-ws-pace-release="true"
                onClick={onReleaseWordSoundsLivePace}
                style={{ ...buttonBase, borderColor: '#047857', background: '#ffffff', color: '#065f46', fontSize: '0.75rem' }}
              >
                {_alloW2T('word_sounds.live_pace_release', 'Release to self-paced')}
              </button>
            )}
          </div>
        </div>
      )}

      {preparationOnly && steps.length > 0 && typeof onStartWalkthrough === 'function' && (
        <button
          type="button"
          data-live-prep-walkthrough=""
          data-help-key="live_lesson_spoken_walkthrough"
          onClick={() => onStartWalkthrough({ source: 'live-lesson-prep', startIndex: focusIndex })}
          style={{
            ...buttonBase,
            width: '100%',
            marginTop: 7,
            borderColor: '#4f46e5',
            background: '#eef2ff',
            color: '#312e81',
          }}
        >
          🎧 {t('live_lesson.spoken_walkthrough') || 'Spoken Walkthrough Preview (Private)'}
        </button>
      )}

      {preparationOnly && (
        <details
          data-live-run-readiness={liveRunReadiness.status}
          data-live-run-readiness-privacy="resource-metadata-only"
          open={readinessOpen}
          onToggle={e => setReadinessOpen(e.currentTarget.open)}
          style={{
            marginTop: 7,
            padding: '0.42rem 0.48rem',
            border: '1px solid ' + liveRunReadinessTone.border,
            borderRadius: 8,
            background: liveRunReadinessTone.background,
          }}
        >
          <summary
            data-help-key="live_lesson_run_readiness"
            aria-label={_alloW2T("live_lesson.ui.run_readiness_steps_and_prepared_interaction", "Run readiness: {v1}. {v2} steps and {v3} prepared interactions.", { v1: liveRunReadiness.label, v2: liveRunReadiness.stepCount, v3: liveRunReadiness.preparedCount })}
            style={{ minHeight: 44, display: 'flex', alignItems: 'center', color: liveRunReadinessTone.text, cursor: 'pointer', fontSize: '0.75rem', fontWeight: 900 }}
          >{_alloW2T("live_lesson.ui.run_readiness", "Run readiness:")} {liveRunReadiness.label}
            {' - '}{liveRunReadiness.stepCount} {_alloW2Plural(liveRunReadiness.stepCount, "live_lesson.ui.step", "step", '', 's')}
            {' - '}{liveRunReadiness.preparedCount} {_alloW2Plural(liveRunReadiness.preparedCount, "live_lesson.ui.interaction", "interaction", '', 's')}
          </summary>
          <div
            role="status"
            aria-live="polite"
            style={{ marginTop: 4, color: liveRunReadinessTone.text, fontSize: '0.75rem', lineHeight: 1.35 }}
          >{_alloW2T("live_lesson.ui.this_local_check_uses_resource_metadata", "This local check uses resource metadata and private preparation cues only. It does not read or write student responses.")}</div>
          <ul
            aria-label={_alloW2T("live_lesson.ui.live_run_readiness_checks", "Live run readiness checks")}
            style={{ display: 'grid', gap: 4, margin: '0.42rem 0 0', padding: 0, listStyle: 'none' }}
          >
            {liveRunReadiness.checks.map(check => (
              <li
                key={check.id}
                data-live-run-readiness-check={check.status}
                style={{ padding: '0.32rem 0.38rem', border: '1px solid rgba(100, 116, 139, 0.24)', borderRadius: 6, background: 'rgba(255, 255, 255, 0.72)', color: '#334155', fontSize: '0.75rem', lineHeight: 1.35 }}
              >
                <strong style={{ color: '#0f172a' }}>
                  {liveLessonReadinessStatusLabel(check.status)}: {check.label}.
                </strong>{' '}
                {check.detail}
              </li>
            ))}
          </ul>
          {liveRunReadiness.issues.length > 0 && (
            <div style={{ marginTop: 5 }}>
              <strong style={{ color: liveRunReadinessTone.text, fontSize: '0.75rem' }}>{_alloW2T("live_lesson.ui.before_class", "Before class")}</strong>
              <ul
                aria-label={_alloW2T("live_lesson.ui.readiness_items_to_review", "Readiness items to review")}
                style={{ display: 'grid', gap: 3, margin: '0.28rem 0 0', paddingInlineStart: '1.05rem', color: liveRunReadinessTone.text, fontSize: '0.75rem', lineHeight: 1.35 }}
              >
                {liveRunReadiness.issues.map((issue, issueIndex) => (
                  <li key={issue.code + ':' + issue.stepIndex + ':' + issueIndex}>
                    <strong>{liveLessonReadinessStatusLabel(issue.status)}:</strong>{' '}
                    {issue.stepIndex >= 0 ? (
                      <button
                        type="button"
                        onClick={() => selectAt(issue.stepIndex)}
                        aria-label={(_alloW2T("live_lesson.ui.review", "Review") + " ") + issue.label}
                        style={{ minHeight: 44, minWidth: 44, display: 'inline-flex', alignItems: 'center', border: 0, background: 'transparent', color: 'inherit', padding: '0.2rem 0.35rem', textDecoration: 'underline', fontFamily: 'inherit', fontSize: 'inherit', fontWeight: 700, cursor: 'pointer' }}
                      >
                        {issue.label}
                      </button>
                    ) : issue.label}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </details>
      )}

      {!preparationOnly && activityPulse && (
        <div role="group"
          aria-label={t('live_lesson.activity_pulse') || 'Activity pulse'}
          style={{
            marginTop: 7,
            padding: '0.55rem',
            border: '1px solid #a5b4fc',
            borderRadius: 9,
            background: '#eef2ff',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span aria-hidden="true">●</span>
            <strong style={{ color: '#312e81', fontSize: '0.72rem' }}>
              {liveActivityKindLabel(activityPulse.kind)}
            </strong>
            <span
              style={{
                marginInlineStart: 'auto',
                borderRadius: 999,
                padding: '0.12rem 0.42rem',
                background: activityPulse.phase === 'collecting' ? '#dcfce7' : '#e0e7ff',
                color: activityPulse.phase === 'collecting' ? '#166534' : '#3730a3',
                fontSize: '0.75rem',
                fontWeight: 900,
              }}
            >
              {liveActivityPhaseLabel(activityPulse.phase)}
            </span>
          </div>
          <div
            role="status"
            aria-live="polite"
            style={{ marginTop: 5, color: '#4338ca', fontSize: '0.75rem', fontWeight: 800 }}
          >
            {activityPulse.counts.submitted} {t('common.of') || 'of'} {activityPulse.counts.invited}{' '}
            {t('live_lesson.submitted') || 'submitted'}
            {activityPulse.counts.revised > 0
              ? ` · ${activityPulse.counts.revised} ${t('live_lesson.revised') || 'revised'}`
              : ''}
            {activityPulse.counts.votesCast > 0
              ? ` / ${activityPulse.counts.votesCast} ${t('live_lesson.votes') || 'votes'}`
              : ''}
          </div>
          <div
            aria-hidden="true"
            style={{
              height: 6,
              marginTop: 4,
              overflow: 'hidden',
              borderRadius: 999,
              background: '#c7d2fe',
            }}
          >
            <span
              style={{
                display: 'block',
                height: '100%',
                width: `${activityPulse.counts.invited
                  ? Math.min(100, Math.round((activityPulse.counts.submitted / activityPulse.counts.invited) * 100))
                  : 0}%`,
                background: '#4f46e5',
              }}
            />
          </div>
          {typeof onOpenActivity === 'function'
            && activityPulse.phase !== 'closed'
            && activityPulse.phase !== 'revealed' && (
            <button
              type="button"
              data-help-key="live_lesson_activity_pulse"
              onClick={() => onOpenActivity(activityPulse)}
              style={{ ...buttonBase, width: '100%', marginTop: 6, borderColor: '#6366f1', color: '#3730a3' }}
            >
              {t('live_lesson.open_activity_dashboard') || 'Open activity dashboard'}
            </button>
          )}

          <p style={{ margin: '0.45rem 0 0', color: '#4338ca', fontSize: '0.75rem', lineHeight: 1.35 }}>
            {t('live_lesson.activity_pulse_privacy') || 'Status and counts only; student responses remain in the activity owner.'}
          </p>
        </div>
      )}

      {companionActive && companionModel.activity && companionModel.statusCohorts.length > 0 && (
        <section
          aria-label={t('live_lesson.activity_status_cohorts') || 'Activity status cohorts'}
          data-live-companion-cohorts={companionModel.activity.activityId}
          data-help-key="live_lesson_companion_cohorts"
          style={{
            marginTop: 7,
            padding: '0.5rem',
            border: '1px solid #c4b5fd',
            borderRadius: 9,
            background: '#faf5ff',
          }}
        >
          <div style={{ color: '#5b21b6', fontSize: '0.75rem', fontWeight: 900 }}>
            {t('live_lesson.activity_status_cohorts') || 'Activity cohorts'}
          </div>
          <div role="group" aria-label={t('live_lesson.select_activity_cohort') || 'Select an activity cohort for follow-up'} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 5, marginTop: 5 }}>
            {companionModel.statusCohorts.map(cohort => {
              const selectedForStatus = companionSelection.activityId === currentCompanionActivityId
                && Array.isArray(companionSelection.byStatus?.[cohort.status])
                ? companionSelection.byStatus[cohort.status]
                : [];
              const selected = cohort.uids.length > 0 && cohort.uids.every(uid => selectedForStatus.includes(uid));
              return (
                <button
                  key={cohort.status}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => toggleCompanionStatusCohort(cohort)}
                  style={{
                    minHeight: 44,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 4,
                    border: '1px solid ' + (selected ? '#7c3aed' : '#c4b5fd'),
                    borderRadius: 7,
                    background: selected ? '#ede9fe' : 'white',
                    color: '#4c1d95',
                    padding: '0.3rem 0.4rem',
                    fontFamily: 'inherit',
                    fontSize: '0.75rem',
                    fontWeight: 900,
                    cursor: 'pointer',
                  }}
                >
                  <span>{cohort.label}</span>
                  <span>{cohort.count}</span>
                </button>
              );
            })}
          </div>
          {Object.entries(companionModel.moderation).some(([, count]) => count > 0) && (
            <div role="group" aria-label={t('live_lesson.moderation_counts') || 'Moderation counts'} style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 5 }}>
              {Object.entries(companionModel.moderation)
                .filter(([, count]) => count > 0)
                .map(([key, count]) => (
                  <span key={key} style={{ borderRadius: 999, background: '#ede9fe', color: '#5b21b6', padding: '0.15rem 0.36rem', fontSize: '0.75rem', fontWeight: 900 }}>
                    {key.replace(/([A-Z])/g, ' $1').toLowerCase()} {count}
                  </span>
                ))}
            </div>
          )}
          <p style={{ margin: '0.4rem 0 0', color: '#6d28d9', fontSize: '0.75rem', lineHeight: 1.3 }}>
            {t('live_lesson.companion_selection_hint') || 'Select a cohort, then use the existing resource sender below. Larger cohorts are delivered automatically in privacy-safe batches of 25.'}
          </p>
          {attentionQueue.length === 0 && (
            <>
              <button
                type="button"
                disabled={!focusItem || validSelectedUids.length === 0 || attentionSending || attentionReleasing || !!attentionSendingUid}
                onClick={sendAttentionSelection}
                aria-label={(_alloW2T("live_lesson.ui.send", "Send") + " ") + (attentionResourceTitle || _alloW2T("live_lesson.ui.selected_lesson_step", "selected lesson step")) + (" " + _alloW2T("live_lesson.ui.to", "to") + " ") + validSelectedUids.length + (" " + _alloW2Plural(validSelectedUids.length, "live_lesson.ui.selected_student", "selected student", '', 's'))}
                style={{
                  ...(focusItem && validSelectedUids.length > 0 && !attentionSending && !attentionReleasing && !attentionSendingUid ? buttonBase : disabledButton),
                  width: '100%',
                  marginTop: 6,
                  borderColor: '#7c3aed',
                  background: focusItem && validSelectedUids.length > 0 && !attentionSending && !attentionReleasing && !attentionSendingUid ? '#7c3aed' : '#f8fafc',
                  color: focusItem && validSelectedUids.length > 0 && !attentionSending && !attentionReleasing && !attentionSendingUid ? 'white' : '#94a3b8',
                }}
              >
                {attentionSending
                  ? (t('common.sending') || 'Sending...')
                  : (t('live_lesson.send_selected_resource') || 'Send selected resource') + ' (' + validSelectedUids.length + ')'}
              </button>
              {attentionSendStatus && (
                <p role="status" aria-live="polite" style={{ margin: '0.35rem 0 0', color: '#5b21b6', fontSize: '0.75rem' }}>
                  {attentionSendStatus}
                </p>
              )}
            </>
          )}
        </section>
      )}

      {!preparationOnly && Object.keys(roster).length > 0 && (
        <section
          aria-label={t('live_lesson.attention_queue') || 'Teacher attention queue'}
          data-help-key="live_lesson_attention_queue"
          style={{
            marginTop: 7,
            padding: '0.55rem',
            border: '1px solid ' + (attentionQueue.length ? '#fbbf24' : '#86efac'),
            borderRadius: 9,
            background: attentionQueue.length ? '#fffbeb' : '#f0fdf4',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span aria-hidden="true">{attentionQueue.length ? '!' : 'OK'}</span>
            <strong style={{ color: attentionQueue.length ? '#92400e' : '#166534', fontSize: '0.72rem' }}>
              {t('live_lesson.needs_attention') || 'Needs attention'}
            </strong>
            <span style={{ marginInlineStart: 'auto', fontSize: '0.75rem', fontWeight: 900, color: attentionQueue.length ? '#92400e' : '#166534' }}>
              {attentionOverflowCount > 0 ? _alloW2T("live_lesson.ui.more", "{v1} (+{v2} more)", { v1: attentionQueue.length, v2: attentionOverflowCount }) : attentionQueue.length}
            </span>
          </div>
          {attentionQueue.length === 0 ? (
            <p role="status" style={{ margin: '0.35rem 0 0', color: '#166534', fontSize: '0.75rem' }}>
              {t('live_lesson.no_attention_signals') || 'No immediate attention signals.'}
            </p>
          ) : (
            <>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 5 }}>
                <span style={{ color: '#78350f', fontSize: '0.75rem' }}>
                  {t('live_lesson.attention_ranked_hint') || 'Ranked from signals, presence, activity status, and delivery.'}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    const queueUids = attentionQueue.map(item => item.uid);
                    const allQueueSelected = queueUids.every(uid => validAttentionSelectedUids.includes(uid));
                    setAttentionSelectedUids(current => allQueueSelected
                      ? current.filter(uid => !queueUids.includes(uid))
                      : Array.from(new Set(current.concat(queueUids))).slice(0, companionActive ? 25 : 12));
                  }}
                  style={{ minHeight: 44, minWidth: 44, border: 'none', background: 'transparent', color: '#92400e', padding: '0.25rem 0.5rem', fontSize: '0.75rem', fontWeight: 900, cursor: 'pointer' }}
                >
                  {attentionQueue.every(item => validAttentionSelectedUids.includes(item.uid))
                    ? (t('common.clear') || 'Clear')
                    : (t('common.select_all') || 'Select all')}
                </button>
              </div>
              {focusItem && (
                <div
                  data-live-attention-resource="selected"
                  title={attentionResourceTitle}
                  style={{
                    display: 'flex',
                    gap: 4,
                    marginTop: 5,
                    padding: '0.35rem 0.42rem',
                    borderRadius: 7,
                    background: '#fff7ed',
                    color: '#78350f',
                    fontSize: '0.75rem',
                    lineHeight: 1.35,
                  }}
                >
                  <strong style={{ flex: '0 0 auto' }}>
                    {t('live_lesson.follow_up_resource') || 'Follow-up resource'}:
                  </strong>
                  <span style={{ minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {attentionResourceTitle}
                  </span>
                </div>
              )}
              {attentionCohorts.length > 0 && (
                <details
                  data-live-attention-cohorts="teacher-memory-only"
                  style={{ marginTop: 5, padding: '0.32rem 0.38rem', border: '1px solid #fcd34d', borderRadius: 7, background: '#fefce8' }}
                >
                  <summary style={{ minHeight: 44, display: 'flex', alignItems: 'center', color: '#854d0e', cursor: 'pointer', fontSize: '0.75rem', fontWeight: 900 }}>
                    {t('live_lesson.group_patterns') || 'Group patterns'} ({attentionCohorts.length})
                  </summary>
                  <p style={{ margin: '0 0 0.35rem', color: '#854d0e', fontSize: '0.75rem', lineHeight: 1.35 }}>
                    {t('live_lesson.group_patterns_hint') || 'Shared instructional signals only. Selects flagged students; use Audience below for the whole group.'}
                  </p>
                  <div role="group" aria-label={t('live_lesson.group_patterns') || 'Group patterns'} style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                    {attentionCohorts.map(cohort => {
                      const group = groups[cohort.groupId] || {};
                      const groupName = String(group.name || (t('common.group') || 'Group'));
                      const groupColor = typeof group.color === 'string' && /^#[0-9a-f]{3,8}$/i.test(group.color.trim()) ? group.color.trim() : '';
                      const cohortSelected = cohort.uids.every(uid => validAttentionSelectedUids.includes(uid));
                      const reason = liveAttentionReasonLabel(cohort.topReasonCodes[0]);
                      return (
                        <button
                          key={cohort.groupId}
                          type="button"
                          aria-pressed={cohortSelected}
                          aria-label={(cohortSelected ? (_alloW2T("live_lesson.ui.clear", "Clear") + " ") : (_alloW2T("live_lesson.ui.select", "Select") + " ")) + cohort.count + (" " + _alloW2T("live_lesson.ui.flagged_students_in", "flagged students in") + " ") + groupName + (attentionResourceTitle ? (" " + _alloW2T("live_lesson.ui.for", "for") + " ") + attentionResourceTitle : '')}
                          onClick={() => toggleAttentionCohort(cohort)}
                          style={{
                            minHeight: 44,
                            display: 'grid',
                            gridTemplateColumns: 'minmax(0, 1fr) auto',
                            alignItems: 'center',
                            gap: 6,
                            width: '100%',
                            border: '1px solid ' + (cohortSelected ? '#d97706' : '#fcd34d'),
                            borderRadius: 7,
                            background: cohortSelected ? '#ffedd5' : 'white',
                            color: '#78350f',
                            padding: '0.32rem 0.42rem',
                            textAlign: 'left',
                            fontFamily: 'inherit',
                            cursor: 'pointer',
                          }}
                        >
                          <span style={{ minWidth: 0 }}>
                            <span style={{ display: 'flex', alignItems: 'center', gap: 5, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: '0.75rem', fontWeight: 900 }}>
                              {groupColor && (
                                <span
                                  data-group-color-dot="true"
                                  data-live-lesson-cohort-color={groupColor}
                                  aria-hidden="true"
                                  style={{
                                    display: 'inline-block',
                                    width: 9,
                                    height: 9,
                                    flexShrink: 0,
                                    borderRadius: 999,
                                    backgroundColor: groupColor,
                                    border: '1.5px solid rgba(15, 23, 42, 0.35)',
                                  }}
                                />
                              )}
                              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}><bdi>{groupName}</bdi></span>
                            </span>
                            <span style={{ display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: '0.75rem' }}>{reason}</span>
                          </span>
                          <span style={{ fontSize: '0.75rem', fontWeight: 900, whiteSpace: 'nowrap' }}>
                            {cohortSelected ? (t('common.selected') || 'Selected') : ((_alloW2T("live_lesson.ui.select", "Select") + " ") + cohort.count)} · {cohort.count}/{cohort.memberCount}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </details>
              )}
              <div role="group" aria-label={t('live_lesson.students_needing_attention') || 'Students needing attention'} style={{ display: 'flex', flexDirection: 'column', gap: 4, marginTop: 4, maxHeight: 190, overflowY: 'auto' }}>
                {attentionQueue.map(item => {
                  const entry = roster[item.uid] || {};
                  const name = String(entry.name || 'Student');
                  const selected = validAttentionSelectedUids.includes(item.uid);
                  const sendingThisStudent = attentionSendingUid === item.uid;
                  const evidenceSources = (Array.isArray(item.evidenceSources) ? item.evidenceSources : [])
                    .filter(source => Object.prototype.hasOwnProperty.call(LIVE_ATTENTION_SOURCE_LABELS, source));
                  return (
                    <div
                      key={item.uid}
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'auto minmax(0, 1fr) auto',
                        alignItems: 'center',
                        gap: 5,
                        padding: '0.32rem 0.4rem',
                        borderRadius: 7,
                        background: 'white',
                        border: '1px solid #fde68a',
                        fontSize: '0.75rem',
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={selected}
                        onChange={() => toggleAttentionSelection(item.uid)}
                        aria-label={(_alloW2T("live_lesson.ui.select", "Select") + " ") + name + (attentionResourceTitle ? (" " + _alloW2T("live_lesson.ui.for", "for") + " ") + attentionResourceTitle : (" " + _alloW2T("live_lesson.ui.for_a_resource_send", "for a resource send")))}
                        style={{ width: 22, height: 22, minWidth: 24, minHeight: 24, margin: 10 }}
                      />
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontWeight: 900, color: '#0f172a', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {name}
                        </div>
                        <div style={{ color: '#92400e', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {liveAttentionReasonLabel(item.reasons[0])}
                          {item.reasons.length > 1 ? ` +${item.reasons.length - 1}` : ''}
                        </div>
                        {evidenceSources.length > 0 && (
                          <div role="group"
                            data-live-attention-provenance="status-metadata-only"
                            aria-label={(_alloW2T("live_lesson.ui.evidence_sources", "Evidence sources:") + " ") + evidenceSources.map(liveAttentionSourceLabel).join(', ')}
                            style={{ display: 'flex', flexWrap: 'wrap', gap: 3, marginTop: 3 }}
                          >
                            {evidenceSources.map(source => (
                              <span key={source} style={{ border: '1px solid #d6d3d1', borderRadius: 999, background: '#fafaf9', color: '#57534e', padding: '0.05rem 0.3rem', fontSize: '0.75rem', fontWeight: 800 }}>
                                {liveAttentionSourceLabel(source)}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                      {focusItem && typeof onSendToStudent === 'function' && (
                        <button
                          type="button"
                          disabled={attentionSending || attentionReleasing || !!attentionSendingUid}
                          onClick={() => sendAttentionStudent(item.uid)}
                          aria-label={(_alloW2T("live_lesson.ui.send", "Send") + " ") + (attentionResourceTitle || (t('live_lesson.selected_step') || 'selected step')) + (" " + _alloW2T("live_lesson.ui.to", "to") + " ") + name}
                          style={{ minHeight: 44, minWidth: 44, border: '1px solid #f59e0b', borderRadius: 6, background: '#fff7ed', color: '#92400e', padding: '0.2rem 0.35rem', fontFamily: 'inherit', fontSize: '0.75rem', fontWeight: 900, cursor: attentionSending || attentionReleasing || attentionSendingUid ? 'not-allowed' : 'pointer', opacity: attentionSending || attentionReleasing || attentionSendingUid ? 0.65 : 1 }}
                        >
                          {sendingThisStudent
                            ? (t('common.sending') || 'Sending...')
                            : (t('live_lesson.send_selected_step') || 'Send step')}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
              <button
                type="button"
                disabled={!focusItem || validSelectedUids.length === 0 || attentionSending || attentionReleasing || !!attentionSendingUid}
                onClick={sendAttentionSelection}
                aria-label={(_alloW2T("live_lesson.ui.send", "Send") + " ") + (attentionResourceTitle || _alloW2T("live_lesson.ui.selected_lesson_step", "selected lesson step")) + (" " + _alloW2T("live_lesson.ui.to", "to") + " ") + validSelectedUids.length + (" " + _alloW2Plural(validSelectedUids.length, "live_lesson.ui.selected_student", "selected student", '', 's'))}
                style={{
                  ...(focusItem && validSelectedUids.length > 0 && !attentionSending && !attentionReleasing && !attentionSendingUid ? buttonBase : disabledButton),
                  width: '100%',
                  marginTop: 6,
                  borderColor: '#b45309',
                  background: focusItem && validSelectedUids.length > 0 && !attentionSending && !attentionReleasing && !attentionSendingUid ? '#b45309' : '#f8fafc',
                  color: focusItem && validSelectedUids.length > 0 && !attentionSending && !attentionReleasing && !attentionSendingUid ? 'white' : '#94a3b8',
                }}
              >
                {attentionSending
                  ? (t('common.sending') || 'Sending...')
                  : (t('live_lesson.send_selected_resource') || 'Send selected resource') + ' (' + validSelectedUids.length + ')'}
              </button>
              {attentionSendStatus && (
                <p role="status" aria-live="polite" style={{ margin: '0.35rem 0 0', color: '#78350f', fontSize: '0.75rem' }}>
                  {attentionSendStatus}
                </p>
              )}
            </>
          )}
          {acknowledgedResourceOverrideUids.length > 0
            && typeof onReleaseStudentResources === 'function' && (
            <div
              data-live-resource-release="acknowledged-only"
              style={{ marginTop: 6, paddingTop: 6, borderTop: '1px solid #d6d3d1' }}
            >
              <p style={{ margin: 0, color: '#57534e', fontSize: '0.75rem', lineHeight: 1.35 }}>
                {acknowledgedResourceOverrideUids.length} {(() => { const _s = t('live_lesson.opened_supports_waiting') || 'opened individual support'; return _s === 'opened individual support' ? (_s + (acknowledgedResourceOverrideUids.length === 1 ? '' : 's')) : _s; })()} {t('live_lesson.opened_supports_waiting_suffix') || 'can return to group or class pacing.'}
              </p>
              <button
                type="button"
                data-help-key="live_lesson_release_overrides"
                disabled={attentionReleasing || attentionSending || !!attentionSendingUid}
                onClick={releaseAcknowledgedResources}
                aria-label={(_alloW2T("live_lesson.ui.release", "Release") + " ") + acknowledgedResourceOverrideUids.length + (" " + _alloW2Plural(acknowledgedResourceOverrideUids.length, "live_lesson.ui.opened_individual_support_override", "opened individual support override", '', 's'))}
                style={{ ...buttonBase, width: '100%', minHeight: 44, marginTop: 4, borderColor: '#78716c', color: '#44403c', opacity: attentionReleasing || attentionSending || attentionSendingUid ? 0.65 : 1 }}
              >
                {attentionReleasing
                  ? (t('common.releasing') || 'Releasing...')
                  : (t('live_lesson.release_opened_supports') || 'Release opened supports') + ' (' + acknowledgedResourceOverrideUids.length + ')'}
              </button>
              {attentionReleaseStatus && (
                <p role="status" aria-live="polite" style={{ margin: '0.3rem 0 0', color: '#57534e', fontSize: '0.75rem' }}>
                  {attentionReleaseStatus}
                </p>
              )}
            </div>
          )}
          <p style={{ margin: '0.4rem 0 0', color: '#78716c', fontSize: '0.75rem', lineHeight: 1.3 }}>
            {t('live_lesson.attention_privacy') || 'Uses status metadata only; no response content is copied into this queue.'}
          </p>
        </section>
      )}

      {!preparationOnly && classDebrief.length > 0 && (
        <details
          data-live-class-debrief="derived-status-only"
          aria-label={t('live_lesson.class_debrief') || 'Class debrief'}
          style={{ marginTop: 7, padding: '0.5rem', border: '1px solid #a5b4fc', borderRadius: 9, background: '#f5f3ff' }}
        >
          <summary data-help-key="live_lesson_class_debrief" style={{ minHeight: 44, display: 'flex', alignItems: 'center', color: '#4338ca', cursor: 'pointer', fontSize: '0.7rem', fontWeight: 900 }}>
            {t('live_lesson.class_debrief') || 'Class debrief'} ({classDebrief.length})
          </summary>
          <p style={{ margin: '0 0 0.4rem', color: '#5b21b6', fontSize: '0.75rem', lineHeight: 1.35 }}>
            {t('live_lesson.class_debrief_hint') || 'Derived from participation, moderation, and revision statuses. It does not infer correctness or misconceptions.'}
          </p>
          {(canDownloadDebriefHtml || canCopyDebriefText) && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginBottom: 6 }}>
              {canDownloadDebriefHtml && (
                <button
                  type="button"
                  data-live-debrief-download-html="true"
                  onClick={downloadClassDebriefHtml}
                  aria-label={t('live_lesson.save_debrief_html_aria') || 'Save privacy-safe class debrief HTML'}
                  style={{ ...buttonBase, minHeight: 44, minWidth: 44, borderColor: '#a5b4fc', background: 'white', color: '#3730a3', fontSize: '0.75rem' }}
                >
                  {t('live_lesson.save_debrief_html') || '📄 Save Debrief HTML'}
                </button>
              )}
              {canCopyDebriefText && (
                <button
                  type="button"
                  data-live-debrief-copy="true"
                  onClick={copyClassDebriefText}
                  aria-label={t('live_lesson.copy_debrief_aria') || 'Copy privacy-safe class debrief summary'}
                  style={{ ...buttonBase, minHeight: 44, minWidth: 44, borderColor: '#a5b4fc', background: 'white', color: '#3730a3', fontSize: '0.75rem' }}
                >
                  {t('live_lesson.copy_debrief') || '📋 Copy Debrief'}
                </button>
              )}
            </div>
          )}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
            {classDebrief.map(finding => {
              const tone = ({
                review: { border: '#fbbf24', background: '#fffbeb', text: '#92400e' },
                support: { border: '#c4b5fd', background: '#faf5ff', text: '#6d28d9' },
                ready: { border: '#86efac', background: '#f0fdf4', text: '#166534' },
              })[finding.tone] || { border: '#cbd5e1', background: 'white', text: '#334155' };
              const currentTargetCount = finding.uids.filter(uid => Object.prototype.hasOwnProperty.call(roster, uid)).length;
              const activityItem = activityTimeline.find(item => item.activityId === finding.activityId) || { ...finding, kind: finding.activityKind };
              const canSend = currentTargetCount > 0
                && !!focusItem
                && (typeof onSendToStudents === 'function' || typeof onSendToStudent === 'function');
              return (
                <article key={finding.id} data-live-debrief-kind={finding.kind} style={{ border: '1px solid ' + tone.border, borderRadius: 8, background: tone.background, padding: '0.42rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                    <strong style={{ color: tone.text, fontSize: '0.75rem' }}>{finding.label}</strong>
                    <span style={{ marginInlineStart: 'auto', color: tone.text, fontSize: '0.75rem', fontWeight: 900 }}>{liveActivityKindLabel(finding.activityKind)}</span>
                  </div>
                  <p style={{ margin: '0.2rem 0 0', color: tone.text, fontSize: '0.75rem', lineHeight: 1.35 }}>{finding.detail}</p>
                  {(canSend || (finding.canOpenActivity && typeof onOpenActivity === 'function')) && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 5 }}>
                      {finding.canOpenActivity && typeof onOpenActivity === 'function' && (
                        <button type="button" onClick={() => onOpenActivity(activityItem)} aria-label={(_alloW2T("live_lesson.ui.open", "Open") + " ") + liveActivityKindLabel(finding.activityKind) + (" " + _alloW2T("live_lesson.ui.review_from_class_debrief", "review from class debrief"))} style={{ ...buttonBase, minHeight: 44, minWidth: 44, borderColor: tone.border, color: tone.text, fontSize: '0.75rem' }}>
                          {t('live_lesson.open_review') || 'Open review'}
                        </button>
                      )}
                      {canSend && (
                        <button
                          type="button"
                          disabled={anySendBusy}
                          onClick={() => sendDebriefFinding(finding)}
                          aria-label={(_alloW2T("live_lesson.ui.send", "Send") + " ") + attentionResourceTitle + (" " + _alloW2T("live_lesson.ui.to", "to") + " ") + currentTargetCount + (" " + _alloW2Plural(currentTargetCount, "live_lesson.ui.debrief_student", "debrief student", '', 's'))}
                          style={{ ...buttonBase, minHeight: 44, minWidth: 44, borderColor: tone.border, background: 'white', color: tone.text, fontSize: '0.75rem', opacity: anySendBusy ? 0.65 : 1 }}
                        >
                          {debriefSendingId === finding.id ? (t('common.sending') || 'Sending...') : (t('live_lesson.send_follow_up') || 'Send selected follow-up') + ' (' + currentTargetCount + ')'}
                        </button>
                      )}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
          {debriefSendStatus && <p role="status" aria-live="polite" style={{ margin: '0.4rem 0 0', color: '#5b21b6', fontSize: '0.75rem' }}>{debriefSendStatus}</p>}
          <p style={{ margin: '0.4rem 0 0', color: '#6d28d9', fontSize: '0.75rem', lineHeight: 1.3 }}>
            {t('live_lesson.class_debrief_privacy') || 'Teacher-memory status only; no prompts, answers, feedback text, drawings, scores, or student labels are copied into this debrief.'}
          </p>
        </details>
      )}

      {!preparationOnly && activityTimeline.length > 0 && (
        <details
          aria-label={t('live_lesson.activity_timeline') || 'Activity timeline'}
          style={{ marginTop: 7, padding: '0.45rem 0.5rem', border: '1px solid #cbd5e1', borderRadius: 9, background: '#f8fafc' }}
        >
          <summary style={{ minHeight: 44, display: 'flex', alignItems: 'center', color: '#334155', cursor: 'pointer', fontSize: '0.75rem', fontWeight: 900 }}>
            {t('live_lesson.recent_activity') || 'Recent activity'} ({activityTimeline.length})
          </summary>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginTop: 5 }}>
            {activityTimeline.map(item => {
              const duration = formatLiveActivityDuration(
                item.durationMs || (item.startedAt && item.updatedAt ? item.updatedAt - item.startedAt : 0)
              );
              return (
                <div key={item.activityId} style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '0.3rem 0.38rem', background: 'white', border: '1px solid #e2e8f0', borderRadius: 7, fontSize: '0.75rem' }}>
                  <span style={{ minWidth: 0, flex: 1, color: '#0f172a', fontWeight: 800, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {liveActivityKindLabel(item.kind)}
                  </span>
                  <span style={{ color: '#475569', whiteSpace: 'nowrap' }}>
                    {item.counts.submitted}/{item.counts.invited}{item.counts.votesCast > 0 ? ` / ${item.counts.votesCast} ${t('live_lesson.votes') || 'votes'}` : ''}{duration ? ` · ${duration}` : ''}
                  </span>
                  <span style={{ color: '#475569', fontWeight: 800, whiteSpace: 'nowrap' }}>
                    {liveActivityPhaseLabel(item.phase)}
                  </span>
                  {typeof onOpenActivity === 'function'
                    && item.phase !== 'closed'
                    && item.phase !== 'revealed' && (
                    <button
                      type="button"
                      onClick={() => onOpenActivity(item)}
                      aria-label={_alloW2T("live_lesson.ui.open_dashboard", "Open {v1} dashboard", { v1: liveActivityKindLabel(item.kind) })}
                      style={{ minHeight: 44, minWidth: 44, border: '1px solid #94a3b8', borderRadius: 5, background: '#f8fafc', color: '#334155', padding: '0.25rem 0.5rem', fontSize: '0.75rem', fontWeight: 900, cursor: 'pointer' }}
                    >
                      {t('common.open') || 'Open'}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </details>
      )}

      {!companionActive && (steps.length === 0 ? (
        <p style={{ margin: '0.55rem 0 0', color: '#475569', fontSize: '0.7rem', lineHeight: 1.4 }}>
          {t('live_lesson.empty') || 'Add student-facing resources to this unit to build its live lesson path.'}
        </p>
      ) : (
        <>
          <div
            role="status"
            aria-live="polite"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              marginTop: 7,
              padding: '0.48rem',
              borderRadius: 8,
              background: 'white',
              border: '1px solid #dbeafe',
            }}
          >
            <span
              aria-hidden="true"
              style={{ display: 'inline-flex', color: '#1d4ed8', flex: '0 0 auto' }}
            >
              {getIcon(focusItem.type)}
            </span>
            <div style={{ minWidth: 0 }}>
              <div
                style={{
                  color: '#0f172a',
                  fontSize: '0.74rem',
                  fontWeight: 800,
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {getTitle(focusItem)}
              </div>
              <div style={{ color: '#475569', fontSize: '0.75rem' }}>
                {focusIsCurrent
                  ? `${t('live_lesson.current_step') || 'Current step'} ${currentIndex + 1}`
                  : `${t('live_lesson.selected_step') || 'Selected step'} ${focusIndex + 1}`}
              </div>
              {(hasPresenterCue || hasPreparedCheckpoint) && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 3 }}>
                  {hasPresenterCue && (
                    <span style={{ borderRadius: 999, padding: '0.08rem 0.36rem', background: '#f5f3ff', border: '1px solid #c4b5fd', color: '#5b21b6', fontSize: '0.75rem', fontWeight: 800 }}>
                      {t('live_lesson.cue_ready_badge') || 'Cue ready'}
                    </span>
                  )}
                  {hasPreparedCheckpoint && (
                    <span style={{ borderRadius: 999, padding: '0.08rem 0.36rem', background: preparedCheckpointLaunchBlocked ? '#fef2f2' : '#ecfeff', border: '1px solid ' + (preparedCheckpointLaunchBlocked ? '#fca5a5' : '#67e8f9'), color: preparedCheckpointLaunchBlocked ? '#991b1b' : '#155e75', fontSize: '0.75rem', fontWeight: 800 }}>
                      {preparedCheckpointLaunchBlocked
                        ? (t('common.needs_attention') || 'Needs attention')
                        : `${currentCheckpointLabel || 'Checkpoint'} ${t('common.ready') || 'ready'}`}
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>

          {nextItem && (
            <aside
              data-live-conductor-preview={preparationOnly ? 'rehearsal' : 'live'}
              data-live-conductor-content="metadata-only"
              aria-label={_alloW2T("live_lesson.ui.up_next_step", "{v1} up next, step {v2}: {v3}", { v1: preparationOnly ? 'Rehearsal' : 'Live run', v2: nextIndex + 1, v3: nextItemTitle })}
              style={{
                display: 'grid',
                gridTemplateColumns: 'minmax(0, 1fr) auto',
                alignItems: 'center',
                gap: 6,
                marginTop: 6,
                padding: '0.38rem 0.44rem',
                border: '1px solid #bae6fd',
                borderRadius: 8,
                background: '#f0f9ff',
              }}
            >
              <div style={{ minWidth: 0 }}>
                <div style={{ color: '#075985', fontSize: '0.75rem', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  {t('live_lesson.up_next') || 'Up next'}
                </div>
                <div
                  title={nextItemTitle}
                  style={{ color: '#0f172a', fontSize: '0.75rem', fontWeight: 850, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
                >
                  {nextIndex + 1}. {nextItemTitle}
                </div>
                <div role="group"
                  aria-label={t('live_lesson.next_step_preparation') || 'Next step preparation'}
                  style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 3, color: '#0369a1', fontSize: '0.75rem', fontWeight: 800 }}
                >
                  {nextHasPresenterCue && (
                    <span>{t('live_lesson.presenter_cue_ready') || 'Presenter cue ready'}</span>
                  )}
                  {nextCheckpointLabel && (
                    <span>{nextCheckpointLabel} {t('common.ready') || 'ready'}</span>
                  )}
                  {!nextHasPresenterCue && !nextCheckpointLabel && (
                    <span>{t('live_lesson.no_prepared_guidance') || 'No private cue or interaction prepared'}</span>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => selectAt(nextIndex)}
                aria-label={(t('live_lesson.review_next_step') || 'Review next step') + ': ' + nextItemTitle}
                style={{ ...buttonBase, minHeight: 44, minWidth: 44, padding: '0.25rem 0.42rem', borderColor: '#7dd3fc', color: '#075985', fontSize: '0.75rem' }}
              >
                {t('common.review') || 'Review'}
              </button>
            </aside>
          )}


          <details
            data-live-presenter-cues="teacher-memory-only"
            style={{
              marginTop: 6,
              padding: '0.42rem 0.48rem',
              border: '1px solid #c4b5fd',
              borderRadius: 8,
              background: '#f5f3ff',
            }}
          >
            <summary data-help-key="live_lesson_presenter_cues" style={{ minHeight: 44, display: 'flex', alignItems: 'center', color: '#5b21b6', cursor: 'pointer', fontSize: '0.75rem', fontWeight: 900 }}>
              {t('live_lesson.presenter_cues') || 'Private presenter cues'}
              {hasPresenterCue ? ' · ' + (t('common.ready') || 'ready') : ''}
            </summary>
            <p style={{ margin: '0.35rem 0', color: '#6d28d9', fontSize: '0.75rem', lineHeight: 1.35 }}>
              {t('live_lesson.presenter_cues_privacy') || 'Teacher-only on this browser. These cues are not added to the resource or sent to students.'}
            </p>
            {[
              ['sayAsk', t('live_lesson.presenter_say_ask') || 'Say / ask', t('live_lesson.presenter_say_ask_placeholder') || 'Opening question, explanation, or discussion prompt…'],
              ['lookFor', t('live_lesson.presenter_look_for') || 'Look / listen for', t('live_lesson.presenter_look_for_placeholder') || 'Evidence of understanding, likely misconception, or access need…'],
              ['nextMove', t('live_lesson.presenter_next_move') || 'Next move', t('live_lesson.presenter_next_move_placeholder') || 'Transition, checkpoint, or differentiated follow-up…'],
            ].map(([field, label, placeholder]) => (
              <label key={field} style={{ display: 'block', marginTop: 5, color: '#4c1d95', fontSize: '0.75rem', fontWeight: 800 }}>
                {label}
                <textarea
                  value={presenterCue[field]}
                  maxLength={LIVE_PRESENTER_CUE_LIMITS[field]}
                  rows={field === 'sayAsk' ? 3 : 2}
                  disabled={typeof onChangePresenterCue !== 'function'}
                  onChange={event => updatePresenterCue(field, event.target.value)}
                  placeholder={placeholder}
                  aria-label={label + (" " + _alloW2T("live_lesson.ui.for", "for") + " ") + getTitle(focusItem)}
                  style={{
                    display: 'block',
                    width: '100%',
                    marginTop: 2,
                    resize: 'vertical',
                    border: '1px solid #c4b5fd',
                    borderRadius: 6,
                    background: 'white',
                    color: '#0f172a',
                    padding: '0.35rem',
                    fontFamily: 'inherit',
                    fontSize: '0.75rem',
                    lineHeight: 1.35,
                  }}
                />
              </label>
            ))}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6, marginTop: 5 }}>
              <span style={{ color: '#7c3aed', fontSize: '0.75rem' }}>
                {t('live_lesson.presenter_cues_session_only') || 'Saved locally on this browser.'}
              </span>
              <button
                type="button"
                disabled={!hasPresenterCue || typeof onChangePresenterCue !== 'function'}
                onClick={clearPresenterCue}
                style={{
                  minHeight: 44,
                  minWidth: 44,
                  border: 'none',
                  background: 'transparent',
                  color: hasPresenterCue ? '#6d28d9' : '#64748b',
                  padding: '0.25rem 0.5rem',
                  fontSize: '0.75rem',
                  fontWeight: 900,
                  cursor: hasPresenterCue ? 'pointer' : 'not-allowed',
                }}
              >
                {t('live_lesson.clear_cues') || 'Clear cues'}
              </button>
            </div>
          </details>

          <details
            data-live-prepared-checkpoint={preparedCheckpointLaunchBlocked ? 'invalid' : (hasPreparedCheckpoint ? 'ready' : 'empty')}
            style={{
              marginTop: 6,
              padding: '0.42rem 0.48rem',
              border: '1px solid #67e8f9',
              borderRadius: 8,
              background: '#ecfeff',
            }}
          >
            <summary data-help-key="live_lesson_prepared_checkpoint" style={{ minHeight: 44, display: 'flex', alignItems: 'center', color: '#155e75', cursor: 'pointer', fontSize: '0.75rem', fontWeight: 900 }}>
              {t('live_lesson.prepared_checkpoint') || 'Prepared checkpoint'}
              {preparedCheckpointLaunchBlocked
                ? ' - ' + (t('common.needs_attention') || 'needs attention')
                : hasPreparedCheckpoint ? ' - ' + (t('common.ready') || 'ready') : ''}
            </summary>
            <p style={{ margin: '0.35rem 0', color: '#0e7490', fontSize: '0.75rem', lineHeight: 1.35 }}>
              {t('live_lesson.prepared_checkpoint_hint') || 'Attach an optional interaction to this step. It reuses the existing Live Polling, Sketch Response, or quiz owner and stays private until you launch it.'}
            </p>
            <label style={{ display: 'block', color: '#155e75', fontSize: '0.75rem', fontWeight: 800 }}>
              {t('live_lesson.checkpoint_type') || 'Checkpoint type'}
              <select
                value={preparedCheckpoint.kind}
                disabled={typeof onChangePresenterCue !== 'function'}
                onChange={event => {
                  const kind = event.target.value;
                  updatePreparedCheckpoint(kind ? { kind } : { kind: '', prompt: '', criteria: '' });
                }}
                aria-label={(t('live_lesson.checkpoint_type') || 'Checkpoint type') + (" " + _alloW2T("live_lesson.ui.for", "for") + " ") + getTitle(focusItem)}
                style={{ display: 'block', width: '100%', minHeight: 44, marginTop: 2, border: '1px solid #67e8f9', borderRadius: 6, background: 'white', color: '#0f172a', padding: '0.3rem', fontFamily: 'inherit', fontSize: '0.75rem' }}
              >
                <option value="">{t('live_lesson.no_checkpoint') || 'No checkpoint'}</option>
                <option value="quick_check">{t('live_dock.quick_check') || 'Quick check'}</option>
                <option value="word_cloud">{t('live_dock.word_cloud') || 'Word cloud'}</option>
                <option value="open_response">{t('live_lesson.open_response_vote') || 'Open response / peer showcase'}</option>
                <option value="feedback_response">{t('live_dock.feedback_response') || 'Feedback response + revision'}</option>
                <option value="sketch_response">{t('live_dock.sketch_response') || 'Sketch Response'}</option>
                {preparedCheckpointLaunchBlocked ? (
                  <option value="live_quiz" disabled>
                    {t('live_lesson.live_quiz_requires_quiz') || 'Live quiz - requires a quiz resource'}
                  </option>
                ) : focusItem && focusItem.type === 'quiz' ? (
                  <option value="live_quiz">{t('quiz.launch_live_btn') || 'Live quiz'}</option>
                ) : null}
              </select>
            </label>
            {hasPreparedCheckpoint && (
              <>
                {preparedCheckpoint.kind !== 'live_quiz' && (
                  <label style={{ display: 'block', marginTop: 5, color: '#155e75', fontSize: '0.75rem', fontWeight: 800 }}>
                    {t('common.prompt') || 'Prompt'}
                    <textarea
                      value={preparedCheckpoint.prompt}
                      maxLength={preparedCheckpoint.kind === 'sketch_response'
                        ? LIVE_PREPARED_CHECKPOINT_LIMITS.sketchPrompt
                        : LIVE_PREPARED_CHECKPOINT_LIMITS.prompt}
                      rows={3}
                      disabled={typeof onChangePresenterCue !== 'function'}
                      onChange={event => updatePreparedCheckpoint({ prompt: event.target.value })}
                      placeholder={preparedCheckpointPromptPlaceholder}
                      aria-label={(t('common.prompt') || 'Prompt') + (" " + _alloW2T("live_lesson.ui.for_prepared_checkpoint_on", "for prepared checkpoint on") + " ") + getTitle(focusItem)}
                      style={{ display: 'block', width: '100%', marginTop: 2, resize: 'vertical', border: '1px solid #67e8f9', borderRadius: 6, background: 'white', color: '#0f172a', padding: '0.35rem', fontFamily: 'inherit', fontSize: '0.75rem', lineHeight: 1.35 }}
                    />
                  </label>
                )}
                {(preparedCheckpoint.kind === 'feedback_response' || preparedCheckpoint.kind === 'sketch_response') && (
                  <label style={{ display: 'block', marginTop: 5, color: '#155e75', fontSize: '0.75rem', fontWeight: 800 }}>
                    {preparedCheckpoint.kind === 'sketch_response'
                      ? (t('live_lesson.success_criterion') || 'Success criterion')
                      : (t('live_lesson.feedback_criteria') || 'Feedback criteria')}
                    <textarea
                      value={preparedCheckpoint.criteria}
                      maxLength={preparedCheckpoint.kind === 'sketch_response'
                        ? LIVE_PREPARED_CHECKPOINT_LIMITS.sketchCriteria
                        : LIVE_PREPARED_CHECKPOINT_LIMITS.criteria}
                      rows={3}
                      disabled={typeof onChangePresenterCue !== 'function'}
                      onChange={event => updatePreparedCheckpoint({ criteria: event.target.value })}
                      placeholder={preparedCheckpoint.kind === 'sketch_response'
                        ? _alloW2T("live_lesson.ui.what_should_the_sketch_show_clearly", "What should the sketch show clearly?")
                        : _alloW2T("live_lesson.ui.what_should_the_response_demonstrate", "What should the response demonstrate?")}
                      aria-label={(preparedCheckpoint.kind === 'sketch_response'
                        ? (t('live_lesson.success_criterion') || 'Success criterion')
                        : (t('live_lesson.feedback_criteria') || 'Feedback criteria')) + (" " + _alloW2T("live_lesson.ui.for", "for") + " ") + getTitle(focusItem)}
                      style={{ display: 'block', width: '100%', marginTop: 2, resize: 'vertical', border: '1px solid #67e8f9', borderRadius: 6, background: 'white', color: '#0f172a', padding: '0.35rem', fontFamily: 'inherit', fontSize: '0.75rem', lineHeight: 1.35 }}
                    />
                  </label>
                )}
                <p style={{ margin: '0.35rem 0 0', color: '#0e7490', fontSize: '0.75rem', lineHeight: 1.35 }}>
                  {preparedCheckpoint.kind === 'feedback_response'
                    ? (t('live_lesson.prepared_feedback_audience_hint') || 'In a live session, this can use the selected class, group, or student audience. Follow-up resources still use the existing targeted send controls.')
                    : preparedCheckpoint.kind === 'sketch_response'
                      ? (t('live_lesson.prepared_sketch_hint') || 'Opens the existing private Sketch Response composer with this prompt and criterion. The selected class, group, or student is preselected.')
                      : preparedCheckpoint.kind === 'live_quiz'
                        ? (t('live_lesson.prepared_quiz_hint') || 'Restores this quiz and launches its existing live runner. Questions are not copied into the prepared checkpoint.')
                        : (t('live_lesson.prepared_class_hint') || 'Quick checks, word clouds, and open responses use the selected class, group, or student when launched. Activity Pulse can identify who needs a targeted follow-up resource.')}
                </p>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6, marginTop: 5 }}>
                  <button
                    type="button"
                    onClick={clearPreparedCheckpoint}
                    disabled={typeof onChangePresenterCue !== 'function'}
                    style={{ minHeight: 44, minWidth: 44, border: 'none', background: 'transparent', color: '#0e7490', padding: '0.25rem 0.5rem', fontSize: '0.75rem', fontWeight: 900, cursor: 'pointer' }}
                  >
                    {t('live_lesson.remove_checkpoint') || 'Remove'}
                  </button>
                  {preparationOnly ? (
                    <span role="status" style={{ color: '#155e75', fontSize: '0.75rem', fontWeight: 800 }}>
                      {t('live_lesson.saved_for_session') || 'Saved for live session'}
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={launchPreparedCheckpoint}
                      disabled={preparedCheckpointLaunchBlocked || typeof onLaunchPreparedInteraction !== 'function'}
                      style={{ ...(preparedCheckpointLaunchBlocked ? disabledButton : buttonBase), minHeight: 44, borderColor: preparedCheckpointLaunchBlocked ? '#cbd5e1' : '#0e7490', background: preparedCheckpointLaunchBlocked ? '#f8fafc' : '#0e7490', color: preparedCheckpointLaunchBlocked ? '#64748b' : 'white', padding: '0.28rem 0.5rem', fontSize: '0.75rem' }}
                    >
                      {preparedCheckpointLaunchBlocked
                        ? (t('live_lesson.choose_quiz_resource') || 'Choose a quiz resource to launch')
                        : (t('live_lesson.review_launch_checkpoint') || 'Review and launch')}
                    </button>
                  )}
                </div>
              </>
            )}
          </details>
          <div data-help-key="live_lesson_step_controls" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 5, marginTop: 6 }}>
            <button
              type="button"
              disabled={previousIndex < 0}
              onClick={() => selectAt(previousIndex)}
              style={previousIndex < 0 ? disabledButton : buttonBase}
              aria-label={t('live_lesson.previous') || 'Select previous lesson step'}
            >
              ← {t('common.previous') || 'Previous'}
            </button>
            <button
              type="button"
              disabled={nextIndex < 0}
              onClick={() => selectAt(nextIndex)}
              style={nextIndex < 0 ? disabledButton : buttonBase}
              aria-label={t('live_lesson.next') || 'Select next lesson step'}
            >
              {t('common.next') || 'Next'} →
            </button>
          </div>

          {steps.length >= 6 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginTop: 6 }}>
              <input
                type="search"
                data-live-lesson-step-filter="true"
                value={stepFilter}
                aria-label={t('live_lesson.filter_steps_aria') || 'Filter lesson steps'}
                placeholder={t('live_lesson.filter_steps_ph') || 'Filter steps…'}
                onChange={event => setStepFilter(event.target.value)}
                onKeyDown={event => {
                  if (event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey) return;
                  if (event.key === 'Escape' && stepFilter) {
                    event.preventDefault();
                    event.stopPropagation();
                    if (event.nativeEvent && typeof event.nativeEvent.stopPropagation === 'function') event.nativeEvent.stopPropagation();
                    setStepFilter('');
                  } else if (event.key === 'ArrowDown') {
                    const panel = event.currentTarget.closest('[data-live-lesson-run]');
                    const selectEl = panel && panel.querySelector('select[data-help-key="live_lesson_step_controls"]:not([disabled])');
                    if (selectEl && typeof selectEl.focus === 'function') {
                      event.preventDefault();
                      event.stopPropagation();
                      try { selectEl.focus(); } catch (_) {}
                    }
                  }
                }}
                style={{
                  minWidth: 0,
                  flex: 1,
                  minHeight: 44,
                  border: '1px solid #bfdbfe',
                  borderRadius: 7,
                  background: 'white',
                  color: '#0f172a',
                  padding: '0.3rem 0.45rem',
                  fontFamily: 'inherit',
                  fontSize: '0.75rem',
                }}
              />
              {normalizedStepFilter && (
                <button
                  type="button"
                  data-live-lesson-step-filter-clear="true"
                  onClick={(event) => {
                    const input = event.currentTarget.previousElementSibling;
                    setStepFilter('');
                    try { input && typeof input.focus === 'function' && input.focus(); } catch (_) {}
                  }}
                  style={{ ...buttonBase, padding: '0.25rem 0.45rem', fontSize: '0.75rem' }}
                >
                  {t('common.clear') || 'Clear'}
                </button>
              )}
            </div>
          )}

          <label
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              marginTop: 6,
              color: '#334155',
              fontSize: '0.75rem',
              fontWeight: 700,
            }}
          >
            <span style={{ flex: '0 0 auto' }}>{t('live_lesson.jump') || 'Choose step'}</span>
            <select
              data-help-key="live_lesson_step_controls"
              value={focusItem.id}
              onChange={event => setSelectedStepId(event.target.value)}
              aria-label={t('live_lesson.jump_aria') || 'Choose a lesson step'}
              style={{
                minWidth: 0,
                width: '100%',
                minHeight: 44,
                border: '1px solid #bfdbfe',
                borderRadius: 7,
                background: 'white',
                color: '#0f172a',
                padding: '0.3rem',
                fontFamily: 'inherit',
                fontSize: '0.75rem',
              }}
            >
              {filteredStepOptions.map(({ item, index }) => (
                <option key={item.id} value={item.id}>
                  {index + 1}. {getTitle(item)}
                </option>
              ))}
            </select>
          </label>

          {!preparationOnly && (
            <>
          <div
            style={{
              marginTop: 7,
              padding: '0.45rem',
              borderRadius: 8,
              border: '1px solid #93c5fd',
              background: '#dbeafe',
            }}
          >
            <label style={{ color: '#1e3a8a', fontSize: '0.75rem', fontWeight: 800 }}>
              {t('live_lesson.audience') || 'Audience'}
              <select
                data-help-key="live_lesson_audience_deliver"
                value={effectiveAudienceKey}
                onChange={event => setAudienceKey(event.target.value)}
                aria-label={t('live_lesson.audience_aria') || 'Choose who receives the selected lesson step'}
                style={{
                  width: '100%',
                  minHeight: 44,
                  marginTop: 3,
                  border: '1px solid #93c5fd',
                  borderRadius: 7,
                  background: 'white',
                  color: '#0f172a',
                  padding: '0.3rem',
                  fontFamily: 'inherit',
                  fontSize: '0.75rem',
                }}
              >
                {audiences.filter(audience => audience.kind === 'class').map(audience => (
                  <option key={audience.key} value={audience.key}>
                    {audience.label} ({audience.memberCount})
                  </option>
                ))}
                {audiences.some(audience => audience.kind === 'ready-only' || audience.kind === 'needs-time') && (
                  <optgroup label={_alloW2T("live_lesson.ui.pace_filters_group", "Pace filters")}>
                    {audiences.filter(audience => audience.kind === 'ready-only' || audience.kind === 'needs-time').map(audience => (
                      <option key={audience.key} value={audience.key}>
                        {audience.label} ({audience.memberCount})
                      </option>
                    ))}
                  </optgroup>
                )}
                {audiences.some(audience => audience.kind === 'group') && (
                  <optgroup label={t('live_lesson.groups') || 'Groups'}>
                    {audiences.filter(audience => audience.kind === 'group').map(audience => (
                      <option key={audience.key} value={audience.key}>
                        {audience.label} ({audience.memberCount})
                      </option>
                    ))}
                  </optgroup>
                )}
                {audiences.some(audience => audience.kind === 'student') && (
                  <optgroup label={t('live_lesson.individual_students') || 'Individual students'}>
                    {audiences.filter(audience => audience.kind === 'student').map(audience => (
                      <option key={audience.key} value={audience.key}>
                        {audience.label}
                      </option>
                    ))}
                  </optgroup>
                )}
              </select>
            </label>
            {selectedAudience && selectedAudience.kind === 'group' && selectedAudience.color && (
              <div
                data-live-lesson-audience-group-color={selectedAudience.color}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 5,
                  marginTop: 5,
                  padding: '0.18rem 0.48rem',
                  borderRadius: 999,
                  border: '1px solid #93c5fd',
                  background: 'white',
                  color: '#1e3a8a',
                  fontSize: '0.75rem',
                  fontWeight: 800,
                }}
              >
                <span
                  data-group-color-dot="true"
                  aria-hidden="true"
                  style={{
                    display: 'inline-block',
                    width: 9,
                    height: 9,
                    flexShrink: 0,
                    borderRadius: 999,
                    backgroundColor: selectedAudience.color,
                    border: '1.5px solid rgba(15, 23, 42, 0.35)',
                  }}
                />
                <span><bdi>{selectedAudience.label}</bdi> ({selectedAudience.memberCount})</span>
              </div>
            )}
            {(groupAudiences.length > 0 || savedGroupPresetCount > 0) && (
              <div
                data-live-lesson-group-summary=""
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  gap: 6,
                  marginTop: 5,
                  color: '#1e3a8a',
                  fontSize: '0.75rem',
                  fontWeight: 700,
                }}
              >
                {groupAudiences.length > 0 && (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }} aria-hidden="true">
                      {groupAudiences.slice(0, 6).filter(g => g.color).map(g => (
                        <span
                          key={g.key}
                          data-group-color-dot="true"
                          style={{
                            display: 'inline-block',
                            width: 8,
                            height: 8,
                            borderRadius: 999,
                            backgroundColor: g.color,
                            border: '1px solid rgba(15, 23, 42, 0.35)',
                          }}
                        />
                      ))}
                    </span>
                    <span>{_alloW2T("live_lesson.ui.groups_active_summary", "{count} groups active", { count: groupAudiences.length })}</span>
                  </span>
                )}
                {savedGroupPresetCount > 0 && (
                  <span data-live-lesson-saved-presets-count={savedGroupPresetCount}>
                    {groupAudiences.length > 0 ? '· ' : ''}
                    {_alloW2T("live_lesson.ui.saved_presets_count", "{count} saved presets", { count: savedGroupPresetCount })}
                  </span>
                )}
              </div>
            )}
            <button
              type="button"
              data-help-key="live_lesson_audience_deliver"
              disabled={!actionAvailable}
              onClick={deliverFocused}
              style={{
                ...(actionAvailable ? buttonBase : disabledButton),
                width: '100%',
                marginTop: 5,
                borderColor: actionAvailable ? '#1d4ed8' : '#cbd5e1',
                background: actionAvailable ? '#1d4ed8' : '#f8fafc',
                color: actionAvailable ? 'white' : '#64748b',
              }}
            >
              {actionLabel}
            </button>
            <div
              role="status"
              aria-live="polite"
              style={{ marginTop: 4, color: '#334155', fontSize: '0.75rem', lineHeight: 1.35 }}
            >
              {delivery.total > 0
                ? `${delivery.viewing} ${t('common.of') || 'of'} ${delivery.total} ${t('live_lesson.viewing_step') || 'last reported on this step'} (${deliveryPercent}%)`
                : (t('live_lesson.no_connected_audience') || 'No connected students in this audience yet.')}
            </div>
            {delivery.total > 0 && (
              <div
                data-live-delivery-progress=""
                aria-hidden="true"
                style={{
                  height: 5,
                  marginTop: 3,
                  overflow: 'hidden',
                  borderRadius: 999,
                  background: '#bfdbfe',
                }}
              >
                <span
                  style={{
                    display: 'block',
                    height: '100%',
                    width: `${deliveryPercent}%`,
                    background: '#1d4ed8',
                  }}
                />
              </div>
            )}
          </div>

          <p style={{ margin: '0.45rem 0 0', color: '#475569', fontSize: '0.75rem', lineHeight: 1.35 }}>
            {selectedAudience && selectedAudience.kind !== 'class'
              ? (t('live_lesson.targeting_hint') || 'Specific sends reuse the existing priority: individual overrides group, and group overrides class.')
              : teacherPaced
                ? (t('live_lesson.teacher_paced_hint') || 'Teacher-led: presenting follows this step on student screens.')
                : (t('live_lesson.student_paced_hint') || 'Student-paced: opening changes your view while students keep navigation control.')}
          </p>
            </>
          )}
        </>
      ))}
    </section>
  );
}

function LessonWalkthroughStageBar(props) {
  if (typeof React.useEffect === 'function') {
    React.useEffect(() => { _ensureLiveLessonRunA11yCss(); }, []);
  } else {
    _ensureLiveLessonRunA11yCss();
  }
  if (props && typeof props.t === 'function') _alloW2PropT = props.t;
  const {
    steps = [],
    currentIndex = 0,
    presenterCuesByResourceId = {},
    onChangePresenterCue = null,
    onPrev = () => {},
    onNext = () => {},
    onMoveStep = null,
    onReadAloud = null,
    autoPlayActive = false,
    autoReadActive = false,
    onToggleAutoPlay = null,
    onTeachLive = null,
    onReadinessCheck = null,
    studentViewOnly = false,
    hasTeacherOnlySteps = false,
    onToggleStudentViewOnly = null,
    onOpenDeliver = null,
    onExit = () => {},
    backgroundBuildProgress = null,
    onStopBackgroundBuild = null,
    alloVoiceActive = false,
    voiceSessionStatus = null,
    voiceStandbyActive = false,
    voiceWhisperAvailable = false,
    onToggleVoiceStandby = null,
    lastVoiceNarration = '',
    voiceInterimText = '',
    onVoiceQuickCommand = null,
    getTitle = item => String((item && (item.title || item.label || item.type)) || 'Resource'),
    isTeacher = true,
    t = key => key,
  } = props || {};
  const [cueOpen, setCueOpen] = React.useState(false);
  const barRef = React.useRef(null);
  const cueOpenRef = React.useRef(cueOpen);
  cueOpenRef.current = cueOpen;
  const restoreCueToggleFocusRef = React.useRef(false);
  React.useEffect(() => {
    if (!cueOpen && restoreCueToggleFocusRef.current) {
      restoreCueToggleFocusRef.current = false;
      try { barRef.current?.querySelector('[data-walkthrough-cue-toggle="true"]')?.focus(); } catch (_) {}
    }
  }, [cueOpen]);
  const step = steps[currentIndex] || null;
  const hasPrev = currentIndex > 0;
  const hasNext = currentIndex + 1 < steps.length;

  React.useEffect(() => {
    if (!step || typeof window === 'undefined') return undefined;
    const onKeyDown = (event) => {
      if (!event || event.defaultPrevented || event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229 || event.altKey || event.ctrlKey || event.metaKey) return;
      const target = event.target;
      const tag = String(target && target.tagName || '').toLowerCase();
      if (event.key === 'Escape') {
        try { if (target && tag === 'select' && typeof target.matches === 'function' && target.matches(':open')) return; } catch (_) {}
        if (cueOpenRef.current) {
          event.preventDefault();
          event.stopPropagation();
          restoreCueToggleFocusRef.current = true;
          setCueOpen(false);
          return;
        }
        if (target && (target.isContentEditable || tag === 'input' || tag === 'textarea' || tag === 'select')) return;
        event.preventDefault();
        onExit();
        return;
      }
      if (target && (target.isContentEditable || tag === 'input' || tag === 'textarea' || tag === 'select')) return;
      const isRtl = (typeof document !== 'undefined' && document.documentElement?.dir === 'rtl')
        || (barRef.current && typeof window.getComputedStyle === 'function' && window.getComputedStyle(barRef.current).direction === 'rtl');
      const nextKey = isRtl ? 'ArrowLeft' : 'ArrowRight';
      const prevKey = isRtl ? 'ArrowRight' : 'ArrowLeft';
      if (event.key === nextKey && hasNext) {
        event.preventDefault();
        onNext();
      } else if (event.key === prevKey && hasPrev) {
        event.preventDefault();
        onPrev();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [step, hasPrev, hasNext, onPrev, onNext, onExit]);
  const handleQuickChipsKeyDown = (event) => {
    if (event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey) return;
    const key = event.key;
    if (key !== 'ArrowRight' && key !== 'ArrowLeft' && key !== 'Home' && key !== 'End') return;
    const group = event.currentTarget;
    if (!group) return;
    const buttons = Array.from(group.querySelectorAll('button:not([disabled])')).filter(el => !el.hidden && el.getAttribute('aria-hidden') !== 'true');
    if (buttons.length < 2) return;
    const idx = buttons.indexOf(document.activeElement);
    if (idx === -1) return;
    const isRtl = (typeof window !== 'undefined' && typeof window.getComputedStyle === 'function' && window.getComputedStyle(group).direction === 'rtl')
      || (typeof document !== 'undefined' && document.documentElement?.dir === 'rtl');
    let nextIdx = idx;
    if (key === 'Home') nextIdx = 0;
    else if (key === 'End') nextIdx = buttons.length - 1;
    else if (key === 'ArrowRight') nextIdx = isRtl ? (idx - 1 + buttons.length) % buttons.length : (idx + 1) % buttons.length;
    else if (key === 'ArrowLeft') nextIdx = isRtl ? (idx + 1) % buttons.length : (idx - 1 + buttons.length) % buttons.length;
    event.preventDefault();
    event.stopPropagation();
    try { buttons[nextIdx].focus(); } catch (_) {}
  };

  if (!step) return null;
  const cue = normalizeLivePresenterCue(
    presenterCuesByResourceId && Object.prototype.hasOwnProperty.call(presenterCuesByResourceId, step.id)
      ? presenterCuesByResourceId[step.id]
      : null
  );
  const title = getTitle(step);
  const bgRunning = !!(backgroundBuildProgress && backgroundBuildProgress.running);
  const vState = String((voiceSessionStatus && voiceSessionStatus.state) || 'listening');
  const vBadge = voiceStandbyActive
    ? _alloW2T('walkthrough.voice_standby', 'Hey Allo Standby')
    : vState === 'speaking'
      ? _alloW2T('walkthrough.voice_speaking', 'Speaking')
      : vState === 'paused'
        ? _alloW2T('walkthrough.voice_paused', 'Paused')
        : _alloW2T('walkthrough.voice_listening', 'Listening');
  const wtQuickHints = [
    'Read this',
    hasNext ? 'Next step' : 'Previous step',
    autoPlayActive ? 'Pause walkthrough' : 'Play walkthrough',
    'Exit preview'
  ];
  return (
    <div
      ref={barRef}
      data-lesson-walkthrough-bar="true"
      role="region"
      aria-label={_alloW2T('walkthrough.stage_aria', 'Lesson Preview Walkthrough')}
      className="no-print sticky top-0 z-30 mb-3 rounded-2xl border-2 border-indigo-400 bg-indigo-950 px-3.5 py-2.5 text-white shadow-lg"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-indigo-700 px-2.5 py-0.5 text-xs font-black uppercase tracking-wider text-indigo-100">
              {_alloW2T('walkthrough.private_preview', 'Private Preview')} · {currentIndex + 1}/{steps.length}
            </span>
            <span className="truncate text-sm font-black text-white">{title}</span>
            {step.studentSafe === false && (
              <span className="rounded-full bg-amber-300 px-2 py-0.5 text-xs font-black text-amber-950">
                {_alloW2T('walkthrough.teacher_only', 'Teacher only')}
              </span>
            )}
            {bgRunning && (
              <span
                data-walkthrough-bg-build="true"
                className="inline-flex items-center gap-1.5 rounded-full bg-sky-500/20 border border-sky-300/60 px-2.5 py-0.5 text-xs font-bold text-sky-100"
              >
                <span aria-hidden="true">⏳</span>
                {_alloW2T('walkthrough.building_bg', 'Building')} {Number(backgroundBuildProgress.completedCount) || 0}/{Number(backgroundBuildProgress.totalCount) || 0}
                {typeof onStopBackgroundBuild === 'function' && (
                  <button
                    type="button"
                    data-walkthrough-stop-bg="true"
                    onClick={onStopBackgroundBuild}
                    className="ms-1 min-h-11 min-w-11 inline-flex items-center justify-center rounded bg-sky-900 px-2.5 py-1 text-xs font-black text-white hover:bg-sky-800"
                  >
                    {_alloW2T('common.stop', 'Stop')}
                  </button>
                )}
              </span>
            )}
          </div>
          {(cue.sayAsk || cue.nextMove) && (
            <p className="mt-1 truncate text-xs text-indigo-100">
              {cue.sayAsk ? `💬 ${cue.sayAsk}` : `→ ${cue.nextMove}`}
            </p>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            data-walkthrough-prev="true"
            disabled={!hasPrev}
            onClick={onPrev}
            className="min-h-11 rounded-xl border border-indigo-400 bg-indigo-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-indigo-800 disabled:opacity-40"
          >
            ‹ {_alloW2T('common.previous', 'Prev')}
          </button>
          {typeof onReadAloud === 'function' && (
            <button
              type="button"
              data-walkthrough-read="true"
              onClick={onReadAloud}
              className="min-h-11 rounded-xl bg-emerald-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-800"
            >
              🔊 {_alloW2T('walkthrough.read_aloud', 'Read Aloud')}
            </button>
          )}
          {steps.length > 1 && typeof onToggleAutoPlay === 'function' && (
            <button
              type="button"
              data-walkthrough-autoplay="true"
              aria-pressed={!!autoPlayActive}
              onClick={onToggleAutoPlay}
              className={`min-h-11 rounded-xl border px-3 py-1.5 text-xs font-bold ${autoPlayActive ? 'border-amber-300 bg-amber-400 text-amber-950 hover:bg-amber-300' : 'border-indigo-400 bg-indigo-900 text-indigo-100 hover:bg-indigo-800'}`}
            >
              {autoPlayActive
                ? (autoReadActive ? `⏸ ${_alloW2T('walkthrough.pause_auto_read', 'Pause Auto-Read')}` : `⏸ ${_alloW2T('walkthrough.pause_tour', 'Pause Tour')}`)
                : `▶ ${_alloW2T('walkthrough.auto_tour', 'Auto-Preview')}`}
            </button>
          )}
          <button
            type="button"
            data-walkthrough-next="true"
            disabled={!hasNext}
            onClick={onNext}
            className="min-h-11 rounded-xl border border-indigo-400 bg-indigo-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-indigo-800 disabled:opacity-40"
          >
            {_alloW2T('common.next', 'Next')} ›
          </button>
          {steps.length > 1 && typeof onMoveStep === 'function' && (
            <span className="inline-flex items-center gap-1" role="group" aria-label={_alloW2T('walkthrough.reorder_aria', 'Reorder step')}>
              <button
                type="button"
                data-walkthrough-move-up="true"
                disabled={!hasPrev}
                onClick={() => onMoveStep('up')}
                title={_alloW2T('walkthrough.move_up_title', 'Move this step earlier')}
                aria-label={_alloW2T('walkthrough.move_up_title', 'Move this step earlier')}
                className="min-h-11 min-w-11 rounded-xl border border-indigo-400 bg-indigo-900 px-2.5 py-1.5 text-xs font-black text-indigo-100 hover:bg-indigo-800 disabled:opacity-40"
              >
                ↑
              </button>
              <button
                type="button"
                data-walkthrough-move-down="true"
                disabled={!hasNext}
                onClick={() => onMoveStep('down')}
                title={_alloW2T('walkthrough.move_down_title', 'Move this step later')}
                aria-label={_alloW2T('walkthrough.move_down_title', 'Move this step later')}
                className="min-h-11 min-w-11 rounded-xl border border-indigo-400 bg-indigo-900 px-2.5 py-1.5 text-xs font-black text-indigo-100 hover:bg-indigo-800 disabled:opacity-40"
              >
                ↓
              </button>
            </span>
          )}
          {isTeacher && typeof onChangePresenterCue === 'function' && (
            <button
              type="button"
              data-walkthrough-cue-toggle="true"
              aria-expanded={cueOpen}
              onClick={() => setCueOpen(v => !v)}
              className="min-h-11 rounded-xl border border-indigo-400 bg-indigo-900 px-3 py-1.5 text-xs font-bold text-indigo-100 hover:bg-indigo-800"
            >
              📝 {_alloW2T('walkthrough.cue_btn', 'Cue')}
            </button>
          )}
          {typeof onReadinessCheck === 'function' && (
            <button
              type="button"
              data-walkthrough-readiness="true"
              onClick={onReadinessCheck}
              className="min-h-11 rounded-xl border border-indigo-300 bg-indigo-900 px-3 py-1.5 text-xs font-bold text-indigo-100 hover:bg-indigo-800"
            >
              ✓ {_alloW2T('walkthrough.readiness_btn', 'Ready Check')}
            </button>
          )}
          {isTeacher && hasTeacherOnlySteps && typeof onToggleStudentViewOnly === 'function' && (
            <button
              type="button"
              data-walkthrough-student-filter="true"
              aria-pressed={!!studentViewOnly}
              onClick={onToggleStudentViewOnly}
              className={`min-h-11 rounded-xl border px-3 py-1.5 text-xs font-bold ${studentViewOnly ? 'border-emerald-300 bg-emerald-400 text-emerald-950 hover:bg-emerald-300' : 'border-indigo-300 bg-indigo-900 text-indigo-100 hover:bg-indigo-800'}`}
            >
              {studentViewOnly ? `👁️ ${_alloW2T('walkthrough.student_view_on', 'Student View')}` : `📋 ${_alloW2T('walkthrough.full_deck', 'Full Deck')}`}
            </button>
          )}
          {isTeacher && typeof onTeachLive === 'function' && (
            <button
              type="button"
              data-walkthrough-teach-live="true"
              onClick={onTeachLive}
              className="min-h-11 rounded-xl border border-sky-300 bg-sky-900 px-3 py-1.5 text-xs font-bold text-sky-100 hover:bg-sky-800"
            >
              📡 {_alloW2T('walkthrough.teach_live', 'Teach Live')}
            </button>
          )}
          {typeof onOpenDeliver === 'function' && (
            <button
              type="button"
              data-walkthrough-deliver="true"
              onClick={onOpenDeliver}
              className="min-h-11 rounded-xl border border-emerald-300 bg-emerald-900 px-3 py-1.5 text-xs font-bold text-emerald-100 hover:bg-emerald-800"
            >
              🖨️ {_alloW2T('walkthrough.deliver', 'Save / Deliver')}
            </button>
          )}
          <button
            type="button"
            data-walkthrough-exit="true"
            onClick={onExit}
            className="min-h-11 rounded-xl bg-white px-3 py-1.5 text-xs font-black text-indigo-950 hover:bg-indigo-50"
          >
            ✕ {_alloW2T('walkthrough.exit', 'Exit Preview')}
          </button>
        </div>
      </div>
      {alloVoiceActive && (
        <div
          data-walkthrough-voice-strip="true"
          className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-indigo-500/50 bg-indigo-900/70 px-2.5 py-1.5 text-xs"
        >
          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-500/20 border border-emerald-400/50 px-2 py-0.5 font-black text-emerald-200">
              <span aria-hidden="true">🎙️</span>
              {vBadge}
            </span>
            <span aria-live="polite" data-voice-interim={String(voiceInterimText || '').trim() ? 'true' : undefined} className={`min-w-0 truncate ${String(voiceInterimText || '').trim() ? 'italic text-amber-200 font-semibold' : 'text-indigo-100'}`}>
              {String(voiceInterimText || '').trim()
                ? _alloW2T('walkthrough.voice_hearing', 'Hearing: “{text}”', { text: String(voiceInterimText).trim() })
                : (lastVoiceNarration || _alloW2T('walkthrough.voice_hint', 'Say read this, next step, play walkthrough, or exit preview.'))}
            </span>
          </div>
          <div data-walkthrough-quick-chips="true" role="group" aria-label={_alloW2T('walkthrough.voice_shortcuts_aria', 'Voice quick commands')} onKeyDown={handleQuickChipsKeyDown} className="flex flex-wrap items-center gap-1">
            {voiceWhisperAvailable && typeof onToggleVoiceStandby === 'function' && (
              <button
                type="button"
                data-walkthrough-standby-toggle="true"
                aria-pressed={!!voiceStandbyActive}
                onClick={onToggleVoiceStandby}
                className={`min-h-11 rounded-full border px-3 py-1.5 text-xs font-bold ${voiceStandbyActive ? 'border-amber-300 bg-amber-400 text-amber-950' : 'border-indigo-400 bg-indigo-950 text-indigo-100 hover:bg-indigo-800'}`}
              >
                {voiceStandbyActive ? 'Hey Allo On' : 'Hey Allo'}
              </button>
            )}
            {wtQuickHints.map((phrase) => (
              <button
                key={phrase}
                type="button"
                data-walkthrough-quick-chip={phrase}
                onClick={() => { if (typeof onVoiceQuickCommand === 'function') onVoiceQuickCommand(phrase); }}
                className="min-h-11 rounded-full border border-indigo-400/60 bg-indigo-950/80 px-3 py-1.5 text-xs font-semibold text-indigo-100 hover:bg-indigo-800"
              >
                “{phrase}”
              </button>
            ))}
          </div>
        </div>
      )}
      {cueOpen && isTeacher && typeof onChangePresenterCue === 'function' && (
        <div data-walkthrough-cue-editor="true" className="mt-2.5 grid grid-cols-1 gap-2 rounded-xl bg-indigo-900/80 p-2.5 sm:grid-cols-2">
          <label className="block text-xs font-bold text-indigo-100">
            {_alloW2T('live_lesson.cue_say_ask', 'Private cue — Say / ask')}
            <input
              type="text"
              value={cue.sayAsk}
              onChange={(e) => onChangePresenterCue(step.id, { sayAsk: e.target.value })}
              placeholder={_alloW2T('live_lesson.cue_say_ask_placeholder', 'Opening question or transition prompt…')}
              className="mt-1 min-h-11 w-full rounded-lg border border-indigo-400 bg-white px-2.5 py-1.5 text-xs text-slate-900"
            />
          </label>
          <label className="block text-xs font-bold text-indigo-100">
            {_alloW2T('live_lesson.cue_next_move', 'Private cue — Next move')}
            <input
              type="text"
              value={cue.nextMove}
              onChange={(e) => onChangePresenterCue(step.id, { nextMove: e.target.value })}
              placeholder={_alloW2T('live_lesson.cue_next_move_placeholder', 'Transition to next resource or check…')}
              className="mt-1 min-h-11 w-full rounded-lg border border-indigo-400 bg-white px-2.5 py-1.5 text-xs text-slate-900"
            />
          </label>
        </div>
      )}
    </div>
  );
}

// Resolve controls for this render only. State and timers remain owned by the host.
LessonWalkthroughStageBar.createHostProps = function createHostProps({
  _getWalkthroughSteps, walkthroughIndex, isTeacherMode, isParentMode, isIndependentMode,
  livePresenterCuesByResourceId, updateLivePresenterCue, navigateWalkthrough, alloVoiceActive,
  moveWalkthroughStep, addToast, stopWalkthroughAutoPlay, startReadThisPage, walkthroughAutoPlay,
  walkthroughAutoRead, walkthroughAutoPlayRef, setWalkthroughAutoPlay, _formatWalkthroughNarration,
  scheduleWalkthroughAutoAdvance, exitLessonWalkthrough, setShowSessionStartOptions,
  walkthroughStudentOnly, invokeWalkthroughVoiceAction, openExportPreview, lessonMapPackProgress,
  lessonMapVoiceSurfaceRef, alloVoiceSessionStatus, handleToggleVoiceStandby, lastVoiceNarration,
  voiceInterimText, handleVoiceQuickCommand, getDefaultTitle, t,
}) {
  const _wtSteps = _getWalkthroughSteps();
  const _wtAllSteps = _getWalkthroughSteps(true);
  const _wtHasTeacherOnly = _wtAllSteps.some(it => it && it.studentSafe === false);
  const _wtIdx = _wtSteps.length ? Math.max(0, Math.min(_wtSteps.length - 1, walkthroughIndex)) : 0;
  const _wtIsTeacher = !!(isTeacherMode && !(isParentMode || isIndependentMode));
  const _wtLoopState = window.__alloVoiceLoop && typeof window.__alloVoiceLoop.getState === 'function' ? window.__alloVoiceLoop.getState() : null;
  return {
      steps: _wtSteps,
      currentIndex: _wtIdx,
      presenterCuesByResourceId: livePresenterCuesByResourceId,
      onChangePresenterCue: updateLivePresenterCue,
      onPrev: () => navigateWalkthrough(_wtIdx - 1, { stepsOverride: _wtSteps, speakViaLoop: alloVoiceActive }),
      onNext: () => navigateWalkthrough(_wtIdx + 1, { stepsOverride: _wtSteps, speakViaLoop: alloVoiceActive }),
      onMoveStep: (dir) => {
        const res = moveWalkthroughStep(dir);
        if (res && res.narration) addToast(res.narration, res.ok === false ? 'info' : 'success');
      },
      onReadAloud: () => { stopWalkthroughAutoPlay(); startReadThisPage(); },
      autoPlayActive: walkthroughAutoPlay,
      autoReadActive: walkthroughAutoRead,
      onToggleAutoPlay: () => {
        if (walkthroughAutoPlay) {
          stopWalkthroughAutoPlay();
        } else if (_wtSteps.length > 1) {
          walkthroughAutoPlayRef.current = true;
          setWalkthroughAutoPlay(true);
          if (alloVoiceActive && window.__alloVoiceLoop && typeof window.__alloVoiceLoop.announceProgress === 'function') {
            window.__alloVoiceLoop.announceProgress(_formatWalkthroughNarration(_wtSteps[_wtIdx], _wtIdx, _wtSteps.length, { includeHelp: false }));
          }
          scheduleWalkthroughAutoAdvance(2500);
        }
      },
      onTeachLive: _wtIsTeacher ? () => { exitLessonWalkthrough({ returnToMap: false }); setShowSessionStartOptions(true); } : null,
      onReadinessCheck: () => {
        const liveApi = window.AlloModules && window.AlloModules.LiveLessonRun;
        const msg = liveApi && typeof liveApi.buildWalkthroughReadinessSummary === 'function'
          ? liveApi.buildWalkthroughReadinessSummary(_wtSteps, livePresenterCuesByResourceId, { isTeacher: _wtIsTeacher })
          : `Lesson readiness check: ${_wtSteps.length} steps ready.`;
        addToast(msg, 'info');
        try { if (window.alloAnnounce) window.alloAnnounce(msg); } catch (_) {}
        if (alloVoiceActive && window.__alloVoiceLoop && typeof window.__alloVoiceLoop.announceProgress === 'function') {
          window.__alloVoiceLoop.announceProgress(msg);
        }
      },
      studentViewOnly: walkthroughStudentOnly,
      hasTeacherOnlySteps: _wtHasTeacherOnly,
      onToggleStudentViewOnly: _wtIsTeacher ? () => {
        const nextVal = !walkthroughStudentOnly;
        invokeWalkthroughVoiceAction('student_filter', { studentOnly: nextVal }).then(res => {
          if (res && res.narration) addToast(res.narration, res.ok === false ? 'info' : 'success');
        }).catch(() => {});
      } : null,
      onOpenDeliver: () => { exitLessonWalkthrough({ returnToMap: false }); openExportPreview('print'); },
      onExit: () => exitLessonWalkthrough({ returnToMap: true }),
      backgroundBuildProgress: lessonMapPackProgress,
      onStopBackgroundBuild: () => {
        if (lessonMapVoiceSurfaceRef.current && typeof lessonMapVoiceSurfaceRef.current.invoke === 'function') {
          lessonMapVoiceSurfaceRef.current.invoke('stopBuild', {});
        }
      },
      alloVoiceActive,
      voiceSessionStatus: alloVoiceSessionStatus,
      voiceStandbyActive: !!(_wtLoopState && _wtLoopState.standby),
      voiceWhisperAvailable: !!(_wtLoopState && _wtLoopState.engine === 'whisper'),
      onToggleVoiceStandby: handleToggleVoiceStandby,
      lastVoiceNarration,
      voiceInterimText,
      onVoiceQuickCommand: handleVoiceQuickCommand,
      getTitle: item => String((item && (item.title || item.label)) || getDefaultTitle(item && item.type)),
      isTeacher: _wtIsTeacher,
      t,
  };
};
