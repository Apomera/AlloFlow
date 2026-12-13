/* AlloFlow Collaborative Teaching Workspace — Core Sequence, Safe Projection, Curation & Versioning.
 * Zero UI/network/AI dependencies. Enforces structural privacy & safety invariants:
 *   1. Saved sequences never store raw student responses, contributor IDs, or unpublished drafts.
 *   2. Public projection payloads are strict allowlists (never raw resources, answer keys, cues, or moderation lists).
 *   3. Working definition drafts remain private until explicitly published or saved as a new class glossary version.
 *   4. All three delivery modes (rehearse, present, live) navigate the same stable stepId list.
 *   5. Printable contribution worksheets never spoil definitions or answer keys.
 */
(function (root) {
  'use strict';

  var SCHEMA_VERSION = 1;
  var VALID_MODES = { rehearse: 1, present: 1, live: 1 };
  var VALID_ACTIVITY_KINDS = {
    observe: 1,
    predict: 1,
    'contribute-definition': 1,
    'compare-revise': 1,
  };
  var FORBIDDEN_SEQUENCE_KEYS = {
    rawResponses: 1,
    responses: 1,
    submissions: 1,
    roster: 1,
    studentIds: 1,
    contributorId: 1,
    contributorName: 1,
    unpublishedDraft: 1,
    workingDraft: 1,
    answerKey: 1,
    answers: 1,
    moderationState: 1,
    moderationByUid: 1,
    __proto__: 1,
    constructor: 1,
    prototype: 1,
  };

  function str(value, maxLen) {
    if (value == null) return '';
    var s = String(value).replace(/\r\n/g, '\n');
    if (maxLen && s.length > maxLen) return s.slice(0, maxLen);
    return s;
  }

  function cleanSingleLine(value, maxLen) {
    return str(value, maxLen || 240).replace(/\s+/g, ' ').trim();
  }

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function safeId(prefix, seed) {
    var base = cleanSingleLine(seed || '', 64).replace(/[^a-zA-Z0-9_-]/g, '');
    if (base) return base;
    return (prefix || 'tw') + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
  }

  function computeFingerprint(resource) {
    if (!resource || typeof resource !== 'object') return '';
    try {
      var mod = root && root.AlloModules && root.AlloModules.ResourceContentFingerprint;
      if (mod && typeof mod.fingerprint === 'function') return mod.fingerprint(resource);
    } catch (_) {}
    // Deterministic lightweight fallback matching af1: format if fingerprint module is absent.
    var text = '';
    try { text = JSON.stringify(resource) || ''; } catch (_) { text = String(resource); }
    var a = 2166136261;
    var b = 5381;
    for (var i = 0; i < text.length; i++) {
      a = Math.imul(a ^ text.charCodeAt(i), 16777619);
      b = Math.imul(b, 33) ^ text.charCodeAt(i);
    }
    return 'af1:' + (a >>> 0).toString(16).padStart(8, '0') + (b >>> 0).toString(16).padStart(8, '0');
  }

  function normalizeBilingualDirections(list) {
    if (!Array.isArray(list)) return [];
    var out = [];
    var seen = Object.create(null);
    for (var i = 0; i < list.length && out.length < 20; i++) {
      var item = list[i];
      if (!item || typeof item !== 'object') continue;
      var lang = cleanSingleLine(item.lang || '', 24).toLowerCase();
      var text = str(item.text || '', 1200).trim();
      if (!lang || !text || seen[lang]) continue;
      seen[lang] = 1;
      out.push({
        lang: lang,
        label: cleanSingleLine(item.label || lang.toUpperCase(), 48),
        text: text,
        reviewed: item.reviewed !== false,
      });
    }
    return out;
  }

  function normalizePublicMedia(media) {
    if (!media || typeof media !== 'object') return null;
    var kind = media.kind === 'image' ? 'image' : media.kind === 'text' ? 'text' : '';
    if (!kind) return null;
    if (kind === 'image') {
      var src = str(media.src || '', 200000).trim();
      if (!src || !/^(?:https?:\/\/|data:image\/(?:png|jpeg|jpg|webp|gif|svg\+xml);base64,|\/|\.\.?\/)/i.test(src)) {
        return null;
      }
      return {
        kind: 'image',
        src: src,
        alt: cleanSingleLine(media.alt || '', 240),
        caption: cleanSingleLine(media.caption || '', 240),
      };
    }
    var body = str(media.text || media.body || '', 4000).trim();
    if (!body) return null;
    return {
      kind: 'text',
      text: body,
      caption: cleanSingleLine(media.caption || '', 240),
    };
  }

  function normalizeStep(raw, index) {
    var src = raw && typeof raw === 'object' ? raw : {};
    var actSrc = src.activity && typeof src.activity === 'object' ? src.activity : {};
    var cueSrc = src.privateCue && typeof src.privateCue === 'object' ? src.privateCue : {};
    var supSrc = src.supports && typeof src.supports === 'object' ? src.supports : {};
    var paperSrc = src.paper && typeof src.paper === 'object' ? src.paper : {};
    var kind = VALID_ACTIVITY_KINDS[actSrc.kind] ? actSrc.kind : 'observe';
    var lines = Math.max(2, Math.min(16, Math.floor(Number(paperSrc.responseLines) || 5)));
    return {
      stepId: safeId('step', src.stepId || src.id || ('step-' + (index + 1))),
      title: cleanSingleLine(src.title || ('Step ' + (index + 1)), 120),
      resourceId: cleanSingleLine(src.resourceId || '', 160),
      resourceType: cleanSingleLine(src.resourceType || '', 64),
      resourceFingerprint: cleanSingleLine(src.resourceFingerprint || '', 64),
      publicPrompt: str(src.publicPrompt || '', 1200).trim(),
      publicMedia: normalizePublicMedia(src.publicMedia),
      privateCue: {
        say: str(cueSrc.say || '', 1000).trim(),
        lookFor: str(cueSrc.lookFor || '', 1000).trim(),
        nextMove: str(cueSrc.nextMove || '', 1000).trim(),
        audioRef: cleanSingleLine(cueSrc.audioRef || '', 200),
        transcript: str(cueSrc.transcript || '', 2000).trim(),
      },
      activity: {
        kind: kind,
        targetTerm: cleanSingleLine(actSrc.targetTerm || '', 120),
        allowPaper: actSrc.allowPaper !== false,
        allowDigital: actSrc.allowDigital !== false,
        aiRequired: false,
      },
      supports: {
        bilingualDirections: normalizeBilingualDirections(supSrc.bilingualDirections),
        readAloud: supSrc.readAloud !== false,
      },
      paper: {
        enabled: paperSrc.enabled !== false,
        prompt: str(paperSrc.prompt || src.publicPrompt || '', 1200).trim(),
        responseLines: lines,
        includeDiagramSpace: Boolean(paperSrc.includeDiagramSpace),
      },
    };
  }

  function normalizeTeachingSequence(raw) {
    var src = raw && typeof raw === 'object' ? raw : {};
    var rawSteps = Array.isArray(src.steps) ? src.steps.slice(0, 60) : [];
    var seenIds = Object.create(null);
    var steps = [];
    for (var i = 0; i < rawSteps.length; i++) {
      var st = normalizeStep(rawSteps[i], i);
      if (seenIds[st.stepId]) st.stepId = st.stepId + '-' + (i + 1);
      seenIds[st.stepId] = 1;
      steps.push(st);
    }
    var rev = Math.max(1, Math.floor(Number(src.revision) || 1));
    return {
      schemaVersion: SCHEMA_VERSION,
      id: safeId('seq', src.id),
      revision: rev,
      title: cleanSingleLine(src.title || 'Untitled Teaching Sequence', 140),
      lessonLanguage: cleanSingleLine(src.lessonLanguage || 'en', 24).toLowerCase() || 'en',
      updatedAt: Number.isFinite(Number(src.updatedAt)) ? Number(src.updatedAt) : Date.now(),
      steps: steps,
    };
  }

  function createTeachingSequence(input) {
    return normalizeTeachingSequence(Object.assign({ revision: 1, updatedAt: Date.now() }, input || {}));
  }

  function sanitizeSequenceForStorage(sequence) {
    var normalized = normalizeTeachingSequence(sequence);
    // Double-check no forbidden student/private-draft keys exist anywhere on the serialized envelope.
    var copy = JSON.parse(JSON.stringify(normalized));
    for (var key in FORBIDDEN_SEQUENCE_KEYS) {
      if (Object.prototype.hasOwnProperty.call(copy, key)) delete copy[key];
    }
    return copy;
  }

  // ── 2. Resource drift & missing-resource audit ─────────────────────────────

  function auditSequenceResources(sequence, resources) {
    var seq = normalizeTeachingSequence(sequence);
    var byId = Object.create(null);
    var list = Array.isArray(resources) ? resources : [];
    for (var i = 0; i < list.length; i++) {
      var item = list[i];
      if (item && typeof item === 'object' && item.id) {
        var rid = String(item.id);
        if (rid !== '__proto__' && rid !== 'constructor' && rid !== 'prototype') byId[rid] = item;
      }
    }
    var stepStatuses = seq.steps.map(function (step) {
      if (!step.resourceId) {
        return { stepId: step.stepId, status: 'unlinked', resourceId: '', currentFingerprint: '' };
      }
      var found = byId[step.resourceId];
      if (!found) {
        return { stepId: step.stepId, status: 'missing', resourceId: step.resourceId, currentFingerprint: '' };
      }
      var currentFp = computeFingerprint(found);
      if (step.resourceFingerprint && step.resourceFingerprint !== currentFp) {
        return {
          stepId: step.stepId,
          status: 'changed',
          resourceId: step.resourceId,
          savedFingerprint: step.resourceFingerprint,
          currentFingerprint: currentFp,
        };
      }
      return { stepId: step.stepId, status: 'ok', resourceId: step.resourceId, currentFingerprint: currentFp };
    });
    return {
      sequenceId: seq.id,
      hasIssues: stepStatuses.some(function (s) { return s.status === 'missing' || s.status === 'changed'; }),
      changedCount: stepStatuses.filter(function (s) { return s.status === 'changed'; }).length,
      missingCount: stepStatuses.filter(function (s) { return s.status === 'missing'; }).length,
      steps: stepStatuses,
    };
  }

  // ── 3. Stable stepId navigation across Rehearse, Present, Teach Live ───────

  function resolveStepById(sequence, stepId) {
    var seq = normalizeTeachingSequence(sequence);
    if (!seq.steps.length) return { step: null, index: -1, total: 0 };
    var idx = -1;
    if (stepId) {
      for (var i = 0; i < seq.steps.length; i++) {
        if (seq.steps[i].stepId === stepId) { idx = i; break; }
      }
    }
    if (idx < 0) idx = 0;
    return { step: seq.steps[idx], index: idx, total: seq.steps.length };
  }

  function getAdjacentStepId(sequence, currentStepId, delta) {
    var seq = normalizeTeachingSequence(sequence);
    if (!seq.steps.length) return null;
    var resolved = resolveStepById(seq, currentStepId);
    var nextIdx = resolved.index + (delta < 0 ? -1 : 1);
    if (nextIdx < 0 || nextIdx >= seq.steps.length) return null;
    return seq.steps[nextIdx].stepId;
  }

  function buildModeSteps(sequence, mode) {
    var resolvedMode = VALID_MODES[mode] ? mode : 'rehearse';
    var seq = normalizeTeachingSequence(sequence);
    return seq.steps.map(function (step, index) {
      return {
        stepId: step.stepId,
        index: index,
        number: index + 1,
        total: seq.steps.length,
        title: step.title,
        activityKind: step.activity.kind,
        resourceId: step.resourceId,
        // All three modes share identical stepIds and indices; only visibility of privateCue differs.
        includePrivateCue: resolvedMode === 'rehearse' || resolvedMode === 'live',
      };
    });
  }

  // ── 4. Allowlisted student-safe public projection payload & renderer ───────

  function resolveSupportDirection(step, learnerSupportLang) {
    if (!step || !step.supports || !Array.isArray(step.supports.bilingualDirections)) return null;
    var wanted = cleanSingleLine(learnerSupportLang || '', 24).toLowerCase();
    if (!wanted) return null;
    var dirs = step.supports.bilingualDirections;
    for (var i = 0; i < dirs.length; i++) {
      if (dirs[i].reviewed && dirs[i].lang === wanted) {
        return { lang: dirs[i].lang, label: dirs[i].label, text: dirs[i].text, isFallback: false };
      }
    }
    return null;
  }

  function buildWaitingStagePayload(sequenceTitle, message) {
    return Object.freeze({
      schemaVersion: SCHEMA_VERSION,
      kind: 'waiting',
      sequenceTitle: cleanSingleLine(sequenceTitle || 'AlloFlow Classroom', 140),
      stepId: '',
      stepNumber: 0,
      stepTotal: 0,
      stepTitle: '',
      prompt: cleanSingleLine(message || 'Waiting for the teacher to share the next screen.', 240),
      supportDirection: null,
      availableSupports: Object.freeze([]),
      publicMedia: null,
      targetTerm: '',
      revealedExamples: Object.freeze([]),
      compareOriginal: null,
      publishedDraft: null,
      participationHint: '',
    });
  }

  function buildPublicStagePayload(options) {
    var o = options && typeof options === 'object' ? options : {};
    if (!o.sequence || !o.step) return buildWaitingStagePayload(o.sequence && o.sequence.title, o.waitingMessage);
    var seq = normalizeTeachingSequence(o.sequence);
    var resolved = resolveStepById(seq, o.step.stepId || o.step);
    var step = resolved.step;
    if (!step) return buildWaitingStagePayload(seq.title, o.waitingMessage);

    var pub = o.publishedState && typeof o.publishedState === 'object' ? o.publishedState : {};
    var revealed = Array.isArray(pub.revealedExamples)
      ? pub.revealedExamples
          .filter(function (ex) { return ex && typeof ex === 'object' && cleanSingleLine(ex.text || '', 600); })
          .slice(0, 6)
          .map(function (ex, i) {
            return Object.freeze({
              id: cleanSingleLine(ex.id || ('ex-' + (i + 1)), 64),
              label: cleanSingleLine(ex.label || ('Class suggestion ' + (i + 1)), 64),
              text: str(ex.text || '', 600).trim(),
            });
          })
      : [];

    var compareOriginal = pub.revealOriginal && pub.originalDefinition
      ? Object.freeze({
          term: cleanSingleLine(pub.targetTerm || step.activity.targetTerm || '', 120),
          definition: str(pub.originalDefinition || '', 1000).trim(),
        })
      : null;

    var publishedDraft = pub.draftPublished && pub.publishedDraftText
      ? Object.freeze({
          term: cleanSingleLine(pub.targetTerm || step.activity.targetTerm || '', 120),
          definition: str(pub.publishedDraftText || '', 1000).trim(),
        })
      : null;

    var hint = step.activity.allowPaper && step.activity.allowDigital
      ? 'Use your paper or connected device.'
      : step.activity.allowPaper
        ? 'Write your response on paper.'
        : step.activity.allowDigital
          ? 'Submit your response on your connected device.'
          : '';

    var availableSupports = (step.supports && Array.isArray(step.supports.bilingualDirections))
      ? step.supports.bilingualDirections
          .filter(function (d) { return d && d.reviewed && d.lang && d.text; })
          .map(function (d) { return Object.freeze({ lang: d.lang, label: d.label, text: d.text }); })
      : [];

    return Object.freeze({
      schemaVersion: SCHEMA_VERSION,
      kind: 'stage',
      sequenceTitle: seq.title,
      stepId: step.stepId,
      stepNumber: resolved.index + 1,
      stepTotal: resolved.total,
      stepTitle: step.title,
      prompt: step.publicPrompt,
      supportDirection: resolveSupportDirection(step, o.learnerSupportLang),
      availableSupports: Object.freeze(availableSupports),
      publicMedia: step.publicMedia,
      targetTerm: step.activity.targetTerm,
      revealedExamples: Object.freeze(revealed),
      compareOriginal: compareOriginal,
      publishedDraft: publishedDraft,
      participationHint: hint,
    });
  }

  function renderPublicStageHtml(payload) {
    var p = payload && typeof payload === 'object' ? payload : buildWaitingStagePayload();
    if (p.kind === 'waiting') {
      return (
        '<section data-public-stage="waiting" aria-live="polite" style="font-family:system-ui,-apple-system,sans-serif;max-width:56rem;margin:0 auto;padding:3rem 2rem;text-align:center;color:#0f172a;background:#f8fafc;border-radius:1rem;border:1px solid #cbd5e1;">' +
          '<p style="font-size:0.9rem;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;color:#475569;margin:0 0 1rem;">' + escapeHtml(p.sequenceTitle) + '</p>' +
          '<h1 style="font-size:1.75rem;font-weight:900;margin:0;color:#1e293b;">' + escapeHtml(p.prompt) + '</h1>' +
        '</section>'
      );
    }
    var parts = [];
    parts.push('<section data-public-stage="live" data-step-id="' + escapeHtml(p.stepId) + '" aria-live="polite" style="font-family:system-ui,-apple-system,sans-serif;max-width:60rem;margin:0 auto;padding:2.5rem 2rem;color:#0f172a;background:#ffffff;border-radius:1rem;border:1px solid #cbd5e1;">');
    parts.push('<header style="text-align:center;margin-bottom:1.5rem;">');
    parts.push('<p style="font-size:0.85rem;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;color:#3730a3;margin:0 0 0.4rem;">' + escapeHtml(p.sequenceTitle) + (p.stepTotal ? ' · ' + escapeHtml(p.stepNumber + ' / ' + p.stepTotal) : '') + '</p>');
    parts.push('<h1 style="font-size:2rem;font-weight:900;margin:0;color:#0f172a;">' + escapeHtml(p.stepTitle) + '</h1>');
    parts.push('</header>');

    if (p.publicMedia && p.publicMedia.kind === 'image') {
      parts.push('<figure style="margin:0 0 1.5rem;text-align:center;">');
      parts.push('<img src="' + escapeHtml(p.publicMedia.src) + '" alt="' + escapeHtml(p.publicMedia.alt) + '" style="max-width:100%;max-height:24rem;border-radius:0.75rem;border:1px solid #e2e8f0;" />');
      if (p.publicMedia.caption) parts.push('<figcaption style="margin-top:0.5rem;font-size:0.95rem;color:#475569;">' + escapeHtml(p.publicMedia.caption) + '</figcaption>');
      parts.push('</figure>');
    } else if (p.publicMedia && p.publicMedia.kind === 'text') {
      parts.push('<div style="margin:0 0 1.5rem;padding:1.25rem;border-radius:0.75rem;background:#f8fafc;border:1px solid #e2e8f0;font-size:1.15rem;line-height:1.6;">' + escapeHtml(p.publicMedia.text) + '</div>');
    }

    if (p.prompt) {
      parts.push('<p style="font-size:1.35rem;font-weight:700;text-align:center;line-height:1.5;margin:0 0 1rem;color:#1e293b;">' + escapeHtml(p.prompt) + '</p>');
    }
    if (p.supportDirection && p.supportDirection.text) {
      parts.push('<p data-public-support-lang="' + escapeHtml(p.supportDirection.lang) + '" style="font-size:1.1rem;text-align:center;line-height:1.5;margin:0 0 1.25rem;padding:0.75rem 1rem;border-radius:0.75rem;background:#eef2ff;color:#312e81;"><strong>' + escapeHtml(p.supportDirection.label) + ':</strong> ' + escapeHtml(p.supportDirection.text) + '</p>');
    }

    if (p.compareOriginal || (p.revealedExamples && p.revealedExamples.length)) {
      parts.push('<div data-public-compare="true" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr));gap:1rem;margin:1.5rem 0;">');
      if (p.compareOriginal) {
        parts.push('<div style="padding:1rem 1.25rem;border-radius:0.75rem;background:#f8fafc;border:2px solid #cbd5e1;"><div style="font-size:0.8rem;font-weight:800;text-transform:uppercase;color:#475569;margin-bottom:0.4rem;">Original definition</div><div style="font-size:1.15rem;line-height:1.5;">' + escapeHtml(p.compareOriginal.definition) + '</div></div>');
      }
      for (var i = 0; i < p.revealedExamples.length; i++) {
        var ex = p.revealedExamples[i];
        parts.push('<div style="padding:1rem 1.25rem;border-radius:0.75rem;background:#f0fdf4;border:2px solid #86efac;"><div style="font-size:0.8rem;font-weight:800;text-transform:uppercase;color:#166534;margin-bottom:0.4rem;">' + escapeHtml(ex.label) + '</div><div style="font-size:1.15rem;line-height:1.5;">' + escapeHtml(ex.text) + '</div></div>');
      }
      parts.push('</div>');
    }

    if (p.publishedDraft) {
      parts.push('<div data-public-draft="true" style="margin:1.5rem 0;padding:1.25rem;border-radius:0.75rem;background:#eef2ff;border:2px solid #6366f1;"><div style="font-size:0.8rem;font-weight:800;text-transform:uppercase;color:#3730a3;margin-bottom:0.4rem;">Class definition' + (p.publishedDraft.term ? ' — ' + escapeHtml(p.publishedDraft.term) : '') + '</div><div style="font-size:1.25rem;font-weight:700;line-height:1.5;">' + escapeHtml(p.publishedDraft.definition) + '</div></div>');
    }

    if (p.participationHint) {
      parts.push('<p style="text-align:center;font-size:0.95rem;color:#475569;margin:1.5rem 0 0;">' + escapeHtml(p.participationHint) + '</p>');
    }
    parts.push('</section>');
    return parts.join('');
  }

  function createProjectorChannel(channelName, options) {
    var name = cleanSingleLine(channelName || 'alloflow-public-stage', 80);
    var opts = options && typeof options === 'object' ? options : {};
    var bc = null;
    try {
      if (typeof BroadcastChannel === 'function') bc = new BroadcastChannel(name);
    } catch (_) { bc = null; }
    var lastPayload = buildWaitingStagePayload(opts.sequenceTitle);
    function send(payload) {
      var safe = (payload && payload.kind === 'stage') ? payload : buildWaitingStagePayload(payload && payload.sequenceTitle);
      lastPayload = safe;
      if (bc) { try { bc.postMessage({ type: 'alloflow:public-stage', payload: safe }); } catch (_) {} }
      if (opts.targetWindow && typeof opts.targetWindow.postMessage === 'function') {
        try {
          var origin = (typeof window !== 'undefined' && window.location && window.location.origin && window.location.origin !== 'null') ? window.location.origin : '*';
          opts.targetWindow.postMessage({ type: 'alloflow:public-stage', payload: safe }, origin);
        } catch (_) {}
      }
      return safe;
    }
    return {
      channelName: name,
      publish: send,
      resetToWaiting: function (title, msg) { return send(buildWaitingStagePayload(title || opts.sequenceTitle, msg)); },
      getLastPayload: function () { return lastPayload; },
      close: function () {
        send(buildWaitingStagePayload(opts.sequenceTitle));
        if (bc) { try { bc.close(); } catch (_) {} bc = null; }
      },
    };
  }

  // ── 5. Private contribution curation & working draft buffer ────────────────

  function createCurationSession(options) {
    var o = options && typeof options === 'object' ? options : {};
    return {
      stepId: cleanSingleLine(o.stepId || '', 64),
      targetTerm: cleanSingleLine(o.targetTerm || '', 120),
      originalDefinition: str(o.originalDefinition || '', 1000).trim(),
      revealOriginal: false,
      suggestions: [],
      workingDraft: '',
      draftPublished: false,
      publishedDraftText: '',
    };
  }

  function addSuggestion(session, input) {
    var src = input && typeof input === 'object' ? input : {};
    var rawText = str(src.text || '', 600).trim();
    if (!rawText) return session;
    var item = {
      id: safeId('sug', src.id),
      source: src.source === 'paper' ? 'paper' : 'digital',
      // Teacher-only private text & editable redacted public wording.
      rawText: rawText,
      redactedText: str(src.redactedText || rawText, 600).trim(),
      status: 'private', // 'private' | 'revealed' | 'hidden'
      addedAt: Number.isFinite(Number(src.addedAt)) ? Number(src.addedAt) : Date.now(),
    };
    return Object.assign({}, session, { suggestions: session.suggestions.concat([item]) });
  }

  function addPaperSuggestion(session, text) {
    return addSuggestion(session, { source: 'paper', text: text });
  }

  function addDigitalSuggestion(session, text, id) {
    return addSuggestion(session, { source: 'digital', text: text, id: id });
  }

  function curateSuggestion(session, suggestionId, action, redactedText) {
    var nextDraft = session.workingDraft;
    var nextSuggestions = session.suggestions.map(function (item) {
      if (item.id !== suggestionId) return item;
      var updatedText = redactedText != null ? str(redactedText, 600).trim() : item.redactedText;
      if (action === 'reveal') {
        return Object.assign({}, item, { redactedText: updatedText || item.redactedText, status: 'revealed' });
      }
      if (action === 'keep-private') {
        return Object.assign({}, item, { redactedText: updatedText || item.redactedText, status: 'private' });
      }
      if (action === 'use-as-starting-point') {
        nextDraft = updatedText || item.redactedText;
        return Object.assign({}, item, { redactedText: updatedText || item.redactedText });
      }
      if (action === 'redact') {
        return Object.assign({}, item, { redactedText: updatedText });
      }
      return item;
    });
    return Object.assign({}, session, {
      suggestions: nextSuggestions,
      workingDraft: nextDraft,
    });
  }

  function updateWorkingDraft(session, text) {
    // Editing the private working draft NEVER auto-publishes to students or projector.
    return Object.assign({}, session, {
      workingDraft: str(text || '', 1000),
    });
  }

  function publishWorkingDraft(session) {
    var clean = str(session && session.workingDraft || '', 1000).trim();
    if (!clean) return session;
    return Object.assign({}, session, {
      draftPublished: true,
      publishedDraftText: clean,
    });
  }

  function toPublishedStageState(session) {
    var s = session && typeof session === 'object' ? session : createCurationSession();
    var revealed = (s.suggestions || [])
      .filter(function (item) { return item && item.status === 'revealed' && item.redactedText; })
      .map(function (item, idx) {
        return {
          id: item.id,
          label: 'Class suggestion' + ((s.suggestions || []).filter(function (x) { return x.status === 'revealed'; }).length > 1 ? ' ' + (idx + 1) : ''),
          text: item.redactedText,
        };
      });
    return {
      targetTerm: s.targetTerm,
      originalDefinition: s.originalDefinition,
      revealOriginal: Boolean(s.revealOriginal),
      revealedExamples: revealed,
      draftPublished: Boolean(s.draftPublished),
      publishedDraftText: s.draftPublished ? s.publishedDraftText : '',
    };
  }

  // ── 6. Reversible Class Glossary Version (preserves original & config) ─────

  function buildClassGlossaryVersion(options) {
    var o = options && typeof options === 'object' ? options : {};
    var orig = o.originalResource && typeof o.originalResource === 'object' ? o.originalResource : null;
    var term = cleanSingleLine(o.targetTerm || '', 120);
    var def = str(o.approvedDefinition || '', 1200).trim();
    if (!term || !def) {
      throw new Error('buildClassGlossaryVersion requires both targetTerm and approvedDefinition.');
    }
    var suffix = cleanSingleLine(o.classVersionLabel || 'Class version', 48);
    var origTitle = cleanSingleLine((orig && (orig.title || orig.name)) || 'Glossary', 120);
    var nextTitle = origTitle.indexOf(suffix) >= 0 ? origTitle : (origTitle + ' · ' + suffix);

    // Deep-clone glossary terms without mutating originalResource.
    var origData = orig && orig.data && typeof orig.data === 'object' ? JSON.parse(JSON.stringify(orig.data)) : {};
    var terms = Array.isArray(origData.terms) ? origData.terms
      : Array.isArray(origData.glossary) ? origData.glossary
      : Array.isArray(origData.items) ? origData.items
      : [];
    var termKey = Array.isArray(origData.terms) ? 'terms'
      : Array.isArray(origData.glossary) ? 'glossary'
      : Array.isArray(origData.items) ? 'items'
      : 'terms';

    var matched = false;
    var updatedTerms = terms.map(function (entry) {
      if (!entry || typeof entry !== 'object') return entry;
      var entryTerm = cleanSingleLine(entry.term || entry.word || '', 120);
      if (entryTerm.toLowerCase() === term.toLowerCase()) {
        matched = true;
        var nextEntry = Object.assign({}, entry, { definition: def, classAuthored: true });
        if (o.approvedExample) nextEntry.example = str(o.approvedExample, 400).trim();
        return nextEntry;
      }
      return entry;
    });
    if (!matched) {
      var added = { term: term, definition: def, classAuthored: true };
      if (o.approvedExample) added.example = str(o.approvedExample, 400).trim();
      updatedTerms.push(added);
    }
    origData[termKey] = updatedTerms;

    // Preserve glossary/language config instead of resetting it.
    var preservedConfig = orig && orig.config && typeof orig.config === 'object'
      ? JSON.parse(JSON.stringify(orig.config))
      : {};

    return {
      id: safeId('glossary-class'),
      type: 'glossary',
      title: nextTitle,
      data: origData,
      config: preservedConfig,
      parentResourceId: orig && orig.id ? String(orig.id) : null,
      isClassVersion: true,
      classVersionAt: Date.now(),
      timestamp: Date.now(),
    };
  }

  // ── 7. Non-spoiling printable Contribution Worksheet ───────────────────────

  function renderContributionWorksheetHtml(options) {
    var o = options && typeof options === 'object' ? options : {};
    var seq = normalizeTeachingSequence(o.sequence || {});
    var resolved = resolveStepById(seq, o.step && (o.step.stepId || o.step));
    var step = resolved.step;
    if (!step) return '';
    var support = resolveSupportDirection(step, o.supportLang);
    var prompt = (step.paper && step.paper.prompt) || step.publicPrompt || ('Write your ideas for ' + step.title + '.');
    var lineCount = (step.paper && step.paper.responseLines) || 5;
    var linesHtml = '';
    for (var i = 0; i < lineCount; i++) {
      linesHtml += '<div style="height:2.1rem;border-bottom:1px solid #94a3b8;"></div>';
    }
    return (
      '<!DOCTYPE html><html lang="' + escapeHtml(seq.lessonLanguage || 'en') + '"><head><meta charset="utf-8" />' +
      '<title>' + escapeHtml(seq.title + ' — ' + step.title) + '</title></head>' +
      '<body style="font-family:system-ui,-apple-system,sans-serif;max-width:46rem;margin:2rem auto;padding:0 1.5rem;color:#0f172a;">' +
        '<header style="display:flex;justify-content:space-between;align-items:baseline;border-bottom:2px solid #0f172a;padding-bottom:0.5rem;margin-bottom:1.25rem;">' +
          '<div><div style="font-size:0.8rem;font-weight:800;text-transform:uppercase;letter-spacing:0.06em;color:#475569;">' + escapeHtml(seq.title) + '</div>' +
          '<h1 style="font-size:1.4rem;margin:0.2rem 0 0;">' + escapeHtml(step.title) + '</h1></div>' +
          '<div style="font-size:0.9rem;">Name / Codename: _______________________</div>' +
        '</header>' +
        (step.activity.targetTerm ? '<p style="font-size:1.15rem;font-weight:800;margin:0 0 0.75rem;">Key term: ' + escapeHtml(step.activity.targetTerm) + '</p>' : '') +
        '<p style="font-size:1.1rem;line-height:1.5;margin:0 0 0.75rem;">' + escapeHtml(prompt) + '</p>' +
        (support ? '<p style="font-size:1rem;line-height:1.5;margin:0 0 1rem;padding:0.6rem 0.85rem;background:#f1f5f9;border-left:4px solid #4f46e5;"><strong>' + escapeHtml(support.label) + ':</strong> ' + escapeHtml(support.text) + '</p>' : '') +
        (step.paper && step.paper.includeDiagramSpace ? '<div style="height:10rem;border:1.5px dashed #94a3b8;border-radius:0.5rem;margin:0 0 1.25rem;padding:0.5rem;font-size:0.85rem;color:#64748b;">Sketch or observation notes</div>' : '') +
        '<div data-contribution-lines="true" style="margin-top:0.5rem;">' + linesHtml + '</div>' +
      '</body></html>'
    );
  }

  // ── 8. Printable Private Teacher Cue Sheet (clipboard reference) ───────────

  function renderTeacherCueSheetHtml(options) {
    var o = options && typeof options === 'object' ? options : {};
    var seq = normalizeTeachingSequence(o.sequence || {});
    var stepsHtml = seq.steps.map(function (step, idx) {
      var cue = step.privateCue || {};
      var supports = (step.supports && Array.isArray(step.supports.bilingualDirections)) ? step.supports.bilingualDirections : [];
      var cueRows = '';
      if (cue.say) cueRows += '<p style="margin:0.25rem 0;"><strong>Say:</strong> ' + escapeHtml(cue.say) + '</p>';
      if (cue.lookFor) cueRows += '<p style="margin:0.25rem 0;"><strong>Look for:</strong> ' + escapeHtml(cue.lookFor) + '</p>';
      if (cue.nextMove) cueRows += '<p style="margin:0.25rem 0;"><strong>Next move:</strong> ' + escapeHtml(cue.nextMove) + '</p>';
      if (cue.transcript) cueRows += '<p style="margin:0.25rem 0;"><strong>Voice cue transcript:</strong> ' + escapeHtml(cue.transcript) + '</p>';
      var supportsHtml = supports.length
        ? '<div style="margin-top:0.4rem;padding-top:0.35rem;border-top:1px dashed #cbd5e1;font-size:0.85rem;"><strong>Reviewed bilingual supports:</strong> ' +
            supports.map(function (s) { return escapeHtml((s.label || s.lang || '') + ': ' + (s.text || '')); }).join(' · ') +
          '</div>'
        : '';
      return (
        '<section data-cue-sheet-step="' + escapeHtml(step.stepId) + '" style="border:1px solid #cbd5e1;border-radius:0.5rem;padding:0.75rem 1rem;margin-bottom:0.75rem;page-break-inside:avoid;">' +
          '<div style="display:flex;justify-content:space-between;align-items:baseline;gap:0.5rem;">' +
            '<h2 style="font-size:1.05rem;margin:0;">' + (idx + 1) + '. ' + escapeHtml(step.title) + '</h2>' +
            '<span style="font-size:0.75rem;font-weight:700;text-transform:uppercase;color:#475569;">' + escapeHtml((step.activity && step.activity.kind) || 'observe') + '</span>' +
          '</div>' +
          (step.publicPrompt ? '<p style="margin:0.35rem 0;color:#1e293b;"><strong>Student prompt:</strong> ' + escapeHtml(step.publicPrompt) + '</p>' : '') +
          (cueRows ? '<div style="margin-top:0.4rem;padding:0.5rem 0.7rem;background:#f8fafc;border-left:3px solid #4f46e5;font-size:0.9rem;">' + cueRows + '</div>' : '<p style="margin:0.35rem 0;font-size:0.85rem;color:#64748b;font-style:italic;">No private cues added yet.</p>') +
          supportsHtml +
        '</section>'
      );
    }).join('');

    return (
      '<!DOCTYPE html><html lang="' + escapeHtml(seq.lessonLanguage || 'en') + '"><head><meta charset="utf-8" />' +
      '<title>' + escapeHtml(seq.title + ' — Teacher Cue Sheet') + '</title></head>' +
      '<body style="font-family:system-ui,-apple-system,sans-serif;max-width:48rem;margin:1.75rem auto;padding:0 1.25rem;color:#0f172a;">' +
        '<div style="display:inline-block;padding:0.2rem 0.55rem;border-radius:999px;background:#fef3c7;border:1px solid #f59e0b;color:#78350f;font-size:0.72rem;font-weight:800;letter-spacing:0.04em;text-transform:uppercase;margin-bottom:0.5rem;">Private Teacher Copy — Do Not Project</div>' +
        '<header style="border-bottom:2px solid #0f172a;padding-bottom:0.5rem;margin-bottom:1rem;">' +
          '<h1 style="font-size:1.35rem;margin:0;">' + escapeHtml(seq.title) + '</h1>' +
          '<div style="font-size:0.85rem;color:#475569;margin-top:0.2rem;">' + seq.steps.length + ' teaching step' + (seq.steps.length === 1 ? '' : 's') + ' · Clipboard cue sheet</div>' +
        '</header>' +
        stepsHtml +
      '</body></html>'
    );
  }

  var api = Object.freeze({
    SCHEMA_VERSION: SCHEMA_VERSION,
    createTeachingSequence: createTeachingSequence,
    normalizeTeachingSequence: normalizeTeachingSequence,
    sanitizeSequenceForStorage: sanitizeSequenceForStorage,
    auditSequenceResources: auditSequenceResources,
    resolveStepById: resolveStepById,
    getAdjacentStepId: getAdjacentStepId,
    buildModeSteps: buildModeSteps,
    buildWaitingStagePayload: buildWaitingStagePayload,
    buildPublicStagePayload: buildPublicStagePayload,
    renderPublicStageHtml: renderPublicStageHtml,
    createProjectorChannel: createProjectorChannel,
    createCurationSession: createCurationSession,
    addPaperSuggestion: addPaperSuggestion,
    addDigitalSuggestion: addDigitalSuggestion,
    curateSuggestion: curateSuggestion,
    updateWorkingDraft: updateWorkingDraft,
    publishWorkingDraft: publishWorkingDraft,
    toPublishedStageState: toPublishedStageState,
    buildClassGlossaryVersion: buildClassGlossaryVersion,
    renderContributionWorksheetHtml: renderContributionWorksheetHtml,
    renderTeacherCueSheetHtml: renderTeacherCueSheetHtml,
  });

  if (typeof module === 'object' && module.exports) module.exports = api;
  if (typeof window !== 'undefined') {
    window.AlloModules = window.AlloModules || {};
    window.AlloModules.TeachingWorkspaceCore = api;
    window.AlloModules.TeachingWorkspaceCoreModule = true;
  } else if (root) {
    root.AlloModules = root.AlloModules || {};
    root.AlloModules.TeachingWorkspaceCore = api;
  }
})(typeof window !== 'undefined' ? window : typeof globalThis !== 'undefined' ? globalThis : null);
