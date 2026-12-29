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

  function languageTag(value) {
    var raw = cleanSingleLine(value, 80).replace(/_/g, '-');
    if (!raw) return '';
    if (!/^[a-z]{2,3}(-[a-z0-9]{2,8})*$/i.test(raw)) {
      try {
        if (!root || typeof root.getSpeechLangCode !== 'function') return '';
        raw = root.getSpeechLangCode(raw);
      } catch (_) { return ''; }
    }
    if (!raw || raw.length > 35) return '';
    try { return Intl.getCanonicalLocales(raw)[0]; } catch (_) { return ''; }
  }

  function textDirection(language) {
    return /^(ar|arc|he|iw|fa|prs|ur|ps|ckb|sd|ug|yi|dv|syr|nqo)(-|$)|-(Arab|Hebr|Thaa|Syrc)(-|$)/i.test(language) ? 'rtl' : 'ltr';
  }

  // The standalone student screen and printable files have no app translation loader.
  var studentCopy = {
    en: {
      both: 'Use your paper or connected device.', paper: 'Write your response on paper.', digital: 'Submit your response on your connected device.',
      packet: 'Student Lesson Packet', name: 'Name / Codename', sketch: 'Sketch or observation notes', term: 'Key term',
      read: 'Read aloud', stop: 'Stop', language: 'Lesson language', prompt: 'Write your ideas for',
      stage: 'Classroom screen', toolbar: 'Projector display controls', smaller: 'Decrease text size', larger: 'Increase text size',
      support: 'Language support', light: 'Light room', contrast: 'High contrast', dark: 'Dark room', fullscreen: 'Fullscreen', exit: 'Exit fullscreen',
      hide: 'Hide', controls: 'Controls', think: 'Think time', done: 'Time’s up',
      original: 'Original definition', suggestion: 'Class suggestion', definition: 'Class definition', response: 'Class response', example: 'Example',
      classroom: 'AlloFlow Classroom', wait: 'Waiting for the teacher to share the next screen.', pause: 'Eyes up front — listening together.',
    },
    es: {
      both: 'Usa papel o tu dispositivo conectado.', paper: 'Escribe tu respuesta en papel.', digital: 'Envía tu respuesta desde tu dispositivo conectado.',
      packet: 'Material de la lección', name: 'Nombre o seudónimo', sketch: 'Dibujo o notas de observación', term: 'Término clave',
      read: 'Leer en voz alta', stop: 'Detener', language: 'Idioma de la lección', prompt: 'Escribe tus ideas sobre',
      stage: 'Pantalla de clase', toolbar: 'Controles del proyector', smaller: 'Reducir el tamaño del texto', larger: 'Aumentar el tamaño del texto',
      support: 'Apoyo en otro idioma', light: 'Fondo claro', contrast: 'Contraste alto', dark: 'Fondo oscuro', fullscreen: 'Pantalla completa', exit: 'Salir de pantalla completa',
      hide: 'Ocultar', controls: 'Controles', think: 'Tiempo para pensar', done: 'Se acabó el tiempo',
      original: 'Definición original', suggestion: 'Sugerencia de la clase', definition: 'Definición de la clase', response: 'Respuesta de la clase', example: 'Ejemplo',
      classroom: 'Clase de AlloFlow', wait: 'Esperando a que el docente comparta la siguiente pantalla.', pause: 'Miremos al frente y escuchemos.',
    },
    ar: {
      both: 'استخدم الورقة أو جهازك المتصل.', paper: 'اكتب إجابتك على الورقة.', digital: 'أرسل إجابتك من جهازك المتصل.',
      packet: 'أوراق الدرس', name: 'الاسم أو الاسم المستعار', sketch: 'رسم أو ملاحظات', term: 'المصطلح الأساسي',
      read: 'قراءة بصوت عالٍ', stop: 'إيقاف', language: 'لغة الدرس', prompt: 'اكتب أفكارك عن',
      stage: 'شاشة الصف', toolbar: 'أدوات التحكم في العرض', smaller: 'تصغير النص', larger: 'تكبير النص',
      support: 'دعم لغوي', light: 'خلفية فاتحة', contrast: 'تباين عالٍ', dark: 'خلفية داكنة', fullscreen: 'ملء الشاشة', exit: 'الخروج من ملء الشاشة',
      hide: 'إخفاء', controls: 'أدوات التحكم', think: 'وقت للتفكير', done: 'انتهى الوقت',
      original: 'التعريف الأصلي', suggestion: 'اقتراح الصف', definition: 'تعريف الصف', response: 'إجابة الصف', example: 'مثال',
      classroom: 'صف AlloFlow', wait: 'في انتظار أن يعرض المعلم الشاشة التالية.', pause: 'لننظر إلى الأمام ونستمع معًا.',
    },
  };
  function lessonWords(language) {
    var code = String(language || '').toLowerCase().split('-')[0];
    return Object.prototype.hasOwnProperty.call(studentCopy, code) ? studentCopy[code] : studentCopy.en;
  }

  function normalizeBilingualDirections(list) {
    if (!Array.isArray(list)) return [];
    var out = [];
    var seen = Object.create(null);
    for (var i = 0; i < list.length && out.length < 20; i++) {
      var item = list[i];
      if (!item || typeof item !== 'object') continue;
      var lang = languageTag(item.lang);
      var text = str(item.text || '', 1200).trim();
      if (!lang || !text || seen[lang]) continue;
      seen[lang] = 1;
      out.push({
        lang: lang,
        label: cleanSingleLine(item.label || lang.toUpperCase(), 48),
        text: text,
        reviewed: item.reviewed === true,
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
      lessonLanguage: languageTag(src.lessonLanguage) || 'en',
      updatedAt: Number.isFinite(Number(src.updatedAt)) ? Number(src.updatedAt) : Date.now(),
      steps: steps,
    };
  }

  function createTeachingSequence(input) {
    return normalizeTeachingSequence(Object.assign({ revision: 1, updatedAt: Date.now() }, input || {}));
  }

  // The host supplies normalized student directions, never the composer draft or a whole pack.
  function createDirectionsSequence(seed) {
    var data = seed && seed.directions;
    if (!data || typeof data.body !== 'string' || !data.body.trim()) return null;
    var title = cleanSingleLine(seed.title || 'Lesson Directions', 120);
    var paragraphs = [data.body.replace(/^\*\*Due:\*\*/i, 'Due:').trim()];
    var board = data.choiceBoard;
    if (board && board.enabled && Array.isArray(board.choices)) {
      var options = board.choices.filter(function (item) { return item && typeof item.label === 'string' && item.label.trim(); });
      if (options.length >= 2) {
        var prompt = cleanSingleLine(board.prompt || board.title);
        var choiceLines = options.map(function (option) {
          var description = cleanSingleLine(option.description);
          return '• ' + cleanSingleLine(option.label, 120) + (description ? ' — ' + description : '');
        });
        paragraphs.push([prompt].concat(choiceLines).filter(Boolean).join('\n'));
      }
    }
    (Array.isArray(data.objectives) ? data.objectives : []).forEach(function (goal) {
      if (!goal || typeof goal.label !== 'string' || !goal.label.trim()) return;
      var label = goal.label.trim();
      if (!paragraphs.some(function (part) { return part.split('\n').includes(label); })) paragraphs.push(label);
    });
    var text = paragraphs.join('\n\n');
    var steps = [];
    // Split at paragraphs, lines or words so the normal 1,200-character prompt cap
    // cannot silently discard later choices or directions.
    while (text && steps.length < 60) {
      var end = text.length;
      if (end > 1200) {
        end = text.lastIndexOf('\n', 1200);
        if (end < 600) end = text.lastIndexOf(' ', 1200);
        if (end < 600) end = /[\uD800-\uDBFF]/.test(text[1199]) ? 1199 : 1200;
      }
      var part = text.slice(0, end).trim();
      text = text.slice(end).trim();
      steps.push({
        stepId: 'directions-' + (steps.length + 1), title: title,
        resourceId: seed.resourceId || '', resourceType: seed.resourceId ? 'directions' : '',
        resourceFingerprint: seed.resourceFingerprint || '',
        publicPrompt: part, paper: { prompt: part, includeDiagramSpace: true },
      });
    }
    if (text) return null;
    return createTeachingSequence({
      id: seed.id, title: seed.title || title, updatedAt: seed.updatedAt, lessonLanguage: seed.lessonLanguage, steps: steps,
    });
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

  // Keep the original on-device library readable. A title is never an identity.
  function createSequenceLibrary(options) {
    var key = 'alloflow_teaching_sequences_v1';
    var env = options || root;
    function read() {
      var raw = env.localStorage.getItem(key);
      var book = raw === null ? {} : JSON.parse(raw);
      if (!book || typeof book !== 'object' || Array.isArray(book)) throw new Error('Invalid lesson library');
      return book;
    }
    function entry(book, id) {
      if (!Object.prototype.hasOwnProperty.call(book, id)) return null;
      var row = book[id];
      if (!row || row.id !== id || !Array.isArray(row.steps) || row.schemaVersion > SCHEMA_VERSION ||
          !/^[A-Za-z0-9_-]{1,64}$/.test(id) || id === '__proto__' || id === 'prototype' || id === 'constructor') return null;
      return sanitizeSequenceForStorage(row);
    }
    function snapshot() {
      try {
        var book = read();
        var lessons = Object.keys(book).map(function (id) { return entry(book, id); }).filter(Boolean);
        lessons.sort(function (a, b) { return b.updatedAt - a.updatedAt; });
        return { lessons: lessons, available: true };
      } catch (_) { return { lessons: [], available: false }; }
    }
    function save(sequence, base, stillOpen) {
      var lesson = sanitizeSequenceForStorage(sequence);
      function write() {
        // A queued device lock may arrive after the teacher explicitly left
        // the draft. Never write that discarded version in the background.
        if (stillOpen && !stillOpen()) return { status: 'cancelled' };
        var book = read();
        var id = lesson.id;
        var current = entry(book, id);
        // Compare the actual base, including same-revision edits and a deletion in another tab.
        if (id === '__proto__' || id === 'constructor' || id === 'prototype' ||
            (!current && Object.prototype.hasOwnProperty.call(book, id)) ||
            JSON.stringify(current) !== JSON.stringify(base || null)) {
          return { status: 'conflict', current: current };
        }
        book[id] = lesson;
        env.localStorage.setItem(key, JSON.stringify(book));
        var stored = entry(read(), id);
        if (!stored) return { status: 'error' };
        return JSON.stringify(stored) === JSON.stringify(lesson)
          ? { status: 'saved', current: stored } : { status: 'conflict', current: stored };
      }
      function unavailable() { return { status: 'error' }; }
      try {
        var locks = env.navigator && env.navigator.locks;
        // The entire map shares one storage key, including edits to different lessons.
        var result = locks && typeof locks.request === 'function' ? locks.request(key, write) : write();
        return Promise.resolve(result).catch(unavailable);
      } catch (_) { return Promise.resolve(unavailable()); }
    }
    return { key: key, snapshot: snapshot, save: save };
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
    var wanted = languageTag(learnerSupportLang);
    if (!wanted) return null;
    var dirs = step.supports.bilingualDirections;
    for (var i = 0; i < dirs.length; i++) {
      if (dirs[i].reviewed && dirs[i].lang === wanted) {
        return { lang: dirs[i].lang, label: dirs[i].label, text: dirs[i].text, isFallback: false };
      }
    }
    return null;
  }

  function buildWaitingStagePayload(sequenceTitle, message, lessonLanguage) {
    var language = languageTag(lessonLanguage) || 'en';
    var words = lessonWords(language);
    return Object.freeze({
      schemaVersion: SCHEMA_VERSION,
      kind: 'waiting',
      lessonLanguage: words === studentCopy.en ? 'en' : language,
      sequenceTitle: cleanSingleLine(sequenceTitle || words.classroom, 140),
      stepId: '',
      stepNumber: 0,
      stepTotal: 0,
      stepTitle: '',
      prompt: cleanSingleLine(message || words.wait, 240),
      supportDirection: null,
      availableSupports: Object.freeze([]),
      publicMedia: null,
      targetTerm: '',
      revealedExamples: Object.freeze([]),
      compareOriginal: null,
      publishedDraft: null,
      stageCountdown: null,
      participationHint: '',
    });
  }

  function isSafeMediaSrc(url) {
    var s = String(url || '').trim();
    return /^data:image\/(?:png|jpeg|jpg|webp|gif|svg\+xml);base64,/i.test(s) || /^https:\/\//i.test(s) || /^\.?\/[A-Za-z0-9._\/-]+$/.test(s);
  }

  function extractStudentSafeMedia(resource, targetTerm) {
    if (!resource || typeof resource !== 'object' || !resource.data || typeof resource.data !== 'object') return null;
    var d = resource.data;
    var candidate = null;
    if (Array.isArray(d.panels) && d.panels.length) {
      for (var i = 0; i < d.panels.length; i++) {
        if (d.panels[i] && isSafeMediaSrc(d.panels[i].imageUrl || d.panels[i].src)) {
          candidate = { src: d.panels[i].imageUrl || d.panels[i].src, alt: d.panels[i].altText || d.panels[i].alt || d.panels[i].caption || resource.title || 'Lesson visual', caption: d.panels[i].caption || '' };
          break;
        }
      }
    }
    if (!candidate && Array.isArray(d.images) && d.images.length) {
      for (var j = 0; j < d.images.length; j++) {
        var img = d.images[j];
        if (img && isSafeMediaSrc(img.imageUrl || img.url || img.src)) {
          candidate = { src: img.imageUrl || img.url || img.src, alt: img.altText || img.alt || img.caption || resource.title || 'Lesson visual', caption: img.caption || '' };
          break;
        }
      }
    }
    if (!candidate && isSafeMediaSrc(d.imageUrl || d.src)) {
      candidate = { src: d.imageUrl || d.src, alt: d.altText || d.alt || resource.title || 'Lesson visual', caption: d.caption || '' };
    }
    if (!candidate && resource.type === 'glossary') {
      var terms = Array.isArray(d.terms) ? d.terms : (Array.isArray(d.glossary) ? d.glossary : (Array.isArray(d.items) ? d.items : []));
      var wanted = String(targetTerm || '').trim().toLowerCase();
      for (var tIdx = 0; tIdx < terms.length; tIdx++) {
        var entry = terms[tIdx];
        if (!entry || !isSafeMediaSrc(entry.imageUrl || entry.img)) continue;
        var entryTerm = String(entry.term || entry.word || '').trim();
        if (!wanted || entryTerm.toLowerCase() === wanted) {
          // Strictly omit definition so glossary images never spoil a prediction step!
          candidate = { src: entry.imageUrl || entry.img, alt: entry.altText || entryTerm || 'Vocabulary visual', caption: entryTerm };
          break;
        }
      }
    }
    if (!candidate) return null;
    return Object.freeze({
      kind: 'image',
      src: String(candidate.src).trim(),
      alt: cleanSingleLine(candidate.alt || 'Lesson visual', 240),
      caption: cleanSingleLine(candidate.caption || '', 240),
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
              id: 'ex-' + (i + 1),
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
          example: pub.publishedDraftExample ? str(pub.publishedDraftExample, 400).trim() : '',
        })
      : null;

    var copy = lessonWords(seq.lessonLanguage);
    var hint = step.activity.allowPaper
      ? (step.activity.allowDigital ? copy.both : copy.paper)
      : (step.activity.allowDigital ? copy.digital : '');

    var availableSupports = (step.supports && Array.isArray(step.supports.bilingualDirections))
      ? step.supports.bilingualDirections
          .filter(function (d) { return d && d.reviewed && d.lang && d.text; })
          .map(function (d) { return Object.freeze({ lang: d.lang, label: d.label, text: d.text }); })
      : [];

    var resolvedMedia = step.publicMedia;
    if (!resolvedMedia && o.resolvedMedia && typeof o.resolvedMedia === 'object' && o.resolvedMedia.kind === 'image' && isSafeMediaSrc(o.resolvedMedia.src)) {
      resolvedMedia = Object.freeze({
        kind: 'image',
        src: String(o.resolvedMedia.src).trim(),
        alt: cleanSingleLine(o.resolvedMedia.alt || 'Lesson visual', 240),
        caption: cleanSingleLine(o.resolvedMedia.caption || '', 240),
      });
    }

    var stageCountdown = null;
    if (o.stageCountdown && typeof o.stageCountdown === 'object' && Number.isFinite(Number(o.stageCountdown.endsAt)) && Number(o.stageCountdown.endsAt) > 0) {
      stageCountdown = Object.freeze({
        endsAt: Math.floor(Number(o.stageCountdown.endsAt)),
        totalSeconds: Math.max(10, Math.min(3600, Math.floor(Number(o.stageCountdown.totalSeconds) || 60))),
        label: cleanSingleLine(o.stageCountdown.label || copy.think, 60),
      });
    }

    return Object.freeze({
      schemaVersion: SCHEMA_VERSION,
      kind: 'stage',
      lessonLanguage: seq.lessonLanguage,
      sequenceTitle: seq.title,
      stepId: step.stepId,
      stepNumber: resolved.index + 1,
      stepTotal: resolved.total,
      stepTitle: step.title,
      prompt: step.publicPrompt,
      supportDirection: resolveSupportDirection(step, o.learnerSupportLang),
      availableSupports: Object.freeze(availableSupports),
      publicMedia: resolvedMedia,
      targetTerm: step.activity.targetTerm,
      revealedExamples: Object.freeze(revealed),
      compareOriginal: compareOriginal,
      publishedDraft: publishedDraft,
      stageCountdown: stageCountdown,
      participationHint: hint,
    });
  }

  function renderPublicStageHtml(payload) {
    var p = payload && typeof payload === 'object' ? payload : buildWaitingStagePayload();
    if (p.kind === 'waiting') {
      return (
        '<section data-public-stage="waiting" aria-live="polite" style="font-family:system-ui,-apple-system,sans-serif;max-width:56rem;margin:0 auto;padding:3rem 2rem;text-align:center;color:#0f172a;background:#f8fafc;border-radius:1rem;border:1px solid #cbd5e1;">' +
          '<p dir="auto" style="overflow-wrap:anywhere;font-size:0.9rem;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;color:#475569;margin:0 0 1rem;">' + escapeHtml(p.sequenceTitle) + '</p>' +
          '<h1 dir="auto" style="overflow-wrap:anywhere;font-size:1.75rem;font-weight:900;margin:0;color:#1e293b;">' + escapeHtml(p.prompt) + '</h1>' +
        '</section>'
      );
    }
    var parts = [];
    var language = languageTag(p.lessonLanguage) || 'en';
    var words = lessonWords(language);
    parts.push('<section data-public-stage="live" data-step-id="' + escapeHtml(p.stepId) + '" lang="' + escapeHtml(language) + '" dir="' + textDirection(language) + '" aria-live="polite" style="font-family:system-ui,-apple-system,sans-serif;max-width:60rem;margin:0 auto;padding:2.5rem 2rem;color:#0f172a;background:#ffffff;border-radius:1rem;border:1px solid #cbd5e1;">');
    parts.push('<header style="text-align:center;margin-bottom:1.5rem;">');
    parts.push('<p dir="auto" style="overflow-wrap:anywhere;font-size:0.85rem;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;color:#3730a3;margin:0 0 0.4rem;">' + escapeHtml(p.sequenceTitle) + (p.stepTotal ? ' · <bdi dir="ltr" style="white-space:nowrap;">' + escapeHtml(p.stepNumber + ' / ' + p.stepTotal) + '</bdi>' : '') + '</p>');
    parts.push('<h1 dir="auto" style="overflow-wrap:anywhere;font-size:2rem;font-weight:900;margin:0;color:#0f172a;">' + escapeHtml(p.stepTitle) + '</h1>');
    if (p.stageCountdown && Number.isFinite(p.stageCountdown.endsAt)) {
      var remSecs = Math.max(0, Math.ceil((p.stageCountdown.endsAt - Date.now()) / 1000));
      var remM = Math.floor(remSecs / 60);
      var remS = remSecs % 60;
      var remTxt = (remM < 10 ? '0' : '') + remM + ':' + (remS < 10 ? '0' : '') + remS;
      parts.push('<div data-stage-countdown="true" data-stage-countdown-ends="' + escapeHtml(p.stageCountdown.endsAt) + '" data-stage-countdown-total="' + escapeHtml(p.stageCountdown.totalSeconds) + '" style="display:inline-flex;align-items:center;gap:0.5rem;margin-top:0.75rem;padding:0.35rem 0.9rem;border-radius:999px;background:#eef2ff;border:2px solid #818cf8;color:#312e81;font-size:1rem;font-weight:800;font-variant-numeric:tabular-nums;"><span aria-hidden="true">⏳</span><span data-stage-countdown-clock="true">' + escapeHtml(remTxt) + '</span><span>· ' + escapeHtml(p.stageCountdown.label || words.think) + '</span></div>');
    }
    parts.push('</header>');

    if (p.publicMedia && p.publicMedia.kind === 'image') {
      parts.push('<figure style="margin:0 0 1.5rem;text-align:center;">');
      parts.push('<img src="' + escapeHtml(p.publicMedia.src) + '" alt="' + escapeHtml(p.publicMedia.alt) + '" style="max-width:100%;max-height:24rem;border-radius:0.75rem;border:1px solid #e2e8f0;" />');
      if (p.publicMedia.caption) parts.push('<figcaption dir="auto" style="overflow-wrap:anywhere;margin-top:0.5rem;font-size:0.95rem;color:#475569;">' + escapeHtml(p.publicMedia.caption) + '</figcaption>');
      parts.push('</figure>');
    } else if (p.publicMedia && p.publicMedia.kind === 'text') {
      parts.push('<div dir="auto" style="white-space:pre-line;overflow-wrap:anywhere;margin:0 0 1.5rem;padding:1.25rem;border-radius:0.75rem;background:#f8fafc;border:1px solid #e2e8f0;font-size:1.15rem;line-height:1.6;">' + escapeHtml(p.publicMedia.text) + '</div>');
    }

    if (p.prompt) {
      parts.push('<p dir="auto" style="white-space:pre-line;overflow-wrap:anywhere;font-size:1.35rem;font-weight:700;text-align:center;line-height:1.5;margin:0 0 1rem;color:#1e293b;">' + escapeHtml(p.prompt) + '</p>');
    }
    if (p.supportDirection && p.supportDirection.text) {
      parts.push('<p data-public-support-lang="' + escapeHtml(p.supportDirection.lang) + '" dir="auto" lang="' + escapeHtml(p.supportDirection.lang) + '" style="white-space:pre-line;overflow-wrap:anywhere;font-size:1.1rem;text-align:center;line-height:1.5;margin:0 0 1.25rem;padding:0.75rem 1rem;border-radius:0.75rem;background:#eef2ff;color:#312e81;"><strong>' + escapeHtml(p.supportDirection.label) + ':</strong> <bdi>' + escapeHtml(p.supportDirection.text) + '</bdi></p>');
    }

    if (p.compareOriginal || (p.revealedExamples && p.revealedExamples.length)) {
      parts.push('<div data-public-compare="true" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr));gap:1rem;margin:1.5rem 0;">');
      if (p.compareOriginal) {
        parts.push('<div style="padding:1rem 1.25rem;border-radius:0.75rem;background:#f8fafc;border:2px solid #cbd5e1;"><div style="font-size:0.8rem;font-weight:800;text-transform:uppercase;color:#475569;margin-bottom:0.4rem;">' + escapeHtml(words.original) + '</div><div dir="auto" style="font-size:1.15rem;line-height:1.5;white-space:pre-line;overflow-wrap:anywhere;">' + escapeHtml(p.compareOriginal.definition) + '</div></div>');
      }
      for (var i = 0; i < p.revealedExamples.length; i++) {
        var ex = p.revealedExamples[i];
        parts.push('<div style="padding:1rem 1.25rem;border-radius:0.75rem;background:#f0fdf4;border:2px solid #86efac;"><div style="font-size:0.8rem;font-weight:800;text-transform:uppercase;color:#166534;margin-bottom:0.4rem;">' + escapeHtml(ex.label) + '</div><div dir="auto" style="font-size:1.15rem;line-height:1.5;white-space:pre-line;overflow-wrap:anywhere;">' + escapeHtml(ex.text) + '</div></div>');
      }
      parts.push('</div>');
    }

    if (p.publishedDraft) {
      parts.push(
        '<div data-public-draft="true" style="margin:1.5rem 0;padding:1.25rem;border-radius:0.75rem;background:#eef2ff;border:2px solid #6366f1;">' +
          '<div style="font-size:0.8rem;font-weight:800;text-transform:uppercase;color:#3730a3;margin-bottom:0.4rem;">' + (p.publishedDraft.term ? escapeHtml(words.definition) + ' — ' + escapeHtml(p.publishedDraft.term) : escapeHtml(words.response)) + '</div>' +
          '<div dir="auto" style="white-space:pre-line;overflow-wrap:anywhere;font-size:1.25rem;font-weight:700;line-height:1.5;">' + escapeHtml(p.publishedDraft.definition) + '</div>' +
          (p.publishedDraft.example ? '<div data-public-draft-example="true" style="margin-top:0.5rem;font-size:1.05rem;font-style:italic;color:#312e81;">' + escapeHtml(words.example) + ': <bdi style="white-space:pre-line;overflow-wrap:anywhere;">' + escapeHtml(p.publishedDraft.example) + '</bdi></div>' : '') +
        '</div>'
      );
    }

    if (p.participationHint) {
      parts.push('<p dir="auto" lang="' + (lessonWords(language) === studentCopy.en ? 'en' : escapeHtml(language)) + '" style="overflow-wrap:anywhere;text-align:center;font-size:0.95rem;color:#475569;margin:1.5rem 0 0;">' + escapeHtml(p.participationHint) + '</p>');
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
      var safe = (payload && payload.kind === 'stage') ? payload : buildWaitingStagePayload(
        payload && payload.sequenceTitle, payload && payload.kind === 'waiting' ? payload.prompt : '',
        payload && payload.kind === 'waiting' ? payload.lessonLanguage : ''
      );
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
      resetToWaiting: function (title, msg, lang) { return send(buildWaitingStagePayload(title || opts.sequenceTitle, msg, lang || lastPayload.lessonLanguage)); },
      getLastPayload: function () { return lastPayload; },
      close: function () {
        send(buildWaitingStagePayload(opts.sequenceTitle, '', lastPayload.lessonLanguage));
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
      redactedText: str(src.redactedText == null ? rawText : src.redactedText, 600).trim(),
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
        // An explicitly blank edit withdraws this suggestion. Falling back to
        // its previous wording could expose the very text the teacher erased.
        return Object.assign({}, item, { redactedText: updatedText, status: updatedText ? 'revealed' : 'private' });
      }
      if (action === 'keep-private') {
        return Object.assign({}, item, { redactedText: updatedText, status: 'private' });
      }
      if (action === 'use-as-starting-point') {
        if (updatedText) nextDraft = updatedText;
        // A private draft edit cannot silently change an approved example.
        return item.status === 'revealed' ? item : Object.assign({}, item, { redactedText: updatedText });
      }
      if (action === 'redact') {
        return Object.assign({}, item, { redactedText: updatedText, status: 'private' });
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

  function publishWorkingDraft(session, exampleText) {
    var clean = str(session && session.workingDraft || '', 1000).trim();
    if (!clean) return session;
    return Object.assign({}, session, {
      draftPublished: true,
      publishedDraftText: clean,
      publishedDraftExample: exampleText ? str(exampleText, 400).trim() : '',
    });
  }

  function toPublishedStageState(session, lessonLanguage) {
    var s = session && typeof session === 'object' ? session : createCurationSession();
    var visible = (s.suggestions || []).filter(function (item) { return item && item.status === 'revealed' && item.redactedText; });
    var revealed = visible.map(function (item, idx) {
      return {
        id: 'ex-' + (idx + 1),
        label: lessonWords(lessonLanguage).suggestion + (visible.length > 1 ? ' ' + (idx + 1) : ''),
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
      publishedDraftExample: s.draftPublished ? (s.publishedDraftExample || '') : '',
    };
  }

  // ── 6. Reversible Class Glossary Version (preserves original & config) ─────

  function buildClassGlossaryVersion(options) {
    var o = options && typeof options === 'object' ? options : {};
    var orig = o.originalResource && typeof o.originalResource === 'object' ? o.originalResource : null;
    var existing = o.existingClassVersion && typeof o.existingClassVersion === 'object' ? o.existingClassVersion : null;
    var baseRes = existing || orig;
    var term = cleanSingleLine(o.targetTerm || '', 120);
    var def = str(o.approvedDefinition || '', 1200).trim();
    if (!term || !def) {
      throw new Error('buildClassGlossaryVersion requires both targetTerm and approvedDefinition.');
    }
    var suffix = cleanSingleLine(o.classVersionLabel || 'Class version', 48);
    var origTitle = cleanSingleLine((baseRes && (baseRes.title || baseRes.name)) || 'Glossary', 120);
    var nextTitle = origTitle.indexOf(suffix) >= 0 ? origTitle : (origTitle + ' · ' + suffix);

    // Deep-clone glossary terms without mutating originalResource or existingClassVersion.
    var origData = baseRes && baseRes.data && typeof baseRes.data === 'object' ? JSON.parse(JSON.stringify(baseRes.data)) : {};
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
    var preservedConfig = baseRes && baseRes.config && typeof baseRes.config === 'object'
      ? JSON.parse(JSON.stringify(baseRes.config))
      : {};
    var authoredCount = updatedTerms.filter(function (entry) { return entry && entry.classAuthored; }).length;

    return {
      id: existing && existing.id ? String(existing.id) : safeId('glossary-class'),
      type: 'glossary',
      title: nextTitle,
      data: origData,
      config: preservedConfig,
      parentResourceId: (existing && existing.parentResourceId) ? String(existing.parentResourceId) : (orig && orig.id ? String(orig.id) : null),
      isClassVersion: true,
      classAuthoredCount: authoredCount,
      classVersionAt: Date.now(),
      timestamp: Date.now(),
    };
  }

  // ── 7. Non-spoiling printable Contribution Worksheet ───────────────────────

  function renderContributionWorksheetHtml(options) {
    var o = options && typeof options === 'object' ? options : {};
    var seq = normalizeTeachingSequence(o.sequence || {});
    var words = lessonWords(seq.lessonLanguage);
    var resolved = resolveStepById(seq, o.step && (o.step.stepId || o.step));
    var step = resolved.step;
    if (!step) return '';
    var support = resolveSupportDirection(step, o.supportLang);
    var prompt = (step.paper && step.paper.prompt) || step.publicPrompt || (words.prompt + ' ' + step.title + '.');
    var lineCount = (step.paper && step.paper.responseLines) || 5;
    var linesHtml = '';
    for (var i = 0; i < lineCount; i++) {
      linesHtml += '<div style="height:2.1rem;border-bottom:1px solid #94a3b8;"></div>';
    }
    return (
      '<!DOCTYPE html><html lang="' + escapeHtml(seq.lessonLanguage) + '" dir="' + textDirection(seq.lessonLanguage) + '"><head><meta charset="utf-8" />' +
      '<title>' + escapeHtml(seq.title + ' — ' + step.title) + '</title></head>' +
      '<body style="font-family:system-ui,-apple-system,sans-serif;max-width:46rem;margin:2rem auto;padding:0 1.5rem;color:#0f172a;">' +
        '<header style="display:flex;justify-content:space-between;align-items:baseline;border-bottom:2px solid #0f172a;padding-bottom:0.5rem;margin-bottom:1.25rem;">' +
          '<div><div dir="auto" style="overflow-wrap:anywhere;font-size:0.8rem;font-weight:800;text-transform:uppercase;letter-spacing:0.06em;color:#475569;">' + escapeHtml(seq.title) + '</div>' +
          '<h1 dir="auto" style="overflow-wrap:anywhere;font-size:1.4rem;margin:0.2rem 0 0;">' + escapeHtml(step.title) + '</h1></div>' +
          '<div style="font-size:0.9rem;">' + words.name + ': _______________________</div>' +
        '</header>' +
        (step.activity.targetTerm ? '<p style="font-size:1.15rem;font-weight:800;margin:0 0 0.75rem;">' + words.term + ': ' + escapeHtml(step.activity.targetTerm) + '</p>' : '') +
        '<p dir="auto" style="white-space:pre-line;overflow-wrap:anywhere;font-size:1.1rem;line-height:1.5;margin:0 0 0.75rem;">' + escapeHtml(prompt) + '</p>' +
        (support ? '<p dir="auto" lang="' + escapeHtml(support.lang) + '" style="white-space:pre-line;overflow-wrap:anywhere;font-size:1rem;line-height:1.5;margin:0 0 1rem;padding:0.6rem 0.85rem;background:#f1f5f9;border-inline-start:4px solid #4f46e5;"><strong>' + escapeHtml(support.label) + ':</strong> <bdi>' + escapeHtml(support.text) + '</bdi></p>' : '') +
        (step.paper && step.paper.includeDiagramSpace ? '<div style="height:10rem;border:1.5px dashed #94a3b8;border-radius:0.5rem;margin:0 0 1.25rem;padding:0.5rem;font-size:0.85rem;color:#64748b;">' + words.sketch + '</div>' : '') +
        '<div data-contribution-lines="true" style="margin-top:0.5rem;">' + linesHtml + '</div>' +
      '</body></html>'
    );
  }

  function renderFullSequenceWorksheetHtml(options) {
    var o = options && typeof options === 'object' ? options : {};
    var seq = normalizeTeachingSequence(o.sequence || {});
    var words = lessonWords(seq.lessonLanguage);
    var sectionsHtml = seq.steps.map(function (step, idx) {
      var support = resolveSupportDirection(step, o.supportLang);
      var prompt = (step.paper && step.paper.prompt) || step.publicPrompt || (words.prompt + ' ' + step.title + '.');
      var lineCount = (step.paper && step.paper.responseLines) || 5;
      var linesHtml = '';
      for (var i = 0; i < lineCount; i++) {
        linesHtml += '<div style="height:2rem;border-bottom:1px solid #94a3b8;"></div>';
      }
      return (
        '<section data-full-packet-step="' + escapeHtml(step.stepId) + '" style="margin-bottom:1.5rem;padding:1rem 1.15rem;border:1px solid #cbd5e1;border-radius:0.6rem;page-break-inside:avoid;">' +
          '<h2 dir="auto" style="overflow-wrap:anywhere;font-size:1.15rem;margin:0 0 0.45rem;color:#0f172a;">' + (idx + 1) + '. ' + escapeHtml(step.title) + '</h2>' +
          (step.activity && step.activity.targetTerm ? '<p style="font-size:1rem;font-weight:800;margin:0 0 0.45rem;">' + words.term + ': ' + escapeHtml(step.activity.targetTerm) + '</p>' : '') +
          '<p dir="auto" style="white-space:pre-line;overflow-wrap:anywhere;font-size:1rem;line-height:1.5;margin:0 0 0.55rem;">' + escapeHtml(prompt) + '</p>' +
          (support ? '<p dir="auto" lang="' + escapeHtml(support.lang) + '" style="white-space:pre-line;overflow-wrap:anywhere;font-size:0.95rem;line-height:1.45;margin:0 0 0.7rem;padding:0.5rem 0.75rem;background:#f1f5f9;border-inline-start:4px solid #4f46e5;"><strong>' + escapeHtml(support.label) + ':</strong> <bdi>' + escapeHtml(support.text) + '</bdi></p>' : '') +
          (step.paper && step.paper.includeDiagramSpace ? '<div style="height:8.5rem;border:1.5px dashed #94a3b8;border-radius:0.5rem;margin:0 0 0.9rem;padding:0.45rem;font-size:0.82rem;color:#64748b;">' + words.sketch + '</div>' : '') +
          '<div data-contribution-lines="true">' + linesHtml + '</div>' +
        '</section>'
      );
    }).join('');
    return (
      '<!DOCTYPE html><html lang="' + escapeHtml(seq.lessonLanguage) + '" dir="' + textDirection(seq.lessonLanguage) + '"><head><meta charset="utf-8" />' +
      '<title>' + escapeHtml(seq.title + ' — ' + words.packet) + '</title></head>' +
      '<body style="font-family:system-ui,-apple-system,sans-serif;max-width:46rem;margin:1.75rem auto;padding:0 1.25rem;color:#0f172a;">' +
        '<header style="display:flex;justify-content:space-between;align-items:baseline;border-bottom:2px solid #0f172a;padding-bottom:0.5rem;margin-bottom:1.25rem;">' +
          '<div><div style="font-size:0.8rem;font-weight:800;text-transform:uppercase;letter-spacing:0.06em;color:#475569;">' + words.packet + '</div>' +
          '<h1 dir="auto" style="overflow-wrap:anywhere;font-size:1.4rem;margin:0.2rem 0 0;">' + escapeHtml(seq.title) + '</h1></div>' +
          '<div style="font-size:0.9rem;">' + words.name + ': _______________________</div>' +
        '</header>' +
        sectionsHtml +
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
      if (cue.say) cueRows += '<p style="margin:0.25rem 0;"><strong>Say:</strong> <bdi style="white-space:pre-line;overflow-wrap:anywhere;">' + escapeHtml(cue.say) + '</bdi></p>';
      if (cue.lookFor) cueRows += '<p style="margin:0.25rem 0;"><strong>Look for:</strong> <bdi style="white-space:pre-line;overflow-wrap:anywhere;">' + escapeHtml(cue.lookFor) + '</bdi></p>';
      if (cue.nextMove) cueRows += '<p style="margin:0.25rem 0;"><strong>Next move:</strong> <bdi style="white-space:pre-line;overflow-wrap:anywhere;">' + escapeHtml(cue.nextMove) + '</bdi></p>';
      if (cue.transcript) cueRows += '<p style="margin:0.25rem 0;"><strong>Voice cue transcript:</strong> <bdi style="white-space:pre-line;overflow-wrap:anywhere;">' + escapeHtml(cue.transcript) + '</bdi></p>';
      var supportsHtml = supports.length
        ? '<div style="margin-top:0.4rem;padding-top:0.35rem;border-top:1px dashed #cbd5e1;font-size:0.85rem;"><strong>Reviewed bilingual supports:</strong> ' +
            supports.map(function (s) { return escapeHtml((s.label || s.lang || '') + ': ' + (s.text || '')); }).join(' · ') +
          '</div>'
        : '';
      return (
        '<section data-cue-sheet-step="' + escapeHtml(step.stepId) + '" style="border:1px solid #cbd5e1;border-radius:0.5rem;padding:0.75rem 1rem;margin-bottom:0.75rem;page-break-inside:avoid;">' +
          '<div style="display:flex;justify-content:space-between;align-items:baseline;gap:0.5rem;">' +
            '<h2 dir="auto" style="overflow-wrap:anywhere;font-size:1.05rem;margin:0;">' + (idx + 1) + '. ' + escapeHtml(step.title) + '</h2>' +
            '<span style="font-size:0.75rem;font-weight:700;text-transform:uppercase;color:#475569;">' + escapeHtml((step.activity && step.activity.kind) || 'observe') + '</span>' +
          '</div>' +
          (step.publicPrompt ? '<p style="margin:0.35rem 0;color:#1e293b;"><strong>Student prompt:</strong> <bdi style="white-space:pre-line;overflow-wrap:anywhere;">' + escapeHtml(step.publicPrompt) + '</bdi></p>' : '') +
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
          '<h1 dir="auto" style="overflow-wrap:anywhere;font-size:1.35rem;margin:0;">' + escapeHtml(seq.title) + '</h1>' +
          '<div style="font-size:0.85rem;color:#475569;margin-top:0.2rem;">' + seq.steps.length + ' teaching step' + (seq.steps.length === 1 ? '' : 's') + ' · Clipboard cue sheet</div>' +
        '</header>' +
        stepsHtml +
      '</body></html>'
    );
  }

  function renderClassGlossaryHandoutHtml(glossary) {
    var g = glossary && typeof glossary === 'object' ? glossary : {};
    var title = cleanSingleLine(g.title || 'Class Glossary', 140);
    var lang = cleanSingleLine((g.config && g.config.language) || 'en', 24);
    var d = g.data && typeof g.data === 'object' ? g.data : {};
    var terms = Array.isArray(d.terms) ? d.terms : (Array.isArray(d.glossary) ? d.glossary : (Array.isArray(d.items) ? d.items : []));
    var rowsHtml = terms.map(function (entry) {
      if (!entry || typeof entry !== 'object') return '';
      var tName = cleanSingleLine(entry.term || entry.word || '', 120);
      var def = str(entry.definition || '', 1200).trim();
      if (!tName && !def) return '';
      var ex = entry.example ? str(entry.example, 400).trim() : '';
      return (
        '<article data-class-glossary-term="' + escapeHtml(tName) + '" style="border:1px solid #cbd5e1;border-radius:0.5rem;padding:0.75rem 1rem;margin-bottom:0.75rem;page-break-inside:avoid;">' +
          '<div style="display:flex;justify-content:space-between;align-items:baseline;gap:0.5rem;">' +
            '<h2 style="font-size:1.1rem;margin:0;color:#0f172a;">' + escapeHtml(tName) + '</h2>' +
            (entry.classAuthored ? '<span style="font-size:0.72rem;font-weight:800;padding:0.15rem 0.5rem;border-radius:999px;background:#dcfce7;color:#166534;">★ Class definition</span>' : '') +
          '</div>' +
          '<p style="margin:0.35rem 0 0;font-size:1rem;line-height:1.5;color:#1e293b;">' + escapeHtml(def) + '</p>' +
          (ex ? '<p style="margin:0.35rem 0 0;font-size:0.9rem;color:#475569;font-style:italic;">Example: ' + escapeHtml(ex) + '</p>' : '') +
        '</article>'
      );
    }).join('');
    return (
      '<!DOCTYPE html><html lang="' + escapeHtml(lang) + '"><head><meta charset="utf-8" />' +
      '<title>' + escapeHtml(title) + '</title></head>' +
      '<body style="font-family:system-ui,-apple-system,sans-serif;max-width:46rem;margin:1.75rem auto;padding:0 1.25rem;color:#0f172a;">' +
        '<header style="border-bottom:2px solid #0f172a;padding-bottom:0.5rem;margin-bottom:1.1rem;">' +
          '<h1 style="font-size:1.4rem;margin:0;">' + escapeHtml(title) + '</h1>' +
          '<div style="font-size:0.85rem;color:#475569;margin-top:0.2rem;">' + terms.length + ' term' + (terms.length === 1 ? '' : 's') + ' · Class study handout</div>' +
        '</header>' +
        rowsHtml +
      '</body></html>'
    );
  }

  // ── 9. Model-Free Classroom Routine Templates ──────────────────────────────

  function getClassroomRoutineTemplates() {
    return [
      {
        id: 'build-definition',
        name: 'Build a Definition Together',
        description: '3-step vocabulary routine: Observe → Predict in your own words → Compare & save class version.',
        build: function (title) {
          return createTeachingSequence({
            title: cleanSingleLine(title || 'Build a Definition Together', 140),
            steps: [
              {
                stepId: 'tpl-def-observe',
                title: 'Observe & Notice',
                publicPrompt: 'Look closely at the visual or passage. What details stand out to you?',
                privateCue: {
                  say: 'Give 30 seconds of quiet observation before calling on anyone.',
                  lookFor: 'Concrete visual details rather than textbook jargon.',
                  nextMove: 'Invite 2–3 quick observations, then move to Predict.',
                },
                activity: { kind: 'observe', allowPaper: true, allowDigital: true },
                supports: { bilingualDirections: [{ lang: 'es', label: 'Español', text: 'Observa con atención. ¿Qué detalles notas?', reviewed: true }] },
                paper: { enabled: true, responseLines: 4, includeDiagramSpace: true },
              },
              {
                stepId: 'tpl-def-predict',
                title: 'Suggest a Definition',
                publicPrompt: 'Write a definition of the key term in your own words.',
                privateCue: {
                  say: 'Remind students that everyday language is great here — no wrong first drafts.',
                  lookFor: 'Student-friendly phrasing you can highlight anonymously.',
                  nextMove: 'Select 1–2 suggestions privately, redact names, and compare.',
                },
                activity: { kind: 'contribute-definition', targetTerm: 'Key term', allowPaper: true, allowDigital: true },
                supports: { bilingualDirections: [{ lang: 'es', label: 'Español', text: 'Escribe una definición del término clave con tus propias palabras.', reviewed: true }] },
                paper: { enabled: true, responseLines: 5, includeDiagramSpace: false },
              },
              {
                stepId: 'tpl-def-revise',
                title: 'Compare & Save Class Version',
                publicPrompt: 'Compare the original definition with our class suggestion. What should we keep or revise?',
                privateCue: {
                  say: 'Ask which words make the idea clearest for everyone in the room.',
                  lookFor: 'Agreement on accurate, accessible wording.',
                  nextMove: 'Publish the revised class draft and save the Class Glossary version.',
                },
                activity: { kind: 'compare-revise', targetTerm: 'Key term', allowPaper: true, allowDigital: true },
                supports: { bilingualDirections: [{ lang: 'es', label: 'Español', text: 'Compara las definiciones. ¿Qué debemos conservar o mejorar?', reviewed: true }] },
                paper: { enabled: true, responseLines: 5, includeDiagramSpace: false },
              },
            ],
          });
        },
      },
      {
        id: 'observe-predict-explain',
        name: 'Observe → Predict → Explain',
        description: '3-step inquiry routine for science, math, or social studies phenomena.',
        build: function (title) {
          return createTeachingSequence({
            title: cleanSingleLine(title || 'Observe · Predict · Explain', 140),
            steps: [
              {
                stepId: 'tpl-ope-observe',
                title: 'Observe',
                publicPrompt: 'What do you notice right now? List two concrete observations.',
                privateCue: { say: 'Focus only on what you can directly see or read.', lookFor: 'Evidence-based observations.', nextMove: 'Move to Predict.' },
                activity: { kind: 'observe', allowPaper: true, allowDigital: true },
                supports: { bilingualDirections: [{ lang: 'es', label: 'Español', text: '¿Qué observas ahora? Escribe dos observaciones concretas.', reviewed: true }] },
                paper: { enabled: true, responseLines: 5, includeDiagramSpace: true },
              },
              {
                stepId: 'tpl-ope-predict',
                title: 'Predict',
                publicPrompt: 'What do you predict will happen next, and why?',
                privateCue: { say: 'Start with "I predict… because…".', lookFor: 'Reasoning connected to prior observations.', nextMove: 'Curate 2 contrasting predictions anonymously.' },
                activity: { kind: 'predict', allowPaper: true, allowDigital: true },
                supports: { bilingualDirections: [{ lang: 'es', label: 'Español', text: '¿Qué predices que sucederá después y por qué?', reviewed: true }] },
                paper: { enabled: true, responseLines: 5, includeDiagramSpace: false },
              },
              {
                stepId: 'tpl-ope-explain',
                title: 'Explain Together',
                publicPrompt: 'How did the outcome compare with your prediction? Write a shared class explanation.',
                privateCue: { say: 'Celebrate revised thinking as strong scientific reasoning.', lookFor: 'Cause-and-effect language.', nextMove: 'Publish the class explanation.' },
                activity: { kind: 'compare-revise', allowPaper: true, allowDigital: true },
                supports: { bilingualDirections: [{ lang: 'es', label: 'Español', text: '¿Cómo se comparó el resultado con tu predicción? Escribe una explicación.', reviewed: true }] },
                paper: { enabled: true, responseLines: 6, includeDiagramSpace: false },
              },
            ],
          });
        },
      },
      {
        id: 'claim-evidence-check',
        name: 'Claim & Evidence Check',
        description: '2-step discussion routine for reading comprehension and DBQ analysis.',
        build: function (title) {
          return createTeachingSequence({
            title: cleanSingleLine(title || 'Claim & Evidence Check', 140),
            steps: [
              {
                stepId: 'tpl-cec-claim',
                title: 'Draft a Claim',
                publicPrompt: 'Write one clear claim that answers today’s focus question.',
                privateCue: { say: 'Keep it to one strong sentence.', lookFor: 'Directly answers the question.', nextMove: 'Highlight 1–2 anonymous claims to examine.' },
                activity: { kind: 'predict', allowPaper: true, allowDigital: true },
                supports: { bilingualDirections: [{ lang: 'es', label: 'Español', text: 'Escribe una afirmación clara que responda a la pregunta de hoy.', reviewed: true }] },
                paper: { enabled: true, responseLines: 4, includeDiagramSpace: false },
              },
              {
                stepId: 'tpl-cec-evidence',
                title: 'Test with Evidence',
                publicPrompt: 'What detail from the text or diagram supports or challenges this claim?',
                privateCue: { say: 'Point to a specific line, number, or visual detail.', lookFor: 'Direct text/visual citations.', nextMove: 'Revise the class claim together.' },
                activity: { kind: 'compare-revise', allowPaper: true, allowDigital: true },
                supports: { bilingualDirections: [{ lang: 'es', label: 'Español', text: '¿Qué detalle del texto o diagrama apoya o cuestiona esta afirmación?', reviewed: true }] },
                paper: { enabled: true, responseLines: 6, includeDiagramSpace: false },
              },
            ],
          });
        },
      },
    ];
  }

  var api = Object.freeze({
    SCHEMA_VERSION: SCHEMA_VERSION,
    createTeachingSequence: createTeachingSequence,
    createDirectionsSequence: createDirectionsSequence,
    normalizeTeachingSequence: normalizeTeachingSequence,
    sanitizeSequenceForStorage: sanitizeSequenceForStorage,
    createSequenceLibrary: createSequenceLibrary,
    languageTag: languageTag,
    textDirection: textDirection,
    lessonWords: lessonWords,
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
    renderFullSequenceWorksheetHtml: renderFullSequenceWorksheetHtml,
    renderTeacherCueSheetHtml: renderTeacherCueSheetHtml,
    renderClassGlossaryHandoutHtml: renderClassGlossaryHandoutHtml,
    extractStudentSafeMedia: extractStudentSafeMedia,
    getClassroomRoutineTemplates: getClassroomRoutineTemplates,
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
