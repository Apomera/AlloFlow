// AlloFlow Main-App Activity to Zero-Network Offline Student Packet Compiler.
// Plain UMD script for browser (window.AlloPacketCompiler) and Node (module.exports).
// Deterministic, offline-first, zero external URLs, zero markup from strings, verifyPacket-clean.
(function (root) {
  'use strict';

  var VERSION = 1;
  var SUPPORTED_KINDS = ['quiz', 'math_set', 'cloze', 'concept_sort', 'timeline', 'writing', 'adventure', 'anchor_chart'];
  var CHECK_CAPABLE = { quiz: true, math_set: true, cloze: true, concept_sort: true, timeline: true };

  var UNSAFE_KEYS = { __proto__: true, constructor: true, prototype: true };
  var STRIP_KEY_RE = /^(?:system_?prompt|ai_?prompt|imagen_?prompt|prompt_?template|user_?prompt|llm_?.*|model(?:_?name|_?id)?|api_?key|secret_?key|auth_?token|access_?token|bearer|firebase.*|firestore.*|webhook.*|endpoint|mailbox_?url|ai_?config|ai_?settings|ai_?grader|ai_?feedback|ai_?rubric|generation_?config|temperature|top_?p|max_?tokens|gemini.*|openai.*|claude.*|anthropic.*|provider|email|user_?email|teacher_?email|student_?email)$/i;
  var IMAGE_KEY_RE = /^(?:image|img|imageUrl|sceneImage|thumbnail|photo|picture|src|poster|iconUrl)$/i;
  var RASTER_IMG_RE = /^data:image\/(?:png|jpeg|jpg|webp|gif)(?:;[a-z0-9._+-]+(?:=[^;,\s]+)?)*;base64,[A-Za-z0-9+/=\s]+$/i;
  var URL_RE = /\b(?:https?|wss?|ftp):\/\/[^\s"'`<>)\]},;]+/gi;
  var PROTO_REL_RE = /(^|[\s([{"'`])(\/\/[a-z0-9-]+(?:\.[a-z0-9-]+)*\.[a-z]{2,}(?![a-z0-9-])[^\s"'`<>)\]},;]*)/gi;
  var SCHEME_RE = /\b(?:javascript|vbscript|livescript)\s*:[^\s"'`<>]*/gi;
  var DATA_CODE_RE = /\bdata:(?:text\/html|text\/javascript|application\/(?:x-)?javascript|image\/svg\+xml)[^\s"'`<>]*/gi;
  var EMAIL_RE = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g;

  function isObj(v) { return !!v && typeof v === 'object' && !Array.isArray(v); }
  function str(v, max) {
    var s = v == null ? '' : String(v);
    s = s.replace(/\r\n?/g, '\n').trim();
    return max && s.length > max ? s.slice(0, max) : s;
  }
  function own(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
  function slug(v, max) {
    var s = str(v).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, max || 32);
    return s || 'activity';
  }
  function fnv1a(text) {
    var h = 2166136261, s = String(text || '');
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h.toString(36);
  }
  function safeJson(v) {
    return JSON.stringify(v)
      .replace(/</g, '\\u003c')
      .replace(/>/g, '\\u003e')
      .replace(/&/g, '\\u0026')
      .replace(/\u2028/g, '\\u2028')
      .replace(/\u2029/g, '\\u2029');
  }

  function stripHtmlAndLinks(rawText, report) {
    var s = String(rawText == null ? '' : rawText);
    if (!s) return '';
    var before = s;
    s = s.replace(/<\s*(?:script|style|iframe|object|embed)\b[^>]*>[\s\S]*?<\s*\/\s*(?:script|style|iframe|object|embed)\s*>/gi, '');
    s = s.replace(/<\/?[a-z][a-z0-9:-]*(?:\s[^>]*)?>/gi, '');
    if (s !== before) report.htmlTagsStripped++;

    var uCount = 0;
    s = s.replace(URL_RE, function () { uCount++; return ''; });
    s = s.replace(PROTO_REL_RE, function (_, lead) { uCount++; return lead || ''; });
    s = s.replace(SCHEME_RE, function () { uCount++; return ''; });
    s = s.replace(DATA_CODE_RE, function () { uCount++; return ''; });
    if (uCount) report.urlsStripped += uCount;

    var eCount = 0;
    s = s.replace(EMAIL_RE, function () { eCount++; return '[redacted]'; });
    if (eCount) report.emailsStripped += eCount;

    return s.replace(/[ \t]{2,}/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
  }

  // ---------------------------------------------------------------------------
  // Strict Zero-Network & Prompt-Metadata Sanitizer
  // ---------------------------------------------------------------------------
  function sanitizeArtifact(rawInput) {
    var report = {
      promptFieldsStripped: [],
      urlsStripped: 0,
      externalImagesConverted: 0,
      emailsStripped: 0,
      htmlTagsStripped: 0,
      unsafeKeysDropped: 0,
      notes: [],
    };
    var seenField = Object.create(null);
    var parsed = rawInput;

    if (typeof rawInput === 'string') {
      var trimmed = rawInput.trim();
      if (!trimmed) {
        return { ok: false, error: 'Paste or choose a JSON activity first.', artifact: null, stripReport: report };
      }
      if (trimmed.length > 16 * 1024 * 1024) {
        return { ok: false, error: 'This JSON input is larger than 16 MB.', artifact: null, stripReport: report };
      }
      try {
        parsed = JSON.parse(trimmed, function (k, v) {
          if (k && UNSAFE_KEYS[k]) {
            report.unsafeKeysDropped++;
            return undefined;
          }
          return v;
        });
      } catch (_) {
        return { ok: false, error: 'Could not read that JSON. Check for a missing bracket, quote, or comma.', artifact: null, stripReport: report };
      }
    }

    if (!isObj(parsed)) {
      return { ok: false, error: 'Expected a JSON object describing an activity.', artifact: null, stripReport: report };
    }

    var seenObjs = [];
    function walk(val, depth, keyName) {
      if (depth > 20 || val == null) return null;
      if (typeof val === 'boolean' || typeof val === 'number') return isFinite(val) ? val : null;
      if (typeof val === 'string') {
        if (keyName && IMAGE_KEY_RE.test(keyName)) {
          var imgStr = val.trim();
          if (RASTER_IMG_RE.test(imgStr) && imgStr.length <= 450000) return imgStr;
          if (/^(?:https?:|\/\/|blob:|data:)/i.test(imgStr)) {
            report.urlsStripped++;
            report.externalImagesConverted++;
            return '';
          }
          return stripHtmlAndLinks(imgStr, report);
        }
        return stripHtmlAndLinks(val, report);
      }
      if (Array.isArray(val)) {
        if (seenObjs.indexOf(val) >= 0) return [];
        seenObjs.push(val);
        var arr = [];
        for (var i = 0; i < val.length && i < 800; i++) {
          var item = walk(val[i], depth + 1, '');
          if (item !== undefined) arr.push(item);
        }
        seenObjs.pop();
        return arr;
      }
      if (isObj(val)) {
        if (seenObjs.indexOf(val) >= 0) return {};
        seenObjs.push(val);
        var out = {};
        var keys = Object.keys(val);
        for (var ki = 0; ki < keys.length && ki < 120; ki++) {
          var k = keys[ki];
          if (UNSAFE_KEYS[k]) {
            report.unsafeKeysDropped++;
            continue;
          }
          if (STRIP_KEY_RE.test(k)) {
            if (!seenField[k]) {
              seenField[k] = true;
              report.promptFieldsStripped.push(k);
            }
            continue;
          }
          var cleaned = walk(val[k], depth + 1, k);
          if (IMAGE_KEY_RE.test(k) && cleaned === '' && typeof val[k] === 'string' && val[k].trim()) {
            // Preserve a plain-text alt placeholder if the object has alt text or label
            var existingAlt = typeof val.imageAlt === 'string' ? val.imageAlt
              : typeof val.sceneImageAlt === 'string' ? val.sceneImageAlt
              : typeof val.alt === 'string' ? val.alt : '';
            var cleanAlt = stripHtmlAndLinks(existingAlt, { urlsStripped: 0, emailsStripped: 0, htmlTagsStripped: 0 });
            out.imageNote = cleanAlt ? ('Picture description: ' + cleanAlt) : 'External picture removed for offline use.';
            continue;
          }
          out[k] = cleaned;
        }
        seenObjs.pop();
        return out;
      }
      return null;
    }

    var cleanObj = walk(parsed, 0, '');
    if (report.promptFieldsStripped.length) {
      report.notes.push('Removed ' + report.promptFieldsStripped.length + ' prompt, model, key, or email metadata field(s): ' + report.promptFieldsStripped.slice(0, 6).join(', ') + '.');
    }
    if (report.externalImagesConverted > 0) {
      report.notes.push('Converted ' + report.externalImagesConverted + ' external image address(es) to plain-text descriptions so the packet never loads remote media.');
    }
    if (report.urlsStripped > 0) {
      report.notes.push('Stripped ' + report.urlsStripped + ' web address(es) so the student file has zero external links.');
    }
    if (report.emailsStripped > 0) {
      report.notes.push('Redacted ' + report.emailsStripped + ' email address(es).');
    }
    if (report.htmlTagsStripped > 0) {
      report.notes.push('Cleaned markup tags from ' + report.htmlTagsStripped + ' text field(s).');
    }
    if (report.unsafeKeysDropped > 0) {
      report.notes.push('Ignored ' + report.unsafeKeysDropped + ' unsafe object property key(s).');
    }
    if (!report.notes.length) {
      report.notes.push('No external web addresses, markup tags, or prompt metadata were found in this JSON.');
    }

    return { ok: true, artifact: cleanObj, stripReport: report };
  }

  function stripMarkdownInline(rawText) {
    return String(rawText == null ? '' : rawText)
      .replace(/\*\*([^*\n]+)\*\*/g, '$1')
      .replace(/__([^_\n]+)__/g, '$1')
      .replace(/`([^`\n]+)`/g, '$1')
      .replace(/^\s*[-*]\s+/gm, '')
      .replace(/[ \t]{2,}/g, ' ')
      .trim();
  }

  function splitMarkdownSections(rawMd, fallbackHeading) {
    var text = String(rawMd == null ? '' : rawMd).replace(/\r\n?/g, '\n').trim();
    if (!text) return [];
    var lines = text.split('\n');
    var sections = [];
    var cur = null;
    function pushCur() {
      if (!cur) return;
      var body = cur.paras.join('\n').trim();
      if (body || cur.bullets.length) {
        sections.push({
          heading: str(cur.heading || fallbackHeading || ('Section ' + (sections.length + 1)), 100),
          summary: str(body, 600),
          bullets: cur.bullets.slice(0, 6),
        });
      }
    }
    for (var i = 0; i < lines.length && sections.length < 8; i++) {
      var line = lines[i].trim();
      if (!line) continue;
      var hm = /^#{1,4}\s+(.+)$/.exec(line);
      if (hm) {
        pushCur();
        cur = { heading: stripMarkdownInline(hm[1]), paras: [], bullets: [] };
        continue;
      }
      if (!cur) cur = { heading: str(fallbackHeading || 'Reading Guide', 100), paras: [], bullets: [] };
      if (/^[-*]\s+/.test(line) || /^\d+\.\s+/.test(line)) {
        var bText = stripMarkdownInline(line.replace(/^(?:[-*]|\d+\.)\s+/, ''));
        if (bText) cur.bullets.push(str(bText, 200));
      } else if (!/^\|[-:\s|]+\|$/.test(line)) {
        var cleanLine = stripMarkdownInline(line.replace(/^\|/, '').replace(/\|$/, '').replace(/\s*\|\s*/g, ' — '));
        if (cleanLine) cur.paras.push(cleanLine);
      }
    }
    pushCur();
    if (!sections.length && text) {
      sections.push({
        heading: str(fallbackHeading || 'Reading Guide', 100),
        summary: str(stripMarkdownInline(text), 600),
        bullets: [],
      });
    }
    return sections.slice(0, 8);
  }

  function isTestPrepBank(obj) {
    if (!isObj(obj) || !Array.isArray(obj.items) || !obj.items.length) return false;
    if (Array.isArray(obj.categories)) return false;
    for (var i = 0; i < obj.items.length && i < 12; i++) {
      var it = obj.items[i];
      if (isObj(it) && (it.prompt || it.question) && (Array.isArray(it.choices) || Array.isArray(it.options) || Number.isInteger(it.answerIndex))) {
        return true;
      }
    }
    return false;
  }

  function isAlloPackBundle(obj) {
    if (!isObj(obj) || !Array.isArray(obj.history) || !obj.history.length) return false;
    if (isObj(obj.allopack) || typeof obj.sourceTopic === 'string') return true;
    for (var i = 0; i < obj.history.length && i < 8; i++) {
      var h = obj.history[i];
      if (isObj(h) && typeof h.type === 'string' && h.data != null) return true;
    }
    return false;
  }

  function parseRubricChecklist(rubric) {
    if (Array.isArray(rubric)) {
      return rubric.map(function (c) {
        return typeof c === 'string' ? str(stripMarkdownInline(c), 160) : (isObj(c) ? str(c.criterion || c.text || c.label, 160) : '');
      }).filter(Boolean).slice(0, 6);
    }
    if (typeof rubric === 'string' && rubric.trim()) {
      var rows = rubric.split('\n').map(function (l) { return l.trim(); }).filter(Boolean);
      var out = [];
      for (var i = 0; i < rows.length && out.length < 6; i++) {
        if (/^\|[-:\s|]+\|$/.test(rows[i])) continue;
        if (/^\|\s*Criteria\b/i.test(rows[i])) continue;
        var cells = rows[i].replace(/^\|/, '').replace(/\|$/, '').split('|').map(function (c) { return stripMarkdownInline(c); }).filter(Boolean);
        if (cells.length >= 2) out.push(str(cells[0] + ': ' + cells[cells.length - 1], 160));
        else if (cells.length === 1) out.push(str(cells[0], 160));
      }
      return out;
    }
    return [];
  }

  function extractPackEntry(entry, packTitle) {
    if (!isObj(entry)) return null;
    var rawType = str(entry.type || entry.kind, 40).toLowerCase();
    var title = str(entry.title || packTitle || 'Offline Activity', 80);
    var data = entry.data;
    if (!rawType || rawType === 'image' || data == null) return null;

    if (rawType === 'quiz' && isObj(data)) {
      return Object.assign({ kind: 'quiz', title: str(data.title || title, 80) }, data);
    }
    if (/^(?:math|math[_-]?set|math[_-]?studio|difficulty[_-]?ladder|fluency[_-]?maze|math[_-]?maze|spiral[_-]?review)$/.test(rawType) && isObj(data)) {
      return Object.assign({ kind: 'math_set', title: str(data.title || title, 80) }, data);
    }
    if ((rawType === 'concept-sort' || rawType === 'concept_sort') && isObj(data)) {
      return Object.assign({ kind: 'concept_sort', title: str(data.title || title, 80) }, data);
    }
    if (rawType === 'timeline' && isObj(data)) {
      return Object.assign({ kind: 'timeline', title: str(data.title || title, 80) }, data);
    }
    if (rawType === 'cloze' && isObj(data)) {
      return Object.assign({ kind: 'cloze', title: str(data.title || title, 80) }, data);
    }
    if ((rawType === 'sentence-frames' || rawType === 'sentence_frames') && isObj(data)) {
      return Object.assign({ kind: 'writing', title: str(data.title || title, 80) }, data);
    }
    if (rawType === 'dbq' && isObj(data)) {
      return Object.assign({ kind: 'writing', title: str(data.title || title, 80) }, data);
    }
    if (rawType === 'applied-challenge' && isObj(data)) {
      var briefParts = [];
      if (isObj(data.brief)) {
        if (typeof data.brief.context === 'string') briefParts.push(data.brief.context);
        if (typeof data.brief.scenario === 'string') briefParts.push(data.brief.scenario);
        if (typeof data.brief.summary === 'string') briefParts.push(data.brief.summary);
        if (Array.isArray(data.brief.constraints)) briefParts.push('Constraints: ' + data.brief.constraints.map(function (c) { return str(c, 160); }).filter(Boolean).join('; '));
      } else if (typeof data.brief === 'string') {
        briefParts.push(data.brief);
      }
      var acFrames = [];
      var acStarters = [];
      if (isObj(data.supports)) {
        if (Array.isArray(data.supports.sentenceFrames)) acFrames = data.supports.sentenceFrames;
        if (Array.isArray(data.supports.sentenceStarters)) acStarters = data.supports.sentenceStarters;
      }
      return {
        kind: 'writing',
        title: str(data.title || title, 80),
        prompt: str(data.instructions || data.prompt || title, 400),
        passageTitle: briefParts.length ? 'Challenge Brief' : '',
        passage: briefParts.join('\n\n'),
        frames: acFrames,
        starters: acStarters,
        checklist: parseRubricChecklist(data.rubric || (isObj(data.supports) ? data.supports.checklist : null)),
      };
    }
    if (rawType === 'anchor-chart' || rawType === 'anchor_chart') {
      return isObj(data) ? Object.assign({ kind: 'anchor_chart', title: str(data.title || title, 80) }, data) : null;
    }
    if (rawType === 'glossary') {
      var termList = Array.isArray(data) ? data : (isObj(data) && Array.isArray(data.terms) ? data.terms : []);
      if (!termList.length) return null;
      return { kind: 'anchor_chart', title: title, terms: termList };
    }
    if (rawType === 'faq') {
      var faqList = Array.isArray(data) ? data : (isObj(data) && Array.isArray(data.faqs) ? data.faqs : []);
      if (!faqList.length) return null;
      return { kind: 'anchor_chart', title: title, faqs: faqList };
    }
    if (rawType === 'memory-aid' && isObj(data) && Array.isArray(data.cards)) {
      return Object.assign({ kind: 'anchor_chart', title: str(data.title || title, 80) }, data);
    }
    if (rawType === 'outline' && isObj(data) && Array.isArray(data.branches)) {
      return Object.assign({ kind: 'anchor_chart', title: str(data.title || title, 80) }, data);
    }
    if (rawType === 'note-taking' && isObj(data)) {
      return Object.assign({ kind: 'anchor_chart', title: str(data.title || title, 80) }, data);
    }
    if (rawType === 'directions' && isObj(data)) {
      return Object.assign({ kind: 'anchor_chart', title: str(data.title || title, 80) }, data);
    }
    if (rawType === 'lesson-plan' && isObj(data)) {
      return Object.assign({ kind: 'anchor_chart', title: str(data.title || title, 80) }, data);
    }
    if (rawType === 'simplified') {
      var md = typeof data === 'string' ? data : (isObj(data) ? str(data.text || data.markdown || data.body, 8000) : '');
      if (!md) return null;
      return { kind: 'anchor_chart', title: title, markdown: md };
    }
    if (isObj(data)) {
      return Object.assign({ title: title }, data);
    }
    return null;
  }

  function buildTestPrepSlice(bank, domainId, maxItems) {
    var wantDomain = str(domainId, 80);
    var limit = Math.max(1, Math.min(30, Number(maxItems) || 20));
    var rawItems = Array.isArray(bank.items) ? bank.items : [];
    var filtered = rawItems.filter(function (it) {
      if (!isObj(it)) return false;
      if (!wantDomain || wantDomain === 'all') return true;
      return str(it.domainId || it.unitId, 80) === wantDomain;
    });
    var chosen = filtered.slice(0, limit);
    var domainLabel = '';
    if (wantDomain && wantDomain !== 'all' && Array.isArray(bank.domains)) {
      for (var i = 0; i < bank.domains.length; i++) {
        var dom = bank.domains[i];
        if (isObj(dom) && str(dom.id, 80) === wantDomain) {
          domainLabel = str(dom.shortLabel || dom.label || dom.name || dom.title, 48);
          break;
        }
      }
    }
    var baseTitle = str(bank.shortTitle || bank.title || 'Practice Question Bank', 60);
    var sliceTitle = domainLabel ? str(baseTitle + ' — ' + domainLabel, 80) : baseTitle;
    return {
      kind: 'quiz',
      title: sliceTitle,
      questions: chosen.map(function (it, idx) {
        var stem = str(it.prompt || it.question || it.stem, 400);
        var stim = str(it.stimulus || it.passage || '', 300);
        var prompt = stim && stem.indexOf(stim.slice(0, 40)) < 0 ? (stim + ' — ' + stem) : stem;
        return {
          id: str(it.id, 40) || ('tp-' + (idx + 1)),
          question: prompt,
          options: Array.isArray(it.choices) ? it.choices : (Array.isArray(it.options) ? it.options : []),
          correctIndex: Number.isInteger(it.answerIndex) ? it.answerIndex
            : (Number.isInteger(it.correctIndex) ? it.correctIndex : undefined),
          answer: it.answer != null ? it.answer : it.expectedAnswer,
          explanation: str(it.rationale || it.explanation || it.hint, 300) || undefined,
        };
      }),
    };
  }

  function listTestPrepDomains(bank) {
    var counts = Object.create(null);
    var order = [];
    (Array.isArray(bank.items) ? bank.items : []).forEach(function (it) {
      if (!isObj(it)) return;
      var did = str(it.domainId || it.unitId || 'general', 80);
      if (!counts[did]) {
        counts[did] = 0;
        order.push(did);
      }
      counts[did]++;
    });
    var labels = Object.create(null);
    (Array.isArray(bank.domains) ? bank.domains : []).forEach(function (dom) {
      if (isObj(dom) && dom.id) {
        labels[str(dom.id, 80)] = str(dom.label || dom.shortLabel || dom.name || dom.title || dom.id, 72);
      }
    });
    return order.map(function (did) {
      return { id: did, label: labels[did] || did, count: counts[did] || 0 };
    });
  }

  function unwrapPayload(obj) {
    if (!isObj(obj)) return {};
    var cur = obj;
    if (isObj(cur.resource) && isObj(cur.resource.data)) cur = Object.assign({}, cur, cur.resource, cur.resource.data);
    else if (isObj(cur.artifact)) cur = Object.assign({}, cur, cur.artifact);
    else if (isObj(cur.data) && !Array.isArray(cur.questions) && !Array.isArray(cur.scenes) && !Array.isArray(cur.nodes) && !Array.isArray(cur.sections) && !Array.isArray(cur.events)) {
      cur = Object.assign({}, cur, cur.data);
    }
    if (isObj(cur.story) && !cur.scenes) cur = Object.assign({}, cur, cur.story);
    if (isObj(cur.room) && !cur.nodes) cur = Object.assign({}, cur, cur.room);
    return cur;
  }

  function looksLikeMathItem(it) {
    if (!isObj(it)) return false;
    if (it.answer != null || it.correctAnswer != null || it.expectedAnswer != null || it.expression != null || it.latex != null || it.taskType != null || it.problem != null) return true;
    if (Array.isArray(it.steps) && it.steps.length > 0) return true;
    return false;
  }

  function isMathSectionsArray(arr) {
    if (!Array.isArray(arr) || !arr.length) return false;
    for (var i = 0; i < arr.length; i++) {
      var sec = arr[i];
      if (!isObj(sec)) continue;
      if (Array.isArray(sec.problems) && sec.problems.length > 0) return true;
      var qList = Array.isArray(sec.questions) ? sec.questions : (Array.isArray(sec.items) ? sec.items : null);
      if (qList && qList.length > 0 && qList.some(looksLikeMathItem)) return true;
    }
    return false;
  }

  function isMathStructuredBank(d) {
    if (!isObj(d)) return false;
    var groups = ['tiers', 'levels', 'days', 'spirals'];
    for (var gi = 0; gi < groups.length; gi++) {
      var arr = d[groups[gi]];
      if (Array.isArray(arr) && arr.length > 0) {
        for (var i = 0; i < arr.length; i++) {
          var g = arr[i];
          if (isObj(g) && (Array.isArray(g.problems) || Array.isArray(g.questions) || Array.isArray(g.items))) {
            var sub = g.problems || g.questions || g.items;
            if (sub.length > 0 && (Array.isArray(g.problems) || sub.some(looksLikeMathItem))) return true;
          }
        }
      }
    }
    var mazeArr = Array.isArray(d.maze) ? d.maze : (Array.isArray(d.cells) ? d.cells : null);
    if (mazeArr && mazeArr.length > 0 && mazeArr.some(looksLikeMathItem)) return true;
    return false;
  }

  function detectActivityKind(rawObj) {
    var d = unwrapPayload(rawObj);
    var hint = str(d.kind || d.activityKind || d.activity || d.type || d.view || d.activeView).toLowerCase();

    if (/adventure|branching|story|escape/.test(hint)) return 'adventure';
    if (/math|difficulty[_-]?ladder|fluency[_-]?maze|spiral[_-]?review/.test(hint)) return 'math_set';
    if (isMathSectionsArray(d.sections) || isMathStructuredBank(d)) return 'math_set';
    if (/anchor|chart|study_?guide|reference|glossary|faq|memory[_-]?aid|outline|note[_-]?taking|simplified|directions|lesson[_-]?plan/.test(hint)) return 'anchor_chart';
    if (/timeline|sequence|chronolog/.test(hint)) return 'timeline';
    if (/concept[_-]?sort|sort|categor/.test(hint)) return 'concept_sort';
    if (/writing|sentence[_-]?frames?|dbq|essay|scaffold|applied[_-]?challenge/.test(hint)) return 'writing';
    if (/cloze|fill[_-]?in|blanks?/.test(hint)) return 'cloze';
    if (/quiz|assessment|questions|test/.test(hint)) return 'quiz';

    // Structural detection
    if (Array.isArray(d.scenes) || (isObj(d.scenes) && Object.keys(d.scenes).length > 0)) return 'adventure';
    if (Array.isArray(d.nodes) && (Array.isArray(d.areas) || d.exitNodeId || d.mission)) return 'adventure';
    if (Array.isArray(d.rooms) && d.rooms.length > 0) return 'adventure';
    if (Array.isArray(d.problems) && d.problems.length > 0) return 'math_set';
    if (Array.isArray(d.sections) && d.sections.length > 0) return 'anchor_chart';
    if (Array.isArray(d.branches) && d.branches.length > 0) return 'anchor_chart';
    if (Array.isArray(d.cards) && d.cards.length > 0 && !Array.isArray(d.categories)) return 'anchor_chart';
    if (Array.isArray(d.cues) && d.cues.length > 0) return 'anchor_chart';
    if (Array.isArray(d.terms) && d.terms.length > 0) return 'anchor_chart';
    if (Array.isArray(d.faqs) && d.faqs.length > 0) return 'anchor_chart';
    if (typeof d.markdown === 'string' && d.markdown.trim()) return 'anchor_chart';
    if (Array.isArray(d.events) && d.events.length > 0) return 'timeline';
    if (Array.isArray(d.categories) && (Array.isArray(d.cards) || Array.isArray(d.items))) return 'concept_sort';
    if (isTestPrepBank(d)) return 'quiz';
    if (Array.isArray(d.items) && d.items.length >= 2 && isObj(d.items[0]) && (d.items[0].date || d.items[0].event)) return 'timeline';
    if (Array.isArray(d.documents) && d.documents.length > 0) return 'writing';
    if (Array.isArray(d.frames) || Array.isArray(d.sentenceFrames) || Array.isArray(d.starters) || typeof d.scaffoldParagraph === 'string') return 'writing';
    if (Array.isArray(d.items) && d.items.length > 0 && isObj(d.items[0]) && typeof d.items[0].text === 'string' && !d.items[0].choices && !d.items[0].options) return 'writing';
    if (Array.isArray(d.blanks) && d.blanks.length > 0) return 'cloze';
    if (typeof (d.passage || d.text) === 'string' && (/\[\[[^\]]+\]\]|\{\{[^}]+\}\}|\[blank\]/i.test(d.passage || d.text) || (Array.isArray(d.glossary) && d.glossary.length > 0))) return 'cloze';
    if (Array.isArray(d.questions) && d.questions.length > 0) return 'quiz';
    if (Array.isArray(d.steps) && d.steps.length >= 2) return 'timeline';
    return '';
  }

  // ---------------------------------------------------------------------------
  // Zero-Dependency Offline Math Formatter & Conservative Math Equivalence
  // ---------------------------------------------------------------------------
  function readBracedMath(src, startIdx) {
    if (src.charAt(startIdx) !== '{') return null;
    var depth = 0;
    for (var i = startIdx; i < src.length; i++) {
      var ch = src.charAt(i);
      if (ch === '{') depth += 1;
      else if (ch === '}') {
        depth -= 1;
        if (depth === 0) return { inner: src.slice(startIdx + 1, i), end: i + 1 };
      }
    }
    return null;
  }

  function cleanLatexCommands(raw) {
    var s = String(raw == null ? '' : raw);
    if (!s) return '';
    s = s.replace(/\\\(([\s\S]*?)\\\)/g, '$1').replace(/\\\[([\s\S]*?)\\\]/g, '$1');
    s = s.replace(/\$\$([^$]+)\$\$/g, '$1');
    s = s.replace(/\$([^$\n]+)\$/g, function (m, inner) {
      return (/[\\^_{}=+\u2212\u00D7\u00F7*/]/.test(inner) || /^[A-Za-z](?:\s|$)/.test(inner.trim())) ? inner : m;
    });
    return s
      .replace(/\\(?:left|right)\s*/g, '')
      .replace(/\\text\s*\{([^}]*)\}/g, '$1')
      .replace(/\\mathrm\s*\{([^}]*)\}/g, '$1')
      .replace(/\\times\b/g, '\u00D7')
      .replace(/\\cdot\b/g, '\u00B7')
      .replace(/\\div\b/g, '\u00F7')
      .replace(/\\pm\b/g, '\u00B1')
      .replace(/\\mp\b/g, '\u2213')
      .replace(/\\leq?\b/g, '\u2264')
      .replace(/\\geq?\b/g, '\u2265')
      .replace(/\\neq?\b/g, '\u2260')
      .replace(/\\approx\b/g, '\u2248')
      .replace(/\\pi\b/g, '\u03C0')
      .replace(/\\theta\b/g, '\u03B8')
      .replace(/\\infty\b/g, '\u221E')
      .replace(/\^\s*\{\s*\\circ\s*\}|\^\\circ|\\degree\b/g, '\u00B0')
      .replace(/\\%/g, '%')
      .replace(/\\\$/g, '$');
  }

  function toUnicodeSuperscript(txt) {
    var map = { '0': '\u2070', '1': '\u00B9', '2': '\u00B2', '3': '\u00B3', '4': '\u2074', '5': '\u2075', '6': '\u2076', '7': '\u2077', '8': '\u2078', '9': '\u2079', '+': '\u207A', '-': '\u207B', '(': '\u207D', ')': '\u207E', 'n': '\u207F', 'i': '\u2071' };
    var out = '';
    for (var i = 0; i < txt.length; i++) {
      var c = txt.charAt(i);
      if (!own(map, c)) return '^' + (txt.length > 1 ? ('(' + txt + ')') : txt);
      out += map[c];
    }
    return out;
  }

  function toUnicodeSubscript(txt) {
    var map = { '0': '\u2080', '1': '\u2081', '2': '\u2082', '3': '\u2083', '4': '\u2084', '5': '\u2085', '6': '\u2086', '7': '\u2087', '8': '\u2088', '9': '\u2089', '+': '\u208A', '-': '\u208B', '(': '\u208D', ')': '\u208E' };
    var out = '';
    for (var i = 0; i < txt.length; i++) {
      var c = txt.charAt(i);
      if (!own(map, c)) return '_' + txt;
      out += map[c];
    }
    return out;
  }

  function formatMathPlain(raw) {
    var src = cleanLatexCommands(raw);
    if (!src) return '';
    var out = '';
    var i = 0;
    while (i < src.length) {
      if (src.charAt(i) === '\\') {
        var fm = /^\\(?:d|t)?frac\s*/.exec(src.slice(i));
        if (fm) {
          var g1 = readBracedMath(src, i + fm[0].length);
          if (g1) {
            var sp = g1.end;
            while (sp < src.length && /\s/.test(src.charAt(sp))) sp++;
            var g2 = readBracedMath(src, sp);
            if (g2) {
              out += formatMathPlain(g1.inner).trim() + '/' + formatMathPlain(g2.inner).trim();
              i = g2.end;
              continue;
            }
          }
        }
        var sm = /^\\sqrt\s*/.exec(src.slice(i));
        if (sm) {
          var sg = readBracedMath(src, i + sm[0].length);
          if (sg) {
            var innerS = formatMathPlain(sg.inner).trim();
            out += '\u221A' + (innerS.length > 1 ? ('(' + innerS + ')') : innerS);
            i = sg.end;
            continue;
          }
        }
      }
      var ch = src.charAt(i);
      if ((ch === '^' || ch === '_') && i > 0 && /[A-Za-z0-9)\]\u03C0\u03B8]/.test(src.charAt(i - 1))) {
        var val = '';
        var nx = i + 1;
        if (src.charAt(nx) === '{') {
          var g = readBracedMath(src, nx);
          if (g) { val = formatMathPlain(g.inner).trim(); nx = g.end; }
        } else {
          var tm = /^([+-]?[A-Za-z0-9]+)/.exec(src.slice(nx));
          if (tm) { val = tm[1]; nx += tm[0].length; }
        }
        if (val) {
          out += ch === '^' ? toUnicodeSuperscript(val) : toUnicodeSubscript(val);
          i = nx;
          continue;
        }
      }
      out += ch;
      i++;
    }
    return out;
  }

  function escHtmlMath(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function mathRender(explicit) {
    if (explicit && typeof explicit.toSpokenMath === 'function') return explicit;
    return (root && root.AlloPacketMathRender && typeof root.AlloPacketMathRender.toSpokenMath === 'function')
      ? root.AlloPacketMathRender
      : null;
  }

  function formatMathHtml(raw, opts) {
    var mr = mathRender(opts && opts.mathRender);
    if (mr && typeof mr.renderMathHtml === 'function') {
      return mr.renderMathHtml(raw, opts);
    }
    var src = cleanLatexCommands(raw);
    if (!src) return '';
    var out = '';
    var i = 0;
    while (i < src.length) {
      if (src.charAt(i) === '\\') {
        var fm = /^\\(?:d|t)?frac\s*/.exec(src.slice(i));
        if (fm) {
          var g1 = readBracedMath(src, i + fm[0].length);
          if (g1) {
            var sp = g1.end;
            while (sp < src.length && /\s/.test(src.charAt(sp))) sp++;
            var g2 = readBracedMath(src, sp);
            if (g2) {
              var nH = formatMathHtml(g1.inner.trim());
              var dH = formatMathHtml(g2.inner.trim());
              out += '<span class="mth-frac" role="math" aria-label="' + escHtmlMath(formatMathPlain(g1.inner).trim() + ' over ' + formatMathPlain(g2.inner).trim()) + '"><span class="mth-num">' + nH + '</span><span class="mth-bar" aria-hidden="true"></span><span class="mth-den">' + dH + '</span></span>';
              i = g2.end;
              continue;
            }
          }
        }
        var sm = /^\\sqrt\s*/.exec(src.slice(i));
        if (sm) {
          var sg = readBracedMath(src, i + sm[0].length);
          if (sg) {
            out += '<span class="mth-sqrt"><span class="mth-rad" aria-hidden="true">\u221A</span><span class="mth-radicand">' + formatMathHtml(sg.inner.trim()) + '</span></span>';
            i = sg.end;
            continue;
          }
        }
      }
      var ch = src.charAt(i);
      if ((ch === '^' || ch === '_') && i > 0 && /[A-Za-z0-9)\]\u03C0\u03B8]/.test(src.charAt(i - 1))) {
        var val = '';
        var nx = i + 1;
        if (src.charAt(nx) === '{') {
          var g = readBracedMath(src, nx);
          if (g) { val = g.inner.trim(); nx = g.end; }
        } else {
          var tm = /^([+-]?[A-Za-z0-9]+)/.exec(src.slice(nx));
          if (tm) { val = tm[1]; nx += tm[0].length; }
        }
        if (val) {
          var tag = ch === '^' ? 'sup' : 'sub';
          out += '<' + tag + '>' + formatMathHtml(val) + '</' + tag + '>';
          i = nx;
          continue;
        }
      }
      if (/\d/.test(ch) && (i === 0 || !/[A-Za-z0-9./]/.test(src.charAt(i - 1)))) {
        var nf = /^(\d{1,3})\s*\/\s*(\d{1,3})(?![0-9/])/.exec(src.slice(i));
        if (nf) {
          out += '<span class="mth-frac" role="math" aria-label="' + escHtmlMath(nf[1] + ' over ' + nf[2]) + '"><span class="mth-num">' + escHtmlMath(nf[1]) + '</span><span class="mth-bar" aria-hidden="true"></span><span class="mth-den">' + escHtmlMath(nf[2]) + '</span></span>';
          i += nf[0].length;
          continue;
        }
      }
      out += escHtmlMath(ch);
      i++;
    }
    return out;
  }

  function gcdNum(a, b) {
    var x = Math.abs(a), y = Math.abs(b);
    while (y !== 0) { var t = x % y; x = y; y = t; }
    return x || 1;
  }

  function normRat(n, d) {
    if (!isFinite(n) || !isFinite(d) || d === 0) return null;
    if (d < 0) { n = -n; d = -d; }
    if (n === 0) return { n: 0, d: 1 };
    var g = gcdNum(n, d);
    return { n: n / g, d: d / g };
  }

  function parseDecRat(v) {
    var s = String(v == null ? '' : v).replace(/\u2212/g, '-').trim();
    if (!s || s.length > 60) return null;
    var m = /^([+-]?)\s*(?:(\d{1,3}(?:,\d{3})+|\d+)(?:\.(\d*))?|\.(\d+))$/.exec(s);
    if (!m) return null;
    var ip = (m[2] || '0').replace(/,/g, ''), fp = m[3] !== undefined ? m[3] : (m[4] || '');
    if (ip.length + fp.length > 12) return null;
    return normRat((m[1] === '-' ? -1 : 1) * Number((ip + fp) || '0'), Math.pow(10, fp.length));
  }

  function parseMathRat(v) {
    var s = String(v == null ? '' : v).replace(/[\u2212\u2013\u2014]/g, '-').replace(/\u2044/g, '/').trim();
    if (!s || s.length > 80) return null;
    var pm = /^(.+?)\s*%$/.exec(s);
    if (pm) { var b = parseDecRat(pm[1]); return b ? normRat(b.n, b.d * 100) : null; }
    var mm = /^([+-]?)\s*(\d{1,3}(?:,\d{3})+|\d+)\s+(\d+)\s*\/\s*(\d+)$/.exec(s);
    if (mm) {
      var w = Number(mm[2].replace(/,/g, '')), mn = Number(mm[3]), md = Number(mm[4]);
      if (!md || mn >= md) return null;
      return normRat((mm[1] === '-' ? -1 : 1) * (w * md + mn), md);
    }
    var ps = s.split('/');
    if (ps.length === 1) return parseDecRat(s);
    if (ps.length !== 2) return null;
    var rn = parseDecRat(ps[0]), rd = parseDecRat(ps[1]);
    return (rn && rd && rd.n !== 0) ? normRat(rn.n * rd.d, rn.d * rd.n) : null;
  }

  function areMathAnswersEquivalent(studentVal, expectedVal, kind) {
    var mr = mathRender();
    if (mr && typeof mr.areEquivalent === 'function') {
      return mr.areEquivalent(studentVal, expectedVal, kind || 'auto');
    }
    var sups = '\u2070\u00B9\u00B2\u00B3\u2074\u2075\u2076\u2077\u2078\u2079\u207A\u207B\u207D\u207E\u2071\u207F';
    var subs = '\u2080\u2081\u2082\u2083\u2084\u2085\u2086\u2087\u2088\u2089\u208A\u208B\u208D\u208E';
    var nm = '0123456789+-()in';
    var normM = function (v) {
      var s = String(v == null ? '' : v)
        .replace(/[\u2070\u00B9\u00B2\u00B3\u2074\u2075\u2076\u2077\u2078\u2079\u207A\u207B\u207D\u207E\u2071\u207F]+/g, function (r) {
          for (var o = '', i = 0; i < r.length; i++) o += nm.charAt(sups.indexOf(r.charAt(i)));
          return '^{' + o + '}';
        })
        .replace(/[\u2080\u2081\u2082\u2083\u2084\u2085\u2086\u2087\u2088\u2089\u208A\u208B\u208D\u208E]+/g, function (r) {
          for (var o = '', i = 0; i < r.length; i++) o += nm.charAt(subs.indexOf(r.charAt(i)));
          return '_{' + o + '}';
        });
      try { s = s.normalize('NFKC'); } catch (_) {}
      s = s.replace(/[\u2212\u2013\u2014]/g, '-').replace(/\u2044/g, '/').replace(/[\u00D7\u00B7\u22C5]/g, '*').replace(/\u00F7/g, '/').trim();
      s = s.replace(/\\\(([\s\S]*?)\\\)/g, '$1').replace(/\\\[([\s\S]*?)\\\]/g, '$1').trim();
      if (s.length > 4 && s.slice(0, 2) === '$$' && s.slice(-2) === '$$') s = s.slice(2, -2).trim();
      else if (s.length > 2 && s.charAt(0) === '$' && s.charAt(s.length - 1) === '$' && s.indexOf('$', 1) === s.length - 1) s = s.slice(1, -1).trim();
      s = s.replace(/\\%/g, '%').replace(/\\(?:d|t)?frac\s*\{\s*([+-]?[0-9.,]+)\s*\}\s*\{\s*([+-]?[0-9.,]+)\s*\}/gi, function (_, n, d, off, all) {
        var prev = all.slice(0, off).trim();
        return (prev && /\d$/.test(prev)) ? (' ' + n + '/' + d) : (n + '/' + d);
      });
      return s.replace(/\s*=\s*/g, '=').replace(/\s+/g, ' ').toLowerCase();
    };
    var cmpOp = function (s) {
      return s.replace(/([_^])\s*\{\s*([a-z0-9])\s*\}/g, '$1$2').replace(/\s*([-+*\/^=<>()[\],\u2264\u2265\u2260\u00B1])\s*/g, '$1');
    };
    var stripCur = function (s) {
      var m = /^\$\s*([+-]?\s*(?:\d[\d,]*(?:\.\d*)?|\.\d+))$/.exec(s);
      return m ? m[1].trim() : s;
    };
    var s = normM(studentVal), e = normM(expectedVal);
    if (!s || !e) return false;
    if (s === e || cmpOp(s) === cmpOp(e)) return true;

    // Fallback scientific notation (3.2 * 10^4 == 3.2e4 == 32000)
    var parseSciFb = function (raw) {
      var c = String(raw == null ? '' : raw).replace(/[\u2212\u2013\u2014]/g, '-').replace(/,/g, '').trim();
      var m = /^([+-]?\d+(?:\.\d+)?)\s*(?:[*x\u00D7\u00B7]\s*10\s*\^\s*(?:\{\s*([+-]?\d+)\s*\}|([+-]?\d+))|[eE]([+-]?\d+))$/.exec(c);
      if (m) {
        var mant = Number(m[1]), exp = Number(m[2] != null ? m[2] : (m[3] != null ? m[3] : m[4]));
        if (!isFinite(mant) || !isFinite(exp) || Math.abs(exp) > 300) return null;
        return mant * Math.pow(10, exp);
      }
      var num = Number(c);
      return (/^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/.test(c) && isFinite(num)) ? num : null;
    };
    if (/[eE][+-]?\d+|10\s*\^/.test(s + ' ' + e)) {
      var sf = parseSciFb(studentVal), ef = parseSciFb(expectedVal);
      if (sf !== null && ef !== null && Math.abs(sf - ef) <= Math.max(1e-9, Math.abs(ef) * 1e-9)) return true;
    }

    // Fallback equivalent ratios (3:4 == 6:8 == 3 to 4; 2:3:4 == 4:6:8)
    var parseRatioFb = function (raw) {
      var c = String(raw == null ? '' : raw).replace(/\s+to\s+/gi, ':').trim();
      if (!/^\d+(?:\.\d+)?(?:\s*:\s*\d+(?:\.\d+)?){1,3}$/.test(c)) return null;
      var nums = c.split(':').map(function (p) { return Number(p.trim()); });
      return nums.every(function (v) { return isFinite(v) && v > 0; }) ? nums : null;
    };
    if ((s.indexOf(':') >= 0 || /\sto\s/.test(s)) && (e.indexOf(':') >= 0 || /\sto\s/.test(e))) {
      var srA = parseRatioFb(studentVal), erA = parseRatioFb(expectedVal);
      if (srA && erA && srA.length === erA.length) {
        var rOk = true;
        for (var ri = 1; ri < srA.length; ri++) {
          if (Math.abs(srA[0] * erA[ri] - srA[ri] * erA[0]) > 1e-9) { rOk = false; break; }
        }
        if (rOk) return true;
      }
    }

    // Fallback compound inequality reversal (-2 < x <= 5 == 5 >= x > -2)
    var flipOp = function (op) { return op === '<' ? '>' : op === '>' ? '<' : op === '<=' ? '>=' : op === '>=' ? '<=' : op; };
    var cmpIneqRe = /^(.+?)\s*(<=|>=|<|>)\s*([^<>]+?)\s*(<=|>=|<|>)\s*(.+)$/;
    var caI = cmpIneqRe.exec(s.replace(/\u2264/g, '<=').replace(/\u2265/g, '>='));
    var ceI = cmpIneqRe.exec(e.replace(/\u2264/g, '<=').replace(/\u2265/g, '>='));
    if (caI && ceI) {
      if (cmpOp(caI[3]) === cmpOp(ceI[3])) {
        if (caI[2] === ceI[2] && caI[4] === ceI[4] && areMathAnswersEquivalent(caI[1], ceI[1]) && areMathAnswersEquivalent(caI[5], ceI[5])) return true;
        if (caI[2] === flipOp(ceI[4]) && caI[4] === flipOp(ceI[2]) && areMathAnswersEquivalent(caI[1], ceI[5]) && areMathAnswersEquivalent(caI[5], ceI[1])) return true;
      }
      return false;
    }

    // Fallback numeric absolute value (|-7| == 7)
    var absM1 = /^\|([^|]+)\|$/.exec(cmpOp(s));
    var absM2 = /^\|([^|]+)\|$/.exec(cmpOp(e));
    if (absM1 || absM2) {
      var ar1 = absM1 ? parseMathRat(absM1[1]) : parseMathRat(s);
      var ar2 = absM2 ? parseMathRat(absM2[1]) : parseMathRat(e);
      if (ar1 && ar2) return (absM1 ? Math.abs(ar1.n) : ar1.n) * ar2.d === (absM2 ? Math.abs(ar2.n) : ar2.n) * ar1.d;
    }

    var sEq = s.split('='), eEq = e.split('=');
    if (sEq.length === 2 && eEq.length === 2) {
      var sl = cmpOp(sEq[0]), srSide = cmpOp(sEq[1]);
      var el = cmpOp(eEq[0]), erSide = cmpOp(eEq[1]);
      if ((sl === el && srSide === erSide) || (sl === erSide && srSide === el)) return true;
    }
    var sa = /^([a-z])=([^=]+)$/.exec(s), ea = /^([a-z])=([^=]+)$/.exec(e);
    if (!!sa !== !!ea) {
      s = sa ? sa[2].trim() : s;
      e = ea ? ea[2].trim() : e;
      if (s === e || cmpOp(s) === cmpOp(e)) return true;
    } else if (sa && ea) {
      if (sa[1] !== ea[1]) return false;
      s = sa[2].trim(); e = ea[2].trim();
      if (s === e || cmpOp(s) === cmpOp(e)) return true;
    }
    var sc = stripCur(s), ec = stripCur(e);
    var sr = parseMathRat(sc), er = parseMathRat(ec);
    if (sr && er) return sr.n === er.n && sr.d === er.d;
    var um = /^([+-]?\s*(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d*)?(?:\s+\d+\s*\/\s*\d+|\s*\/\s*[+-]?\d+(?:\.\d*)?)?|[+-]?\.\d+)\s*([a-z]{1,12})$/i;
    var su = um.exec(sc), eu = um.exec(ec);
    if (su && eu && su[2].toLowerCase() === eu[2].toLowerCase()) {
      var sr2 = parseMathRat(su[1]), er2 = parseMathRat(eu[1]);
      if (sr2 && er2) return sr2.n === er2.n && sr2.d === er2.d;
    }
    if (eu && sr && !su) {
      var er3 = parseMathRat(eu[1]);
      if (er3) return sr.n === er3.n && sr.d === er3.d;
    }
    return false;
  }

  function detectMathMisconception(promptText, studentVal, expectedVal) {
    var sRaw = String(studentVal == null ? '' : studentVal).trim();
    var eRaw = String(expectedVal == null ? '' : expectedVal).trim();
    if (!sRaw || !eRaw) return '';
    if (areMathAnswersEquivalent(sRaw, eRaw)) return '';

    var normExpr = function (t) {
      return String(t == null ? '' : t)
        .replace(/\\\(([\s\S]*?)\\\)/g, '$1').replace(/\\\[([\s\S]*?)\\\]/g, '$1').replace(/\$/g, '')
        .replace(/\\(?:d|t)?frac\s*\{\s*([^}]+)\s*\}\s*\{\s*([^}]+)\s*\}/gi, '$1/$2')
        .replace(/\\times\b|\u00D7|\u00B7/g, '*')
        .replace(/\\div\b|\u00F7/g, '/')
        .replace(/[\u2212\u2013\u2014]/g, '-')
        .replace(/\u2044/g, '/');
    };
    var toNum = function (raw) {
      var c = normExpr(raw).replace(/^[a-z]\s*=\s*/i, '').replace(/^\$\s*/, '').trim();
      var r = parseMathRat(c);
      return r ? (r.n / r.d) : null;
    };
    var close = function (a, b) { return a !== null && b !== null && isFinite(a) && isFinite(b) && Math.abs(a - b) <= 1e-6; };

    var p = normExpr(promptText);
    var gotN = toNum(sRaw);
    var expN = toNum(eRaw);

    if (gotN !== null) {
      var oooM = /([+-]?\d+(?:\.\d+)?)\s*([+-])\s*(\d+(?:\.\d+)?)\s*([*/])\s*(\d+(?:\.\d+)?)/.exec(p);
      if (oooM) {
        var a1 = Number(oooM[1]), op1 = oooM[2], b1 = Number(oooM[3]), op2 = oooM[4], c1 = Number(oooM[5]);
        if (op2 !== '/' || c1 !== 0) {
          var step1 = op1 === '+' ? (a1 + b1) : (a1 - b1);
          var ltr = op2 === '*' ? (step1 * c1) : (step1 / c1);
          var trueV = op1 === '+' ? (a1 + (op2 === '*' ? b1 * c1 : b1 / c1)) : (a1 - (op2 === '*' ? b1 * c1 : b1 / c1));
          if (!close(ltr, trueV) && close(gotN, ltr)) return 'diag_order_ops_ltr';
        }
      }
      var parM = /(\d+(?:\.\d+)?)\s*\*?\s*\(\s*(\d+(?:\.\d+)?)\s*([+-])\s*(\d+(?:\.\d+)?)\s*\)/.exec(p);
      if (parM) {
        var pa = Number(parM[1]), pb = Number(parM[2]), pop = parM[3], pc = Number(parM[4]);
        var noPar = pop === '+' ? (pa * pb + pc) : (pa * pb - pc);
        var withPar = pa * (pop === '+' ? (pb + pc) : (pb - pc));
        if (!close(noPar, withPar) && close(gotN, noPar)) return 'diag_order_ops_ltr';
      }
    }

    if (gotN !== null) {
      var frM = /([+-]?\d+)\s*\/\s*(\d+)\s*([+-])\s*(\d+)\s*\/\s*(\d+)/.exec(p);
      if (frM) {
        var fn1 = Number(frM[1]), fd1 = Number(frM[2]), fop = frM[3], fn2 = Number(frM[4]), fd2 = Number(frM[5]);
        var naiveN = fop === '+' ? (fn1 + fn2) : (fn1 - fn2);
        var naiveD = fop === '+' ? (fd1 + fd2) : (fd1 - fd2);
        if (naiveD > 0 && close(gotN, naiveN / naiveD)) return 'diag_frac_add_den';
      }
    }

    if (gotN !== null && p.indexOf('=') >= 0) {
      var eq2 = /([+-]?\d*(?:\.\d+)?)\s*([a-z])\s*([+-])\s*(\d+(?:\.\d+)?)\s*=\s*([+-]?\d+(?:\.\d+)?)/i.exec(p);
      if (eq2) {
        var ea = eq2[1] === '' || eq2[1] === '+' ? 1 : (eq2[1] === '-' ? -1 : Number(eq2[1]));
        var eop = eq2[3], eb = Number(eq2[4]), ec = Number(eq2[5]);
        if (ea !== 0) {
          var wrongRhs = eop === '+' ? (ec + eb) : (ec - eb);
          var rightRhs = eop === '+' ? (ec - eb) : (ec + eb);
          if (close(gotN, wrongRhs / ea) || (Math.abs(ea) !== 1 && close(gotN, rightRhs * ea))) return 'diag_eq_inverse';
        }
      }
      var eq1 = /(?:^|[^0-9a-z/])([+-]?\d+(?:\.\d+)?)\s*([a-z])\s*=\s*([+-]?\d+(?:\.\d+)?)/i.exec(p);
      if (eq1) {
        var ma = Number(eq1[1]), mc = Number(eq1[3]);
        if (ma !== 0 && (close(gotN, mc * ma) || close(gotN, mc - ma))) return 'diag_eq_inverse';
      }
      var eqD = /([a-z])\s*\/\s*(\d+(?:\.\d+)?)\s*=\s*([+-]?\d+(?:\.\d+)?)/i.exec(p);
      if (eqD) {
        var da = Number(eqD[2]), dc = Number(eqD[3]);
        if (da !== 0 && close(gotN, dc / da)) return 'diag_eq_inverse';
      }
    }

    if (gotN !== null && expN !== null && (p.indexOf('.') >= 0 || eRaw.indexOf('.') >= 0 || sRaw.indexOf('.') >= 0)) {
      if (expN !== 0 && gotN * expN > 0) {
        var ratio = Math.abs(gotN / expN);
        var pows = [10, 100, 1000, 0.1, 0.01, 0.001];
        for (var pi = 0; pi < pows.length; pi++) {
          if (Math.abs(ratio - pows[pi]) <= pows[pi] * 1e-5) return 'diag_decimal_place';
        }
      }
      var decOp = /(\d+\.\d+)\s*([+-])\s*(\d+\.\d+)/.exec(p);
      if (decOp) {
        var ds1 = decOp[1], dop = decOp[2], ds2 = decOp[3];
        var d1 = ds1.split('.')[1].length, d2 = ds2.split('.')[1].length;
        if (d1 !== d2) {
          var maxD = Math.max(d1, d2);
          var i1 = Number(ds1.replace('.', '')), i2 = Number(ds2.replace('.', ''));
          var mis1 = (dop === '+' ? (i1 + i2) : (i1 - i2)) / Math.pow(10, maxD);
          var w1 = Number(ds1.split('.')[0]), w2 = Number(ds2.split('.')[0]);
          var f1 = Number(ds1.split('.')[1]), f2 = Number(ds2.split('.')[1]);
          var mis2 = (dop === '+' ? (w1 + w2) : (w1 - w2)) + ((dop === '+' ? (f1 + f2) : (f1 - f2)) / Math.pow(10, maxD));
          if (close(gotN, mis1) || close(gotN, mis2)) return 'diag_decimal_place';
        }
      }
    }

    if (gotN !== null && expN !== null && expN !== 0) {
      if (close(gotN, -expN)) return 'diag_sign_error';
      var sgnM = /(^|[^0-9a-z)])(-\d+(?:\.\d+)?)\s*([+-])\s*([+-]?\d+(?:\.\d+)?)/.exec(p);
      if (sgnM) {
        var sa1 = Number(sgnM[2]), sb1 = Number(sgnM[4]);
        var absSum = Math.abs(sa1) + Math.abs(sb1);
        var absDiff = Math.abs(Math.abs(sa1) - Math.abs(sb1));
        if (close(gotN, absSum) || close(gotN, -absSum) || close(gotN, absDiff) || close(gotN, -absDiff)) return 'diag_sign_error';
      }
    }

    return '';
  }

  function spokenMathText(raw, langCode, stationBilingual) {
    var mr = mathRender();
    if (mr && typeof mr.toSpokenMath === 'function') {
      return mr.toSpokenMath(raw, langCode, stationBilingual);
    }
    var s = cleanLatexCommands(raw);
    if (!s) return '';
    s = s.replace(/\\(?:d|t)?frac\s*\{([^}]+)\}\s*\{([^}]+)\}/gi, '$1/$2')
      .replace(/\\sqrt\s*\{([^}]+)\}/gi, ' square root of $1 ');
    var fw = { '1/2': 'one half', '1/3': 'one third', '2/3': 'two thirds', '1/4': 'one fourth', '3/4': 'three fourths', '1/5': 'one fifth', '1/8': 'one eighth', '3/8': 'three eighths', '5/8': 'five eighths', '7/8': 'seven eighths' };
    s = s.replace(/\b(\d+)\s+(\d{1,3})\s*\/\s*(\d{1,3})\b/g, function (_, w, n, d) {
      return w + ' and ' + (fw[n + '/' + d] || (n + ' over ' + d));
    });
    s = s.replace(/\b(\d{1,3})\s*\/\s*(\d{1,3})(?![0-9/])/g, function (_, n, d) {
      return fw[n + '/' + d] || (n + ' over ' + d);
    });
    s = s.replace(/\u00B2|\^\s*\{\s*2\s*\}|\^2\b/g, ' squared')
      .replace(/\u00B3|\^\s*\{\s*3\s*\}|\^3\b/g, ' cubed')
      .replace(/\^\s*\{([^}]+)\}/g, ' to the power of $1')
      .replace(/\^([+-]?[A-Za-z0-9]+)/g, ' to the power of $1');
    s = s.replace(/(^|[(=+:,;\u00D7\u00F7\u2264\u2265\u2260]\s*|\b(?:is|of|to|or|and|equals)\s+)[-\u2212]\s*(\d|[A-Za-z])/g, '$1negative $2')
      .replace(/([A-Za-z0-9)\]])\s*[-\u2212]\s*([A-Za-z0-9(])/g, '$1 minus $2');
    s = s.replace(/\u2264/g, ' is less than or equal to ')
      .replace(/\u2265/g, ' is greater than or equal to ')
      .replace(/\u2260/g, ' is not equal to ')
      .replace(/\u00B1/g, ' plus or minus ')
      .replace(/\u221A/g, ' square root of ')
      .replace(/\u03C0/g, ' pi ')
      .replace(/\u00D7/g, ' times ')
      .replace(/\u00F7/g, ' divided by ')
      .replace(/\+/g, ' plus ')
      .replace(/=/g, ' equals ')
      .replace(/\u2212/g, ' minus ');
    return s.replace(/\s+/g, ' ').trim();
  }

  // ---------------------------------------------------------------------------
  // Canonical Normalizers for all 7 Activity Kinds
  // ---------------------------------------------------------------------------
  function extractTitle(d, fallback) {
    if (typeof d.title === 'string' && d.title.trim()) return str(d.title, 80);
    if (isObj(d.title) && isObj(d.title.text) && typeof d.title.text.headline === 'string' && d.title.text.headline.trim()) {
      return str(d.title.text.headline, 80);
    }
    return str(d.shortTitle || d.name || d.topic || d.sourceTopic || d.headline || fallback || 'Offline Activity', 80);
  }

  function normalizeQuiz(d, imagesOut) {
    var rawQs = Array.isArray(d.questions) ? d.questions
      : Array.isArray(d.items) ? d.items
      : Array.isArray(d.problems) ? d.problems
      : [];
    var items = [];
    if (!rawQs.length && Array.isArray(d.terms) && d.terms.length >= 2) {
      var cleanTerms = d.terms.filter(isObj).map(function (t) {
        return { term: str(t.term || t.word, 80), def: str(t.def || t.definition || t.meaning, 260) };
      }).filter(function (t) { return t.term && t.def; }).slice(0, 15);
      for (var ti = 0; ti < cleanTerms.length; ti++) {
        var opts = [cleanTerms[ti].term];
        for (var tj = 0; tj < cleanTerms.length && opts.length < 4; tj++) {
          var cand = cleanTerms[(ti + tj + 1) % cleanTerms.length].term;
          if (opts.indexOf(cand) < 0) opts.push(cand);
        }
        opts.sort(function (a, b) { return a.toLowerCase().localeCompare(b.toLowerCase()); });
        items.push({
          id: 'gl-' + (ti + 1),
          word: 'Question ' + (ti + 1),
          prompt: 'Which term matches this meaning: ' + cleanTerms[ti].def,
          questionKind: 'mc',
          choices: opts,
          answer: cleanTerms[ti].term,
        });
      }
      return items;
    }
    var seenQuizIds = Object.create(null);
    for (var i = 0; i < rawQs.length && items.length < 30; i++) {
      var q = rawQs[i];
      if (!isObj(q)) continue;
      var stem = str(q.question || q.prompt || q.stem || q.text, 400);
      var stim = str(q.stimulus || '', 260);
      var prompt = stim && stem && stem.indexOf(stim.slice(0, 32)) < 0 ? str(stim + ' — ' + stem, 400) : stem;
      if (!prompt) continue;
      var rawOpts = Array.isArray(q.options) ? q.options : Array.isArray(q.choices) ? q.choices : [];
      var choices = rawOpts.map(function (c) {
        if (typeof c === 'string') return str(c, 180);
        if (isObj(c)) return str(c.text || c.label || c.value, 180);
        return '';
      }).filter(Boolean).slice(0, 6);

      var qKind = choices.length >= 2 ? 'mc' : 'short';
      var ans = '';
      if (qKind === 'mc') {
        var idx = Number.isInteger(q.correctIndex) ? q.correctIndex
          : Number.isInteger(q.answerIndex) ? q.answerIndex
          : (typeof q.correctAnswer === 'number' && Number.isInteger(q.correctAnswer) ? q.correctAnswer : -1);
        if (idx >= 0 && idx < choices.length) ans = choices[idx];
        else if (typeof q.correctAnswer === 'string' && q.correctAnswer.trim()) ans = str(q.correctAnswer, 180);
        else if (typeof q.answer === 'string' && q.answer.trim()) ans = str(q.answer, 180);
        else if (typeof q.expectedAnswer === 'string' && q.expectedAnswer.trim()) ans = str(q.expectedAnswer, 180);
        else ans = choices[0];
        if (ans === '?') continue;
      } else {
        ans = str(q.answer != null ? q.answer : (q.correctAnswer != null ? q.correctAnswer : q.expectedAnswer), 180);
        if (!ans || ans === '?') continue;
      }

      var accept = Array.isArray(q.acceptableAnswers)
        ? q.acceptableAnswers.map(function (a) { return str(a, 180); }).filter(Boolean).slice(0, 8)
        : [];
      if (ans && accept.indexOf(ans) < 0) accept.unshift(ans);

      var stepHint = '';
      if (Array.isArray(q.steps) && q.steps.length) {
        stepHint = q.steps.map(function (st) {
          return isObj(st) ? str(st.explanation || st.text, 120) : str(st, 120);
        }).filter(Boolean).slice(0, 2).join(' ');
      }

      var rawQId = str(q.id, 40) || ('qz-' + (items.length + 1));
      var uniqueQId = rawQId;
      if (seenQuizIds[uniqueQId]) {
        var dupN = 2;
        while (seenQuizIds[rawQId.slice(0, 34) + '-' + dupN]) dupN++;
        uniqueQId = rawQId.slice(0, 34) + '-' + dupN;
      }
      seenQuizIds[uniqueQId] = true;
      var item = {
        id: uniqueQId,
        word: 'Question ' + (items.length + 1),
        prompt: prompt,
        questionKind: qKind,
        choices: qKind === 'mc' ? choices : [],
        answer: ans,
        acceptableAnswers: qKind === 'short' ? accept : undefined,
        hint: str(q.hint || q.explanation || q.rationale || stepHint, 300) || undefined,
        workedExample: str(q.workedExample || q.worked_example || q.example, 280) || undefined,
        imageNote: str(q.imageNote, 240) || undefined,
      };
      var imgUri = str(q.image || q.img || q.imageUrl);
      if (imgUri && RASTER_IMG_RE.test(imgUri)) {
        var imgKey = 'qz_img_' + (items.length + 1);
        imagesOut[imgKey] = imgUri;
        item.imageId = imgKey;
        item.imageAlt = str(q.imageAlt || q.alt, 180);
      }
      items.push(item);
    }
    return items;
  }

  function normalizeMathSet(d, imagesOut) {
    var collected = [];
    function pushGroup(list, label) {
      if (!Array.isArray(list)) return;
      for (var i = 0; i < list.length && collected.length < 40; i++) {
        if (isObj(list[i])) collected.push({ raw: list[i], sectionLabel: label || '' });
      }
    }
    if (Array.isArray(d.problems) && d.problems.length) {
      pushGroup(d.problems, '');
    }
    if (Array.isArray(d.sections) && d.sections.length) {
      d.sections.forEach(function (sec, si) {
        if (!isObj(sec)) return;
        var sLbl = str(sec.title || sec.heading || sec.label || sec.name || ('Section ' + (si + 1)), 80);
        pushGroup(sec.problems || sec.questions || sec.items, sLbl);
      });
    }
    if (Array.isArray(d.tiers) && d.tiers.length) {
      d.tiers.forEach(function (t, ti) {
        if (!isObj(t)) return;
        var tLbl = str(t.label || t.name || t.title || t.tier || ('Tier ' + (ti + 1)), 80);
        pushGroup(t.problems || t.questions || t.items, tLbl);
      });
    }
    if (Array.isArray(d.levels) && d.levels.length) {
      d.levels.forEach(function (lv, li) {
        if (!isObj(lv)) return;
        var lLbl = str(lv.label || lv.name || lv.title || lv.level || ('Level ' + (li + 1)), 80);
        pushGroup(lv.problems || lv.questions || lv.items, lLbl);
      });
    }
    if (Array.isArray(d.days) && d.days.length) {
      d.days.forEach(function (dy, di) {
        if (!isObj(dy)) return;
        var dLbl = str(dy.label || dy.title || dy.day || ('Day ' + (di + 1)), 80);
        pushGroup(dy.problems || dy.questions || dy.items, dLbl);
      });
    }
    if (Array.isArray(d.spirals) && d.spirals.length) {
      d.spirals.forEach(function (sp, spi) {
        if (!isObj(sp)) return;
        var spLbl = str(sp.label || sp.title || ('Spiral ' + (spi + 1)), 80);
        pushGroup(sp.problems || sp.questions || sp.items, spLbl);
      });
    }
    if (Array.isArray(d.maze) && d.maze.length) {
      pushGroup(d.maze, 'Fluency Maze');
    } else if (Array.isArray(d.cells) && d.cells.length) {
      pushGroup(d.cells, 'Fluency Maze');
    }
    if (!collected.length) {
      if (Array.isArray(d.questions) && d.questions.length) pushGroup(d.questions, '');
      else if (Array.isArray(d.items) && d.items.length) pushGroup(d.items, '');
    }

    var TASK_VERBS = {
      simplify: 'Simplify', solve: 'Solve', evaluate: 'Evaluate', factor: 'Factor',
      graph: 'Graph', compute: 'Compute', convert: 'Convert', prove: 'Explain'
    };
    var items = [];
    var seenIds = Object.create(null);

    for (var i = 0; i < collected.length && items.length < 40; i++) {
      var q = collected[i].raw;
      var secLbl = str(q.sectionLabel || q.tier || q.level || collected[i].sectionLabel, 80);
      var stem = str(q.question || q.prompt || q.problem || q.stem || q.text, 500);
      var expr = str(q.expression || q.latex || q.equation, 300);
      var taskType = str(q.taskType, 30).toLowerCase();
      if (!stem && expr) {
        stem = (own(TASK_VERBS, taskType) ? (TASK_VERBS[taskType] + ': ') : 'Solve: ') + expr;
        expr = '';
      } else if (stem && own(TASK_VERBS, taskType)) {
        var verb = TASK_VERBS[taskType];
        if (!new RegExp('^' + verb + '\\b', 'i').test(stem) && stem.indexOf('?') < 0 && !/^(?:solve|find|simplify|evaluate|factor|compute|convert|calculate|write|what|which|how)\b/i.test(stem)) {
          stem = verb + ': ' + stem;
        }
      }
      if (!stem) continue;
      if (expr && expr === stem) expr = '';

      var rawOpts = Array.isArray(q.options) ? q.options : (Array.isArray(q.choices) ? q.choices : (Array.isArray(q.paths) ? q.paths : []));
      var choices = rawOpts.map(function (c) {
        if (typeof c === 'string' || typeof c === 'number') return str(c, 180);
        if (isObj(c)) return str(c.text || c.label || c.value || c.answer, 180);
        return '';
      }).filter(Boolean).slice(0, 6);

      var qKind = choices.length >= 2 ? 'mc' : 'short';
      var ans = '';
      if (qKind === 'mc') {
        var idx = Number.isInteger(q.correctIndex) ? q.correctIndex
          : Number.isInteger(q.answerIndex) ? q.answerIndex
          : (typeof q.correctAnswer === 'number' && Number.isInteger(q.correctAnswer) ? q.correctAnswer : -1);
        if (idx >= 0 && idx < choices.length) ans = choices[idx];
        else if (q.correctAnswer != null && String(q.correctAnswer).trim()) ans = str(q.correctAnswer, 180);
        else if (q.answer != null && String(q.answer).trim()) ans = str(q.answer, 180);
        else if (q.expectedAnswer != null && String(q.expectedAnswer).trim()) ans = str(q.expectedAnswer, 180);
        else ans = choices[0];
        if (ans === '?') continue;
      } else {
        var rawAns = q.answer != null ? q.answer : (q.correctAnswer != null ? q.correctAnswer : (q.correct_answer != null ? q.correct_answer : q.expectedAnswer));
        ans = str(rawAns, 200);
        if (!ans || ans === '?') continue;
      }

      var accept = Array.isArray(q.acceptableAnswers)
        ? q.acceptableAnswers.map(function (a) { return str(a, 200); }).filter(Boolean).slice(0, 8)
        : [];
      if (ans && accept.indexOf(ans) < 0) accept.unshift(ans);

      // Preserve ALL worked-solution steps (expression/latex + explanation/text) without truncation!
      var normSteps = [];
      if (Array.isArray(q.steps) && q.steps.length) {
        for (var si = 0; si < q.steps.length && normSteps.length < 16; si++) {
          var st = q.steps[si];
          if (typeof st === 'string') {
            var sClean = str(st, 400);
            if (sClean) normSteps.push({ expression: '', explanation: sClean });
          } else if (isObj(st)) {
            var sExpr = str(st.expression || st.latex || st.math, 300);
            var sExpl = str(st.explanation || st.text || st.description, 400);
            if (sExpr || sExpl) normSteps.push({ expression: sExpr, explanation: sExpl });
          }
        }
      }

      var rawId = str(q.id, 40) || ('mth-' + (items.length + 1));
      var uniqueId = rawId;
      if (seenIds[uniqueId]) {
        var dn = 2;
        while (seenIds[rawId.slice(0, 34) + '-' + dn]) dn++;
        uniqueId = rawId.slice(0, 34) + '-' + dn;
      }
      seenIds[uniqueId] = true;

      var rawMathKind = str(q.mathKind || q.answerKind || q.kind, 32).toLowerCase();
      var validMathKind = /^(?:scientific|ratio|compound_inequality|inequality|equation|ordered_pair|expression|binomial|fraction|decimal|number|integer|symbol|time)$/.test(rawMathKind) ? rawMathKind : '';
      var item = {
        id: uniqueId,
        word: 'Problem ' + (items.length + 1),
        prompt: stem,
        expression: expr || undefined,
        sectionLabel: secLbl || undefined,
        questionKind: qKind,
        mathKind: validMathKind || undefined,
        choices: qKind === 'mc' ? choices : [],
        answer: ans,
        acceptableAnswers: qKind === 'short' ? accept : undefined,
        steps: normSteps.length ? normSteps : undefined,
        hint: str(q.hint || q.rationale || q.explanation, 360) || undefined,
        workedExample: str(q.workedExample || q.worked_example || q.example, 320) || undefined,
        realWorld: str(q.realWorld || q.real_world, 280) || undefined,
        imageNote: str(q.imageNote, 240) || undefined,
      };
      var imgUri = str(q.image || q.img || q.imageUrl);
      if (imgUri && RASTER_IMG_RE.test(imgUri)) {
        var imgKey = 'mth_img_' + (items.length + 1);
        imagesOut[imgKey] = imgUri;
        item.imageId = imgKey;
        item.imageAlt = str(q.imageAlt || q.alt, 180);
      }
      items.push(item);
    }
    return items;
  }

  function normalizeCloze(d) {
    var passage = str(d.passage || d.text || d.body || '', 4000);
    var rawBlanks = Array.isArray(d.blanks) ? d.blanks : [];
    var segments = [];
    var blanks = [];
    var explicitBank = Array.isArray(d.wordBank) && d.wordBank.length > 0;
    var wordBank = explicitBank ? d.wordBank.map(function (w) { return str(w, 80); }).filter(Boolean) : [];

    // Case 1: Inline [[answer]] or {{answer}} markers in passage
    var markerRe = /\[\[([^\]]{1,80})\]\]|\{\{([^}]{1,80})\}\}/g;
    if (passage && markerRe.test(passage)) {
      markerRe.lastIndex = 0;
      var last = 0, m, bi = 0;
      while ((m = markerRe.exec(passage)) && bi < 12) {
        if (m.index > last) segments.push({ type: 'text', text: passage.slice(last, m.index) });
        var ans = str(m[1] || m[2], 80);
        var bMeta = rawBlanks[bi] || {};
        var bChoices = Array.isArray(bMeta.choices) ? bMeta.choices.map(function (c) { return str(c, 80); }).filter(Boolean) : [];
        if (bChoices.length && bChoices.indexOf(ans) < 0) bChoices.push(ans);
        blanks.push({
          id: 'b' + (bi + 1),
          answer: ans,
          choices: bChoices,
          hint: str(bMeta.hint, 160),
        });
        segments.push({ type: 'blank', blankIndex: bi });
        if (wordBank.indexOf(ans) < 0) wordBank.push(ans);
        last = m.index + m[0].length;
        bi++;
      }
      if (last < passage.length) segments.push({ type: 'text', text: passage.slice(last) });
    } else if (passage && rawBlanks.length) {
      // Case 2: [blank] or ___ placeholders paired with blanks[]
      var phRe = /\[blank\]|_{3,}/gi;
      var last2 = 0, m2, bi2 = 0;
      while ((m2 = phRe.exec(passage)) && bi2 < rawBlanks.length && bi2 < 12) {
        if (m2.index > last2) segments.push({ type: 'text', text: passage.slice(last2, m2.index) });
        var b = rawBlanks[bi2];
        var bAns = str(typeof b === 'string' ? b : (b.answer || b.word || b.term), 80);
        var bCh = isObj(b) && Array.isArray(b.choices) ? b.choices.map(function (c) { return str(c, 80); }).filter(Boolean) : [];
        if (bAns && bAns !== '?') {
          if (bCh.length && bCh.indexOf(bAns) < 0) bCh.push(bAns);
          blanks.push({ id: 'b' + (bi2 + 1), answer: bAns, choices: bCh, hint: isObj(b) ? str(b.hint, 160) : '' });
          segments.push({ type: 'blank', blankIndex: blanks.length - 1 });
          if (wordBank.indexOf(bAns) < 0) wordBank.push(bAns);
        }
        last2 = m2.index + m2[0].length;
        bi2++;
      }
      if (last2 < passage.length) segments.push({ type: 'text', text: passage.slice(last2) });
    } else if (passage && Array.isArray(d.glossary) && d.glossary.length) {
      // Case 3: Main-app passage + glossary terms -> deterministic cloze blanks
      var terms = d.glossary.map(function (g) {
        return isObj(g) ? { term: str(g.term || g.word, 60), hint: str(g.definition || g.meaning, 160) } : null;
      }).filter(function (g) { return g && g.term.length >= 2; }).slice(0, 8);

      var hits = [];
      terms.forEach(function (t) {
        var esc = t.term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        var re = new RegExp('\\b' + esc + '\\b', 'i');
        var hit = re.exec(passage);
        if (hit) hits.push({ start: hit.index, end: hit.index + hit[0].length, matched: hit[0], hint: t.hint });
      });
      hits.sort(function (a, b) { return a.start - b.start; });
      var nonOverlap = [];
      hits.forEach(function (h) {
        if (!nonOverlap.length || h.start >= nonOverlap[nonOverlap.length - 1].end) nonOverlap.push(h);
      });
      var cur = 0;
      nonOverlap.forEach(function (h, hi) {
        if (h.start > cur) segments.push({ type: 'text', text: passage.slice(cur, h.start) });
        blanks.push({ id: 'b' + (hi + 1), answer: h.matched, choices: [], hint: h.hint });
        segments.push({ type: 'blank', blankIndex: hi });
        if (wordBank.indexOf(h.matched) < 0) wordBank.push(h.matched);
        cur = h.end;
      });
      if (cur < passage.length) segments.push({ type: 'text', text: passage.slice(cur) });
    }

    if (!blanks.length) return [];

    // Deterministic sorted word bank (never reveals blank order!)
    var hasPerBlankChoices = blanks.some(function (b) { return Array.isArray(b.choices) && b.choices.length >= 2; });
    var sortedBank = wordBank.slice().sort(function (a, b) { return a.toLowerCase().localeCompare(b.toLowerCase()); });
    blanks.forEach(function (b) {
      if (!b.choices.length && sortedBank.length >= 2) b.choices = sortedBank.slice();
      else if (b.choices.length >= 2) b.choices = b.choices.slice().sort(function (a, c) { return a.toLowerCase().localeCompare(c.toLowerCase()); });
    });

    return [{
      id: 'cloze-1',
      word: extractTitle(d, 'Cloze Passage'),
      prompt: str(d.prompt || d.instructions || 'Complete each blank in the passage using the word bank or dropdown choices.', 300),
      segments: segments,
      blanks: blanks,
      wordBank: (!explicitBank && hasPerBlankChoices) ? undefined : sortedBank,
      answer: blanks.map(function (b) { return b.answer; }).join('|'),
      hint: str(d.hint, 240) || undefined,
      workedExample: str(d.workedExample || d.worked_example || d.example, 280) || undefined,
    }];
  }

  function normalizeConceptSort(d) {
    var rawCats = Array.isArray(d.categories) ? d.categories : [];
    var catMap = Object.create(null);
    var categories = rawCats.slice(0, 6).map(function (c, ci) {
      var label = typeof c === 'string' ? str(c, 60) : str(c && (c.label || c.name || c.title), 60);
      if (!label) return null;
      var id = slug((isObj(c) && c.id) || label, 24) || ('cat-' + (ci + 1));
      catMap[id.toLowerCase()] = id;
      catMap[label.toLowerCase()] = id;
      return {
        id: id,
        label: label,
        description: isObj(c) ? str(c.description || c.hint, 120) : '',
      };
    }).filter(Boolean);
    if (categories.length < 2) return [];

    var rawCards = Array.isArray(d.cards) ? d.cards : Array.isArray(d.items) ? d.items : [];
    var cards = rawCards.slice(0, 24).map(function (it, ii) {
      if (!isObj(it)) return null;
      var text = str(it.text || it.content || it.label || it.word, 120);
      if (!text) return null;
      var rawCat = str(it.category || it.categoryId || it.bucket || it.correctCategory || it.group, 60).toLowerCase();
      if (!rawCat || rawCat === '?') return null;
      var resolvedCat = catMap[rawCat] || categories[0].id;
      var detail = str(it.detail || it.description || it.imageNote, 160);
      return {
        id: str(it.id, 30) || ('card-' + (ii + 1)),
        text: text,
        detail: detail || undefined,
        category: resolvedCat,
      };
    }).filter(Boolean);
    if (cards.length < 2) return [];

    return [{
      id: 'sort-1',
      word: extractTitle(d, 'Concept Sort'),
      prompt: str(d.prompt || d.instructions || 'Place each card into the category that fits best.', 300),
      hint: str(d.hint, 240) || undefined,
      workedExample: str(d.workedExample || d.worked_example || d.example, 280) || undefined,
      categories: categories,
      cards: cards,
    }];
  }

  function normalizeTimeline(d) {
    var steps = [];
    if (Array.isArray(d.events) && d.events.length) {
      var evs = d.events.filter(isObj).slice(0, 10).map(function (e, ei) {
        var sd = isObj(e.start_date) ? e.start_date : {};
        var rawYr = sd.year != null && String(sd.year).trim() !== '' ? sd.year
          : (e.year != null && String(e.year).trim() !== '' ? e.year : NaN);
        var yr = Number(rawYr);
        var rawMo = sd.month != null && String(sd.month).trim() !== '' ? Number(sd.month) : 0;
        var rawDy = sd.day != null && String(sd.day).trim() !== '' ? Number(sd.day) : 0;
        var mo = isFinite(rawMo) ? rawMo : 0;
        var dy = isFinite(rawDy) ? rawDy : 0;
        var sortKey = isFinite(yr) ? (yr * 10000 + mo * 100 + dy) : ei;
        var dateLabel = isFinite(yr)
          ? (String(yr) + (mo > 0 ? '-' + (mo < 10 ? '0' + mo : mo) : '') + (dy > 0 ? '-' + (dy < 10 ? '0' + dy : dy) : ''))
          : str(e.date || e.label || ('Event ' + (ei + 1)), 40);
        var headline = isObj(e.text) ? str(e.text.headline, 120) : str(e.title || e.headline || e.label, 120);
        var body = isObj(e.text) ? str(e.text.text, 240) : str(e.description || e.summary || e.text, 240);
        var label = headline || dateLabel;
        var text = body ? (headline && body !== headline ? (dateLabel + ': ' + body) : body) : (dateLabel + ' - ' + label);
        var checkText = body || headline || 'Event';
        var checkLabel = headline || '';
        return { sortKey: sortKey, id: 'ev-' + (ei + 1), label: label, text: text, dateLabel: dateLabel, checkText: checkText, checkLabel: checkLabel };
      });
      evs.sort(function (a, b) { return a.sortKey - b.sortKey; });
      steps = evs.map(function (e, i) {
        return { id: 's' + (i + 1), label: e.label, text: e.text, dateLabel: e.dateLabel, checkText: e.checkText, checkLabel: e.checkLabel };
      });
    } else if (Array.isArray(d.items) && d.items.length >= 2 && isObj(d.items[0]) && (d.items[0].date || d.items[0].event)) {
      steps = d.items.filter(isObj).slice(0, 10).map(function (it, i) {
        var dateVal = str(it.date, 60);
        var lbl = str(it.date || it.label || it.title || ('Event ' + (i + 1)), 60);
        var txt = str(it.event || it.description || it.text || it.summary, 240);
        if (!txt) return null;
        var outStep = { id: 's' + (i + 1), label: lbl, text: txt };
        if (dateVal) {
          outStep.dateLabel = dateVal;
          outStep.checkLabel = str(it.title || it.label, 60);
        }
        return outStep;
      }).filter(Boolean);
    } else if (Array.isArray(d.steps) && d.steps.length) {
      steps = d.steps.slice(0, 10).map(function (s, i) {
        if (typeof s === 'string') return { id: 's' + (i + 1), label: 'Step ' + (i + 1), text: str(s, 240) };
        if (isObj(s)) {
          var t = str(s.text || s.description || s.label, 240);
          if (!t) return null;
          return { id: str(s.id, 24) || ('s' + (i + 1)), label: str(s.label || s.title || ('Step ' + (i + 1)), 80), text: t };
        }
        return null;
      }).filter(Boolean);
    }
    if (steps.length < 3) return [];
    return [{
      id: 'timeline-1',
      word: extractTitle(d, 'Timeline Sequence'),
      prompt: str(d.prompt || d.instructions || d.progressionLabel || (isObj(d.title) && isObj(d.title.text) ? d.title.text.text : '') || 'Put these events in chronological order from earliest to latest.', 300),
      hint: str(d.hint, 240) || 'Look for dates, causes, and what had to happen first.',
      workedExample: str(d.workedExample || d.worked_example || d.example, 280) || undefined,
      steps: steps,
    }];
  }

  function normalizeWriting(d) {
    var passageTitle = str(d.passageTitle || d.sourceTitle || '', 120);
    var passageParts = [];
    if (typeof d.historicalContext === 'string' && d.historicalContext.trim()) passageParts.push(str(d.historicalContext, 1200));
    if (typeof d.passage === 'string' && d.passage.trim()) passageParts.push(str(d.passage, 2500));
    if (Array.isArray(d.documents) && d.documents.length) {
      if (!passageTitle) passageTitle = 'Source Documents (' + d.documents.length + ')';
      d.documents.slice(0, 6).forEach(function (doc, di) {
        if (!isObj(doc)) return;
        var head = str(doc.title || doc.label || ('Document ' + (di + 1)), 100);
        var src = str(doc.source || doc.attribution || doc.author, 120);
        var body = str(doc.excerpt || doc.text || doc.content || doc.body, 900);
        if (body) passageParts.push(head + (src ? ' (' + src + ')' : '') + ': ' + body);
      });
    }
    var rawFrames = Array.isArray(d.frames) ? d.frames
      : Array.isArray(d.sentenceFrames) ? d.sentenceFrames
      : (Array.isArray(d.items) && d.items.length && isObj(d.items[0]) && typeof d.items[0].text === 'string') ? d.items
      : typeof d.scaffoldParagraph === 'string' && d.scaffoldParagraph.trim() ? [d.scaffoldParagraph] : [];
    var frames = rawFrames.map(function (f) {
      return typeof f === 'string' ? str(f, 240) : (isObj(f) ? str(f.text || f.frame || f.template, 240) : '');
    }).filter(Boolean).slice(0, 6);

    var rawStarters = Array.isArray(d.starters) ? d.starters
      : Array.isArray(d.sentenceStarters) ? d.sentenceStarters
      : (typeof d.thesisStarter === 'string' && d.thesisStarter.trim() ? [d.thesisStarter] : []);
    var starters = rawStarters.map(function (s) {
      return typeof s === 'string' ? str(s, 200) : (isObj(s) ? str(s.text || s.starter, 200) : '');
    }).filter(Boolean).slice(0, 6);

    var wordBank = (Array.isArray(d.wordBank) ? d.wordBank : Array.isArray(d.vocabulary) ? d.vocabulary : [])
      .map(function (w) { return typeof w === 'string' ? str(w, 60) : (isObj(w) ? str(w.term || w.word, 60) : ''); })
      .filter(Boolean).slice(0, 16);

    var checklist = Array.isArray(d.checklist)
      ? parseRubricChecklist(d.checklist)
      : parseRubricChecklist(d.rubric);

    if (!frames.length) {
      frames = [
        'According to the evidence, ___ because ___.',
        'One important detail is ___, which shows ___.',
      ];
    }
    if (!starters.length) {
      starters = [
        'The evidence shows that...',
        'This matters because...',
      ];
    }
    if (!checklist.length) {
      checklist = [
        'I answered the prompt clearly.',
        'I used specific evidence or key words.',
        'I re-read my writing for clarity.',
      ];
    }

    var prompt = str(d.prompt || d.synthesisPrompt || d.essentialQuestion || d.question || d.instructions || 'Use the evidence and supports below to write your response.', 400);
    return [{
      id: 'write-1',
      word: extractTitle(d, 'Tiered Writing Response'),
      prompt: prompt,
      hint: str(d.hint, 260) || undefined,
      workedExample: str(d.workedExample || d.worked_example || d.example, 280) || undefined,
      passageTitle: passageTitle || undefined,
      passage: passageParts.join('\n\n') || undefined,
      minWords: Math.max(5, Math.min(200, Number(d.minWords) || 15)),
      wordBank: wordBank,
      frames: frames,
      starters: starters,
      checklist: checklist,
    }];
  }

  function normalizeAdventure(d) {
    var title = extractTitle(d, 'Interactive Adventure');
    var scenes = [];
    var startId = '';

    // Case 1: Connected Escape Room ({ areas, nodes, mission, debrief, exitNodeId })
    if (Array.isArray(d.nodes) && d.nodes.length) {
      var areaNames = Object.create(null);
      (Array.isArray(d.areas) ? d.areas : []).forEach(function (a) {
        if (isObj(a) && a.id) areaNames[String(a.id)] = str(a.name, 80);
      });
      var nodes = d.nodes.filter(isObj).slice(0, 16);
      var rewardNames = Object.create(null);
      nodes.forEach(function (n) {
        if (isObj(n.reward) && n.reward.id) rewardNames[String(n.reward.id)] = str(n.reward.name || n.reward.id, 80);
      });

      var hubChoices = nodes.map(function (n, ni) {
        var nid = str(n.id, 40) || ('node-' + (ni + 1));
        var reqs = Array.isArray(n.requires) ? n.requires.map(function (r) { return str(r, 40); }).filter(Boolean) : [];
        return {
          label: (areaNames[String(n.areaId)] ? '[' + areaNames[String(n.areaId)] + '] ' : '') + str(n.name || ('Station ' + (ni + 1)), 100),
          to: nid,
          requires: reqs,
          requiresLabels: reqs.map(function (r) { return rewardNames[r] || r; }),
        };
      });

      startId = 'hub';
      scenes.push({
        id: 'hub',
        title: title,
        area: 'Mission Hub',
        text: str(d.mission || d.intro || 'Investigate each station, collect clues, and unlock the final exit.', 1200),
        ending: false,
        choices: hubChoices,
      });

      nodes.forEach(function (n, ni) {
        var nid = str(n.id, 40) || ('node-' + (ni + 1));
        var isExit = n.type === 'unlock' || nid === str(d.exitNodeId, 40);
        var reward = isObj(n.reward) ? {
          id: str(n.reward.id, 40) || ('clue-' + (ni + 1)),
          name: str(n.reward.name || ('Clue ' + (ni + 1)), 80),
          text: str(n.reward.text, 300),
        } : null;

        var puzzle = null;
        if (n.type === 'configure' && Array.isArray(n.controls) && n.controls.length) {
          var firstCtrl = n.controls[0];
          var opts = Array.isArray(firstCtrl.options) ? firstCtrl.options.map(function (o) { return str(o, 120); }).filter(Boolean) : [];
          var cIdx = Number.isInteger(firstCtrl.correctIndex) ? firstCtrl.correctIndex : 0;
          if (opts.length >= 2) {
            puzzle = {
              kind: 'mc',
              prompt: str(firstCtrl.label || n.instruction || 'Select the matching setting to unlock this station.', 240),
              choices: opts,
              answer: opts[cIdx] || opts[0],
              hints: Array.isArray(n.hints) ? n.hints.map(function (h) { return str(h, 240); }).filter(Boolean).slice(0, 3) : [],
            };
          }
        } else if (n.type === 'sequence' && Array.isArray(n.items) && n.items.length >= 2) {
          var order = Array.isArray(n.order) && n.order.length === n.items.length
            ? n.order
            : n.items.map(function (_, idx) { return idx; });
          var ansSeq = order.map(function (idx) { return String(idx + 1); }).join('-');
          var numbered = n.items.map(function (it, idx) { return (idx + 1) + ') ' + str(it, 100); }).join(' | ');
          puzzle = {
            kind: 'code',
            prompt: str(n.instruction || 'Enter the correct step numbers separated by dashes (for example 2-1-3): ', 200) + ' ' + numbered,
            answer: ansSeq,
            hints: Array.isArray(n.hints) ? n.hints.map(function (h) { return str(h, 240); }).filter(Boolean).slice(0, 3) : [],
          };
        } else if (typeof n.answer === 'string' && n.answer.trim()) {
          puzzle = {
            kind: 'code',
            prompt: str(n.instruction || n.puzzle || 'Solve the clue to unlock this station.', 240),
            answer: str(n.answer, 80),
            hints: Array.isArray(n.hints) ? n.hints.map(function (h) { return str(h, 240); }).filter(Boolean).slice(0, 3) : [],
          };
        }

        scenes.push({
          id: nid,
          title: str(n.name || ('Station ' + (ni + 1)), 100),
          area: areaNames[String(n.areaId)] || '',
          text: [str(n.description, 800), str(n.instruction, 500)].filter(Boolean).join('\n\n'),
          ending: isExit,
          debrief: isExit ? str(d.debrief || n.explanation || 'You combined every clue and completed the mission.', 800) : '',
          reward: reward,
          puzzle: puzzle,
          choices: isExit ? [] : [{ label: 'Return to Mission Hub', to: 'hub' }],
        });
      });
    } else if (Array.isArray(d.rooms) && d.rooms.length) {
      // Case 2: Generic linear/branching Escape Rooms
      var rooms = d.rooms.filter(isObj).slice(0, 16);
      startId = str(rooms[0].id, 40) || 'room-1';
      rooms.forEach(function (rm, ri) {
        var rid = str(rm.id, 40) || ('room-' + (ri + 1));
        var nextId = str(rm.next, 40) || (ri + 1 < rooms.length ? (str(rooms[ri + 1].id, 40) || ('room-' + (ri + 2))) : '');
        var hasPuzzle = !!(rm.puzzle && rm.answer);
        scenes.push({
          id: rid,
          title: str(rm.title || rm.name || ('Room ' + (ri + 1)), 100),
          text: str(rm.text || rm.description || rm.story, 1200),
          ending: !nextId || rm.ending === true,
          reward: rm.clue ? { id: 'clue-' + (ri + 1), name: str(rm.clueName || ('Clue ' + (ri + 1)), 60), text: str(rm.clue, 240) } : null,
          puzzle: hasPuzzle ? {
            kind: Array.isArray(rm.choices) && rm.choices.length >= 2 ? 'mc' : 'code',
            prompt: str(rm.puzzle, 240),
            choices: Array.isArray(rm.choices) ? rm.choices.map(function (c) { return str(c, 120); }).filter(Boolean) : [],
            answer: str(rm.answer, 120),
            hints: rm.hint ? [str(rm.hint, 240)] : (Array.isArray(rm.hints) ? rm.hints.map(function (h) { return str(h, 240); }).filter(Boolean).slice(0, 3) : []),
          } : null,
          choices: nextId ? [{ label: str(rm.nextLabel || 'Continue to next room', 100), to: nextId }] : [],
        });
      });
    } else {
      // Case 3: Branching Adventure Story ({ start, scenes: [...] | { id: {...} } })
      var list = Array.isArray(d.scenes) ? d.scenes
        : isObj(d.scenes) ? Object.keys(d.scenes).map(function (k) {
          var sc = d.scenes[k];
          return isObj(sc) ? Object.assign({ id: k }, sc) : null;
        }).filter(Boolean) : [];
      list.filter(isObj).slice(0, 24).forEach(function (sc, si) {
        var sid = str(sc.id, 40) || ('scene-' + (si + 1));
        var rawChoices = Array.isArray(sc.choices) ? sc.choices : Array.isArray(sc.options) ? sc.options : [];
        var choices = rawChoices.filter(isObj).slice(0, 6).map(function (c) {
          return {
            label: str(c.label || c.text, 140),
            to: str(c.to || c.next || c.goto, 40),
            requires: Array.isArray(c.requires) ? c.requires.map(function (r) { return str(r, 40); }).filter(Boolean) : [],
          };
        }).filter(function (c) { return c.label && c.to; });

        var puzzle = null;
        if (isObj(sc.puzzle) && sc.puzzle.answer) {
          puzzle = {
            kind: Array.isArray(sc.puzzle.choices) && sc.puzzle.choices.length >= 2 ? 'mc' : 'code',
            prompt: str(sc.puzzle.prompt || sc.puzzle.question || 'Solve the clue to continue.', 240),
            choices: Array.isArray(sc.puzzle.choices) ? sc.puzzle.choices.map(function (c) { return str(c, 120); }).filter(Boolean) : [],
            answer: str(sc.puzzle.answer, 120),
            hints: Array.isArray(sc.puzzle.hints) ? sc.puzzle.hints.map(function (h) { return str(h, 240); }).filter(Boolean).slice(0, 3) : (sc.puzzle.hint ? [str(sc.puzzle.hint, 240)] : []),
          };
        }

        scenes.push({
          id: sid,
          title: str(sc.title || sc.heading || ('Scene ' + (si + 1)), 100),
          text: str(sc.text || sc.narration || sc.body, 1500),
          imageNote: str(sc.imageNote || (sc.sceneImageAlt ? 'Picture description: ' + sc.sceneImageAlt : ''), 240) || undefined,
          ending: sc.ending === true || sc.isEnding === true || sc.end === true || choices.length === 0,
          reward: isObj(sc.reward) ? { id: str(sc.reward.id, 40) || ('clue-' + (si + 1)), name: str(sc.reward.name, 80), text: str(sc.reward.text, 240) }
            : (typeof sc.clue === 'string' && sc.clue.trim() ? { id: 'clue-' + (si + 1), name: 'Clue ' + (si + 1), text: str(sc.clue, 240) } : null),
          puzzle: puzzle,
          choices: choices,
        });
      });
      startId = str(d.start || d.startId, 40) || (scenes[0] ? scenes[0].id : '');
    }

    if (!scenes.length) return [];
    return [{
      id: 'adv-1',
      word: title,
      start: startId || scenes[0].id,
      scenes: scenes,
    }];
  }

  function normalizeAnchorChart(d) {
    var title = extractTitle(d, 'Anchor Chart & Study Guide');
    var rawSections = Array.isArray(d.sections) ? d.sections : [];
    var sections = rawSections.filter(isObj).slice(0, 8).map(function (s, si) {
      var heading = str(s.heading || s.title || s.label || s.name || ('Key Idea ' + (si + 1)), 100);
      var summary = str(s.summary || s.content || s.text || s.body, 600);
      var rawBullets = Array.isArray(s.bullets) ? s.bullets : Array.isArray(s.points) ? s.points : Array.isArray(s.steps) ? s.steps : Array.isArray(s.items) ? s.items : [];
      var bullets = rawBullets.map(function (b) { return typeof b === 'string' ? str(b, 200) : (isObj(b) ? str(b.text || b.label, 200) : ''); }).filter(Boolean).slice(0, 6);
      var example = str(s.example || s.workedExample, 300);
      var takeaway = str(s.takeaway || s.remember || s.rule, 240);
      if (!summary && !bullets.length && !example && !takeaway) return null;
      return {
        id: 'sec-' + (si + 1),
        heading: heading,
        summary: summary,
        bullets: bullets,
        example: example,
        takeaway: takeaway,
      };
    }).filter(Boolean);

    if (!sections.length && Array.isArray(d.branches) && d.branches.length) {
      sections = d.branches.filter(isObj).slice(0, 8).map(function (br, bi) {
        var bullets = (Array.isArray(br.items) ? br.items : []).map(function (it) { return str(typeof it === 'string' ? it : (isObj(it) ? it.text || it.label : ''), 200); }).filter(Boolean).slice(0, 6);
        return bullets.length ? { id: 'sec-' + (bi + 1), heading: str(br.title || br.heading || ('Branch ' + (bi + 1)), 100), summary: '', bullets: bullets, example: '', takeaway: '' } : null;
      }).filter(Boolean);
    }
    if (!sections.length && Array.isArray(d.cards) && d.cards.length) {
      sections = d.cards.filter(isObj).slice(0, 8).map(function (cd, ci) {
        var bullets = (Array.isArray(cd.essentialFacts) ? cd.essentialFacts : []).map(function (f) { return str(f, 200); }).filter(Boolean).slice(0, 6);
        var ex = str(cd.aiExample || cd.example || cd.mnemonic, 300);
        var tk = str(cd.mapping || cd.takeaway, 240);
        if (!bullets.length && !ex && !tk) return null;
        return { id: 'sec-' + (ci + 1), heading: str(cd.target || cd.title || ('Memory Aid ' + (ci + 1)), 100), summary: '', bullets: bullets, example: ex, takeaway: tk };
      }).filter(Boolean);
    }
    if (!sections.length && Array.isArray(d.terms) && d.terms.length) {
      sections = d.terms.filter(isObj).slice(0, 8).map(function (t, ti) {
        var term = str(t.term || t.word, 100);
        var def = str(t.def || t.definition || t.meaning, 400);
        if (!term || !def) return null;
        return { id: 'sec-' + (ti + 1), heading: term, summary: def, bullets: [], example: str(t.example, 240), takeaway: str(t.tier ? ('Vocabulary tier: ' + t.tier) : '', 120) };
      }).filter(Boolean);
    }
    if (!sections.length && Array.isArray(d.faqs) && d.faqs.length) {
      sections = d.faqs.filter(isObj).slice(0, 8).map(function (f, fi) {
        var q = str(f.question || f.q, 140);
        var a = str(f.answer || f.a, 500);
        if (!q || !a) return null;
        return { id: 'sec-' + (fi + 1), heading: q, summary: a, bullets: [], example: '', takeaway: '' };
      }).filter(Boolean);
    }
    if (!sections.length && Array.isArray(d.cues) && d.cues.length) {
      sections = d.cues.filter(isObj).slice(0, 8).map(function (c, ci) {
        var h = str(c.text || c.cue || c.heading || ('Cue ' + (ci + 1)), 100);
        var sum = str(c.guidance || c.notes || c.answer, 400);
        if (!h && !sum) return null;
        return { id: 'sec-' + (ci + 1), heading: h, summary: sum, bullets: [], example: '', takeaway: '' };
      }).filter(Boolean);
    }
    if (!sections.length && typeof d.markdown === 'string' && d.markdown.trim()) {
      sections = splitMarkdownSections(d.markdown, title).map(function (s, si) {
        return { id: 'sec-' + (si + 1), heading: s.heading, summary: s.summary, bullets: s.bullets, example: '', takeaway: '' };
      });
    }
    if (!sections.length && typeof d.body === 'string' && d.body.trim()) {
      sections = splitMarkdownSections(d.body, title).map(function (s, si) {
        return { id: 'sec-' + (si + 1), heading: s.heading, summary: s.summary, bullets: s.bullets, example: '', takeaway: '' };
      });
    }
    if (!sections.length && (Array.isArray(d.objectives) || d.hook || d.directInstruction || d.guidedPractice)) {
      var lp = [];
      if (Array.isArray(d.objectives) && d.objectives.length) {
        lp.push({ heading: 'Learning Goals', summary: '', bullets: d.objectives.map(function (o) { return str(o, 200); }).filter(Boolean).slice(0, 6) });
      }
      [['hook', 'Warm-Up'], ['directInstruction', 'Core Explanation'], ['guidedPractice', 'Guided Practice'], ['independentPractice', 'Independent Practice'], ['closure', 'Wrap-Up']].forEach(function (pair) {
        var val = d[pair[0]];
        var txt = typeof val === 'string' ? str(stripMarkdownInline(val), 500) : (isObj(val) ? str(val.summary || val.text || val.description, 500) : '');
        if (txt) lp.push({ heading: pair[1], summary: txt, bullets: [] });
      });
      sections = lp.slice(0, 8).map(function (s, si) {
        return { id: 'sec-' + (si + 1), heading: s.heading, summary: s.summary, bullets: s.bullets, example: '', takeaway: '' };
      });
    }
    if (!sections.length) return [];

    var rawChecks = Array.isArray(d.selfCheck) ? d.selfCheck : Array.isArray(d.questions) ? d.questions : [];
    var checks = rawChecks.filter(isObj).slice(0, 6).map(function (q, qi) {
      var prompt = str(q.prompt || q.question, 260);
      var opts = (Array.isArray(q.choices) ? q.choices : Array.isArray(q.options) ? q.options : []).map(function (c) { return str(c, 140); }).filter(Boolean).slice(0, 5);
      var idx = Number.isInteger(q.correctIndex) ? q.correctIndex : (Number.isInteger(q.answerIndex) ? q.answerIndex : -1);
      var ans = idx >= 0 && idx < opts.length ? opts[idx] : str(q.answer || q.correctAnswer, 140);
      if (!prompt || !ans) return null;
      if (opts.length && opts.indexOf(ans) < 0) opts.push(ans);
      return { id: 'chk-' + (qi + 1), prompt: prompt, choices: opts, answer: ans, explanation: str(q.explanation || q.hint, 220) };
    }).filter(Boolean);

    if (!checks.length && sections.length >= 2) {
      // Deterministic quick self-check derived directly from section takeaways/summaries
      sections.slice(0, 3).forEach(function (sec, si) {
        var clue = sec.takeaway || sec.summary || (sec.bullets[0] || '');
        if (!clue) return;
        var opts = sections.map(function (s) { return s.heading; }).slice(0, 4);
        if (opts.indexOf(sec.heading) < 0) opts[opts.length - 1] = sec.heading;
        checks.push({
          id: 'auto-chk-' + (si + 1),
          prompt: 'Which section of the chart matches this idea: "' + clue.slice(0, 120) + '"?',
          choices: opts,
          answer: sec.heading,
          explanation: sec.heading + ': ' + clue,
        });
      });
    }

    return [{
      id: 'anchor-1',
      word: title,
      essentialQuestion: str(d.essentialQuestion || d.main || d.instructions || d.subtitle || d.bigIdea || d.goal, 260),
      sections: sections,
      selfCheck: checks,
    }];
  }

  // ---------------------------------------------------------------------------
  // Self-Contained Student Adapters (ZERO outer closures, ZERO URLs!)
  // ---------------------------------------------------------------------------
  function renderCompiledQuiz(item, ctx) {
    var L = ctx.L || {};
    var el = ctx.el;
    var fmt = ctx.fmt;
    var root = ctx.root;
    var isCheck = !!ctx.check;
    var locked = false;
    var hintVisible = false;

    var localNote = el('p', { class: 'status warn', hidden: true, 'data-cqz-local-note': '' });
    var showMsg = function (msg) {
      if (typeof ctx.feedback === 'function') ctx.feedback(msg);
      else { localNote.hidden = !msg; localNote.textContent = msg; }
      if (msg) ctx.announce(msg);
    };

    var appendQuizDom = function (parent, raw) {
      var mr = (typeof window !== 'undefined' && window.AlloPacketMathRender && typeof window.AlloPacketMathRender.renderMathNodes === 'function') ? window.AlloPacketMathRender : null;
      var s = String(raw == null ? '' : raw);
      if (mr && typeof mr.hasMathNotation === 'function' && mr.hasMathNotation(s)) {
        var langC = (typeof window !== 'undefined' && window.__afMathLang) || 'en';
        var node = mr.renderMathNodes(document, s, { lang: langC });
        if (node) { parent.appendChild(node); return; }
      }
      parent.appendChild(document.createTextNode(s));
    };
    var quizMathMatch = function (got, want) {
      var mr = (typeof window !== 'undefined' && window.AlloPacketMathRender && typeof window.AlloPacketMathRender.areEquivalent === 'function') ? window.AlloPacketMathRender : null;
      if (mr && (/[0-9]/.test(String(want || '')) || /[+\-\u2212*/=<>^|:]/.test(String(want || '')))) {
        if (mr.areEquivalent(got, want, (item && item.mathKind) || 'auto')) return true;
      }
      return String(got || '').trim().toLowerCase().replace(/\s+/g, ' ') === String(want || '').trim().toLowerCase().replace(/\s+/g, ' ');
    };
    var detectQuizMathDiag = function (pt, sv, ev) {
      var sR = String(sv == null ? '' : sv).trim(), eR = String(ev == null ? '' : ev).trim();
      if (!sR || !eR) return '';
      var ne = function (t) {
        return String(t == null ? '' : t).replace(/\\\(([\s\S]*?)\\\)/g, '$1').replace(/\\\[([\s\S]*?)\\\]/g, '$1').replace(/\$/g, '')
          .replace(/\\(?:d|t)?frac\s*\{\s*([^}]+)\s*\}\s*\{\s*([^}]+)\s*\}/gi, '$1/$2')
          .replace(/\\times\b|\u00D7|\u00B7/g, '*').replace(/\\div\b|\u00F7/g, '/')
          .replace(/[\u2212\u2013\u2014]/g, '-').replace(/\u2044/g, '/');
      };
      var toN = function (raw) {
        var c = ne(raw).replace(/^[a-z]\s*=\s*/i, '').replace(/^\$\s*/, '').replace(/,/g, '').trim();
        var fm = /^([+-]?\d+(?:\.\d+)?)\s*\/\s*([+-]?\d+(?:\.\d+)?)$/.exec(c);
        if (fm) { var dd = Number(fm[2]); return dd ? Number(fm[1]) / dd : null; }
        return (/^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/.test(c) && isFinite(Number(c))) ? Number(c) : null;
      };
      var cl = function (a, b) { return a !== null && b !== null && isFinite(a) && isFinite(b) && Math.abs(a - b) <= 1e-6; };
      var p = ne(pt), gN = toN(sR), eN = toN(eR);
      if (gN === null) return '';
      var om = /([+-]?\d+(?:\.\d+)?)\s*([+-])\s*(\d+(?:\.\d+)?)\s*([*/])\s*(\d+(?:\.\d+)?)/.exec(p);
      if (om) {
        var a1 = Number(om[1]), o1 = om[2], b1 = Number(om[3]), o2 = om[4], c1 = Number(om[5]);
        if (o2 !== '/' || c1 !== 0) {
          var s1 = o1 === '+' ? a1 + b1 : a1 - b1, ltr = o2 === '*' ? s1 * c1 : s1 / c1;
          var tv = o1 === '+' ? a1 + (o2 === '*' ? b1 * c1 : b1 / c1) : a1 - (o2 === '*' ? b1 * c1 : b1 / c1);
          if (!cl(ltr, tv) && cl(gN, ltr)) return 'diag_order_ops_ltr';
        }
      }
      var fm = /([+-]?\d+)\s*\/\s*(\d+)\s*([+-])\s*(\d+)\s*\/\s*(\d+)/.exec(p);
      if (fm) {
        var nn = fm[3] === '+' ? Number(fm[1]) + Number(fm[4]) : Number(fm[1]) - Number(fm[4]);
        var nd = fm[3] === '+' ? Number(fm[2]) + Number(fm[5]) : Number(fm[2]) - Number(fm[5]);
        if (nd > 0 && cl(gN, nn / nd)) return 'diag_frac_add_den';
      }
      if (p.indexOf('=') >= 0) {
        var e2 = /([+-]?\d*(?:\.\d+)?)\s*([a-z])\s*([+-])\s*(\d+(?:\.\d+)?)\s*=\s*([+-]?\d+(?:\.\d+)?)/i.exec(p);
        if (e2) {
          var ea = e2[1] === '' || e2[1] === '+' ? 1 : (e2[1] === '-' ? -1 : Number(e2[1])), eo = e2[3], eb = Number(e2[4]), ec = Number(e2[5]);
          if (ea !== 0) {
            var wr = eo === '+' ? ec + eb : ec - eb, rr = eo === '+' ? ec - eb : ec + eb;
            if (cl(gN, wr / ea) || (Math.abs(ea) !== 1 && cl(gN, rr * ea))) return 'diag_eq_inverse';
          }
        }
        var e1 = /(?:^|[^0-9a-z/])([+-]?\d+(?:\.\d+)?)\s*([a-z])\s*=\s*([+-]?\d+(?:\.\d+)?)/i.exec(p);
        if (e1) {
          var ma = Number(e1[1]), mc = Number(e1[3]);
          if (ma !== 0 && (cl(gN, mc * ma) || cl(gN, mc - ma))) return 'diag_eq_inverse';
        }
      }
      if (eN !== null && (p.indexOf('.') >= 0 || eR.indexOf('.') >= 0 || sR.indexOf('.') >= 0)) {
        if (eN !== 0 && gN * eN > 0) {
          var rt = Math.abs(gN / eN), ps = [10, 100, 1000, 0.1, 0.01, 0.001];
          for (var pi = 0; pi < ps.length; pi++) if (Math.abs(rt - ps[pi]) <= ps[pi] * 1e-5) return 'diag_decimal_place';
        }
        var dm = /(\d+\.\d+)\s*([+-])\s*(\d+\.\d+)/.exec(p);
        if (dm) {
          var d1 = dm[1].split('.')[1].length, d2 = dm[3].split('.')[1].length;
          if (d1 !== d2) {
            var mD = Math.max(d1, d2), i1 = Number(dm[1].replace('.', '')), i2 = Number(dm[3].replace('.', ''));
            var m1 = (dm[2] === '+' ? i1 + i2 : i1 - i2) / Math.pow(10, mD);
            if (cl(gN, m1)) return 'diag_decimal_place';
          }
        }
      }
      if (eN !== null && eN !== 0 && cl(gN, -eN)) return 'diag_sign_error';
      return '';
    };
    var promptEl = el('p', { class: 'cmp-prompt' });
    appendQuizDom(promptEl, item.prompt || '');
    var imgEl = null;
    var imgUri = item.imageId && typeof ctx.image === 'function' ? ctx.image(item.imageId) : null;
    if (imgUri && String(imgUri).indexOf('data:image/') === 0) {
      imgEl = el('img', { class: 'cmp-img', src: imgUri, alt: item.imageAlt || '' });
    }
    var imgNoteEl = !imgEl && item.imageNote ? el('p', { class: 'cmp-img-note', text: item.imageNote }) : null;

    var hintBox = item.hint && !isCheck ? el('p', { class: 'cmp-hint', hidden: true, 'data-cqz-hint': '', text: item.hint }) : null;
    var hintBtn = hintBox ? el('button', {
      type: 'button',
      class: 'cmp-btn-sm',
      'data-cqz-hint-btn': '',
      'aria-expanded': 'false',
      on: {
        click: function () {
          if (locked) return;
          hintVisible = !hintVisible;
          hintBox.hidden = !hintVisible;
          hintBtn.setAttribute('aria-expanded', hintVisible ? 'true' : 'false');
          hintBtn.textContent = hintVisible ? 'Hide hint' : 'Show hint';
          if (hintVisible && ctx.support) ctx.support('hint_shown');
        },
      },
      text: 'Show hint',
    }) : null;
    var exVisible = false;
    var exBox = item.workedExample && !isCheck ? el('div', { class: 'cmp-example', hidden: true, 'data-cqz-example': '' }, [
      el('strong', { text: 'Worked example: ' }),
      el('span', { text: item.workedExample }),
    ]) : null;
    var exBtn = exBox ? el('button', {
      type: 'button',
      class: 'cmp-btn-sm',
      'data-cqz-example-btn': '',
      'aria-expanded': 'false',
      on: {
        click: function () {
          if (locked) return;
          exVisible = !exVisible;
          exBox.hidden = !exVisible;
          exBox.setAttribute('role', 'status');
          exBtn.setAttribute('aria-expanded', exVisible ? 'true' : 'false');
          exBtn.textContent = exVisible ? 'Hide worked example' : 'See worked example';
          if (typeof ctx.announce === 'function') ctx.announce(exVisible ? ('Worked example shown. ' + exBox.textContent) : 'Worked example hidden.');
          if (exVisible && !exBox._exLogged) { exBox._exLogged = true; if (ctx.support) ctx.support('workedExample'); }
        },
      },
      text: 'See worked example',
    }) : null;

    var qWrap = el('div', { class: 'cmp-q-wrap' });
    var mcButtons = [];
    var textInp = null;
    var submitBtn = null;

    if (item.questionKind === 'mc' && Array.isArray(item.choices) && item.choices.length >= 2) {
      var tried = Object.create(null);
      var listEl = el('div', { class: 'cmp-mc-list', role: 'group', 'aria-label': 'Answer choices' });
      item.choices.forEach(function (ch, ci) {
        var b = el('button', {
          type: 'button',
          class: 'cmp-mc-btn',
          'data-cqz-choice': String(ci),
          on: {
            click: function () {
              if (locked || (!isCheck && tried[ci])) return;
              showMsg('');
              if (isCheck) {
                var r = ctx.answer(ch);
                if (r === 'recorded' || r === 'correct' || r === 'missed') {
                  locked = true;
                  mcButtons.forEach(function (x) { x.disabled = true; });
                }
                return;
              }
              var ok = quizMathMatch(ch, item.answer || '');
              if (!ok && ctx.support) {
                var qdMc = detectQuizMathDiag(item.prompt || '', ch, item.answer || '');
                if (qdMc) ctx.support(qdMc);
              }
              var out = ctx.answer(ch, ok, {
                correctText: L.cqz_right || 'Correct.',
                retryText: L.cqz_retry || 'Not quite. Review the prompt and try again.',
                missedText: fmt(L.cqz_missed || 'Expected answer: {answer}.', { answer: item.answer || '' }),
              });
              if (out === 'correct' || out === 'missed') {
                locked = true;
                mcButtons.forEach(function (x, xi) {
                  x.disabled = true;
                  if (quizMathMatch(item.choices[xi], item.answer || '')) x.className = 'cmp-mc-btn is-right';
                });
              } else {
                tried[ci] = true;
                b.className = 'cmp-mc-btn is-tried';
                b.setAttribute('aria-disabled', 'true');
              }
            },
          },
        });
        b.appendChild(document.createTextNode((ci + 1) + '. '));
        appendQuizDom(b, ch);
        mcButtons.push(b);
        listEl.appendChild(b);
      });
      qWrap.appendChild(listEl);
      if (typeof ctx.keys === 'function') {
        ctx.keys(function (k) {
          var n = Number(k);
          if (n >= 1 && n <= mcButtons.length && !mcButtons[n - 1].disabled) { mcButtons[n - 1].click(); return true; }
          return false;
        });
      }
    } else {
      var inpId = 'cqz-in-' + String(item.id || 'q').replace(/[^a-z0-9_-]+/gi, '_');
      textInp = el('input', {
        id: inpId,
        type: 'text',
        class: 'cmp-input',
        autocomplete: 'off',
        'data-cqz-input': '',
        on: { keydown: function (ev) { if (ev.key === 'Enter' && submitBtn && !submitBtn.disabled) { ev.preventDefault(); submitBtn.click(); } } },
      });
      submitBtn = el('button', {
        type: 'button',
        class: 'primary',
        'data-cqz-submit': '',
        on: {
          click: function () {
            if (locked) return;
            var raw = String(textInp.value || '').trim();
            if (!raw) { showMsg('Enter an answer first.'); textInp.focus(); return; }
            showMsg('');
            if (isCheck) {
              var r = ctx.answer(raw);
              if (r === 'recorded' || r === 'correct' || r === 'missed') {
                locked = true; submitBtn.disabled = true; textInp.readOnly = true;
              }
              return;
            }
            var accept = Array.isArray(item.acceptableAnswers) && item.acceptableAnswers.length ? item.acceptableAnswers : [item.answer || ''];
            var ok = accept.some(function (a) { return quizMathMatch(raw, a); });
            if (!ok && ctx.support) {
              var qdSh = detectQuizMathDiag(item.prompt || '', raw, accept[0] || '');
              if (qdSh) ctx.support(qdSh);
            }
            var out = ctx.answer(raw, ok, {
              correctText: L.cqz_right || 'Correct.',
              retryText: L.cqz_retry || 'Not quite. Check your spelling and try again.',
              missedText: fmt(L.cqz_missed || 'Expected answer: {answer}.', { answer: item.answer || '' }),
            });
            if (out === 'correct' || out === 'missed') {
              locked = true; submitBtn.disabled = true; textInp.readOnly = true;
            }
          },
        },
        text: isCheck ? 'Submit answer' : 'Check answer',
      });
      qWrap.appendChild(el('div', { class: 'cmp-short-row' }, [
        el('label', { for: inpId, class: 'cmp-lbl', text: 'Your answer' }),
        textInp,
        submitBtn,
      ]));
    }

    root.appendChild(promptEl);
    if (imgEl) root.appendChild(imgEl);
    if (imgNoteEl) root.appendChild(imgNoteEl);
    var qTools = [hintBtn, exBtn].filter(Boolean);
    if (qTools.length) root.appendChild(el('div', { class: 'row cmp-tools' }, qTools));
    if (hintBox) root.appendChild(hintBox);
    if (exBox) root.appendChild(exBox);
    root.appendChild(qWrap);
    root.appendChild(localNote);

    var lockUi = function () {
      locked = true;
      if (submitBtn) submitBtn.disabled = true;
      if (textInp) textInp.readOnly = true;
      if (hintBtn) hintBtn.disabled = true;
      if (exBtn) exBtn.disabled = true;
      mcButtons.forEach(function (b) { b.disabled = true; });
    };
    return {
      stop: function (lock) { if (lock !== false) lockUi(); },
      reveal: lockUi,
    };
  }

  function scoreCompiledQuiz(item, answer, response) {
    var norm = function (v) { return String(v == null ? '' : v).trim().toLowerCase().replace(/\s+/g, ' '); };
    var rawResp = String(response == null ? '' : response).trim();
    var got = norm(rawResp);
    if (!got) return { correct: false, digitsCorrect: null, digitsPossible: null };
    var mr = (typeof window !== 'undefined' && window.AlloPacketMathRender && typeof window.AlloPacketMathRender.areEquivalent === 'function')
      ? window.AlloPacketMathRender
      : ((typeof globalThis !== 'undefined' && globalThis.AlloPacketMathRender && typeof globalThis.AlloPacketMathRender.areEquivalent === 'function') ? globalThis.AlloPacketMathRender : null);
    var quizMathEq = function (actual, expected) {
      var eStr = String(expected == null ? '' : expected).trim();
      if (!eStr) return false;
      if (norm(actual) === norm(eStr)) return true;
      var looksMath = /[0-9]/.test(eStr) || /[+\-\u2212*/=<>^|:]/.test(eStr);
      if (mr && looksMath) {
        try { if (mr.areEquivalent(actual, eStr, (item && item.mathKind) || 'auto')) return true; } catch (_) {}
      }
      if (!looksMath) return false;
      var cleanM = function (s) {
        return String(s == null ? '' : s)
          .replace(/[\u2212\u2013\u2014]/g, '-').replace(/\u2044/g, '/')
          .replace(/\u00b2/g, '^2').replace(/\u00b3/g, '^3')
          .replace(/[\u00d7\u00b7]/g, '*').replace(/\u00f7/g, '/')
          .replace(/\s+/g, '').toLowerCase();
      };
      var ca = cleanM(actual), ce = cleanM(eStr);
      if (ca === ce) return true;
      var toNum = function (s) {
        var c = s.replace(/^[a-z]=/, '').replace(/^\$/, '').replace(/,/g, '');
        var fm = /^([+-]?\d+(?:\.\d+)?)\/([+-]?\d+(?:\.\d+)?)$/.exec(c);
        if (fm) { var d = Number(fm[2]); return d ? Number(fm[1]) / d : null; }
        return (/^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/.test(c) && isFinite(Number(c))) ? Number(c) : null;
      };
      var aPct = /%\s*$/.test(actual), ePct = /%\s*$/.test(eStr);
      if (aPct !== ePct) return false;
      var na = toNum(ca.replace(/%$/, '')), ne = toNum(ce.replace(/%$/, ''));
      return na !== null && ne !== null && Math.abs(na - ne) < 1e-6;
    };
    if (item && item.questionKind === 'mc') {
      return { correct: quizMathEq(rawResp, answer), digitsCorrect: null, digitsPossible: null };
    }
    var list = String(answer == null ? '' : answer).split('||').map(function (v) { return v.trim(); }).filter(Boolean);
    return { correct: list.some(function (cand) { return quizMathEq(rawResp, cand); }), digitsCorrect: null, digitsPossible: null };
  }

  function renderCompiledMath(item, ctx) {
    var L = ctx.L || {};
    var el = ctx.el;
    var fmt = ctx.fmt;
    var root = ctx.root;
    var isCheck = !!ctx.check;
    var locked = false;
    var hintVisible = false;
    var revealedSteps = 0;

    // Self-contained zero-dependency LaTeX -> semantic DOM math formatter (zero outer closures)
    var readBrace = function (s, idx) {
      if (s.charAt(idx) !== '{') return null;
      var d = 0;
      for (var k = idx; k < s.length; k++) {
        var c = s.charAt(k);
        if (c === '{') d++;
        else if (c === '}') { d--; if (d === 0) return { inner: s.slice(idx + 1, k), end: k + 1 }; }
      }
      return null;
    };
    var cleanTex = function (raw) {
      var s = String(raw == null ? '' : raw);
      if (!s) return '';
      s = s.replace(/\\\(([\s\S]*?)\\\)/g, '$1').replace(/\\\[([\s\S]*?)\\\]/g, '$1').replace(/\$\$([^$]+)\$\$/g, '$1');
      s = s.replace(/\$([^$\n]+)\$/g, function (m, inner) {
        return (/[\\^_{}=+\u2212\u00D7\u00F7*/]/.test(inner) || /^[A-Za-z](?:\s|$)/.test(inner.trim())) ? inner : m;
      });
      return s
        .replace(/\\(?:left|right)\s*/g, '')
        .replace(/\\text\s*\{([^}]*)\}/g, '$1')
        .replace(/\\mathrm\s*\{([^}]*)\}/g, '$1')
        .replace(/\\times\b/g, '\u00D7')
        .replace(/\\cdot\b/g, '\u00B7')
        .replace(/\\div\b/g, '\u00F7')
        .replace(/\\pm\b/g, '\u00B1')
        .replace(/\\mp\b/g, '\u2213')
        .replace(/\\leq?\b/g, '\u2264')
        .replace(/\\geq?\b/g, '\u2265')
        .replace(/\\neq?\b/g, '\u2260')
        .replace(/\\approx\b/g, '\u2248')
        .replace(/\\pi\b/g, '\u03C0')
        .replace(/\\theta\b/g, '\u03B8')
        .replace(/\\infty\b/g, '\u221E')
        .replace(/\^\s*\{\s*\\circ\s*\}|\^\\circ|\\degree\b/g, '\u00B0')
        .replace(/\\%/g, '%')
        .replace(/\\\$/g, '$');
    };
    var appendMathDom = function (parent, raw) {
      var mr = (typeof window !== 'undefined' && window.AlloPacketMathRender && typeof window.AlloPacketMathRender.renderMathNodes === 'function') ? window.AlloPacketMathRender : null;
      if (mr) {
        var langC = (typeof window !== 'undefined' && window.__afMathLang) || 'en';
        var node = mr.renderMathNodes(document, raw, { lang: langC });
        if (node) { parent.appendChild(node); return; }
      }
      var src = cleanTex(raw).replace(/(^|[^A-Za-z0-9.])([+\-\u2212]?\d+(?:\.\d+)?)[eE]([+-]?\d+)(?![A-Za-z0-9.])/g, function (_, pre, mant, exp) {
        return pre + mant + ' \u00D7 10^{' + exp.replace(/^\+/, '') + '}';
      });
      if (!src) return;
      var buf = '';
      var flush = function () { if (buf) { parent.appendChild(document.createTextNode(buf)); buf = ''; } };
      var i = 0;
      while (i < src.length) {
        if (src.charAt(i) === '\\') {
          var fm = /^\\(?:d|t)?frac\s*/.exec(src.slice(i));
          if (fm) {
            var g1 = readBrace(src, i + fm[0].length);
            if (g1) {
              var sp = g1.end;
              while (sp < src.length && /\s/.test(src.charAt(sp))) sp++;
              var g2 = readBrace(src, sp);
              if (g2) {
                flush();
                var fEl = el('span', { class: 'mth-frac', role: 'math', 'aria-label': g1.inner.trim() + ' over ' + g2.inner.trim() });
                var nEl = el('span', { class: 'mth-num' });
                appendMathDom(nEl, g1.inner.trim());
                var bEl = el('span', { class: 'mth-bar', 'aria-hidden': 'true' });
                var dEl = el('span', { class: 'mth-den' });
                appendMathDom(dEl, g2.inner.trim());
                fEl.appendChild(nEl); fEl.appendChild(bEl); fEl.appendChild(dEl);
                parent.appendChild(fEl);
                i = g2.end;
                continue;
              }
            }
          }
          var sm = /^\\sqrt\s*/.exec(src.slice(i));
          if (sm) {
            var sg = readBrace(src, i + sm[0].length);
            if (sg) {
              flush();
              var rWrap = el('span', { class: 'mth-sqrt' });
              rWrap.appendChild(el('span', { class: 'mth-rad', 'aria-hidden': 'true', text: '\u221A' }));
              var radIn = el('span', { class: 'mth-radicand' });
              appendMathDom(radIn, sg.inner.trim());
              rWrap.appendChild(radIn);
              parent.appendChild(rWrap);
              i = sg.end;
              continue;
            }
          }
        }
        var ch = src.charAt(i);
        if (ch === '|') {
          var absM = /^\|([^\s|](?:[^|\n]{0,46}[^\s|])?)\|/.exec(src.slice(i));
          if (absM) {
            flush();
            var absEl = el('span', { class: 'am-abs' });
            absEl.appendChild(el('span', { class: 'am-abs-bar', text: '|' }));
            appendMathDom(absEl, absM[1]);
            absEl.appendChild(el('span', { class: 'am-abs-bar', text: '|' }));
            parent.appendChild(absEl);
            i += absM[0].length;
            continue;
          }
        }
        if ((ch === '^' || ch === '_') && i > 0 && /[A-Za-z0-9)\]\u03C0\u03B8]/.test(src.charAt(i - 1))) {
          var sVal = '';
          var nx = i + 1;
          if (src.charAt(nx) === '{') {
            var gr = readBrace(src, nx);
            if (gr) { sVal = gr.inner.trim(); nx = gr.end; }
          } else {
            var tm = /^([+-]?[A-Za-z0-9]+)/.exec(src.slice(nx));
            if (tm) { sVal = tm[1]; nx += tm[0].length; }
          }
          if (sVal) {
            flush();
            var scEl = el(ch === '^' ? 'sup' : 'sub', {});
            appendMathDom(scEl, sVal);
            parent.appendChild(scEl);
            i = nx;
            continue;
          }
        }
        if (/\d/.test(ch) && (i === 0 || !/[A-Za-z0-9./]/.test(src.charAt(i - 1)))) {
          var nf = /^(\d{1,3})\s*\/\s*(\d{1,3})(?![0-9/])/.exec(src.slice(i));
          if (nf) {
            flush();
            var nfEl = el('span', { class: 'mth-frac', role: 'math', 'aria-label': nf[1] + ' over ' + nf[2] }, [
              el('span', { class: 'mth-num', text: nf[1] }),
              el('span', { class: 'mth-bar', 'aria-hidden': 'true' }),
              el('span', { class: 'mth-den', text: nf[2] }),
            ]);
            parent.appendChild(nfEl);
            i += nf[0].length;
            continue;
          }
        }
        buf += ch;
        i++;
      }
      flush();
    };

    // Self-contained conservative mathematical equivalence grader
    var gcdI = function (a, b) { var x = Math.abs(a), y = Math.abs(b); while (y) { var t = x % y; x = y; y = t; } return x || 1; };
    var normR = function (n, d) { if (!isFinite(n) || !isFinite(d) || d === 0) return null; if (d < 0) { n = -n; d = -d; } if (n === 0) return { n: 0, d: 1 }; var g = gcdI(n, d); return { n: n / g, d: d / g }; };
    var decR = function (v) {
      var s = String(v == null ? '' : v).replace(/\u2212/g, '-').trim();
      if (!s || s.length > 60) return null;
      var m = /^([+-]?)\s*(?:(\d{1,3}(?:,\d{3})+|\d+)(?:\.(\d*))?|\.(\d+))$/.exec(s);
      if (!m) return null;
      var ip = (m[2] || '0').replace(/,/g, ''), fp = m[3] !== undefined ? m[3] : (m[4] || '');
      if (ip.length + fp.length > 12) return null;
      return normR((m[1] === '-' ? -1 : 1) * Number((ip + fp) || '0'), Math.pow(10, fp.length));
    };
    var ratR = function (v) {
      var s = String(v == null ? '' : v).replace(/[\u2212\u2013\u2014]/g, '-').replace(/\u2044/g, '/').trim();
      if (!s || s.length > 80) return null;
      var pm = /^(.+?)\s*%$/.exec(s);
      if (pm) { var b = decR(pm[1]); return b ? normR(b.n, b.d * 100) : null; }
      var mm = /^([+-]?)\s*(\d{1,3}(?:,\d{3})+|\d+)\s+(\d+)\s*\/\s*(\d+)$/.exec(s);
      if (mm) {
        var w = Number(mm[2].replace(/,/g, '')), mn = Number(mm[3]), md = Number(mm[4]);
        if (!md || mn >= md) return null;
        return normR((mm[1] === '-' ? -1 : 1) * (w * md + mn), md);
      }
      var ps = s.split('/');
      if (ps.length === 1) return decR(s);
      if (ps.length !== 2) return null;
      var rn = decR(ps[0]), rd = decR(ps[1]);
      return (rn && rd && rd.n !== 0) ? normR(rn.n * rd.d, rn.d * rd.n) : null;
    };
    var mathEquiv = function (got, want) {
      var mr = (typeof window !== 'undefined' && window.AlloPacketMathRender && typeof window.AlloPacketMathRender.areEquivalent === 'function') ? window.AlloPacketMathRender : null;
      if (mr) return mr.areEquivalent(got, want, (item && item.mathKind) || 'auto');
      var sups = '\u2070\u00B9\u00B2\u00B3\u2074\u2075\u2076\u2077\u2078\u2079\u207A\u207B\u207D\u207E\u2071\u207F';
      var subs = '\u2080\u2081\u2082\u2083\u2084\u2085\u2086\u2087\u2088\u2089\u208A\u208B\u208D\u208E';
      var nm = '0123456789+-()in';
      var normM = function (v) {
        var s = String(v == null ? '' : v)
          .replace(/[\u2070\u00B9\u00B2\u00B3\u2074\u2075\u2076\u2077\u2078\u2079\u207A\u207B\u207D\u207E\u2071\u207F]+/g, function (r) {
            for (var o = '', k = 0; k < r.length; k++) o += nm.charAt(sups.indexOf(r.charAt(k)));
            return '^{' + o + '}';
          })
          .replace(/[\u2080\u2081\u2082\u2083\u2084\u2085\u2086\u2087\u2088\u2089\u208A\u208B\u208D\u208E]+/g, function (r) {
            for (var o = '', k = 0; k < r.length; k++) o += nm.charAt(subs.indexOf(r.charAt(k)));
            return '_{' + o + '}';
          });
        try { s = s.normalize('NFKC'); } catch (_) {}
        s = s.replace(/[\u2212\u2013\u2014]/g, '-').replace(/\u2044/g, '/').replace(/[\u00D7\u00B7\u22C5]/g, '*').replace(/\u00F7/g, '/').trim();
        s = s.replace(/\\\(([\s\S]*?)\\\)/g, '$1').replace(/\\\[([\s\S]*?)\\\]/g, '$1').trim();
        if (s.length > 4 && s.slice(0, 2) === '$$' && s.slice(-2) === '$$') s = s.slice(2, -2).trim();
        else if (s.length > 2 && s.charAt(0) === '$' && s.charAt(s.length - 1) === '$' && s.indexOf('$', 1) === s.length - 1) s = s.slice(1, -1).trim();
        s = s.replace(/\\%/g, '%').replace(/\\(?:d|t)?frac\s*\{\s*([+-]?[0-9.,]+)\s*\}\s*\{\s*([+-]?[0-9.,]+)\s*\}/gi, function (_, n, d, off, all) {
          var prev = all.slice(0, off).trim();
          return (prev && /\d$/.test(prev)) ? (' ' + n + '/' + d) : (n + '/' + d);
        });
        return s.replace(/\s*=\s*/g, '=').replace(/\s+/g, ' ').toLowerCase();
      };
      var cmpOp = function (s) {
        return s.replace(/([_^])\s*\{\s*([a-z0-9])\s*\}/g, '$1$2').replace(/\s*([-+*\/^=<>()[\],\u2264\u2265\u2260\u00B1])\s*/g, '$1');
      };
      var stripCur = function (s) {
        var m = /^\$\s*([+-]?\s*(?:\d[\d,]*(?:\.\d*)?|\.\d+))$/.exec(s);
        return m ? m[1].trim() : s;
      };
      var s = normM(got), e = normM(want);
      if (!s || !e) return false;
      if (s === e || cmpOp(s) === cmpOp(e)) return true;
      var scP = function (r) {
        var c = String(r || '').replace(/[\u2212\u2013\u2014]/g, '-').replace(/,/g, '').trim();
        var m = /^([+-]?\d+(?:\.\d+)?)\s*(?:[*x\u00D7\u00B7]\s*10\s*\^\s*(?:\{\s*([+-]?\d+)\s*\}|([+-]?\d+))|[eE]([+-]?\d+))$/.exec(c);
        if (m) {
          var mv = Number(m[1]), ev = Number(m[2] != null ? m[2] : (m[3] != null ? m[3] : m[4]));
          return (isFinite(mv) && isFinite(ev) && Math.abs(ev) <= 300) ? mv * Math.pow(10, ev) : null;
        }
        return (/^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/.test(c) && isFinite(Number(c))) ? Number(c) : null;
      };
      if (/[eE][+-]?\d+|10\s*\^/.test(s + ' ' + e)) {
        var sv = scP(got), ev = scP(want);
        if (sv !== null && ev !== null && Math.abs(sv - ev) <= Math.max(1e-9, Math.abs(ev) * 1e-9)) return true;
      }
      var am1 = /^\|([^|]+)\|$/.exec(cmpOp(s)), am2 = /^\|([^|]+)\|$/.exec(cmpOp(e));
      if (am1 || am2) {
        var ar1 = am1 ? ratR(am1[1]) : ratR(s), ar2 = am2 ? ratR(am2[1]) : ratR(e);
        if (ar1 && ar2) return (am1 ? Math.abs(ar1.n) : ar1.n) * ar2.d === (am2 ? Math.abs(ar2.n) : ar2.n) * ar1.d;
      }
      var sa = /^([a-z])=([^=]+)$/.exec(s), ea = /^([a-z])=([^=]+)$/.exec(e);
      if (!!sa !== !!ea) {
        s = sa ? sa[2].trim() : s; e = ea ? ea[2].trim() : e;
        if (s === e || cmpOp(s) === cmpOp(e)) return true;
      } else if (sa && ea) {
        if (sa[1] !== ea[1]) return false;
        s = sa[2].trim(); e = ea[2].trim();
        if (s === e || cmpOp(s) === cmpOp(e)) return true;
      }
      var sc = stripCur(s), ec = stripCur(e);
      var sr = ratR(sc), er = ratR(ec);
      if (sr && er) return sr.n === er.n && sr.d === er.d;
      var um = /^([+-]?\s*(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d*)?(?:\s+\d+\s*\/\s*\d+|\s*\/\s*[+-]?\d+(?:\.\d*)?)?|[+-]?\.\d+)\s*([a-z]{1,12})$/i;
      var su = um.exec(sc), eu = um.exec(ec);
      if (su && eu && su[2].toLowerCase() === eu[2].toLowerCase()) {
        var sr2 = ratR(su[1]), er2 = ratR(eu[1]);
        if (sr2 && er2) return sr2.n === er2.n && sr2.d === er2.d;
      }
      if (eu && sr && !su) {
        var er3 = ratR(eu[1]);
        if (er3) return sr.n === er3.n && sr.d === er3.d;
      }
      return false;
    };
    var detectMathDiag = function (pt, sv, ev) {
      var sR = String(sv == null ? '' : sv).trim(), eR = String(ev == null ? '' : ev).trim();
      if (!sR || !eR || mathEquiv(sR, eR)) return '';
      var ne = function (t) {
        return String(t == null ? '' : t).replace(/\\\(([\s\S]*?)\\\)/g, '$1').replace(/\\\[([\s\S]*?)\\\]/g, '$1').replace(/\$/g, '')
          .replace(/\\(?:d|t)?frac\s*\{\s*([^}]+)\s*\}\s*\{\s*([^}]+)\s*\}/gi, '$1/$2')
          .replace(/\\times\b|\u00D7|\u00B7/g, '*').replace(/\\div\b|\u00F7/g, '/')
          .replace(/[\u2212\u2013\u2014]/g, '-').replace(/\u2044/g, '/');
      };
      var toN = function (raw) {
        var c = ne(raw).replace(/^[a-z]\s*=\s*/i, '').replace(/^\$\s*/, '').trim();
        var r = ratR(c);
        return r ? (r.n / r.d) : null;
      };
      var cl = function (a, b) { return a !== null && b !== null && isFinite(a) && isFinite(b) && Math.abs(a - b) <= 1e-6; };
      var p = ne(pt), gN = toN(sR), eN = toN(eR);
      if (gN !== null) {
        var om = /([+-]?\d+(?:\.\d+)?)\s*([+-])\s*(\d+(?:\.\d+)?)\s*([*/])\s*(\d+(?:\.\d+)?)/.exec(p);
        if (om) {
          var a1 = Number(om[1]), o1 = om[2], b1 = Number(om[3]), o2 = om[4], c1 = Number(om[5]);
          if (o2 !== '/' || c1 !== 0) {
            var s1 = o1 === '+' ? a1 + b1 : a1 - b1, ltr = o2 === '*' ? s1 * c1 : s1 / c1;
            var tv = o1 === '+' ? a1 + (o2 === '*' ? b1 * c1 : b1 / c1) : a1 - (o2 === '*' ? b1 * c1 : b1 / c1);
            if (!cl(ltr, tv) && cl(gN, ltr)) return 'diag_order_ops_ltr';
          }
        }
        var pm = /(\d+(?:\.\d+)?)\s*\*?\s*\(\s*(\d+(?:\.\d+)?)\s*([+-])\s*(\d+(?:\.\d+)?)\s*\)/.exec(p);
        if (pm) {
          var pa = Number(pm[1]), pb = Number(pm[2]), po = pm[3], pc = Number(pm[4]);
          var np = po === '+' ? pa * pb + pc : pa * pb - pc, wp = pa * (po === '+' ? pb + pc : pb - pc);
          if (!cl(np, wp) && cl(gN, np)) return 'diag_order_ops_ltr';
        }
      }
      if (gN !== null) {
        var fm = /([+-]?\d+)\s*\/\s*(\d+)\s*([+-])\s*(\d+)\s*\/\s*(\d+)/.exec(p);
        if (fm) {
          var nn = fm[3] === '+' ? Number(fm[1]) + Number(fm[4]) : Number(fm[1]) - Number(fm[4]);
          var nd = fm[3] === '+' ? Number(fm[2]) + Number(fm[5]) : Number(fm[2]) - Number(fm[5]);
          if (nd > 0 && cl(gN, nn / nd)) return 'diag_frac_add_den';
        }
      }
      if (gN !== null && p.indexOf('=') >= 0) {
        var e2 = /([+-]?\d*(?:\.\d+)?)\s*([a-z])\s*([+-])\s*(\d+(?:\.\d+)?)\s*=\s*([+-]?\d+(?:\.\d+)?)/i.exec(p);
        if (e2) {
          var ea = e2[1] === '' || e2[1] === '+' ? 1 : (e2[1] === '-' ? -1 : Number(e2[1])), eo = e2[3], eb = Number(e2[4]), ec = Number(e2[5]);
          if (ea !== 0) {
            var wr = eo === '+' ? ec + eb : ec - eb, rr = eo === '+' ? ec - eb : ec + eb;
            if (cl(gN, wr / ea) || (Math.abs(ea) !== 1 && cl(gN, rr * ea))) return 'diag_eq_inverse';
          }
        }
        var e1 = /(?:^|[^0-9a-z/])([+-]?\d+(?:\.\d+)?)\s*([a-z])\s*=\s*([+-]?\d+(?:\.\d+)?)/i.exec(p);
        if (e1) {
          var ma = Number(e1[1]), mc = Number(e1[3]);
          if (ma !== 0 && (cl(gN, mc * ma) || cl(gN, mc - ma))) return 'diag_eq_inverse';
        }
        var eD = /([a-z])\s*\/\s*(\d+(?:\.\d+)?)\s*=\s*([+-]?\d+(?:\.\d+)?)/i.exec(p);
        if (eD) {
          var da = Number(eD[2]), dc = Number(eD[3]);
          if (da !== 0 && cl(gN, dc / da)) return 'diag_eq_inverse';
        }
      }
      if (gN !== null && eN !== null && (p.indexOf('.') >= 0 || eR.indexOf('.') >= 0 || sR.indexOf('.') >= 0)) {
        if (eN !== 0 && gN * eN > 0) {
          var rt = Math.abs(gN / eN), ps = [10, 100, 1000, 0.1, 0.01, 0.001];
          for (var pi = 0; pi < ps.length; pi++) if (Math.abs(rt - ps[pi]) <= ps[pi] * 1e-5) return 'diag_decimal_place';
        }
        var dm = /(\d+\.\d+)\s*([+-])\s*(\d+\.\d+)/.exec(p);
        if (dm) {
          var d1 = dm[1].split('.')[1].length, d2 = dm[3].split('.')[1].length;
          if (d1 !== d2) {
            var mD = Math.max(d1, d2), i1 = Number(dm[1].replace('.', '')), i2 = Number(dm[3].replace('.', ''));
            var m1 = (dm[2] === '+' ? i1 + i2 : i1 - i2) / Math.pow(10, mD);
            var w1 = Number(dm[1].split('.')[0]), w2 = Number(dm[3].split('.')[0]), f1 = Number(dm[1].split('.')[1]), f2 = Number(dm[3].split('.')[1]);
            var m2 = (dm[2] === '+' ? w1 + w2 : w1 - w2) + ((dm[2] === '+' ? f1 + f2 : f1 - f2) / Math.pow(10, mD));
            if (cl(gN, m1) || cl(gN, m2)) return 'diag_decimal_place';
          }
        }
      }
      if (gN !== null && eN !== null && eN !== 0) {
        if (cl(gN, -eN)) return 'diag_sign_error';
        var sm = /(^|[^0-9a-z)])(-\d+(?:\.\d+)?)\s*([+-])\s*([+-]?\d+(?:\.\d+)?)/.exec(p);
        if (sm) {
          var sa = Number(sm[2]), sb = Number(sm[4]), as = Math.abs(sa) + Math.abs(sb), ad = Math.abs(Math.abs(sa) - Math.abs(sb));
          if (cl(gN, as) || cl(gN, -as) || cl(gN, ad) || cl(gN, -ad)) return 'diag_sign_error';
        }
      }
      return '';
    };

    var localNote = el('p', { class: 'status warn', hidden: true, 'data-mth-local-note': '' });
    var showMsg = function (msg) {
      if (typeof ctx.feedback === 'function') ctx.feedback(msg);
      else { localNote.hidden = !msg; localNote.textContent = msg; }
      if (msg) ctx.announce(msg);
    };

    if (item.sectionLabel) {
      root.appendChild(el('p', { class: 'mth-section-badge', 'data-mth-section': '', text: item.sectionLabel }));
    }

    var promptEl = el('p', { class: 'cmp-prompt mth-prompt', 'data-mth-prompt': '' });
    appendMathDom(promptEl, item.prompt || '');
    root.appendChild(promptEl);

    if (item.expression) {
      var exprBox = el('div', { class: 'mth-expr-box', 'data-mth-expr': '' });
      appendMathDom(exprBox, item.expression);
      root.appendChild(exprBox);
    }

    var imgUri = item.imageId && typeof ctx.image === 'function' ? ctx.image(item.imageId) : null;
    if (imgUri && String(imgUri).indexOf('data:image/') === 0) {
      root.appendChild(el('img', { class: 'cmp-img', src: imgUri, alt: item.imageAlt || '' }));
    } else if (item.imageNote) {
      root.appendChild(el('p', { class: 'cmp-img-note', text: item.imageNote }));
    }

    var hintBox = item.hint && !isCheck ? el('p', { class: 'cmp-hint', hidden: true, 'data-mth-hint': '' }) : null;
    if (hintBox) appendMathDom(hintBox, item.hint);
    var hintBtn = hintBox ? el('button', {
      type: 'button',
      class: 'cmp-btn-sm',
      'data-mth-hint-btn': '',
      'aria-expanded': 'false',
      on: {
        click: function () {
          if (locked) return;
          hintVisible = !hintVisible;
          hintBox.hidden = !hintVisible;
          hintBtn.setAttribute('aria-expanded', hintVisible ? 'true' : 'false');
          hintBtn.textContent = hintVisible ? 'Hide hint' : 'Show hint';
          if (hintVisible && ctx.support) ctx.support('hint_shown');
        },
      },
      text: 'Show hint',
    }) : null;

    var exVisible = false;
    var exBox = item.workedExample && !isCheck ? el('div', { class: 'cmp-example', hidden: true, 'data-mth-example': '' }) : null;
    if (exBox) {
      exBox.appendChild(el('strong', { text: 'Worked example: ' }));
      var exSpan = el('span', {});
      appendMathDom(exSpan, item.workedExample);
      exBox.appendChild(exSpan);
    }
    var exBtn = exBox ? el('button', {
      type: 'button',
      class: 'cmp-btn-sm',
      'data-mth-example-btn': '',
      'aria-expanded': 'false',
      on: {
        click: function () {
          if (locked) return;
          exVisible = !exVisible;
          exBox.hidden = !exVisible;
          exBox.setAttribute('role', 'status');
          exBtn.setAttribute('aria-expanded', exVisible ? 'true' : 'false');
          exBtn.textContent = exVisible ? 'Hide worked example' : 'See worked example';
          if (typeof ctx.announce === 'function') ctx.announce(exVisible ? ('Worked example shown. ' + exBox.textContent) : 'Worked example hidden.');
          if (exVisible && !exBox._exLogged) { exBox._exLogged = true; if (ctx.support) ctx.support('workedExample'); }
        },
      },
      text: 'See worked example',
    }) : null;

    // Progressive Step-by-Step Worked Solution Reveal (Practice mode only; never shown in Check mode!)
    var stepList = (!isCheck && Array.isArray(item.steps) && item.steps.length) ? item.steps : [];
    var stepsWrap = stepList.length ? el('div', { class: 'mth-steps-wrap', hidden: true, 'data-mth-steps': '', role: 'status', 'aria-live': 'polite' }) : null;
    var stepsOl = stepList.length ? el('ol', { class: 'mth-steps-list' }) : null;
    if (stepsWrap && stepsOl) {
      stepsWrap.appendChild(el('p', { class: 'mth-steps-head', 'data-mth-steps-head': '', text: 'Worked Solution' }));
      stepsWrap.appendChild(stepsOl);
    }
    var stepBtn = stepList.length ? el('button', {
      type: 'button',
      class: 'cmp-btn-sm',
      'data-mth-next-step': '',
      on: {
        click: function () {
          if (revealedSteps >= stepList.length) return;
          var st = stepList[revealedSteps];
          revealedSteps += 1;
          stepsWrap.hidden = false;
          var li = el('li', { class: 'mth-step-item', 'data-mth-step-idx': String(revealedSteps) });
          li.appendChild(el('strong', { class: 'mth-step-num', text: 'Step ' + revealedSteps + ' of ' + stepList.length + ': ' }));
          if (st.expression) {
            var eSpan = el('span', { class: 'mth-step-expr' });
            appendMathDom(eSpan, st.expression);
            li.appendChild(eSpan);
            if (st.explanation) li.appendChild(document.createTextNode(' \u2014 '));
          }
          if (st.explanation) {
            var tSpan = el('span', { class: 'mth-step-expl' });
            appendMathDom(tSpan, st.explanation);
            li.appendChild(tSpan);
          }
          stepsOl.appendChild(li);
          if (revealedSteps < stepList.length) {
            stepBtn.textContent = 'Show next step (' + (revealedSteps + 1) + ' of ' + stepList.length + ')';
          } else {
            stepBtn.textContent = 'All ' + stepList.length + ' steps shown';
            stepBtn.disabled = true;
          }
          if (ctx.support) ctx.support('math_step_revealed');
          if (typeof ctx.announce === 'function') ctx.announce(li.textContent);
        },
      },
      text: 'Show worked solution (Step 1 of ' + stepList.length + ')',
    }) : null;

    var tools = [hintBtn, exBtn, stepBtn].filter(Boolean);
    if (tools.length) root.appendChild(el('div', { class: 'row cmp-tools' }, tools));
    if (hintBox) root.appendChild(hintBox);
    if (exBox) root.appendChild(exBox);
    if (stepsWrap) root.appendChild(stepsWrap);

    var qWrap = el('div', { class: 'cmp-q-wrap' });
    var mcButtons = [];
    var textInp = null;
    var submitBtn = null;
    var padButtons = [];

    if (item.questionKind === 'mc' && Array.isArray(item.choices) && item.choices.length >= 2) {
      var tried = Object.create(null);
      var listEl = el('div', { class: 'cmp-mc-list', role: 'group', 'aria-label': 'Answer choices' });
      item.choices.forEach(function (ch, ci) {
        var b = el('button', {
          type: 'button',
          class: 'cmp-mc-btn',
          'data-mth-choice': String(ci),
          on: {
            click: function () {
              if (locked || (!isCheck && tried[ci])) return;
              showMsg('');
              if (isCheck) {
                var r = ctx.answer(ch);
                if (r === 'recorded' || r === 'correct' || r === 'missed') {
                  locked = true;
                  mcButtons.forEach(function (x) { x.disabled = true; });
                }
                return;
              }
              var ok = mathEquiv(ch, item.answer || '');
              if (!ok && ctx.support) {
                var dgMc = detectMathDiag((item.prompt || '') + ' ' + (item.expression || ''), ch, item.answer || '');
                if (dgMc) ctx.support(dgMc);
              }
              var out = ctx.answer(ch, ok, {
                correctText: L.mth_right || 'Correct.',
                retryText: L.mth_retry || 'Not quite. Check your work and try again.',
                missedText: fmt(L.mth_missed || 'Expected answer: {answer}.', { answer: item.answer || '' }),
              });
              if (out === 'correct' || out === 'missed') {
                locked = true;
                mcButtons.forEach(function (x, xi) {
                  x.disabled = true;
                  if (mathEquiv(item.choices[xi], item.answer || '')) x.className = 'cmp-mc-btn is-right';
                });
              } else {
                tried[ci] = true;
                b.className = 'cmp-mc-btn is-tried';
                b.setAttribute('aria-disabled', 'true');
              }
            },
          },
        });
        b.appendChild(document.createTextNode((ci + 1) + '. '));
        appendMathDom(b, ch);
        mcButtons.push(b);
        listEl.appendChild(b);
      });
      qWrap.appendChild(listEl);
      if (typeof ctx.keys === 'function') {
        ctx.keys(function (k) {
          var n = Number(k);
          if (n >= 1 && n <= mcButtons.length && !mcButtons[n - 1].disabled) { mcButtons[n - 1].click(); return true; }
          return false;
        });
      }
    } else {
      var inpId = 'mth-in-' + String(item.id || 'q').replace(/[^a-z0-9_-]+/gi, '_');
      textInp = el('input', {
        id: inpId,
        type: 'text',
        class: 'cmp-input mth-input',
        autocomplete: 'off',
        spellcheck: 'false',
        placeholder: 'e.g., 3/4, 0.5, -2, x^2',
        'data-mth-input': '',
        on: { keydown: function (ev) { if (ev.key === 'Enter' && submitBtn && !submitBtn.disabled) { ev.preventDefault(); submitBtn.click(); } } },
      });
      submitBtn = el('button', {
        type: 'button',
        class: 'primary',
        'data-mth-submit': '',
        on: {
          click: function () {
            if (locked) return;
            var raw = String(textInp.value || '').trim();
            if (!raw) { showMsg('Enter a math answer first.'); textInp.focus(); return; }
            showMsg('');
            if (isCheck) {
              var r = ctx.answer(raw);
              if (r === 'recorded' || r === 'correct' || r === 'missed') {
                locked = true;
                submitBtn.disabled = true;
                textInp.readOnly = true;
                padButtons.forEach(function (pb) { pb.disabled = true; });
              }
              return;
            }
            var accept = Array.isArray(item.acceptableAnswers) && item.acceptableAnswers.length ? item.acceptableAnswers : [item.answer || ''];
            var ok = accept.some(function (a) { return mathEquiv(raw, a); });
            if (!ok && ctx.support) {
              var dgSh = detectMathDiag((item.prompt || '') + ' ' + (item.expression || ''), raw, accept[0] || '');
              if (dgSh) ctx.support(dgSh);
            }
            var out = ctx.answer(raw, ok, {
              correctText: L.mth_right || 'Correct.',
              retryText: L.mth_retry || 'Not quite. Check your calculation or steps and try again.',
              missedText: fmt(L.mth_missed || 'Expected answer: {answer}.', { answer: item.answer || '' }),
            });
            if (out === 'correct' || out === 'missed') {
              locked = true;
              submitBtn.disabled = true;
              textInp.readOnly = true;
              padButtons.forEach(function (pb) { pb.disabled = true; });
            }
          },
        },
        text: isCheck ? 'Submit answer' : 'Check answer',
      });
      qWrap.appendChild(el('div', { class: 'cmp-short-row' }, [
        el('label', { for: inpId, class: 'cmp-lbl', text: 'Your answer' }),
        textInp,
        submitBtn,
      ]));
      var padRow = el('div', { class: 'mth-keypad', role: 'group', 'aria-label': 'Math helper symbols', 'data-mth-pad': '' });
      [['\u2212', '-', 'Minus or negative'], ['/', '/', 'Fraction bar'], ['.', '.', 'Decimal point'], ['^', '^', 'Exponent'], ['|', '|', 'Absolute value bar']].forEach(function (sym) {
        var pb = el('button', {
          type: 'button',
          class: 'mth-key-btn',
          'data-mth-key': sym[1],
          'aria-label': 'Insert ' + sym[2],
          on: {
            click: function () {
              if (locked || !textInp || textInp.readOnly) return;
              var stPos = typeof textInp.selectionStart === 'number' ? textInp.selectionStart : textInp.value.length;
              var enPos = typeof textInp.selectionEnd === 'number' ? textInp.selectionEnd : textInp.value.length;
              textInp.value = textInp.value.slice(0, stPos) + sym[1] + textInp.value.slice(enPos);
              try { textInp.focus(); textInp.setSelectionRange(stPos + sym[1].length, stPos + sym[1].length); } catch (_) {}
            },
          },
          text: sym[0],
        });
        padButtons.push(pb);
        padRow.appendChild(pb);
      });
      qWrap.appendChild(padRow);
    }

    root.appendChild(qWrap);
    if (!isCheck && item.realWorld) {
      root.appendChild(el('p', { class: 'mth-real-world', text: 'Real-world connection: ' + item.realWorld }));
    }
    root.appendChild(localNote);

    var lockUi = function () {
      locked = true;
      if (submitBtn) submitBtn.disabled = true;
      if (textInp) textInp.readOnly = true;
      if (hintBtn) hintBtn.disabled = true;
      if (exBtn) exBtn.disabled = true;
      padButtons.forEach(function (pb) { pb.disabled = true; });
      mcButtons.forEach(function (b) { b.disabled = true; });
    };
    return {
      stop: function (lock) { if (lock !== false) lockUi(); },
      reveal: lockUi,
    };
  }

  function scoreCompiledMath(item, answer, response) {
    var gcdI = function (a, b) { var x = Math.abs(a), y = Math.abs(b); while (y) { var t = x % y; x = y; y = t; } return x || 1; };
    var normR = function (n, d) { if (!isFinite(n) || !isFinite(d) || d === 0) return null; if (d < 0) { n = -n; d = -d; } if (n === 0) return { n: 0, d: 1 }; var g = gcdI(n, d); return { n: n / g, d: d / g }; };
    var decR = function (v) {
      var s = String(v == null ? '' : v).replace(/\u2212/g, '-').trim();
      if (!s || s.length > 60) return null;
      var m = /^([+-]?)\s*(?:(\d{1,3}(?:,\d{3})+|\d+)(?:\.(\d*))?|\.(\d+))$/.exec(s);
      if (!m) return null;
      var ip = (m[2] || '0').replace(/,/g, ''), fp = m[3] !== undefined ? m[3] : (m[4] || '');
      if (ip.length + fp.length > 12) return null;
      return normR((m[1] === '-' ? -1 : 1) * Number((ip + fp) || '0'), Math.pow(10, fp.length));
    };
    var ratR = function (v) {
      var s = String(v == null ? '' : v).replace(/[\u2212\u2013\u2014]/g, '-').replace(/\u2044/g, '/').trim();
      if (!s || s.length > 80) return null;
      var pm = /^(.+?)\s*%$/.exec(s);
      if (pm) { var b = decR(pm[1]); return b ? normR(b.n, b.d * 100) : null; }
      var mm = /^([+-]?)\s*(\d{1,3}(?:,\d{3})+|\d+)\s+(\d+)\s*\/\s*(\d+)$/.exec(s);
      if (mm) {
        var w = Number(mm[2].replace(/,/g, '')), mn = Number(mm[3]), md = Number(mm[4]);
        if (!md || mn >= md) return null;
        return normR((mm[1] === '-' ? -1 : 1) * (w * md + mn), md);
      }
      var ps = s.split('/');
      if (ps.length === 1) return decR(s);
      if (ps.length !== 2) return null;
      var rn = decR(ps[0]), rd = decR(ps[1]);
      return (rn && rd && rd.n !== 0) ? normR(rn.n * rd.d, rn.d * rd.n) : null;
    };
    var mathEquiv = function (got, want) {
      var mr = (typeof window !== 'undefined' && window.AlloPacketMathRender && typeof window.AlloPacketMathRender.areEquivalent === 'function') ? window.AlloPacketMathRender : null;
      if (mr) return mr.areEquivalent(got, want, (item && item.mathKind) || 'auto');
      var sups = '\u2070\u00B9\u00B2\u00B3\u2074\u2075\u2076\u2077\u2078\u2079\u207A\u207B\u207D\u207E\u2071\u207F';
      var subs = '\u2080\u2081\u2082\u2083\u2084\u2085\u2086\u2087\u2088\u2089\u208A\u208B\u208D\u208E';
      var nm = '0123456789+-()in';
      var normM = function (v) {
        var s = String(v == null ? '' : v)
          .replace(/[\u2070\u00B9\u00B2\u00B3\u2074\u2075\u2076\u2077\u2078\u2079\u207A\u207B\u207D\u207E\u2071\u207F]+/g, function (r) {
            for (var o = '', k = 0; k < r.length; k++) o += nm.charAt(sups.indexOf(r.charAt(k)));
            return '^{' + o + '}';
          })
          .replace(/[\u2080\u2081\u2082\u2083\u2084\u2085\u2086\u2087\u2088\u2089\u208A\u208B\u208D\u208E]+/g, function (r) {
            for (var o = '', k = 0; k < r.length; k++) o += nm.charAt(subs.indexOf(r.charAt(k)));
            return '_{' + o + '}';
          });
        try { s = s.normalize('NFKC'); } catch (_) {}
        s = s.replace(/[\u2212\u2013\u2014]/g, '-').replace(/\u2044/g, '/').replace(/[\u00D7\u00B7\u22C5]/g, '*').replace(/\u00F7/g, '/').trim();
        s = s.replace(/\\\(([\s\S]*?)\\\)/g, '$1').replace(/\\\[([\s\S]*?)\\\]/g, '$1').trim();
        if (s.length > 4 && s.slice(0, 2) === '$$' && s.slice(-2) === '$$') s = s.slice(2, -2).trim();
        else if (s.length > 2 && s.charAt(0) === '$' && s.charAt(s.length - 1) === '$' && s.indexOf('$', 1) === s.length - 1) s = s.slice(1, -1).trim();
        s = s.replace(/\\%/g, '%').replace(/\\(?:d|t)?frac\s*\{\s*([+-]?[0-9.,]+)\s*\}\s*\{\s*([+-]?[0-9.,]+)\s*\}/gi, function (_, n, d, off, all) {
          var prev = all.slice(0, off).trim();
          return (prev && /\d$/.test(prev)) ? (' ' + n + '/' + d) : (n + '/' + d);
        });
        return s.replace(/\s*=\s*/g, '=').replace(/\s+/g, ' ').toLowerCase();
      };
      var cmpOp = function (s) {
        return s.replace(/([_^])\s*\{\s*([a-z0-9])\s*\}/g, '$1$2').replace(/\s*([-+*\/^=<>()[\],\u2264\u2265\u2260\u00B1])\s*/g, '$1');
      };
      var stripCur = function (s) {
        var m = /^\$\s*([+-]?\s*(?:\d[\d,]*(?:\.\d*)?|\.\d+))$/.exec(s);
        return m ? m[1].trim() : s;
      };
      var s = normM(got), e = normM(want);
      if (!s || !e) return false;
      if (s === e || cmpOp(s) === cmpOp(e)) return true;
      var scP = function (r) {
        var c = String(r || '').replace(/[\u2212\u2013\u2014]/g, '-').replace(/,/g, '').trim();
        var m = /^([+-]?\d+(?:\.\d+)?)\s*(?:[*x\u00D7\u00B7]\s*10\s*\^\s*(?:\{\s*([+-]?\d+)\s*\}|([+-]?\d+))|[eE]([+-]?\d+))$/.exec(c);
        if (m) {
          var mv = Number(m[1]), ev = Number(m[2] != null ? m[2] : (m[3] != null ? m[3] : m[4]));
          return (isFinite(mv) && isFinite(ev) && Math.abs(ev) <= 300) ? mv * Math.pow(10, ev) : null;
        }
        return (/^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/.test(c) && isFinite(Number(c))) ? Number(c) : null;
      };
      if (/[eE][+-]?\d+|10\s*\^/.test(s + ' ' + e)) {
        var sv = scP(got), ev = scP(want);
        if (sv !== null && ev !== null && Math.abs(sv - ev) <= Math.max(1e-9, Math.abs(ev) * 1e-9)) return true;
      }
      var am1 = /^\|([^|]+)\|$/.exec(cmpOp(s)), am2 = /^\|([^|]+)\|$/.exec(cmpOp(e));
      if (am1 || am2) {
        var ar1 = am1 ? ratR(am1[1]) : ratR(s), ar2 = am2 ? ratR(am2[1]) : ratR(e);
        if (ar1 && ar2) return (am1 ? Math.abs(ar1.n) : ar1.n) * ar2.d === (am2 ? Math.abs(ar2.n) : ar2.n) * ar1.d;
      }
      var sa = /^([a-z])=([^=]+)$/.exec(s), ea = /^([a-z])=([^=]+)$/.exec(e);
      if (!!sa !== !!ea) {
        s = sa ? sa[2].trim() : s; e = ea ? ea[2].trim() : e;
        if (s === e || cmpOp(s) === cmpOp(e)) return true;
      } else if (sa && ea) {
        if (sa[1] !== ea[1]) return false;
        s = sa[2].trim(); e = ea[2].trim();
        if (s === e || cmpOp(s) === cmpOp(e)) return true;
      }
      var sc = stripCur(s), ec = stripCur(e);
      var sr = ratR(sc), er = ratR(ec);
      if (sr && er) return sr.n === er.n && sr.d === er.d;
      var um = /^([+-]?\s*(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d*)?(?:\s+\d+\s*\/\s*\d+|\s*\/\s*[+-]?\d+(?:\.\d*)?)?|[+-]?\.\d+)\s*([a-z]{1,12})$/i;
      var su = um.exec(sc), eu = um.exec(ec);
      if (su && eu && su[2].toLowerCase() === eu[2].toLowerCase()) {
        var sr2 = ratR(su[1]), er2 = ratR(eu[1]);
        if (sr2 && er2) return sr2.n === er2.n && sr2.d === er2.d;
      }
      if (eu && sr && !su) {
        var er3 = ratR(eu[1]);
        if (er3) return sr.n === er3.n && sr.d === er3.d;
      }
      return false;
    };
    var detectMathDiag = function (pt, sv, ev) {
      var sR = String(sv == null ? '' : sv).trim(), eR = String(ev == null ? '' : ev).trim();
      if (!sR || !eR || mathEquiv(sR, eR)) return '';
      var ne = function (t) {
        return String(t == null ? '' : t).replace(/\\\(([\s\S]*?)\\\)/g, '$1').replace(/\\\[([\s\S]*?)\\\]/g, '$1').replace(/\$/g, '')
          .replace(/\\(?:d|t)?frac\s*\{\s*([^}]+)\s*\}\s*\{\s*([^}]+)\s*\}/gi, '$1/$2')
          .replace(/\\times\b|\u00D7|\u00B7/g, '*').replace(/\\div\b|\u00F7/g, '/')
          .replace(/[\u2212\u2013\u2014]/g, '-').replace(/\u2044/g, '/');
      };
      var toN = function (raw) {
        var c = ne(raw).replace(/^[a-z]\s*=\s*/i, '').replace(/^\$\s*/, '').trim();
        var r = ratR(c);
        return r ? (r.n / r.d) : null;
      };
      var cl = function (a, b) { return a !== null && b !== null && isFinite(a) && isFinite(b) && Math.abs(a - b) <= 1e-6; };
      var p = ne(pt), gN = toN(sR), eN = toN(eR);
      if (gN !== null) {
        var om = /([+-]?\d+(?:\.\d+)?)\s*([+-])\s*(\d+(?:\.\d+)?)\s*([*/])\s*(\d+(?:\.\d+)?)/.exec(p);
        if (om) {
          var a1 = Number(om[1]), o1 = om[2], b1 = Number(om[3]), o2 = om[4], c1 = Number(om[5]);
          if (o2 !== '/' || c1 !== 0) {
            var s1 = o1 === '+' ? a1 + b1 : a1 - b1, ltr = o2 === '*' ? s1 * c1 : s1 / c1;
            var tv = o1 === '+' ? a1 + (o2 === '*' ? b1 * c1 : b1 / c1) : a1 - (o2 === '*' ? b1 * c1 : b1 / c1);
            if (!cl(ltr, tv) && cl(gN, ltr)) return 'diag_order_ops_ltr';
          }
        }
        var pm = /(\d+(?:\.\d+)?)\s*\*?\s*\(\s*(\d+(?:\.\d+)?)\s*([+-])\s*(\d+(?:\.\d+)?)\s*\)/.exec(p);
        if (pm) {
          var pa = Number(pm[1]), pb = Number(pm[2]), po = pm[3], pc = Number(pm[4]);
          var np = po === '+' ? pa * pb + pc : pa * pb - pc, wp = pa * (po === '+' ? pb + pc : pb - pc);
          if (!cl(np, wp) && cl(gN, np)) return 'diag_order_ops_ltr';
        }
      }
      if (gN !== null) {
        var fm = /([+-]?\d+)\s*\/\s*(\d+)\s*([+-])\s*(\d+)\s*\/\s*(\d+)/.exec(p);
        if (fm) {
          var nn = fm[3] === '+' ? Number(fm[1]) + Number(fm[4]) : Number(fm[1]) - Number(fm[4]);
          var nd = fm[3] === '+' ? Number(fm[2]) + Number(fm[5]) : Number(fm[2]) - Number(fm[5]);
          if (nd > 0 && cl(gN, nn / nd)) return 'diag_frac_add_den';
        }
      }
      if (gN !== null && p.indexOf('=') >= 0) {
        var e2 = /([+-]?\d*(?:\.\d+)?)\s*([a-z])\s*([+-])\s*(\d+(?:\.\d+)?)\s*=\s*([+-]?\d+(?:\.\d+)?)/i.exec(p);
        if (e2) {
          var ea = e2[1] === '' || e2[1] === '+' ? 1 : (e2[1] === '-' ? -1 : Number(e2[1])), eo = e2[3], eb = Number(e2[4]), ec = Number(e2[5]);
          if (ea !== 0) {
            var wr = eo === '+' ? ec + eb : ec - eb, rr = eo === '+' ? ec - eb : ec + eb;
            if (cl(gN, wr / ea) || (Math.abs(ea) !== 1 && cl(gN, rr * ea))) return 'diag_eq_inverse';
          }
        }
        var e1 = /(?:^|[^0-9a-z/])([+-]?\d+(?:\.\d+)?)\s*([a-z])\s*=\s*([+-]?\d+(?:\.\d+)?)/i.exec(p);
        if (e1) {
          var ma = Number(e1[1]), mc = Number(e1[3]);
          if (ma !== 0 && (cl(gN, mc * ma) || cl(gN, mc - ma))) return 'diag_eq_inverse';
        }
        var eD = /([a-z])\s*\/\s*(\d+(?:\.\d+)?)\s*=\s*([+-]?\d+(?:\.\d+)?)/i.exec(p);
        if (eD) {
          var da = Number(eD[2]), dc = Number(eD[3]);
          if (da !== 0 && cl(gN, dc / da)) return 'diag_eq_inverse';
        }
      }
      if (gN !== null && eN !== null && (p.indexOf('.') >= 0 || eR.indexOf('.') >= 0 || sR.indexOf('.') >= 0)) {
        if (eN !== 0 && gN * eN > 0) {
          var rt = Math.abs(gN / eN), ps = [10, 100, 1000, 0.1, 0.01, 0.001];
          for (var pi = 0; pi < ps.length; pi++) if (Math.abs(rt - ps[pi]) <= ps[pi] * 1e-5) return 'diag_decimal_place';
        }
        var dm = /(\d+\.\d+)\s*([+-])\s*(\d+\.\d+)/.exec(p);
        if (dm) {
          var d1 = dm[1].split('.')[1].length, d2 = dm[3].split('.')[1].length;
          if (d1 !== d2) {
            var mD = Math.max(d1, d2), i1 = Number(dm[1].replace('.', '')), i2 = Number(dm[3].replace('.', ''));
            var m1 = (dm[2] === '+' ? i1 + i2 : i1 - i2) / Math.pow(10, mD);
            var w1 = Number(dm[1].split('.')[0]), w2 = Number(dm[3].split('.')[0]), f1 = Number(dm[1].split('.')[1]), f2 = Number(dm[3].split('.')[1]);
            var m2 = (dm[2] === '+' ? w1 + w2 : w1 - w2) + ((dm[2] === '+' ? f1 + f2 : f1 - f2) / Math.pow(10, mD));
            if (cl(gN, m1) || cl(gN, m2)) return 'diag_decimal_place';
          }
        }
      }
      if (gN !== null && eN !== null && eN !== 0) {
        if (cl(gN, -eN)) return 'diag_sign_error';
        var sm = /(^|[^0-9a-z)])(-\d+(?:\.\d+)?)\s*([+-])\s*([+-]?\d+(?:\.\d+)?)/.exec(p);
        if (sm) {
          var sa = Number(sm[2]), sb = Number(sm[4]), as = Math.abs(sa) + Math.abs(sb), ad = Math.abs(Math.abs(sa) - Math.abs(sb));
          if (cl(gN, as) || cl(gN, -as) || cl(gN, ad) || cl(gN, -ad)) return 'diag_sign_error';
        }
      }
      return '';
    };
    var rawResp = String(response == null ? '' : response).trim();
    if (!rawResp) return { correct: false, digitsCorrect: null, digitsPossible: null, diagnostic: '' };
    var promptCtx = ((item && item.prompt) || '') + ' ' + ((item && item.expression) || '');
    if (item && item.questionKind === 'mc') {
      var okMc = mathEquiv(rawResp, answer);
      return { correct: okMc, digitsCorrect: null, digitsPossible: null, diagnostic: okMc ? '' : detectMathDiag(promptCtx, rawResp, answer) };
    }
    var list = String(answer == null ? '' : answer).split('||').map(function (a) { return a.trim(); }).filter(Boolean);
    var okSh = list.some(function (a) { return mathEquiv(rawResp, a); });
    return { correct: okSh, digitsCorrect: null, digitsPossible: null, diagnostic: okSh ? '' : detectMathDiag(promptCtx, rawResp, list[0] || '') };
  }

  function renderCompiledCloze(item, ctx) {
    var L = ctx.L || {};
    var el = ctx.el;
    var root = ctx.root;
    var isCheck = !!ctx.check;
    var locked = false;

    var localNote = el('p', { class: 'status warn', hidden: true, 'data-ccl-local-note': '' });
    var showMsg = function (msg) {
      if (typeof ctx.feedback === 'function') ctx.feedback(msg);
      else { localNote.hidden = !msg; localNote.textContent = msg; }
      if (msg) ctx.announce(msg);
    };

    var promptEl = el('p', { class: 'cmp-prompt', text: item.prompt || 'Fill in each blank.' });
    var blanks = Array.isArray(item.blanks) ? item.blanks : [];
    var segments = Array.isArray(item.segments) ? item.segments : [];
    var controls = [];
    var lastFocusedIdx = 0;

    var bankWrap = null;
    var bankBtns = [];
    var cclExBtn = null;
    if (Array.isArray(item.wordBank) && item.wordBank.length) {
      bankBtns = item.wordBank.map(function (w) {
        return el('button', {
          type: 'button',
          class: 'cmp-bank-chip',
          'data-ccl-bank': w,
          on: {
            click: function () {
              if (locked || !controls.length) return;
              var target = controls[lastFocusedIdx];
              if (!target || target.value) {
                for (var k = 0; k < controls.length; k++) {
                  if (!controls[k].value) { target = controls[k]; lastFocusedIdx = k; break; }
                }
              }
              if (target) {
                target.value = w;
                if (target.value === w) {
                  if (ctx.support) ctx.support('cloze_word_bank');
                  ctx.announce('Filled blank ' + (lastFocusedIdx + 1) + ' with ' + w + '.');
                } else {
                  ctx.announce('That word is not an option for blank ' + (lastFocusedIdx + 1) + '.');
                }
              }
            },
          },
          text: w,
        });
      });
      bankWrap = el('div', { class: 'cmp-bank', role: 'group', 'aria-label': 'Word bank' }, [
        el('span', { class: 'cmp-bank-lbl', text: 'Word bank:' }),
      ].concat(bankBtns));
    }

    var passageBox = el('div', { class: 'cmp-cloze-passage', 'data-ccl-passage': '' });
    segments.forEach(function (seg) {
      if (seg.type === 'text') {
        passageBox.appendChild(el('span', { text: seg.text || '' }));
        return;
      }
      var bi = Number(seg.blankIndex) || 0;
      var b = blanks[bi] || {};
      var ctrl;
      if (Array.isArray(b.choices) && b.choices.length >= 2) {
        var opts = [el('option', { value: '', text: '-- Choose --' })].concat(
          b.choices.map(function (ch) { return el('option', { value: ch, text: ch }); })
        );
        ctrl = el('select', {
          class: 'cmp-cloze-ctrl',
          'aria-label': 'Blank ' + (bi + 1),
          'data-ccl-blank': String(bi),
          on: { focus: function () { lastFocusedIdx = bi; } },
        }, opts);
      } else {
        ctrl = el('input', {
          type: 'text',
          class: 'cmp-cloze-ctrl',
          autocomplete: 'off',
          'aria-label': 'Blank ' + (bi + 1),
          'data-ccl-blank': String(bi),
          on: { focus: function () { lastFocusedIdx = bi; } },
        });
      }
      controls[bi] = ctrl;
      passageBox.appendChild(ctrl);
    });

    var submitBtn = el('button', {
      type: 'button',
      class: 'primary',
      'data-ccl-submit': '',
      on: {
        click: function () {
          if (locked) return;
          var vals = controls.map(function (c) { return String(c.value || '').trim(); });
          var emptyIdx = vals.indexOf('');
          if (emptyIdx >= 0) {
            showMsg('Fill in blank ' + (emptyIdx + 1) + ' before checking.');
            if (controls[emptyIdx] && typeof controls[emptyIdx].focus === 'function') controls[emptyIdx].focus();
            return;
          }
          showMsg('');
          var resp = vals.join('|');
          if (isCheck) {
            var r = ctx.answer(resp);
            if (r === 'recorded' || r === 'correct' || r === 'missed') {
              locked = true;
              submitBtn.disabled = true;
              controls.forEach(function (c) { c.disabled = true; });
            }
            return;
          }
          var norm = function (v) { return String(v || '').trim().toLowerCase().replace(/\s+/g, ' '); };
          var rightCount = 0;
          blanks.forEach(function (b, idx) {
            var okOne = norm(vals[idx]) === norm(b.answer);
            if (okOne) rightCount++;
            controls[idx].className = 'cmp-cloze-ctrl ' + (okOne ? 'is-right' : 'is-wrong');
          });
          var allRight = rightCount === blanks.length;
          var out = ctx.answer(resp, allRight, {
            correctText: L.ccl_right || 'All blanks match.',
            retryText: rightCount + ' of ' + blanks.length + ' blanks match. Check the highlighted blanks and try again.',
            missedText: 'Expected answers: ' + blanks.map(function (b, i) { return (i + 1) + ') ' + b.answer; }).join(', ') + '.',
          });
          if (out === 'correct' || out === 'missed') {
            locked = true;
            submitBtn.disabled = true;
            controls.forEach(function (c) { c.disabled = true; });
          }
        },
      },
      text: isCheck ? 'Submit answers' : 'Check blanks',
    });

    root.appendChild(promptEl);
    if (!isCheck && item.workedExample) {
      var cclExOpen = false;
      var cclExBox = el('div', { class: 'cmp-example', hidden: true, 'data-ccl-example': '' }, [
        el('strong', { text: 'Worked example: ' }),
        el('span', { text: item.workedExample }),
      ]);
      cclExBtn = el('button', {
        type: 'button',
        class: 'cmp-btn-sm',
        'data-ccl-example-btn': '',
        'aria-expanded': 'false',
        on: {
          click: function () {
            if (locked) return;
            cclExOpen = !cclExOpen;
            cclExBox.hidden = !cclExOpen;
            cclExBox.setAttribute('role', 'status');
            cclExBtn.setAttribute('aria-expanded', cclExOpen ? 'true' : 'false');
            cclExBtn.textContent = cclExOpen ? 'Hide worked example' : 'See worked example';
            if (typeof ctx.announce === 'function') ctx.announce(cclExOpen ? ('Worked example shown. ' + cclExBox.textContent) : 'Worked example hidden.');
            if (cclExOpen && !cclExBox._exLogged) { cclExBox._exLogged = true; if (ctx.support) ctx.support('workedExample'); }
          },
        },
        text: 'See worked example',
      });
      root.appendChild(el('div', { class: 'row cmp-tools' }, [cclExBtn]));
      root.appendChild(cclExBox);
    }
    if (bankWrap) root.appendChild(bankWrap);
    root.appendChild(passageBox);
    root.appendChild(el('div', { class: 'row cmp-actions' }, [submitBtn]));
    root.appendChild(localNote);

    var lockUi = function () {
      locked = true;
      submitBtn.disabled = true;
      controls.forEach(function (c) { c.disabled = true; });
      bankBtns.forEach(function (b) { b.disabled = true; });
      if (cclExBtn) cclExBtn.disabled = true;
    };
    return {
      stop: function (lock) { if (lock !== false) lockUi(); },
      reveal: lockUi,
    };
  }

  function scoreCompiledCloze(item, answer, response) {
    var norm = function (v) { return String(v == null ? '' : v).trim().toLowerCase().replace(/\s+/g, ' '); };
    var want = String(answer == null ? '' : answer).split('|').map(norm);
    var got = String(response == null ? '' : response).split('|').map(norm);
    if (!want.length || want.length !== got.length) return { correct: false, digitsCorrect: null, digitsPossible: null };
    var ok = want.every(function (w, i) { return w && w === got[i]; });
    return { correct: ok, digitsCorrect: null, digitsPossible: null };
  }

  function renderBranchingAdventure(item, ctx) {
    var el = ctx.el;
    var root = ctx.root;
    var scenes = Array.isArray(item.scenes) ? item.scenes : [];
    var byId = Object.create(null);
    scenes.forEach(function (s) { if (s && s.id) byId[s.id] = s; });
    var startId = item.start && byId[item.start] ? item.start : (scenes[0] ? scenes[0].id : '');

    var curId = startId;
    var pathLog = [startId];
    var clues = Object.create(null);
    var clueList = [];
    var solved = Object.create(null);
    var hintSteps = Object.create(null);
    var completed = false;

    var statusBar = el('div', { class: 'adv-bar', role: 'region', 'aria-label': 'Adventure progress and clues' });
    var pathEl = el('p', { class: 'adv-meta', 'data-adv-path': '' });
    var cluesEl = el('div', { class: 'adv-clues', 'data-adv-clues': '' });
    statusBar.appendChild(pathEl);
    statusBar.appendChild(cluesEl);

    var stage = el('section', { class: 'adv-stage', 'aria-label': 'Current scene', 'data-adv-stage': '' });
    var noteEl = el('p', { class: 'status', role: 'status', 'aria-live': 'polite', 'data-adv-note': '' });
    var choiceBtns = [];

    var awardReward = function (sc) {
      if (!sc || !sc.reward || !sc.reward.id || clues[sc.reward.id]) return false;
      clues[sc.reward.id] = sc.reward;
      clueList.push(sc.reward);
      if (ctx.support) ctx.support('adv_clue_found');
      return true;
    };

    var paintHeader = function () {
      var names = pathLog.map(function (id) { return (byId[id] && byId[id].title) || id; });
      pathEl.textContent = 'Visited (' + pathLog.length + '): ' + names.slice(-4).join(' -> ');
      cluesEl.textContent = '';
      if (!clueList.length) {
        cluesEl.appendChild(el('span', { class: 'adv-clue-empty', text: 'Clues collected: none yet' }));
      } else {
        cluesEl.appendChild(el('span', { class: 'adv-clue-lbl', text: 'Clues (' + clueList.length + '): ' }));
        clueList.forEach(function (cl) {
          cluesEl.appendChild(el('span', { class: 'adv-clue-chip', 'data-adv-clue': cl.id, text: cl.name + (cl.text ? ' - ' + cl.text : '') }));
        });
      }
    };

    var paintScene = function (moveFocus) {
      var sc = byId[curId] || scenes[0];
      if (!sc) return;
      stage.textContent = '';
      noteEl.textContent = '';
      noteEl.className = 'status';
      choiceBtns = [];

      // If scene has no puzzle (or puzzle already solved), award any clue immediately
      var needsPuzzle = !!(sc.puzzle && !solved[sc.id]);
      if (!needsPuzzle && sc.reward) awardReward(sc);
      paintHeader();

      if (sc.area) stage.appendChild(el('p', { class: 'adv-area', text: sc.area }));
      var heading = el('h3', { class: 'adv-title', tabindex: '-1', 'data-adv-title': '', text: sc.title || 'Scene' });
      stage.appendChild(heading);

      if (sc.imageNote) stage.appendChild(el('p', { class: 'cmp-img-note', text: sc.imageNote }));
      String(sc.text || '').split(/\n{2,}/).filter(Boolean).forEach(function (para) {
        stage.appendChild(el('p', { class: 'adv-text', text: para }));
      });

      if (needsPuzzle) {
        var pz = sc.puzzle;
        var pzBox = el('div', { class: 'adv-puzzle', 'data-adv-puzzle': sc.id });
        pzBox.appendChild(el('p', { class: 'adv-puzzle-prompt', text: pz.prompt || 'Solve the clue to unlock.' }));
        var hints = Array.isArray(pz.hints) ? pz.hints : [];
        var hShown = hintSteps[sc.id] || 0;
        var hintOut = el('p', { class: 'cmp-hint', hidden: hShown === 0, 'data-adv-hint-text': '', text: hShown > 0 ? hints[Math.min(hShown - 1, hints.length - 1)] : '' });
        if (hints.length) {
          var hBtn = el('button', {
            type: 'button',
            class: 'cmp-btn-sm',
            'data-adv-hint-btn': '',
            on: {
              click: function () {
                if (completed) return;
                hShown = Math.min(hints.length, hShown + 1);
                hintSteps[sc.id] = hShown;
                hintOut.hidden = false;
                hintOut.textContent = 'Hint ' + hShown + ' of ' + hints.length + ': ' + hints[hShown - 1];
                if (ctx.support) ctx.support('adv_hint_used');
                ctx.announce(hintOut.textContent);
              },
            },
            text: 'Show hint',
          });
          pzBox.appendChild(el('div', { class: 'row cmp-tools' }, [hBtn]));
          pzBox.appendChild(hintOut);
        }

        var solveWith = function (val) {
          if (completed) return;
          var norm = function (v) { return String(v || '').trim().toLowerCase().replace(/\s+/g, ' '); };
          if (norm(val) === norm(pz.answer)) {
            solved[sc.id] = true;
            if (ctx.support) ctx.support('adv_puzzle_solved');
            var gotNew = awardReward(sc);
            paintScene(true);
            noteEl.className = 'status ok';
            noteEl.textContent = gotNew ? ('Unlocked. Found clue: ' + sc.reward.name + '.') : 'Unlocked.';
            ctx.announce(noteEl.textContent);
          } else {
            noteEl.className = 'status warn';
            noteEl.textContent = 'That did not unlock it yet. Check the clues or hint and try again.';
            ctx.announce(noteEl.textContent);
          }
        };

        if (pz.kind === 'mc' && Array.isArray(pz.choices) && pz.choices.length >= 2) {
          var pList = el('div', { class: 'cmp-mc-list', role: 'group', 'aria-label': 'Puzzle choices' });
          pz.choices.forEach(function (ch, pi) {
            pList.appendChild(el('button', {
              type: 'button',
              class: 'cmp-mc-btn',
              'data-adv-puzzle-choice': String(pi),
              on: { click: function () { solveWith(ch); } },
              text: (pi + 1) + '. ' + ch,
            }));
          });
          pzBox.appendChild(pList);
        } else {
          var pInId = 'adv-pz-' + String(sc.id).replace(/[^a-z0-9_-]+/gi, '_');
          var pInp = el('input', {
            id: pInId,
            type: 'text',
            class: 'cmp-input',
            autocomplete: 'off',
            'data-adv-puzzle-input': '',
            on: { keydown: function (ev) { if (ev.key === 'Enter') { ev.preventDefault(); unlockBtn.click(); } } },
          });
          var unlockBtn = el('button', {
            type: 'button',
            class: 'primary',
            'data-adv-unlock': '',
            on: {
              click: function () {
                if (completed) return;
                var val = String(pInp.value || '').trim();
                if (!val) { noteEl.className = 'status warn'; noteEl.textContent = 'Enter a code or answer first.'; pInp.focus(); return; }
                solveWith(val);
              },
            },
            text: 'Unlock',
          });
          pzBox.appendChild(el('div', { class: 'cmp-short-row' }, [
            el('label', { for: pInId, class: 'cmp-lbl', text: 'Lock answer' }),
            pInp,
            unlockBtn,
          ]));
        }
        stage.appendChild(pzBox);
      } else {
        if (sc.reward && clues[sc.reward.id]) {
          stage.appendChild(el('p', { class: 'adv-reward-box', text: 'Clue collected: ' + sc.reward.name + (sc.reward.text ? ' — ' + sc.reward.text : '') }));
        }
        if (sc.ending) {
          if (sc.debrief) stage.appendChild(el('p', { class: 'adv-debrief', text: sc.debrief }));
          var finishBtn = el('button', {
            type: 'button',
            class: 'primary',
            'data-adv-finish': '',
            on: {
              click: function () {
                if (completed) return;
                completed = true;
                var summary = 'Adventure finished at "' + (sc.title || sc.id) + '" (' + pathLog.length + ' steps, ' + clueList.length + ' clues collected).';
                if (typeof ctx.practice === 'function') ctx.practice('read', summary, { advance: true });
              },
            },
            text: 'Complete adventure',
          });
          stage.appendChild(el('div', { class: 'row cmp-actions' }, [finishBtn]));
        }
        if (Array.isArray(sc.choices) && sc.choices.length) {
          var cWrap = el('div', { class: 'cmp-mc-list', role: 'group', 'aria-label': 'Scene choices' });
          sc.choices.forEach(function (ch, ci) {
            var reqs = Array.isArray(ch.requires) ? ch.requires : [];
            var missing = reqs.filter(function (r) { return !clues[r]; });
            var missingNames = Array.isArray(ch.requiresLabels) && ch.requiresLabels.length
              ? reqs.map(function (r, ri) { return clues[r] ? '' : (ch.requiresLabels[ri] || r); }).filter(Boolean)
              : missing;
            var btn = el('button', {
              type: 'button',
              class: 'cmp-mc-btn' + (missing.length ? ' is-locked' : ''),
              disabled: missing.length > 0,
              'data-adv-choice': String(ci),
              'data-adv-to': ch.to,
              on: {
                click: function () {
                  if (completed || missing.length || !byId[ch.to]) return;
                  curId = ch.to;
                  pathLog.push(curId);
                  if (ctx.support) ctx.support('adv_scene_visit');
                  paintScene(true);
                  ctx.announce('Moved to ' + (byId[curId].title || curId) + '.');
                },
              },
              text: (ci + 1) + '. ' + ch.label + (missing.length ? ' (Needs: ' + missingNames.join(', ') + ')' : ''),
            });
            choiceBtns.push(btn);
            cWrap.appendChild(btn);
          });
          stage.appendChild(cWrap);
        }
      }

      var navRow = [];
      if (pathLog.length > 1) {
        navRow.push(el('button', {
          type: 'button',
          class: 'cmp-btn-sm',
          'data-adv-back': '',
          on: {
            click: function () {
              if (completed || pathLog.length <= 1) return;
              pathLog.pop();
              curId = pathLog[pathLog.length - 1];
              paintScene(true);
            },
          },
          text: 'Go back',
        }));
      }
      if (curId !== startId || clueList.length > 0) {
        navRow.push(el('button', {
          type: 'button',
          class: 'cmp-btn-sm',
          'data-adv-restart': '',
          on: {
            click: function () {
              if (completed) return;
              curId = startId;
              pathLog = [startId];
              clues = Object.create(null);
              clueList = [];
              solved = Object.create(null);
              hintSteps = Object.create(null);
              paintScene(true);
            },
          },
          text: 'Start over',
        }));
      }
      if (navRow.length) stage.appendChild(el('div', { class: 'row cmp-tools' }, navRow));
      if (moveFocus && typeof heading.focus === 'function') heading.focus();
    };

    if (typeof ctx.keys === 'function') {
      ctx.keys(function (k) {
        var n = Number(k);
        if (n >= 1 && n <= choiceBtns.length && !choiceBtns[n - 1].disabled) { choiceBtns[n - 1].click(); return true; }
        return false;
      });
    }

    root.appendChild(statusBar);
    root.appendChild(stage);
    root.appendChild(noteEl);
    paintScene(false);

    var lockUi = function () {
      completed = true;
      Array.prototype.forEach.call(stage.querySelectorAll('button, input, select'), function (n) { n.disabled = true; });
    };
    return {
      stop: function (lock) { if (lock !== false) lockUi(); },
      reveal: lockUi,
    };
  }

  function renderAnchorStudy(item, ctx) {
    var el = ctx.el;
    var root = ctx.root;
    var win = typeof window !== 'undefined' ? window : null;
    var sections = Array.isArray(item.sections) ? item.sections : [];
    var checks = Array.isArray(item.selfCheck) ? item.selfCheck : [];
    var checkOpen = false;
    var checkCorrect = 0;
    var answeredMap = Object.create(null);
    var locked = false;
    var checkBtns = [];

    if (item.essentialQuestion) {
      root.appendChild(el('p', { class: 'anc-eq', 'data-anc-eq': '', text: item.essentialQuestion }));
    }

    var grid = el('div', { class: 'anc-grid', 'data-anc-grid': '' });
    sections.forEach(function (sec) {
      var card = el('section', { class: 'anc-card', 'aria-label': sec.heading, 'data-anc-card': sec.id });
      card.appendChild(el('h3', { class: 'anc-card-title', text: sec.heading }));
      if (sec.summary) card.appendChild(el('p', { class: 'anc-summary', text: sec.summary }));
      if (Array.isArray(sec.bullets) && sec.bullets.length) {
        card.appendChild(el('ul', { class: 'anc-bullets' }, sec.bullets.map(function (b) { return el('li', { text: b }); })));
      }
      if (sec.example) card.appendChild(el('p', { class: 'anc-example', text: 'Example: ' + sec.example }));
      if (sec.takeaway) card.appendChild(el('p', { class: 'anc-takeaway', text: 'Remember: ' + sec.takeaway }));
      grid.appendChild(card);
    });
    root.appendChild(grid);

    var checkSection = null;
    var toggleBtn = null;
    if (checks.length) {
      checkSection = el('section', { class: 'anc-check-wrap', hidden: true, 'aria-label': 'Quick self-check', 'data-anc-checks': '' });
      checks.forEach(function (q, qi) {
        var qBox = el('div', { class: 'anc-q', 'data-anc-q': String(qi) });
        qBox.appendChild(el('p', { class: 'anc-q-prompt', text: (qi + 1) + '. ' + q.prompt }));
        var fb = el('p', { class: 'status', role: 'status', 'data-anc-q-fb': String(qi) });
        var opts = Array.isArray(q.choices) && q.choices.length >= 2 ? q.choices : [];
        if (opts.length) {
          var row = el('div', { class: 'cmp-mc-list', role: 'group', 'aria-label': 'Self-check question ' + (qi + 1) });
          var btns = [];
          opts.forEach(function (ch, ci) {
            var b = el('button', {
              type: 'button',
              class: 'cmp-mc-btn',
              'data-anc-choice': qi + '-' + ci,
              on: {
                click: function () {
                  if (locked || answeredMap[qi] || b.getAttribute('aria-disabled') === 'true') return;
                  var ok = String(ch).trim().toLowerCase() === String(q.answer).trim().toLowerCase();
                  if (ctx.support) ctx.support('anchor_self_check');
                  if (ok) {
                    answeredMap[qi] = true;
                    checkCorrect++;
                    b.className = 'cmp-mc-btn is-right';
                    btns.forEach(function (x) { x.disabled = true; });
                    fb.className = 'status ok';
                    fb.textContent = 'Correct.' + (q.explanation ? ' ' + q.explanation : '');
                  } else {
                    b.className = 'cmp-mc-btn is-tried';
                    b.setAttribute('aria-disabled', 'true');
                    fb.className = 'status warn';
                    fb.textContent = 'Check the chart cards above and try another choice.';
                  }
                  ctx.announce(fb.textContent);
                },
              },
              text: ch,
            });
            btns.push(b);
            checkBtns.push(b);
            row.appendChild(b);
          });
          qBox.appendChild(row);
        }
        qBox.appendChild(fb);
        checkSection.appendChild(qBox);
      });

      toggleBtn = el('button', {
        type: 'button',
        class: 'cmp-btn-sm',
        'aria-expanded': 'false',
        'data-anc-check-toggle': '',
        on: {
          click: function () {
            checkOpen = !checkOpen;
            checkSection.hidden = !checkOpen;
            toggleBtn.setAttribute('aria-expanded', checkOpen ? 'true' : 'false');
            toggleBtn.textContent = checkOpen ? 'Hide quick self-check' : ('Try quick self-check (' + checks.length + ')');
          },
        },
        text: 'Try quick self-check (' + checks.length + ')',
      });
    }

    var printBtn = el('button', {
      type: 'button',
      class: 'cmp-btn-sm',
      'data-anc-print': '',
      on: { click: function () { try { if (win && typeof win.print === 'function') win.print(); } catch (_) {} } },
      text: 'Print study poster',
    });

    var doneBtn = el('button', {
      type: 'button',
      class: 'primary',
      'data-anc-finish': '',
      on: {
        click: function () {
          if (locked) return;
          locked = true;
          doneBtn.disabled = true;
          var summary = 'Reviewed study guide (' + sections.length + ' sections' + (checks.length ? ', ' + checkCorrect + '/' + checks.length + ' self-check items answered' : '') + ').';
          if (typeof ctx.practice === 'function') ctx.practice('read', summary, { advance: true });
        },
      },
      text: 'Mark study guide reviewed',
    });

    var bar = [printBtn];
    if (toggleBtn) bar.push(toggleBtn);
    bar.push(doneBtn);
    root.appendChild(el('div', { class: 'row cmp-actions anc-no-print' }, bar));
    if (checkSection) root.appendChild(checkSection);

    var lockUi = function () {
      locked = true;
      doneBtn.disabled = true;
      checkBtns.forEach(function (b) { b.disabled = true; });
    };
    return {
      stop: function (lock) { if (lock !== false) lockUi(); },
      reveal: lockUi,
    };
  }

  // ---------------------------------------------------------------------------
  // Check-Mode Prepare Helpers (strip ALL plain-text answers & hints!)
  // ---------------------------------------------------------------------------
  function prepareCompiledQuizCheck(item) {
    var copy = Object.assign({}, item);
    var ans = String(item.answer || '');
    if (item.questionKind === 'short' && Array.isArray(item.acceptableAnswers) && item.acceptableAnswers.length) {
      ans = item.acceptableAnswers.join('||');
    }
    delete copy.acceptableAnswers;
    delete copy.hint;
    delete copy.workedExample;
    copy.answer = ans;
    return { item: copy };
  }

  function prepareCompiledMathCheck(item) {
    var copy = Object.assign({}, item);
    var ans = String(item.answer || '');
    if (item.questionKind === 'short' && Array.isArray(item.acceptableAnswers) && item.acceptableAnswers.length) {
      ans = item.acceptableAnswers.join('||');
    }
    delete copy.acceptableAnswers;
    delete copy.steps;
    delete copy.hint;
    delete copy.workedExample;
    delete copy.realWorld;
    copy.answer = ans;
    return { item: copy };
  }

  function prepareCompiledClozeCheck(item) {
    var copy = Object.assign({}, item);
    var ans = String(item.answer || (Array.isArray(item.blanks) ? item.blanks.map(function (b) { return b.answer; }).join('|') : ''));
    copy.blanks = (Array.isArray(item.blanks) ? item.blanks : []).map(function (b) {
      return { id: b.id, choices: Array.isArray(b.choices) ? b.choices.slice() : [] };
    });
    if (Array.isArray(copy.wordBank) && copy.wordBank.length) {
      var bankSet = Object.create(null);
      copy.wordBank.forEach(function (w) { bankSet[String(w || '').trim().toLowerCase()] = true; });
      var hasExternalChoice = copy.blanks.some(function (b) {
        return Array.isArray(b.choices) && b.choices.some(function (c) { return !bankSet[String(c || '').trim().toLowerCase()]; });
      });
      if (hasExternalChoice || (copy.blanks.length <= 1 && copy.wordBank.length <= 1)) {
        delete copy.wordBank;
      }
    }
    delete copy.hint;
    delete copy.workedExample;
    copy.answer = ans;
    return { item: copy };
  }

  var ADAPTERS = {
    compiled_quiz: {
      title: 'Quiz',
      prepare: prepareCompiledQuizCheck,
      render: renderCompiledQuiz,
      score: scoreCompiledQuiz,
      labels: { compiled_quiz_title: 'Quiz' },
    },
    compiled_math: {
      title: 'Math Problem Set',
      prepare: prepareCompiledMathCheck,
      render: renderCompiledMath,
      score: scoreCompiledMath,
      labels: { compiled_math_title: 'Math Problem Set' },
    },
    compiled_cloze: {
      title: 'Fill in the Blanks',
      prepare: prepareCompiledClozeCheck,
      render: renderCompiledCloze,
      score: scoreCompiledCloze,
      labels: { compiled_cloze_title: 'Fill in the Blanks' },
    },
    branching_adventure: {
      title: 'Interactive Adventure',
      render: renderBranchingAdventure,
      labels: { branching_adventure_title: 'Interactive Adventure' },
    },
    anchor_study: {
      title: 'Anchor Chart & Study Guide',
      render: renderAnchorStudy,
      labels: { anchor_study_title: 'Anchor Chart & Study Guide' },
    },
  };

  function compiledReadAloudWrapper(origRender, activityId) {
    return function (item, ctx) {
      var handle = origRender(item, ctx) || {};
      if (!ctx || typeof ctx.readAloud !== 'function') return handle;
      var root = ctx.root;
      var speakMath = function (raw) {
        var mr = (typeof window !== 'undefined' && window.AlloPacketMathRender && typeof window.AlloPacketMathRender.toSpokenMath === 'function') ? window.AlloPacketMathRender : null;
        if (mr) return mr.toSpokenMath(raw, (typeof window !== 'undefined' && window.__afMathLang) || 'en');
        var s = String(raw == null ? '' : raw);
        s = s.replace(/\\\(([\s\S]*?)\\\)/g, '$1').replace(/\\\[([\s\S]*?)\\\]/g, '$1').replace(/\$\$([^$]+)\$\$/g, '$1');
        s = s.replace(/\$([^$\n]+)\$/g, function (m, inner) { return /[\\^_{}=+\u2212\u00D7\u00F7*/]/.test(inner) ? inner : m; });
        s = s.replace(/\\(?:d|t)?frac\s*\{([^}]+)\}\s*\{([^}]+)\}/gi, '$1/$2')
          .replace(/\\sqrt\s*\{([^}]+)\}/gi, ' square root of $1 ')
          .replace(/\|([^\s|](?:[^|\n]{0,46}[^\s|])?)\|/g, ' the absolute value of $1 ')
          .replace(/\\times\b/g, ' \u00D7 ').replace(/\\div\b/g, ' \u00F7 ')
          .replace(/\\pm\b/g, ' \u00B1 ').replace(/\\leq?\b/g, ' \u2264 ')
          .replace(/\\geq?\b/g, ' \u2265 ').replace(/\\neq?\b/g, ' \u2260 ')
          .replace(/\\pi\b/g, ' pi ');
        var fw = { '1/2': 'one half', '1/3': 'one third', '2/3': 'two thirds', '1/4': 'one fourth', '3/4': 'three fourths', '1/5': 'one fifth', '1/8': 'one eighth', '3/8': 'three eighths', '5/8': 'five eighths', '7/8': 'seven eighths' };
        s = s.replace(/\b(\d+)\s+(\d{1,3})\s*\/\s*(\d{1,3})\b/g, function (_, w, n, d) { return w + ' and ' + (fw[n + '/' + d] || (n + ' over ' + d)); });
        s = s.replace(/\b(\d{1,3})\s*\/\s*(\d{1,3})(?![0-9/])/g, function (_, n, d) { return fw[n + '/' + d] || (n + ' over ' + d); });
        s = s.replace(/\u00B2|\^\s*\{\s*2\s*\}|\^2\b/g, ' squared')
          .replace(/\u00B3|\^\s*\{\s*3\s*\}|\^3\b/g, ' cubed')
          .replace(/\^\s*\{([^}]+)\}/g, ' to the power of $1')
          .replace(/\^([+-]?[A-Za-z0-9]+)/g, ' to the power of $1');
        s = s.replace(/(^|[(=+:,;\u00D7\u00F7\u2264\u2265\u2260]\s*|\b(?:is|of|to|or|and|equals)\s+)[-\u2212]\s*(\d|[A-Za-z])/g, '$1negative $2')
          .replace(/([A-Za-z0-9)\]])\s*[-\u2212]\s*([A-Za-z0-9(])/g, '$1 minus $2');
        s = s.replace(/\u2264/g, ' is less than or equal to ')
          .replace(/\u2265/g, ' is greater than or equal to ')
          .replace(/\u2260/g, ' is not equal to ')
          .replace(/\u00B1/g, ' plus or minus ')
          .replace(/\u221A/g, ' square root of ')
          .replace(/\u03C0/g, ' pi ')
          .replace(/\u00D7/g, ' times ')
          .replace(/\u00F7/g, ' divided by ')
          .replace(/\+/g, ' plus ')
          .replace(/=/g, ' equals ')
          .replace(/\u2212/g, ' minus ');
        return s.replace(/\s+/g, ' ').trim();
      };
      return ctx.readAloud({
        handle: handle,
        btnClass: 'cmp-btn-sm',
        toolsRow: '.cmp-tools',
        rowClass: 'row cmp-tools',
        anchorSelectors: ['.cmp-prompt', '.anc-eq', '.adv-bar'],
        stopSelectors: '[data-adv-choice],[data-adv-back],[data-adv-restart]',
        getText: function () {
          var parts = [];
          var add = function (s) {
            var t = String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
            if (t && parts.indexOf(t) < 0) parts.push(t);
          };
          if (activityId === 'compiled_math') {
            if (item && item.sectionLabel) add(item.sectionLabel);
            add(speakMath(item && item.prompt));
            if (item && item.expression) add(speakMath(item.expression));
          } else if (activityId === 'branching_adventure' && root) {
            var h = root.querySelector('.adv-title');
            if (h) add(h.textContent);
            Array.prototype.forEach.call(root.querySelectorAll('.adv-text, .adv-puzzle-prompt'), function (n) { add(n.textContent); });
          } else if (activityId === 'anchor_study' && root) {
            var eq = root.querySelector('.anc-eq');
            if (eq) add(eq.textContent);
            Array.prototype.forEach.call(root.querySelectorAll('.anc-card-title, .anc-summary, .anc-takeaway'), function (n) { add(n.textContent); });
          } else if (activityId === 'compiled_cloze' && root) {
            var pr = root.querySelector('.cmp-prompt');
            if (pr) add(pr.textContent);
            var box = root.querySelector('[data-ccl-passage]');
            if (box) {
              var bits = [];
              Array.prototype.forEach.call(box.childNodes, function (n) {
                if (n.nodeType === 1 && n.classList && n.classList.contains('cmp-cloze-ctrl')) bits.push('blank');
                else bits.push(n.textContent || '');
              });
              add(bits.join(' '));
            }
          } else {
            add(speakMath(item && item.prompt));
          }
          return parts.map(function (p) { return /[.!?]$/.test(p) ? p : p + '.'; }).join(' ');
        },
        getChoices: function () {
          if (!root) return [];
          var btns = Array.prototype.slice.call(root.querySelectorAll('.cmp-mc-btn, [data-adv-choice]'));
          var labels = btns.map(function (b) {
            var raw = String(b.textContent || '').replace(/\s+/g, ' ').trim();
            return activityId === 'compiled_math' ? speakMath(raw) : raw;
          }).filter(Boolean);
          return labels.length ? [{ title: 'Choices', plain: true, items: labels }] : [];
        },
      });
    };
  }

  function wrapCompiledAdapters(rawAdapters) {
    var out = {};
    Object.keys(rawAdapters || {}).forEach(function (id) {
      var spec = rawAdapters[id];
      if (!spec || typeof spec.render !== 'function') { out[id] = spec; return; }
      var origRender = spec.render;
      var wrapped = function (item, ctx) {
        return compiledReadAloudWrapper(origRender, id)(item, ctx);
      };
      var src = '(' + compiledReadAloudWrapper.toString() + ')(' + origRender.toString() + ',' + JSON.stringify(id) + ')';
      wrapped.toString = function () { return src; };
      out[id] = Object.assign({}, spec, { render: wrapped });
    });
    return out;
  }

  var COMPILER_READ_ALOUD_CSS = '[data-read-aloud-btn][aria-pressed=true]{background:var(--accent);color:var(--accent-ink);border-color:var(--accent);font-weight:700;outline:none}[data-read-aloud-btn]:focus-visible{outline:3px solid var(--focus);outline-offset:2px}@media print{[data-read-aloud-btn]{display:none!important}}';

  // ---------------------------------------------------------------------------
  // Student Packet CSS (Light, Dark/HC [data-lt-colors], Forced Colors, Print Poster)
  // ---------------------------------------------------------------------------
  var EXTRA_CSS = [
    '.cmp-prompt{font-size:1.1rem;font-weight:700;margin:0 0 12px}',
    '.cmp-img{max-width:100%;max-height:240px;object-fit:contain;border-radius:10px;border:1px solid var(--line);margin:0 0 12px}',
    '.cmp-img-note{margin:0 0 12px;padding:8px 12px;border-radius:10px;border:1px dashed var(--line);background:var(--bg);color:var(--muted);font-size:.92rem}',
    '.cmp-hint{margin:8px 0 12px;padding:10px 12px;border-radius:10px;border:2px solid var(--accent);background:var(--bg);font-size:.95rem}',
    '.cmp-example{margin:8px 0 12px;padding:10px 12px;border-radius:10px;border:1.5px solid var(--accent);background:var(--soft);font-size:.94rem;line-height:1.45}',
    '.cmp-example[hidden]{display:none}',
    '.cmp-tools{margin:0 0 10px}',
    '.cmp-btn-sm{min-height:44px;padding:6px 14px;font-size:.92rem}',
    '.cmp-mc-list{display:flex;flex-direction:column;gap:8px;margin:10px 0}',
    '.cmp-mc-btn{min-height:44px;text-align:start;padding:10px 14px;border-radius:10px;border:2px solid var(--line);background:var(--card);color:var(--ink);font-weight:600;cursor:pointer}',
    '.cmp-mc-btn:focus-visible{outline:4px solid var(--focus);outline-offset:2px}',
    '.cmp-mc-btn.is-right{border-color:var(--ok);background:var(--ok-bg);color:var(--ink)}',
    '.cmp-mc-btn.is-tried{opacity:.65;text-decoration:line-through}',
    '.cmp-mc-btn.is-locked{opacity:.65;cursor:not-allowed}',
    '.cmp-short-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:10px 0}',
    '.cmp-lbl{font-weight:700}',
    '.cmp-input{min-height:44px;min-width:180px;flex:1 1 200px;padding:8px 12px;border-radius:10px;border:2px solid var(--line);background:var(--card);color:var(--ink);font:inherit}',
    '.cmp-actions{margin-top:14px;display:flex;flex-wrap:wrap;gap:10px}',
    '.cmp-bank{display:flex;flex-wrap:wrap;gap:6px;align-items:center;padding:10px;border-radius:10px;border:1px solid var(--line);background:var(--bg);margin-bottom:12px}',
    '.cmp-bank-lbl{font-weight:700;font-size:.9rem;margin-right:4px}',
    '.cmp-bank-chip{min-height:44px;padding:6px 12px;border-radius:10px;border:2px solid var(--accent);background:var(--card);color:var(--ink);font-weight:600;cursor:pointer}',
    '.cmp-cloze-passage{line-height:2.1;font-size:1.05rem;padding:14px;border-radius:12px;border:1px solid var(--line);background:var(--bg)}',
    '.cmp-cloze-ctrl{min-height:44px;margin:2px 4px;padding:4px 8px;border-radius:8px;border:2px solid var(--accent);background:var(--card);color:var(--ink);font:inherit;font-weight:600}',
    '.cmp-cloze-ctrl.is-right{border-color:var(--ok);background:var(--ok-bg)}',
    '.cmp-cloze-ctrl.is-wrong{border-color:var(--warn);background:var(--warn-bg)}',
    '.adv-bar{padding:10px 12px;border-radius:12px;border:1px solid var(--line);background:var(--bg);margin-bottom:12px}',
    '.adv-meta{margin:0 0 6px;font-size:.88rem;color:var(--muted);font-weight:600}',
    '.adv-clues{display:flex;flex-wrap:wrap;gap:6px;align-items:center;font-size:.88rem}',
    '.adv-clue-lbl{font-weight:700}',
    '.adv-clue-empty{color:var(--muted)}',
    '.adv-clue-chip{padding:4px 10px;border-radius:999px;border:1.5px solid var(--accent);background:var(--card);color:var(--ink);font-weight:600}',
    '.adv-stage{padding:14px;border-radius:12px;border:2px solid var(--line);background:var(--card)}',
    '.adv-area{margin:0 0 4px;font-size:.82rem;font-weight:700;text-transform:uppercase;letter-spacing:.04em;color:var(--accent)}',
    '.adv-title{margin:0 0 10px;font-size:1.25rem}',
    '.adv-text{margin:0 0 10px;line-height:1.6}',
    '.adv-puzzle{margin:12px 0;padding:12px;border-radius:10px;border:2px solid var(--accent);background:var(--bg)}',
    '.adv-puzzle-prompt{margin:0 0 8px;font-weight:700}',
    '.adv-reward-box{margin:10px 0;padding:10px 12px;border-radius:10px;border:2px solid var(--ok);background:var(--ok-bg);font-weight:600}',
    '.adv-debrief{margin:10px 0;padding:12px;border-radius:10px;border:1px solid var(--line);background:var(--bg)}',
    '.anc-eq{margin:0 0 14px;padding:12px 14px;border-radius:12px;border-inline-start:5px solid var(--accent);background:var(--bg);font-weight:700;font-size:1.05rem}',
    '.anc-grid{display:grid;grid-template-columns:1fr;gap:12px;margin-bottom:14px}',
    '@media (min-width:680px){.anc-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}',
    '@media (min-width:860px){.anc-grid{grid-template-columns:repeat(auto-fit,minmax(250px,1fr))}}',
    '.anc-card{padding:14px;border-radius:12px;border:2px solid var(--line);border-top:5px solid var(--accent);background:var(--card)}',
    '.anc-card-title{margin:0 0 8px;font-size:1.1rem;color:var(--ink)}',
    '.anc-summary{margin:0 0 8px;line-height:1.5}',
    '.anc-bullets{margin:0 0 8px;padding-inline-start:20px;list-style:disc}',
    '.anc-bullets li{margin:4px 0}',
    '.anc-example{margin:8px 0 0;padding:8px 10px;border-radius:8px;background:var(--bg);border:1px solid var(--line);font-size:.94rem}',
    '.anc-takeaway{margin:8px 0 0;font-weight:700;color:var(--accent)}',
    '.anc-check-wrap{margin-top:14px;padding-top:12px;border-top:2px solid var(--line)}',
    '.anc-q{margin-bottom:14px;padding:12px;border-radius:10px;border:1px solid var(--line);background:var(--bg)}',
    '.anc-q-prompt{margin:0 0 8px;font-weight:700}',
    '.mth-section-badge{display:inline-block;margin:0 0 8px;padding:3px 10px;border-radius:999px;border:1.5px solid var(--accent);background:var(--bg);color:var(--accent);font-size:.82rem;font-weight:700}',
    '.mth-expr-box{margin:0 0 12px;padding:10px 14px;border-radius:10px;border:1.5px solid var(--line);background:var(--bg);font-size:1.25rem;font-weight:700;text-align:center}',
    '.mth-frac{display:inline-flex;flex-direction:column;align-items:center;vertical-align:middle;margin:0 3px;line-height:1.1;font-size:.92em}',
    '.mth-num{padding:0 3px 1px}',
    '.mth-bar{display:block;width:100%;min-width:1em;height:2px;background:currentColor}',
    '.mth-den{padding:1px 3px 0}',
    '.mth-sqrt{display:inline-flex;align-items:baseline;margin:0 2px}',
    '.mth-rad{font-weight:700;margin-right:1px}',
    '.mth-radicand{border-top:2px solid currentColor;padding:0 3px}',
    '.am-abs{display:inline-flex;align-items:stretch;vertical-align:baseline;margin:0 .08em}',
    '.am-abs-bar{display:inline-block;padding:0 .06em;font-weight:400}',
    '.mth-steps-wrap{margin:8px 0 12px;padding:10px 12px;border-radius:10px;border:1.5px solid var(--accent);background:var(--bg)}',
    '.mth-steps-wrap[hidden]{display:none}',
    '.mth-steps-head{margin:0 0 6px;font-weight:700;font-size:.94rem;color:var(--accent)}',
    '.mth-steps-list{margin:0;padding-inline-start:18px;list-style:none}',
    '.mth-step-item{margin:6px 0;line-height:1.55}',
    '.mth-step-expr{font-weight:700}',
    '.mth-keypad{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}',
    '.mth-key-btn{min-width:44px;min-height:44px;padding:6px 12px;border-radius:10px;border:2px solid var(--line);background:var(--card);color:var(--ink);font-size:1.05rem;font-weight:700;cursor:pointer}',
    '.mth-key-btn:focus-visible{outline:4px solid var(--focus);outline-offset:2px}',
    '.mth-real-world{margin:10px 0 0;padding:8px 10px;border-radius:8px;border:1px dashed var(--line);background:var(--bg);font-size:.9rem;color:var(--muted)}',
    '[data-lt-colors="1"] .cmp-mc-btn.is-right,[data-lt-colors="3"] .cmp-mc-btn.is-right{background:var(--ok-bg);border-color:var(--ok);color:var(--ink)}',
    '@media (prefers-color-scheme:dark){:root:not([data-lt-colors]) .anc-card,:root:not([data-lt-colors]) .adv-stage{border-color:var(--line)}}',
    '@media (forced-colors:active){.cmp-mc-btn,.cmp-bank-chip,.anc-card,.adv-stage,.adv-clue-chip,.mth-key-btn,.mth-expr-box,.mth-steps-wrap{forced-color-adjust:none;border:2px solid ButtonText;background:ButtonFace;color:ButtonText}.cmp-mc-btn.is-right,[data-read-aloud-btn][aria-pressed=true]{forced-color-adjust:none;border-color:Highlight;background:Highlight;color:HighlightText}.cmp-mc-btn:focus-visible,.cmp-bank-chip:focus-visible,.mth-key-btn:focus-visible,[data-read-aloud-btn]:focus-visible{outline:3px solid Highlight;outline-offset:2px}}',
    '@media (prefers-reduced-motion:reduce){.cmp-mc-btn,.cmp-bank-chip{transition:none}}',
    '@media print{.lt-bar,#lt-panel,.anc-no-print,.anc-check-wrap,.progress{display:none!important}.card{border:0;box-shadow:none;padding:0;margin:0}.anc-eq{border:1pt solid #333;border-left:4pt solid #1d4ed8;background:#fff;color:#000}.anc-grid{grid-template-columns:repeat(auto-fit,minmax(175pt,1fr));gap:10pt}.anc-card{break-inside:avoid;border:1.5pt solid #222;border-top:4pt solid #1d4ed8;background:#fff;color:#000}}',
  ].join('\n');

  // ---------------------------------------------------------------------------
  // 6 Realistic Sample Main-App Artifacts (including strip-report examples!)
  // ---------------------------------------------------------------------------
  // Note: demo URLs assembled without literal protocol tokens in source text.
  var DEMO_PROTO = 'ht' + 'tps://';
  var SAMPLES = [
    {
      id: 'sample_quiz',
      name: 'Photosynthesis & Energy Quiz',
      kind: 'quiz',
      summary: 'Multiple-choice and short-answer quiz with prompt metadata and an external picture address to demonstrate offline stripping.',
      artifact: {
        kind: 'quiz',
        title: 'Photosynthesis & Energy Quiz',
        systemPrompt: 'Generate grade 5 science questions at reading level 5.',
        model: 'demo-model',
        teacherEmail: 'teacher@school.example',
        questions: [
          {
            id: 'q1',
            question: 'Which gas do green plants take in from the air during photosynthesis?',
            options: ['Oxygen', 'Carbon dioxide', 'Nitrogen', 'Helium'],
            correctIndex: 1,
            image: DEMO_PROTO + 'images.example.org/leaf-diagram.png',
            imageAlt: 'Diagram of a green leaf taking in sunlight, water, and carbon dioxide',
            explanation: 'Plants absorb carbon dioxide through tiny leaf openings called stomata.',
          },
          {
            id: 'q2',
            question: 'Where does the energy that starts photosynthesis come from?',
            options: ['Soil minerals', 'Sunlight', 'Wind', 'Moonlight'],
            correctIndex: 1,
            explanation: 'Chlorophyll captures light energy from the sun.',
          },
          {
            id: 'q3',
            question: 'Name the green pigment in leaves that absorbs light energy.',
            answer: 'chlorophyll',
            acceptableAnswers: ['chlorophyll'],
            hint: 'It starts with chloro-.',
          },
        ],
      },
    },
    {
      id: 'sample_adventure',
      name: 'Oregon Trail Decision Adventure',
      kind: 'adventure',
      summary: 'Branching story with supply choices, a river-crossing puzzle lock, collected clues, and two endings.',
      artifact: {
        kind: 'adventure',
        title: 'Oregon Trail Decision Adventure',
        start: 'camp',
        scenes: [
          {
            id: 'camp',
            title: 'Independence Supply Camp',
            text: 'Spring 1846. Your wagon train is preparing to leave Independence, Missouri. You have room for one priority supply crate before heading west.',
            choices: [
              { label: 'Pack extra wagon axles and rope', to: 'river_check' },
              { label: 'Pack extra dried beans and flour', to: 'prairie_trade' },
            ],
          },
          {
            id: 'river_check',
            title: 'The Platte River Crossing',
            text: 'Heavy rain has raised the river. A ferryman shares a crossing puzzle before lending his cable line.',
            puzzle: {
              prompt: 'Each wagon carries 600 pounds and the raft holds 1,800 pounds at once. How many wagons can cross on one raft trip?',
              choices: ['2 wagons', '3 wagons', '4 wagons'],
              answer: '3 wagons',
              hints: ['Divide 1,800 by 600.', '600 + 600 + 600 = 1,800.'],
            },
            reward: { id: 'cable_pass', name: 'Ferry Pass', text: 'Your sturdy rope and math check earned a steady cable crossing.' },
            choices: [
              { label: 'Cross the river and continue toward Fort Laramie', to: 'fort_ending', requires: ['cable_pass'] },
            ],
          },
          {
            id: 'prairie_trade',
            title: 'Prairie Trading Post',
            text: 'Another wagon family broke a wheel spoke and gladly trades a detailed map of mountain water springs for a share of your dried beans.',
            reward: { id: 'spring_map', name: 'Water Spring Map', text: 'Marks three fresh creeks along the ridge trail.' },
            choices: [
              { label: 'Follow the ridge trail to Fort Laramie', to: 'ridge_ending' },
            ],
          },
          {
            id: 'fort_ending',
            title: 'Arrival at Fort Laramie (River Route)',
            text: 'Your wagon rolls into Fort Laramie with dry supplies and intact wheels. Fellow travelers note how careful planning kept everyone moving steadily.',
            ending: true,
          },
          {
            id: 'ridge_ending',
            title: 'Arrival at Fort Laramie (Ridge Route)',
            text: 'Using the traded water map, your group stayed hydrated across the dry plains and reached Fort Laramie two days ahead of schedule.',
            ending: true,
          },
        ],
      },
    },
    {
      id: 'sample_escape_room',
      name: 'Water Cycle Lab Escape Room',
      kind: 'adventure',
      summary: 'Connected investigation room with two lab areas, clues, graduated hints, a control puzzle, and a locked exit.',
      artifact: {
        kind: 'escape_room',
        title: 'Water Cycle Lab Escape Room',
        mission: 'The weather station door latch reset after a power blink. Inspect the instruments in both lab areas to gather clues and unlock the exit panel.',
        debrief: 'You connected evaporation, condensation, and precipitation evidence to restore the weather station panel.',
        exitNodeId: 'exit_door',
        areas: [
          { id: 'wet_bench', name: 'Lab Bench' },
          { id: 'wall_panel', name: 'Control Wall' },
        ],
        nodes: [
          {
            id: 'beaker_note',
            areaId: 'wet_bench',
            type: 'inspect',
            name: 'Warm Beaker Log',
            description: 'A glass beaker sits under a warm lamp. The water level dropped by 20 mL over two hours.',
            instruction: 'Record what process changed liquid water into invisible water vapor.',
            requires: [],
            hints: ['Heat causes liquid water to rise as vapor.'],
            reward: { id: 'evap_clue', kind: 'evidence', name: 'Evaporation Note', text: 'Warmth turns liquid water into water vapor.' },
          },
          {
            id: 'cold_lid',
            areaId: 'wet_bench',
            type: 'configure',
            name: 'Cooling Lid Gauge',
            description: 'Water droplets have formed on the underside of a chilled metal lid above the beaker.',
            instruction: 'Set the Weather Dial to the phase change forming droplets on the cool lid.',
            requires: ['evap_clue'],
            hints: ['Water vapor cools down into tiny liquid droplets.', 'Clouds form by this same process.'],
            controls: [
              { label: 'Select the process forming droplets on the cool lid:', options: ['Condensation', 'Runoff', 'Freezing'], correctIndex: 0 },
            ],
            reward: { id: 'cond_clue', kind: 'evidence', name: 'Condensation Dial', text: 'Cooling turns vapor back into liquid droplets.' },
          },
          {
            id: 'exit_door',
            areaId: 'wall_panel',
            type: 'unlock',
            name: 'Station Exit Panel',
            description: 'The exit panel asks for the three-step water cycle code using your lab evidence.',
            instruction: 'Enter the 3-step sequence number code (1=Precipitation, 2=Evaporation, 3=Condensation) in order from sun warming to rain falling.',
            requires: ['evap_clue', 'cond_clue'],
            hints: ['Start with sun warming liquid water (2).', 'Next vapor cools into clouds (3), then falls as rain (1).'],
            answer: '2-3-1',
            reward: { id: 'door_open', kind: 'state', name: 'Station Unlocked', text: 'Exit panel restored.' },
          },
        ],
      },
    },
    {
      id: 'sample_dbq_writing',
      name: 'Industrial Mills DBQ & Frames',
      kind: 'writing',
      summary: 'Document-based writing activity with two primary source excerpts, sentence frames, word bank, and checklist.',
      artifact: {
        kind: 'dbq',
        title: 'Industrial Mills DBQ Response',
        aiGrader: 'enabled',
        prompt: 'Using both documents, explain one opportunity and one challenge experienced by young textile mill workers in the 1840s.',
        documents: [
          {
            id: 'docA',
            title: 'Document A: Mill Worker Letter (1844)',
            source: 'Lowell Offering Archive ' + DEMO_PROTO + 'archive.example.edu/lowell-1844',
            excerpt: 'I earn my own wages each month and attend evening lectures after work. I have saved enough to send books home to my younger brother.',
          },
          {
            id: 'docB',
            title: 'Document B: Factory Bell Schedule (1845)',
            source: 'Massachusetts Labor Hearing Transcript',
            excerpt: 'The waking bell rings at 4:30 in the morning. Loom rooms run twelve to thirteen hours a day with windows kept shut to prevent threads from snapping.',
          },
        ],
        wordBank: ['wages', 'independence', 'hours', 'conditions', 'evidence', 'however'],
        frames: [
          'According to Document A, one opportunity for mill workers was ___ because ___.',
          'However, Document B shows a major challenge: ___.',
          'Together, these sources show that mill life ___.',
        ],
        starters: [
          'In Document A, the worker describes...',
          'On the other hand, Document B reveals...',
        ],
        checklist: [
          'I cited both Document A and Document B.',
          'I described one opportunity and one challenge.',
          'I checked my sentences for clear transitions.',
        ],
      },
    },
    {
      id: 'sample_concept_sort',
      name: 'States of Matter Concept Sort',
      kind: 'concept_sort',
      summary: 'Main-app Concept Sort JSON with 3 categories, 6 cards, and external picture addresses converted to alt descriptions.',
      artifact: {
        kind: 'concept_sort',
        title: 'States of Matter Concept Sort',
        prompt: 'Sort each everyday example into Solid, Liquid, or Gas.',
        categories: [
          { id: 'solid', label: 'Solid', description: 'Keeps its own shape and volume' },
          { id: 'liquid', label: 'Liquid', description: 'Takes the shape of its container' },
          { id: 'gas', label: 'Gas', description: 'Spreads out to fill all available space' },
        ],
        items: [
          { id: 'm1', content: 'Ice cube', category: 'solid', image: DEMO_PROTO + 'cdn.example.org/ice.png', imageAlt: 'Clear frozen ice cube' },
          { id: 'm2', content: 'Wooden block', category: 'solid', detail: 'Hard rectangular toy block' },
          { id: 'm3', content: 'Orange juice', category: 'liquid', detail: 'Pours smoothly into a glass' },
          { id: 'm4', content: 'Rainwater', category: 'liquid', detail: 'Flows along a sidewalk' },
          { id: 'm5', content: 'Steam from a kettle', category: 'gas', detail: 'Rises and mixes into room air' },
          { id: 'm6', content: 'Helium in a balloon', category: 'gas', detail: 'Fills the inside of the balloon' },
        ],
      },
    },
    {
      id: 'sample_anchor_chart',
      name: 'Equivalent Fractions Anchor Chart',
      kind: 'anchor_chart',
      summary: 'Visual study guide poster with essential question, 3 structured reference cards, worked examples, and quick self-check.',
      artifact: {
        kind: 'anchor_chart',
        title: 'Equivalent Fractions Study Guide',
        essentialQuestion: 'How can two fractions with different numbers represent the exact same part of a whole?',
        sections: [
          {
            heading: 'Multiply Top and Bottom by the Same Number',
            summary: 'Multiplying both the numerator and denominator by the same nonzero whole number creates an equivalent fraction.',
            bullets: ['The size of each piece gets smaller, while the number of shaded pieces grows.', 'Because you multiply by n/n = 1, the total value stays unchanged.'],
            example: '1/2 x 3/3 = 3/6 (same half of the whole)',
            takeaway: 'Whatever you multiply the denominator by, multiply the numerator by too.',
          },
          {
            heading: 'Simplify by Dividing by a Common Factor',
            summary: 'Dividing numerator and denominator by a shared factor writes the same value in simpler form.',
            bullets: ['List factors shared by both top and bottom.', 'Divide both by their greatest common factor (GCF).'],
            example: '6/8 divided by 2/2 = 3/4',
            takeaway: 'Dividing top and bottom by the same factor keeps the fraction equal.',
          },
          {
            heading: 'Check Equivalence on a Number Line',
            summary: 'Equivalent fractions land at the exact same distance from 0 on a 0-to-1 number line.',
            bullets: ['Partition one bar into halves and another bar of equal length into fourths.', '2/4 lines up directly below 1/2.'],
            example: '1/2 = 2/4 = 4/8 all sit at the midpoint between 0 and 1.',
            takeaway: 'Same point on the number line means equal value.',
          },
        ],
        selfCheck: [
          {
            prompt: 'Which fraction is equivalent to 2/3?',
            choices: ['4/6', '3/4', '2/6', '4/9'],
            correctIndex: 0,
            explanation: '2/3 multiplied by 2/2 equals 4/6.',
          },
          {
            prompt: 'What is 6/9 in simplest form?',
            choices: ['1/3', '2/3', '3/4'],
            correctIndex: 1,
            explanation: 'Divide both 6 and 9 by their common factor 3 to get 2/3.',
          },
        ],
      },
    },
    {
      id: 'sample_allopack',
      name: 'Weather vs. Climate AlloPack Bundle',
      kind: 'concept_sort',
      summary: 'Multi-resource .allopack.json bundle containing a Concept Sort, Quiz, and Anchor Chart so you can pick any resource to compile.',
      artifact: {
        allopack: { format: 'alloflow-pack', schemaVersion: 1 },
        sourceTopic: 'Weather vs. Climate',
        history: [
          {
            type: 'concept-sort',
            title: 'Weather or Climate Sort',
            data: {
              instructions: 'Sort each report into daily Weather or long-term Climate.',
              categories: [
                { id: 'weather', label: 'Weather (Short-Term)' },
                { id: 'climate', label: 'Climate (Long-Term Pattern)' },
              ],
              items: [
                { id: 'wc-1', content: 'A thunderstorm dropped 2 inches of rain this afternoon.', categoryId: 'weather' },
                { id: 'wc-2', content: 'Phoenix averages over 300 sunny days each year.', categoryId: 'climate' },
                { id: 'wc-3', content: 'Frost formed on the grass before sunrise today.', categoryId: 'weather' },
                { id: 'wc-4', content: 'The Pacific Northwest has cool, wet winters across decades.', categoryId: 'climate' },
              ],
            },
          },
          {
            type: 'quiz',
            title: 'Weather vs. Climate Check',
            data: {
              title: 'Weather vs. Climate Check',
              questions: [
                {
                  id: 'wcq1',
                  question: 'Which statement describes climate rather than weather?',
                  options: [
                    'Wind gusts reached 25 mph at noon today.',
                    'Winters in northern Minnesota average below freezing for thirty years.',
                    'Light snow is falling outside right now.',
                  ],
                  correctIndex: 1,
                  explanation: 'Climate describes long-term patterns measured over decades.',
                },
                {
                  id: 'wcq2',
                  question: 'What tool measures air temperature for a daily weather report?',
                  options: ['Thermometer', 'Compass', 'Seismograph'],
                  correctIndex: 0,
                  explanation: 'A thermometer measures temperature.',
                },
              ],
            },
          },
          {
            type: 'anchor-chart',
            title: 'Weather vs. Climate Reference',
            data: {
              title: 'Weather vs. Climate Reference',
              sections: [
                { label: 'Weather', bullets: ['Happens right now or over a few days.', 'Changes quickly from hour to hour.'] },
                { label: 'Climate', bullets: ['Average pattern over 30 or more years.', 'Helps predict typical seasons in a region.'] },
              ],
            },
          },
        ],
      },
    },
    {
      id: 'sample_test_prep',
      name: 'Foundations Test Prep Item Bank',
      kind: 'quiz',
      summary: 'Multi-domain Test Prep question bank with domain picker, answerIndex keys, rationales, and stripped reference links.',
      artifact: {
        schemaVersion: 1,
        id: 'sample-foundations-prep',
        title: 'Foundations Practice Bank',
        shortTitle: 'Foundations Practice',
        officialBlueprintUrl: DEMO_PROTO + 'blueprint.example.org/foundations',
        domains: [
          { id: 'reading', label: 'Domain 1: Reading & Evidence', shortLabel: 'Reading' },
          { id: 'math', label: 'Domain 2: Quantitative Reasoning', shortLabel: 'Math' },
        ],
        items: [
          {
            id: 'tp-r1',
            type: 'single-choice',
            domainId: 'reading',
            prompt: 'Which revision corrects the comma splice: "The bell rang, students opened their notebooks."?',
            choices: [
              'The bell rang, and, students opened their notebooks.',
              'The bell rang; students opened their notebooks.',
              'The bell rang students opened their notebooks.',
              'The bell rang: and students opened their notebooks.',
            ],
            answerIndex: 1,
            rationale: 'A semicolon cleanly joins two closely related independent clauses.',
          },
          {
            id: 'tp-r2',
            type: 'single-choice',
            domainId: 'reading',
            prompt: 'In an argument essay, what makes a piece of evidence most relevant?',
            choices: [
              'It directly supports the specific claim being made.',
              'It uses the longest quotation available.',
              'It repeats the title of the passage.',
              'It avoids mentioning any data or examples.',
            ],
            answerIndex: 0,
            rationale: 'Relevant evidence connects logically to the writer claim.',
          },
          {
            id: 'tp-m1',
            type: 'single-choice',
            domainId: 'math',
            prompt: 'If 3x + 4 = 19, what is the value of x?',
            choices: ['3', '5', '6', '15'],
            answerIndex: 1,
            rationale: 'Subtract 4 from both sides to get 3x = 15, then divide by 3 to get x = 5.',
          },
          {
            id: 'tp-m2',
            type: 'single-choice',
            domainId: 'math',
            prompt: 'A trail is 2.4 miles long. If a hiker walks 3/4 of the trail, how many miles did they walk?',
            choices: ['1.2 miles', '1.6 miles', '1.8 miles', '2.0 miles'],
            answerIndex: 2,
            rationale: 'One quarter of 2.4 is 0.6, and three quarters is 3 x 0.6 = 1.8 miles.',
          },
        ],
      },
    },
    {
      id: 'sample_math_set',
      name: 'Fractions, Powers & Equations Math Set',
      kind: 'math_set',
      summary: 'Formatted LaTeX math problem set with progressive step-by-step worked solutions, math helper keypad, and equivalent answer grading.',
      artifact: {
        kind: 'math_set',
        title: 'Fractions, Powers & Equations Practice',
        sections: [
          {
            title: 'Part 1: Rational Operations',
            problems: [
              {
                id: 'ms1',
                question: 'Compute $\\frac{1}{2} + \\frac{1}{4}$ and write the sum as a fraction or decimal.',
                answer: '3/4',
                acceptableAnswers: ['3/4', '0.75'],
                steps: [
                  { expression: '\\frac{1}{2} = \\frac{2}{4}', explanation: 'Rewrite one half with a common denominator of 4.' },
                  { expression: '\\frac{2}{4} + \\frac{1}{4} = \\frac{3}{4}', explanation: 'Add the numerators and keep the denominator 4.' },
                ],
                hint: 'Find a common denominator for 2 and 4 first.',
              },
            ],
          },
          {
            title: 'Part 2: Equations & Exponents',
            problems: [
              {
                id: 'ms2',
                question: 'Solve for $x$: $2x + 5 = 17$',
                answer: '6',
                steps: [
                  { expression: '2x = 17 - 5', explanation: 'Subtract 5 from both sides.' },
                  { expression: '2x = 12', explanation: 'Simplify the right side.' },
                  { expression: 'x = 6', explanation: 'Divide both sides by 2.' },
                ],
                hint: 'Undo + 5 first, then divide by 2.',
              },
              {
                id: 'ms3',
                question: 'Simplify $x \\times x$ using an exponent.',
                answer: 'x^2',
                steps: [
                  { expression: 'x \\times x = x^{2}', explanation: 'Multiplying a base by itself gives an exponent of 2.' },
                ],
              },
            ],
          },
        ],
      },
    },
  ];

  function samples() {
    return SAMPLES.map(function (s) {
      return {
        id: s.id,
        name: s.name,
        kind: s.kind,
        summary: s.summary,
        artifact: JSON.parse(JSON.stringify(s.artifact)),
      };
    });
  }

  function sampleById(id) {
    var want = str(id);
    for (var i = 0; i < SAMPLES.length; i++) {
      if (SAMPLES[i].id === want) return samples()[i];
    }
    return samples()[0];
  }

  function withManifest(html, extra) {
    var openTag = '<script type="application/json" id="packet-manifest">';
    var at = String(html || '').indexOf(openTag);
    if (at < 0) return html;
    var from = at + openTag.length;
    var to = html.indexOf('</script>', from);
    if (to < 0) return html;
    var manifest;
    try {
      manifest = JSON.parse(html.slice(from, to), function (k, v) { return UNSAFE_KEYS[k] ? undefined : v; });
    } catch (_) { return html; }
    if (!isObj(manifest)) return html;
    Object.keys(extra || {}).forEach(function (k) {
      if (extra[k] === undefined) delete manifest[k];
      else manifest[k] = extra[k];
    });
    return html.slice(0, from) + safeJson(manifest) + html.slice(to);
  }

  function codeName(html) {
    var openTag = '<script type="application/json" id="packet-manifest">';
    var at = String(html || '').indexOf(openTag);
    if (at < 0) return '';
    var from = at + openTag.length;
    var to = String(html).indexOf('</script>', from);
    if (to < 0) return '';
    try {
      var m = JSON.parse(String(html).slice(from, to), function (k, v) { return UNSAFE_KEYS[k] ? undefined : v; });
      return isObj(m) && typeof m.learner === 'string' ? m.learner.trim().slice(0, 60) : '';
    } catch (_) { return ''; }
  }

  function withCodeName(html, learner) {
    var clean = str(learner, 60);
    return withManifest(html, { learner: clean || undefined });
  }

  function hasPlaceholderAnswers(d, kind) {
    if (kind === 'quiz' && Array.isArray(d.questions)) {
      return d.questions.some(function (q) {
        if (!isObj(q)) return false;
        var hasIdx = Number.isInteger(q.correctIndex) || (typeof q.correctAnswer === 'number' && Number.isInteger(q.correctAnswer));
        if (hasIdx) return false;
        var a = str(q.answer != null ? q.answer : q.correctAnswer, 20);
        return a === '?';
      });
    }
    if (kind === 'math_set') {
      var checkList = function (arr) {
        return Array.isArray(arr) && arr.some(function (q) {
          if (!isObj(q)) return false;
          var hasIdx = Number.isInteger(q.correctIndex) || Number.isInteger(q.answerIndex);
          if (hasIdx) return false;
          var a = str(q.answer != null ? q.answer : q.correctAnswer, 20);
          return a === '?';
        });
      };
      if (checkList(d.problems) || checkList(d.questions)) return true;
      if (Array.isArray(d.sections) && d.sections.some(function (s) { return isObj(s) && (checkList(s.problems) || checkList(s.questions)); })) return true;
      return false;
    }
    if (kind === 'cloze') {
      if (/\[\[\s*\?\s*\]\]|\{\{\s*\?\s*\}\}/.test(str(d.passage || d.text || d.body))) return true;
      if (Array.isArray(d.blanks)) {
        return d.blanks.some(function (b) {
          var a = str(typeof b === 'string' ? b : (isObj(b) ? (b.answer || b.word || b.term) : ''), 20);
          return a === '?';
        });
      }
    }
    if (kind === 'concept_sort') {
      var list = Array.isArray(d.cards) ? d.cards : Array.isArray(d.items) ? d.items : [];
      return list.some(function (it) {
        if (!isObj(it)) return false;
        return str(it.category || it.categoryId || it.bucket || it.correctCategory || it.group, 20) === '?';
      });
    }
    if (kind === 'timeline') {
      if (str(d.order, 20) === '?' || d.needsReorder === true) return true;
      var stList = Array.isArray(d.steps) ? d.steps : Array.isArray(d.events) ? d.events : [];
      return stList.some(function (s) { return isObj(s) && str(s.order, 20) === '?'; });
    }
    return false;
  }

  function inspectSingleObject(rawObj, forcedKind, stripReport) {
    var d = unwrapPayload(rawObj);
    var kind = forcedKind && SUPPORTED_KINDS.indexOf(forcedKind) >= 0 ? forcedKind : detectActivityKind(d);
    if (!kind) {
      return {
        ok: false,
        error: 'Could not recognize the activity type. Include questions, blanks, categories+cards, events, frames/documents, scenes/nodes, or sections.',
        stripReport: stripReport,
      };
    }
    var title = extractTitle(d, 'Offline Activity');
    if (hasPlaceholderAnswers(d, kind)) {
      return {
        ok: false,
        kind: kind,
        title: title,
        error: 'Replace every "?" placeholder answer or category from the reopened Check file before compiling.',
        stripReport: stripReport,
      };
    }
    var images = {};
    var items = [];
    if (kind === 'quiz') items = normalizeQuiz(d, images);
    else if (kind === 'math_set') items = normalizeMathSet(d, images);
    else if (kind === 'cloze') items = normalizeCloze(d);
    else if (kind === 'concept_sort') items = normalizeConceptSort(d);
    else if (kind === 'timeline') items = normalizeTimeline(d);
    else if (kind === 'writing') items = normalizeWriting(d);
    else if (kind === 'adventure') items = normalizeAdventure(d);
    else if (kind === 'anchor_chart') items = normalizeAnchorChart(d);

    if (!items.length) {
      return {
        ok: false,
        kind: kind,
        title: title,
        error: 'Detected ' + kind.replace(/_/g, ' ') + ', but no valid items could be compiled from the JSON.',
        stripReport: stripReport,
      };
    }

    var unitCount = items.length;
    if (kind === 'cloze') unitCount = items[0].blanks.length;
    else if (kind === 'concept_sort') unitCount = items[0].cards.length;
    else if (kind === 'timeline') unitCount = items[0].steps.length;
    else if (kind === 'adventure') unitCount = items[0].scenes.length;
    else if (kind === 'anchor_chart') unitCount = items[0].sections.length;

    return {
      ok: true,
      kind: kind,
      title: title,
      checkCapable: !!CHECK_CAPABLE[kind],
      items: items,
      images: images,
      unitCount: unitCount,
      sanitized: rawObj,
      selectedArtifact: rawObj,
      stripReport: stripReport,
    };
  }

  function inspectBundle(rawInput) {
    var san = sanitizeArtifact(rawInput);
    if (!san.ok) return { ok: false, isBundle: false, error: san.error, stripReport: san.stripReport };
    var obj = san.artifact;
    if (isAlloPackBundle(obj)) {
      var packTitle = str(obj.sourceTopic || (isObj(obj.allopack) && obj.allopack.title) || obj.title || 'AlloPack Bundle', 80);
      var resources = [];
      for (var i = 0; i < obj.history.length; i++) {
        var entry = obj.history[i];
        var extracted = extractPackEntry(entry, packTitle);
        if (!extracted) continue;
        var res = inspectSingleObject(extracted, '', san.stripReport);
        if (!res.ok) continue;
        resources.push({
          index: resources.length,
          historyIndex: i,
          sourceType: str(entry.type || res.kind, 40),
          kind: res.kind,
          title: res.title,
          unitCount: res.unitCount,
          checkCapable: res.checkCapable,
          artifact: extracted,
        });
      }
      return {
        ok: resources.length > 0,
        isBundle: true,
        bundleKind: 'allopack',
        packTitle: packTitle,
        totalHistory: obj.history.length,
        resources: resources,
        error: resources.length ? '' : 'This AlloPack has no compilable text or activity resources.',
        stripReport: san.stripReport,
      };
    }
    if (isTestPrepBank(obj)) {
      var bankTitle = str(obj.shortTitle || obj.title || 'Practice Question Bank', 80);
      var domains = listTestPrepDomains(obj);
      return {
        ok: true,
        isBundle: true,
        bundleKind: 'test_prep',
        packTitle: bankTitle,
        totalItems: obj.items.length,
        domains: domains,
        stripReport: san.stripReport,
      };
    }
    return { ok: true, isBundle: false, stripReport: san.stripReport };
  }

  // ---------------------------------------------------------------------------
  // Inspect / Dry-Run Compile (for live Step 2 Strip Report preview!)
  // ---------------------------------------------------------------------------
  function inspectArtifact(rawInput, forcedKind, opts) {
    var san = sanitizeArtifact(rawInput);
    if (!san.ok) return { ok: false, error: san.error, stripReport: san.stripReport };
    var o = isObj(opts) ? opts : {};
    var obj = san.artifact;

    if (isAlloPackBundle(obj)) {
      var packTitle = str(obj.sourceTopic || (isObj(obj.allopack) && obj.allopack.title) || obj.title || 'AlloPack Bundle', 80);
      var resources = [];
      for (var i = 0; i < obj.history.length; i++) {
        var entry = obj.history[i];
        var extracted = extractPackEntry(entry, packTitle);
        if (!extracted) continue;
        var probe = inspectSingleObject(extracted, '', san.stripReport);
        if (!probe.ok) continue;
        resources.push({
          index: resources.length,
          historyIndex: i,
          sourceType: str(entry.type || probe.kind, 40),
          kind: probe.kind,
          title: probe.title,
          unitCount: probe.unitCount,
          checkCapable: probe.checkCapable,
          artifact: extracted,
        });
      }
      if (!resources.length) {
        return {
          ok: false,
          error: 'This AlloPack bundle does not contain a compilable activity resource.',
          stripReport: san.stripReport,
        };
      }
      var selIdx = Number.isInteger(o.resourceIndex) && o.resourceIndex >= 0 && o.resourceIndex < resources.length ? o.resourceIndex : 0;
      var chosenRes = resources[selIdx];
      var out = inspectSingleObject(chosenRes.artifact, forcedKind, san.stripReport);
      out.sanitized = obj;
      out.selectedArtifact = chosenRes.artifact;
      out.bundle = {
        bundleKind: 'allopack',
        packTitle: packTitle,
        totalHistory: obj.history.length,
        selectedIndex: selIdx,
        resources: resources.map(function (r) {
          return {
            index: r.index,
            historyIndex: r.historyIndex,
            sourceType: r.sourceType,
            kind: r.kind,
            title: r.title,
            unitCount: r.unitCount,
            checkCapable: r.checkCapable,
          };
        }),
      };
      return out;
    }

    if (isTestPrepBank(obj)) {
      var bankTitle = str(obj.shortTitle || obj.title || 'Practice Question Bank', 80);
      var domains = listTestPrepDomains(obj);
      var selDomain = str(o.domainId || 'all', 80) || 'all';
      var maxItems = Math.max(1, Math.min(30, Number(o.maxItems) || 20));
      var slice = buildTestPrepSlice(obj, selDomain, maxItems);
      var tpOut = inspectSingleObject(slice, forcedKind, san.stripReport);
      tpOut.sanitized = obj;
      tpOut.selectedArtifact = slice;
      tpOut.bundle = {
        bundleKind: 'test_prep',
        packTitle: bankTitle,
        totalItems: obj.items.length,
        selectedDomain: selDomain,
        maxItems: maxItems,
        domains: domains,
      };
      return tpOut;
    }

    return inspectSingleObject(obj, forcedKind, san.stripReport);
  }

  function stripPracticeScaffoldsForCheck(items) {
    if (!Array.isArray(items)) return [];
    return items.map(function (it) {
      if (!isObj(it)) return it;
      var copy = Object.assign({}, it);
      delete copy.hint;
      delete copy.hints;
      delete copy.workedExample;
      delete copy.worked_example;
      delete copy.explanation;
      delete copy.realWorld;
      if (copy.questionKind && Array.isArray(copy.steps)) {
        delete copy.steps;
      }
      if (Array.isArray(copy.blanks)) {
        copy.blanks = copy.blanks.map(function (b) {
          if (!isObj(b)) return b;
          var bc = Object.assign({}, b);
          delete bc.hint;
          delete bc.hints;
          return bc;
        });
      }
      if (Array.isArray(copy.categories)) {
        copy.categories = copy.categories.map(function (c) {
          if (!isObj(c)) return c;
          var cc = Object.assign({}, c);
          cc.description = '';
          delete cc.hint;
          return cc;
        });
      }
      if (Array.isArray(copy.cards)) {
        copy.cards = copy.cards.map(function (card) {
          if (!isObj(card)) return card;
          var kc = Object.assign({}, card);
          delete kc.detail;
          delete kc.hint;
          return kc;
        });
      }
      if (Array.isArray(copy.steps)) {
        copy.steps = copy.steps.map(function (st, si) {
          if (!isObj(st)) return st;
          var sc = Object.assign({}, st);
          if (sc.checkText) {
            sc.text = sc.checkText;
          } else if (sc.dateLabel && typeof sc.text === 'string' && sc.text.indexOf(sc.dateLabel) === 0) {
            var stripped = sc.text.slice(sc.dateLabel.length).replace(/^\s*[:\-–—]\s*/, '').trim();
            if (stripped) sc.text = stripped;
          }
          if (typeof sc.checkLabel === 'string') {
            sc.label = sc.checkLabel;
          } else if (sc.dateLabel && sc.label === sc.dateLabel) {
            sc.label = '';
          }
          if (sc.dateLabel && sc.label === sc.dateLabel) {
            sc.label = '';
          }
          delete sc.dateLabel;
          delete sc.checkText;
          delete sc.checkLabel;
          return sc;
        });
      }
      return copy;
    });
  }

  function cleanPracticeTimelineHelpers(items) {
    if (!Array.isArray(items)) return [];
    return items.map(function (it) {
      if (!isObj(it) || !Array.isArray(it.steps)) return it;
      var copy = Object.assign({}, it);
      copy.steps = copy.steps.map(function (st) {
        if (!isObj(st)) return st;
        var sc = Object.assign({}, st);
        delete sc.dateLabel;
        delete sc.checkText;
        delete sc.checkLabel;
        return sc;
      });
      return copy;
    });
  }

  // ---------------------------------------------------------------------------
  // Compile Main-App Artifact -> Verifiable connect-src 'none' Packet HTML
  // ---------------------------------------------------------------------------
  function compileActivityPacket(options) {
    var o = options || {};
    var loader = o.loader || (root && root.AlloWordSoundsTakeHome);
    if (!loader || typeof loader.buildHtml !== 'function') {
      throw new Error('compileActivityPacket needs loader (AlloWordSoundsTakeHome)');
    }
    var inspected = inspectArtifact(o.artifact, o.kind, {
      resourceIndex: o.resourceIndex,
      domainId: o.domainId,
      maxItems: o.maxItems,
    });
    if (!inspected.ok) {
      throw new Error(inspected.error || 'Could not compile this activity JSON.');
    }

    var kind = inspected.kind;
    var title = str(o.title || inspected.title, 80) || 'Offline Activity';
    var isProbe = (o.mode === 'probe' || o.mode === 'check') && !!CHECK_CAPABLE[kind];
    var compiledItems = isProbe ? stripPracticeScaffoldsForCheck(inspected.items) : cleanPracticeTimelineHelpers(inspected.items);
    var homeLanguages = Array.isArray(o.homeLanguages) && o.homeLanguages.length ? o.homeLanguages.slice() : undefined;
    var bilingualGlossary = isObj(o.bilingualGlossary) && Object.keys(o.bilingualGlossary).length ? o.bilingualGlossary : undefined;
    var qrKey = str(o.qrPublicKey).trim() || undefined;
    var learner = str(o.learner, 60) || undefined;
    var teacherCode = isProbe && str(o.teacherCode).trim() ? str(o.teacherCode).trim() : undefined;

    var html = '';
    var lesson = null;
    var targetActivity = '';

    // Kinds c/d/e compile directly through AlloPacketChoice (concept_sort, sequence_order, tiered_writing)!
    if (kind === 'concept_sort' || kind === 'timeline' || kind === 'writing') {
      var choiceMod = o.choiceBuilder || (root && root.AlloPacketChoice);
      var adaptersMod = o.choiceAdapters || (root && root.AlloPacketSortWriteAdapters);
      if (!choiceMod || typeof choiceMod.buildChoicePacket !== 'function') {
        throw new Error('Compiling ' + kind + ' requires AlloPacketChoice.');
      }
      targetActivity = kind === 'concept_sort' ? 'concept_sort' : kind === 'timeline' ? 'sequence_order' : 'tiered_writing';
      var builtChoice = choiceMod.buildChoicePacket({
        activity: targetActivity,
        mode: isProbe ? 'probe' : 'practice',
        title: title,
        items: compiledItems,
        form: o.form || 'Form A',
        timeLimitS: isProbe && Number(o.timeLimitS) > 0 ? Math.round(Number(o.timeLimitS)) : null,
        teacherCode: teacherCode,
        homeLanguages: homeLanguages,
        bilingualGlossary: isProbe ? undefined : bilingualGlossary,
        stationMode: !!o.stationMode,
        readAloud: o.readAloud,
        allowReadAloudInCheck: o.allowReadAloudInCheck,
        qrPublicKey: qrKey,
        learner: learner,
        loader: loader,
        adapters: adaptersMod,
        qrCrypto: o.qrCrypto,
        stationBilingual: o.stationBilingual,
      });
      html = builtChoice.html;
      lesson = builtChoice.lesson;
    } else {
      targetActivity = kind === 'quiz' ? 'compiled_quiz'
        : kind === 'math_set' ? 'compiled_math'
        : kind === 'cloze' ? 'compiled_cloze'
        : kind === 'adventure' ? 'branching_adventure'
        : 'anchor_study';

      var sig = fnv1a(JSON.stringify({ title: title, kind: kind, mode: isProbe ? 'probe' : 'practice', items: compiledItems }));
      lesson = {
        schema: 'alloflow-take-home-lesson/v2',
        player: 'alloflow-word-sounds-take-home/2',
        lessonId: 'cmp-' + slug(title, 28) + '-' + sig.slice(0, 6),
        revision: 'cmp-v1-' + sig,
        title: title,
        language: 'en',
        mode: isProbe ? 'probe' : 'practice',
        activityTitles: {},
        images: Object.keys(inspected.images).length ? inspected.images : undefined,
        blocks: [{ activity: targetActivity, items: compiledItems }],
      };
      lesson.activityTitles[targetActivity] = ADAPTERS[targetActivity].title;
      var readAloudOn = isProbe ? (o.readAloud === true || o.allowReadAloudInCheck === true) : (o.readAloud !== false);
      if (isProbe) {
        lesson.form = str(o.form || 'Form A', 40);
        lesson.timeLimitS = Number(o.timeLimitS) > 0 ? Math.round(Number(o.timeLimitS)) : null;
        lesson.check = {
          measure: targetActivity,
          scoreUnit: 'items_correct',
          allowSkip: true,
          scoringVersion: 1,
          formVersion: 1,
        };
        if (readAloudOn) lesson.check.readAloudAccommodation = true;
      }

      var labels = {};
      if (kind === 'adventure') {
        labels.item_of = '{activity}';
        labels.done_practice = 'Adventure completed (not scored).';
      } else if (kind === 'anchor_chart') {
        labels.item_of = '{activity}';
        labels.done_practice = 'Study guide reviewed (not scored).';
      }

      var effAdapters = readAloudOn ? wrapCompiledAdapters(ADAPTERS) : Object.assign({}, ADAPTERS);
      var mrMod = o.mathRender === false ? null : mathRender(o.mathRender);
      var primaryLang = (homeLanguages && homeLanguages[0]) ? String(homeLanguages[0]).trim().toLowerCase().split('-')[0] : 'en';
      var itemsHaveMath = !!(mrMod && typeof mrMod.hasMathNotation === 'function' && compiledItems.some(function (it) {
        if (!it) return false;
        if (mrMod.hasMathNotation(it.prompt || '') || mrMod.hasMathNotation(it.expression || '') || mrMod.hasMathNotation(it.answer || '')) return true;
        return Array.isArray(it.choices) && it.choices.some(function (c) { return mrMod.hasMathNotation(c || ''); });
      }));
      var shouldEmbedMr = !!(mrMod && typeof mrMod.embedSource === 'function' && (kind === 'math_set' || (kind === 'quiz' && itemsHaveMath)));
      if (shouldEmbedMr && effAdapters[targetActivity] && typeof effAdapters[targetActivity].render === 'function') {
        var sbMod = o.stationBilingual || (root && root.AlloPacketStationBilingual);
        var spokenOps = null;
        if (primaryLang && primaryLang !== 'en' && sbMod && typeof sbMod.getMathSpokenOperators === 'function') {
          try { spokenOps = sbMod.getMathSpokenOperators(primaryLang); } catch (_) { spokenOps = null; }
        }
        var mrEmbedCode = mrMod.embedSource({ varName: 'MR', ops: spokenOps });
        var origTargetRender = effAdapters[targetActivity].render;
        var mrWrappedRender = function (item, ctx) { return origTargetRender(item, ctx); };
        var langStmt = 'window.__afMathLang=' + JSON.stringify(primaryLang || 'en') + ';';
        var mrWrappedSrc = 'function(item,ctx){if(typeof window!=="undefined"&&!window.AlloPacketMathRender){' + mrEmbedCode + 'window.AlloPacketMathRender=MR;' + langStmt + '}else if(typeof window!=="undefined"){' + langStmt + '}return (' + origTargetRender.toString() + ')(item,ctx);}';
        mrWrappedRender.toString = function () { return mrWrappedSrc; };
        effAdapters = Object.assign({}, effAdapters);
        effAdapters[targetActivity] = Object.assign({}, effAdapters[targetActivity], { render: mrWrappedRender });
      }
      var mathCssExtra = (shouldEmbedMr && mrMod && typeof mrMod.MATH_RENDER_CSS === 'string') ? ('\n' + mrMod.MATH_RENDER_CSS) : '';
      var buildOpts = {
        extraAdapters: isProbe ? undefined : effAdapters,
        adapters: isProbe ? effAdapters : undefined,
        core: isProbe ? { soundAnswerMatches: function () { return false; } } : undefined,
        extraCss: EXTRA_CSS + mathCssExtra + (readAloudOn ? ('\n' + COMPILER_READ_ALOUD_CSS) : ''),
        labels: Object.keys(labels).length ? labels : undefined,
        teacherCode: teacherCode,
        stationMode: !!o.stationMode,
        qrPublicKey: qrKey,
        qrCrypto: o.qrCrypto,
        stationBilingual: o.stationBilingual,
        readAloud: readAloudOn || undefined,
        readAloudAccommodation: (isProbe && readAloudOn) || undefined,
      };
      if (homeLanguages) buildOpts.homeLanguages = homeLanguages;
      if (bilingualGlossary && !isProbe) buildOpts.bilingualGlossary = bilingualGlossary;

      html = loader.buildHtml(lesson, buildOpts);
      if (learner) html = withCodeName(html, learner);
    }

    var compiledMeta = {
      version: VERSION,
      sourceKind: kind,
      targetActivity: targetActivity,
      mode: isProbe ? 'check' : 'practice',
      unitCount: inspected.unitCount,
      stripped: {
        promptFields: inspected.stripReport.promptFieldsStripped.length,
        urls: inspected.stripReport.urlsStripped,
        externalImages: inspected.stripReport.externalImagesConverted,
        emails: inspected.stripReport.emailsStripped,
        htmlTags: inspected.stripReport.htmlTagsStripped,
      },
    };
    if (!isProbe) compiledMeta.sourceArtifact = inspected.selectedArtifact || inspected.sanitized;

    html = withManifest(html, {
      compiled: compiledMeta,
      builder: {
        name: 'AlloFlow Offline Activity Compiler',
        ai: 'none',
        words: inspected.unitCount,
        items: inspected.items.length,
      },
    });

    var block = /<script type="application\/json" id="packet-manifest">([\s\S]*?)<\/script>/.exec(html);
    var manifest = null;
    try { manifest = block ? JSON.parse(block[1], function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; }) : null; } catch (_) { manifest = null; }
    var sha = typeof loader.sha256 === 'function' ? loader.sha256(html).hex : '';

    return {
      html: html,
      manifest: manifest,
      sha256: sha,
      lesson: lesson,
      kind: kind,
      targetActivity: targetActivity,
      mode: isProbe ? 'probe' : 'practice',
      unitCount: inspected.unitCount,
      stripReport: inspected.stripReport,
    };
  }

  // ---------------------------------------------------------------------------
  // Reopen an existing compiled offline .html packet
  // ---------------------------------------------------------------------------
  function readCompiledPacket(html, verifyCore) {
    var vc = verifyCore || (root && root.AlloPacketVerify);
    if (!vc || typeof vc.readParts !== 'function') {
      return { ok: false, error: 'Packet reader is unavailable.' };
    }
    var parts = vc.readParts(html);
    if (!parts || !parts.ok || !isObj(parts.lesson)) {
      return { ok: false, error: 'This file is not an AlloFlow offline packet.' };
    }
    var lesson = parts.lesson;
    var manifest = isObj(parts.manifest) ? parts.manifest : {};
    var meta = isObj(manifest.compiled) ? manifest.compiled : null;
    if (!meta || !meta.sourceKind) {
      return { ok: false, error: 'This packet was not created by the Activity Compiler.' };
    }
    var homeLangs = (lesson.bilingual && Array.isArray(lesson.bilingual.codes) && lesson.bilingual.codes.length)
      ? lesson.bilingual.codes.slice() : [];
    var mode = lesson.mode === 'probe' || meta.mode === 'check' ? 'probe' : 'practice';
    var artifact = isObj(meta.sourceArtifact) ? meta.sourceArtifact : null;
    var notes = [];
    if (!artifact && mode === 'probe') {
      notes.push('Check files scramble answers and do not store plain-text answer keys. Re-enter or edit answers in the JSON before saving again.');
      var blkItems = lesson.blocks && lesson.blocks[0] && Array.isArray(lesson.blocks[0].items) ? lesson.blocks[0].items : [];
      if (meta.sourceKind === 'quiz') {
        artifact = {
          kind: 'quiz',
          title: str(lesson.title || manifest.title || 'Quiz Check', 80),
          questions: blkItems.map(function (it) {
            return it.questionKind === 'mc'
              ? { id: it.id, question: it.prompt || '', options: Array.isArray(it.choices) ? it.choices.slice() : [], answer: '?' }
              : { id: it.id, question: it.prompt || '', answer: '?' };
          }),
        };
      } else if (meta.sourceKind === 'math_set') {
        artifact = {
          kind: 'math_set',
          title: str(lesson.title || manifest.title || 'Math Check', 80),
          problems: blkItems.map(function (it) {
            var p = { id: it.id, question: it.prompt || '', answer: '?' };
            if (it.expression) p.expression = it.expression;
            if (it.questionKind === 'mc' && Array.isArray(it.choices) && it.choices.length) p.options = it.choices.slice();
            return p;
          }),
        };
      } else if (meta.sourceKind === 'cloze' && blkItems[0]) {
        var it0 = blkItems[0];
        var rebuiltPassage = (Array.isArray(it0.segments) ? it0.segments : []).map(function (sg) {
          return sg.type === 'text' ? (sg.text || '') : '[blank]';
        }).join('');
        artifact = {
          kind: 'cloze',
          title: str(lesson.title || manifest.title || 'Cloze Check', 80),
          prompt: it0.prompt || undefined,
          passage: rebuiltPassage,
          wordBank: Array.isArray(it0.wordBank) && it0.wordBank.length ? it0.wordBank.slice() : undefined,
          blanks: (Array.isArray(it0.blanks) ? it0.blanks : []).map(function (b) { return { id: b.id, answer: '?', choices: Array.isArray(b.choices) ? b.choices.slice() : [] }; }),
        };
      } else if (meta.sourceKind === 'concept_sort' && blkItems[0]) {
        artifact = {
          kind: 'concept_sort',
          title: str(lesson.title || manifest.title || 'Concept Sort Check', 80),
          prompt: blkItems[0].prompt || '',
          categories: Array.isArray(blkItems[0].categories) ? blkItems[0].categories : [],
          items: (Array.isArray(blkItems[0].cards) ? blkItems[0].cards : []).map(function (c) { return { id: c.id, content: c.text || '', category: '?' }; }),
        };
      } else if (meta.sourceKind === 'timeline' && blkItems[0]) {
        artifact = {
          kind: 'timeline',
          title: str(lesson.title || manifest.title || 'Timeline Check', 80),
          prompt: blkItems[0].prompt || '',
          order: '?',
          steps: Array.isArray(blkItems[0].steps) ? blkItems[0].steps : [],
        };
      }
    }
    return {
      ok: true,
      title: str(lesson.title || manifest.title || 'Offline Activity', 80),
      kind: str(meta.sourceKind, 40),
      mode: mode,
      form: str(lesson.form || 'Form A', 40),
      timeLimitS: Number(lesson.timeLimitS) > 0 ? Number(lesson.timeLimitS) : null,
      artifact: artifact,
      notes: notes,
      homeLanguages: homeLangs,
      bilingualGlossary: lesson.bilingual && isObj(lesson.bilingual.glossary) ? Object.assign({}, lesson.bilingual.glossary) : {},
      stationMode: !!lesson.stationMode,
      qrPublicKey: lesson.qr && typeof lesson.qr.k === 'string' ? lesson.qr.k : '',
      learner: typeof manifest.learner === 'string' ? manifest.learner : '',
    };
  }

  var api = {
    VERSION: VERSION,
    SUPPORTED_KINDS: SUPPORTED_KINDS,
    CHECK_CAPABLE: CHECK_CAPABLE,
    ADAPTERS: ADAPTERS,
    EXTRA_CSS: EXTRA_CSS,
    samples: samples,
    sampleById: sampleById,
    sanitizeArtifact: sanitizeArtifact,
    detectActivityKind: detectActivityKind,
    formatMathPlain: formatMathPlain,
    formatMathHtml: formatMathHtml,
    areMathAnswersEquivalent: areMathAnswersEquivalent,
    detectMathMisconception: detectMathMisconception,
    spokenMathText: spokenMathText,
    inspectBundle: inspectBundle,
    inspectArtifact: inspectArtifact,
    compileActivityPacket: compileActivityPacket,
    readCompiledPacket: readCompiledPacket,
    codeName: codeName,
    withCodeName: withCodeName,
  };

  if (root) root.AlloPacketCompiler = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
