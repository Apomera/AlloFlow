/* Shared response boundary for Memory Aid and Applied Challenge. */
(function () {
  'use strict';
  if (typeof window !== 'object' || !window) return;
  function _ensureStudioResponseA11yCss() {
    if (typeof document === 'undefined' || !document.head) return;
    if (document.getElementById('allo-studio-response-a11y-css')) return;
    try {
      const s = document.createElement('style');
      s.id = 'allo-studio-response-a11y-css';
      const SC = '[data-studio-response-ui]';
      const RT_LIGHT = 'html[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) body';
      const DARK_P = ['html.dark body', 'html.theme-dark body', 'html[data-reading-theme="dark"] body', 'html body.dark', 'html body.theme-dark', 'html body[data-reading-theme="dark"]', 'html body .dark', 'html body .theme-dark', 'html body [data-reading-theme="dark"]'];
      const HC_P = ['html.theme-contrast body', 'html[data-reading-theme="highContrast"] body', 'html body.theme-contrast', 'html body[data-reading-theme="highContrast"]', 'html body .theme-contrast', 'html body [data-reading-theme="highContrast"]'];
      const on = (prefixes, suffix) => prefixes.map(p => `${p} ${SC}:not(:where(.allo-rt-light *))${suffix}`).join(', ');
      const selfOn = (prefixes, sel) => prefixes.map(p => `${p} ${sel}:not(:where(.allo-rt-light *))`).join(', ');
      s.textContent = `
${SC} { min-inline-size: 0; overflow-wrap: anywhere; }
${SC} button, ${SC} summary { touch-action: manipulation; min-block-size: 44px; max-inline-size: 100%; white-space: normal; }
${SC} :focus-visible { outline: 3px solid #2563eb !important; outline-offset: 2px !important; }
@media (prefers-reduced-motion: reduce) {
  ${SC}, ${SC} * { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; }
}
@media (forced-colors: active) {
  ${SC}, ${SC} li { background: Canvas !important; color: CanvasText !important; border-color: CanvasText !important; }
  ${SC} button, ${SC} summary { background: ButtonFace !important; color: ButtonText !important; border: 2px solid ButtonText !important; }
  ${SC} :focus-visible { outline: 3px solid Highlight !important; outline-offset: 2px !important; }
}
@media screen {
  ${RT_LIGHT} [data-studio-response-ui] { color: var(--allo-rt-fg, #1f2937) !important; }
  ${RT_LIGHT} [data-studio-response-ui] p,
  ${RT_LIGHT} [data-studio-response-ui] span,
  ${RT_LIGHT} [data-studio-response-ui] .text-slate-600,
  ${RT_LIGHT} [data-studio-response-ui] .text-slate-700,
  ${RT_LIGHT} [data-studio-response-ui="backup-msg"] { color: var(--allo-rt-fg, #1f2937) !important; }
  ${RT_LIGHT} [data-studio-response-ui="conflict"] { background-color: var(--allo-rt-surface, #faf5eb) !important; color: var(--allo-rt-fg, #1f2937) !important; border-color: var(--allo-rt-border, #b45309) !important; }
  ${RT_LIGHT} [data-studio-response-ui="conflict"] li,
  ${RT_LIGHT} [data-studio-response-ui] button,
  ${RT_LIGHT} [data-studio-response-ui] summary { background-color: var(--allo-rt-control, var(--allo-rt-surface-raised, #fffdf8)) !important; color: var(--allo-rt-fg, #1f2937) !important; border-color: var(--allo-rt-border, #94a3b8) !important; }

  ${selfOn(DARK_P, '[data-studio-response-ui]')} { color: #f1f5f9 !important; }
  ${selfOn(DARK_P, '[data-studio-response-ui="conflict"]')} { background-color: #3b2608 !important; color: #fef3c7 !important; border-color: #d97706 !important; }
  ${selfOn(DARK_P, '[data-studio-response-ui="conflict"] p')} { color: #fef3c7 !important; }
  ${selfOn(DARK_P, '[data-studio-response-ui="conflict"] li')} { background-color: #1e293b !important; color: #f1f5f9 !important; border-color: #b45309 !important; }
  ${selfOn(DARK_P, '[data-studio-response-ui="conflict"] li p')} { color: #f1f5f9 !important; }
  ${on(DARK_P, ' button')}, ${on(DARK_P, ' summary')} { background-color: #1e293b !important; color: #f8fafc !important; border-color: #64748b !important; }
  ${on(DARK_P, ' button.border-amber-700')} { background-color: #78350f !important; color: #fef3c7 !important; border-color: #f59e0b !important; }
  ${on(DARK_P, ' button:hover:not(:disabled)')} { background-color: #334155 !important; }
  ${on(DARK_P, ' .text-slate-600')}, ${on(DARK_P, ' .text-slate-700')}, ${selfOn(DARK_P, '[data-studio-response-ui="backup-msg"]')} { color: #cbd5e1 !important; }

  ${selfOn(HC_P, '[data-studio-response-ui]')} { background-color: #000000 !important; color: #ffffff !important; }
  ${selfOn(HC_P, '[data-studio-response-ui="conflict"]')}, ${selfOn(HC_P, '[data-studio-response-ui="conflict"] li')} { background-color: #000000 !important; color: #ffffff !important; border: 2px solid #ffff00 !important; }
  ${on(HC_P, ' p')}, ${on(HC_P, ' span')}, ${selfOn(HC_P, '[data-studio-response-ui="backup-msg"]')} { color: #ffffff !important; }
  ${on(HC_P, ' button')}, ${on(HC_P, ' summary')} { background-color: #000000 !important; color: #ffffff !important; border: 2px solid #ffffff !important; }
  ${on(HC_P, ' button[aria-pressed="true"]')} { background-color: #000000 !important; color: #ffff00 !important; border: 2px solid #ffff00 !important; box-shadow: inset 0 0 0 2px #ffff00 !important; }
  ${on(HC_P, ' :focus-visible')} { outline: 3px solid #ffff00 !important; outline-offset: 2px !important; }
}`;
      document.head.appendChild(s);
    } catch (_) {}
  }
  _ensureStudioResponseA11yCss();
  function _announceStudioResponseStatus(message) {
    const text = typeof message === 'string' ? message.trim() : '';
    if (!text) return;
    try {
      if (typeof document !== 'undefined' && document.body) {
        let region = document.getElementById('allo-studio-response-status');
        if (!region) {
          region = document.createElement('div');
          region.id = 'allo-studio-response-status';
          region.setAttribute('role', 'status');
          region.setAttribute('aria-live', 'polite');
          region.setAttribute('aria-atomic', 'true');
          region.style.cssText = 'position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0';
          document.body.appendChild(region);
        }
        region.textContent = '';
        region.textContent = text;
      }
      if (typeof window !== 'undefined' && typeof window.announceToSR === 'function') window.announceToSR(text);
    } catch (_) {}
  }
  const _srStr = v => {
    if (v === undefined || v === null) return '';
    if (typeof v === 'string') return v;
    if (typeof v === 'number' || typeof v === 'boolean' || typeof v === 'bigint') return String(v);
    try { return String(v); } catch (_) { return ''; }
  };
  const _srFinite = (v, fallback) => {
    if (typeof v === 'number') return Number.isFinite(v) ? v : fallback;
    if (typeof v === 'string' && v.trim() !== '') { const n = Number(v); return Number.isFinite(n) ? n : fallback; }
    return fallback;
  };
  const isBlockedKey = key => key === '__proto__' || key === 'constructor' || key === 'prototype';
  const safeIdKey = (raw, fallback) => {
    const s = _srStr(raw);
    return isBlockedKey(s) ? ('id-' + s) : (s || fallback);
  };
  const memoryFields = ['studentConnections', 'studentDraft', 'studentReasoning', 'feedback', 'coachHint', 'visualPrompt', 'visualAlt', 'visualImage', 'visualSource', 'visualCheck', 'visualReview', 'visualAltSource', 'visualStatus', 'visualNeedsReview', 'visualReviewBasis'];
  const appliedFields = ['sourceRecords', 'reasoningReferences', 'workspace', 'evidenceLedger', 'criteriaCheck', 'validationCycles', 'stressTest', 'feedback', 'coachHint'];
  const noteFields = ['title', 'author', 'pageRange', 'cues', 'notes', 'summary', 'question', 'hypothesis', 'materials', 'procedure', 'data', 'analysis', 'conclusion', 'favoriteLine', 'thinkings', 'connection', 'entries', 'blanks', 'notesExtra', 'pairs', 'connections', 'feedback', 'feedbackCount', 'prevFeedbackScore'];
  const anchorFields = ['studentAnswers', 'feedback', 'prevFeedbackScore'];
  // Learner-owned Notes fields: teacher authoring never writes them into the shared resource.
  const noteLearnerRows = { notes: 'text', entries: 'response', blanks: 'studentAnswer' };
  const noteLearnerKeys = data => ['summary', 'hypothesis', 'data', 'analysis', 'conclusion', 'thinkings', 'connection', 'notesExtra', 'connections', 'feedback', 'feedbackCount', 'prevFeedbackScore'].concat(data?.templateType === 'reading-response' ? ['favoriteLine', 'question', 'pageRange'] : []);
  // Memory Aid visuals stay teacher-owned unless the card is student-authored and the learner changed them.
  const memoryLearnerFields = ['studentConnections', 'studentDraft', 'studentReasoning', 'feedback', 'coachHint', 'cueFactBasis', 'visualReviewBasis'];
  function memoryCueFactBasis(card) {
    const shared = window.AlloModules?.MemoryAid?.exportRules?.cueFactBasis;
    if (typeof shared === 'function') return shared(card);
    const fold = (value, max) => _srStr(value).slice(0, max).normalize('NFKC').toLocaleLowerCase().replace(/\s+/g, ' ').trim();
    const facts = (Array.isArray(card?.essentialFacts || card?.facts) ? card.essentialFacts || card.facts : []).slice(0, 10).map(value => _srStr(value).slice(0, 600).trim()).filter(Boolean);
    const text = [fold(card?.target || card?.concept, 1000), ...facts.map(value => fold(value, 1000))].join('\n').slice(0, 24000);
    let hash = 2166136261;
    for (let index = 0; index < text.length; index++) hash = Math.imul(hash ^ text.charCodeAt(index), 16777619);
    return 'memory-cue-facts-v1:' + (hash >>> 0).toString(36);
  }
  const memoryImageHashes = new Map();
  function memoryVisualHash(text) {
    let hash = 2166136261;
    for (let index = 0; index < text.length; index++) hash = Math.imul(hash ^ text.charCodeAt(index), 16777619);
    return text.length.toString(36) + ':' + (hash >>> 0).toString(36);
  }
  function memoryVisualImageBasis(value) {
    const image = typeof value === 'string' ? value : '';
    if (memoryImageHashes.has(image)) return memoryImageHashes.get(image);
    const hash = memoryVisualHash(image);
    // Cover eight template and eight learner pictures without rehashing data URLs on every keystroke.
    if (memoryImageHashes.size >= 16) memoryImageHashes.delete(memoryImageHashes.keys().next().value);
    memoryImageHashes.set(image, hash);
    return hash;
  }
  function memoryVisualReviewBasis(base, card) {
    const context = row => ['type', 'mode', 'studentDraft', 'aiExample', 'scaffoldStarter', 'mapping'].map(key => typeof row?.[key] === 'string' ? row[key] : '');
    return 'memory-visual-review-v1:' + memoryVisualHash(JSON.stringify([
      memoryCueFactBasis(base || card), context(base), context(card),
      memoryVisualImageBasis(base?.visualImage), memoryVisualImageBasis(card?.visualImage),
    ]));
  }
  function memoryOwned(card, base, writing, previous) {
    card = card && typeof card === 'object' ? card : {};
    const out = pick(card, memoryLearnerFields), value = (row, key) => row?.[key] ?? null;
    if (typeof out.cueFactBasis === 'string') out.cueFactBasis = out.cueFactBasis.slice(0, 80);
    else delete out.cueFactBasis;
    if (typeof out.visualReviewBasis === 'string') out.visualReviewBasis = out.visualReviewBasis.slice(0, 160);
    else delete out.visualReviewBasis;
    if (writing && typeof card.studentDraft === 'string' && card.studentDraft.trim() && !out.cueFactBasis && !card.studentCueNeedsReview) out.cueFactBasis = memoryCueFactBasis(base || card);
    const differs = key => { const a = value(card, key), b = value(base, key); return typeof a === 'object' || typeof b === 'object' ? !same(a, b) : a !== b; };
    // A new picture/description or an explicit release of the shown hold approves current context.
    // Existing learner pictures differ from the template on every save; that is not a new approval.
    const prior = previous || base;
    const canApprove = previous || !out.visualReviewBasis;
    if (writing && canApprove && card.visualImage && card.visualNeedsReview === false
      && ((prior?.visualNeedsReview === true) || (base?.mode === 'student-authored'
        && (card.visualImage !== prior?.visualImage || (typeof card.visualAlt === 'string' && card.visualAlt.trim() && card.visualAlt !== prior?.visualAlt))))) {
      out.visualReviewBasis = memoryVisualReviewBasis(base, card);
    }
    if (own(card, 'visualNeedsReview') && (!writing || differs('visualNeedsReview'))) out.visualNeedsReview = card.visualNeedsReview;
    if (base?.mode !== 'student-authored') return out;
    const ownPicture = !writing || differs('visualImage');
    memoryFields.filter(key => key.startsWith('visual') && !['visualNeedsReview', 'visualReviewBasis'].includes(key) && own(card, key)).forEach(key => {
      if (ownPicture || (key === 'visualCheck' ? card[key] && differs(key) : ['visualPrompt', 'visualAlt'].includes(key) ? differs(key) : key === 'visualAltSource' && differs('visualAlt'))) out[key] = card[key];
    });
    return out;
  }
  const memoryLearnerAlt = (card, base) => base?.mode === 'student-authored' && typeof card?.visualAlt === 'string' && !!card.visualAlt.trim() && card.visualAlt !== (base.visualAlt || '') && !['vision', 'planning'].includes(card.visualAltSource);
  const supports =type => ['memory-aid', 'applied-challenge', 'note-taking', 'anchor-chart'].includes(type);
  const same = (a,b) => { try { return JSON.stringify(a) === JSON.stringify(b); } catch (_) { return false; } };
  const own = (obj, prop) => !!obj && Object.prototype.hasOwnProperty.call(obj, prop);
  const hasId = value => value !== null && value !== undefined && value !== '';
  const noteRowId = (row, key, idx) => hasId(row?.id) ? safeIdKey(row.id, (key === 'blanks' ? 'blank-' : key + '-') + idx) : (key === 'blanks' ? 'blank-' : key + '-') + idx;
  function anchorSections(data) {
    const seen = new Set();
    return (Array.isArray(data?.sections) ? data.sections : []).filter(record).map((section, index) => {
      const baseId = hasId(section.id) ? safeIdKey(section.id, 'section-' + index) : 'section-' + index;
      let id = baseId, s = index;
      while (seen.has(id)) { id = baseId + '-' + s; s++; }
      seen.add(id);
      const bulletSeen = new Set();
      const bullets = Array.isArray(section.bullets) ? section.bullets : [];
      const bulletIds = bullets.map((_, i) => {
        const rawKey = Array.isArray(section.bulletIds) ? section.bulletIds[i] : undefined;
        const baseKey = hasId(rawKey) ? safeIdKey(rawKey, id + '-bullet-' + i) : id + '-bullet-' + i;
        let key = baseKey, b = i;
        while (bulletSeen.has(key)) { key = baseKey + '-' + b; b++; }
        bulletSeen.add(key);
        return key;
      });
      return { ...section, id, bullets, bulletIds };
    });
  }
  function anchorAnswers(data, value) {
    return Object.fromEntries(anchorSections(data).map(section => {
      const secVal = own(value, section.id) && value[section.id] && typeof value[section.id] === 'object' ? value[section.id] : null;
      return [section.id, Object.fromEntries(section.bulletIds.map((id, i) => {
        const raw = secVal ? (own(secVal, id) ? secVal[id] : (own(secVal, String(i)) ? secVal[String(i)] : '')) : '';
        return [id, _srStr(raw).slice(0,12000)];
      }))];
    }));
  }
  // AI feedback stays while the learner revises; a submission marks whether it was
  // about an earlier draft, from the fingerprint the view stored with it.
  function anchorDraftFingerprint(answers) {
    let text = '{}';
    try { text = JSON.stringify(answers || {}) || '{}'; } catch (_) { text = '{}'; }
    let hash = 2166136261;
    for (let i = 0; i < text.length; i++) hash = Math.imul(hash ^ text.charCodeAt(i), 16777619);
    return 'anchor-v1:' + (hash >>> 0).toString(16);
  }
  function markedFeedback(feedback, draft, legacy) {
    if (!record(feedback)) return feedback;
    if (typeof draft !== 'string') return undefined;
    const fp = feedback.draftFingerprint;
    return { ...feedback, earlierDraft: !fp || (fp !== draft && fp !== legacy) };
  }
  function legacyNotes(data) {
    if (!record(data)) return {};
    const base = pick(data, ['notes', 'summary', 'hypothesis', 'data', 'analysis', 'conclusion', 'thinkings', 'connection', 'notesExtra', 'connections', 'feedback', 'feedbackCount', 'prevFeedbackScore']);
    if (data.templateType === 'reading-response') Object.assign(base,pick(data,['favoriteLine','question','pageRange']));
    if (Array.isArray(data.entries)) base.entries = data.entries.map((row, i) => { const r = record(row) ? row : {}; return { id: noteRowId(r, 'entries', i), response: r.response || '' }; });
    if (Array.isArray(data.blanks)) base.blanks = data.blanks.map((row, i) => { const r = record(row) ? row : {}; return { id: noteRowId(r, 'blanks', i), studentAnswer: r.studentAnswer || '' }; });
    return base;
  }
  function noteResponseField(key, value) {
    if (key === 'blanks') return (Array.isArray(value) ? value : []).map((row, i) => { const r = record(row) ? row : {}; return { id: noteRowId(r, 'blanks', i), studentAnswer: _srStr(r.studentAnswer) }; });
    return value;
  }
  // The teacher controls the prompts. A saved list can predate additions or reordering.
  function guidedAnswers(prompts, rows, previous) {
    const answers = new Map();
    for (const list of [previous, rows]) {
      if (!Array.isArray(list)) continue;
      list.forEach((row, i) => {
        if (typeof row?.studentAnswer === 'string') answers.set(noteRowId(row, 'blanks', i), row.studentAnswer);
      });
    }
    return prompts.map((prompt, i) => {
      const id = noteRowId(prompt, 'blanks', i);
      return { id, studentAnswer: answers.get(id) || '' };
    });
  }
  function mergeNoteRows(original, rows, key = 'blanks') {
    const origArr = Array.isArray(original) ? original : [];
    const rowArr = Array.isArray(rows) ? rows : [];
    if (key === 'blanks') return guidedAnswers(origArr, rowArr).map((answer, i) => ({ ...origArr[i], ...answer }));
    return rowArr.map((row, i) => {
      const r = record(row) ? row : {};
      const match = origArr.find((old, idx) => record(old) && noteRowId(old, key, idx) === noteRowId(r, key, i));
      return { ...(record(match) ? match : {}), ...r };
    });
  }
  function safeNoteTree(value, depth = 0, seen = new Set()) {
    if (depth > 5) return null;
    if (typeof value === 'string') return value.slice(0,12000);
    if (typeof value === 'number') return Number.isFinite(value) ? value : 0;
    if (typeof value === 'boolean' || value === null) return value;
    if (!value || typeof value !== 'object') return null;
    if (seen.has(value)) return null;
    seen.add(value);
    try {
      if (Array.isArray(value)) return value.slice(0,100).map(v => safeNoteTree(v,depth+1,seen));
      const keys = new Set(['id','text','type','question','answer','response','quote','studentAnswer','strength','growthNudge','sourceConnection','found','detail','sourceAlignment','message','completion','quality','alignment','rubric','completeness','accuracy','depth','elaboration','draftFingerprint','createdAt','xpAwarded','hadPriorXp']);
      const out = Object.fromEntries(Object.entries(value).filter(([key])=>keys.has(key) && !isBlockedKey(key)).map(([key,v])=>[key,safeNoteTree(v,depth+1,seen)]));
      const scope=value.sourceScope;
      if (record(scope) && scope.version===1 && Number.isSafeInteger(scope.totalCharacters) && Number.isSafeInteger(scope.includedCharacters) && scope.totalCharacters>=0 && scope.includedCharacters>=0 && scope.includedCharacters<=50000 && ((scope.status==='none' && scope.totalCharacters===0 && scope.includedCharacters===0) || (scope.status==='full' && scope.totalCharacters>0 && scope.totalCharacters===scope.includedCharacters) || (scope.status==='partial' && scope.totalCharacters>50000 && scope.includedCharacters===50000)) && typeof scope.sourceFingerprint==='string' && /^[0-9]+:[0-9a-z]+$/.test(scope.sourceFingerprint) && scope.sourceFingerprint.length<=64) {
        out.sourceScope={version:1,status:scope.status,totalCharacters:scope.totalCharacters,includedCharacters:scope.includedCharacters,sourceFingerprint:scope.sourceFingerprint};
      }
      return out;
    } finally {
      seen.delete(value);
    }
  }
  function noteSubmission(resource, raw, previous) {
    const original = (record(resource) && record(resource.data)) ? resource.data : {}, out = { schemaVersion: 1, templateType: original.templateType || 'cornell-notes' };
    const safeRaw = record(raw) ? raw : {};
    const learnerKeys = new Set(Object.keys(legacyNotes(original)));
    noteFields.forEach(key => {
      if (key === 'blanks' && Array.isArray(original.blanks) && (Array.isArray(safeRaw.blanks) || Array.isArray(previous?.blanks))) {
        out.blanks = guidedAnswers(original.blanks.slice(0, 100), safeRaw.blanks, previous?.blanks)
          .map(({ id, studentAnswer }) => ({ id, studentAnswer: studentAnswer.slice(0, 12000) }));
        return;
      }
      if (!own(safeRaw, key)) return;
      const value = safeRaw[key];
      if (Array.isArray(value)) {
        const originalRows = Array.isArray(original[key]) ? original[key] : [];
        out[key] = value.slice(0,100).map((row,index) => {
          const r = record(row) ? row : {};
          const before = originalRows.find((old,i)=>record(old) && noteRowId(old, key, i)===noteRowId(r, key, index)) || {};
          const result = { id: noteRowId(r, key, index) };
          const fields = key === 'blanks' ? ['studentAnswer'] : key === 'entries' ? ['quote','response'] : key === 'pairs' ? ['question','answer'] : ['text'];
          fields.forEach(field => { if (key === 'notes' || field === 'studentAnswer' || (key === 'entries' && field === 'response') || !same(r[field], before[field])) { if (typeof r[field] === 'string') result[field] = r[field].slice(0,12000); } });
          return result;
        });
      } else if (learnerKeys.has(key) || !same(value,original[key])) out[key] = safeNoteTree(value);
    });
    return out;
  }
  const pick = (value, keys) => Object.fromEntries(keys.filter(key => !isBlockedKey(key) && Object.prototype.hasOwnProperty.call(value || {}, key)).map(key => [key, value[key]]));
  // Bound and allowlist text trees. Media, private practice, teacher source,
  // and unknown future fields must never enter a response submission.
  const allowed = new Set(('reasoningReferences part rowId location referenceFingerprint transfer coverage version workspaceFields sourceRecords evidenceRows validationChecks selfChecks shortenedFields id studentDraft studentReasoning visualAlt feedback coachHint strength accuracyCheck nextStep question questionAccepted artifactUrl artifactUrlDraft artifactDescription factId factRevision revision needsReview previousRating resourceId gradeLevel status lessonConnectionCheck evidenceOrConstraintCheck workingQuestion stakeholders assumptions tradeoffs possibilities plan response testReflection revision transferReflection claim evidence tradeoff rating note source family draftFingerprint contextFingerprint createdAt completedAt importedChallenge challenge whyItMatters disposition dispositionReason methodId testQuestion criterion expectedFinding changeThreshold evidenceMode observation decision action reasoning revisionSummary outcome').split(' '));
  function textTree(value, depth = 0, seen = new Set()) {
    if (depth > 8) return null;
    if (typeof value === 'string') return value.slice(0, 12000);
    if (typeof value === 'number') return Number.isFinite(value) ? value : 0;
    if (typeof value === 'boolean' || value === null) return value;
    if (!value || typeof value !== 'object') return null;
    if (seen.has(value)) return null;
    seen.add(value);
    try {
      if (Array.isArray(value)) return value.slice(0, 24).map(item => textTree(item, depth + 1, seen));
      return Object.fromEntries(Object.entries(value).filter(([key]) => !isBlockedKey(key) && (allowed.has(key) || /^(criterion|constraint)-[a-zA-Z0-9_-]{1,80}$/.test(key))).map(([key, item]) => [key, textTree(item, depth + 1, seen)]));
    } finally {
      seen.delete(value);
    }
  }
  function memoryCards(data) {
    const normalize = window.AlloModules?.MemoryAid?._testing?.normalizeMemoryAidCards;
    return typeof normalize === 'function' ? normalize(data?.cards, data?.authorshipMode) : (Array.isArray(data?.cards) ? data.cards.filter(record).slice(0, 8) : []);
  }
  function memoryConnections(value) {
    const seen = new Set(), text = (v,n) => typeof v === 'string' ? v.slice(0,n) : '';
    return (Array.isArray(value) ? value : []).filter(row => {
      const key=text(row?.factKey,80); if(!/^link:[a-zA-Z0-9_-]+$/.test(key)||seen.has(key)) return false; seen.add(key); return true;
    }).slice(-20).map(row => ({factKey:text(row.factKey,80),cue:text(row.cue,200),explanation:text(row.explanation,600),cueKey:text(row.cueKey,80)}));
  }
  function appliedWorkspaceResponse(value) {
    if (!value || typeof value !== 'object' || Array.isArray(value) || typeof value.artifactUrlDraft !== 'string') return value;
    // A link draft is one learner-owned field. Its validated URL is derived by
    // the view, so cross-tab merges cannot combine another tab's URL with it.
    const workspace = { ...value };
    delete workspace.artifactUrl;
    return workspace;
  }
  function responseFromData(type, data, reference, previous) {
    const d = record(data) ? data : {};
    if (type === 'anchor-chart') return { schemaVersion: 1, studentAnswers: anchorAnswers(d, d.studentAnswers), feedback: d.feedback || null, prevFeedbackScore: _srFinite(d.prevFeedbackScore, 0) };
    if (type === 'note-taking') return { schemaVersion: 1, ...legacyNotes(d) };
    if (type === 'memory-aid') { const base = memoryCards(reference || d), prior = previous ? memoryCards(previous) : []; return { schemaVersion: 1, cards: memoryCards(d).map(card => ({ id: card.id, ...memoryOwned(card, base.find(item => item.id === card.id), true, prior.find(item => item.id === card.id)) })) }; }
    const fields = pick(d, appliedFields);
    if (fields.workspace) fields.workspace = appliedWorkspaceResponse(fields.workspace);
    return { schemaVersion: 1, ...fields };
  }
  function project(resource, response) {
    if (!record(resource)) return resource;
    const data = record(resource.data) ? resource.data : {};
    if (resource.type === 'anchor-chart') return { ...resource, data: { ...data, sections: anchorSections(data), ...pick(response, anchorFields), studentAnswers: anchorAnswers(data, response?.studentAnswers || data.studentAnswers) } };
    if (resource.type === 'note-taking') {
      const fields = pick(response, noteFields), merged = { ...data, ...fields };
      ['blanks', 'entries', 'cues', 'notes', 'pairs', 'materials', 'procedure'].forEach(key => { if (fields[key]) merged[key] = mergeNoteRows(data[key], fields[key], key); });
      return { ...resource, data: merged };
    }
    if (!response) return resource.type === 'memory-aid' ? { ...resource, data: { ...data, cards: memoryCards(data) } } : resource;
    if (resource.type === 'memory-aid') {
      const responseCards = Array.isArray(response.cards) ? response.cards : [];
      const cards = memoryCards(data).map(card => {
        const owned = memoryOwned(responseCards.find(item => item?.id === card.id), card, false);
        const studentCueNeedsReview = !!(typeof owned.studentDraft === 'string' && owned.studentDraft.trim() && owned.cueFactBasis !== memoryCueFactBasis(card));
        const merged = { ...card, ...owned };
        const ownsPicture = Object.prototype.hasOwnProperty.call(owned, 'visualImage') && !!owned.visualImage;
        const ownsDescription = typeof owned.visualAlt === 'string' && !!owned.visualAlt.trim();
        const validVisualReview = owned.visualReviewBasis === memoryVisualReviewBasis(card, merged);
        // Preserve stale learner work, but never let its earlier approval clear a new teacher hold.
        const visualNeedsReview = owned.visualNeedsReview === true || ((ownsPicture || ownsDescription) && !validVisualReview)
          || (card.visualNeedsReview === true && !(owned.visualNeedsReview === false && validVisualReview));
        return { ...merged, visualNeedsReview, teacherCueNeedsReview: card.cueNeedsReview === true, studentCueNeedsReview, cueNeedsReview: card.cueNeedsReview === true || studentCueNeedsReview, ...(studentCueNeedsReview ? { feedback: null } : {}) };
      });
      return { ...resource, data: { ...data, cards } };
    }
    return { ...resource, data: { ...data, ...pick(response, appliedFields) } };
  }
  function safeAppliedSources(value) {
    const ids = new Set(), links = new Set(), out = [], text = (v,n) => typeof v === 'string' ? v.slice(0,n) : '';
    for (const item of Array.isArray(value) ? value : []) {
      if (!item || typeof item !== 'object' || out.length >= 24) continue;
      const rawUrl = text(item.url, 2000);
      if (/[\u0000-\u001F\u007F]/.test(rawUrl)) continue;
      let url; try { url = new URL(rawUrl); if (!['http:','https:'].includes(url.protocol) || url.username || url.password) continue; } catch (_) { continue; }
      const rowId=text(item.rowId,80), link=url.href+'\n'+rowId;
      if(links.has(link))continue; links.add(link);
      const base=text(item.id,80).replace(/[^A-Za-z0-9_-]/g,'-')||'source-'+out.length; let id=base,n=0;
      while(ids.has(id))id=base.slice(0,70)+'-'+(++n); ids.add(id);
      out.push({id,url:url.href,rowId,title:typeof item.title==='string'?text(item.title,350):url.hostname,foundAt:typeof item.foundAt==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(item.foundAt)?item.foundAt:'',author:text(item.author,250),publicationDate:text(item.publicationDate,100),reviewNote:text(item.reviewNote,2000)});
    }
    return out;
  }
  function toSubmission(resource, response) {
    if (!record(resource)) return { id: '', type: '', title: '', data: { schemaVersion: 1 } };
    const raw = record(response) ? response : responseFromData(resource.type, resource.data || {});
    if (resource.type === 'note-taking') {
      const notes = noteSubmission(resource,raw), draftOf = window.AlloModules?.NoteTakingDraftFingerprint;
      if (record(notes.feedback)) { const marked = markedFeedback(notes.feedback, typeof draftOf === 'function' ? draftOf(project(resource, raw).data) : undefined); if (marked) notes.feedback = marked; else delete notes.feedback; }
      return { id: resource.id, type: resource.type, title: _srStr(resource.title || resource.data?.title).slice(0,300), data: notes };
    }
    if (resource.type === 'anchor-chart') {
      const answers = anchorAnswers(resource.data, raw.studentAnswers);
      const sections = anchorSections(resource.data).slice(0,100).map(section => ({ id: section.id, label: _srStr(section.label).slice(0,300), bulletIds: section.bulletIds.slice(0,100), bullets: section.bulletIds.slice(0,100).map(id => answers[section.id][id]) }));
      let legacyJson = '{}';
      try { legacyJson = JSON.stringify(answers) || '{}'; } catch (_) { legacyJson = '{}'; }
      return { id: resource.id, type: resource.type, title: _srStr(resource.title || resource.data?.title).slice(0,300), data: { schemaVersion: 1, sections, studentAnswers: Object.fromEntries(sections.map(s=>[s.id,Object.fromEntries(s.bulletIds.map((id,i)=>[id,s.bullets[i]]))])), feedback: markedFeedback(safeNoteTree(raw.feedback || null), anchorDraftFingerprint(answers), legacyJson), prevFeedbackScore: Math.max(0,Math.min(120,_srFinite(raw.prevFeedbackScore,0))) } };
    }
    const baseCards = resource.type === 'memory-aid' ? memoryCards(resource.data) : [];
    const data = resource.type === 'memory-aid'
      ? { schemaVersion: 1, cards: (Array.isArray(raw.cards) ? raw.cards : []).filter(record).slice(0, 8).map(card => ({ ...textTree(pick(card, ['id', 'studentDraft', 'studentReasoning', ...(memoryLearnerAlt(card, baseCards.find(item => item.id === card?.id)) ? ['visualAlt'] : []), 'feedback', 'coachHint'])), ...(typeof card?.cueFactBasis === 'string' ? { cueFactBasis: card.cueFactBasis.slice(0, 80) } : {}), studentConnections: memoryConnections(card?.studentConnections) })) }
      : { schemaVersion: 1, ...Object.fromEntries(appliedFields.filter(key => own(raw, key)).map(key => [key, key === 'sourceRecords' ? safeAppliedSources(raw[key]) : textTree(key === 'workspace' ? appliedWorkspaceResponse(raw[key]) : raw[key])])) };
    return { id: resource.id, type: resource.type, title: _srStr(resource.title || resource.data?.title).slice(0, 300), data };
  }
  const ENTRY_PREFIX_MAP = Object.assign(Object.create(null), { 'applied-challenge': ':applied:', 'memory-aid': ':memory:', 'anchor-chart': ':anchor:', 'note-taking': ':notes:' });
  function toResponseEntries(resource, response) {
    if (!record(resource) || typeof resource.type !== 'string' || !ENTRY_PREFIX_MAP[resource.type]) return {};
    const data = toSubmission(resource, response).data;
    const entries = {};
    const prefix = _srStr(resource.id) + ENTRY_PREFIX_MAP[resource.type];
    const seen = new Set();
    function walk(value, key, depth) {
      if (depth > 12) return;
      if (typeof value === 'string' && value.trim()) entries[prefix + key] = value;
      else if (value && typeof value === 'object') {
        if (seen.has(value)) return;
        seen.add(value);
        try { Object.entries(value).forEach(([name, item]) => walk(item, key ? key + '-' + name : name, depth + 1)); }
        finally { seen.delete(value); }
      }
    }
    if (resource.type === 'note-taking') {
      const writing = (value, key, depth) => {
        if (depth > 12) return;
        if (typeof value === 'string') walk(value, key, depth);
        else if (value && typeof value === 'object') {
          if (seen.has(value)) return;
          seen.add(value);
          try { Object.entries(value).filter(([name]) => name !== 'id').forEach(([name, item]) => writing(item, key + '-' + name, depth + 1)); }
          finally { seen.delete(value); }
        }
      };
      Object.entries(data).filter(([key])=> !['schemaVersion','templateType','feedback','prevFeedbackScore','feedbackCount'].includes(key)).forEach(([key,value])=>writing(value,key,0));
    }
    else if (resource.type === 'anchor-chart') { Object.entries(data.studentAnswers || {}).forEach(([section,answers])=>Object.entries(answers || {}).forEach(([id,value])=>walk(value,section+'-'+id,0))); }
    else if (resource.type === 'applied-challenge') {
      walk(data.workspace, '', 0);
      (Array.isArray(data.evidenceLedger) ? data.evidenceLedger : []).forEach((row, index) => { if (!record(row)) return; ['claim', 'evidence', 'tradeoff'].forEach(key => walk(row[key], 'ledger-' + index + '-' + key, 0)); });
      Object.entries(record(data.criteriaCheck) ? data.criteriaCheck : {}).forEach(([key, item]) => { if (record(item)) walk(item.note, 'selfcheck-' + key, 0); });
      walk(data.validationCycles, 'checks', 0);
    } else (Array.isArray(data.cards) ? data.cards : []).forEach(card => { if (!record(card)) return; walk(card.studentDraft, card.id + '-draft', 0); walk(card.studentReasoning, card.id + '-reasoning', 0); walk(card.visualAlt, card.id + '-visual-description', 0); (Array.isArray(card.studentConnections) ? card.studentConnections : []).forEach((row,index) => { if (!record(row)) return; walk(row.cue,card.id+'-connection-'+index+'-cue',0); walk(row.explanation,card.id+'-connection-'+index+'-explanation',0); }); });
    return entries;
  }
  function projectForExport(resource, response) {
    if (!record(resource)) return resource;
    const shown = project(resource,response);
    if (resource.type !== 'anchor-chart' || !resource.data?.interactive?.armed) return shown;
    const submitted = toSubmission(resource,response);
    return { ...shown, data: { ...shown.data, sections: shown.data.sections.map(section=>({ ...section, bullets: submitted.data.sections.find(row=>row.id===section.id)?.bullets || [] })), interactive: { armed: false }, feedback: submitted.data.feedback } };
  }
  function emptyResponse(resource) {
    if (!record(resource)) return { schemaVersion: 1 };
    if (resource.type === 'anchor-chart') return { schemaVersion: 1, studentAnswers: anchorAnswers(resource.data,{}), feedback: null, prevFeedbackScore: 0 };
    if (resource.type === 'note-taking') {
      const data = resource.data || {}, response = { schemaVersion:1, feedback:null, feedbackCount:0, prevFeedbackScore:0 };
      Object.entries(legacyNotes(data)).forEach(([key,value])=> { if (Array.isArray(value)) response[key] = value.map(row=>({ id:row.id, ...(key==='blanks'?{studentAnswer:''}:key==='entries'?{response:''}:{text:''}) })); else if (key==='connection') response[key]={type:'text-to-self',text:''}; else if (!['feedback','feedbackCount','prevFeedbackScore'].includes(key)) response[key]=''; });
      return response;
    }
    return resource.type === 'memory-aid' ? { schemaVersion: 1, cards: memoryCards(resource.data).map(card => ({ id: card.id, studentDraft: '', studentConnections: [], studentReasoning: '', coachHint: '', feedback: null })) } : { schemaVersion: 1, workspace: {}, sourceRecords: [], reasoningReferences: [], evidenceLedger: [], criteriaCheck: {}, validationCycles: [], stressTest: null, feedback: null, coachHint: '' };
  }
  const maxBackupBytes = 2 * 1024 * 1024;
  const record = value => value && typeof value === 'object' && !Array.isArray(value);
  function safeJsonParse(serialized) {
    if (typeof serialized !== 'string' || serialized.length > maxBackupBytes) throw new Error('Backup too large');
    return JSON.parse(serialized, (key, val) => isBlockedKey(key) ? undefined : val);
  }
  function backup(resource, response) {
    if (!record(resource)) throw new Error('Invalid resource');
    const item = toSubmission(resource, response);
    if (resource.type === 'applied-challenge' && !Object.prototype.hasOwnProperty.call(item.data, 'workspace')) item.data.workspace = {};
    return { format: 'alloflow-studio-response', version: 1, resourceId: resource.id, resourceType: resource.type, title: item.title, savedAt: new Date().toISOString(), studio: item.data };
  }
  function serializeBackup(resource, response) {
    const value = backup(resource, response);
    readBackup(resource, value);
    const serialized = JSON.stringify(value);
    if (new Blob([serialized]).size > maxBackupBytes) throw new RangeError('Text backup exceeds the restore limit');
    return serialized;
  }
  function readBackup(resource, value, previous) {
    if (!resource || typeof resource !== 'object' || !value || value.format !== 'alloflow-studio-response' || value.version !== 1 || value.resourceId !== resource.id || value.resourceType !== resource.type || !value.studio || typeof value.studio !== 'object' || Array.isArray(value.studio)) throw new Error('This backup belongs to another resource or is not supported.');
    const raw = value.studio;
    if (raw.schemaVersion !== 1) throw new Error('Unsupported response schema');
    if (resource.type === 'memory-aid') {
      const validIds = new Set(memoryCards(resource.data).map(card => card.id));
      const seen = new Set();
      if (!Array.isArray(raw.cards) || raw.cards.length !== validIds.size || raw.cards.some(card => {
        if (!record(card) || typeof card.id !== 'string' || !validIds.has(card.id) || seen.has(card.id)) return true;
        seen.add(card.id);
        return ['studentDraft', 'studentReasoning', 'visualAlt', 'coachHint', 'cueFactBasis'].some(key => own(card, key) && typeof card[key] !== 'string') || (own(card, 'feedback') && card.feedback !== null && !record(card.feedback));
      })) throw new Error('Invalid memory response');
    } else if (resource.type === 'anchor-chart') {
      if (!record(raw.studentAnswers) || Object.values(raw.studentAnswers).some(row=>!record(row) || Object.values(row).some(text=>typeof text!=='string'))) throw new Error('Invalid anchor answers');
    } else if (resource.type === 'note-taking') {
      if (raw.templateType !== (resource.data?.templateType || 'cornell-notes')) throw new Error('Different notes template');
      if (['cues','notes','entries','blanks','pairs','materials','procedure'].some(key=>own(raw, key) && (!Array.isArray(raw[key]) || raw[key].some(row=>!record(row))))) throw new Error('Invalid note rows');
      for (const key of noteFields) {
        if (!own(raw, key)) continue; const value=raw[key];
        if (['feedbackCount','prevFeedbackScore'].includes(key)) { if (typeof value!=='number' || !Number.isFinite(value)) throw new Error('Invalid feedback score'); }
        else if (key==='feedback') { if (value!==null && !record(value)) throw new Error('Invalid feedback'); }
        else if (key==='connection') { if (!record(value) || Object.values(value).some(v=>typeof v!=='string')) throw new Error('Invalid connection'); }
        else if (['cues','notes','entries','blanks','pairs','materials','procedure'].includes(key) || (key==='connections' && Array.isArray(value))) { if (!Array.isArray(value) || value.some(row=>!record(row) || Object.values(row).some(v=>typeof v!=='string'))) throw new Error('Invalid note text'); }
        else if (typeof value!=='string') throw new Error('Invalid note text');
      }
    } else {
      if (!record(raw.workspace) || Object.entries(raw.workspace).some(([key, value]) => key === 'questionAccepted' ? typeof value !== 'boolean' : typeof value !== 'string')) throw new Error('Invalid challenge workspace');
      if (['sourceRecords', 'reasoningReferences', 'evidenceLedger', 'validationCycles'].some(key => own(raw, key) && (!Array.isArray(raw[key]) || raw[key].some(value => !record(value))))) throw new Error('Invalid response rows');
      if (own(raw, 'criteriaCheck') && (!record(raw.criteriaCheck) || Object.values(raw.criteriaCheck).some(value => !record(value)))) throw new Error('Invalid self-checks');
      if (own(raw, 'coachHint') && typeof raw.coachHint !== 'string') throw new Error('Invalid coach hint');
      if (['feedback', 'stressTest'].some(key => own(raw, key) && raw[key] !== null && !record(raw[key]))) throw new Error('Invalid response feedback');
    }
    const restored = resource.type === 'note-taking' ? { schemaVersion:1, ...pick(noteSubmission(resource,raw,previous),noteFields) } : toSubmission(resource, raw).data;
    if (record(restored.feedback)) delete restored.feedback.earlierDraft;
    if (resource.type === 'memory-aid' && previous) {
      const prevCards = Array.isArray(previous.cards) ? previous.cards : [];
      restored.cards = restored.cards.map(card => ({ ...pick(prevCards.find(item => item?.id === card.id), memoryFields), ...card }));
    }
    return restored;
  }
  function WorkConflict({ conflict, status, onResolve, onDownload, resource, t }) {
    const React = window.React;
    if (!React || typeof React.createElement !== 'function' || !record(conflict)) return null;
    const tr = (key, fallback) => { const value = t?.('studio_response.' + key); return value && value !== 'studio_response.' + key ? value : fallback; };
    const describe = value => {
      if (value === undefined) return tr('work_conflict_deleted', 'Removed');
      if (typeof value === 'string') return value;
      try { return JSON.stringify(value, null, 2); } catch (_) { return _srStr(value); }
    };
    const label = path => {
      const parts = Array.isArray(path) ? path : [];
      const last = parts.filter(part => part !== '$rows' && part !== 'studio').at(-1) || 'response';
      const field = _srStr(last).replace(/([a-z])([A-Z])/g, '$1 $2').replace(/[_-]/g, ' ');
      const readable = tr('work_field_' + _srStr(last), field.charAt(0).toUpperCase() + field.slice(1));
      const title = parts[0] === resource?.id ? (resource?.title || resource?.data?.title || tr('work_conflict_activity', 'This activity')) : parts[0];
      return title ? _srStr(title) + ' · ' + readable : readable;
    };
    _ensureStudioResponseA11yCss();
    return React.createElement('section', { 'data-studio-response-ui': 'conflict', className: 'mb-3 rounded-xl border border-amber-500 bg-amber-50 p-3 text-slate-900', role: 'region', 'aria-label': tr('work_conflict_title', 'Choose which saved changes to keep') },
      React.createElement('p', { role: 'alert' }, conflict.reason === 'changed-again'
        ? tr('work_conflict_changed', 'The work changed again. Review the updated comparison before choosing.')
        : tr('work_conflict', 'Another tab changed the same work. Your changes are still here, but have not been saved. Changes to other fields are kept.')),
      React.createElement('p', { className: 'mt-2 text-sm' }, tr('work_conflict_scope', 'This choice applies only to the conflicting fields shown below.')),
      React.createElement('ul', { className: 'mt-2 space-y-2' }, (Array.isArray(conflict.conflicts) ? conflict.conflicts : []).filter(record).map((item, index) => React.createElement('li', { key: index, className: 'rounded border border-amber-200 p-2 text-sm' },
        React.createElement('p', { className: 'font-semibold' }, label(item.path)),
        React.createElement('p', { className: 'whitespace-pre-wrap break-words' }, tr('work_conflict_mine', 'My change:') + ' ' + describe(item.mine)),
        React.createElement('p', { className: 'whitespace-pre-wrap break-words' }, tr('work_conflict_saved', 'Saved change:') + ' ' + describe(item.saved))))),
      React.createElement('div', { className: 'mt-3 flex flex-wrap gap-2' },
        React.createElement('button', { type: 'button', className: 'min-h-11 rounded border px-3 py-2', disabled: status === 'saving', onClick: () => { _announceStudioResponseStatus(tr('work_conflict_use_saved', 'Use saved changes')); onResolve?.('saved'); } }, tr('work_conflict_use_saved', 'Use saved changes')),
        React.createElement('button', { type: 'button', className: 'min-h-11 rounded border px-3 py-2', disabled: status === 'saving', onClick: () => { _announceStudioResponseStatus(tr('work_conflict_keep_mine', 'Keep my changes')); onResolve?.('mine'); } }, tr('work_conflict_keep_mine', 'Keep my changes')),
        onDownload && React.createElement('button', { type: 'button', className: 'min-h-11 rounded border px-3 py-2', onClick: onDownload }, tr('download_work', 'Download my work'))));
  }
  function Boundary(props) {
    const React = window.React;
    if (!React || typeof React.createElement !== 'function' || !record(props)) return null;
    const { View, generatedContent: resource, studentResponses, onResponseChange, studentWorkStatus, isTeacherMode, voiceEditorRef, ...viewProps } = props;
    if (!record(resource) || !View) return null;
    const [preview, setPreview] = React.useState(!!props.startInPreview);
    const [previewResponse, setPreviewResponse] = React.useState(null);
    const [backupResult, setBackupResult] = React.useState(null);
    const recovery = React.useRef(null);
    const backupInput = React.useRef(null);
    const restoreAttemptOwner = React.useRef(null);
    const mounted = React.useRef(true);
    React.useEffect(() => { mounted.current = true; return () => { mounted.current = false; restoreAttemptOwner.current = null; }; }, []);
    const previewOwner = React.useRef('');
    const scope = _srStr(resource.id) + ':' + _srStr(viewProps.activeProfileId);
    const response = isTeacherMode ? (preview ? ((previewOwner.current === scope ? previewResponse : null) || emptyResponse(resource)) : null) : studentResponses?.[resource.id]?.studio;
    const current = React.useRef(null);
    current.current = { resource, response, preview, isTeacherMode, onResponseChange };
    const identity = _srStr(resource.id) + ':' + _srStr(viewProps.activeProfileId) + ':' + isTeacherMode + ':' + preview;
    current.current.identity = identity;
    const backupMessage = backupResult?.identity === identity ? backupResult.message : '';
    const setBackupMessage = message => { setBackupResult({ identity, message }); _announceStudioResponseStatus(message); };
    React.useEffect(() => {
      restoreAttemptOwner.current = null;
      setBackupResult(null);
    }, [identity]);
    // Leave the learner's disclosure alone on keystrokes and ordinary autosaves.
    React.useEffect(() => {
      if (studentWorkStatus === 'error' && recovery.current) recovery.current.open = true;
    }, [identity, studentWorkStatus]);
    // The short-screen layout scrolls the whole activity. A phone keyboard
    // can switch panes while the caret remains in the original response.
    React.useEffect(() => {
      if (isTeacherMode || typeof window === 'undefined') return;
      const resourcePane = recovery.current?.closest('#allo-resource');
      if (!resourcePane) return;
      const view = window.visualViewport;
      let timer;
      const cancel = () => clearTimeout(timer);
      const refit = () => {
        cancel();
        const field = document.activeElement;
        if (!field?.matches('textarea,input:not([type="file"]),[contenteditable="true"]') ||
            !resourcePane.contains(field) || field.readOnly) return;
        timer = setTimeout(() => {
          if (field !== document.activeElement || !field.isConnected || view?.scale > 1) return;
          const pane = getComputedStyle(resourcePane).overflowY === 'visible'
            ? resourcePane.closest('[data-student-activity-shell]') : resourcePane;
          const box = pane?.getBoundingClientRect();
          const top = Math.max(view?.offsetTop || 0, box?.top || 0) + 12;
          const bottom = Math.min(view ? view.offsetTop + view.height : innerHeight, box?.bottom ?? Infinity) - 12;
          const rect = field.getBoundingClientRect();
          if (bottom <= top || (rect.top >= top && rect.bottom <= bottom) ||
              (rect.top <= top && rect.bottom >= bottom)) return;
          if (pane && pane.scrollHeight > pane.clientHeight) {
            pane.scrollTop += rect.top < top || rect.height > bottom - top ? rect.top - top : rect.bottom - bottom;
          } else field.scrollIntoView({ block:'center', inline:'nearest', behavior:'instant' });
        }, 150);
      };
      const manual = ['wheel','touchmove','pointerdown','focusout'];
      window.addEventListener('resize', refit);
      view?.addEventListener('resize', refit);
      manual.forEach(type => window.addEventListener(type, cancel, true));
      return () => {
        cancel();
        window.removeEventListener('resize', refit);
        view?.removeEventListener('resize', refit);
        manual.forEach(type => window.removeEventListener(type, cancel, true));
      };
    }, [identity, isTeacherMode]);
    const closeRecovery = event => {
      if (event.key !== 'Escape' || event.defaultPrevented || !event.currentTarget.open) return;
      event.preventDefault();
      event.stopPropagation();
      event.currentTarget.open = false;
      event.currentTarget.querySelector('summary')?.focus();
    };
    const tr = (key, fallback) => { const value = viewProps.t?.('studio_response.' + key); return value && value !== 'studio_response.' + key ? value : fallback; };
    const handleNoteUpdate = React.useCallback((key, change) => {
      const state = current.current;
      if (!mounted.current || state.identity !== identity) return;
      const shown = project(state.resource, state.response);
      if (state.isTeacherMode && !state.preview) {
        if (typeof viewProps.handleNoteUpdate !== 'function') return;
        // Teacher editing can update the template, never learner fields.
        if (state.resource.type === 'applied-challenge' && appliedFields.includes(key)) return;
        if (state.resource.type === 'note-taking' && noteLearnerKeys(state.resource.data).includes(key)) return;
        if (state.resource.type === 'note-taking' && noteLearnerRows[key]) {
          const field = noteLearnerRows[key];
          viewProps.handleNoteUpdate(key, old => {
            const next = typeof change === 'function' ? change(old) : change, prior = Array.isArray(old) ? old : [];
            return (Array.isArray(next) ? next : []).map((row, i) => ({ ...row, [field]: prior.find((item, idx) => _srStr(item?.id ?? idx) === _srStr(row?.id ?? i))?.[field] || '' }));
          });
        } else if (state.resource.type === 'memory-aid' && key === 'cards') {
          viewProps.handleNoteUpdate(key, old => {
            const next = typeof change === 'function' ? change(old) : change, priorArr = Array.isArray(old) ? old : [];
            return (Array.isArray(next) ? next : []).map(card => {
              const prior = priorArr.find(item => item?.id === card?.id);
              return { ...card, studentDraft: prior?.studentDraft || '', studentReasoning: prior?.studentReasoning || '', feedback: prior?.feedback || null, coachHint: prior?.coachHint || '' };
            });
          });
        } else viewProps.handleNoteUpdate(key, change);
        return;
      }
      if (!(state.resource.type === 'memory-aid' ? key === 'cards' : state.resource.type === 'anchor-chart' ? anchorFields.includes(key) : state.resource.type === 'note-taking' ? noteFields.includes(key) : appliedFields.includes(key))) return;
      const value = typeof change === 'function' ? change(shown.data?.[key]) : change;
      const next = state.resource.type === 'note-taking' ? { ...(state.response || responseFromData(state.resource.type, shown.data)), [key]: noteResponseField(key,value) } : responseFromData(state.resource.type, { ...shown.data, [key]: value }, state.resource.data, shown.data);
      // Update immediately so multiple functional writes in one event compose.
      current.current = { ...state, response: next };
      if (state.isTeacherMode) { previewOwner.current = scope; setPreviewResponse(next); }
      else if (typeof state.onResponseChange === 'function') state.onResponseChange(state.resource.id, next);
    }, [viewProps.handleNoteUpdate, identity, scope]);
    const shown = project(resource, response);
    // Dictation goes through the same response, preview and authoring rules as typing.
    React.useImperativeHandle(voiceEditorRef, () => ({
      resource, shown, handleNoteUpdate, learnerReadOnly: !!isTeacherMode && !preview
    }));
    const download = () => {
      try {
        const file = new Blob([serializeBackup(resource, response)], { type: 'application/json;charset=utf-8' });
        const url = URL.createObjectURL(file), link = document.createElement('a');
        link.href = url; link.download = 'alloflow-my-work.json'; link.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        setBackupMessage(backupNote);
      } catch (_) { setBackupMessage(tr('backup_failed', 'The backup could not be downloaded. Keep this page open and try again.')); }
    };
    const restore = async event => {
      const target = event?.target;
      const file = target?.files?.[0];
      if (target) target.value = '';
      if (!file) return;
      // A newer selection owns completion even when its file is invalid.
      const attempt = {};
      restoreAttemptOwner.current = attempt;
      const startingResource = resource.id, startingResponse = current.current.response, startingIdentity = current.current.identity;
      const isCurrentAttempt = () => mounted.current && restoreAttemptOwner.current === attempt
        && current.current.identity === startingIdentity && current.current.resource.id === startingResource && !current.current.isTeacherMode;
      try {
        if (file.size > maxBackupBytes) throw new Error('Backup too large');
        const serialized = await file.text();
        if (!isCurrentAttempt()) return;
        const data = readBackup(current.current.resource, safeJsonParse(serialized), startingResponse);
        if (current.current.response !== startingResponse) throw new Error('Work changed during restore');
        if (typeof current.current.onResponseChange === 'function') current.current.onResponseChange(startingResource, data);
        if (isCurrentAttempt()) setBackupMessage(tr('backup_restored', 'Backup restored to this workspace. Check the save status before leaving.'));
      } catch (_) { if (isCurrentAttempt()) setBackupMessage(tr('backup_invalid', 'Choose a text backup downloaded from this resource. Your current work has not changed.')); }
    };
    const backupNote = tr('backup_note', 'Text backup: writing and feedback only. Images and recordings are not included. This does not submit your work.');
    const localState = studentWorkStatus || 'idle';
    const statusLabel = preview ? tr('preview_private', 'Preview work is temporary and is never submitted.')
      : isTeacherMode ? tr('authoring', 'Teacher authoring')
      : resource.type === 'applied-challenge' && localState === 'saved' ? tr('local_saved', 'Saved on this device · Not submitted')
      : resource.type === 'applied-challenge' && localState === 'idle' ? tr('local_idle', 'Work stays on this device · Not submitted')
      : tr(localState, ({
          conflict: 'Unsaved changes need review',
          saving: 'Saving…',
          saved: 'Saved on this device',
          idle: 'Learner workspace',
          error: 'Could not save on this device. Keep this page open and download your work.'
        })[localState] || 'Learner workspace');
    _ensureStudioResponseA11yCss();
    return React.createElement(React.Fragment, null,
      React.createElement('div', { 'data-studio-response-ui': 'mode', className: isTeacherMode ? 'mb-3 flex flex-wrap items-center gap-3' : 'mb-1 text-sm font-medium', role: 'region', 'aria-label': tr('mode_label', 'Workspace mode') },
        isTeacherMode && React.createElement('button', { type: 'button', className: 'min-h-11 rounded-xl border px-3 py-2 focus-visible:ring-2', 'aria-pressed': preview, onClick: () => { const nextPreview = !preview; setPreview(nextPreview); setPreviewResponse(null); _announceStudioResponseStatus(nextPreview ? tr('preview_private', 'Preview work is temporary and is never submitted.') : tr('authoring', 'Teacher authoring')); } }, preview ? tr('close_preview', 'Close student preview') : tr('preview', 'Preview as student')),
        preview && React.createElement('button', { type: 'button', className: 'min-h-11 rounded-xl border px-3 py-2 focus-visible:ring-2', onClick: () => { setPreviewResponse(null); _announceStudioResponseStatus(tr('reset_preview', 'Reset preview')); } }, tr('reset_preview', 'Reset preview')),
        React.createElement('span', { role: 'status', 'aria-live': 'polite', 'aria-atomic': 'true' }, statusLabel)),
      !isTeacherMode && props.studentWorkConflict && React.createElement(WorkConflict, { conflict: props.studentWorkConflict, status: studentWorkStatus, onResolve: props.onResolveWorkConflict, onDownload: download, resource, t: viewProps.t }),
      !isTeacherMode && React.createElement('details', {
        key: 'recovery:' + identity, ref: recovery, 'data-studio-response-ui': 'recovery',
        className: 'mb-2 studio-recovery', onKeyDown: closeRecovery
      },
        React.createElement('summary', { className: 'min-h-11 cursor-pointer rounded-xl border px-3 py-2 text-sm font-semibold' }, tr('work_menu', 'My work: backup and restore')),
        React.createElement('div', { className: 'mt-2 flex flex-wrap items-center gap-2' },
          studentWorkStatus === 'error' && typeof props.onRetrySave === 'function' && React.createElement('button', {
            type: 'button', className: 'min-h-11 rounded-xl border border-amber-700 px-3 py-2 focus-visible:ring-2',
            onClick: () => {
              // Retry disappears as soon as saving begins. Retain a keyboard target.
              recovery.current?.querySelector('summary')?.focus({ preventScroll: true });
              props.onRetrySave();
            }
          }, tr('retry_save', 'Retry save')),
          React.createElement('button', { type: 'button', className: 'min-h-11 rounded-xl border px-3 py-2 focus-visible:ring-2', onClick: download }, tr('download_work', 'Download my work')),
          React.createElement('button', { type: 'button', className: 'min-h-11 rounded-xl border px-3 py-2 focus-visible:ring-2', onClick: () => backupInput.current?.click() }, tr('restore_work', 'Restore text backup')),
          React.createElement('input', { ref: backupInput, type: 'file', accept: '.json,application/json', hidden: true, onChange: restore, 'aria-label': tr('restore_work', 'Restore text backup') }),
          React.createElement('p', { className: 'w-full text-xs text-slate-700' }, tr('local_not_submitted', 'Saving on this device does not submit your work to your teacher.')),
          backupMessage !== backupNote && React.createElement('p', { className: 'w-full text-xs text-slate-700' }, backupNote))),
      !isTeacherMode && React.createElement('p', {
        'data-studio-response-ui': 'backup-msg', className: 'text-xs text-slate-600', role: 'status', 'aria-live': 'polite', 'aria-atomic': 'true',
        style: { margin: backupMessage ? '0 0 .5rem' : 0 }
      }, backupMessage),
      React.createElement(View, { ...viewProps, key: identity, generatedContent: shown, referenceResource: resource, isTeacherMode: isTeacherMode && !preview, learnerReadOnly: isTeacherMode && !preview, previewMode: preview, activeProfileId: viewProps.activeProfileId, handleNoteUpdate }));
  }
  if (!window.AlloModules || typeof window.AlloModules !== 'object') window.AlloModules = {};
  window.AlloModules.StudioResponse = Object.freeze({ supports, responseFromData, project, projectForExport, anchorSections, toSubmission, toResponseEntries, emptyResponse, maxBackupBytes, backup, serializeBackup, readBackup, WorkConflict, Boundary });
  window.AlloModules.StudioResponseModule = true;
})();
