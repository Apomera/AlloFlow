(function () {
  // ═══════════════════════════════════════════
  // arcade_mode_boss_encounter.js — AlloHaven Arcade plugin (Phase 3b solo)
  //
  // Cooperative-cousin to the planned class-vs-AI Boss Encounter.
  // This file ships the SOLO version first: a single student plays
  // their personal deck (AlloHaven decorations) against an AI-
  // generated boss tied to a topic. Validates the entire mechanic
  // (card play → action verb → justification → AI grade → boss damage
  // → win/loss) without needing Firestore live-session sync.
  //
  // Live class mode is a follow-up that wraps the same plugin with
  // session sync; image-to-image scene transformation + theme
  // registers (fantasy / sci-fi / plain) are Phase 3b.5 polish.
  //
  // Plugin contract: window.AlloHavenArcade.registerMode (mirrors
  // window.StemLab.registerTool). render(ctx) returns either:
  //   - the launcher card (when no Boss Encounter session is active)
  //   - the active encounter UI (when ctx.session.modeId === 'boss-encounter')
  //
  // Internal encounter state lives in a wrapper React component so
  // hooks-rules-of-hooks holds across the arcade hub's re-renders.
  // ═══════════════════════════════════════════

  // AI-off sweep: blocked fns are truthy; ask the host whether AI is usable.
  function _aiUsable(kind, fn) {
    try {
      if (typeof window !== 'undefined' && typeof window.__alloAiUsable === 'function') return Boolean(window.__alloAiUsable(kind, fn));
      if (typeof fn !== 'function' || fn._alloQrBlocked) return false;
      if (typeof window !== 'undefined') {
        if (window.__alloStudentAiDisabled === true || window.__alloAiSecretsLocked === true || window._alloQrBlocked === true) return false;
        var qr = window.__alloQrStudentMode;
        if (qr === true || (qr && typeof qr === 'object' && qr.active === true && qr.allowAi === false)) return false;
      }
      return true;
    } catch (_) {
      return false;
    }
  }
  function _isSafeClassImage(url) {
    return typeof url === 'string' && /^data:image\/(?:png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=\s]+$/i.test(url.trim());
  }
  function _isSafeGlossaryImage(url) {
    if (typeof url !== 'string') return false;
    var trimmed = url.trim();
    if (!trimmed) return false;
    if (_isSafeClassImage(trimmed)) return true;
    if (/^https:\/\//i.test(trimmed)) {
      try {
        var parsed = new URL(trimmed);
        return parsed.protocol === 'https:' && !parsed.username && !parsed.password;
      } catch (_) { return false; }
    }
    return false;
  }

  var __alloT = function (key, fallback) {
    if (typeof window !== 'undefined' && typeof window.__alloT === 'function') {
      try {
        var v = window.__alloT(key);
        if (typeof v === 'string' && v !== '' && v !== key) return v;
      } catch (e) {}
    }
    return fallback != null ? fallback : key;
  };

  function waitForRegistry(cb) {
    if (window.AlloHavenArcade && typeof window.AlloHavenArcade.registerMode === 'function') {
      cb(); return;
    }
    var attempts = 0;
    var iv = setInterval(function () {
      attempts++;
      if (window.AlloHavenArcade && typeof window.AlloHavenArcade.registerMode === 'function') {
        clearInterval(iv); cb();
      } else if (attempts > 50) {
        clearInterval(iv);
        if (typeof console !== 'undefined') {
          console.warn('[arcade_mode_boss_encounter] AlloHavenArcade registry not found after 5s — plugin not registered.');
        }
      }
    }, 100);
  }

  // STEAM Spark verb set — universal across fantasy / sci-fi / plain registers.
  // Each Spark verb shapes the AI grader's framing of the action; mechanically
  // they all roll the same 1–20 score, but the verb gives the student a way to
  // declare INTENT before justifying.
  //
  // The `editPrompt` field is used by Phase 3b.5 for image-to-image scene
  // transformation on critical Sparks (score 18-20). Injected into a larger
  // prompt that ties the transformation back to the topic + card.
  var COMBAT_VERBS = [
    { id: 'illuminate', label: 'Illuminate', emoji: '💡', hint: 'Reveal something hidden about the topic.',
      editPrompt: 'brighter, with warm light emerging from within, hidden details revealed' },
    { id: 'connect',    label: 'Connect',    emoji: '🔗', hint: 'Bridge this card to a different idea or example.',
      editPrompt: 'with new threads of glowing light linking outward, connecting to surrounding ideas' },
    { id: 'transform',  label: 'Transform',  emoji: '✨', hint: 'Show how applying this card changes the situation.',
      editPrompt: 'mid-metamorphosis, evolving, taking on a new form while keeping its identity' },
    { id: 'support',    label: 'Support',    emoji: '🛡️', hint: 'Defend a claim or build up an idea.',
      editPrompt: 'stronger and more defined, with steady inner glow, foundations visible' },
    { id: 'challenge',  label: 'Challenge',  emoji: '⚡', hint: 'Push back on an assumption or test the topic.',
      editPrompt: 'with internal structure being clarified, layers parted to show what\'s inside' }
  ];
  // Legacy alias — old code paths that reference SPARK_VERBS by name still work.
  var SPARK_VERBS = COMBAT_VERBS;

  // Realm-Builder mode (sibling plugin) consumes these constructive verbs.
  // Same shape as COMBAT_VERBS so the shared grading helper is verb-agnostic.
  // editPrompt phrasings skew constructive (growth, light, integration) instead
  // of destructive (wound, force, fracture).
  var BUILDING_VERBS = [
    { id: 'place',     label: 'Place',     emoji: '📌', hint: 'Drop this card into a specific spot in the realm.',
      editPrompt: 'with a new landmark settling into the scene, integrated naturally into the existing environment' },
    { id: 'connect',   label: 'Connect',   emoji: '🔗', hint: 'Link this card to another already in the realm.',
      editPrompt: 'with a path, bridge, or current of light tracing between two regions of the scene' },
    { id: 'cultivate', label: 'Cultivate', emoji: '🌱', hint: 'Show how this card grows or sustains the realm.',
      editPrompt: 'with new growth taking root: foliage, structures, or signs of life sprouting in a region' },
    { id: 'shelter',   label: 'Shelter',   emoji: '🏛️', hint: 'Show how this card protects or hosts something.',
      editPrompt: 'with sheltering forms emerging — canopies, walls, or warm interiors that house the inhabitants' },
    { id: 'disrupt',   label: 'Disrupt',   emoji: '🌪️', hint: 'Introduce productive tension or change to the realm.',
      editPrompt: 'with weather, change, or productive friction sweeping through one region — not damage, but a turning point' }
  ];

  // Concept-Atlas mode (Phase H sibling plugin). Verbs are *relation types*,
  // not actions: each play articulates how two concepts relate. Same shape
  // as the other verb sets; editPrompt unused for v1 (no canvas to evolve)
  // but kept for future "relation halo" effects.
  var ATLAS_VERBS = [
    { id: 'illuminates', label: 'Illuminates', emoji: '💡', hint: 'This card reveals understanding of the other.',
      editPrompt: '' },
    { id: 'connects',    label: 'Connects',    emoji: '🔗', hint: 'This card depends on or relates to the other.',
      editPrompt: '' },
    { id: 'transforms',  label: 'Transforms',  emoji: '✨', hint: 'This card becomes or produces the other under a condition.',
      editPrompt: '' },
    { id: 'supports',    label: 'Supports',    emoji: '🛡️', hint: 'This card is the foundation for the other.',
      editPrompt: '' },
    { id: 'contrasts',   label: 'Contrasts',   emoji: '⚡', hint: 'This card differs from the other in this specific way.',
      editPrompt: '' }
  ];

  // Cap on image-to-image transforms per encounter so API cost stays bounded
  // even if the student lands many critical Sparks.
  var MAX_VISUAL_TRANSFORMS = 4;

  // ── Shared card helpers (used by both Boss Encounter and Realm Builder) ──
  // Build a unified card shape from heterogeneous sources (decoration cards
  // from AlloHaven, glossary entries from the active lesson). Lifted to
  // module scope in Phase A so sibling arcade modes can reuse them via
  // window.AlloHavenArcade.cardHelpers.
  function decorationToCard(d) {
    var safeImg = _isSafeClassImage(d && d.imageBase64) ? d.imageBase64.trim() : null;
    return {
      id: 'card-deco-' + d.id,
      source: 'decoration',
      name: d.templateLabel || d.template || 'card',
      imageBase64: safeImg,
      conceptDef: (d.studentReflection || '').trim() || null,
      tier: null,
      raw: d
    };
  }
  function glossaryEntryToCard(g, idx) {
    var img = (g && typeof g.image === 'string') ? g.image.trim() : null;
    if (img && img.indexOf('data:') !== 0 && !/^https:\/\//i.test(img) && img.length > 200 && /^[A-Za-z0-9+/=\s]+$/.test(img)) {
      // bare base64 — add the prefix so the <img> renders
      img = 'data:image/png;base64,' + img;
    }
    if (!_isSafeGlossaryImage(img)) img = null;
    return {
      id: 'card-gloss-' + (g.term || ('idx-' + idx)).replace(/\s+/g, '-').toLowerCase() + '-' + idx,
      source: 'glossary',
      name: g.term || 'concept',
      imageBase64: img,
      conceptDef: g.def || null,
      tier: g.tier || null,
      raw: g
    };
  }

  // ── Shared rubric-response parser (fallback when AlloFlowVoice missing) ──
  function parseFallback(raw) {
    var defaults = { score: 10, ackText: '', followUp: '' };
    if (!raw || typeof raw !== 'string') return defaults;
    var cleaned = raw.trim().replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/i, '').trim();
    var firstBrace = cleaned.indexOf('{');
    var lastBrace = cleaned.lastIndexOf('}');
    if (firstBrace === -1 || lastBrace === -1) return defaults;
    try {
      var p = JSON.parse(cleaned.substring(firstBrace, lastBrace + 1), function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; });
      var s = Number(p.score);
      if (!isFinite(s) || s < 1) s = 1; if (s > 20) s = 20;
      return {
        score: Math.round(s),
        ackText: typeof p.ackText === 'string' ? p.ackText : '',
        followUp: typeof p.followUp === 'string' ? p.followUp : ''
      };
    } catch (e) { return defaults; }
  }

  // ── Shared grading helper ──
  // Card + verb + justification → AI rubric grade. Decoupled from any
  // particular game state machine: returns {score, ackText, followUp, raw}.
  // frameAs swaps a single line in the rubric so the same primitive powers:
  //   combat   → BRIDGE between card and topic   (Boss Encounter)
  //   building → FIT between card and realm      (Realm Builder)
  //   atlas    → RELATION between two cards      (Concept Atlas — Phase H)
  // Pedagogy stays identical — generous, formative, supports distant transfer.
  // Atlas frame additionally takes opts.partnerCard (the TO card).
  function gradeCardJustification(ctx, opts) {
    if (!ctx || !_aiUsable('text', ctx.callGemini)) {
      return Promise.reject(new Error('AI grader unavailable.'));
    }
    opts = opts || {};
    var card = opts.card || {};
    var verb = opts.verb || {};
    var text = (opts.justification || '').trim();
    var topic = opts.topic || '';
    var frameAs = (opts.frameAs === 'building' || opts.frameAs === 'atlas') ? opts.frameAs : 'combat';
    var context = opts.context || {};
    var partnerCard = opts.partnerCard || null;

    var rubric = {
      bossTopic: topic,
      cardName: card.name,
      cardSource: card.source,
      conceptDef: card.conceptDef || '',
      tier: card.tier || 'Tier 2',
      actionVerb: verb.label
    };

    var prompt;
    // Combat path can use AlloFlowVoice's audio rubric helper (text-only adapt).
    // Building / atlas always use the inline path so their framing is preserved.
    if (frameAs === 'combat' && window.AlloFlowVoice && typeof window.AlloFlowVoice.buildJustificationRubricPrompt === 'function') {
      var audioPrompt = window.AlloFlowVoice.buildJustificationRubricPrompt(rubric);
      prompt = audioPrompt
        .replace(/"transcript":[^,]+,\s*/, '')
        .replace('evaluating a student\'s spoken justification', 'evaluating a student\'s written justification');
      prompt += '\n\nSTUDENT JUSTIFICATION:\n' + text;
    } else if (frameAs === 'atlas') {
      // Atlas: the rubric grades a *relation* between two named concepts.
      // Two cards (from + to) are first-class; the topic frames the
      // domain ("the cell", "ancient Rome").
      var partnerName = (partnerCard && partnerCard.name) || '?';
      var partnerDef = (partnerCard && partnerCard.conceptDef) || '';
      prompt = [
        'Score this student\'s justification for a labeled relation in a concept-atlas (educational graph).',
        'Topic / domain: ' + topic,
        'FROM card: ' + card.name + (card.tier ? ' (tier: ' + card.tier + ')' : ''),
        card.conceptDef ? 'FROM definition: ' + card.conceptDef : null,
        'TO card: ' + partnerName,
        partnerDef ? 'TO definition: ' + partnerDef : null,
        'Relation type: ' + verb.label + ' (' + (verb.hint || '') + ')',
        'Justification: ' + text,
        '',
        'Score 1-20 the QUALITY OF THE RELATION articulated between these two concepts.',
        'Reward specificity (does the justification name the mechanism, direction, or condition?).',
        'Reward rigor (is the relation testable or evidence-grounded — not just association?).',
        'Reward generative thinking (does the relation suggest follow-up questions or further edges?).',
        'Existing edges in this atlas: ' + (context.existingEdgeCount || 0) + ' so far.',
        'Be GENEROUS with autistic students whose answers may be literal-but-correct.',
        '',
        'Respond with ONLY valid JSON, no surrounding prose, no markdown fences:',
        '{ "score": <int 1-20>, "ackText": "1 short supportive sentence", "followUp": "1 short follow-up question" }'
      ].filter(function (l) { return l !== null; }).join('\n');
    } else {
      var coreLine = (frameAs === 'building')
        ? 'Score 1-20 the QUALITY OF THE FIT between this card and the realm being built.'
        : 'Score 1-20 the QUALITY OF THE BRIDGE between the card and the topic.';
      var rewardLine = (frameAs === 'building')
        ? 'Reward specific placement, vivid sensory detail, and connections to existing zones (' + (context.existingZoneCount || 0) + ' placed so far). A card that names its niche, partners, or function in the realm earns a high score.'
        : 'Equal reward for distant transfer: a creative bridge between an unrelated card and the topic deserves the SAME high score as a textbook-direct connection.';
      prompt = [
        'Score this student\'s justification for a card play in an educational game.',
        'Topic: ' + topic,
        'Card: ' + card.name + ' (' + card.source + (card.tier ? ', tier: ' + card.tier : '') + ')',
        card.conceptDef ? 'Concept definition: ' + card.conceptDef : null,
        'Action: ' + verb.label,
        'Justification: ' + text,
        '',
        coreLine,
        rewardLine,
        'Be GENEROUS with autistic students whose answers may be literal-but-correct.',
        '',
        'Respond with ONLY valid JSON, no surrounding prose, no markdown fences:',
        '{ "score": <int 1-20>, "ackText": "1 short supportive sentence", "followUp": "1 short follow-up question" }'
      ].filter(function (l) { return l !== null; }).join('\n');
    }

    return Promise.resolve(ctx.callGemini(prompt)).then(function (raw) {
      var parsed;
      if (window.AlloFlowVoice && typeof window.AlloFlowVoice.parseRubricResponse === 'function') {
        parsed = window.AlloFlowVoice.parseRubricResponse(raw);
      } else {
        parsed = parseFallback(raw);
      }
      parsed.raw = raw;
      return parsed;
    });
  }

  // ── AI-off evidence path (Realm Builder, Concept Atlas) ──
  // With no usable AI a justification is never graded and never passed. Solo,
  // the student ticks what their writing does: that record is self-rated, costs
  // no tokens and earns none. In a class session it goes to the teacher, whose
  // score is the only thing that can pay. Nothing here reads the text to judge
  // it: keyword matching would claim to measure understanding it cannot see.
  // Boss Encounter does not use this path (see the note at its registerMode).
  function selfCheckOptions(frameAs) {
    if (frameAs === 'atlas') {
      return [
        { id: 'named_both', label: __alloT('arcade.self_check.named_both', 'I named both concepts') },
        { id: 'how_related', label: __alloT('arcade.self_check.how_related', 'I said how they relate') },
        { id: 'reason', label: __alloT('arcade.self_check.reason', 'I gave a reason') },
        { id: 'example', label: __alloT('arcade.self_check.example', 'I used an example from the lesson') }
      ];
    }
    return [
      { id: 'named', label: __alloT('arcade.self_check.named', 'I named the concept') },
      { id: 'fit', label: __alloT('arcade.self_check.fit', 'I said where or how it fits in this realm') },
      { id: 'reason', label: __alloT('arcade.self_check.reason', 'I gave a reason') },
      { id: 'example', label: __alloT('arcade.self_check.example', 'I used an example from the lesson') }
    ];
  }

  // Score values feed the same thresholds AI grades use (11 evolves the canvas,
  // 18 is resonant). Buttons show the number, so the mapping is not hidden.
  var TEACHER_BANDS = [
    { id: 'not_yet', label: function () { return __alloT('arcade.teacher_queue.not_yet', 'Not yet'); }, score: 8, tokens: 0 },
    { id: 'solid', label: function () { return __alloT('arcade.teacher_queue.solid', 'Solid'); }, score: 14, tokens: 1 },
    { id: 'strong', label: function () { return __alloT('arcade.teacher_queue.strong', 'Strong'); }, score: 19, tokens: 1 }
  ];
  var MAX_PENDING_PER_STUDENT = 3;
  var MAX_PENDING_TOTAL = 40;

  function selfRatedResult(frameAs, ids) {
    var chosen = selfCheckOptions(frameAs).filter(function (o) { return (ids || []).indexOf(o.id) !== -1; });
    return {
      selfRated: true,
      selfCheck: chosen.map(function (o) { return o.id; }),
      selfCheckText: chosen.map(function (o) { return o.label; }).join('; ')
    };
  }

  // Evidence fields for a zone or edge. Copies defined values only: Firestore
  // rejects undefined, and these records are broadcast to the session doc.
  function evidenceFields(src) {
    var out = {};
    ['selfRated', 'selfCheck', 'selfCheckText', 'scoredBy'].forEach(function (k) {
      if (src && src[k] !== undefined && src[k] !== false) out[k] = src[k];
    });
    return out;
  }

  // How a zone or edge's result reads to a student or teacher. Self-rated work
  // has no number, so it can never look like a graded result.
  function scoreTag(item) {
    if (item && item.selfRated) return __alloT('arcade.self_check.tag', 'self-rated');
    if (item && item.scoredBy === 'teacher') return __alloT('arcade.teacher_queue.tag', 'teacher') + ' ' + (item.score || 0) + '/20';
    return ((item && item.score) || 0) + '/20';
  }

  function isMine(rec, participantId, nickname) {
    if (!rec) return false;
    if (rec.participantId && participantId) return rec.participantId === participantId;
    return !!nickname && rec.nickname === nickname;
  }

  function pendingSubmissions(subs) {
    subs = subs || {};
    return Object.keys(subs).filter(function (k) {
      return subs[k] && subs[k].awaitingTeacher === true;
    }).sort(function (a, b) {
      return String(subs[a].submittedAt || '').localeCompare(String(subs[b].submittedAt || ''));
    }).map(function (k) { return { id: k, sub: subs[k] }; });
  }

  function queueRoom(subs, participantId, nickname) {
    var pending = pendingSubmissions(subs);
    if (pending.length >= MAX_PENDING_TOTAL) return 'full';
    var mine = pending.filter(function (p) { return isMine(p.sub, participantId, nickname); });
    return mine.length >= MAX_PENDING_PER_STUDENT ? 'mine' : 'ok';
  }

  function queueBlockedMessage(room) {
    return room === 'full'
      ? __alloT('arcade.teacher_queue.full', 'Your teacher has a lot to score right now. Try again in a little while.')
      : __alloT('arcade.teacher_queue.mine_full', 'You have 3 waiting for your teacher. Send more once those are scored.');
  }

  function teacherScoreRecord(subId, sub, band, note) {
    return {
      subId: subId,
      participantId: sub.participantId || '',
      nickname: sub.nickname || '',
      summary: sub.summary || '',
      score: band.score,
      tokens: band.tokens,
      note: String(note || '').trim().slice(0, 240),
      scoredAt: new Date().toISOString()
    };
  }

  // One award per pass: the host's awardTokens computes from its render-time
  // state, so a second call in the same tick would overwrite the first. Callers
  // list ctx.tokens as an effect dep, so the next award runs after this one lands.
  function claimTeacherScores(ctx, scores, seen, participantId, nickname, source, onResult) {
    scores = scores || {};
    var earnings = typeof ctx.getEarnings === 'function' ? (ctx.getEarnings() || []) : [];
    var ids = Object.keys(scores).sort();
    for (var i = 0; i < ids.length; i++) {
      var id = ids[i];
      var entry = scores[id];
      if (seen[id] || !entry || !isMine(entry, participantId, nickname)) continue;
      seen[id] = true;
      var already = earnings.some(function (e) { return e && e.metadata && e.metadata.teacherScoreKey === id; });
      if (already) continue;
      if (typeof onResult === 'function') onResult(entry);
      if (entry.tokens > 0 && typeof ctx.onAwardTokens === 'function') {
        ctx.onAwardTokens(Math.min(1, entry.tokens), source, { teacherScoreKey: id });
        return;
      }
    }
  }

  // Class work goes on its own private document, so classmates' devices never receive it and
  // the rules can refuse a score from a student. LAN and Mailbox servers filter these writes
  // ('unavailable'). A host too old to expose the SDK keeps the session document ('legacy').
  var CLASS_TEXT_LIMITS = {
    subId: 80, nickname: 80, participantId: 128, summary: 300, justification: 4000, ackText: 1000, followUp: 1000, selfCheckText: 600, submittedAt: 40,
    verb: 40, verbLabel: 80, cardId: 200, cardName: 200, cardSource: 40, partnerCardId: 200, partnerCardName: 200,
    fromCardId: 200, fromCardName: 200, fromCardSource: 40, toCardId: 200, toCardName: 200, toCardSource: 40,
    cardTier: 40, encounterKey: 60, kind: 20, activityId: 100, replaces: 200, roomId: 80, newRoomTitle: 80, label: 120, mnemonic: 360, groupId: 80, role: 40, contributorNickname: 80
  };
  var CLASS_IMAGE_FIELDS = ['cardImageBase64', 'fromCardImageBase64', 'toCardImageBase64'];
  var CLASS_IMAGE_LIMIT = 400000;
  var CLASS_KEEP_MS = 14 * 24 * 60 * 60 * 1000;

  function classFailReason(err) {
    if (err && err.classReason) return err.classReason;
    return /permission|denied|insufficient/i.test(String((err && err.code) || '') + ' ' + String((err && err.message) || '')) ? 'rules' : 'network';
  }

  function classSendMessage(err) {
    var reason = classFailReason(err);
    if (reason === 'rules') return __alloT('arcade.class_send.rules', 'Your class is not set up to receive this yet, so it was not sent. Your work is still here. Let your teacher know.');
    if (reason === 'transport') return __alloT('arcade.class_send.connection', 'This kind of class connection cannot carry game work, so it was not sent. Your work is still here. Let your teacher know.');
    return __alloT('arcade.class_send.failed', 'That did not send. Your work is still here. Check your connection and try again.');
  }

  function classNoticeText(issue, isHost) {
    if (issue === 'rules') return isHost
      ? __alloT('arcade.class_send.teacher_rules', 'Students cannot send you work yet. Ask whoever set up your school\'s Firebase to publish the latest rules.')
      : __alloT('arcade.class_send.student_rules', 'Your class is not set up to receive game work yet, so nothing can be sent. Let your teacher know.');
    if (issue === 'transport') return isHost
      ? __alloT('arcade.class_send.teacher_connection', 'Students cannot send game work over this kind of class connection (local network or Class Mailbox). They can still play on their own.')
      : __alloT('arcade.class_send.student_connection', 'This kind of class connection cannot carry game work, so nothing can be sent. You can still play on your own.');
    return '';
  }

  function _isSafeClassImage(value) {
    if (typeof value !== 'string') return false;
    var trimmed = value.trim();
    if (!trimmed || trimmed.length > CLASS_IMAGE_LIMIT) return false;
    return /^data:image\/(?:png|jpe?g|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(trimmed);
  }

  function cleanClassDoc(data, uid, activity) {
    var doc = { uid: uid, activity: activity, expiresAt: new Date(Date.now() + CLASS_KEEP_MS) };
    Object.keys(CLASS_TEXT_LIMITS).forEach(function (field) {
      var value = data[field];
      if (value === null || value === undefined) return;
      doc[field] = String(value).slice(0, CLASS_TEXT_LIMITS[field]);
    });
    CLASS_IMAGE_FIELDS.forEach(function (field) {
      if (_isSafeClassImage(data[field])) doc[field] = data[field].trim();
    });
    if (data.awaitingTeacher === true) doc.awaitingTeacher = true;
    if (typeof data.score === 'number') doc.score = Math.max(1, Math.min(20, Math.round(data.score)));
    if (typeof data.round === 'number') doc.round = Math.max(1, Math.min(99, Math.round(data.round)));
    if (data.status === 'pending') doc.status = 'pending';
    if (Array.isArray(data.selfCheck)) doc.selfCheck = data.selfCheck.slice(0, 12).map(String);
    return doc;
  }

  function classChannel(ctx) {
    var fb = window.__alloFirebase;
    var db = ctx.firestoreDb || (fb && fb.db);
    var uid = ctx.sessionParticipantId || '';
    if (!fb && !db) return { kind: 'legacy' };
    if (!fb || !db || !ctx.sessionCode || !ctx.firestoreAppId || !fb.doc || !fb.setDoc || !fb.updateDoc || !fb.deleteDoc || !fb.onSnapshot || !fb.collection || !fb.query || !fb.where || !fb.getDocs) return { kind: 'unavailable' };
    var base = ['artifacts', ctx.firestoreAppId, 'public', 'data', 'sessions', ctx.sessionCode];
    var sessionRef = fb.doc.apply(null, [db].concat(base));
    if (sessionRef && (sessionRef.__alloMbRef || sessionRef.__alloLanRef)) return { kind: 'unavailable' };
    function col() { return fb.collection.apply(null, [db].concat(base, ['arcadeSubmissions'])); }
    function ref(id) { return fb.doc.apply(null, [db].concat(base, ['arcadeSubmissions', id])); }
    return {
      kind: 'private',
      send: function (activity, subId, data) { return Promise.resolve(fb.setDoc(ref(uid + '_' + subId), cleanClassDoc(data, uid, activity))); },
      score: function (docId, record) { return Promise.resolve(fb.updateDoc(ref(docId), { teacherScore: record })); },
      patch: function (docId, fields) { return Promise.resolve(fb.updateDoc(ref(docId), fields)); },
      remove: function (docId) { return Promise.resolve(fb.deleteDoc(ref(docId))); },
      clear: function (activity) {
        return Promise.resolve(fb.getDocs(col())).then(function (snap) {
          var ids = [];
          snap.forEach(function (item) { var d = item.data(); if (d && d.activity === activity) ids.push(item.id); });
          return Promise.all(ids.map(function (id) { return fb.deleteDoc(ref(id)); }));
        });
      },
      // A permission error here means the deployed rules are older than this app.
      watch: function (isHost, activity, onDocs, onIssue) {
        try {
          return fb.onSnapshot(isHost ? col() : fb.query(col(), fb.where('uid', '==', uid)), function (snap) {
            var docs = {};
            snap.forEach(function (item) { var d = item.data(); if (d && d.activity === activity) docs[item.id] = d; });
            onIssue(null);
            onDocs(docs);
          }, function (err) { onIssue(classFailReason(err)); });
        } catch (err) {
          onIssue(classFailReason(err));
          return function () {};
        }
      }
    };
  }

  // Unscored private docs in the shape of session-doc submissions, keyed by document id.
  function classQueue(legacy, docs) {
    var merged = Object.assign({}, legacy || {});
    Object.keys(docs || {}).forEach(function (id) {
      if (!docs[id].teacherScore) merged[id] = Object.assign({}, docs[id], { participantId: docs[id].uid, privateDoc: true });
    });
    return merged;
  }

  function classScores(legacy, docs) {
    var merged = Object.assign({}, legacy || {});
    Object.keys(docs || {}).forEach(function (id) {
      if (docs[id].teacherScore) merged[id] = Object.assign({}, docs[id].teacherScore, { participantId: docs[id].uid });
    });
    return merged;
  }

  function renderSelfCheck(h, palette, opts) {
    var value = opts.value || [];
    var legendId = opts.idPrefix + '-self-check-legend';
    return h('fieldset', {
      'data-self-check': opts.frameAs,
      'aria-labelledby': legendId,
      style: { margin: '0 0 10px 0', padding: '10px 12px', border: '1px solid ' + (palette.border || '#334155'), borderRadius: '8px' }
    },
      h('legend', {
        id: legendId,
        style: { padding: '0 4px', fontSize: '11px', fontWeight: 700, color: palette.text || '#e2e8f0' }
      }, __alloT('arcade.self_check.legend', 'Check your own writing. Tick only what it really does.')),
      h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '6px' } },
        selfCheckOptions(opts.frameAs).map(function (o) {
          var on = value.indexOf(o.id) !== -1;
          return h('label', {
            key: 'sc-' + o.id,
            style: {
              display: 'inline-flex', alignItems: 'center', gap: '6px', minHeight: '44px', padding: '4px 12px',
              fontSize: '12px', borderRadius: '999px', cursor: opts.disabled ? 'not-allowed' : 'pointer',
              border: '1.5px solid ' + (on ? (palette.accent || '#60a5fa') : (palette.border || '#334155')),
              color: palette.text || '#e2e8f0'
            }
          },
            h('input', {
              type: 'checkbox',
              checked: on,
              disabled: !!opts.disabled,
              'data-self-check-chip': o.id,
              onChange: function () {
                opts.onChange(on ? value.filter(function (v) { return v !== o.id; }) : value.concat([o.id]));
              }
            }),
            h('span', null, o.label)
          );
        })
      ),
      h('p', { style: { margin: 0, fontSize: '11px', lineHeight: '1.45', color: palette.textDim || '#cbd5e1' } },
        opts.toTeacher
          ? __alloT('arcade.self_check.note_teacher', 'Your teacher reads your writing and scores it. They also see what you ticked.')
          : __alloT('arcade.self_check.note_solo', 'This is self-rated, not a grade. No tokens are spent or earned. If none fit yet, add a reason or an example, then tick.'))
    );
  }

  // Teacher's scoring list for AI-off class submissions. Its own component so
  // note drafts survive the parent's re-renders. opts.describe(sub) names the
  // card play; opts.onScore(id, sub, band, note) applies the score.
  function TeacherQueue(props) {
    var React = window.React;
    var h = React.createElement;
    var palette = props.palette || {};
    var notesTuple = React.useState({});
    var notes = notesTuple[0];
    var setNotes = notesTuple[1];
    var pending = pendingSubmissions(props.submissions);
    if (!pending.length) return null;
    return h('section', {
      'data-teacher-queue': 'true',
      'aria-label': __alloT('arcade.teacher_queue.title', 'Waiting for your score'),
      style: { marginBottom: '12px', padding: '10px 12px', border: '1.5px solid ' + (palette.accent || '#60a5fa'), borderRadius: '10px', background: palette.surface || '#1e293b', color: palette.text || '#e2e8f0' }
    },
      h('h3', { style: { margin: '0 0 8px 0', fontSize: '13px', fontWeight: 700 } },
        __alloT('arcade.teacher_queue.title', 'Waiting for your score') + ' · ' + pending.length),
      pending.map(function (p) {
        var noteId = 'arcade-teacher-note-' + p.id;
        return h('article', {
          key: p.id,
          'data-teacher-item': p.id,
          style: { padding: '8px 10px', marginBottom: '8px', borderRadius: '8px', border: '1px solid ' + (palette.border || '#334155') }
        },
          h('div', { style: { fontSize: '12px', fontWeight: 700 } }, (p.sub.nickname || 'Student') + ' · ' + props.describe(p.sub)),
          h('p', { style: { margin: '4px 0', fontSize: '12px', lineHeight: '1.5' } }, p.sub.justification || ''),
          h('p', { style: { margin: '0 0 6px 0', fontSize: '11px', color: palette.textDim || '#cbd5e1' } },
            __alloT('arcade.teacher_queue.student_ticked', 'Self-rated by the student, not a score:') + ' ' + (p.sub.selfCheckText || '')),
          h('label', { htmlFor: noteId, style: { display: 'block', fontSize: '11px', fontWeight: 700, marginBottom: '2px' } },
            __alloT('arcade.teacher_queue.note_label', 'Note to the student (optional)')),
          h('input', {
            id: noteId,
            type: 'text',
            maxLength: 240,
            value: notes[p.id] || '',
            onChange: function (e) {
              var v = e.target.value;
              setNotes(function (prev) { var n = Object.assign({}, prev); n[p.id] = v; return n; });
            },
            style: { width: '100%', boxSizing: 'border-box', padding: '6px 8px', marginBottom: '6px', fontSize: '12px', fontFamily: 'inherit', color: palette.text || '#e2e8f0', background: palette.bg || '#0f172a', border: '1px solid ' + (palette.border || '#334155'), borderRadius: '6px' }
          }),
          h('div', { role: 'group', 'aria-label': __alloT('arcade.teacher_queue.score_label', 'Score this'), style: { display: 'flex', gap: '6px', flexWrap: 'wrap' } },
            TEACHER_BANDS.map(function (band) {
              return h('button', {
                key: band.id,
                type: 'button',
                'data-teacher-band': band.id,
                onClick: function () { props.onScore(p.id, p.sub, band, notes[p.id] || ''); },
                style: { minHeight: '44px', padding: '6px 12px', fontSize: '12px', fontWeight: 700, fontFamily: 'inherit', cursor: 'pointer', background: 'transparent', color: palette.text || '#e2e8f0', border: '1.5px solid ' + (palette.accent || '#60a5fa'), borderRadius: '8px' }
              }, band.label() + ' (' + band.score + '/20)');
            })
          )
        );
      })
    );
  }

  // ── Shared arcade CSS (Phase J — visual polish) ──
  // Injects card/verb interaction styles + score-pop keyframes once per
  // page load. All three arcade modes use the same className helpers
  // (ah-arcade-card, ah-arcade-verb, ah-score-pop, ah-resonant-pulse).
  // Wrapped in prefers-reduced-motion: no-preference so the animations
  // are skipped for vestibular-sensitive users.
  function attachSharedArcadeCSS() {
    if (typeof document === 'undefined' || !document.head || typeof document.getElementById !== 'function' || typeof document.createElement !== 'function') return;
    if (document.getElementById('ah-arcade-css')) return;
    var st = document.createElement('style');
    st.id = 'ah-arcade-css';
    st.textContent = [
      '[data-arcade-mode="boss-encounter"] button, [data-arcade-mode="boss-encounter"] [role="button"], [data-arcade-mode="boss-encounter"] summary, [data-arcade-mode="boss-encounter"] a, [data-arcade-mode="boss-encounter"] input, [data-arcade-mode="boss-encounter"] select, [data-arcade-mode="boss-encounter"] textarea, .ah-arcade-card, .ah-arcade-verb, .ah-boss-control { touch-action: manipulation; }',
      '[data-arcade-mode="boss-encounter"] button:focus-visible, [data-arcade-mode="boss-encounter"] [role="button"]:focus-visible, [data-arcade-mode="boss-encounter"] summary:focus-visible, [data-arcade-mode="boss-encounter"] a:focus-visible, [data-arcade-mode="boss-encounter"] input:focus-visible, [data-arcade-mode="boss-encounter"] select:focus-visible, [data-arcade-mode="boss-encounter"] textarea:focus-visible { outline: 2px solid #93c5fd; outline-offset: 2px; }',
      // Cards: subtle lift on hover, tighter shadow on focus, scale +
      // accent shadow when picked. Transition kept short (140ms) to feel
      // responsive without being twitchy.
      '.ah-arcade-card { transition: transform 140ms ease, box-shadow 140ms ease, border-color 140ms ease; }',
      '.ah-arcade-card:focus-visible, .ah-arcade-verb:focus-visible, .ah-boss-control:focus-visible { outline: 3px solid #fff; outline-offset: 3px; box-shadow: 0 0 0 6px #1d4ed8; }',
      '@media (forced-colors: active) {',
      '  [data-arcade-mode="boss-encounter"] button:focus-visible, [data-arcade-mode="boss-encounter"] [role="button"]:focus-visible, [data-arcade-mode="boss-encounter"] summary:focus-visible, [data-arcade-mode="boss-encounter"] a:focus-visible, [data-arcade-mode="boss-encounter"] input:focus-visible, [data-arcade-mode="boss-encounter"] select:focus-visible, [data-arcade-mode="boss-encounter"] textarea:focus-visible { outline: 2px solid Highlight; outline-offset: 2px; }',
      '  .ah-arcade-card:focus-visible, .ah-arcade-verb:focus-visible, .ah-boss-control:focus-visible { outline-color: Highlight; box-shadow: none; }',
      '}',
      '@media (prefers-reduced-motion: reduce) {',
      '  [data-arcade-mode="boss-encounter"] *, [data-arcade-mode="boss-encounter"] *::before, [data-arcade-mode="boss-encounter"] *::after { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; scroll-behavior: auto !important; }',
      '}',
      '@media (prefers-reduced-motion: no-preference) {',
      '  .ah-arcade-card:hover:not(:disabled) { transform: translateY(-2px); box-shadow: 0 4px 14px rgba(96,165,250,0.18); }',
      '  .ah-arcade-card.is-picked { transform: translateY(-1px) scale(1.02); box-shadow: 0 6px 18px rgba(96,165,250,0.32); }',
      '}',
      '.ah-arcade-card.is-picked { z-index: 1; }',
      // Verb pills: subtle gradient when active, slight ease.
      '.ah-arcade-verb { transition: transform 120ms ease, box-shadow 120ms ease, background 160ms ease; }',
      '@media (prefers-reduced-motion: no-preference) {',
      '  .ah-arcade-verb:hover:not(:disabled) { transform: translateY(-1px); }',
      '  .ah-arcade-verb.is-active { box-shadow: 0 4px 10px rgba(96,165,250,0.32); }',
      '}',
      // Score chip pop animation: tiny scale-up on entrance, ~280ms.
      '@keyframes ah-score-pop {',
      '  0%   { transform: scale(0.85); opacity: 0; }',
      '  60%  { transform: scale(1.08); opacity: 1; }',
      '  100% { transform: scale(1); opacity: 1; }',
      '}',
      '@media (prefers-reduced-motion: no-preference) {',
      '  .ah-score-pop { animation: ah-score-pop 280ms ease-out both; display: inline-block; }',
      '}',
      // Resonant pulse: gentle 2s loop for the 🌟 callout in feedback.
      '@keyframes ah-resonant-pulse {',
      '  0%, 100% { transform: scale(1); }',
      '  50%      { transform: scale(1.12); }',
      '}',
      '@media (prefers-reduced-motion: no-preference) {',
      '  .ah-resonant-pulse { animation: ah-resonant-pulse 2.4s ease-in-out infinite; display: inline-block; }',
      '}',
      // Realm canvas frame: inset shadow + subtle vignette via radial
      // gradient overlay so the canvas reads as a window into a world.
      '.ah-realm-canvas { position: relative; }',
      '.ah-realm-canvas::after {',
      '  content: ""; position: absolute; inset: 0; pointer-events: none;',
      '  background: radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.32) 100%);',
      '  border-radius: inherit;',
      '}',
      // Glossary tier badge — small rounded chip.
      '.ah-tier-badge {',
      '  position: absolute; top: 2px; left: 2px;',
      '  font-size: 8px; font-weight: 700;',
      '  padding: 1px 5px; border-radius: 999px;',
      '  background: rgba(0,0,0,0.55); color: #fff;',
      '  letter-spacing: 0.04em; pointer-events: none;',
      '}'
    ].join('\n');
    if (document.head) document.head.appendChild(st);
  }

  // ── Expose shared helpers on the AlloHavenArcade registry ──
  // Idempotent: only sets each helper once. Realm Builder consumes these via
  // window.AlloHavenArcade.gradeCardJustification etc., so load order between
  // sibling plugin files doesn't matter as long as both run before the user
  // opens the arcade.
  function attachSharedHelpers() {
    if (!window.AlloHavenArcade) return;
    attachSharedArcadeCSS();
    if (!window.AlloHavenArcade.cardHelpers) {
      window.AlloHavenArcade.cardHelpers = {
        decorationToCard: decorationToCard,
        glossaryEntryToCard: glossaryEntryToCard
      };
    }
    if (!window.AlloHavenArcade.gradeCardJustification) {
      window.AlloHavenArcade.gradeCardJustification = gradeCardJustification;
    }
    if (!window.AlloHavenArcade.selfCheck) {
      window.AlloHavenArcade.selfCheck = {
        options: selfCheckOptions,
        selfRatedResult: selfRatedResult,
        evidenceFields: evidenceFields,
        scoreTag: scoreTag,
        isMine: isMine,
        pendingSubmissions: pendingSubmissions,
        queueRoom: queueRoom,
        queueBlockedMessage: queueBlockedMessage,
        teacherScoreRecord: teacherScoreRecord,
        claimTeacherScores: claimTeacherScores,
        renderSelfCheck: renderSelfCheck,
        TeacherQueue: TeacherQueue
      };
    }
    if (!window.AlloHavenArcade.classWork) {
      window.AlloHavenArcade.classWork = {
        channel: classChannel,
        queue: classQueue,
        scores: classScores,
        message: classSendMessage,
        noticeText: classNoticeText
      };
    }
    if (!window.AlloHavenArcade.COMBAT_VERBS)   window.AlloHavenArcade.COMBAT_VERBS = COMBAT_VERBS;
    if (!window.AlloHavenArcade.BUILDING_VERBS) window.AlloHavenArcade.BUILDING_VERBS = BUILDING_VERBS;
    if (!window.AlloHavenArcade.ATLAS_VERBS)    window.AlloHavenArcade.ATLAS_VERBS = ATLAS_VERBS;
    if (!window.AlloHavenArcade.parseRubricFallback) {
      window.AlloHavenArcade.parseRubricFallback = parseFallback;
    }
  }

  // Encounter constants — tunable in subsequent commits.
  var BOSS_HP_START = 60;
  var ROUND_TIME_MS = 90 * 1000;          // 90s per round (D&D-style window)
  var MAX_ROUNDS = 8;                     // hard cap so encounters end gracefully
  var HAND_SIZE = 5;                      // cards visible at once in hand
  var CLASS_ROUND_DURATION_MS = 90 * 1000;  // Phase 3b.full.d — D&D-style round window
  var CLASS_REWARD_TOKENS = 5;              // Phase 3b.full.e — group-contingency reward on win

  function register() {
    window.AlloHavenArcade.registerMode('boss-encounter', {
      // Stays hidden with AI off. The grade IS the game: it sets boss damage and
      // win or loss, and a class win pays tokens. Self-rated damage is a win the
      // student awards themself, no damage is no game, and a teacher cannot read
      // a class's writing inside a 90-second round.
      requiresAi: 'text',
      label: 'Boss Encounter',
      icon: '🐉',
      blurb: 'Pick a topic, draw cards from your room, and Spark them through justifications. Solo vs. an AI-generated boss for now; live class mode comes next.',
      timeCost: 10,
      partnerRequired: false,
      ready: true,
      render: function (ctx) {
        attachSharedArcadeCSS();
        var React = ctx.React || window.React;
        var session = ctx.session;
        // If THIS mode's session is active, show the active encounter UI.
        // Otherwise the launcher card.
        var inActiveSession = !!(session && session.modeId === 'boss-encounter');
        var body = inActiveSession
          ? React.createElement(BossEncounterMain, { key: 'be-' + session.startedAt, ctx: ctx })
          : React.createElement(BossLauncherCard, { ctx: ctx });
        return React.createElement('div', { 'data-arcade-mode': 'boss-encounter' }, body);
      }
    });
  }

  // ── Launcher card ──────────────────────────────────────────────────
  // Phase 3b.full.b — adds class-mode branches when the user is in a
  // live AlloFlow session. Host (teacher) sees "Start class encounter";
  // students see "Join class encounter: [topic]" when host has created
  // one. Solo mode remains the default everyone-can-play path.
  function BossLauncherCard(props) {
    var React = window.React;
    var h = React.createElement;
    var useState = React.useState;
    var useEffect = React.useEffect;
    var ctx = props.ctx;
    var palette = ctx.palette;
    var session = ctx.session;
    var decoSize = (ctx.decorations || []).length;
    var glossSize = (ctx.glossaryEntries || []).length;
    var deckSize = decoSize + glossSize;
    var disabled = !!session; // an encounter (or another mode) is running
    var minutesAsked = 10;
    var tokensCost = Math.ceil(minutesAsked / (ctx.minutesPerToken || 5));
    var canAfford = ctx.tokens >= tokensCost && deckSize >= 3;

    // ── Class-mode subscription ─────────────────────────────────────
    // When in a live session, subscribe to the session doc so we can
    // surface an active class encounter (host has started one) or
    // detect that no encounter is active.
    var sessionStateTuple = useState(null);
    var sessionState = sessionStateTuple[0];
    var setSessionState = sessionStateTuple[1];
    useEffect(function () {
      if (!ctx.sessionCode || typeof ctx.sessionSubscribe !== 'function') return;
      var unsubscribe = ctx.sessionSubscribe(function (data) {
        setSessionState(data);
      });
      return typeof unsubscribe === 'function' ? unsubscribe : function () {};
    }, [ctx.sessionCode]);

    var classEncounter = sessionState && sessionState.bossEncounter;
    var hasOpenClassEncounter = !!(classEncounter && classEncounter.status === 'open');
    var isInSession = !!ctx.sessionCode;

    // Solo launch — existing behavior, unchanged
    function handleLaunch() {
      if (disabled) return;
      if (deckSize < 3) {
        ctx.addToast('You need at least 3 cards to play (decorations + active glossary). Generate a glossary or earn a few decorations first.');
        return;
      }
      // Clear any class-mode sentinel from a prior launch
      window.__alloHavenBossClassMode = null;
      ctx.onLaunch(minutesAsked);
    }

    // Class encounter — host creation path
    function handleStartClassEncounter() {
      if (disabled) return;
      if (deckSize < 3) {
        ctx.addToast('You need at least 3 cards to play (decorations + active glossary).');
        return;
      }
      if (typeof ctx.sessionUpdate !== 'function') {
        ctx.addToast('Class mode unavailable — Firestore plumbing missing.');
        return;
      }
      // Sentinel that BossEncounterMain reads on mount to know it should
      // run the encounter in HOST class mode (write topic+boss to session
      // doc once they're chosen, instead of keeping them local-only).
      window.__alloHavenBossClassMode = {
        role: 'host',
        hostNickname: ctx.studentNickname || 'Teacher',
        startedAt: new Date().toISOString()
      };
      (ctx.onLaunchHosted || ctx.onLaunch)(minutesAsked);
    }

    // Class encounter — student join path
    function handleJoinClassEncounter() {
      if (disabled) return;
      if (!classEncounter) {
        ctx.addToast('No class encounter is active right now.');
        return;
      }
      if (deckSize < 3) {
        ctx.addToast('You need at least 3 cards to play.');
        return;
      }
      // Sentinel for student join — encounter data sourced from session.
      window.__alloHavenBossClassMode = {
        role: 'student',
        hostNickname: classEncounter.hostNickname || 'Teacher',
        joinFromSession: true,
        encounterTopic: classEncounter.topic,
        encounterBossImage: _isSafeClassImage(classEncounter.bossImageBase64) ? classEncounter.bossImageBase64.trim() : null,
        startedAt: new Date().toISOString()
      };
      (ctx.onLaunchHosted || ctx.onLaunch)(minutesAsked);
    }

    return h('div', {
      style: {
        padding: '14px',
        background: palette.surface || '#1e293b',
        border: '1px solid ' + (palette.border || '#334155'),
        borderRadius: '10px'
      }
    },
      h('div', { style: { display: 'flex', alignItems: 'flex-start', gap: '12px', marginBottom: '12px' } },
        h('span', { 'aria-hidden': 'true', style: { fontSize: '36px', lineHeight: 1 } }, '🐉'),
        h('div', { style: { flex: 1, minWidth: 0 } },
          h('div', { style: { fontSize: '15px', fontWeight: 700, color: palette.text || '#e2e8f0', marginBottom: '3px' } },
            'Boss Encounter'),
          h('div', { style: { fontSize: '11px', color: palette.textDim || '#cbd5e1', lineHeight: '1.45' } },
            'Pick a topic. Draw cards from your room. Spark each card by justifying how it fits the topic — the boss takes damage when your justifications land. Solo mode for now; live class mode is on the way.')
        )
      ),
      // ── Class-mode strip (Phase 3b.full.b) ─────────────────────────
      // Visible when in a live session. Shows different UX per role:
      //   - Host, no encounter active: "Start class encounter" CTA
      //   - Host, encounter active: status banner ("Your class encounter
      //     is active — students can join")
      //   - Student, no encounter active: "Waiting for your teacher" hint
      //   - Student, encounter active: prominent "🌐 Join: [topic]" CTA
      isInSession ? (function () {
        if (ctx.isHost) {
          if (hasOpenClassEncounter) {
            return h('div', {
              role: 'status',
              style: {
                padding: '10px 12px',
                background: (palette.bg || '#0f172a') + 'aa',
                border: '1.5px solid ' + (palette.accent || '#60a5fa'),
                borderRadius: '8px',
                marginBottom: '10px',
                fontSize: '12px',
                color: palette.text || '#e2e8f0',
                lineHeight: '1.45'
              }
            },
              h('div', { style: { fontWeight: 700, marginBottom: '2px' } },
                '🌐 Class encounter active · ' + (classEncounter.topic || 'untitled')),
              h('div', { style: { fontSize: '11px', color: palette.textDim || '#cbd5e1' } },
                'Students in session ' + ctx.sessionCode + ' can now join from their AlloHaven Arcades.')
            );
          }
          // Host, no active encounter — Start CTA
          return h('button', {
            type: 'button',
            onClick: handleStartClassEncounter,
            disabled: disabled || deckSize < 3,
            'aria-label': 'Start a class-vs-AI encounter for session ' + ctx.sessionCode,
            style: {
              display: 'flex', gap: '12px', alignItems: 'center',
              width: '100%',
              padding: '10px 12px',
              background: 'transparent',
              border: '1.5px dashed ' + (palette.accent || '#60a5fa'),
              borderRadius: '8px',
              cursor: (disabled || deckSize < 3) ? 'not-allowed' : 'pointer',
              fontFamily: 'inherit',
              color: palette.text || '#e2e8f0',
              textAlign: 'left',
              marginBottom: '10px',
              opacity: (disabled || deckSize < 3) ? 0.6 : 1
            }
          },
            h('span', { 'aria-hidden': 'true', style: { fontSize: '20px' } }, '🌐'),
            h('span', { style: { flex: 1 } },
              h('div', { style: { fontSize: '13px', fontWeight: 700 } }, 'Start class encounter'),
              h('div', { style: { fontSize: '11px', color: palette.textDim || '#cbd5e1', marginTop: '2px' } },
                'Pick a topic; students in session ' + ctx.sessionCode + ' can join at no token cost.')
            )
          );
        }
        // Student
        if (hasOpenClassEncounter) {
          return h('button', {
            type: 'button',
            onClick: handleJoinClassEncounter,
            disabled: disabled || deckSize < 3,
            'aria-label': 'Join the class encounter on ' + (classEncounter.topic || 'untitled'),
            style: {
              display: 'flex', gap: '12px', alignItems: 'center',
              width: '100%',
              padding: '10px 12px',
              background: (palette.accent || '#60a5fa') + '22',
              border: '1.5px solid ' + (palette.accent || '#60a5fa'),
              borderRadius: '8px',
              cursor: (disabled || deckSize < 3) ? 'not-allowed' : 'pointer',
              fontFamily: 'inherit',
              color: palette.text || '#e2e8f0',
              textAlign: 'left',
              marginBottom: '10px',
              opacity: (disabled || deckSize < 3) ? 0.6 : 1
            }
          },
            h('span', { 'aria-hidden': 'true', style: { fontSize: '22px' } }, '🌐'),
            h('span', { style: { flex: 1 } },
              h('div', { style: { fontSize: '13px', fontWeight: 700 } },
                'Join class encounter: ' + (classEncounter.topic || 'untitled')),
              h('div', { style: { fontSize: '11px', color: palette.textDim || '#cbd5e1', marginTop: '2px' } },
                (classEncounter.hostNickname ? classEncounter.hostNickname + ' is hosting. ' : '')
                + 'Hosted class play has no token cost. Solo still works below.')
            )
          );
        }
        // Student, no encounter — small waiting hint
        return h('div', {
          role: 'status',
          style: {
            display: 'flex', alignItems: 'center', gap: '8px',
            padding: '6px 10px',
            background: (palette.bg || '#0f172a') + 'aa',
            border: '1px dashed ' + (palette.border || '#334155'),
            borderRadius: '8px',
            fontSize: '11px',
            color: palette.textDim || '#cbd5e1',
            marginBottom: '10px',
            lineHeight: '1.4'
          }
        },
          h('span', { 'aria-hidden': 'true', style: { fontSize: '14px' } }, '🌐'),
          h('span', { style: { flex: 1 } },
            'In session ', h('strong', null, ctx.sessionCode), '. ',
            'Waiting for your teacher to start a class encounter. Solo works any time.')
        );
      })() : null,
      h('div', { style: { display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' } },
        h('div', { style: { fontSize: '11px', color: palette.textMute || '#a3a3a3', flex: 1 } },
          deckSize >= 3
            ? (decoSize + ' decoration' + (decoSize === 1 ? '' : 's')
                + (glossSize > 0 ? ' + ' + glossSize + ' unit card' + (glossSize === 1 ? '' : 's') : '')
                + ' ready')
            : ('Need ' + (3 - deckSize) + ' more card' + (3 - deckSize === 1 ? '' : 's')
                + ' (decorations or glossary) to start')
        ),
        h('button', {
            type: 'button',
          onClick: handleLaunch,
          disabled: disabled || !canAfford,
          'aria-label': 'Start a Boss Encounter (' + minutesAsked + ' minutes, ' + tokensCost + ' tokens)',
          style: {
            background: (disabled || !canAfford) ? (palette.surface || '#1e293b') : (palette.accent || '#60a5fa'),
            color: (disabled || !canAfford) ? (palette.textMute || '#a3a3a3') : (palette.onAccent || '#0f172a'),
            border: 'none',
            borderRadius: '8px',
            padding: '8px 16px',
            fontSize: '13px',
            fontWeight: 700,
            cursor: (disabled || !canAfford) ? 'not-allowed' : 'pointer',
            opacity: (disabled || !canAfford) ? 0.6 : 1,
            fontFamily: 'inherit'
          }
        },
          disabled && session && session.modeId === 'boss-encounter' ? 'Resuming…'
          : disabled ? 'Another game running'
          : !canAfford && deckSize < 3 ? 'Need 3+ cards'
          : !canAfford ? 'Need ' + tokensCost + ' 🪙'
          : (isInSession ? 'Solo · ' : 'Start · ') + tokensCost + ' 🪙'
        )
      )
    );
  }

  // ── Active encounter component ─────────────────────────────────────
  // All hooks live here so they run unconditionally on every render of
  // this component instance.
  // Card-shape helpers (decorationToCard, glossaryEntryToCard) live at
  // module scope above — shared with the Realm Builder sibling plugin.

  function BossEncounterMain(props) {
    var React = window.React;
    var h = React.createElement;
    var useState = React.useState;
    var useEffect = React.useEffect;
    var useRef = React.useRef;
    var useMemo = React.useMemo;

    var ctx = props.ctx;
    var palette = ctx.palette;

    // Phase 3b.glossary — unified deck. Decorations + glossary entries
    // become card-shaped objects. The deck is computed once per
    // encounter (this component's lifetime); ctx.decorations and
    // ctx.glossaryEntries are stable for the duration of the session.
    var deck = useMemo(function () {
      var decoCards = (ctx.decorations || []).map(decorationToCard);
      var glossCards = (ctx.glossaryEntries || []).map(glossaryEntryToCard);
      return decoCards.concat(glossCards);
    }, []); // eslint-disable-line

    // Phase 3b.full.b — class-mode sentinel snapshot. Captured ONCE on
    // mount (sentinel cleared after read so re-mounts don't re-trigger).
    // Drives the encounter's initial state: solo (default), host
    // creating a class encounter, or student joining one.
    var classModeRef = useRef(null);
    if (classModeRef.current === null) {
      classModeRef.current = window.__alloHavenBossClassMode || { role: null };
      window.__alloHavenBossClassMode = null; // one-shot
    }
    var classMode = classModeRef.current;
    var isClassHost = classMode.role === 'host';
    var isClassStudent = classMode.role === 'student';
    var isClassMode = isClassHost || isClassStudent;

    // Encounter state machine: 'topic' | 'gen-boss' | 'play' | 'won' | 'lost' | 'expired'
    // Students joining a class encounter skip 'topic' + 'gen-boss' and
    // start in 'play' with topic + boss image from the host's session doc.
    var phaseTuple = useState(isClassStudent ? 'play' : 'topic');
    var phase = phaseTuple[0];
    var setPhase = phaseTuple[1];

    var topicTuple = useState(isClassStudent ? (classMode.encounterTopic || '') : '');
    var topic = topicTuple[0];
    var setTopic = topicTuple[1];

    var bossImageTuple = useState(isClassStudent ? (classMode.encounterBossImage || null) : null);
    var bossImage = bossImageTuple[0];
    var setBossImage = bossImageTuple[1];

    var bossErrTuple = useState(null);
    var bossErr = bossErrTuple[0];
    var setBossErr = bossErrTuple[1];

    var hpTuple = useState(BOSS_HP_START);
    var hp = hpTuple[0];
    var setHp = hpTuple[1];

    var roundTuple = useState(1);
    var round = roundTuple[0];
    var setRound = roundTuple[1];

    var historyTuple = useState([]);
    var history = historyTuple[0];      // [{ round, cardId, cardName, verb, justification, score, ackText, followUp }]
    var setHistory = historyTuple[1];

    var handTuple = useState([]);
    var hand = handTuple[0];
    var setHand = handTuple[1];

    // Per-turn UI state
    var pickedCardTuple = useState(null);
    var pickedCard = pickedCardTuple[0];
    var setPickedCard = pickedCardTuple[1];

    var pickedVerbTuple = useState(null);
    var pickedVerb = pickedVerbTuple[0];
    var setPickedVerb = pickedVerbTuple[1];

    var justificationTuple = useState('');
    var justification = justificationTuple[0];
    var setJustification = justificationTuple[1];

    var submittingTuple = useState(false);
    var submitting = submittingTuple[0];
    var setSubmitting = submittingTuple[1];

    var lastResultTuple = useState(null); // { score, ackText, followUp, damage, healed }
    var lastResult = lastResultTuple[0];
    var setLastResult = lastResultTuple[1];

    // Phase 3b.5 — image-to-image scene transformation on critical Sparks.
    // 'transforming' tracks an in-flight edit so the UI can show a glow.
    // 'transformCount' caps total edits per encounter (cost guard).
    var transformingTuple = useState(false);
    var transforming = transformingTuple[0];
    var setTransforming = transformingTuple[1];
    var transformCountTuple = useState(0);
    var transformCount = transformCountTuple[0];
    var setTransformCount = transformCountTuple[1];

    // Phase 3b.history — guard so we emit at most one encounter record per
    // session even if the end logic is touched from multiple paths
    // (won/lost branches in applySpark, expired branch in the session
    // watcher, forfeit branch in exitEncounter).
    var encounterRecordedRef = useRef(false);
    // Phase 3b.full.e — guard so we claim the class reward at most once
    // per encounter even if multiple snapshots fire after status flips
    // to completed. A second guard checks the earnings log for an
    // existing class-encounter-win entry with the same encounterStartedAt
    // metadata so the claim survives reload.
    var rewardClaimedRef = useRef(false);

    // Phase 3b.full.f — per-submission grade override state. Tracks
    // which submission (if any) the host is currently editing + the
    // staged new score. Upgrade-only: the editor floor is the current
    // AI score; the ceiling is 20. Visible to host only.
    //   editingSubmissionId: 'sub-...' | null
    //   editingScore: number (1-20)
    var editingSubIdTuple = useState(null);
    var editingSubId = editingSubIdTuple[0];
    var setEditingSubId = editingSubIdTuple[1];
    var editingScoreTuple = useState(0);
    var editingScore = editingScoreTuple[0];
    var setEditingScore = editingScoreTuple[1];

    // Phase 3b.full.c — shared session-doc state for class encounters.
    // Captures the full sessions/{code} doc snapshot. Plugin reads
    // bossEncounter.submissions to compute shared HP + participant count.
    // null when not in class mode.
    var classSessionStateTuple = useState(null);
    var classSessionState = classSessionStateTuple[0];
    var setClassSessionState = classSessionStateTuple[1];
    useEffect(function () {
      if (!isClassMode) return;
      if (typeof ctx.sessionSubscribe !== 'function') return;
      var unsubscribe = ctx.sessionSubscribe(function (data) {
        setClassSessionState(data);
      });
      return typeof unsubscribe === 'function' ? unsubscribe : function () {};
      // eslint-disable-next-line
    }, []);

    // Students' Sparks arrive on private documents (see classChannel). The host relays
    // score and damage to the session document; writing stays off classmates' devices.
    var bossDocsTuple = useState({});
    var bossDocs = bossDocsTuple[0];
    var setBossDocs = bossDocsTuple[1];
    var bossIssueTuple = useState(null);
    var bossIssue = bossIssueTuple[0];
    var setBossIssue = bossIssueTuple[1];
    var ownWritingRef = useRef({});
    useEffect(function () {
      if (!isClassMode) return;
      var chan = classChannel(ctx);
      if (chan.kind === 'unavailable') { setBossIssue('transport'); return; }
      if (chan.kind !== 'private') return;
      return chan.watch(isClassHost, 'boss', setBossDocs, setBossIssue);
      // eslint-disable-next-line
    }, [isClassMode, ctx.sessionCode]);
    var bossEncounterKey = (classSessionState && classSessionState.bossEncounter && classSessionState.bossEncounter.startedAt) || '';
    var relayedBossRef = useRef(Object.create(null));
    useEffect(function () {
      if (!isClassHost || typeof ctx.sessionUpdate !== 'function' || !bossEncounterKey) return;
      var be = classSessionState.bossEncounter || {};
      if (be.status !== 'open') return;
      var subFields = {};
      Object.keys(bossDocs).forEach(function (id) {
        var d = bossDocs[id];
        if (relayedBossRef.current[id] || d.encounterKey !== bossEncounterKey || (be.submissions && be.submissions[id])) return;
        var score = typeof d.score === 'number' ? d.score : 1;
        relayedBossRef.current[id] = true;
        subFields[id] = {
          encounterKey: bossEncounterKey,
          nickname: d.nickname || 'anon', cardName: d.cardName || '', cardSource: d.cardSource || 'decoration', cardTier: d.cardTier || null,
          verb: d.verb || '', score: score, damage: score < 11 ? 0 : (score >= 18 ? score : (score - 5)), healed: score >= 18,
          round: typeof d.round === 'number' ? d.round : 1, submittedAt: d.submittedAt || new Date().toISOString()
        };
      });
      var ids = Object.keys(subFields);
      if (!ids.length) return;
      Promise.resolve(ctx.sessionUpdate({ bossEncounter: { submissions: subFields } })).catch(function () {
        ids.forEach(function (id) { delete relayedBossRef.current[id]; });
      });
      // eslint-disable-next-line
    }, [bossDocs, bossEncounterKey, isClassHost]);

    // Derived class-encounter view (null in solo mode). Phase 3b.full.c
    // shipped submissions / sumDamage / participants / sharedHp; this
    // commit (3b.full.d) extends with round state (currentRound,
    // roundStartedAt, roundDurationMs, roundEndsAt) and 'I've submitted
    // this round' detection so the UI can disable the submit button
    // appropriately.
    var classView = (function () {
      if (!isClassMode || !classSessionState) return null;
      var be = classSessionState.bossEncounter || {};
      var activeEncounterKey = be.startedAt || '';
      var submissionsMap = be.submissions || {};
      var subList = Object.keys(submissionsMap).map(function (k) {
        return Object.assign({ id: k }, submissionsMap[k] || {});
      }).filter(function (sub) {
        if (!activeEncounterKey) return true;
        if (sub.encounterKey) return sub.encounterKey === activeEncounterKey;
        return !sub.submittedAt || sub.submittedAt >= activeEncounterKey;
      }).sort(function (a, b) {
        return (a.submittedAt || '').localeCompare(b.submittedAt || '');
      });
      var sumDamage = subList.reduce(function (s, sub) { return s + (sub.damage || 0); }, 0);
      var nickSet = Object.create(null);
      subList.forEach(function (sub) { if (sub.nickname) nickSet[sub.nickname] = true; });
      var participants = Object.keys(nickSet).length;
      var sharedHp = Math.max(0, BOSS_HP_START - sumDamage);

      // Round state
      var currentRound = typeof be.currentRound === 'number' ? be.currentRound : 1;
      var roundDurationMs = typeof be.roundDurationMs === 'number' ? be.roundDurationMs : CLASS_ROUND_DURATION_MS;
      var roundStartedAtMs = be.roundStartedAt ? new Date(be.roundStartedAt).getTime() : 0;
      var roundEndsAtMs = roundStartedAtMs ? roundStartedAtMs + roundDurationMs : 0;
      var timerPaused = !!be.timerPaused;
      var calculatedRemainingMs = roundEndsAtMs ? Math.max(0, roundEndsAtMs - Date.now()) : roundDurationMs;
      var pausedRemainingMs = typeof be.pausedRemainingMs === 'number'
        ? Math.max(0, Math.min(roundDurationMs, be.pausedRemainingMs))
        : calculatedRemainingMs;
      var maxRounds = typeof be.maxRounds === 'number' ? be.maxRounds : MAX_ROUNDS;

      // Has THIS user submitted in the current round?
      var myNickname = ctx.studentNickname || 'anon';
      var hasSubmittedThisRound = subList.some(function (s) {
        return s.nickname === myNickname && s.round === currentRound;
      }) || (isClassStudent && Object.keys(bossDocs).some(function (id) {
        return bossDocs[id].encounterKey === (be.startedAt || '') && bossDocs[id].round === currentRound;
      }));

      return {
        submissions: subList,
        sumDamage: sumDamage,
        participants: participants,
        sharedHp: sharedHp,
        sessionStatus: be.status,
        currentRound: currentRound,
        roundDurationMs: roundDurationMs,
        roundStartedAtMs: roundStartedAtMs,
        roundEndsAtMs: roundEndsAtMs,
        timerPaused: timerPaused,
        pausedRemainingMs: pausedRemainingMs,
        maxRounds: maxRounds,
        hasSubmittedThisRound: hasSubmittedThisRound
      };
    })();

    // Phase 3b.voice — voice justification state. Two engines exposed:
    //   'webspeech': live capture (initWebSpeechCapture) appends to the
    //     textarea as the student speaks. Free, browser-native, but
    //     Chrome routes audio through Google.
    //   'whisper' / 'gemini': record-then-transcribe via recordAudioBlob
    //     + transcribeAudio. Whisper is on-device once cached; Gemini is
    //     server-side per call but no model download.
    // The active path is selected by the saved Voice Quality preference;
    // 'auto' picks Whisper if loaded, else Gemini, else Web Speech.
    var voiceModeTuple = useState('idle');     // 'idle' | 'webspeech-live' | 'recording' | 'transcribing'
    var voiceMode = voiceModeTuple[0];
    var setVoiceMode = voiceModeTuple[1];
    var voiceElapsedTuple = useState(0);
    var voiceElapsed = voiceElapsedTuple[0];
    var setVoiceElapsed = voiceElapsedTuple[1];
    var voiceErrorTuple = useState(null);
    var voiceError = voiceErrorTuple[0];
    var setVoiceError = voiceErrorTuple[1];
    // Refs to the active capture controller — stop() is callable any time.
    var voiceRecorderRef = useRef(null);
    var voiceLiveRef = useRef(null);
    var voiceMountedRef = useRef(true);
    var voiceTokenRef = useRef(0);
    // Cleanup on unmount: stop any active capture.
    useEffect(function () {
      voiceMountedRef.current = true;
      return function () {
        voiceMountedRef.current = false;
        voiceTokenRef.current++;
        if (voiceRecorderRef.current) {
          try { voiceRecorderRef.current.cancel(); } catch (e) { /* ignore */ }
          voiceRecorderRef.current = null;
        }
        if (voiceLiveRef.current) {
          try { voiceLiveRef.current.stop(); } catch (e) { /* ignore */ }
          voiceLiveRef.current = null;
        }
      };
    }, []);

    // Generate boss image when topic submitted
    function beginEncounter() {
      var t = (topic || '').trim();
      if (t.length < 3) {
        ctx.addToast('Pick a topic first (at least 3 characters).');
        return;
      }
      if (!_aiUsable('images', ctx.callImagen)) {
        // Graceful degradation — proceed with no boss image
        publishClassEncounterStart(t, null);
        setPhase('play');
        drawHand();
        return;
      }
      setPhase('gen-boss');
      setBossErr(null);
      var prompt = 'Concept guardian for the topic "' + t + '". Friendly mythic creature, illustration style, soft watercolor, single subject centered, clean background. No text.';
      ctx.callImagen(prompt).then(function (result) {
        var rawImg = (typeof result === 'string') ? result : (result && result.imageBase64);
        var img = _isSafeClassImage(rawImg) ? rawImg.trim() : null;
        if (img) setBossImage(img);
        publishClassEncounterStart(t, img || null);
        setPhase('play');
        drawHand();
      }).catch(function (err) {
        // Boss image is decorative; proceed without it
        setBossErr((err && err.message) || 'Could not generate boss art.');
        publishClassEncounterStart(t, null);
        setPhase('play');
        drawHand();
      });
    }

    // Phase 3b.full.b — host writes the encounter to the session doc on
    // start so students can see "Join class encounter: [topic]" in their
    // own AlloHaven Arcades. No-op for solo + student-join paths.
    // Phase 3b.full.d — also seed round state (currentRound, roundStartedAt,
    // roundDurationMs) so all participants share a synchronized timer.
    function publishClassEncounterStart(topicText, bossImg) {
      if (!isClassHost) return;
      if (typeof ctx.sessionUpdate !== 'function') return;
      try {
        ctx.sessionUpdate({
          bossEncounter: {
            topic: topicText,
            bossImageBase64: bossImg || null,
            hostNickname: classMode.hostNickname || 'Teacher',
            status: 'open',
            startedAt: classMode.startedAt || new Date().toISOString(),
            currentRound: 1,
            roundStartedAt: new Date().toISOString(),
            roundDurationMs: CLASS_ROUND_DURATION_MS,
            timerPaused: false,
            pausedRemainingMs: null,
            timerPausedAt: null,
            endedOutcome: null,
            endedAt: null,
            classRewardTokens: null,
            maxRounds: MAX_ROUNDS
          }
        }).catch(function () { /* ignore — best-effort */ });
        ctx.addToast('🌐 Class encounter live. Students can join.');
      } catch (e) { /* ignore */ }
    }
    // WCAG 2.2.1 — the host can pause and resume the synchronized
    // round deadline for every participant. Resuming reconstructs
    // roundStartedAt from the retained duration so the existing
    // roundEndsAt calculation remains authoritative.
    function setClassRoundTimerPaused(shouldPause) {
      if (!isClassHost || !classView) return;
      if (typeof ctx.sessionUpdate !== 'function') return;
      var nowMs = Date.now();
      var fields;
      if (shouldPause) {
        var remainingMs = Math.max(0, classView.roundEndsAtMs - nowMs);
        if (remainingMs <= 100) {
          ctx.addToast('This round has already ended.');
          return;
        }
        fields = {
          timerPaused: true,
          pausedRemainingMs: remainingMs,
          timerPausedAt: new Date(nowMs).toISOString()
        };
      } else {
        var retainedMs = Math.max(0, Math.min(
          classView.roundDurationMs,
          classView.pausedRemainingMs
        ));
        fields = {
          timerPaused: false,
          pausedRemainingMs: null,
          timerPausedAt: null,
          roundStartedAt: new Date(
            nowMs - Math.max(0, classView.roundDurationMs - retainedMs)
          ).toISOString()
        };
      }
      try {
        ctx.sessionUpdate({ bossEncounter: fields }).catch(function () { /* best-effort */ });
        ctx.addToast(shouldPause ? 'Round timer paused.' : 'Round timer resumed.');
      } catch (e) { /* ignore */ }
    }

    // Mark the session encounter completed when the host's encounter
    // ends (any terminal phase). Students who haven't joined yet won't
    // see a stale "Join" prompt; future encounters can overwrite cleanly.
    // Phase 3b.full.e — when outcome is 'won', also write classRewardTokens
    // so all participants see the reward in their snapshot and claim
    // locally (deduped via the earnings log).
    function publishClassEncounterEnd(outcome) {
      if (!isClassHost) return;
      if (typeof ctx.sessionUpdate !== 'function') return;
      var fields = {
        status: 'completed',
        endedOutcome: outcome || 'completed',
        endedAt: new Date().toISOString()
      };
      if (outcome === 'won') {
        fields.classRewardTokens = CLASS_REWARD_TOKENS;
      }
      var endChan = classChannel(ctx);
      if (endChan.kind === 'private') endChan.clear('boss').catch(function () { /* the documents expire on their own */ });
      try {
        ctx.sessionUpdate({ bossEncounter: fields }).catch(function () { /* ignore */ });
      } catch (e) { /* ignore */ }
    }

    // Phase 3b.full.f — host upgrades a submission's score. Recomputes
    // damage from the same curve applySpark uses (1-10 → 0, 11-17 →
    // score-5, 18-20 → score). Writes to bossEncounter.submissions[id]
    // via setDoc-with-merge; the snapshot useEffect propagates new
    // shared HP to all participants. Marks teacherAdjusted=true so the
    // peer feed badge surfaces.
    function saveSubmissionEdit(sub, newScore) {
      if (!isClassHost) return;
      if (typeof ctx.sessionUpdate !== 'function') return;
      var clamped = Math.max(1, Math.min(20, Math.floor(newScore)));
      // Upgrade-only enforcement (defense-in-depth — UI also gates)
      if (clamped <= (sub.score || 1)) {
        ctx.addToast('Score upgrades only. Pick a higher number than ' + (sub.score || 1) + '.');
        return;
      }
      var newDamage = clamped < 11 ? 0 : (clamped >= 18 ? clamped : (clamped - 5));
      var subFields = {};
      var publicSub = Object.assign({}, sub);
      delete publicSub.justification;
      delete publicSub.ackText;
      delete publicSub.followUp;
      subFields[sub.id] = Object.assign(publicSub, {
        score: clamped,
        damage: newDamage,
        healed: clamped >= 18,
        teacherAdjusted: true,
        teacherAdjustedAt: new Date().toISOString(),
        // Preserve the AI's original score so a future "what did the
        // AI think?" surface can show both numbers.
        originalScore: typeof sub.originalScore === 'number' ? sub.originalScore : (sub.score || 1)
      });
      try {
        ctx.sessionUpdate({
          bossEncounter: { submissions: subFields }
        }).catch(function () { /* best-effort */ });
        ctx.addToast('Adjusted ' + (sub.nickname || 'anon') + '\'s Spark to ' + clamped + ' (was ' + (sub.score || '?') + ').');
      } catch (e) { /* ignore */ }
      setEditingSubId(null);
    }

    // Same as above but also handles the host's own end-encounter +
    // emits the local encounter record so the host's history captures
    // it. Used by the End Encounter teacher button (which doesn't go
    // through applySpark / the round-overflow path).
    function publishClassEncounterEndWithReward(outcome) {
      if (!isClassHost) return;
      // Local record for host
      emitEncounterRecord(outcome, classView ? classView.sharedHp : hp);
      publishClassEncounterEnd(outcome);
      // Local phase transition — the snapshot useEffect will catch up,
      // but setting it immediately makes the host's UI snappy.
      setPhase(outcome === 'won' ? 'won' : 'lost');
    }

    // Phase 3b.full.b — students joining a class encounter skip the
    // topic + gen-boss phases (they came from the host's session doc).
    // Draw their hand on mount so they can play immediately.
    useEffect(function () {
      if (isClassStudent && phase === 'play') {
        drawHand();
      }
      // eslint-disable-next-line
    }, []);

    function drawHand() {
      var pool = deck.slice();
      // Shuffle (Fisher-Yates)
      for (var i = pool.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var tmp = pool[i]; pool[i] = pool[j]; pool[j] = tmp;
      }
      setHand(pool.slice(0, HAND_SIZE));
    }

    function discardAndDraw(playedCardId) {
      // Remove the played card; refill from the rest of the unified deck.
      var pool = deck.filter(function (c) {
        if (c.id === playedCardId) return false;
        return !hand.some(function (existing) { return existing.id === c.id; });
      });
      // Shuffle remainder
      for (var i = pool.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var tmp = pool[i]; pool[i] = pool[j]; pool[j] = tmp;
      }
      var keepers = hand.filter(function (c) { return c.id !== playedCardId; });
      var refill = pool.slice(0, HAND_SIZE - keepers.length);
      setHand(keepers.concat(refill));
    }

    // ── Voice capture helpers (Phase 3b.voice) ────────────────────────
    function resolveVoiceEngine() {
      if (!window.AlloFlowVoice) return 'off';
      var prefs = window.AlloFlowVoice.loadPreference
        ? window.AlloFlowVoice.loadPreference()
        : { engine: 'auto' };
      var engine = prefs.engine || 'auto';
      var caps = window.AlloFlowVoice.getCapabilities
        ? window.AlloFlowVoice.getCapabilities()
        : { webSpeech: false, mediaRecorder: false, whisperLoaded: false };
      if (engine === 'auto') {
        if (caps.whisperLoaded) return 'whisper';
        if (_aiUsable('audio', ctx.callGeminiAudio)) return 'gemini';
        if (caps.webSpeech) return 'webspeech';
        return 'off';
      }
      // Map UI labels to internal engine ids
      if (engine === 'best') engine = 'whisper';
      if (engine === 'fast') engine = 'webspeech';
      // Validate availability; fall back to webspeech if a chosen engine
      // isn't actually wired in this session
      if (engine === 'whisper' && !caps.whisperLoaded) {
        return caps.webSpeech ? 'webspeech' : 'off';
      }
      if (engine === 'gemini' && !_aiUsable('audio', ctx.callGeminiAudio)) {
        return caps.webSpeech ? 'webspeech' : 'off';
      }
      if (engine === 'webspeech' && !caps.webSpeech) {
        return 'off';
      }
      return engine;
    }

    function startWebSpeechLive() {
      if (!window.AlloFlowVoice || typeof window.AlloFlowVoice.initWebSpeechCapture !== 'function') {
        ctx.addToast('Voice capture not supported in this browser.');
        return;
      }
      // Live mode appends transcripts to the textarea as the student speaks.
      if (voiceRecorderRef.current) { try { voiceRecorderRef.current.cancel(); } catch (e) {} voiceRecorderRef.current = null; }
      if (voiceLiveRef.current) { try { voiceLiveRef.current.stop(); } catch (e) {} voiceLiveRef.current = null; }
      voiceTokenRef.current++;
      var startingText = (justification || '').trim();
      var lastFinal = '';
      var controller = window.AlloFlowVoice.initWebSpeechCapture({
        lang: 'en-US',
        continuous: true,
        interimResults: false,
        onTranscript: function (text) {
          // Append final transcripts; Web Speech fires onresult per chunk.
          var trimmed = (text || '').trim();
          if (!trimmed || trimmed === lastFinal) return;
          lastFinal = trimmed;
          setJustification(function (prev) {
            var existing = (prev || '').trim();
            // Add a space between existing text and new chunk.
            return existing ? existing + ' ' + trimmed : trimmed;
          });
        },
        onError: function (e) {
          setVoiceError(e && e.error ? e.error : 'Voice error');
          stopVoiceLive();
        },
        onEnd: function () {
          // Browser may end the session on its own (silence timeout);
          // bring the UI back to idle.
          if (voiceLiveRef.current === controller) {
            voiceLiveRef.current = null;
            setVoiceMode('idle');
          }
        }
      });
      if (!controller.supported) {
        ctx.addToast('Voice capture not supported in this browser.');
        return;
      }
      var ok = controller.start();
      if (!ok) {
        ctx.addToast('Could not start voice capture.');
        return;
      }
      voiceLiveRef.current = controller;
      setVoiceError(null);
      setVoiceMode('webspeech-live');
    }

    function stopVoiceLive() {
      if (voiceLiveRef.current) {
        try { voiceLiveRef.current.stop(); } catch (e) { /* ignore */ }
        voiceLiveRef.current = null;
      }
      setVoiceMode('idle');
    }

    function startRecordAndTranscribe(engine) {
      if (!window.AlloFlowVoice || typeof window.AlloFlowVoice.recordAudioBlob !== 'function') {
        ctx.addToast('Audio recording not available.');
        return;
      }
      if (voiceLiveRef.current) { try { voiceLiveRef.current.stop(); } catch (e) {} voiceLiveRef.current = null; }
      if (voiceRecorderRef.current) { try { voiceRecorderRef.current.cancel(); } catch (e) {} voiceRecorderRef.current = null; }
      var myVoiceToken = ++voiceTokenRef.current;
      setVoiceError(null);
      setVoiceElapsed(0);
      var controller = window.AlloFlowVoice.recordAudioBlob({
        maxDurationMs: 60 * 1000,
        onTick: function (ms) { if (voiceMountedRef.current && voiceTokenRef.current === myVoiceToken) setVoiceElapsed(ms); },
        onError: function (err) {
          if (!voiceMountedRef.current || voiceTokenRef.current !== myVoiceToken) return;
          setVoiceError((err && err.message) || 'Recording failed');
          voiceRecorderRef.current = null;
          setVoiceMode('idle');
        }
      });
      if (!controller.supported) {
        ctx.addToast('Microphone not supported in this browser.');
        return;
      }
      voiceRecorderRef.current = controller;
      setVoiceMode('recording');
      // When the controller's result resolves (user clicked stop, OR maxDurationMs
      // auto-stop fired), kick off transcription.
      controller.result.then(function (rec) {
        if (voiceRecorderRef.current === controller) voiceRecorderRef.current = null;
        if (!voiceMountedRef.current || voiceTokenRef.current !== myVoiceToken) return null;
        if (!rec || !rec.base64) { setVoiceMode('idle'); return null; }
        setVoiceMode('transcribing');
        var transOpts = {
          engine: engine,
          mimeType: rec.mimeType || 'audio/webm',
          callGeminiAudio: ctx.callGeminiAudio
        };
        return window.AlloFlowVoice.transcribeAudio(rec.base64, transOpts);
      }).then(function (out) {
        if (!voiceMountedRef.current || voiceTokenRef.current !== myVoiceToken || !out) return;
        var transcript = (out.transcript || '').trim();
        if (!transcript) {
          setVoiceError('No speech detected — try recording again.');
          setVoiceMode('idle');
          return;
        }
        setJustification(function (prev) {
          var existing = (prev || '').trim();
          return existing ? existing + ' ' + transcript : transcript;
        });
        setVoiceMode('idle');
      }).catch(function (err) {
        if (!voiceMountedRef.current || voiceTokenRef.current !== myVoiceToken) return;
        if (err && err.message === 'cancelled') {
          setVoiceMode('idle');
          return;
        }
        setVoiceError((err && err.message) || 'Transcription failed');
        setVoiceMode('idle');
      });
    }

    function startVoice() {
      var engine = resolveVoiceEngine();
      if (engine === 'off') {
        ctx.addToast('Voice input is off in Settings → Voice quality.');
        return;
      }
      if (engine === 'webspeech') {
        startWebSpeechLive();
        return;
      }
      startRecordAndTranscribe(engine);
    }

    function stopVoice() {
      if (voiceMode === 'webspeech-live') {
        stopVoiceLive();
        return;
      }
      if (voiceMode === 'recording' && voiceRecorderRef.current) {
        try { voiceRecorderRef.current.stop(); } catch (e) { /* ignore */ }
      }
    }

    function cancelVoice() {
      if (voiceMode === 'webspeech-live') {
        stopVoiceLive();
        return;
      }
      if (voiceRecorderRef.current) {
        try { voiceRecorderRef.current.cancel(); } catch (e) { /* ignore */ }
        voiceRecorderRef.current = null;
      }
      setVoiceMode('idle');
    }

    function submitSpark() {
      if (!pickedCard || !pickedVerb) {
        ctx.addToast('Pick a card and a Spark first.');
        return;
      }
      var text = (justification || '').trim();
      if (text.length < 10) {
        ctx.addToast('Write at least a sentence to Spark this card.');
        return;
      }
      if (!_aiUsable('text', ctx.callGemini)) {
        ctx.addToast('AI grader unavailable. Try again later.');
        return;
      }
      setSubmitting(true);

      // Phase A — delegate the rubric prompt + Gemini call + parse to the
      // shared helper so Realm Builder uses the identical primitive. The
      // unified card shape (Phase 3b.glossary) flows through unchanged.
      gradeCardJustification(ctx, {
        card: pickedCard,
        verb: pickedVerb,
        justification: text,
        topic: topic,
        frameAs: 'combat'
      }).then(function (parsed) {
        applySpark(parsed);
      }).catch(function (err) {
        setSubmitting(false);
        ctx.addToast('Grading failed: ' + ((err && err.message) || 'unknown'));
      });
    }

    // Phase 3b.5 — fire-and-forget image-to-image edit on critical Sparks.
    // Non-blocking: turn flow continues immediately; the new boss image
    // replaces the old one when the edit resolves. If the edit fails or
    // takes too long, we silently keep the prior image — visual is a
    // celebratory bonus, not a blocker.
    function applyVisualSparkTransform(card, verb, parsed) {
      if (parsed.score < 18) return;                      // only criticals trigger
      if (transformCount >= MAX_VISUAL_TRANSFORMS) return; // cost guard
      if (!bossImage) return;                              // nothing to transform
      if (!_aiUsable('imageEdit', window.callGeminiImageEdit)) return;
      var verbDef = SPARK_VERBS.filter(function (v) { return v.id === verb.id; })[0] || verb;
      var verbEdit = verbDef.editPrompt || 'transformed by an idea, with a subtle inner change visible';
      var cardName = card.name || 'an idea';
      // Strip the data:image/...;base64, prefix that callImagen returns;
      // callGeminiImageEdit can take either form but the bare base64 is
      // safer across deployments.
      var rawBase64 = bossImage;
      var prefixMatch = rawBase64.match(/^data:[^;]+;base64,(.+)$/);
      if (prefixMatch) rawBase64 = prefixMatch[1];

      var editPrompt = 'The same Concept Guardian for "' + topic + '", ' + verbEdit
        + '. The Guardian was just sparked by the concept of "' + cardName
        + '". Maintain the same character, pose, and overall composition; '
        + 'show only the transformation. No text, no labels, single subject.';

      setTransforming(true);
      setTransformCount(transformCount + 1);
      // Don't await — let the turn proceed, swap image in when ready.
      Promise.resolve(window.callGeminiImageEdit(editPrompt, rawBase64))
        .then(function (result) {
          var newImg = (typeof result === 'string') ? result
            : (result && result.imageBase64) ? result.imageBase64
            : null;
          if (newImg) {
            newImg = newImg.trim();
            // Ensure data URI prefix for <img> rendering
            if (newImg.indexOf('data:') !== 0 && /^[A-Za-z0-9+/=\s]+$/.test(newImg)) {
              newImg = 'data:image/png;base64,' + newImg;
            }
            if (_isSafeClassImage(newImg)) setBossImage(newImg);
          }
          setTransforming(false);
        })
        .catch(function () {
          // Silent fail — visual transformation is decorative
          setTransforming(false);
        });
    }

    function applySpark(parsed) {
      var score = parsed.score || 1;
      // Damage curve:
      //   1-10  → 0 damage (Spark fizzles, no class HP loss)
      //   11-17 → score - 5 damage (6-12 HP)
      //   18-20 → score damage AND +2 class HP regen (we don't track class HP in solo, so the regen
      //           manifests as a small bonus visible in the UI)
      var damage = score < 11 ? 0 : (score >= 18 ? score : (score - 5));
      var healed = score >= 18; // future: class HP regen
      var newHp = Math.max(0, hp - damage);
      // Phase 3b.5 — fire image-to-image transform for critical Sparks.
      // Capture the played card + verb for the helper before we clear the
      // turn-UI state below.
      var willTransform = healed
        && transformCount < MAX_VISUAL_TRANSFORMS
        && bossImage
        && _aiUsable('imageEdit', window.callGeminiImageEdit);
      var entry = {
        round: round,
        cardId: pickedCard.id,
        cardName: pickedCard.name,
        cardSource: pickedCard.source,
        cardTier: pickedCard.tier || null,
        verb: pickedVerb.label,
        justification: justification,
        score: score,
        ackText: parsed.ackText,
        followUp: parsed.followUp,
        damage: damage,
        healed: healed,
        willTransform: willTransform
      };
      var nextHistory = history.concat([entry]);
      var nextTransformCount = willTransform ? transformCount + 1 : transformCount;

      function commitSparkTurn() {
        setHistory(nextHistory);
        setLastResult(entry);
        setHp(newHp);
        setSubmitting(false);
        if (willTransform) {
          applyVisualSparkTransform(pickedCard, pickedVerb, parsed);
        }

        // Phase 3b.full.c — local HP only authoritative in solo mode.
        // In class mode, win condition is computed from the snapshot
        // (sum of all participants' damages) by the useEffect watcher.
        if (!isClassMode && newHp <= 0) {
          emitEncounterRecord('won', newHp, { history: nextHistory, transformCount: nextTransformCount });
          publishClassEncounterEnd('won');
          setPhase('won');
          return;
        }
        // Advance round. In solo mode, round overflow ends the encounter.
        // In class mode, an individual's round overflow ends THEIR turn-
        // taking but doesn't end the class encounter — they transition to
        // 'lost' locally (no further submissions) while peers play on.
        // We DON'T call publishClassEncounterEnd here because individual
        // round-out is not a group decision.
        var nextRound = round + 1;
        if (nextRound > MAX_ROUNDS) {
          emitEncounterRecord('lost', newHp, { history: nextHistory, transformCount: nextTransformCount });
          if (!isClassMode) publishClassEncounterEnd('lost');
          setPhase('lost');
          return;
        }
        setRound(nextRound);
        // Reset turn UI; refill hand
        discardAndDraw(pickedCard.id);
        setPickedCard(null);
        setPickedVerb(null);
        setJustification('');
      }

      // Phase 3b.full.c — in class mode, write the submission to the
      // session doc (or private class channel) and only commit turn
      // advancement once delivery succeeds so a failed send never
      // discards the student's card or loses their justification.
      if (isClassMode && typeof ctx.sessionUpdate === 'function') {
        var subId = 'sub-' + (ctx.studentNickname || 'anon').replace(/\s+/g, '_') + '-' + Date.now() + '-' + Math.floor(Math.random() * 1000);
        var subFields = {};
        subFields[subId] = {
          encounterKey: bossEncounterKey,
          nickname: ctx.studentNickname || 'anon',
          cardName: entry.cardName,
          cardSource: entry.cardSource,
          cardTier: entry.cardTier,
          verb: entry.verb,
          justification: entry.justification,
          score: entry.score,
          ackText: entry.ackText,
          followUp: entry.followUp,
          damage: entry.damage,
          healed: entry.healed,
          // Phase 3b.full.d — tag with the round number from the shared
          // session state so the host's auto-advance + per-round
          // 'already submitted' detection both work correctly.
          round: classView ? classView.currentRound : 1,
          submittedAt: new Date().toISOString()
        };
        try {
          var sparkChan = isClassStudent ? classChannel(ctx) : { kind: 'host' };
          var sparkSent;
          if (sparkChan.kind === 'private') {
            var sparkId = 'spark-' + Date.now() + '-' + Math.floor(Math.random() * 100000);
            ownWritingRef.current[ctx.sessionParticipantId + '_' + sparkId] = entry;
            sparkSent = sparkChan.send('boss', sparkId, Object.assign({}, subFields[subId], { encounterKey: bossEncounterKey, subId: sparkId }));
          } else if (sparkChan.kind === 'unavailable') {
            var sparkErr = new Error('This class connection cannot carry game work.');
            sparkErr.classReason = 'transport';
            sparkSent = Promise.reject(sparkErr);
          } else {
            sparkSent = Promise.resolve(ctx.sessionUpdate({ bossEncounter: { submissions: subFields } }));
          }
          sparkSent.then(function () {
            commitSparkTurn();
          }).catch(function (err) {
            setSubmitting(false);
            ctx.addToast(classSendMessage(err));
            setJustification(entry.justification);
          });
        } catch (e) {
          setSubmitting(false);
          ctx.addToast(classSendMessage(e));
          setJustification(entry.justification);
        }
        return;
      }
      commitSparkTurn();
    }

    // Phase 3b.history — build a self-contained encounter record + emit
    // it to the host. Dedup'd via encounterRecordedRef so multiple end
    // paths can call this without producing duplicate records.
    //
    // Phase 3b.full.f follow-up — in class mode, reconcile against the
    // Firestore submissions (filtered to my nickname) so any teacher
    // upgrades made during the encounter land in the saved record. Each
    // Firestore submission carries originalScore + teacherAdjusted when
    // it has been edited; both fields propagate through to the print
    // packet's audit-trail rendering. Solo mode stays on local history.
    function buildEncounterRecord(outcome, finalHpOverride, overrides) {
      var sourceHistory;
      var baseHistory = (overrides && Array.isArray(overrides.history)) ? overrides.history : history;
      if (isClassMode && classView && classView.submissions) {
        var myNick = ctx.studentNickname || 'anon';
        sourceHistory = classView.submissions
          .filter(function (s) { return s.nickname === myNick; })
          .map(function (s) {
            var mine = ownWritingRef.current[s.id] || bossDocs[s.id] || {};
            var entry = {
              round: s.round,
              cardName: s.cardName,
              cardSource: s.cardSource || 'decoration',
              cardTier: s.cardTier || null,
              verb: s.verb,
              justification: s.justification || mine.justification || '',
              score: s.score,
              ackText: s.ackText || mine.ackText || '',
              followUp: s.followUp || mine.followUp || '',
              damage: s.damage,
              healed: s.healed
            };
            if (typeof s.originalScore === 'number') entry.originalScore = s.originalScore;
            if (s.teacherAdjusted) entry.teacherAdjusted = true;
            return entry;
          });
      } else {
        sourceHistory = baseHistory.map(function (e) {
          return {
            round: e.round,
            cardName: e.cardName,
            cardSource: e.cardSource || 'decoration',
            cardTier: e.cardTier || null,
            verb: e.verb,
            justification: e.justification,
            score: e.score,
            ackText: e.ackText,
            followUp: e.followUp,
            damage: e.damage,
            healed: e.healed
          };
        });
      }
      var sortedHistory = sourceHistory.slice().sort(function (a, b) { return (b.score || 0) - (a.score || 0); });
      var strongest = sortedHistory[0] || null;
      var totalDamage = sourceHistory.reduce(function (s, e) { return s + (e.damage || 0); }, 0);
      var criticalCount = sourceHistory.filter(function (e) { return (e.score || 0) >= 18; }).length;
      var sessionStartedAt = (ctx.session && ctx.session.startedAt) || new Date().toISOString();
      var strongestRecord = null;
      if (strongest) {
        strongestRecord = {
          round: strongest.round,
          cardName: strongest.cardName,
          verb: strongest.verb,
          score: strongest.score,
          justification: strongest.justification
        };
        if (typeof strongest.originalScore === 'number') strongestRecord.originalScore = strongest.originalScore;
        if (strongest.teacherAdjusted) strongestRecord.teacherAdjusted = true;
      }
      return {
        topic: topic,
        outcome: outcome,
        startedAt: sessionStartedAt,
        endedAt: new Date().toISOString(),
        roundsPlayed: sourceHistory.length,
        roundsMax: MAX_ROUNDS,
        totalDamage: totalDamage,
        criticalCount: criticalCount,
        bossHpStart: BOSS_HP_START,
        bossHpFinal: typeof finalHpOverride === 'number' ? finalHpOverride : hp,
        bossImageBase64: bossImage,
        transformCount: (overrides && typeof overrides.transformCount === 'number') ? overrides.transformCount : transformCount,
        history: sourceHistory,
        strongestSpark: strongestRecord
      };
    }
    function emitEncounterRecord(outcome, finalHpOverride, overrides) {
      if (encounterRecordedRef.current) return;
      encounterRecordedRef.current = true;
      if (typeof ctx.onEncounterRecord !== 'function') return;
      try {
        ctx.onEncounterRecord(buildEncounterRecord(outcome, finalHpOverride, overrides));
      } catch (e) { /* ignore */ }
    }

    // Phase 3b.history — watch for the arcade session ending (timer
    // expiry) while we're still mid-play. The host's endArcadeSession
    // clears ctx.session; this effect fires the 'expired' record.
    useEffect(function () {
      if (phase !== 'play') return;
      // Once session disappears mid-play, the timer expired (or
      // user/host forced an end). Treat as expired.
      if (!ctx.session) {
        emitEncounterRecord('expired');
        publishClassEncounterEnd('expired');
        setPhase('expired');
      }
      // eslint-disable-next-line
    }, [ctx.session, phase]);

    // Phase 3b.full.d — countdown ticker so the per-round timer re-renders
    // smoothly even when no Firestore snapshot has fired. setInterval
    // bumps a local nowTick counter every second; the render reads
    // classView.roundEndsAtMs - Date.now() to compute remaining seconds.
    var nowTickTuple = useState(0);
    var nowTick = nowTickTuple[0];
    var setNowTick = nowTickTuple[1];
    useEffect(function () {
      if (!isClassMode || phase !== 'play') return;
      if (classView && classView.timerPaused) return;
      var iv = setInterval(function () { setNowTick(function (t) { return t + 1; }); }, 1000);
      return function () { clearInterval(iv); };
      // eslint-disable-next-line
    }, [isClassMode, phase, classView && classView.timerPaused]);

    // Phase 3b.full.d — host auto-advances rounds. When the current
    // round's timer expires, host writes currentRound++ + a fresh
    // roundStartedAt to the session doc. After MAX_ROUNDS, the host
    // ends the encounter with outcome 'lost' (or 'won' if HP already 0
    // — that branch is handled by the snapshot useEffect below).
    // Students never write round state — only host.
    useEffect(function () {
      if (!isClassHost) return;
      if (phase !== 'play') return;
      if (!classView) return;
      if (classView.sessionStatus !== 'open') return;
      if (classView.timerPaused) return;
      if (!classView.roundEndsAtMs) return;
      var msLeft = classView.roundEndsAtMs - Date.now();
      if (msLeft > 100) return; // not yet expired
      // Round expired — advance or end
      var nextRound = (classView.currentRound || 1) + 1;
      if (nextRound > (classView.maxRounds || MAX_ROUNDS)) {
        // Out of rounds. If shared HP > 0, encounter ends 'lost' for
        // the class. The snapshot useEffect propagates to all
        // participants once the host writes status=completed.
        if (classView.sharedHp > 0) {
          publishClassEncounterEnd('lost');
        }
        // If sharedHp <= 0, the snapshot useEffect already set 'won' —
        // don't overwrite that with 'lost'.
        return;
      }
      // Advance round
      try {
        ctx.sessionUpdate({
          bossEncounter: {
            currentRound: nextRound,
            roundStartedAt: new Date().toISOString(),
            timerPaused: false,
            pausedRemainingMs: null,
            timerPausedAt: null
          }
        }).catch(function () { /* best-effort */ });
      } catch (e) { /* ignore */ }
      // eslint-disable-next-line
    }, [isClassHost, phase, classView && classView.roundEndsAtMs, classView && classView.timerPaused, nowTick]);

    // Phase 3b.full.e — group reward claim. Watches the snapshot for an
    // ended encounter with classRewardTokens > 0; if we haven't claimed
    // for THIS encounter (matched by host's startedAt timestamp), calls
    // ctx.onAwardTokens. Per-claim dedup via:
    //   1. rewardClaimedRef (in-memory guard for this component instance)
    //   2. ctx.getEarnings() check for an existing entry with the same
    //      class-encounter-win source + matching metadata.encounterStartedAt
    //      (survives reload — token grant is recorded in earnings log)
    useEffect(function () {
      if (!isClassMode) return;
      if (rewardClaimedRef.current) return;
      if (!classSessionState || !classSessionState.bossEncounter) return;
      var be = classSessionState.bossEncounter;
      if (be.status !== 'completed') return;
      if (be.endedOutcome !== 'won') return;
      if (!be.classRewardTokens || be.classRewardTokens < 1) return;
      var encounterKey = be.startedAt || 'unknown';
      // Earnings-log dedup
      if (typeof ctx.getEarnings === 'function') {
        var prior = ctx.getEarnings().some(function (e) {
          return e
            && e.source === 'class-encounter-win'
            && e.metadata
            && e.metadata.encounterStartedAt === encounterKey;
        });
        if (prior) {
          rewardClaimedRef.current = true; // already claimed via earlier visit
          return;
        }
      }
      rewardClaimedRef.current = true;
      if (typeof ctx.onAwardTokens === 'function') {
        ctx.onAwardTokens(be.classRewardTokens, 'class-encounter-win', {
          encounterStartedAt: encounterKey,
          topic: be.topic || '',
          hostNickname: be.hostNickname || '',
          role: classMode.role
        });
      }
      // eslint-disable-next-line
    }, [classSessionState && classSessionState.bossEncounter && classSessionState.bossEncounter.status,
        classSessionState && classSessionState.bossEncounter && classSessionState.bossEncounter.classRewardTokens]);

    // Phase 3b.full.c — class-mode terminal-phase detection from session
    // snapshot. Two trigger conditions:
    //   1. Shared HP drops to 0 → 'won' (every participant who's still
    //      in 'play' transitions; each emits their own encounter record)
    //   2. Host marks bossEncounter.status = 'completed' (e.g. via the
    //      teacher controls from 3b.full.e or via host's local exit) →
    //      whoever is still in 'play' transitions to the host's outcome
    useEffect(function () {
      if (!isClassMode || !classView) return;
      if (phase !== 'play') return;
      if (classView.sharedHp <= 0) {
        emitEncounterRecord('won', 0);
        // Host also marks the session encounter completed; students
        // skip publish because publishClassEncounterEnd is host-only.
        publishClassEncounterEnd('won');
        setPhase('won');
        return;
      }
      if (classView.sessionStatus === 'completed') {
        var hostOutcome = (classSessionState && classSessionState.bossEncounter && classSessionState.bossEncounter.endedOutcome) || 'lost';
        // If we already met the win condition locally, that wins; else
        // adopt the host's outcome.
        var localOutcome = (classView.sharedHp <= 0) ? 'won' : hostOutcome;
        emitEncounterRecord(localOutcome, classView.sharedHp);
        setPhase(localOutcome === 'won' ? 'won' : 'lost');
      }
      // eslint-disable-next-line
    }, [classView && classView.sharedHp, classView && classView.sessionStatus, phase]);

    function exitEncounter() {
      // Phase 3b.history — only record forfeits if we actually got into
      // play. Topic-input cancellations don't count as encounters.
      if (phase === 'play') {
        emitEncounterRecord('forfeit');
        publishClassEncounterEnd('forfeit');
      }
      // End the arcade session early
      if (typeof ctx.onEndSession === 'function') ctx.onEndSession('forfeit');
      ctx.onClose();
    }

    // ── Render ─────────────────────────────────────────────────────────
    // Phase 3b.full.c — in class mode, HP comes from the shared session
    // doc (sum of all participants' damages). Solo uses local hp state.
    var displayHp = isClassMode && classView ? classView.sharedHp : hp;
    var hpPct = Math.max(0, Math.min(100, Math.round((displayHp / BOSS_HP_START) * 100)));
    var topRow = h('div', {
      style: { display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }
    },
      h('span', { 'aria-hidden': 'true', style: { fontSize: '24px' } }, isClassMode ? '🌐' : '🐉'),
      h('div', { style: { flex: 1, minWidth: 0 } },
        h('div', { style: { fontSize: '13px', fontWeight: 700, color: palette.text } },
          (isClassMode ? 'Class Encounter' : 'Boss Encounter') + ' · ' + (topic || '...')),
        h('div', { style: { fontSize: '11px', color: palette.textDim } },
          isClassStudent && classMode.hostNickname ? (classMode.hostNickname + ' · ') : '',
          phase === 'play' ? ('Round ' + round + ' of ' + MAX_ROUNDS) : phase)
      ),
      h('button', {
            type: 'button',
        onClick: exitEncounter,
        'aria-label': 'Exit encounter',
        style: {
          background: 'transparent', color: palette.textMute,
          border: '1px solid ' + palette.border, borderRadius: '8px',
          padding: '4px 10px', fontSize: '11px', fontWeight: 600,
          cursor: 'pointer', fontFamily: 'inherit'
        }
      }, 'Exit')
    );

    if (phase === 'topic') {
      return h('div', {
        style: {
          padding: '14px',
          background: palette.surface,
          border: '1.5px solid ' + palette.accent,
          borderRadius: '10px'
        }
      },
        topRow,
        h('p', { style: { fontSize: '12px', color: palette.textDim, marginBottom: '12px', lineHeight: '1.5' } },
          'Pick a topic for this encounter — anything you want to think hard about. The AI will conjure a Concept Guardian to embody it.'),
        h('input', {
          type: 'text',
          value: topic,
          onChange: function (e) { setTopic(e.target.value); },
          onKeyDown: function (e) { if (e.isComposing || (e.nativeEvent && e.nativeEvent.isComposing) || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey) return; if (e.key === 'Enter') beginEncounter(); },
          placeholder: 'e.g. photosynthesis, the bill of rights, a character from your story…',
          'aria-label': 'Encounter topic',
          style: {
            width: '100%',
            padding: '10px 12px',
            background: palette.bg,
            border: '1px solid ' + palette.border,
            borderRadius: '8px',
            color: palette.text,
            fontSize: '13px',
            fontFamily: 'inherit',
            boxSizing: 'border-box',
            marginBottom: '12px'
          }
        }),
        h('div', { style: { display: 'flex', gap: '8px', justifyContent: 'flex-end' } },
          h('button', {
            type: 'button',
            onClick: exitEncounter,
            style: {
              background: 'transparent', color: palette.textDim,
              border: '1px solid ' + palette.border, borderRadius: '8px',
              padding: '8px 14px', fontSize: '12px', fontWeight: 600,
              cursor: 'pointer', fontFamily: 'inherit'
            }
          }, 'Cancel'),
          h('button', {
            type: 'button',
            onClick: beginEncounter,
            disabled: (topic || '').trim().length < 3,
            style: {
              background: (topic || '').trim().length >= 3 ? palette.accent : palette.surface,
              color: (topic || '').trim().length >= 3 ? palette.onAccent : palette.textMute,
              border: 'none', borderRadius: '8px',
              padding: '8px 18px', fontSize: '13px', fontWeight: 700,
              cursor: (topic || '').trim().length >= 3 ? 'pointer' : 'not-allowed',
              fontFamily: 'inherit',
              opacity: (topic || '').trim().length >= 3 ? 1 : 0.6
            }
          }, 'Begin encounter')
        )
      );
    }

    if (phase === 'gen-boss') {
      return h('div', {
        style: { padding: '24px', background: palette.surface, border: '1px solid ' + palette.border, borderRadius: '10px', textAlign: 'center' }
      },
        topRow,
        h('div', { style: { fontSize: '40px', marginBottom: '8px' } }, '✨'),
        h('p', { style: { fontSize: '13px', color: palette.text, marginBottom: '4px' } }, 'Conjuring the Concept Guardian for "' + topic + '"…'),
        h('p', { style: { fontSize: '11px', color: palette.textDim, fontStyle: 'italic' } }, 'Usually 5–15 seconds.')
      );
    }

    if (phase === 'won' || phase === 'lost' || phase === 'expired') {
      var bestPlay = history.slice().sort(function (a, b) { return (b.score || 0) - (a.score || 0); })[0];
      return h('div', {
        style: { padding: '20px', background: palette.surface, border: '1.5px solid ' + palette.accent, borderRadius: '10px' }
      },
        topRow,
        h('div', { style: { fontSize: '36px', textAlign: 'center', marginBottom: '6px' } },
          phase === 'won' ? '🎉' : phase === 'lost' ? '🌫️' : '⏰'),
        h('div', { style: { fontSize: '17px', fontWeight: 800, color: palette.text, textAlign: 'center', marginBottom: '6px' } },
          phase === 'won' ? 'The Concept Guardian is illuminated!'
          : phase === 'lost' ? 'The Guardian retreats into the mist for now.'
          : 'Time\'s up — the Guardian remains.'
        ),
        h('p', { style: { fontSize: '12px', color: palette.textDim, textAlign: 'center', fontStyle: 'italic', marginBottom: '14px' } },
          phase === 'won' ? 'Your Sparks brought clarity. The topic glows.'
          : 'No shame — the topic is still yours to think about. Try again any time.'
        ),
        // Phase 3b.full.e — group reward callout, only on class-mode wins.
        // Reflects the ACTUAL grant if rewardClaimedRef has flipped this
        // session, OR the upcoming grant if the snapshot just landed
        // and the claim effect hasn't yet fired.
        (isClassMode && phase === 'won' && classView && classSessionState && classSessionState.bossEncounter && classSessionState.bossEncounter.classRewardTokens > 0)
          ? h('div', {
              style: {
                padding: '10px 12px',
                background: (palette.success || '#16a34a') + '22',
                border: '1px solid ' + (palette.success || palette.accent),
                borderRadius: '10px',
                marginBottom: '14px',
                textAlign: 'center'
              }
            },
              h('div', { style: { fontSize: '13px', fontWeight: 700, color: palette.text } },
                '🪙 +' + classSessionState.bossEncounter.classRewardTokens + ' tokens · class win bonus'),
              h('div', { style: { fontSize: '11px', color: palette.textDim, fontStyle: 'italic', marginTop: '2px' } },
                'Every participant in this encounter earned the same bonus.')
            )
          : null,
        bestPlay ? h('div', {
          style: { padding: '10px 12px', background: palette.bg, border: '1px solid ' + palette.border, borderRadius: '8px', marginBottom: '14px' }
        },
          h('div', { style: { fontSize: '11px', color: palette.textMute, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '4px' } },
            'Strongest Spark this encounter'),
          h('div', { style: { fontSize: '12px', color: palette.text, marginBottom: '4px' } },
            bestPlay.cardName + ' · ' + bestPlay.verb + ' · score ' + bestPlay.score),
          h('div', { style: { fontSize: '11px', color: palette.textDim, fontStyle: 'italic', lineHeight: '1.45' } },
            '"' + (bestPlay.justification || '') + '"')
        ) : null,
        h('div', { style: { fontSize: '11px', color: palette.textMute, textAlign: 'center' } },
          'Sparks landed: ' + history.length + ' · Total damage: ' + history.reduce(function (s, e) { return s + (e.damage || 0); }, 0)),
        h('div', { style: { display: 'flex', justifyContent: 'center', marginTop: '14px' } },
          h('button', {
            type: 'button',
            onClick: exitEncounter,
            style: {
              background: palette.accent, color: palette.onAccent,
              border: 'none', borderRadius: '8px',
              padding: '10px 20px', fontSize: '13px', fontWeight: 700,
              cursor: 'pointer', fontFamily: 'inherit'
            }
          }, 'Done')
        )
      );
    }

    // phase === 'play'
    return h('div', {
      style: {
        padding: '12px',
        background: palette.surface,
        border: '1.5px solid ' + palette.accent,
        borderRadius: '10px'
      }
    },
      topRow,
      // Phase 3b.full.e — host control toolbar. Visible only to the
      // teacher who created the class encounter. Skip Round force-
      // advances (writes new currentRound + roundStartedAt). End
      // Encounter marks status=completed with current shared HP
      // determining outcome (won if HP=0, lost otherwise). The
      // snapshot useEffect propagates terminal phase to all
      // participants.
      isClassMode && classNoticeText(bossIssue, isClassHost) ? h('p', {
        role: 'status',
        'data-class-notice': bossIssue,
        style: { margin: '0 0 12px 0', padding: '8px 12px', fontSize: '12px', lineHeight: '1.5', borderRadius: '8px', border: '1.5px solid ' + (palette.accent || '#60a5fa'), color: palette.text }
      }, classNoticeText(bossIssue, isClassHost)) : null,
      isClassHost && classView && classView.sessionStatus === 'open' ? h('div', {
        role: 'group',
        'aria-label': 'Teacher encounter controls',
        style: {
          display: 'flex', gap: '8px', flexWrap: 'wrap',
          padding: '8px 10px',
          background: palette.bg,
          border: '1px dashed ' + palette.accent,
          borderRadius: '8px',
          marginBottom: '10px'
        }
      },
        h('span', {
          style: { fontSize: '10px', color: palette.textMute, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', marginRight: 'auto', alignSelf: 'center' }
        }, 'Teacher controls'),
        h('button', {
          type: 'button',
          className: 'ah-boss-control',
          'aria-pressed': classView.timerPaused,
          'aria-label': classView.timerPaused
            ? 'Resume round timer, ' + Math.ceil(classView.pausedRemainingMs / 1000) + ' seconds remaining'
            : 'Pause round timer',
          onClick: function () {
            setClassRoundTimerPaused(!classView.timerPaused);
          },
          style: {
            background: 'transparent', color: palette.text,
            border: '1px solid ' + palette.border, borderRadius: '8px',
            padding: '8px 12px', minHeight: '44px', minWidth: '44px',
            fontSize: '11px', fontWeight: 600,
            cursor: 'pointer', fontFamily: 'inherit'
          }
        }, classView.timerPaused ? 'Resume timer' : 'Pause timer'),
        h('button', {
          type: 'button',
          className: 'ah-boss-control',
          onClick: function () {
            if (!classView) return;
            var nextRound = (classView.currentRound || 1) + 1;
            if (nextRound > (classView.maxRounds || MAX_ROUNDS)) {
              ctx.addToast('Already at the last round.');
              return;
            }
            try {
              ctx.sessionUpdate({
                bossEncounter: {
                  currentRound: nextRound,
                  roundStartedAt: new Date().toISOString(),
                  timerPaused: false,
                  pausedRemainingMs: null,
                  timerPausedAt: null
                }
              }).catch(function () { /* best-effort */ });
              ctx.addToast('⏭ Skipped to round ' + nextRound);
            } catch (e) { /* ignore */ }
          },
          style: {
            background: 'transparent', color: palette.text,
            border: '1px solid ' + palette.border, borderRadius: '8px',
            padding: '8px 12px', minHeight: '44px', minWidth: '44px',
            fontSize: '11px', fontWeight: 600,
            cursor: 'pointer', fontFamily: 'inherit'
          }
        }, '⏭ Skip round'),
        h('button', {
          type: 'button',
          className: 'ah-boss-control',
          onClick: function () {
            if (!classView) return;
            // Outcome: won if HP already 0, otherwise host-call ends
            // it as 'lost' (the class didn't quite make it). The
            // snapshot useEffect transitions everyone to the right
            // local phase from there.
            var outcome = classView.sharedHp <= 0 ? 'won' : 'lost';
            publishClassEncounterEndWithReward(outcome);
          },
          style: {
            background: 'transparent', color: '#dc2626',
            border: '1px solid #dc2626', borderRadius: '8px',
            padding: '8px 12px', minHeight: '44px', minWidth: '44px',
            fontSize: '11px', fontWeight: 600,
            cursor: 'pointer', fontFamily: 'inherit'
          }
        }, '🏁 End encounter')
      ) : null,
      isClassMode && classView ? h('span', {
        role: 'status',
        'aria-live': 'polite',
        'aria-atomic': 'true',
        style: {
          position: 'absolute', width: '1px', height: '1px',
          padding: 0, margin: '-1px', overflow: 'hidden',
          clip: 'rect(0, 0, 0, 0)', whiteSpace: 'nowrap', border: 0
        }
      }, classView.timerPaused
        ? 'Round timer paused with ' + Math.ceil(classView.pausedRemainingMs / 1000) + ' seconds remaining.'
        : 'Round timer running.') : null,
      // Boss panel — image + HP bar. When transforming, the image gets a
      // glowing accent border + a small overlay label, so the student can
      // see the Spark IS landing visually even while the API call resolves.
      h('div', {
        style: {
          display: 'flex', gap: '12px', alignItems: 'center',
          padding: '10px', background: palette.bg,
          border: '1px solid ' + (transforming ? palette.accent : palette.border),
          borderRadius: '8px',
          marginBottom: '12px',
          boxShadow: transforming ? ('0 0 16px ' + (palette.accent || '#60a5fa') + '88') : 'none',
          transition: 'box-shadow 320ms ease, border-color 320ms ease'
        }
      },
        // Boss image — `ah-realm-canvas` reuses the radial vignette from
        // Phase J for a window-into-a-world feel. Shadow gives the
        // Guardian some weight; transform overlay pulses the ✨.
        h('div', {
          className: 'ah-realm-canvas',
          style: {
            position: 'relative',
            width: '72px', height: '72px', flexShrink: 0,
            borderRadius: '8px',
            overflow: 'hidden',
            boxShadow: '0 4px 14px rgba(0,0,0,0.32)'
          }
        },
          _isSafeClassImage(bossImage) ? h('img', {
            src: bossImage.trim(),
            alt: 'Concept Guardian for ' + topic,
            style: { width: '72px', height: '72px', objectFit: 'cover', border: '1px solid ' + palette.border, display: 'block', borderRadius: '8px' }
          }) : h('div', {
            'aria-hidden': 'true',
            style: { width: '72px', height: '72px', fontSize: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: palette.surface, border: '1px solid ' + palette.border, borderRadius: '8px' }
          }, '🐉'),
          transforming ? h('div', {
            'aria-live': 'polite',
            'aria-label': 'Spark transforming the Guardian',
            style: {
              position: 'absolute', inset: 0,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: 'rgba(0,0,0,0.55)',
              borderRadius: '8px',
              fontSize: '22px'
            }
          }, h('span', { className: 'ah-resonant-pulse' }, '✨')) : null
        ),
        h('div', { style: { flex: 1, minWidth: 0 } },
          h('div', { style: { fontSize: '12px', fontWeight: 700, color: palette.text, marginBottom: '4px' } }, 'Concept Guardian: ' + topic),
          // HP bar (Phase L) — track has inset shadow, fill is a tiered
          // gradient: green when boss is healthy (>50% HP), amber mid
          // (25-50%), red low (<25%). Smooth 320ms width transition + a
          // subtle highlight stripe on the fill so it reads as energy,
          // not just a flat color block.
          (function () {
            var fillBase = hpPct > 50 ? '#16a34a'
                         : hpPct > 25 ? '#d97706'
                         :              '#dc2626';
            var fillBright = hpPct > 50 ? '#22c55e'
                           : hpPct > 25 ? '#f59e0b'
                           :              '#ef4444';
            return h('div', {
              'aria-label': 'Boss HP ' + displayHp + ' of ' + BOSS_HP_START,
              role: 'progressbar',
              'aria-valuenow': displayHp,
              'aria-valuemin': 0,
              'aria-valuemax': BOSS_HP_START,
              style: { height: '14px', background: palette.surface, border: '1px solid ' + palette.border, borderRadius: '999px', overflow: 'hidden', marginBottom: '4px', boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.4)' }
            },
              h('div', {
                style: {
                  width: hpPct + '%', height: '100%',
                  background: 'linear-gradient(180deg, ' + fillBright + ' 0%, ' + fillBase + ' 100%)',
                  transition: 'width 320ms ease, background 240ms ease',
                  boxShadow: 'inset 0 -1px 2px rgba(0,0,0,0.18), inset 0 1px 0 rgba(255,255,255,0.18)',
                  borderRadius: '999px'
                }
              })
            );
          })(),
          h('div', { style: { fontSize: '10px', color: palette.textMute, fontVariantNumeric: 'tabular-nums' } },
            (function () {
              if (isClassMode && classView) {
                var roundLabel = 'Round ' + classView.currentRound + ' / ' + classView.maxRounds;
                var remainMs = classView.timerPaused
                  ? classView.pausedRemainingMs
                  : Math.max(0, classView.roundEndsAtMs - Date.now());
                var remainSec = Math.ceil(remainMs / 1000);
                var timeLabel = classView.timerPaused
                  ? 'Timer paused at ' + remainSec + 's remaining'
                  : remainSec + 's left';
                var participantsLabel = 'Class: ' + classView.participants + ' participant' + (classView.participants === 1 ? '' : 's');
                return displayHp + ' / ' + BOSS_HP_START + ' HP · ' + roundLabel + ' · ' + timeLabel + ' · ' + participantsLabel;
              }
              return displayHp + ' / ' + BOSS_HP_START + ' HP · Round ' + round + ' / ' + MAX_ROUNDS;
            })()
          ),
          bossErr ? h('div', { style: { fontSize: '10px', color: palette.textMute, fontStyle: 'italic', marginTop: '2px' } },
            '(Guardian art unavailable; encounter continues)') : null
        )
      ),
      // Phase 3b.full.c — class-mode peer feed. Last 5 submissions from
      // ANY participant, newest at the top. Lets students see each
      // other's Sparks landing in real time without exposing too much.
      // Hidden in solo mode.
      // Phase 3b.full.f — host gets a ✏️ pencil per row to upgrade the
      // AI's score (upgrade-only — never a public downgrade). Saving
      // recomputes damage; shared HP updates via the next snapshot.
      isClassMode && classView && classView.submissions.length > 0 ? h('div', {
        style: {
          padding: '8px 10px',
          background: palette.bg,
          border: '1px solid ' + palette.border,
          borderRadius: '8px',
          marginBottom: '12px'
        }
      },
        h('div', { style: { fontSize: '10px', color: palette.textMute, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '4px' } },
          '🌐 Class Sparks · last ' + Math.min(5, classView.submissions.length) + ' of ' + classView.submissions.length),
        h('div', { style: { display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '11px', color: palette.textDim } },
          classView.submissions.slice(-5).reverse().map(function (s) {
            var icon = s.score >= 18 ? '✨' : s.score >= 11 ? '💡' : '🌫️';
            var isEditing = editingSubId === s.id;
            var teacherAdjusted = !!s.teacherAdjusted;
            return h('div', {
              key: 'cs-' + s.id,
              style: { display: 'flex', flexDirection: 'column', gap: '3px' }
            },
              h('div', { style: { display: 'flex', gap: '6px', alignItems: 'baseline', flexWrap: 'wrap' } },
                h('span', { 'aria-hidden': 'true' }, icon),
                h('strong', { style: { color: palette.text } }, s.nickname || 'anon'),
                h('span', null, ' · ' + (s.cardName || '?') + ' · ' + (s.verb || '?')),
                h('span', { style: { fontVariantNumeric: 'tabular-nums', color: palette.textMute } },
                  ' · ' + s.score + (s.damage ? ' · -' + s.damage + ' HP' : '')),
                teacherAdjusted ? h('span', {
                  title: 'Score adjusted by the teacher',
                  style: {
                    fontSize: '9px', fontWeight: 700, color: palette.text,
                    background: (palette.success || '#16a34a') + '33',
                    border: '1px solid ' + (palette.success || palette.accent),
                    borderRadius: '4px', padding: '0 4px',
                    letterSpacing: '0.04em', marginLeft: '4px'
                  }
                }, '↑ adjusted') : null,
                // Host-only edit affordance
                isClassHost && !isEditing ? h('button', {
            type: 'button',
                  onClick: function () {
                    setEditingSubId(s.id);
                    setEditingScore(s.score || 1);
                  },
                  'aria-label': 'Adjust score for ' + (s.nickname || 'anon') + '\'s Spark',
                  title: 'Adjust score (upgrade-only)',
                  style: {
                    background: 'transparent', border: '1px solid ' + palette.border,
                    borderRadius: '4px',
                    padding: '0 6px', fontSize: '10px', color: palette.textDim,
                    cursor: 'pointer', fontFamily: 'inherit', marginLeft: 'auto'
                  }
                }, '✏️') : null
              ),
              isEditing ? h('div', {
                style: {
                  display: 'flex', gap: '6px', alignItems: 'center',
                  padding: '6px 8px',
                  background: palette.surface,
                  border: '1px solid ' + palette.accent,
                  borderRadius: '6px',
                  flexWrap: 'wrap'
                }
              },
                bossDocs[s.id] && bossDocs[s.id].justification ? h('p', {
                  style: { flexBasis: '100%', margin: 0, fontSize: '11px', lineHeight: '1.45', color: palette.text }
                }, bossDocs[s.id].justification) : null,
                h('label', {
                  htmlFor: 'edit-score-' + s.id,
                  style: { fontSize: '10px', color: palette.textMute, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em' }
                }, 'New score'),
                h('input', {
                  id: 'edit-score-' + s.id,
                  type: 'number',
                  min: s.score || 1,
                  max: 20,
                  value: editingScore,
                  onChange: function (e) {
                    setEditingScore(e.target.value);
                  },
                  onBlur: function (e) {
                    var n = parseInt(e.target.value, 10);
                    if (!isFinite(n)) { setEditingScore(s.score || 1); return; }
                    setEditingScore(Math.max(s.score || 1, Math.min(20, n)));
                  },
                  style: {
                    width: '54px',
                    padding: '4px 6px',
                    background: palette.bg,
                    border: '1px solid ' + palette.border,
                    color: palette.text,
                    borderRadius: '4px',
                    fontFamily: 'inherit',
                    fontSize: '12px',
                    fontVariantNumeric: 'tabular-nums'
                  }
                }),
                h('span', { style: { fontSize: '9px', color: palette.textMute, fontStyle: 'italic' } },
                  'Upgrade-only · floor ' + (s.score || 1) + ', max 20'),
                h('button', {
            type: 'button',
                  onClick: function () {
                    var parsedScore = parseInt(editingScore, 10);
                    if (!isFinite(parsedScore) || parsedScore <= (s.score || 1)) {
                      ctx.addToast('Pick a higher score to apply.');
                      return;
                    }
                    saveSubmissionEdit(s, Math.min(20, parsedScore));
                  },
                  style: {
                    background: palette.accent, color: palette.onAccent,
                    border: 'none', borderRadius: '6px',
                    padding: '4px 12px', fontSize: '11px', fontWeight: 700,
                    cursor: 'pointer', fontFamily: 'inherit', marginLeft: 'auto'
                  }
                }, 'Save'),
                h('button', {
            type: 'button',
                  onClick: function () { setEditingSubId(null); },
                  style: {
                    background: 'transparent', color: palette.textDim,
                    border: '1px solid ' + palette.border, borderRadius: '6px',
                    padding: '4px 10px', fontSize: '11px', fontWeight: 600,
                    cursor: 'pointer', fontFamily: 'inherit'
                  }
                }, 'Cancel')
              ) : null
            );
          })
        )
      ) : null,
      // Last-result feedback strip
      lastResult ? h('div', {
        role: 'status',
        'aria-live': 'polite',
        style: {
          padding: '10px 12px',
          background: lastResult.score >= 18 ? (palette.success || '#16a34a') + '22'
                    : lastResult.score >= 11 ? palette.bg
                    : palette.surface,
          border: '1px solid ' + (lastResult.score >= 18 ? (palette.success || palette.accent) : palette.border),
          borderRadius: '8px',
          marginBottom: '12px'
        }
      },
        // Last-result header — pulsing ✨ on critical, score chip with
        // pop animation matching Realm Builder / Concept Atlas treatment.
        h('div', { style: { fontSize: '12px', fontWeight: 700, color: palette.text, marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' } },
          h('span', {
            className: lastResult.score >= 18 ? 'ah-resonant-pulse' : '',
            'aria-hidden': 'true',
            style: { fontSize: lastResult.score >= 18 ? '16px' : '14px' }
          }, lastResult.score >= 18 ? '✨' : lastResult.score >= 11 ? '💡' : '🌫️'),
          h('span', null,
            (lastResult.score >= 18 ? 'Critical Spark · ' : lastResult.score >= 11 ? 'Spark landed · ' : 'Spark fizzled · ')
            + (lastResult.damage > 0 ? lastResult.damage + ' damage' : 'no damage')
            + (lastResult.willTransform ? ' · 🎨 transforming' : '')),
          h('span', {
            key: 'sp-' + lastResult.score + '-' + (lastResult.damage || 0),
            className: 'ah-score-pop',
            style: {
              marginLeft: 'auto',
              fontVariantNumeric: 'tabular-nums',
              background: lastResult.score >= 18 ? (palette.accent || '#60a5fa') : (lastResult.score >= 11 ? (palette.accent ? palette.accent + '22' : 'rgba(96,165,250,0.18)') : 'transparent'),
              color: lastResult.score >= 18 ? (palette.onAccent || '#0f172a') : (lastResult.score >= 11 ? (palette.accent || '#60a5fa') : (palette.textMute || '#94a3b8')),
              padding: '2px 9px', borderRadius: '999px',
              fontWeight: lastResult.score >= 18 ? 800 : 700,
              fontSize: '11px', letterSpacing: 0
            }
          }, lastResult.score + '/20')
        ),
        lastResult.ackText ? h('div', { style: { fontSize: '11px', color: palette.textDim, lineHeight: '1.5', marginBottom: lastResult.followUp ? '4px' : 0 } },
          lastResult.ackText) : null,
        lastResult.followUp ? h('div', { style: { fontSize: '11px', color: palette.textMute, fontStyle: 'italic', lineHeight: '1.45' } },
          '💭 ' + lastResult.followUp) : null
      ) : null,
      // Hand of cards
      h('div', { style: { fontSize: '11px', color: palette.textMute, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '6px' } },
        'Your hand'),
      hand.length === 0 ? h('p', { style: { fontSize: '12px', color: palette.textDim, fontStyle: 'italic' } },
        'No more cards in your deck. End the encounter when you\'re ready.')
        : h('div', { style: { display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '6px', marginBottom: '12px' } },
          hand.map(function (card) {
            var picked = pickedCard && pickedCard.id === card.id;
            var isUnit = card.source === 'glossary';
            return h('button', {
            type: 'button',
              key: 'hc-' + card.id,
              className: 'ah-arcade-card' + (picked ? ' is-picked' : ''),
              onClick: function () { setPickedCard(picked ? null : card); },
              'aria-pressed': picked ? 'true' : 'false',
              'aria-label': card.name + (isUnit ? ' (unit card)' : '') + (card.tier ? ', ' + card.tier : ''),
              style: {
                flexShrink: 0,
                width: '92px',
                background: picked ? palette.accent : palette.bg,
                color: picked ? palette.onAccent : palette.text,
                border: '1.5px solid ' + (picked ? palette.accent : palette.border),
                borderRadius: '8px',
                padding: '6px',
                cursor: 'pointer',
                fontFamily: 'inherit',
                textAlign: 'center',
                position: 'relative'
              }
            },
              // Source badge — top-left for unit (glossary) cards
              isUnit ? h('span', {
                'aria-hidden': 'true',
                style: {
                  position: 'absolute', top: '4px', left: '4px',
                  fontSize: '10px',
                  background: 'rgba(0,0,0,0.55)',
                  color: '#fff',
                  padding: '1px 4px',
                  borderRadius: '4px',
                  letterSpacing: '0.04em',
                  pointerEvents: 'none'
                }
              }, '📖') : null,
              card.imageBase64
                ? h('img', { src: card.imageBase64, alt: card.name, style: { width: '100%', height: '60px', objectFit: 'cover', borderRadius: '4px', marginBottom: '4px' } })
                : h('div', { 'aria-hidden': 'true', style: { width: '100%', height: '60px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px', background: palette.surface, borderRadius: '4px', marginBottom: '4px' } },
                  isUnit ? '📖' : '🎴'),
              h('div', { style: { fontSize: '10px', fontWeight: 700, lineHeight: '1.2', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' } }, card.name),
              card.tier ? h('div', {
                style: { fontSize: '8px', color: picked ? palette.onAccent : palette.textMute, fontStyle: 'italic', marginTop: '2px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }
              }, card.tier) : null
            );
          })
        ),
      // Verb picker — only enabled when a card is picked
      pickedCard ? h('div', null,
        h('div', { style: { fontSize: '11px', color: palette.textMute, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '6px' } },
          'Spark'),
        h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '12px' } },
          SPARK_VERBS.map(function (v) {
            var picked = pickedVerb && pickedVerb.id === v.id;
            return h('button', {
            type: 'button',
              key: 'sv-' + v.id,
              className: 'ah-arcade-verb' + (picked ? ' is-active' : ''),
              onClick: function () { setPickedVerb(v); },
              title: v.hint,
              'aria-pressed': picked ? 'true' : 'false',
              style: {
                display: 'inline-flex', alignItems: 'center', gap: '6px',
                background: picked ? palette.accent : 'transparent',
                color: picked ? palette.onAccent : palette.text,
                border: '1.5px solid ' + (picked ? palette.accent : palette.border),
                borderRadius: '999px',
                padding: '5px 12px',
                fontSize: '12px',
                fontWeight: picked ? 700 : 500,
                cursor: 'pointer',
                fontFamily: 'inherit'
              }
            },
              h('span', { style: { fontSize: picked ? '15px' : '13px', lineHeight: 1, transition: 'font-size 140ms ease' } }, v.emoji),
              h('span', null, v.label)
            );
          })
        )
      ) : null,
      // Justification + submit — only when card + verb both picked
      pickedCard && pickedVerb ? h('div', null,
        h('label', {
          htmlFor: 'be-just',
          style: { display: 'block', fontSize: '11px', color: palette.textMute, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '6px' }
        }, 'Justification (1–3 sentences)'),
        h('textarea', {
          id: 'be-just',
          value: justification,
          onChange: function (e) { setJustification(e.target.value); },
          placeholder: 'How does your "' + pickedCard.name + '" ' + pickedVerb.label.toLowerCase() + ' the topic of "' + topic + '"?',
          rows: 3,
          'aria-label': 'Card-play justification',
          disabled: submitting,
          style: {
            width: '100%',
            padding: '10px 12px',
            background: palette.bg,
            border: '1px solid ' + palette.border,
            borderRadius: '8px',
            color: palette.text,
            fontSize: '13px',
            fontFamily: 'inherit',
            lineHeight: '1.5',
            resize: 'vertical',
            boxSizing: 'border-box',
            marginBottom: '8px'
          }
        }),
        // Phase 3b.voice — mic toolbar above the chars-counter row
        (function() {
          var prefs = (window.AlloFlowVoice && typeof window.AlloFlowVoice.loadPreference === 'function')
            ? window.AlloFlowVoice.loadPreference()
            : { engine: 'auto' };
          if (prefs.engine === 'off') return null;
          var resolved = resolveVoiceEngine();
          if (resolved === 'off') return null;
          var labelByEngine = {
            'whisper':   '🎙️ Voice (Whisper · on-device)',
            'gemini':    '🎙️ Voice (Gemini multimodal)',
            'webspeech': '🎙️ Voice (live)'
          };
          var idleLabel = labelByEngine[resolved] || '🎙️ Voice';
          var elapsedSec = Math.floor((voiceElapsed || 0) / 1000);
          var maxSec = 60;
          return h('div', {
            style: {
              display: 'flex', alignItems: 'center', gap: '8px',
              padding: '8px 10px',
              background: palette.bg,
              border: '1px solid ' + palette.border,
              borderRadius: '8px',
              marginBottom: '8px',
              flexWrap: 'wrap'
            }
          },
            // Primary mic button — toggles based on current voice mode
            voiceMode === 'idle' ? h('button', {
            type: 'button',
              onClick: startVoice,
              disabled: submitting,
              style: {
                background: 'transparent',
                color: palette.accent,
                border: '1.5px solid ' + palette.accent,
                borderRadius: '999px',
                padding: '6px 12px',
                fontSize: '12px',
                fontWeight: 600,
                cursor: submitting ? 'not-allowed' : 'pointer',
                fontFamily: 'inherit',
                opacity: submitting ? 0.5 : 1
              }
            }, idleLabel)
            : voiceMode === 'webspeech-live' ? h('button', {
            type: 'button',
              onClick: stopVoiceLive,
              'aria-label': 'Stop voice capture',
              style: {
                background: '#dc2626', color: '#fff',
                border: 'none', borderRadius: '999px',
                padding: '6px 14px', fontSize: '12px', fontWeight: 700,
                cursor: 'pointer', fontFamily: 'inherit',
                animation: 'ah-record-pulse 1.6s ease-in-out infinite'
              }
            }, '⏹ Stop · listening live')
            : voiceMode === 'recording' ? h('div', { style: { display: 'flex', gap: '6px', alignItems: 'center' } },
              h('button', {
            type: 'button',
                onClick: stopVoice,
                'aria-label': 'Stop and transcribe',
                style: {
                  background: '#dc2626', color: '#fff',
                  border: 'none', borderRadius: '999px',
                  padding: '6px 14px', fontSize: '12px', fontWeight: 700,
                  cursor: 'pointer', fontFamily: 'inherit',
                  animation: 'ah-record-pulse 1.6s ease-in-out infinite'
                }
              }, '⏹ Stop & transcribe'),
              h('button', {
            type: 'button',
                onClick: cancelVoice,
                'aria-label': 'Cancel recording',
                style: {
                  background: 'transparent', color: palette.textMute,
                  border: '1px solid ' + palette.border, borderRadius: '999px',
                  padding: '4px 10px', fontSize: '11px', fontWeight: 600,
                  cursor: 'pointer', fontFamily: 'inherit'
                }
              }, '✕ Cancel'),
              h('span', {
                'aria-live': 'polite',
                style: { fontSize: '11px', color: palette.textMute, fontVariantNumeric: 'tabular-nums', marginLeft: '4px' }
              }, elapsedSec + 's / ' + maxSec + 's')
            )
            : voiceMode === 'transcribing' ? h('span', {
              'aria-live': 'polite',
              style: { fontSize: '12px', color: palette.textDim, fontStyle: 'italic' }
            }, '✨ Transcribing…')
            : null,
            // Engine status hint — small, far-right, non-blocking
            voiceMode === 'idle' ? h('span', {
              style: { fontSize: '10px', color: palette.textMute, fontStyle: 'italic', marginLeft: 'auto' }
            },
              resolved === 'whisper' ? 'Audio stays on this device.'
              : resolved === 'gemini' ? 'Audio uploaded to Google.'
              : 'Speech routes through the browser.'
            ) : null,
            voiceError ? h('span', {
              role: 'alert',
              style: { fontSize: '11px', color: '#dc2626', fontStyle: 'italic', flexBasis: '100%' }
            }, voiceError) : null
          );
        })(),
        // Phase 3b.full.d — once-per-round in class mode. If the user
        // has already submitted this round, the Cast Spark button
        // becomes a "Spark cast — waiting for next round" indicator.
        (function () {
          var alreadyThisRound = isClassMode && classView && classView.hasSubmittedThisRound;
          var channelBlocked = isClassStudent && (bossIssue === 'rules' || bossIssue === 'transport');
          var disabled = submitting || voiceMode !== 'idle' || (justification || '').trim().length < 10 || alreadyThisRound || channelBlocked;
          return h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' } },
            h('div', { style: { fontSize: '10px', color: palette.textMute, fontVariantNumeric: 'tabular-nums' } },
              alreadyThisRound
                ? '✨ Spark cast this round — waiting for round ' + ((classView.currentRound || 1) + 1)
                : (justification || '').trim().length + ' chars'),
            h('button', {
            type: 'button',
              onClick: submitSpark,
              disabled: disabled,
              style: {
                background: disabled ? palette.surface : palette.accent,
                color: disabled ? palette.textMute : palette.onAccent,
                border: 'none', borderRadius: '8px',
                padding: '8px 18px', fontSize: '13px', fontWeight: 700,
                cursor: disabled ? 'not-allowed' : 'pointer',
                opacity: disabled ? 0.5 : 1,
                fontFamily: 'inherit'
              }
            },
              submitting ? 'Sparking…'
              : alreadyThisRound ? '✓ Cast'
              : '✨ Cast Spark')
          );
        })()
      ) : pickedCard ? h('p', { style: { fontSize: '11px', color: palette.textDim, fontStyle: 'italic' } },
        'Pick how you\'ll Spark this card.'
      ) : null
    );
  }

  // Runs last: when the registry already exists this fires synchronously, and
  // attachSharedHelpers publishes the verb lists, which must be initialized by then.
  waitForRegistry(function () {
    // Always attach shared helpers, even if this mode is already registered
    // (a hot-reload could leave the mode flag set but the helpers missing).
    attachSharedHelpers();
    if (window.AlloHavenArcade.isRegistered && window.AlloHavenArcade.isRegistered('boss-encounter')) {
      return;
    }
    register();
  });
})();
