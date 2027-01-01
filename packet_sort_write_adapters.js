// Interactive activity adapters for Sort, Sequence, Tiered Writing, and Choice Board packets:
//   - concept_sort   : drag + keyboard/click category sorting with misconception logging
//   - sequence_order : accessible Up/Down + click-to-place sequencing and timelines
//   - tiered_writing : passage/prompt with 3 student-toggleable UDL scaffold levels + print sheet
//   - choice_board   : UDL Choice Board ("One Goal, Multi-Path Packet") with modality tracking
//
// Plain UMD script for browser pages (window.AlloPacketSortWriteAdapters) and Node (module.exports).
// Zero network, zero storage, zero markup strings, zero outer-closure references inside serialized render/score fns.
(function (root) {
  'use strict';

  var ACTIVITY_IDS = ['concept_sort', 'sequence_order', 'tiered_writing', 'choice_board'];
  var CHOICE_PATHWAY_KINDS = ['concept_sort', 'sequence_order', 'cloze_short', 'tiered_writing'];

  function str(v, max) {
    var s = String(v == null ? '' : v).replace(/\s+/g, ' ').trim();
    return max ? s.slice(0, max) : s;
  }

  function cleanMultiline(v, max) {
    var s = String(v == null ? '' : v).replace(/\r\n?/g, '\n').trim();
    return max ? s.slice(0, max) : s;
  }

  function safeId(raw, fallback) {
    var s = String(raw == null ? '' : raw).toLowerCase().replace(/[^a-z0-9_-]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 24);
    return s || fallback;
  }

  function isSafeSvgDataUri(uri) {
    if (typeof uri !== 'string' || uri.length > 24000) return false;
    var m = /^data:image\/svg\+xml;base64,([A-Za-z0-9+/]+=*)$/.exec(uri);
    if (!m || m[1].length % 4 !== 0) return false;
    var decoded = '';
    try {
      if (typeof atob === 'function') decoded = atob(m[1]);
      else if (typeof Buffer === 'function') decoded = Buffer.from(m[1], 'base64').toString('utf8');
      else return false;
    } catch (_) {
      return false;
    }
    var stripped = decoded.replace(/^\uFEFF/, '').replace(/^\s*<\?xml\s[^>]*\?>/i, '').replace(/^(?:\s*<!--[\s\S]*?-->)+/, '').trim();
    if (!/^\s*<svg[\s>]/i.test(stripped) || !/<\/svg>\s*$/i.test(stripped)) return false;
    if (decoded.indexOf('\\') >= 0) return false;
    if (/<!(?:doctype|entity)/i.test(decoded)) return false;
    if (/<\?(?!xml\s)/i.test(decoded)) return false;
    var plain = decoded
      .replace(/&#x([0-9a-f]+);?/gi, function (_, hex) { return String.fromCharCode(parseInt(hex, 16) & 0xFFFF); })
      .replace(/&#(\d+);?/g, function (_, dec) { return String.fromCharCode(Number(dec) & 0xFFFF); })
      .replace(/&(colon|newline|tab);/gi, function (_, name) { return name.toLowerCase() === 'colon' ? ':' : ''; });
    var packed = plain.replace(/[\x00-\x20]+/g, '');
    var bare = function (val) { return String(val || '').replace(/[\x00-\x20]+/g, ''); };
    if (/<\s*(?:[^\s<>"'=/:]+:)?(?:script|foreignobject|iframe|object|embed|audio|video|set|animate\w*|handler|listener|use|style)\b/i.test(plain)) return false;
    if (/[\s"'\/]on[a-z]+\s*=/i.test(plain)) return false;
    if (/(?:java|vb|live)script:/i.test(packed)) return false;
    if (/xml:base\s*=/i.test(plain)) return false;
    if (/[\s"'\/]src(?:doc)?\s*=/i.test(plain)) return false;
    if (/(?:-(?:webkit|moz)-)?image-set\s*\(/i.test(plain)) return false;
    var hm, hrefRe = /(?:[\s"'\/])(?:[^\s<>"'=/:]+:)?href\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]*))/gi;
    while ((hm = hrefRe.exec(plain))) {
      if (bare(hm[1] != null ? hm[1] : hm[2] != null ? hm[2] : hm[3]).charAt(0) !== '#') return false;
    }
    var um, urlRe = /url\s*\(\s*(?:"([^"]*)"|'([^']*)'|([^)]*))/gi;
    while ((um = urlRe.exec(plain))) {
      if (bare(um[1] != null ? um[1] : um[2] != null ? um[2] : um[3]).charAt(0) !== '#') return false;
    }
    return true;
  }

  function plainStepText(value, isName) {
    var whole = String(value == null ? '' : value);
    var cut = whole.replace(/^\s*(?:(?:step|stage|phase|part)\s*#?\d{1,2}\s*(?:[:.)\u2013\u2014-]+\s*|$)|\(?#?\d{1,2}[.):]\s+)/i, '');
    if (isName && /^\s*(?:#?\d{1,2}|first|second|third|fourth|fifth|sixth|seventh|eighth|last|final|1st|2nd|3rd|[4-8]th)\s*[:.)]?\s*$/i.test(cut)) return '';
    return isName || cut.replace(/\s+/g, '') ? cut : whole;
  }

  function cleanIcon(raw) {
    var s = String(raw == null ? '' : raw).trim();
    if (!s) return '';
    if (isSafeSvgDataUri(s)) return s;
    return s.replace(/\s+/g, ' ').slice(0, 8);
  }

  function hashSeed(text) {
    var h = 2166136261 >>> 0;
    var s = String(text || '');
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h >>> 0;
  }

  function deterministicShuffle(list, seedText) {
    var out = list.slice();
    if (out.length < 2) return out;
    var state = hashSeed(seedText || 'seed') || 1;
    var next = function () {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      return state / 4294967296;
    };
    for (var i = out.length - 1; i > 0; i--) {
      var j = Math.floor(next() * (i + 1));
      var tmp = out[i];
      out[i] = out[j];
      out[j] = tmp;
    }
    var same = out.every(function (entry, idx) { return entry === list[idx]; });
    if (same) {
      var first = out.shift();
      out.push(first);
    }
    return out;
  }

  // ---------------------------------------------------------------------------
  // Host-side normalizers (used by builders and check-mode prepare hooks)
  // ---------------------------------------------------------------------------
  function normalizeConceptSortItem(raw, idx) {
    var r = raw && typeof raw === 'object' ? raw : {};
    var id = safeId(r.id, 'cs-' + ((idx || 0) + 1));
    var rawCats = Array.isArray(r.categories) ? r.categories.slice(0, 6) : [];
    var seenCat = Object.create(null);
    var categories = [];
    rawCats.forEach(function (c, ci) {
      var obj = typeof c === 'string' ? { label: c } : (c && typeof c === 'object' ? c : {});
      var label = str(obj.label || obj.name, 48);
      if (!label) return;
      var cid = safeId(obj.id, 'g' + (ci + 1));
      if (seenCat[cid]) cid = 'g' + (ci + 1);
      seenCat[cid] = true;
      categories.push({
        id: cid,
        label: label,
        description: str(obj.description || obj.hint, 120),
        icon: cleanIcon(obj.icon),
      });
    });
    var catIds = categories.map(function (c) { return c.id; });
    var rawCards = Array.isArray(r.cards) ? r.cards.slice(0, 24) : [];
    var seenCard = Object.create(null);
    var cards = [];
    rawCards.forEach(function (card, ci) {
      var obj = card && typeof card === 'object' ? card : {};
      var text = str(obj.text || obj.label || obj.word, 80);
      if (!text) return;
      var cid = safeId(obj.id, 'c' + (ci + 1));
      if (seenCard[cid]) cid = 'c' + (ci + 1);
      seenCard[cid] = true;
      var rawCat = obj.category || obj.categoryId || obj.group;
      var cat = safeId(rawCat, '');
      if (catIds.indexOf(cat) < 0) {
        var byLabel = categories.filter(function (g) { return g.label.toLowerCase() === str(rawCat, 48).toLowerCase(); })[0];
        cat = byLabel ? byLabel.id : '';
      }
      if (!cat) return;
      cards.push({
        id: cid,
        text: text,
        detail: str(obj.detail || obj.description, 120),
        icon: cleanIcon(obj.icon),
        category: cat,
      });
    });
    return {
      id: id,
      word: str(r.word || r.title || 'Concept Sort', 60),
      target: str(r.target || (cards.length + ' cards in ' + categories.length + ' groups'), 40),
      prompt: str(r.prompt || 'Sort each card into the best matching group.', 220),
      hint: str(r.hint, 220),
      workedExample: str(r.workedExample, 280),
      categories: categories,
      cards: cards,
      maxAttempts: Math.max(1, Math.min(3, Math.floor(Number(r.maxAttempts) || 2))),
    };
  }

  function normalizeSequenceOrderItem(raw, idx) {
    var r = raw && typeof raw === 'object' ? raw : {};
    var id = safeId(r.id, 'sq-' + ((idx || 0) + 1));
    var rawSteps = Array.isArray(r.steps) ? r.steps.slice(0, 10) : [];
    var seen = Object.create(null);
    var steps = [];
    rawSteps.forEach(function (st, si) {
      var obj = typeof st === 'string' ? { text: st } : (st && typeof st === 'object' ? st : {});
      var text = str(obj.text || obj.description, 160);
      if (!text) return;
      var sid = safeId(obj.id, 's' + (si + 1));
      if (seen[sid]) sid = 's' + (si + 1);
      seen[sid] = true;
      steps.push({
        id: sid,
        label: str(obj.label || obj.title, 48),
        text: text,
        order: steps.length,
      });
    });
    return {
      id: id,
      word: str(r.word || r.title || 'Sequence Order', 60),
      target: str(r.target || (steps.length + ' steps in order'), 40),
      prompt: str(r.prompt || 'Put these steps in order from first to last.', 220),
      hint: str(r.hint, 220),
      workedExample: str(r.workedExample, 280),
      steps: steps,
      maxAttempts: Math.max(1, Math.min(3, Math.floor(Number(r.maxAttempts) || 2))),
    };
  }

  function normalizeTieredWritingItem(raw, idx) {
    var r = raw && typeof raw === 'object' ? raw : {};
    var id = safeId(r.id, 'tw-' + ((idx || 0) + 1));
    var frames = (Array.isArray(r.frames) ? r.frames : []).map(function (f) { return str(f, 220); }).filter(Boolean).slice(0, 6);
    var starters = (Array.isArray(r.starters) ? r.starters : []).map(function (s) { return str(s, 180); }).filter(Boolean).slice(0, 6);
    var wordBank = (Array.isArray(r.wordBank) ? r.wordBank : []).map(function (w) { return str(w, 40); }).filter(Boolean).slice(0, 16);
    var checklist = (Array.isArray(r.checklist) ? r.checklist : []).map(function (c) { return str(c, 120); }).filter(Boolean).slice(0, 6);
    if (!frames.length) frames = ['One key idea is ___.', 'This matters because ___.'];
    if (!starters.length) starters = ['One key idea is...', 'An important detail is...', 'In conclusion...'];
    if (!checklist.length) checklist = ['I answered the prompt clearly.', 'I included details from the topic.', 'I read over my writing.'];
    var minWords = Math.max(3, Math.min(250, Math.floor(Number(r.minWords) || 12)));
    var mentorText = (Array.isArray(r.mentorText) ? r.mentorText : []).slice(0, 6).map(function (m) {
      if (!m || typeof m !== 'object') return null;
      var txt = str(m.text, 220), role = str(m.role, 32);
      return txt && role ? { text: txt, role: role } : null;
    }).filter(Boolean);
    var plannerFields = (Array.isArray(r.plannerFields) ? r.plannerFields : []).slice(0, 5).map(function (pf, pi) {
      if (typeof pf === 'string') { var l = str(pf, 48); return l ? { id: 'p' + (pi + 1), label: l, placeholder: '' } : null; }
      if (!pf || typeof pf !== 'object') return null;
      var lbl = str(pf.label, 48);
      return lbl ? { id: safeId(pf.id, 'p' + (pi + 1)), label: lbl, placeholder: str(pf.placeholder, 120) } : null;
    }).filter(Boolean);
    var transitionBank = (Array.isArray(r.transitionBank) ? r.transitionBank : []).map(function (t) { return str(t, 40); }).filter(Boolean).slice(0, 12);
    var combineWarmup = (Array.isArray(r.combineWarmup) ? r.combineWarmup : []).slice(0, 3).map(function (cw) {
      if (!cw || typeof cw !== 'object') return null;
      var a = str(cw.a, 140), b = str(cw.b, 140);
      if (!a || !b) return null;
      return { a: a, b: b, cue: str(cw.cue || 'because / while / and', 40), model: str(cw.model, 240) };
    }).filter(Boolean);
    return {
      id: id,
      word: str(r.word || r.title || 'Tiered Writing', 60),
      target: str(r.target || ('Written response (' + minWords + '+ words)'), 40),
      prompt: str(r.prompt || 'Write a response that explains your thinking.', 280),
      hint: str(r.hint, 260),
      workedExample: str(r.workedExample, 400),
      passageTitle: str(r.passageTitle, 100),
      passage: cleanMultiline(r.passage, 1800),
      minWords: minWords,
      wordBank: wordBank,
      transitionBank: transitionBank,
      mentorText: mentorText,
      plannerFields: plannerFields,
      combineWarmup: combineWarmup,
      frames: frames,
      starters: starters,
      checklist: checklist,
      defaultLevel: r.defaultLevel === 'starters' || r.defaultLevel === 'independent' ? r.defaultLevel : 'frames',
      fadeStep: Number(r.fadeStep) > 0 ? Math.floor(Number(r.fadeStep)) : 0,
      fadeTotal: Number(r.fadeTotal) > 0 ? Math.floor(Number(r.fadeTotal)) : 0,
      maxAttempts: 2,
    };
  }

  function normalizeClozeShortPathway(raw) {
    var r = raw && typeof raw === 'object' ? raw : {};
    var wordBank = (Array.isArray(r.wordBank) ? r.wordBank : []).map(function (w) { return str(w, 40); }).filter(Boolean).slice(0, 16);
    var rawQs = Array.isArray(r.questions) ? r.questions.slice(0, 8) : [];
    var questions = [];
    rawQs.forEach(function (q, qi) {
      var obj = q && typeof q === 'object' ? q : {};
      var text = str(obj.text || obj.prompt, 220);
      var answers = (Array.isArray(obj.answers) ? obj.answers : (obj.answer != null ? [obj.answer] : []))
        .map(function (a) { return str(a, 60); }).filter(Boolean).slice(0, 6);
      if (!text || !answers.length) return;
      questions.push({
        id: safeId(obj.id, 'q' + (qi + 1)),
        text: text,
        answers: answers,
      });
    });
    return {
      prompt: str(r.prompt || 'Fill in each blank to show what you know.', 220),
      hint: str(r.hint, 220),
      workedExample: str(r.workedExample, 280),
      wordBank: wordBank,
      questions: questions,
    };
  }

  function normalizeChoiceBoardItem(raw, idx) {
    var r = raw && typeof raw === 'object' ? raw : {};
    var id = safeId(r.id, 'cb-' + ((idx || 0) + 1));
    var rawPaths = Array.isArray(r.pathways) ? r.pathways.slice(0, 3) : [];
    var pathways = [];
    var seenKind = Object.create(null);
    rawPaths.forEach(function (p, pi) {
      var obj = p && typeof p === 'object' ? p : {};
      var kind = CHOICE_PATHWAY_KINDS.indexOf(obj.kind) >= 0 ? obj.kind : '';
      if (!kind || seenKind[kind]) return;
      seenKind[kind] = true;
      var data = obj.data && typeof obj.data === 'object' ? obj.data : obj;
      var normData = null;
      if (kind === 'concept_sort') {
        normData = normalizeConceptSortItem(data, pi);
        if (normData.categories.length < 2 || normData.cards.length < 2) return;
      } else if (kind === 'sequence_order') {
        normData = normalizeSequenceOrderItem(data, pi);
        if (normData.steps.length < 3) return;
      } else if (kind === 'cloze_short') {
        normData = normalizeClozeShortPathway(data);
        if (!normData.questions.length) return;
      } else if (kind === 'tiered_writing') {
        normData = normalizeTieredWritingItem(data, pi);
      }
      if (!normData) return;
      var defaultTitles = {
        concept_sort: 'Sort the Concepts',
        sequence_order: 'Build the Sequence',
        cloze_short: 'Complete the Statements',
        tiered_writing: 'Write an Explanation',
      };
      var defaultSummaries = {
        concept_sort: 'Place cards into matching categories.',
        sequence_order: 'Put the steps in order from first to last.',
        cloze_short: 'Fill in key terms in short sentences.',
        tiered_writing: 'Explain using frames, starters, or your own words.',
      };
      pathways.push({
        id: safeId(obj.id, 'path_' + kind),
        kind: kind,
        title: str(obj.title || defaultTitles[kind], 60),
        summary: str(obj.summary || defaultSummaries[kind], 160),
        data: normData,
      });
    });
    return {
      id: id,
      word: str(r.word || r.title || 'Choice Board', 60),
      target: str(r.target || 'Show mastery via chosen path', 40),
      goal: str(r.goal || r.prompt || 'Choose one way to show what you know.', 240),
      prompt: str(r.prompt || 'Pick the option that fits you best. You can switch before finishing.', 220),
      hint: str(r.hint, 260),
      workedExample: str(r.workedExample, 280),
      pathways: pathways,
      maxAttempts: Math.max(1, Math.min(3, Math.floor(Number(r.maxAttempts) || 2))),
    };
  }

  // ---------------------------------------------------------------------------
  // Labels
  // ---------------------------------------------------------------------------
  var CONCEPT_SORT_LABELS = {
    concept_sort_title: 'Concept Sort',
    cs_directions: 'Sort every card into a category. Drag a card, or select a card and choose a category.',
    cs_tray_title: 'Cards to sort',
    cs_tray_empty: 'All cards placed. Check your sort when ready.',
    cs_selected_note: 'Selected: {card}. Choose a category below to place it.',
    cs_place_here: 'Place here',
    cs_check: 'Check my sort',
    cs_reset: 'Reset sort',
    cs_hint_show: 'Show hint',
    cs_hint_hide: 'Hide hint',
    cs_unsorted: 'Place {left} more card(s) before checking.',
    cs_all_right: 'Every card is in the right group.',
    cs_try_again: '{right} of {total} cards match. Move the ones labeled Try another group.',
    cs_revealed: 'Here is where each card belongs.',
    cs_badge_right: 'Matches',
    cs_badge_wrong: 'Try another group',
    cs_remove: 'Move back',
    cs_choose_group: 'Category for {card}',
    cs_unsorted_option: 'Not placed yet',
    cs_correct_group: 'Correct group: {group}',
  };

  var SEQUENCE_ORDER_LABELS = {
    sequence_order_title: 'Sequence Order',
    sq_directions: 'Arrange the steps from first to last using Move up, Move down, or the position menu.',
    sq_check: 'Check order',
    sq_reset: 'Reset order',
    sq_up: 'Up',
    sq_down: 'Down',
    sq_select: 'Place',
    sq_cancel_select: 'Cancel',
    sq_place_here: 'Place at #{n}',
    sq_slot_label: 'Position for step',
    sq_hint_show: 'Show hint',
    sq_hint_hide: 'Hide hint',
    sq_all_right: 'Every step is in the right order.',
    sq_try_again: '{right} of {total} steps are in the right place. Adjust the rest and check again.',
    sq_revealed: 'Here is the order from first to last.',
    sq_badge_right: 'In place',
    sq_badge_wrong: 'Check position',
    sq_answer_heading: 'Order from first to last',
  };

  var TIERED_WRITING_LABELS = {
    tiered_writing_title: 'Tiered Writing',
    tw_directions: 'Pick the support level that helps you most. You can change levels while you write.',
    tw_level_group: 'Writing support level',
    tw_level_frames: 'Level 1: Full Sentence Frames + Word Bank',
    tw_level_starters: 'Level 2: Sentence Starters + Checklist',
    tw_level_independent: 'Level 3: Independent + Checklist',
    tw_word_bank: 'Word bank (tap a word to insert it)',
    tw_starters_label: 'Sentence starters (tap to add to your writing)',
    tw_checklist_label: 'Self-check checklist',
    tw_preview_label: 'Your assembled writing',
    tw_words_count: 'Words: {count} (goal: {goal})',
    tw_submit: 'Finish writing',
    tw_print: 'Print my writing',
    tw_empty_warn: 'Write a response before finishing.',
    tw_short_warn: 'You have {count} words (goal: {goal}). Add more details, or press Finish writing again to turn it in.',
    tw_done_note: 'Writing saved in your session results.',
    tw_editor_label: 'Your response',
    tw_blank_label: 'Blank {n}',
    tw_print_heading: 'Student Writing Sheet',
  };

  var CHOICE_BOARD_LABELS = Object.assign({}, CONCEPT_SORT_LABELS, SEQUENCE_ORDER_LABELS, TIERED_WRITING_LABELS, {
    choice_board_title: 'Choice Board',
    cb_directions: 'Choose one pathway to show what you know. You can switch pathways before finishing.',
    cb_goal_label: 'Learning goal',
    cb_pick_heading: 'Choose how to show what you know',
    cb_switch: 'Switch pathway',
    cb_start_path: 'Choose this path',
    cb_active_path: 'Current path: {title}',
    cb_cloze_check: 'Check answers',
    cb_cloze_hint_show: 'Show hint',
    cb_cloze_hint_hide: 'Hide hint',
    cb_cloze_blank_label: 'Answer {n}',
    cb_cloze_empty: 'Fill in every blank before checking.',
    cb_cloze_all_right: 'Every blank is right.',
    cb_cloze_try_again: '{right} of {total} blanks match. Check the highlighted ones and try again.',
    cb_cloze_revealed: 'Here are the completed answers.',
    cb_cloze_word_bank: 'Word bank (tap a word to insert it)',
  });

  // ---------------------------------------------------------------------------
  // Serialized Student Adapters (100% self-contained: NO outer references!)
  // ---------------------------------------------------------------------------
  function renderConceptSort(item, ctx) {
    var L = ctx.L || {};
    var el = ctx.el;
    var fmt = ctx.fmt;
    var categories = Array.isArray(item.categories) ? item.categories : [];
    var isCheck = !!ctx.check;
    // 2026-11-29: the cards come out in a mixed order, fixed by the item's id (before, they were listed group by
    // group, so the first cards belonged to the first group). The answer is kept by card id, which the order does
    // not touch.
    var mixCards = function (list, seedText) {
      var out = list.slice();
      if (out.length < 2) return out;
      var h = 2166136261 >>> 0;
      var s = String(seedText || 'cs');
      for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
      var st = h || 1;
      for (var k = out.length - 1; k > 0; k--) {
        st = (Math.imul(st, 1664525) + 1013904223) >>> 0;
        var j = Math.floor((st / 4294967296) * (k + 1));
        var tmp = out[k]; out[k] = out[j]; out[j] = tmp;
      }
      if (out.every(function (x, idx) { return x === list[idx]; })) out.push(out.shift());
      return out;
    };
    var cards = mixCards(Array.isArray(item.cards) ? item.cards : [], 'cs-cards|' + String(item.id || 'cs'));
    // In a check a card does not wear a group's own marker (a card picture that is no group's marker stays), and
    // when any card's detail line repeats a word of a group's name or description, no card shows its detail line:
    // all or none, so a missing line tells nothing. Practice shows both, as before.
    var groupMarks = Object.create(null);
    categories.forEach(function (g) { if (g.icon) groupMarks[String(g.icon)] = true; });
    var keyWords = function (text) {
      var skip = ' the and for with into from that this its their your are was has have own out off down over under not but can all any each other where when what who how than then ';
      var out = [];
      String(text == null ? '' : text).toLowerCase().split(/[^a-z0-9\u00c0-\uffff]+/).forEach(function (w) {
        if (w.length < 3 || skip.indexOf(' ' + w + ' ') >= 0) return;
        var stem = w.replace(/(?:ing|ed|es|s)$/, '');
        out.push(stem.length >= 3 ? stem : w);
      });
      return out;
    };
    var hideDetails = false;
    if (isCheck) {
      var groupWords = Object.create(null);
      categories.forEach(function (g) { keyWords(String(g.label || '') + ' ' + String(g.description || '')).forEach(function (w) { groupWords[w] = true; }); });
      hideDetails = cards.some(function (c) { return keyWords(c.detail).some(function (w) { return groupWords[w] === true; }); });
    }
    var cardIcon = function (card) { return isCheck && card.icon && groupMarks[String(card.icon)] === true ? '' : card.icon; };
    var cardDetail = function (card) { return hideDetails ? '' : card.detail; };
    var placed = Object.create(null);
    var grades = Object.create(null);
    var selectedId = '';
    var locked = false;
    var hintVisible = false;
    var root = ctx.root;

    var catById = Object.create(null);
    categories.forEach(function (g) { catById[g.id] = g; });
    var cardById = Object.create(null);
    cards.forEach(function (c) { cardById[c.id] = c; });

    var makeIcon = function (icon) {
      if (!icon) return null;
      if (String(icon).indexOf('data:image/') === 0) {
        return el('img', { class: 'cs-icon-img', src: icon, alt: '' });
      }
      return el('span', { class: 'cs-icon', 'aria-hidden': 'true', text: icon });
    };

    var promptEl = el('p', { class: 'sw-prompt', text: item.prompt || L.cs_directions || 'Sort each card into a group.' });
    var dirEl = el('p', { class: 'muted sw-sub', text: L.cs_directions || '' });
    var hintBox = (!ctx.check && item.hint) ? el('p', { class: 'sw-hint', hidden: true, 'data-cs-hint': '', text: item.hint }) : null;
    var hintBtn = (!ctx.check && item.hint) ? el('button', {
      type: 'button',
      class: 'sw-btn-sm',
      'data-cs-hint-btn': '',
      'aria-expanded': 'false',
      on: {
        click: function () {
          hintVisible = !hintVisible;
          hintBox.hidden = !hintVisible;
          hintBtn.setAttribute('aria-expanded', hintVisible ? 'true' : 'false');
          hintBtn.textContent = hintVisible ? (L.cs_hint_hide || 'Hide hint') : (L.cs_hint_show || 'Show hint');
          if (hintVisible && ctx.support) ctx.support('hint_shown');
        },
      },
      text: L.cs_hint_show || 'Show hint',
    }) : null;
    var exVisible = false;
    var exBox = (!ctx.check && item.workedExample) ? el('div', { class: 'sw-example', hidden: true, 'data-cs-example': '' }, [
      el('strong', { text: 'Worked example: ' }),
      el('span', { text: item.workedExample }),
    ]) : null;
    var exBtn = (!ctx.check && item.workedExample) ? el('button', {
      type: 'button',
      class: 'sw-btn-sm',
      'data-cs-example-btn': '',
      'aria-expanded': 'false',
      on: {
        click: function () {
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

    var selNote = el('p', { class: 'sw-select-note', role: 'status', 'aria-live': 'polite', hidden: true, 'data-cs-selected': '' });
    var trayWrap = el('section', { class: 'cs-tray', 'aria-label': L.cs_tray_title || 'Cards to sort' });
    var binsWrap = el('div', { class: 'cs-bins', 'data-cs-bins': '' });
    var revealBox = el('div', { class: 'sw-reveal', hidden: true, 'data-cs-reveal': '' });

    var focusCardControl = function (cardId, prefer) {
      var order = prefer === 'select'
        ? ['[data-cs-select="' + cardId + '"]', '[data-cs-card-btn="' + cardId + '"]']
        : ['[data-cs-card-btn="' + cardId + '"]', '[data-cs-select="' + cardId + '"]'];
      for (var i = 0; i < order.length; i++) {
        var node = root.querySelector(order[i]);
        if (node && !node.disabled && typeof node.focus === 'function') { node.focus(); return; }
      }
      if (checkBtn && !checkBtn.disabled && typeof checkBtn.focus === 'function') checkBtn.focus();
    };

    var assignCard = function (cardId, catId, focusKind) {
      if (locked || !cardById[cardId]) return;
      if (catId && catById[catId]) {
        placed[cardId] = catId;
        delete grades[cardId];
        selectedId = '';
        ctx.announce(cardById[cardId].text + ' placed in ' + catById[catId].label + '.');
      } else {
        delete placed[cardId];
        delete grades[cardId];
        ctx.announce(cardById[cardId].text + ' returned to unsorted cards.');
      }
      paint();
      focusCardControl(cardId, focusKind || 'btn');
    };

    var buildCardNode = function (card, inBin) {
      var isSel = selectedId === card.id;
      var grade = grades[card.id] || '';
      var cls = 'cs-card' + (isSel ? ' is-selected' : '') + (grade === 'right' ? ' is-right' : grade === 'wrong' ? ' is-wrong' : '');
      var selectEl = el('select', {
        class: 'cs-select',
        'data-cs-select': card.id,
        'aria-label': fmt(L.cs_choose_group || 'Category for {card}', { card: card.text }),
        disabled: locked,
        on: {
          change: function () { assignCard(card.id, selectEl.value, 'select'); },
        },
      }, [el('option', { value: '', text: L.cs_unsorted_option || 'Not placed yet' })].concat(categories.map(function (g) {
        return el('option', { value: g.id, text: g.label });
      })));
      selectEl.value = placed[card.id] || '';

      var pickBtn = el('button', {
        type: 'button',
        class: 'cs-card-pick',
        'data-cs-card-btn': card.id,
        'aria-pressed': isSel ? 'true' : 'false',
        disabled: locked,
        on: {
          click: function () {
            if (locked) return;
            selectedId = isSel ? '' : card.id;
            paint();
            focusCardControl(card.id, 'btn');
            if (selectedId) ctx.announce(fmt(L.cs_selected_note || 'Selected {card}. Choose a category.', { card: card.text }));
          },
        },
      }, [
        makeIcon(cardIcon(card)),
        el('span', { class: 'cs-card-body' }, [
          el('span', { class: 'cs-card-text', text: card.text }),
          cardDetail(card) ? el('span', { class: 'cs-card-detail', text: cardDetail(card) }) : null,
        ]),
      ]);

      var badge = grade ? el('span', {
        class: 'sw-badge ' + (grade === 'right' ? 'is-right' : 'is-wrong'),
        'data-cs-grade': grade,
        text: grade === 'right' ? (L.cs_badge_right || 'Matches') : (L.cs_badge_wrong || 'Try another group'),
      }) : null;

      var removeBtn = inBin && !locked ? el('button', {
        type: 'button',
        class: 'sw-btn-sm cs-remove',
        'data-cs-remove': card.id,
        'aria-label': (L.cs_remove || 'Move back') + ' ' + card.text,
        on: { click: function () { assignCard(card.id, '', 'btn'); } },
        text: L.cs_remove || 'Move back',
      }) : null;

      return el('div', {
        class: cls,
        'data-cs-card': card.id,
        draggable: locked ? 'false' : 'true',
        on: {
          dragstart: function (ev) {
            if (locked) return;
            selectedId = card.id;
            try { if (ev.dataTransfer) { ev.dataTransfer.setData('text/plain', card.id); ev.dataTransfer.effectAllowed = 'move'; } } catch (_) {}
          },
        },
      }, [
        pickBtn,
        badge,
        el('div', { class: 'cs-card-controls' }, [selectEl, removeBtn]),
      ]);
    };

    var paint = function () {
      trayWrap.textContent = '';
      binsWrap.textContent = '';

      if (selectedId && cardById[selectedId] && !locked) {
        selNote.hidden = false;
        selNote.textContent = fmt(L.cs_selected_note || 'Selected: {card}. Choose a category below to place it.', { card: cardById[selectedId].text });
      } else {
        selNote.hidden = true;
        selNote.textContent = '';
      }

      var unsorted = cards.filter(function (c) { return !placed[c.id]; });
      trayWrap.appendChild(el('h3', { class: 'sw-h3', text: (L.cs_tray_title || 'Cards to sort') + ' (' + unsorted.length + ')' }));
      if (!unsorted.length) {
        trayWrap.appendChild(el('p', { class: 'muted', text: L.cs_tray_empty || 'All cards placed.' }));
      } else {
        trayWrap.appendChild(el('div', { class: 'cs-card-grid', 'data-cs-tray': '' }, unsorted.map(function (c) { return buildCardNode(c, false); })));
      }

      categories.forEach(function (cat) {
        var inCat = cards.filter(function (c) { return placed[c.id] === cat.id; });
        var placeBtn = !locked ? el('button', {
          type: 'button',
          class: 'sw-btn-sm cs-place-btn',
          'data-cs-place': cat.id,
          hidden: !selectedId,
          on: { click: function () { if (selectedId) assignCard(selectedId, cat.id); } },
          text: (L.cs_place_here || 'Place here') + ': ' + cat.label,
        }) : null;
        var bin = el('section', {
          class: 'cs-bin' + (selectedId && !locked ? ' is-ready' : ''),
          'data-cs-bin': cat.id,
          'aria-label': cat.label,
          on: {
            dragover: function (ev) { if (!locked) { ev.preventDefault(); bin.classList.add('is-over'); } },
            dragleave: function () { bin.classList.remove('is-over'); },
            drop: function (ev) {
              if (locked) return;
              ev.preventDefault();
              bin.classList.remove('is-over');
              var dragged = '';
              try { dragged = ev.dataTransfer ? ev.dataTransfer.getData('text/plain') : ''; } catch (_) {}
              assignCard(dragged || selectedId, cat.id);
            },
          },
        }, [
          el('div', { class: 'cs-bin-head' }, [
            makeIcon(cat.icon),
            el('div', { class: 'cs-bin-titles' }, [
              el('h3', { class: 'sw-h3', text: cat.label + ' (' + inCat.length + ')' }),
              cat.description ? el('p', { class: 'muted cs-bin-desc', text: cat.description }) : null,
            ]),
          ]),
          placeBtn,
          el('div', { class: 'cs-bin-cards' }, inCat.map(function (c) { return buildCardNode(c, true); })),
        ]);
        binsWrap.appendChild(bin);
      });
    };

    var checkBtn = el('button', {
      type: 'button',
      class: 'primary',
      'data-cs-check': '',
      on: {
        click: function () {
          if (locked) return;
          var remaining = cards.filter(function (c) { return !placed[c.id]; }).length;
          if (remaining > 0) {
            var msg = fmt(L.cs_unsorted || 'Place {left} more card(s) before checking.', { left: remaining });
            if (ctx.feedback) ctx.feedback(msg);
            ctx.announce(msg);
            return;
          }
          if (isCheck) {
            var sortedCards = cards.slice().sort(function (a, b) { return String(a.id).localeCompare(String(b.id)); });
            var canonical = sortedCards.map(function (c) { return c.id + '=' + placed[c.id]; }).join(';');
            var csHash = function (str) {
              var f = function (s, seed) {
                var h = seed >>> 0;
                for (var hi = 0; hi < s.length; hi++) { h ^= s.charCodeAt(hi); h = Math.imul(h, 16777619) >>> 0; }
                return ('00000000' + h.toString(16)).slice(-8);
              };
              return 'h:' + f(str, 2166136261) + f('s2|' + str, 3735928559);
            };
            var res = ctx.answer(canonical.length <= 72 ? canonical : csHash(canonical));
            if (res === 'recorded' || res === 'correct' || res === 'missed') {
              locked = true;
              checkBtn.disabled = true;
              resetBtn.disabled = true;
              paint();
            }
            return;
          }
          var right = 0;
          var misses = [];
          cards.forEach(function (c) {
            var chosen = placed[c.id];
            if (chosen === c.category) {
              right++;
              grades[c.id] = 'right';
            } else {
              grades[c.id] = 'wrong';
              var chosenLabel = catById[chosen] ? catById[chosen].label : chosen;
              misses.push(c.text.slice(0, 14) + '->' + chosenLabel.slice(0, 12));
            }
          });
          var allRight = right === cards.length;
          var summary = allRight
            ? (right + '/' + cards.length + ' sorted')
            : (right + '/' + cards.length + ' | ' + misses.join(', ')).slice(0, 80);
          var outcome = ctx.answer(summary, allRight, {
            correctText: L.cs_all_right || 'Every card is in the right group.',
            retryText: fmt(L.cs_try_again || '{right} of {total} cards match.', { right: right, total: cards.length }),
            missedText: L.cs_revealed || 'Here is where each card belongs.',
          });
          if (outcome === 'retry' && !isCheck && csRuleCueBox) {
            var seenCats = Object.create(null);
            var ruleLines = [];
            cards.forEach(function (c) {
              if (grades[c.id] === 'wrong' && c.category && !seenCats[c.category]) {
                seenCats[c.category] = true;
                var catObj = catById[c.category];
                if (catObj) {
                  ruleLines.push(catObj.label + (catObj.description ? ': ' + catObj.description : ''));
                }
              }
            });
            csRuleCueBox.textContent = ruleLines.length
              ? ('Category rule check — ' + ruleLines.slice(0, 3).join(' | '))
              : 'Category rule check: compare each highlighted card against the category headings before trying again.';
            csRuleCueBox.hidden = false;
            if (typeof ctx.support === 'function') ctx.support('diag_sort_rule');
          }
          if (outcome === 'correct' || outcome === 'missed') {
            locked = true;
            checkBtn.disabled = true;
            resetBtn.disabled = true;
          }
          paint();
        },
      },
      text: L.cs_check || 'Check my sort',
    });

    var resetBtn = el('button', {
      type: 'button',
      'data-cs-reset': '',
      on: {
        click: function () {
          if (locked) return;
          Object.keys(placed).forEach(function (k) { delete placed[k]; });
          Object.keys(grades).forEach(function (k) { delete grades[k]; });
          selectedId = '';
          if (ctx.feedback) ctx.feedback('');
          paint();
          ctx.announce('Sort cleared.');
        },
      },
      text: L.cs_reset || 'Reset sort',
    });

    var csRuleCueBox = !isCheck ? el('p', {
      class: 'muted',
      'data-cs-rule-cue': '1',
      role: 'status',
      'aria-live': 'polite',
      style: 'margin:8px 0;padding:8px 12px;border-radius:10px;border:1.5px solid var(--accent);background:var(--soft);font-weight:600',
      hidden: true,
    }) : null;
    root.appendChild(promptEl);
    if (dirEl.textContent) root.appendChild(dirEl);
    var csTools = [hintBtn, exBtn].filter(Boolean);
    if (csTools.length) root.appendChild(el('div', { class: 'row sw-tools-row' }, csTools));
    if (hintBox) root.appendChild(hintBox);
    if (exBox) root.appendChild(exBox);
    if (csRuleCueBox) root.appendChild(csRuleCueBox);
    root.appendChild(selNote);
    root.appendChild(trayWrap);
    root.appendChild(binsWrap);
    root.appendChild(el('div', { class: 'row sw-actions' }, [checkBtn, resetBtn]));
    root.appendChild(revealBox);
    paint();

    if (typeof ctx.keys === 'function') {
      ctx.keys(function (key) {
        if (locked || !selectedId) return false;
        if (key === 'Escape') {
          var prevId = selectedId;
          selectedId = '';
          paint();
          focusCardControl(prevId, 'btn');
          ctx.announce('Selection cleared.');
          return true;
        }
        if (/^[1-6]$/.test(String(key))) {
          var catIdx = Number(key) - 1;
          if (catIdx >= 0 && catIdx < categories.length) {
            assignCard(selectedId, categories[catIdx].id, 'btn');
            return true;
          }
        }
        return false;
      });
    }

    return {
      reveal: function (correctOrAnswer) {
        locked = true;
        checkBtn.disabled = true;
        resetBtn.disabled = true;
        if (correctOrAnswer === true) { paint(); return; }
        var keyMap = Object.create(null);
        if (typeof correctOrAnswer === 'string' && correctOrAnswer.indexOf('=') >= 0) {
          correctOrAnswer.split(';').forEach(function (pair) {
            var parts = pair.split('=');
            if (parts.length === 2) keyMap[parts[0]] = parts[1];
          });
        } else {
          cards.forEach(function (c) { if (c.category) keyMap[c.id] = c.category; });
        }
        revealBox.textContent = '';
        revealBox.appendChild(el('h3', { class: 'sw-h3', text: L.cs_revealed || 'Here is where each card belongs.' }));
        revealBox.appendChild(el('ul', { class: 'sw-reveal-list' }, cards.map(function (c) {
          var gid = keyMap[c.id] || '';
          var gLabel = catById[gid] ? catById[gid].label : gid;
          return el('li', { text: c.text + ' — ' + gLabel });
        })));
        revealBox.hidden = false;
        paint();
      },
    };
  }

  function scoreConceptSort(item, answer, response) {
    var want = String(answer == null ? '' : answer).trim();
    var got = String(response == null ? '' : response).trim();
    var csHash = function (str) {
      var f = function (s, seed) {
        var h = seed >>> 0;
        for (var hi = 0; hi < s.length; hi++) { h ^= s.charCodeAt(hi); h = Math.imul(h, 16777619) >>> 0; }
        return ('00000000' + h.toString(16)).slice(-8);
      };
      return 'h:' + f(str, 2166136261) + f('s2|' + str, 3735928559);
    };
    return { correct: !!want && (got === want || (got.indexOf('h:') === 0 && got === csHash(want))), digitsCorrect: null, digitsPossible: null };
  }

  function renderSequenceOrder(item, ctx) {
    var L = ctx.L || {};
    var el = ctx.el;
    var fmt = ctx.fmt;
    var isCheck = !!ctx.check;
    // 2026-11-29: a step named "Step 1: Proposal" (or "1. ...", or just "First") told its own place, on the card and
    // in every control's name. That lead-in is not shown: a name that is nothing else is dropped, and the text is
    // kept when nothing else is left of it. The stored order is untouched (it goes by step id).
    var plainStep = function (value, isName) {
      var whole = String(value == null ? '' : value);
      var cut = whole.replace(/^\s*(?:(?:step|stage|phase|part)\s*#?\d{1,2}\s*(?:[:.)\u2013\u2014-]+\s*|$)|\(?#?\d{1,2}[.):]\s+)/i, '');
      if (isName && /^\s*(?:#?\d{1,2}|first|second|third|fourth|fifth|sixth|seventh|eighth|last|final|1st|2nd|3rd|[4-8]th)\s*[:.)]?\s*$/i.test(cut)) return '';
      return isName || cut.replace(/\s+/g, '') ? cut : whole;
    };
    var rawSteps = (Array.isArray(item.steps) ? item.steps : []).map(function (s) {
      var shown = {};
      Object.keys(s || {}).forEach(function (k) { shown[k] = s[k]; });
      shown.label = plainStep(shown.label, true);
      shown.text = plainStep(shown.text, false);
      return shown;
    });

    var shuffleSteps = function (list, seedText) {
      var out = list.slice();
      if (out.length < 2) return out;
      var h = 2166136261 >>> 0;
      var s = String(seedText || 'sq');
      for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
      var st = h || 1;
      for (var k = out.length - 1; k > 0; k--) {
        st = (Math.imul(st, 1664525) + 1013904223) >>> 0;
        var j = Math.floor((st / 4294967296) * (k + 1));
        var tmp = out[k]; out[k] = out[j]; out[j] = tmp;
      }
      var same = out.every(function (x, idx) { return x === list[idx]; });
      if (same) { var first = out.shift(); out.push(first); }
      return out;
    };

    var initialOrder = isCheck ? rawSteps.slice() : shuffleSteps(rawSteps, String(item.id || 'sq'));
    var current = initialOrder.slice();
    var grades = Object.create(null);
    var movingIdx = -1;
    var locked = false;
    var hintVisible = false;
    var root = ctx.root;

    var promptEl = el('p', { class: 'sw-prompt', text: item.prompt || L.sq_directions || 'Put these steps in order.' });
    var dirEl = el('p', { class: 'muted sw-sub', text: L.sq_directions || '' });
    var hintBox = (!ctx.check && item.hint) ? el('p', { class: 'sw-hint', hidden: true, 'data-sq-hint': '', text: item.hint }) : null;
    var hintBtn = (!ctx.check && item.hint) ? el('button', {
      type: 'button',
      class: 'sw-btn-sm',
      'data-sq-hint-btn': '',
      'aria-expanded': 'false',
      on: {
        click: function () {
          hintVisible = !hintVisible;
          hintBox.hidden = !hintVisible;
          hintBtn.setAttribute('aria-expanded', hintVisible ? 'true' : 'false');
          hintBtn.textContent = hintVisible ? (L.sq_hint_hide || 'Hide hint') : (L.sq_hint_show || 'Show hint');
          if (hintVisible && ctx.support) ctx.support('hint_shown');
        },
      },
      text: L.sq_hint_show || 'Show hint',
    }) : null;
    var exVisible = false;
    var exBox = (!ctx.check && item.workedExample) ? el('div', { class: 'sw-example', hidden: true, 'data-sq-example': '' }, [
      el('strong', { text: 'Worked example: ' }),
      el('span', { text: item.workedExample }),
    ]) : null;
    var exBtn = (!ctx.check && item.workedExample) ? el('button', {
      type: 'button',
      class: 'sw-btn-sm',
      'data-sq-example-btn': '',
      'aria-expanded': 'false',
      on: {
        click: function () {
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

    var listEl = el('ol', { class: 'sq-list', 'data-sq-list': '' });
    var revealBox = el('div', { class: 'sw-reveal', hidden: true, 'data-sq-reveal': '' });

    var focusStepControl = function (stepId, prefer) {
      var order = prefer === 'up'
        ? ['[data-sq-up="' + stepId + '"]', '[data-sq-down="' + stepId + '"]', '[data-sq-slot="' + stepId + '"]']
        : prefer === 'down'
          ? ['[data-sq-down="' + stepId + '"]', '[data-sq-up="' + stepId + '"]', '[data-sq-slot="' + stepId + '"]']
          : prefer === 'cancel'
            ? ['[data-sq-cancel="' + stepId + '"]', '[data-sq-pick="' + stepId + '"]', '[data-sq-slot="' + stepId + '"]']
            : prefer === 'pick'
              ? ['[data-sq-pick="' + stepId + '"]', '[data-sq-slot="' + stepId + '"]']
              : ['[data-sq-slot="' + stepId + '"]', '[data-sq-up="' + stepId + '"]', '[data-sq-down="' + stepId + '"]'];
      for (var i = 0; i < order.length; i++) {
        var target = listEl.querySelector(order[i]);
        if (target && !target.disabled && typeof target.focus === 'function') { target.focus(); return; }
      }
    };

    var moveTo = function (fromIdx, toIdx, prefer) {
      if (locked || fromIdx === toIdx || fromIdx < 0 || toIdx < 0 || fromIdx >= current.length || toIdx >= current.length) return;
      var moved = current.splice(fromIdx, 1)[0];
      current.splice(toIdx, 0, moved);
      grades = Object.create(null);
      movingIdx = -1;
      paint();
      ctx.announce((moved.label || moved.text) + ' moved to position ' + (toIdx + 1) + ' of ' + current.length + '.');
      focusStepControl(moved.id, prefer || 'slot');
    };

    var paint = function () {
      listEl.textContent = '';
      current.forEach(function (step, idx) {
        var grade = grades[step.id] || '';
        var isPicked = movingIdx === idx;
        var slotSel = el('select', {
          class: 'sq-slot',
          'data-sq-slot': step.id,
          'aria-label': (L.sq_slot_label || 'Position for step') + ' ' + (step.label || step.text),
          disabled: locked,
          on: { change: function () { moveTo(idx, Number(slotSel.value), 'slot'); } },
        }, current.map(function (_, pos) {
          return el('option', { value: String(pos), text: '#' + (pos + 1) });
        }));
        slotSel.value = String(idx);

        var upBtn = el('button', {
          type: 'button',
          class: 'sw-btn-sm',
          'data-sq-up': step.id,
          disabled: locked || idx === 0,
          'aria-label': 'Move ' + (step.label || step.text) + ' up',
          on: { click: function () { moveTo(idx, idx - 1, 'up'); } },
          text: L.sq_up || 'Up',
        });
        var downBtn = el('button', {
          type: 'button',
          class: 'sw-btn-sm',
          'data-sq-down': step.id,
          disabled: locked || idx === current.length - 1,
          'aria-label': 'Move ' + (step.label || step.text) + ' down',
          on: { click: function () { moveTo(idx, idx + 1, 'down'); } },
          text: L.sq_down || 'Down',
        });

        var placeAction = null;
        if (!locked) {
          if (movingIdx < 0) {
            placeAction = el('button', {
              type: 'button',
              class: 'sw-btn-sm',
              'data-sq-pick': step.id,
              on: { click: function () { movingIdx = idx; paint(); focusStepControl(step.id, 'cancel'); ctx.announce('Selected ' + (step.label || step.text) + '. Choose a slot button to place it.'); } },
              text: L.sq_select || 'Place',
            });
          } else if (isPicked) {
            placeAction = el('button', {
              type: 'button',
              class: 'sw-btn-sm',
              'data-sq-cancel': step.id,
              'aria-pressed': 'true',
              on: { click: function () { movingIdx = -1; paint(); focusStepControl(step.id, 'pick'); } },
              text: L.sq_cancel_select || 'Cancel',
            });
          } else {
            placeAction = el('button', {
              type: 'button',
              class: 'sw-btn-sm sq-place-target',
              'data-sq-place-at': String(idx),
              on: { click: function () { moveTo(movingIdx, idx, 'up'); } },
              text: fmt(L.sq_place_here || 'Place at #{n}', { n: idx + 1 }),
            });
          }
        }

        var badge = grade ? el('span', {
          class: 'sw-badge ' + (grade === 'right' ? 'is-right' : 'is-wrong'),
          'data-sq-grade': grade,
          text: grade === 'right' ? (L.sq_badge_right || 'In place') : (L.sq_badge_wrong || 'Check position'),
        }) : null;

        var anchorOk = !isCheck && grade === 'right' && (idx === 0 || idx === current.length - 1);
        listEl.appendChild(el('li', {
          class: 'sq-row' + (isPicked ? ' is-selected' : '') + (grade === 'right' ? ' is-right' : grade === 'wrong' ? ' is-wrong' : '') + (anchorOk ? ' is-anchor-ok' : ''),
          'data-sq-step': step.id,
          'data-seq-anchor-ok': anchorOk ? '1' : null,
        }, [
          el('span', { class: 'sq-num', 'aria-hidden': 'true', text: String(idx + 1) }),
          el('div', { class: 'sq-body' }, [
            step.label ? el('strong', { class: 'sq-label', text: step.label }) : null,
            el('span', { class: 'sq-text', text: step.text }),
            badge,
          ]),
          el('div', { class: 'sq-controls' }, [upBtn, downBtn, slotSel, placeAction]),
        ]));
      });
    };

    var checkBtn = el('button', {
      type: 'button',
      class: 'primary',
      'data-sq-check': '',
      on: {
        click: function () {
          if (locked) return;
          if (isCheck) {
            var idsStr = current.map(function (s) { return s.id; }).join(',');
            var res = ctx.answer(idsStr);
            if (res === 'recorded' || res === 'correct' || res === 'missed') {
              locked = true;
              checkBtn.disabled = true;
              resetBtn.disabled = true;
              paint();
            }
            return;
          }
          var right = 0;
          current.forEach(function (st, idx) {
            if (Number(st.order) === idx) { right++; grades[st.id] = 'right'; }
            else grades[st.id] = 'wrong';
          });
          var orderNums = current.map(function (st) { return Number(st.order) + 1; }).join(',');
          var summary = (right + '/' + current.length + ' | order:' + orderNums).slice(0, 80);
          var allRight = right === current.length;
          var outcome = ctx.answer(summary, allRight, {
            correctText: L.sq_all_right || 'Every step is in the right order.',
            retryText: fmt(L.sq_try_again || '{right} of {total} steps are in the right place.', { right: right, total: current.length }),
            missedText: L.sq_revealed || 'Here is the order from first to last.',
          });
          if (outcome === 'retry' && !isCheck && seqAnchorCue) {
            var firstOk = current.length > 0 && Number(current[0].order) === 0;
            var lastOk = current.length > 1 && Number(current[current.length - 1].order) === current.length - 1;
            seqAnchorCue.textContent = (firstOk && lastOk)
              ? 'First and last anchors are locked in place! Now order the middle steps (Next / Then).'
              : (firstOk ? 'Step 1 is locked in! Find what happens last, then arrange the middle steps.'
                : (lastOk ? 'The last step is locked in! Find what happens first, then arrange the middle steps.'
                  : 'Anchor strategy: lock Step 1 (First) and the final step (Finally) first, then check Next / Then.'));
            seqAnchorCue.hidden = false;
            if (typeof ctx.support === 'function') ctx.support('diag_seq_anchor');
          }
          if (outcome === 'correct' || outcome === 'missed') {
            locked = true;
            checkBtn.disabled = true;
            resetBtn.disabled = true;
          }
          paint();
        },
      },
      text: L.sq_check || 'Check order',
    });

    var resetBtn = el('button', {
      type: 'button',
      'data-sq-reset': '',
      on: {
        click: function () {
          if (locked) return;
          current = initialOrder.slice();
          grades = Object.create(null);
          movingIdx = -1;
          if (ctx.feedback) ctx.feedback('');
          paint();
          ctx.announce('Sequence reset.');
        },
      },
      text: L.sq_reset || 'Reset order',
    });

    var seqAnchorCue = !isCheck ? el('p', {
      class: 'muted',
      'data-seq-anchor-cue': '1',
      role: 'status',
      'aria-live': 'polite',
      style: 'margin:8px 0;padding:8px 12px;border-radius:10px;border:1.5px solid var(--accent);background:var(--soft);font-weight:600',
      hidden: true,
    }) : null;
    root.appendChild(promptEl);
    if (dirEl.textContent) root.appendChild(dirEl);
    var sqTools = [hintBtn, exBtn].filter(Boolean);
    if (sqTools.length) root.appendChild(el('div', { class: 'row sw-tools-row' }, sqTools));
    if (hintBox) root.appendChild(hintBox);
    if (exBox) root.appendChild(exBox);
    if (seqAnchorCue) root.appendChild(seqAnchorCue);
    root.appendChild(listEl);
    root.appendChild(el('div', { class: 'row sw-actions' }, [checkBtn, resetBtn]));
    root.appendChild(revealBox);
    paint();

    return {
      reveal: function (correctOrAnswer) {
        locked = true;
        checkBtn.disabled = true;
        resetBtn.disabled = true;
        if (correctOrAnswer === true) { paint(); return; }
        var ordered = [];
        if (typeof correctOrAnswer === 'string' && correctOrAnswer.indexOf(',') >= 0) {
          var byId = Object.create(null);
          rawSteps.forEach(function (s) { byId[s.id] = s; });
          correctOrAnswer.split(',').forEach(function (id) { if (byId[id]) ordered.push(byId[id]); });
        } else {
          ordered = rawSteps.slice().sort(function (a, b) { return Number(a.order) - Number(b.order); });
        }
        revealBox.textContent = '';
        revealBox.appendChild(el('h3', { class: 'sw-h3', text: L.sq_answer_heading || 'Order from first to last' }));
        revealBox.appendChild(el('ol', { class: 'sw-reveal-list' }, ordered.map(function (s) {
          return el('li', { text: (s.label ? s.label + ': ' : '') + s.text });
        })));
        revealBox.hidden = false;
        paint();
      },
    };
  }

  function scoreSequenceOrder(item, answer, response) {
    var want = String(answer == null ? '' : answer).trim();
    var got = String(response == null ? '' : response).trim();
    return { correct: !!want && got === want, digitsCorrect: null, digitsPossible: null };
  }

  function renderTieredWriting(item, ctx) {
    var L = ctx.L || {};
    var el = ctx.el;
    var fmt = ctx.fmt;
    var doc = ctx.root.ownerDocument;
    var win = doc && doc.defaultView;
    var root = ctx.root;

    var frames = Array.isArray(item.frames) && item.frames.length ? item.frames : ['One key idea is ___.'];
    var starters = Array.isArray(item.starters) ? item.starters : [];
    var wordBank = Array.isArray(item.wordBank) ? item.wordBank : [];
    var checklist = Array.isArray(item.checklist) ? item.checklist : [];
    var minWords = Math.max(1, Number(item.minWords) || 12);
    var activeLevel = item.defaultLevel === 'starters' || item.defaultLevel === 'independent' ? item.defaultLevel : 'frames';
    var locked = false;
    var warnedShort = false;
    var lastBlank = null;
    var blankInputs = [];
    var frameSegments = [];
    var checkedBoxes = Object.create(null);
    var supportLogged = false;

    var levelLabelOf = function (lvl) {
      if (lvl === 'frames') return L.tw_level_frames || 'Level 1: Full Sentence Frames + Word Bank';
      if (lvl === 'starters') return L.tw_level_starters || 'Level 2: Sentence Starters + Checklist';
      return L.tw_level_independent || 'Level 3: Independent + Checklist';
    };
    var levelTagOf = function (lvl) {
      return lvl === 'frames' ? 'L1(frames)' : lvl === 'starters' ? 'L2(starters)' : 'L3(indep)';
    };
    var levelSupportKey = function (lvl) {
      return lvl === 'frames' ? 'scaffold_frames' : lvl === 'starters' ? 'scaffold_starters' : 'scaffold_independent';
    };

    var countWords = function (text) {
      var clean = String(text || '').replace(/\s+/g, ' ').trim();
      return clean ? clean.split(' ').length : 0;
    };

    var assembleFramesText = function () {
      var lines = [];
      frameSegments.forEach(function (seg) {
        var parts = [];
        var hasFilled = false;
        seg.forEach(function (piece) {
          if (typeof piece === 'string') {
            parts.push(piece);
          } else {
            var val = String(piece.value || '').trim();
            if (val) hasFilled = true;
            parts.push(val || '___');
          }
        });
        if (hasFilled || !blankInputs.length) lines.push(parts.join('').replace(/\s+/g, ' ').trim());
      });
      return lines.join(' ').trim();
    };

    var editorId = 'tw-ed-' + String(item.id || 'w').replace(/[^a-z0-9_-]+/gi, '_');
    var editor = el('textarea', {
      id: editorId,
      class: 'tw-editor',
      rows: '6',
      'data-tw-editor': '',
      'aria-label': L.tw_editor_label || 'Your response',
      on: { input: function () { warnedShort = false; updateCount(); } },
    });

    var currentText = function () {
      if (activeLevel === 'frames') {
        var filled = assembleFramesText();
        return filled.replace(/___/g, '').replace(/\s+/g, ' ').trim();
      }
      return String(editor.value || '').replace(/\s+/g, ' ').trim();
    };

    var countEl = el('p', { class: 'tw-count', role: 'status', 'aria-live': 'polite', 'data-tw-wordcount': '' });
    var previewEl = el('p', { class: 'tw-preview', 'data-tw-preview': '' });
    var printSheet = el('section', { class: 'tw-print-sheet', 'data-tw-print': '', 'aria-label': L.tw_print_heading || 'Student Writing Sheet' });

    // Wave 4 (2026-12-26): Transparent Zero-AI Structural Revision Coach (Practice only)
    var transitionBank = Array.isArray(item.transitionBank) ? item.transitionBank : [];
    var coachBox = !ctx.check ? el('section', { class: 'tw-revision-coach', 'data-tw-revision-coach': '', 'aria-label': 'Writing checklist', style: 'margin:10px 0;padding:10px 12px;border:1.5px solid var(--line);border-radius:12px;background:var(--soft)' }) : null;
    var coachPills = !ctx.check ? {
      bounds: el('span', { 'data-tw-rc': 'bounds', style: 'display:inline-block;margin:2px 6px 2px 0;padding:4px 9px;border-radius:999px;border:1.5px solid var(--line);font-size:.82rem;font-weight:700', text: '\u25CB Capital and end mark' }),
      trans: el('span', { 'data-tw-rc': 'trans', style: 'display:inline-block;margin:2px 6px 2px 0;padding:4px 9px;border-radius:999px;border:1.5px solid var(--line);font-size:.82rem;font-weight:700', text: '\u25CB Transition / connector' }),
      vocab: wordBank.length ? el('span', { 'data-tw-rc': 'vocab', style: 'display:inline-block;margin:2px 6px 2px 0;padding:4px 9px;border-radius:999px;border:1.5px solid var(--line);font-size:.82rem;font-weight:700', text: '\u25CB Unit words used: 0' }) : null,
      variety: el('span', { 'data-tw-rc': 'variety', style: 'display:inline-block;margin:2px 6px 2px 0;padding:4px 9px;border-radius:999px;border:1.5px solid var(--line);font-size:.82rem;font-weight:700', text: '\u25CB Varied sentence starters' }),
      rhythm: el('span', { 'data-tw-rc': 'rhythm', style: 'display:inline-block;margin:2px 6px 2px 0;padding:4px 9px;border-radius:999px;border:1.5px solid var(--line);font-size:.82rem;font-weight:700', text: '\u25CB Sentence rhythm' }),
    } : null;
    var coachTipEl = !ctx.check ? el('p', { 'data-tw-rc-tip': '', class: 'muted', style: 'margin:6px 0 0;font-size:.84rem', hidden: true, text: '' }) : null;
    var acadSpotEl = !ctx.check ? el('p', { 'data-tw-acad-words': '', class: 'muted', style: 'margin:4px 0 0;font-size:.84rem;font-weight:700', hidden: true, text: '' }) : null;
    if (coachBox && coachPills) {
      coachBox.appendChild(el('p', { style: 'margin:0 0 6px;font-size:.86rem;font-weight:700', text: 'Writing checklist \u2014 your teacher reviews your ideas' }));
      coachBox.appendChild(el('div', {}, [coachPills.bounds, coachPills.trans, coachPills.vocab, coachPills.variety, coachPills.rhythm].filter(Boolean)));
      if (acadSpotEl) coachBox.appendChild(acadSpotEl);
      if (coachTipEl) coachBox.appendChild(coachTipEl);
    }
    var refreshRevisionCoach = function (text) {
      if (!coachPills) return;
      var val = String(text || '').trim();
      var sents = val ? (val.match(/[^.!?]+[.!?]+/g) || []) : [];
      var hasBounds = sents.length > 0 && /^[A-Z"\u201c]/.test(val) && /[.!?]["'\u201d]?$/.test(val);
      var low = val.toLowerCase();
      function hasPhrase(phrase) {
        var key = String(phrase || '').trim().toLowerCase().replace(/,$/, '');
        if (!key) return false;
        var escaped = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        return new RegExp('(^|[^a-z0-9\\u00c0-\\u02af])' + escaped + '($|[^a-z0-9\\u00c0-\\u02af])').test(low);
      }
      var hasTrans = /\b(?:first|next|then|finally|because|however|although|therefore|for example|in addition|also|in conclusion|for these reasons|meanwhile|consequently|on the other hand|furthermore)\b/i.test(val)
        || transitionBank.some(hasPhrase);
      var usedVocab = wordBank.filter(hasPhrase);
      var repeatStarter = false;
      var repeatedWord = '';
      if (sents.length >= 3) {
        var firsts = sents.map(function (s) { return (s.trim().split(/\s+/)[0] || '').toLowerCase().replace(/[^a-z]/g, ''); });
        for (var si = 0; si <= firsts.length - 3; si++) {
          if (firsts[si] && firsts[si] === firsts[si + 1] && firsts[si] === firsts[si + 2]) { repeatStarter = true; repeatedWord = firsts[si]; break; }
        }
      }
      var sentWordCounts = sents.map(function (s) { return countWords(s); }).filter(function (n) { return n > 0; });
      var longestSent = sentWordCounts.length ? Math.max.apply(null, sentWordCounts) : 0;
      var shortestSent = sentWordCounts.length ? Math.min.apply(null, sentWordCounts) : 0;
      var hasRunOn = longestSent >= 35;
      var rhythmOk = sentWordCounts.length >= 2 && !hasRunOn && (longestSent - shortestSent >= 3);
      var varietyOk = sents.length >= 2 && !repeatStarter && sents.some(function (s) { return s.trim().split(/\s+/)[0].toLowerCase() !== sents[0].trim().split(/\s+/)[0].toLowerCase(); });
      coachPills.bounds.textContent = (hasBounds ? '\u2713 ' : '\u25CB ') + 'Capital and end mark';
      coachPills.bounds.style.borderColor = hasBounds ? '#065f46' : 'var(--line)';
      coachPills.trans.textContent = (hasTrans ? '\u2713 ' : '\u25CB ') + 'Transition / connector';
      coachPills.trans.style.borderColor = hasTrans ? '#065f46' : 'var(--line)';
      if (coachPills.vocab) {
        coachPills.vocab.textContent = (usedVocab.length > 0 ? '\u2713 ' : '\u25CB ') + 'Unit words used: ' + usedVocab.length + '/' + wordBank.length;
        coachPills.vocab.style.borderColor = usedVocab.length > 0 ? '#065f46' : 'var(--line)';
      }
      coachPills.variety.textContent = (repeatStarter ? '! Vary repeated starter' : (varietyOk ? '\u2713 Varied sentence starters' : '\u25CB Varied sentence starters'));
      coachPills.variety.style.borderColor = repeatStarter ? '#b45309' : (varietyOk ? '#065f46' : 'var(--line)');
      if (coachPills.rhythm) {
        coachPills.rhythm.textContent = hasRunOn ? ('! Long sentence (' + longestSent + ' words)') : (rhythmOk ? '\u2713 Varied sentence length' : '\u25CB Sentence rhythm');
        coachPills.rhythm.style.borderColor = hasRunOn ? '#b45309' : (rhythmOk ? '#065f46' : 'var(--line)');
      }
      if (coachTipEl) {
        if (repeatStarter && repeatedWord) {
          coachTipEl.textContent = 'Tip: 3 sentences start with "' + repeatedWord + '". Try a transition from your bank or combine two ideas.';
          coachTipEl.hidden = false;
        } else if (hasRunOn) {
          coachTipEl.textContent = 'Tip: One sentence is ' + longestSent + ' words long. Read it aloud with the Ear Test and split it into two clear sentences.';
          coachTipEl.hidden = false;
        } else {
          coachTipEl.textContent = '';
          coachTipEl.hidden = true;
        }
      }
      if (acadSpotEl) {
        var foundAcad = [];
        var seenAcad = Object.create(null);
        var addHit = function (tok) {
          var c = String(tok || '').trim().replace(/,$/, '');
          var k = c.toLowerCase();
          if (c && !seenAcad[k] && foundAcad.length < 10) { seenAcad[k] = true; foundAcad.push(c); }
        };
        usedVocab.forEach(addHit);
        transitionBank.forEach(function (t) {
          var cleanT = String(t || '').trim().replace(/,$/, '');
          if (hasPhrase(cleanT)) addHit(cleanT);
        });
        var commonAcad = ['evidence', 'because', 'however', 'although', 'therefore', 'for example', 'in addition', 'in conclusion', 'consequently', 'furthermore', 'meanwhile'];
        commonAcad.forEach(function (t) {
          if (new RegExp('\\b' + t.replace(/\s+/g, '\\s+') + '\\b', 'i').test(val)) addHit(t);
        });
        if (foundAcad.length) {
          acadSpotEl.textContent = '\u2605 Academic words & transitions used (' + foundAcad.length + '): ' + foundAcad.join(', ');
          acadSpotEl.hidden = false;
        } else {
          acadSpotEl.textContent = '';
          acadSpotEl.hidden = true;
        }
      }
    };

    var syncPrintSheet = function () {
      var text = activeLevel === 'frames' ? assembleFramesText() : String(editor.value || '').trim();
      var wc = countWords(currentText());
      var checksDone = Object.keys(checkedBoxes).filter(function (k) { return checkedBoxes[k]; }).length;
      printSheet.textContent = '';
      printSheet.appendChild(el('h3', { class: 'sw-h3', text: item.word || L.tw_print_heading || 'Student Writing Sheet' }));
      printSheet.appendChild(el('p', { class: 'tw-print-meta', text: levelLabelOf(activeLevel) + ' | Words: ' + wc + (checklist.length ? ' | Self-check: ' + checksDone + '/' + checklist.length : '') }));
      printSheet.appendChild(el('p', { class: 'tw-print-prompt', text: 'Prompt: ' + (item.prompt || '') }));
      if (item.passage) {
        printSheet.appendChild(el('p', { class: 'tw-print-passage', text: (item.passageTitle ? item.passageTitle + ': ' : '') + item.passage }));
      }
      printSheet.appendChild(el('div', { class: 'tw-print-body', 'data-tw-print-text': '', text: text || '(No response entered yet.)' }));
    };

    var updateCount = function () {
      var text = currentText();
      resetDraftTools(text);
      var wc = countWords(text);
      countEl.textContent = fmt(L.tw_words_count || 'Words: {count} (goal: {goal})', { count: wc, goal: minWords });
      if (activeLevel === 'frames') {
        var assembled = assembleFramesText();
        previewEl.textContent = assembled || 'Fill in the blanks above to build your response.';
      }
      refreshRevisionCoach(text);
      syncPrintSheet();
    };

    // Level 1 panel: Full Sentence Frames + Word Bank
    var insertIntoBlank = function (target, word) {
      var cur = String(target.value || '');
      if (!cur.trim()) {
        target.value = word;
        return;
      }
      var s = typeof target.selectionStart === 'number' ? target.selectionStart : cur.length;
      var e = typeof target.selectionEnd === 'number' ? target.selectionEnd : cur.length;
      var before = cur.slice(0, s);
      var after = cur.slice(e);
      var lead = before && !/\s$/.test(before) ? ' ' : '';
      var trail = after && !/^\s/.test(after) ? ' ' : '';
      var ins = lead + word + trail;
      target.value = before + ins + after;
      var caret = before.length + ins.length;
      try { target.setSelectionRange(caret, caret); } catch (_) {}
    };
    var framesPanel = el('div', { class: 'tw-panel', 'data-tw-panel': 'frames' });
    var bankWrap = null;
    if (wordBank.length) {
      bankWrap = el('div', { class: 'tw-bank', 'data-tw-bank': '' }, [
        el('p', { class: 'sw-label', text: L.tw_word_bank || 'Word bank (tap a word to insert it)' }),
        el('div', { class: 'row tw-chips' }, wordBank.map(function (w) {
          return el('button', {
            type: 'button',
            class: 'sw-chip',
            'data-tw-bank-word': w,
            on: {
              click: function () {
                if (locked) return;
                var target = lastBlank && !lastBlank.disabled ? lastBlank : null;
                if (!target) {
                  for (var bi = 0; bi < blankInputs.length; bi++) {
                    if (!String(blankInputs[bi].value || '').trim()) { target = blankInputs[bi]; break; }
                  }
                }
                if (!target && blankInputs.length) target = blankInputs[0];
                if (target) {
                  insertIntoBlank(target, w);
                  warnedShort = false;
                  if (ctx.support) ctx.support('word_bank_tap');
                  updateCount();
                  target.focus();
                }
              },
            },
            text: w,
          });
        })),
      ]);
      framesPanel.appendChild(bankWrap);
    }

    var blankIdx = 0;
    var onBlankEnter = function (ev, idx) {
      if (locked || !ev || ev.key !== 'Enter' || ev.repeat || ev.isComposing || ev.keyCode === 229 || ev.ctrlKey || ev.metaKey || ev.altKey) return;
      if (idx + 1 < blankInputs.length) {
        ev.preventDefault();
        try { blankInputs[idx + 1].focus(); } catch (_) {}
      }
    };
    var framesList = el('div', { class: 'tw-frames' });
    frames.forEach(function (frameStr) {
      var seg = [];
      var lineEl = el('p', { class: 'tw-frame-line' });
      var parts = String(frameStr).split(/(_{2,}|\[\s*blank\s*\]|\(\s*blank\s*\))/i);
      var hadBlank = false;
      parts.forEach(function (part) {
        if (/^(?:_{2,}|\[\s*blank\s*\]|\(\s*blank\s*\))$/i.test(part)) {
          hadBlank = true;
          var myN = ++blankIdx;
          var myIdx = myN - 1;
          var inp = el('input', {
            type: 'text',
            class: 'tw-blank',
            'data-tw-blank': String(myIdx),
            'aria-label': fmt(L.tw_blank_label || 'Blank {n}', { n: myN }),
            autocomplete: 'off',
            on: {
              focus: function () { lastBlank = inp; },
              input: function () { warnedShort = false; updateCount(); },
              keydown: function (ev) { onBlankEnter(ev, myIdx); },
            },
          });
          blankInputs.push(inp);
          seg.push(inp);
          lineEl.appendChild(inp);
        } else if (part) {
          seg.push(part);
          lineEl.appendChild(doc.createTextNode(part));
        }
      });
      if (!hadBlank) {
        var extraN = ++blankIdx;
        var extraIdx = extraN - 1;
        var extraInp = el('input', {
          type: 'text',
          class: 'tw-blank',
          'data-tw-blank': String(extraIdx),
          'aria-label': fmt(L.tw_blank_label || 'Blank {n}', { n: extraN }),
          autocomplete: 'off',
          on: {
            focus: function () { lastBlank = extraInp; },
            input: function () { warnedShort = false; updateCount(); },
            keydown: function (ev) { onBlankEnter(ev, extraIdx); },
          },
        });
        blankInputs.push(extraInp);
        seg.push(' ');
        seg.push(extraInp);
        lineEl.appendChild(doc.createTextNode(' '));
        lineEl.appendChild(extraInp);
      }
      frameSegments.push(seg);
      framesList.appendChild(lineEl);
    });
    framesPanel.appendChild(framesList);
    framesPanel.appendChild(el('p', { class: 'sw-label', text: L.tw_preview_label || 'Your assembled writing' }));
    framesPanel.appendChild(previewEl);

    // Level 2 & Level 3 writing panel
    var startersBox = el('div', { class: 'tw-starters', 'data-tw-starters': '' }, [
      el('p', { class: 'sw-label', text: L.tw_starters_label || 'Sentence starters (tap to add)' }),
      el('div', { class: 'row tw-chips' }, starters.map(function (st) {
        return el('button', {
          type: 'button',
          class: 'sw-chip',
          'data-tw-starter': st,
          on: {
            click: function () {
              if (locked) return;
              var cur = String(editor.value || '');
              var prefix = cur && !/\s$/.test(cur) ? cur + ' ' : cur;
              editor.value = prefix + st + ' ';
              warnedShort = false;
              if (ctx.support) ctx.support('starter_tap');
              updateCount();
              editor.focus();
            },
          },
          text: st,
        });
      })),
    ]);

    var checklistWrap = el('fieldset', { class: 'tw-checklist', 'data-tw-checklist': '' }, [
      el('legend', { text: L.tw_checklist_label || 'Self-check checklist' }),
    ].concat(checklist.map(function (cText, ci) {
      var cbId = 'tw-chk-' + String(item.id || 'w').replace(/[^a-z0-9_-]+/gi, '_') + '-' + ci;
      var cb = el('input', {
        type: 'checkbox',
        id: cbId,
        'data-tw-check': String(ci),
        on: {
          change: function () {
            if (locked) { cb.checked = !!checkedBoxes[ci]; return; }
            checkedBoxes[ci] = !!cb.checked;
            if (cb.checked && ctx.support) ctx.support('checklist_checked');
            syncPrintSheet();
          },
        },
      });
      return el('label', { class: 'tw-check-row', for: cbId }, [cb, el('span', { text: cText })]);
    })));

    var editorPanel = el('div', { class: 'tw-panel', 'data-tw-panel': 'editor' }, [
      startersBox,
      el('label', { class: 'sw-label', for: editorId, text: L.tw_editor_label || 'Your response' }),
      editor,
      checklistWrap,
    ]);

    var levelBtns = {};
    var levels = ['frames', 'starters', 'independent'];
    var applyLevel = function (nextLevel, userAction) {
      if (locked) return;
      var prev = activeLevel;
      if (prev === 'frames' && nextLevel !== 'frames' && !String(editor.value || '').trim()) {
        var carried = assembleFramesText().replace(/___/g, '').replace(/\s+/g, ' ').trim();
        if (carried) editor.value = carried;
      }
      activeLevel = nextLevel;
      levels.forEach(function (lvl) {
        if (levelBtns[lvl]) levelBtns[lvl].setAttribute('aria-pressed', lvl === activeLevel ? 'true' : 'false');
      });
      framesPanel.hidden = activeLevel !== 'frames';
      editorPanel.hidden = activeLevel === 'frames';
      startersBox.hidden = activeLevel !== 'starters';
      warnedShort = false;
      if (userAction && prev !== activeLevel) {
        if (ctx.support) ctx.support('scaffold_switch');
        ctx.announce('Switched to ' + levelLabelOf(activeLevel) + '.');
      }
      updateCount();
    };

    var switcher = el('div', {
      class: 'tw-levels',
      role: 'group',
      'aria-label': L.tw_level_group || 'Writing support level',
    }, levels.map(function (lvl) {
      var btn = el('button', {
        type: 'button',
        class: 'tw-level-btn',
        'data-tw-level': lvl,
        'aria-pressed': lvl === activeLevel ? 'true' : 'false',
        on: { click: function () { applyLevel(lvl, true); } },
        text: levelLabelOf(lvl),
      });
      levelBtns[lvl] = btn;
      return btn;
    }));

    var submitBtn = el('button', {
      type: 'button',
      class: 'primary',
      'data-tw-submit': '',
      on: {
        click: function () {
          if (locked) return;
          var text = currentText();
          var wc = countWords(text);
          if (wc === 0) {
            var emptyMsg = L.tw_empty_warn || 'Write a response before finishing.';
            if (ctx.feedback) ctx.feedback(emptyMsg);
            ctx.announce(emptyMsg);
            return;
          }
          if (wc < minWords && !warnedShort && !ctx.check) {
            warnedShort = true;
            var shortMsg = fmt(L.tw_short_warn || 'You have {count} words (goal: {goal}). Press Finish writing again to turn it in.', { count: wc, goal: minWords });
            if (ctx.feedback) ctx.feedback(shortMsg);
            ctx.announce(shortMsg);
            return;
          }
          if (!supportLogged && ctx.support) {
            supportLogged = true;
            ctx.support(levelSupportKey(activeLevel));
          }
          var checksDone = Object.keys(checkedBoxes).filter(function (k) { return checkedBoxes[k]; }).length;
          var prefix = levelTagOf(activeLevel) + ' ' + wc + 'w' + (checklist.length ? ' c' + checksDone + '/' + checklist.length : '') + ': ';
          var resp = (prefix + text).slice(0, 600);
          var outcome = ctx.check
            ? ctx.answer(resp)
            : ctx.answer(resp, true, { correctText: L.tw_done_note || 'Writing saved in your session results.' });
          if (outcome === 'correct' || outcome === 'missed' || outcome === 'recorded') {
            locked = true;
            submitBtn.disabled = true;
            editor.readOnly = true;
            blankInputs.forEach(function (b) { b.readOnly = true; });
            levels.forEach(function (lvl) { if (levelBtns[lvl]) levelBtns[lvl].disabled = true; });
            Array.prototype.forEach.call(root.querySelectorAll('[data-tw-check],[data-tw-bank-word],[data-tw-starter]'), function (ctrl) { ctrl.disabled = true; });
            syncPrintSheet();
          }
        },
      },
      text: L.tw_submit || 'Finish writing',
    });

    var earTestBtn = (!ctx.check && typeof ctx.speakText === 'function') ? el('button', {
      type: 'button',
      'data-tw-ear-test': '',
      on: {
        click: function () {
          var txt = currentText();
          if (txt) {
            if (ctx.support) ctx.support('ear_test_read_aloud');
            ctx.speakText(txt, earTestBtn);
          }
        },
      },
      text: L.tw_ear_test || 'Hear my draft (Ear Test)',
    }) : null;

    var printBtn = el('button', {
      type: 'button',
      'data-tw-print-btn': '',
      on: {
        click: function () {
          syncPrintSheet();
          if (ctx.support) ctx.support('print_writing');
          try { if (win && typeof win.print === 'function') win.print(); } catch (_) {}
        },
      },
      text: L.tw_print || 'Print my writing',
    });

    // Wave 4 Stage 1: Interactive Mentor Deconstruction (Practice only, optional)
    var mentorPanel = null;
    var mentorItems = (!ctx.check && Array.isArray(item.mentorText) && item.mentorText.length) ? item.mentorText : [];
    if (mentorItems.length) {
      var roleSet = [];
      mentorItems.forEach(function (m) { if (roleSet.indexOf(m.role) < 0) roleSet.push(m.role); });
      var activeRole = roleSet[0] || '';
      var roleBtns = [];
      var mStatus = el('p', { class: 'muted', role: 'status', 'aria-live': 'polite', style: 'margin:6px 0 0;font-size:.86rem', text: 'Select a part label below, then tap each model sentence to spot how the mentor paragraph is built.' });
      var roleBar = el('div', { class: 'row', style: 'gap:6px;margin:6px 0 8px', role: 'group', 'aria-label': 'Mentor part labels' }, roleSet.map(function (role) {
        var rb = el('button', {
          type: 'button',
          class: 'sw-chip',
          'data-tw-mentor-role': role,
          'aria-pressed': role === activeRole ? 'true' : 'false',
          text: '[' + role.toUpperCase() + ']',
          on: {
            click: function () {
              activeRole = role;
              roleBtns.forEach(function (x) { x.setAttribute('aria-pressed', x.getAttribute('data-tw-mentor-role') === role ? 'true' : 'false'); });
            },
          },
        });
        roleBtns.push(rb);
        return rb;
      }));
      var mList = el('div', { style: 'display:grid;gap:6px' }, mentorItems.map(function (m, mi) {
        var tagSpan = el('span', { 'data-tw-mentor-tag': String(mi), style: 'font-weight:800;margin-inline-end:6px', text: '[?]' });
        return el('button', {
          type: 'button',
          'data-tw-mentor-sent': String(mi),
          style: 'text-align:start;padding:8px 10px;border:1.5px solid var(--line);border-radius:10px;background:var(--card);color:var(--ink);font:inherit;cursor:pointer',
          on: {
            click: function () {
              if (activeRole === m.role) {
                tagSpan.textContent = '\u2713 [' + m.role.toUpperCase() + ']';
                mStatus.textContent = 'Nice spot! That sentence is the ' + m.role + '.';
                if (ctx.support) ctx.support('mentor_deconstruct');
              } else {
                mStatus.textContent = 'Try another label for that sentence (Hint: look for ' + m.role + ').';
              }
            },
          },
        }, [tagSpan, el('span', { text: m.text })]);
      }));
      mentorPanel = el('details', { class: 'tw-mentor-details', 'data-tw-mentor-studio': '', style: 'margin:8px 0;padding:10px 12px;border:1.5px solid var(--accent);border-radius:12px;background:var(--soft)' }, [
        el('summary', { style: 'font-weight:700;cursor:pointer;min-height:44px;padding-block:.5rem', text: 'Label the parts of a model paragraph' }),
        roleBar,
        mList,
        mStatus,
      ]);
    }

    // Wave 4 Stage 2: Graphic Planner -> Draft Auto-Transfer (Practice only, optional)
    var plannerPanel = null;
    var plannerFields = (!ctx.check && Array.isArray(item.plannerFields) && item.plannerFields.length) ? item.plannerFields : [];
    if (plannerFields.length) {
      var pInputs = [];
      var pGrid = el('div', { style: 'display:grid;gap:8px;margin:8px 0' }, plannerFields.map(function (pf) {
        var inp = el('input', {
          type: 'text',
          maxlength: '240',
          'data-tw-plan-input': pf.id,
          placeholder: pf.placeholder || ('Jot quick notes for ' + pf.label + '...'),
          style: 'width:100%;padding:8px 10px;border:1.5px solid var(--line);border-radius:8px;font:inherit;background:var(--card);color:var(--ink)',
        });
        pInputs.push(inp);
        return el('label', { style: 'display:grid;gap:3px;font-weight:700;font-size:.9rem' }, [
          el('span', { text: pf.label }),
          inp,
        ]);
      }));
      var moveBtn = el('button', {
        type: 'button',
        class: 'sw-btn-sm',
        'data-tw-plan-move': '',
        text: 'Add my notes to the draft',
        on: {
          click: function () {
            if (locked) return;
            var chunks = pInputs.map(function (inp) { return String(inp.value || '').trim(); }).filter(Boolean);
            if (!chunks.length) { pInputs[0].focus(); if (ctx.announce) ctx.announce('Write a note first.'); return; }
            var joined = chunks.map(function (c) { return /[.!?]$/.test(c) ? c : (c + '.'); }).join(' ');
            if (activeLevel === 'frames') applyLevel('starters', false);
            var cur = String(editor.value || '').trim();
            editor.value = (cur ? (cur + ' ' + joined) : joined);
            if (ctx.support) ctx.support('planner_to_draft');
            updateCount();
            editor.focus();
          },
        },
      });
      plannerPanel = el('details', { class: 'tw-planner-details', 'data-tw-planner': '', style: 'margin:8px 0;padding:10px 12px;border:1.5px solid var(--line);border-radius:12px;background:var(--card)' }, [
        el('summary', { style: 'font-weight:700;cursor:pointer;min-height:44px;padding-block:.5rem', text: 'Plan your ideas' }),
        pGrid,
        moveBtn,
      ]);
    }

    // Wave 4 Stage 3: Click-to-Insert Transition Bank
    var transitionWrap = (!ctx.check && transitionBank.length) ? el('div', { class: 'tw-transitions', 'data-tw-transitions': '', style: 'margin:8px 0' }, [
      el('p', { class: 'sw-label', text: 'Transitions (tap to insert into your draft)' }),
      el('div', { class: 'row tw-chips' }, transitionBank.map(function (tr) {
        return el('button', {
          type: 'button',
          class: 'sw-chip',
          'data-tw-transition': tr,
          text: '+ ' + tr,
          on: {
            click: function () {
              if (locked) return;
              if (activeLevel === 'frames' && blankInputs.length) {
                var target = lastBlank && !lastBlank.disabled ? lastBlank : blankInputs[0];
                insertIntoBlank(target, tr);
                target.focus();
              } else {
                var cur = String(editor.value || '');
                var sep = cur && !/\s$/.test(cur) ? ' ' : '';
                editor.value = cur + sep + tr + ' ';
                editor.focus();
              }
              if (ctx.support) ctx.support('transition_tap');
              updateCount();
            },
          },
        });
      })),
    ]) : null;

    var hintBox = (!ctx.check && item.hint) ? el('p', { class: 'sw-hint', hidden: true, 'data-tw-hint': '', text: item.hint }) : null;
    var hintBtn = (!ctx.check && item.hint) ? el('button', {
      type: 'button',
      class: 'sw-btn-sm',
      'data-tw-hint-btn': '',
      'aria-expanded': 'false',
      on: {
        click: function () {
          var show = hintBox.hidden;
          hintBox.hidden = !show;
          hintBtn.setAttribute('aria-expanded', show ? 'true' : 'false');
          hintBtn.textContent = show ? (L.cs_hint_hide || 'Hide hint') : (L.cs_hint_show || 'Show hint');
          if (show && ctx.support) ctx.support('hint');
        },
      },
      text: L.cs_hint_show || 'Show hint',
    }) : null;
    var exBox = (!ctx.check && item.workedExample) ? el('div', { class: 'sw-example', hidden: true, 'data-tw-example': '' }, [
      el('strong', { text: 'Worked example: ' }),
      el('span', { text: item.workedExample }),
    ]) : null;
    var exBtn = (!ctx.check && item.workedExample) ? el('button', {
      type: 'button',
      class: 'sw-btn-sm',
      'data-tw-example-btn': '',
      'aria-expanded': 'false',
      on: {
        click: function () {
          var show = exBox.hidden;
          exBox.hidden = !show;
          exBox.setAttribute('role', 'status');
          exBtn.setAttribute('aria-expanded', show ? 'true' : 'false');
          exBtn.textContent = show ? 'Hide worked example' : 'See worked example';
          if (typeof ctx.announce === 'function') ctx.announce(show ? ('Worked example shown. ' + exBox.textContent) : 'Worked example hidden.');
          if (show && !exBox._exLogged) { exBox._exLogged = true; if (ctx.support) ctx.support('workedExample'); }
        },
      },
      text: 'See worked example',
    }) : null;
    if (item.passage) {
      root.appendChild(el('section', { class: 'tw-passage', 'aria-label': item.passageTitle || 'Source text' }, [
        item.passageTitle ? el('h3', { class: 'sw-h3', text: item.passageTitle }) : null,
        el('p', { class: 'tw-passage-body', text: item.passage }),
      ]));
    }
    root.appendChild(el('p', { class: 'sw-prompt', text: item.prompt || '' }));
    root.appendChild(el('p', { class: 'muted sw-sub', text: L.tw_directions || '' }));
    var twTools = [hintBtn, exBtn].filter(Boolean);
    if (twTools.length) root.appendChild(el('div', { class: 'row sw-tools-row' }, twTools));
    if (hintBox) root.appendChild(hintBox);
    if (exBox) root.appendChild(exBox);
    if (Number(item.fadeStep) > 0 && Number(item.fadeTotal) > 1) {
      root.appendChild(el('p', {
        class: 'muted',
        'data-tw-fade-badge': String(item.fadeStep),
        style: 'margin:6px 0;padding:6px 10px;border-radius:8px;border:1px solid var(--accent);background:var(--soft);font-weight:600;font-size:0.9rem',
        text: 'Gradual release — Prompt ' + item.fadeStep + ' of ' + item.fadeTotal + ': starts at ' + levelLabelOf(activeLevel) + ' (you can adjust anytime).',
      }));
    }
    // Wave 7 (2026-12-26): Optional Sentence-Combining Mini-Warm-Up (WWC Writing to Read strong-evidence routine)
    var combinePanel = null;
    var combineList = (!ctx.check && Array.isArray(item.combineWarmup) && item.combineWarmup.length) ? item.combineWarmup : [];
    if (combineList.length) {
      var cwRows = combineList.map(function (cw, ci) {
        var cwInp = el('input', {
          type: 'text',
          'data-tw-combine-input': String(ci),
          maxlength: '240',
          'aria-label': 'Combined sentence ' + (ci + 1), placeholder: 'Write one sentence',
          style: 'width:100%;padding:8px 10px;border:1.5px solid var(--line);border-radius:8px;font:inherit;background:var(--card);color:var(--ink)',
        });
        var cwModel = cw.model ? el('p', { class: 'muted', 'data-tw-combine-model': String(ci), hidden: true, style: 'margin:4px 0 0;font-size:.86rem', text: 'Example — ' + cw.model }) : null;
        var cwBtns = [];
        if (cwModel) {
          cwBtns.push(el('button', {
            type: 'button',
            class: 'sw-btn-sm',
            'data-tw-combine-compare': String(ci),
            text: 'Show example',
            'aria-expanded': 'false',
            on: { click: function (event) {
              cwModel.hidden = !cwModel.hidden;
              event.currentTarget.setAttribute('aria-expanded', String(!cwModel.hidden));
              event.currentTarget.textContent = cwModel.hidden ? 'Show example' : 'Hide example';
              if (!cwModel.hidden && ctx.support) ctx.support('sentence_combine_warmup');
            } },
          }));
        }
        cwBtns.push(el('button', {
          type: 'button',
          class: 'sw-btn-sm',
          'data-tw-combine-insert': String(ci),
          text: 'Add sentence to draft',
          on: {
            click: function () {
              if (locked) return;
              var val = String(cwInp.value || '').trim();
              if (!val) { cwInp.focus(); if (ctx.announce) ctx.announce('Write a combined sentence first.'); return; }
              if (activeLevel === 'frames') applyLevel('starters', false);
              editor.value = editor.value ? (editor.value.replace(/\s+$/, '') + ' ' + val) : val;
              if (ctx.support) ctx.support('sentence_combine_warmup');
              updateCount();
              editor.focus();
            },
          },
        }));
        return el('div', { style: 'margin:6px 0;padding:8px 10px;border-radius:8px;border:1px solid var(--line);background:var(--card)' }, [
          el('p', { style: 'margin:0 0 4px;font-size:.9rem', text: 'Sentence A: ' + cw.a }),
          el('p', { style: 'margin:0 0 6px;font-size:.9rem', text: 'Sentence B: ' + cw.b + '   (Try ' + cw.cue + ')' }),
          el('label', { class: 'sw-label' }, [el('span', { text: 'Combined sentence ' + (ci + 1) }), cwInp]),
          el('div', { class: 'row', style: 'margin-top:6px;gap:6px' }, cwBtns),
          cwModel,
        ]);
      });
      combinePanel = el('details', { class: 'tw-combine-details', 'data-tw-combine-warmup': '', style: 'margin:8px 0;padding:10px 12px;border:1.5px solid var(--line);border-radius:12px;background:var(--soft)' }, [
        el('summary', { style: 'font-weight:700;cursor:pointer;min-height:44px;padding-block:.5rem', text: 'Practice combining two sentences' }),
      ].concat(cwRows));
    }

    if (mentorPanel) root.appendChild(mentorPanel);
    if (combinePanel) root.appendChild(combinePanel);
    if (plannerPanel) root.appendChild(plannerPanel);
    root.appendChild(switcher);
    if (transitionWrap) root.appendChild(transitionWrap);
    root.appendChild(framesPanel);
    root.appendChild(editorPanel);
    if (coachBox) root.appendChild(coachBox);
    root.appendChild(countEl);
    // A rejected or unavailable copy API leaves the draft selectable. Keep the
    // student's own editor and the answer used for scoring untouched.
    var manualDraft = null;
    var copyRequest = 0;
    function resetDraftTools(text) {
      copyRequest++;
      if (manualDraft) {
        manualDraft.remove();
        manualDraft = null;
      }
      if (copyDraftBtn) {
        copyDraftBtn.textContent = 'Copy clean draft';
        copyDraftBtn.disabled = !text;
      }
      if (downloadDraftBtn) {
        downloadDraftBtn.textContent = 'Save draft (.txt)';
        downloadDraftBtn.disabled = !text;
      }
    }
    function offerManualCopy(txt, notice) {
      var field = el('textarea', {
        rows: '4', readonly: '', 'data-tw-manual-copy': '',
        style: 'display:block;width:100%;min-width:0;box-sizing:border-box;margin-top:6px;font:inherit',
      });
      field.value = txt;
      manualDraft = el('label', { class: 'tw-preview', 'data-tw-copy-help': '' }, [
        el('span', { text: notice + ' Use Copy on the selected text below.' }), field,
      ]);
      root.insertBefore(manualDraft, printSheet);
      field.focus();
      field.select();
    }
    var copyDraftBtn = !ctx.check ? el('button', {
      type: 'button',
      'data-tw-copy-draft': '',
      text: 'Copy clean draft',
      on: {
        click: function () {
          var txt = currentText();
          resetDraftTools(txt);
          if (!txt) return;
          var request = copyRequest;
          var offerSelection = function () {
            if (request === copyRequest && root.isConnected !== false) {
              offerManualCopy(txt, 'Your browser could not copy this draft.');
            }
          };
          try {
            win.navigator.clipboard.writeText(txt).then(function () {
              if (request !== copyRequest || root.isConnected === false) return;
              copyDraftBtn.textContent = 'Draft copied';
              if (typeof ctx.announce === 'function') ctx.announce('Draft copied.');
              win.setTimeout(function () {
                if (request === copyRequest) copyDraftBtn.textContent = 'Copy clean draft';
              }, 2000);
            }, offerSelection);
          } catch (_) { offerSelection(); }
        },
      },
    }) : null;
    var downloadDraftBtn = !ctx.check ? el('button', {
      type: 'button',
      'data-tw-download-draft': '',
      text: 'Save draft (.txt)',
      on: {
        click: function () {
          var txt = currentText();
          resetDraftTools(txt);
          if (!txt) return;
          var out = [
            String(item.word || 'My Writing Draft').trim(),
            item.prompt ? ('Prompt: ' + String(item.prompt).trim()) : '',
            '',
            txt,
            '',
          ].filter(function (v, idx) { return idx !== 1 || !!v; }).join('\n');
          try {
            var BlobCtor = win && win.Blob ? win.Blob : (typeof Blob === 'function' ? Blob : null);
            var UrlApi = win && win.URL ? win.URL : (typeof URL !== 'undefined' ? URL : null);
            if (BlobCtor && UrlApi && typeof UrlApi.createObjectURL === 'function') {
              var slug = String(item.word || 'my-draft').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 36) || 'my-draft';
              var blob = new BlobCtor([out], { type: 'text/plain;charset=utf-8' });
              var url = UrlApi.createObjectURL(blob);
              var a = doc.createElement('a');
              a.href = url;
              a.download = slug + '-draft.txt';
              doc.body.appendChild(a);
              a.click();
              doc.body.removeChild(a);
              if (win && typeof win.setTimeout === 'function') {
                win.setTimeout(function () { try { UrlApi.revokeObjectURL(url); } catch (_) {} }, 1500);
              }
              downloadDraftBtn.textContent = 'Download started';
              if (typeof ctx.announce === 'function') ctx.announce('Draft download started.');
              var request = copyRequest;
              win.setTimeout(function () {
                if (request === copyRequest) downloadDraftBtn.textContent = 'Save draft (.txt)';
              }, 2000);
              return;
            }
          } catch (_) {}
          offerManualCopy(txt, 'Your browser could not start the download.');
        },
      },
    }) : null;
    root.appendChild(el('div', { class: 'row sw-actions' }, [submitBtn, earTestBtn, copyDraftBtn, downloadDraftBtn, printBtn].filter(Boolean)));
    root.appendChild(printSheet);
    applyLevel(activeLevel, false);

    return {
      reveal: function () {
        locked = true;
        submitBtn.disabled = true;
        editor.readOnly = true;
        blankInputs.forEach(function (b) { b.readOnly = true; });
        levels.forEach(function (lvl) { if (levelBtns[lvl]) levelBtns[lvl].disabled = true; });
        Array.prototype.forEach.call(root.querySelectorAll('[data-tw-check],[data-tw-bank-word],[data-tw-starter]'), function (ctrl) { ctrl.disabled = true; });
        syncPrintSheet();
      },
    };
  }

  function scoreTieredWriting(item, answer, response) {
    var got = String(response == null ? '' : response).trim();
    return { correct: got.length > 0, digitsCorrect: null, digitsPossible: null };
  }

  // Self-contained UDL Choice Board renderer (bundles concept_sort, sequence_order, cloze_short, tiered_writing)
  function renderChoiceBoard(item, ctx) {
    var L = ctx.L || {};
    var el = ctx.el;
    var fmt = ctx.fmt;
    var doc = ctx.root.ownerDocument;
    var win = doc && doc.defaultView;
    var pathways = Array.isArray(item.pathways) ? item.pathways : [];
    var root = ctx.root;

    var chosen = null;
    var done = false;
    var subHandle = null;
    var modalityLogged = Object.create(null);

    var goalBanner = el('section', { class: 'cb-goal', 'data-cb-goal': '', 'aria-label': L.cb_goal_label || 'Learning goal' }, [
      el('p', { class: 'cb-goal-kicker', text: L.cb_goal_label || 'Learning goal' }),
      el('p', { class: 'cb-goal-text', text: item.goal || item.prompt || '' }),
    ]);

    var pickerWrap = el('section', { class: 'cb-picker', 'data-cb-picker': '' });
    var activeBar = el('div', { class: 'cb-active-bar', hidden: true, 'data-cb-active': '' });
    var activeTitleEl = el('p', { class: 'cb-active-title' });
    var switchBtn = el('button', {
      type: 'button',
      class: 'sw-btn-sm',
      'data-cb-switch': '',
      on: {
        click: function () {
          if (done) return;
          if (ctx.support) ctx.support('modality_switch');
          if (typeof ctx.keys === 'function') ctx.keys(null);
          chosen = null;
          subHandle = null;
          stageEl.textContent = '';
          activeBar.hidden = true;
          pickerWrap.hidden = false;
          if (ctx.feedback) ctx.feedback('');
          ctx.announce(L.cb_pick_heading || 'Choose how to show what you know.');
          var firstCard = pickerWrap.querySelector('button');
          if (firstCard && typeof firstCard.focus === 'function') firstCard.focus();
        },
      },
      text: L.cb_switch || 'Switch pathway',
    });
    activeBar.appendChild(activeTitleEl);
    activeBar.appendChild(switchBtn);
    var stageEl = el('div', { class: 'cb-stage', 'data-cb-stage': '' });

    var makeWrappedCtx = function (path) {
      return Object.assign({}, ctx, {
        root: stageEl,
        answer: function (resp, isCorrect, opts) {
          if (!modalityLogged[path.kind] && ctx.support) {
            modalityLogged[path.kind] = true;
            ctx.support('modality_' + path.kind);
          }
          var tagged = ('mod:' + path.kind + ' | ' + String(resp == null ? '' : resp)).slice(0, 600);
          var out = ctx.check ? ctx.answer(tagged) : ctx.answer(tagged, isCorrect, opts);
          if (out === 'correct' || out === 'missed' || out === 'recorded') {
            done = true;
            switchBtn.hidden = true;
          }
          return out;
        },
      });
    };

    var appendSubHint = function (subItem, subCtx, showLbl, hideLbl) {
      if (subCtx.check || !subItem) return;
      var hasHint = !!(subItem.hint && String(subItem.hint).trim());
      var hasEx = !!(subItem.workedExample && String(subItem.workedExample).trim());
      if (!hasHint && !hasEx) return;
      var tools = [];
      var hintBox = null;
      if (hasHint) {
        var hintVisible = false;
        hintBox = el('p', { class: 'sw-hint', hidden: true, 'data-cb-hint': '', text: subItem.hint });
        var hintBtn = el('button', {
          type: 'button',
          class: 'sw-btn-sm',
          'data-cb-hint-btn': '',
          'aria-expanded': 'false',
          on: {
            click: function () {
              hintVisible = !hintVisible;
              hintBox.hidden = !hintVisible;
              hintBtn.setAttribute('aria-expanded', hintVisible ? 'true' : 'false');
              hintBtn.textContent = hintVisible ? (hideLbl || 'Hide hint') : (showLbl || 'Show hint');
              if (hintVisible && subCtx.support) subCtx.support('hint_shown');
            },
          },
          text: showLbl || 'Show hint',
        });
        tools.push(hintBtn);
      }
      var exBox = null;
      if (hasEx) {
        var exVisible = false;
        exBox = el('div', { class: 'sw-example', hidden: true, 'data-cb-example': '' }, [
          el('strong', { text: 'Worked example: ' }),
          el('span', { text: subItem.workedExample }),
        ]);
        var exBtn = el('button', {
          type: 'button',
          class: 'sw-btn-sm',
          'data-cb-example-btn': '',
          'aria-expanded': 'false',
          on: {
            click: function () {
              exVisible = !exVisible;
              exBox.hidden = !exVisible;
              exBox.setAttribute('role', 'status');
              exBtn.setAttribute('aria-expanded', exVisible ? 'true' : 'false');
              exBtn.textContent = exVisible ? 'Hide worked example' : 'See worked example';
              if (typeof subCtx.announce === 'function') subCtx.announce(exVisible ? ('Worked example shown. ' + exBox.textContent) : 'Worked example hidden.');
              if (exVisible && !exBox._exLogged) { exBox._exLogged = true; if (subCtx.support) subCtx.support('workedExample'); }
            },
          },
          text: 'See worked example',
        });
        tools.push(exBtn);
      }
      if (tools.length) subCtx.root.appendChild(el('div', { class: 'row sw-tools-row' }, tools));
      if (hintBox) subCtx.root.appendChild(hintBox);
      if (exBox) subCtx.root.appendChild(exBox);
    };

    var parsePathKey = function (rawKey, kind) {
      if (typeof rawKey !== 'string' || !rawKey.trim()) return null;
      if (rawKey.trim().charAt(0) === '{') {
        try {
          var parsed = JSON.parse(rawKey, function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; });
          if (parsed && typeof parsed === 'object' && Object.prototype.hasOwnProperty.call(parsed, kind)) return parsed[kind];
        } catch (_) {}
      }
      return rawKey;
    };

    var runConceptSortPath = function (subItem, subCtx) {
      var cats = Array.isArray(subItem.categories) ? subItem.categories : [];
      var isSubCheck = !!subCtx.check;
      // 2026-11-29: as in renderConceptSort. The cards come out in a mixed order fixed by the item's id (before, group
      // by group). In a check a card does not wear a group's own marker, and no card shows its detail line when any
      // detail repeats a word of a group's name or description.
      var cards = (Array.isArray(subItem.cards) ? subItem.cards : []).slice();
      if (cards.length > 1) {
        var listed = cards.slice();
        var mh = 2166136261 >>> 0, ms = 'cs-cards|' + String(subItem.id || item.id || 'cs');
        for (var mi = 0; mi < ms.length; mi++) { mh ^= ms.charCodeAt(mi); mh = Math.imul(mh, 16777619) >>> 0; }
        var mst = mh || 1;
        for (var mk = cards.length - 1; mk > 0; mk--) {
          mst = (Math.imul(mst, 1664525) + 1013904223) >>> 0;
          var mj = Math.floor((mst / 4294967296) * (mk + 1));
          var mt = cards[mk]; cards[mk] = cards[mj]; cards[mj] = mt;
        }
        if (cards.every(function (x, idx) { return x === listed[idx]; })) cards.push(cards.shift());
      }
      var groupMarks = Object.create(null);
      cats.forEach(function (g) { if (g.icon) groupMarks[String(g.icon)] = true; });
      var keyWords = function (text) {
        var skip = ' the and for with into from that this its their your are was has have own out off down over under not but can all any each other where when what who how than then ';
        var out = [];
        String(text == null ? '' : text).toLowerCase().split(/[^a-z0-9\u00c0-\uffff]+/).forEach(function (w) {
          if (w.length < 3 || skip.indexOf(' ' + w + ' ') >= 0) return;
          var stem = w.replace(/(?:ing|ed|es|s)$/, '');
          out.push(stem.length >= 3 ? stem : w);
        });
        return out;
      };
      var hideDetails = false;
      if (isSubCheck) {
        var groupWords = Object.create(null);
        cats.forEach(function (g) { keyWords(String(g.label || '') + ' ' + String(g.description || '')).forEach(function (w) { groupWords[w] = true; }); });
        hideDetails = cards.some(function (c) { return keyWords(c.detail).some(function (w) { return groupWords[w] === true; }); });
      }
      var cardIcon = function (card) { return isSubCheck && card.icon && groupMarks[String(card.icon)] === true ? '' : card.icon; };
      var cardDetail = function (card) { return hideDetails ? '' : card.detail; };
      var placed = Object.create(null);
      var grades = Object.create(null);
      var selectedId = '';
      var locked = false;
      var catById = Object.create(null);
      cats.forEach(function (g) { catById[g.id] = g; });
      var cardById = Object.create(null);
      cards.forEach(function (c) { cardById[c.id] = c; });
      var makeIcon = function (icon) {
        if (!icon) return null;
        if (String(icon).indexOf('data:image/') === 0) return el('img', { class: 'cs-icon-img', src: icon, alt: '' });
        return el('span', { class: 'cs-icon', 'aria-hidden': 'true', text: icon });
      };
      var tray = el('section', { class: 'cs-tray', 'aria-label': L.cs_tray_title || 'Cards to sort' });
      var bins = el('div', { class: 'cs-bins', 'data-cs-bins': '' });
      var revealBox = el('div', { class: 'sw-reveal', hidden: true, 'data-cs-reveal': '' });
      var focusCard = function (cid, prefer) {
        var sels = prefer === 'select'
          ? ['[data-cs-select="' + cid + '"]', '[data-cs-card-btn="' + cid + '"]']
          : ['[data-cs-card-btn="' + cid + '"]', '[data-cs-select="' + cid + '"]'];
        for (var i = 0; i < sels.length; i++) {
          var n = subCtx.root.querySelector(sels[i]);
          if (n && !n.disabled && typeof n.focus === 'function') { n.focus(); return; }
        }
        if (chk && !chk.disabled && typeof chk.focus === 'function') chk.focus();
      };
      var assign = function (cid, gid, prefer) {
        if (locked || !cardById[cid]) return;
        if (gid && catById[gid]) {
          placed[cid] = gid;
          delete grades[cid];
          selectedId = '';
          if (subCtx.announce) subCtx.announce(cardById[cid].text + ' placed in ' + catById[gid].label + '.');
        } else {
          delete placed[cid];
          delete grades[cid];
          if (subCtx.announce) subCtx.announce(cardById[cid].text + ' returned to unsorted cards.');
        }
        paint();
        focusCard(cid, prefer || 'btn');
      };
      var cardNode = function (card, inBin) {
        var isSel = selectedId === card.id;
        var gr = isSubCheck ? '' : (grades[card.id] || '');
        var sel = el('select', {
          class: 'cs-select',
          'data-cs-select': card.id,
          'aria-label': fmt(L.cs_choose_group || 'Category for {card}', { card: card.text }),
          disabled: locked,
          on: { change: function () { assign(card.id, sel.value, 'select'); } },
        }, [el('option', { value: '', text: L.cs_unsorted_option || 'Not placed yet' })].concat(cats.map(function (g) {
          return el('option', { value: g.id, text: g.label });
        })));
        sel.value = placed[card.id] || '';
        return el('div', {
          class: 'cs-card' + (isSel ? ' is-selected' : '') + (gr === 'right' ? ' is-right' : gr === 'wrong' ? ' is-wrong' : ''),
          'data-cs-card': card.id,
          draggable: locked ? 'false' : 'true',
          on: { dragstart: function (ev) { if (!locked) { selectedId = card.id; try { if (ev.dataTransfer) ev.dataTransfer.setData('text/plain', card.id); } catch (_) {} } } },
        }, [
          el('button', {
            type: 'button',
            class: 'cs-card-pick',
            'data-cs-card-btn': card.id,
            'aria-pressed': isSel ? 'true' : 'false',
            disabled: locked,
            on: { click: function () { if (!locked) { selectedId = isSel ? '' : card.id; paint(); focusCard(card.id, 'btn'); if (selectedId && subCtx.announce) subCtx.announce(fmt(L.cs_selected_note || 'Selected {card}. Choose a category.', { card: card.text })); } } },
          }, [makeIcon(cardIcon(card)), el('span', { class: 'cs-card-body' }, [el('span', { class: 'cs-card-text', text: card.text }), cardDetail(card) ? el('span', { class: 'cs-card-detail', text: cardDetail(card) }) : null])]),
          gr ? el('span', { class: 'sw-badge ' + (gr === 'right' ? 'is-right' : 'is-wrong'), 'data-cs-grade': gr, text: gr === 'right' ? (L.cs_badge_right || 'Matches') : (L.cs_badge_wrong || 'Try another group') }) : null,
          el('div', { class: 'cs-card-controls' }, [sel, inBin && !locked ? el('button', { type: 'button', class: 'sw-btn-sm cs-remove', on: { click: function () { assign(card.id, '', 'btn'); } }, text: L.cs_remove || 'Move back' }) : null]),
        ]);
      };
      var paint = function () {
        tray.textContent = '';
        bins.textContent = '';
        var un = cards.filter(function (c) { return !placed[c.id]; });
        tray.appendChild(el('h3', { class: 'sw-h3', text: (L.cs_tray_title || 'Cards to sort') + ' (' + un.length + ')' }));
        tray.appendChild(un.length ? el('div', { class: 'cs-card-grid', 'data-cs-tray': '' }, un.map(function (c) { return cardNode(c, false); })) : el('p', { class: 'muted', text: L.cs_tray_empty || 'All cards placed.' }));
        cats.forEach(function (g) {
          var inG = cards.filter(function (c) { return placed[c.id] === g.id; });
          var b = el('section', {
            class: 'cs-bin' + (selectedId && !locked ? ' is-ready' : ''),
            'data-cs-bin': g.id,
            'aria-label': g.label,
            on: {
              dragover: function (ev) { if (!locked) { ev.preventDefault(); b.classList.add('is-over'); } },
              dragleave: function () { b.classList.remove('is-over'); },
              drop: function (ev) {
                if (locked) return;
                ev.preventDefault();
                b.classList.remove('is-over');
                var dragged = '';
                try { dragged = ev.dataTransfer ? ev.dataTransfer.getData('text/plain') : ''; } catch (_) {}
                assign(dragged || selectedId, g.id);
              },
            },
          }, [
            el('div', { class: 'cs-bin-head' }, [makeIcon(g.icon), el('div', { class: 'cs-bin-titles' }, [el('h3', { class: 'sw-h3', text: g.label + ' (' + inG.length + ')' }), g.description ? el('p', { class: 'muted cs-bin-desc', text: g.description }) : null])]),
            !locked ? el('button', { type: 'button', class: 'sw-btn-sm cs-place-btn', 'data-cs-place': g.id, hidden: !selectedId, on: { click: function () { if (selectedId) assign(selectedId, g.id); } }, text: (L.cs_place_here || 'Place here') + ': ' + g.label }) : null,
            el('div', { class: 'cs-bin-cards' }, inG.map(function (c) { return cardNode(c, true); })),
          ]);
          bins.appendChild(b);
        });
      };
      var chk = el('button', {
        type: 'button',
        class: 'primary',
        'data-cs-check': '',
        on: {
          click: function () {
            if (locked) return;
            var left = cards.filter(function (c) { return !placed[c.id]; }).length;
            if (left > 0) { var m = fmt(L.cs_unsorted || 'Place {left} more card(s).', { left: left }); if (subCtx.feedback) subCtx.feedback(m); subCtx.announce(m); return; }
            if (isSubCheck) {
              var sortedCards = cards.slice().sort(function (a, b) { return String(a.id).localeCompare(String(b.id)); });
              var canonical = sortedCards.map(function (c) { return c.id + '=' + placed[c.id]; }).join(';');
              var csHash = function (str) {
                var f = function (s, seed) {
                  var h = seed >>> 0;
                  for (var hi = 0; hi < s.length; hi++) { h ^= s.charCodeAt(hi); h = Math.imul(h, 16777619) >>> 0; }
                  return ('00000000' + h.toString(16)).slice(-8);
                };
                return 'h:' + f(str, 2166136261) + f('s2|' + str, 3735928559);
              };
              var cRes = subCtx.answer(canonical.length <= 56 ? canonical : csHash(canonical));
              if (cRes === 'correct' || cRes === 'missed' || cRes === 'recorded') { locked = true; chk.disabled = true; }
              paint();
              return;
            }
            var right = 0, misses = [];
            cards.forEach(function (c) {
              if (placed[c.id] === c.category) { right++; grades[c.id] = 'right'; }
              else { grades[c.id] = 'wrong'; misses.push(c.text.slice(0, 12) + '->' + (catById[placed[c.id]] ? catById[placed[c.id]].label.slice(0, 10) : placed[c.id])); }
            });
            var ok = right === cards.length;
            var res = subCtx.answer(ok ? (right + '/' + cards.length + ' sorted') : (right + '/' + cards.length + ' ' + misses.join(',')), ok, {
              correctText: L.cs_all_right || 'Every card is in the right group.',
              retryText: fmt(L.cs_try_again || '{right} of {total} cards match.', { right: right, total: cards.length }),
              missedText: L.cs_revealed || 'Here is where each card belongs.',
            });
            if (res === 'correct' || res === 'missed' || res === 'recorded') { locked = true; chk.disabled = true; }
            paint();
          },
        },
        text: L.cs_check || 'Check my sort',
      });
      subCtx.root.appendChild(el('p', { class: 'sw-prompt', text: subItem.prompt || '' }));
      appendSubHint(subItem, subCtx, L.cs_hint_show, L.cs_hint_hide);
      subCtx.root.appendChild(tray);
      subCtx.root.appendChild(bins);
      subCtx.root.appendChild(el('div', { class: 'row sw-actions' }, [chk]));
      subCtx.root.appendChild(revealBox);
      paint();
      if (typeof subCtx.keys === 'function') {
        subCtx.keys(function (key) {
          if (locked || !selectedId) return false;
          if (key === 'Escape') {
            var prev = selectedId;
            selectedId = '';
            paint();
            focusCard(prev, 'btn');
            if (subCtx.announce) subCtx.announce('Selection cleared.');
            return true;
          }
          if (/^[1-6]$/.test(String(key))) {
            var idx = Number(key) - 1;
            if (idx >= 0 && idx < cats.length) {
              assign(selectedId, cats[idx].id, 'btn');
              return true;
            }
          }
          return false;
        });
      }
      return {
        reveal: function (ok) {
          locked = true; chk.disabled = true;
          if (ok !== true) {
            var keyMap = Object.create(null);
            var keyStr = parsePathKey(ok, 'concept_sort');
            if (typeof keyStr === 'string' && keyStr.indexOf('=') >= 0) {
              keyStr.split(';').forEach(function (pair) {
                var parts = pair.split('=');
                if (parts.length === 2) keyMap[parts[0]] = parts[1];
              });
            } else {
              cards.forEach(function (c) { if (c.category) keyMap[c.id] = c.category; });
            }
            revealBox.textContent = '';
            revealBox.appendChild(el('h3', { class: 'sw-h3', text: L.cs_revealed || 'Here is where each card belongs.' }));
            revealBox.appendChild(el('ul', { class: 'sw-reveal-list' }, cards.map(function (c) {
              var gid = keyMap[c.id] || '';
              return el('li', { text: c.text + ' — ' + (catById[gid] ? catById[gid].label : gid) });
            })));
            revealBox.hidden = false;
          }
          paint();
        },
      };
    };

    var runSequencePath = function (subItem, subCtx) {
      // 2026-11-29: as in renderSequenceOrder, a lead-in that tells a step's own place ("Step 1:", "1.", a name that
      // is only "First") is not shown.
      var plainStep = function (value, isName) {
        var whole = String(value == null ? '' : value);
        var cut = whole.replace(/^\s*(?:(?:step|stage|phase|part)\s*#?\d{1,2}\s*(?:[:.)\u2013\u2014-]+\s*|$)|\(?#?\d{1,2}[.):]\s+)/i, '');
        if (isName && /^\s*(?:#?\d{1,2}|first|second|third|fourth|fifth|sixth|seventh|eighth|last|final|1st|2nd|3rd|[4-8]th)\s*[:.)]?\s*$/i.test(cut)) return '';
        return isName || cut.replace(/\s+/g, '') ? cut : whole;
      };
      var rawSteps = (Array.isArray(subItem.steps) ? subItem.steps : []).map(function (s) {
        var shown = {};
        Object.keys(s || {}).forEach(function (k) { shown[k] = s[k]; });
        shown.label = plainStep(shown.label, true);
        shown.text = plainStep(shown.text, false);
        return shown;
      });
      var isSubCheck = !!subCtx.check;
      var cur = rawSteps.slice();
      if (!isSubCheck && cur.length > 1) {
        var h = 2166136261 >>> 0, s = String(subItem.id || item.id || 'sq');
        for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
        var st = h || 1;
        for (var k = cur.length - 1; k > 0; k--) {
          st = (Math.imul(st, 1664525) + 1013904223) >>> 0;
          var j = Math.floor((st / 4294967296) * (k + 1));
          var t = cur[k]; cur[k] = cur[j]; cur[j] = t;
        }
        if (cur.every(function (x, idx) { return x === rawSteps[idx]; })) cur.push(cur.shift());
      }
      var grades = Object.create(null);
      var locked = false;
      var listEl = el('ol', { class: 'sq-list', 'data-sq-list': '' });
      var revealBox = el('div', { class: 'sw-reveal', hidden: true, 'data-sq-reveal': '' });
      var focusSeq = function (sid, prefer) {
        var sels = prefer === 'up'
          ? ['[data-sq-up="' + sid + '"]', '[data-sq-down="' + sid + '"]', '[data-sq-slot="' + sid + '"]']
          : prefer === 'down'
            ? ['[data-sq-down="' + sid + '"]', '[data-sq-up="' + sid + '"]', '[data-sq-slot="' + sid + '"]']
            : ['[data-sq-slot="' + sid + '"]', '[data-sq-up="' + sid + '"]', '[data-sq-down="' + sid + '"]'];
        for (var i = 0; i < sels.length; i++) {
          var t = listEl.querySelector(sels[i]);
          if (t && !t.disabled && typeof t.focus === 'function') { t.focus(); return; }
        }
      };
      var move = function (from, to, prefer) {
        if (locked || from === to || to < 0 || to >= cur.length) return;
        var moved = cur.splice(from, 1)[0];
        cur.splice(to, 0, moved);
        grades = Object.create(null);
        paint();
        if (subCtx.announce) subCtx.announce((moved.label || moved.text) + ' moved to position ' + (to + 1) + ' of ' + cur.length + '.');
        focusSeq(moved.id, prefer || 'slot');
      };
      var paint = function () {
        listEl.textContent = '';
        cur.forEach(function (step, idx) {
          var gr = isSubCheck ? '' : (grades[step.id] || '');
          var sel = el('select', { class: 'sq-slot', 'data-sq-slot': step.id, 'aria-label': (L.sq_slot_label || 'Position') + ' ' + (step.label || step.text), disabled: locked, on: { change: function () { move(idx, Number(sel.value), 'slot'); } } }, cur.map(function (_, p) { return el('option', { value: String(p), text: '#' + (p + 1) }); }));
          sel.value = String(idx);
          listEl.appendChild(el('li', { class: 'sq-row' + (gr === 'right' ? ' is-right' : gr === 'wrong' ? ' is-wrong' : ''), 'data-sq-step': step.id }, [
            el('span', { class: 'sq-num', 'aria-hidden': 'true', text: String(idx + 1) }),
            el('div', { class: 'sq-body' }, [step.label ? el('strong', { class: 'sq-label', text: step.label }) : null, el('span', { class: 'sq-text', text: step.text }), gr ? el('span', { class: 'sw-badge ' + (gr === 'right' ? 'is-right' : 'is-wrong'), 'data-sq-grade': gr, text: gr === 'right' ? (L.sq_badge_right || 'In place') : (L.sq_badge_wrong || 'Check position') }) : null]),
            el('div', { class: 'sq-controls' }, [
              el('button', { type: 'button', class: 'sw-btn-sm', 'data-sq-up': step.id, disabled: locked || idx === 0, 'aria-label': 'Move ' + (step.label || step.text) + ' up', on: { click: function () { move(idx, idx - 1, 'up'); } }, text: L.sq_up || 'Up' }),
              el('button', { type: 'button', class: 'sw-btn-sm', 'data-sq-down': step.id, disabled: locked || idx === cur.length - 1, 'aria-label': 'Move ' + (step.label || step.text) + ' down', on: { click: function () { move(idx, idx + 1, 'down'); } }, text: L.sq_down || 'Down' }),
              sel,
            ]),
          ]));
        });
      };
      var chk = el('button', {
        type: 'button',
        class: 'primary',
        'data-sq-check': '',
        on: {
          click: function () {
            if (locked) return;
            if (isSubCheck) {
              var idsStr = cur.map(function (st) { return st.id; }).join(',');
              var payloadSq = idsStr;
              if (payloadSq.length > 56) {
                var fnvSq = function (s, seed) {
                  var h = seed >>> 0;
                  for (var hi = 0; hi < s.length; hi++) { h ^= s.charCodeAt(hi); h = Math.imul(h, 16777619) >>> 0; }
                  return ('00000000' + h.toString(16)).slice(-8);
                };
                payloadSq = 'h:' + fnvSq(idsStr, 2166136261) + fnvSq('s2|' + idsStr, 3735928559);
              }
              var cRes = subCtx.answer(payloadSq);
              if (cRes === 'correct' || cRes === 'missed' || cRes === 'recorded') { locked = true; chk.disabled = true; }
              paint();
              return;
            }
            var right = 0;
            cur.forEach(function (st, idx) { if (Number(st.order) === idx) { right++; grades[st.id] = 'right'; } else grades[st.id] = 'wrong'; });
            var ok = right === cur.length;
            var res = subCtx.answer(right + '/' + cur.length + ' ord:' + cur.map(function (st) { return Number(st.order) + 1; }).join(','), ok, {
              correctText: L.sq_all_right || 'Every step is in the right order.',
              retryText: fmt(L.sq_try_again || '{right} of {total} steps are in the right place.', { right: right, total: cur.length }),
              missedText: L.sq_revealed || 'Here is the order from first to last.',
            });
            if (res === 'correct' || res === 'missed' || res === 'recorded') { locked = true; chk.disabled = true; }
            paint();
          },
        },
        text: L.sq_check || 'Check order',
      });
      subCtx.root.appendChild(el('p', { class: 'sw-prompt', text: subItem.prompt || '' }));
      appendSubHint(subItem, subCtx, L.sq_hint_show, L.sq_hint_hide);
      subCtx.root.appendChild(listEl);
      subCtx.root.appendChild(el('div', { class: 'row sw-actions' }, [chk]));
      subCtx.root.appendChild(revealBox);
      paint();
      return {
        reveal: function (ok) {
          locked = true; chk.disabled = true;
          if (ok !== true) {
            var ordered = [];
            var keyStr = parsePathKey(ok, 'sequence_order');
            if (typeof keyStr === 'string' && keyStr.indexOf(',') >= 0) {
              var byId = Object.create(null);
              rawSteps.forEach(function (s) { byId[s.id] = s; });
              keyStr.split(',').forEach(function (id) { if (byId[id]) ordered.push(byId[id]); });
            } else {
              ordered = rawSteps.slice().sort(function (a, b) { return Number(a.order) - Number(b.order); });
            }
            revealBox.textContent = '';
            revealBox.appendChild(el('h3', { class: 'sw-h3', text: L.sq_answer_heading || 'Order from first to last' }));
            revealBox.appendChild(el('ol', { class: 'sw-reveal-list' }, ordered.map(function (s) { return el('li', { text: (s.label ? s.label + ': ' : '') + s.text }); })));
            revealBox.hidden = false;
          }
          paint();
        },
      };
    };

    var runClozePath = function (subItem, subCtx) {
      var qs = Array.isArray(subItem.questions) ? subItem.questions : [];
      var bank = Array.isArray(subItem.wordBank) ? subItem.wordBank : [];
      var isSubCheck = !!subCtx.check;
      var inputs = [];
      var badges = [];
      var lastInput = null;
      var locked = false;
      var revealBox = el('div', { class: 'sw-reveal', hidden: true, 'data-cz-reveal': '' });

      subCtx.root.appendChild(el('p', { class: 'sw-prompt', text: subItem.prompt || 'Fill in each blank.' }));
      appendSubHint(subItem, subCtx, L.cb_cloze_hint_show, L.cb_cloze_hint_hide);
      if (bank.length) {
        subCtx.root.appendChild(el('div', { class: 'tw-bank', 'data-cz-bank': '' }, [
          el('p', { class: 'sw-label', text: L.cb_cloze_word_bank || 'Word bank (tap a word to insert it)' }),
          el('div', { class: 'row tw-chips' }, bank.map(function (w) {
            return el('button', {
              type: 'button',
              class: 'sw-chip',
              'data-cz-word': w,
              on: {
                click: function () {
                  if (locked) return;
                  var tgt = lastInput && !lastInput.disabled ? lastInput : null;
                  if (!tgt) { for (var i = 0; i < inputs.length; i++) { if (!String(inputs[i].value || '').trim()) { tgt = inputs[i]; break; } } }
                  if (!tgt && inputs.length) tgt = inputs[0];
                  if (tgt) { tgt.value = w; if (subCtx.support) subCtx.support('word_bank_tap'); tgt.focus(); }
                },
              },
              text: w,
            });
          })),
        ]));
      }
      var normCloze = function (raw) {
        var s = String(raw == null ? '' : raw).replace(/\s+/g, ' ').trim().toLowerCase();
        if (!s) return '';
        try { s = s.normalize('NFD').replace(/[\u0300-\u036f\u064B-\u065F\u0670\u0640]/g, '').normalize('NFC'); }
        catch (_) { s = s.replace(/[\u064B-\u065F\u0670\u0640]/g, ''); }
        return s.replace(/[\u0622\u0623\u0625\u0671]/g, '\u0627').replace(/\u0649/g, '\u064a');
      };
      var listEl = el('ol', { class: 'cz-list', 'data-cz-list': '' });
      qs.forEach(function (q, qi) {
        var inp = el('input', {
          type: 'text',
          class: 'tw-blank cz-input',
          'data-cz-input': String(qi),
          'aria-label': fmt(L.cb_cloze_blank_label || 'Answer {n}', { n: qi + 1 }),
          autocomplete: 'off',
          on: {
            focus: function () { lastInput = inp; },
            keydown: function (ev) {
              if (locked || !ev || ev.key !== 'Enter' || ev.repeat || ev.isComposing || ev.keyCode === 229 || ev.ctrlKey || ev.metaKey || ev.altKey) return;
              ev.preventDefault();
              if (qi + 1 < inputs.length) {
                try { inputs[qi + 1].focus(); } catch (_) {}
              } else if (chk && !chk.disabled) {
                chk.click();
              }
            },
          },
        });
        inputs.push(inp);
        var bdg = el('span', { class: 'sw-badge', hidden: true });
        badges.push(bdg);
        var parts = String(q.text || '').split(/(_{2,}|\[\s*blank\s*\])/i);
        var rowBody = el('div', { class: 'cz-q' });
        var placedBlank = false;
        parts.forEach(function (p) {
          if (!placedBlank && /^(?:_{2,}|\[\s*blank\s*\])$/i.test(p)) { placedBlank = true; rowBody.appendChild(inp); }
          else if (p) rowBody.appendChild(doc.createTextNode(p));
        });
        if (!placedBlank) { rowBody.appendChild(doc.createTextNode(' ')); rowBody.appendChild(inp); }
        rowBody.appendChild(bdg);
        listEl.appendChild(el('li', { class: 'cz-row' }, [rowBody]));
      });
      var chk = el('button', {
        type: 'button',
        class: 'primary',
        'data-cz-check': '',
        on: {
          click: function () {
            if (locked) return;
            var empty = inputs.some(function (i) { return !String(i.value || '').trim(); });
            if (empty) { var m = L.cb_cloze_empty || 'Fill in every blank before checking.'; if (subCtx.feedback) subCtx.feedback(m); subCtx.announce(m); return; }
            if (isSubCheck) {
              var vals = inputs.map(function (i) { return normCloze(i.value); });
              var rawJson = JSON.stringify(vals);
              var payloadCz = rawJson;
              if (payloadCz.length > 58) {
                var fnv6 = function (s) {
                  var h = 2166136261 >>> 0;
                  for (var hi = 0; hi < s.length; hi++) { h ^= s.charCodeAt(hi); h = Math.imul(h, 16777619) >>> 0; }
                  return ('00000000' + h.toString(16)).slice(-6);
                };
                payloadCz = 'b:' + vals.map(fnv6).join(',');
              }
              var cRes = subCtx.answer(payloadCz);
              if (cRes === 'correct' || cRes === 'missed' || cRes === 'recorded') {
                locked = true; chk.disabled = true; inputs.forEach(function (i) { i.readOnly = true; });
              }
              return;
            }
            var right = 0, misses = [];
            qs.forEach(function (q, qi) {
              var val = normCloze(inputs[qi].value);
              var ok = (q.answers || []).some(function (a) { return normCloze(a) === val; });
              badges[qi].hidden = false;
              badges[qi].className = 'sw-badge ' + (ok ? 'is-right' : 'is-wrong');
              badges[qi].textContent = ok ? (L.cs_badge_right || 'Matches') : (L.sq_badge_wrong || 'Check answer');
              if (ok) right++; else misses.push((qi + 1) + ':' + val.slice(0, 12));
            });
            var allOk = right === qs.length;
            var res = subCtx.answer(allOk ? (right + '/' + qs.length + ' cloze') : (right + '/' + qs.length + ' ' + misses.join(',')), allOk, {
              correctText: L.cb_cloze_all_right || 'Every blank is right.',
              retryText: fmt(L.cb_cloze_try_again || '{right} of {total} blanks match.', { right: right, total: qs.length }),
              missedText: L.cb_cloze_revealed || 'Here are the completed answers.',
            });
            if (res === 'correct' || res === 'missed' || res === 'recorded') {
              locked = true; chk.disabled = true; inputs.forEach(function (i) { i.readOnly = true; });
            }
          },
        },
        text: L.cb_cloze_check || 'Check answers',
      });
      subCtx.root.appendChild(listEl);
      subCtx.root.appendChild(el('div', { class: 'row sw-actions' }, [chk]));
      subCtx.root.appendChild(revealBox);
      return {
        reveal: function (ok) {
          locked = true; chk.disabled = true; inputs.forEach(function (i) { i.readOnly = true; });
          if (ok !== true) {
            var keyArr = parsePathKey(ok, 'cloze_short');
            revealBox.textContent = '';
            revealBox.appendChild(el('h3', { class: 'sw-h3', text: L.cb_cloze_revealed || 'Here are the completed answers.' }));
            revealBox.appendChild(el('ol', { class: 'sw-reveal-list' }, qs.map(function (q, qi) {
              var ans = (Array.isArray(keyArr) && Array.isArray(keyArr[qi]) && keyArr[qi][0]) || (q.answers && q.answers[0]) || '';
              return el('li', { text: String(q.text || '').replace(/(?:_{2,}|\[\s*blank\s*\])/i, ans) });
            })));
            revealBox.hidden = false;
          }
        },
      };
    };

    var runWritingPath = function (subItem, subCtx) {
      var frames = Array.isArray(subItem.frames) && subItem.frames.length ? subItem.frames : ['One key idea is ___.'];
      var starters = Array.isArray(subItem.starters) ? subItem.starters : [];
      var bank = Array.isArray(subItem.wordBank) ? subItem.wordBank : [];
      var checklist = Array.isArray(subItem.checklist) ? subItem.checklist : [];
      var minW = Math.max(1, Number(subItem.minWords) || 12);
      var level = subItem.defaultLevel === 'starters' || subItem.defaultLevel === 'independent' ? subItem.defaultLevel : 'frames';
      var locked = false, warned = false, lastBlank = null, blanks = [], segs = [], checked = Object.create(null);

      var insertWord = function (target, word) {
        var cur = String(target.value || '');
        if (!cur.trim()) { target.value = word; return; }
        var s = typeof target.selectionStart === 'number' ? target.selectionStart : cur.length;
        var e = typeof target.selectionEnd === 'number' ? target.selectionEnd : cur.length;
        var before = cur.slice(0, s);
        var after = cur.slice(e);
        var lead = before && !/\s$/.test(before) ? ' ' : '';
        var trail = after && !/^\s/.test(after) ? ' ' : '';
        var ins = lead + word + trail;
        target.value = before + ins + after;
        var caret = before.length + ins.length;
        try { target.setSelectionRange(caret, caret); } catch (_) {}
      };
      var wordsOf = function (t) { var c = String(t || '').replace(/\s+/g, ' ').trim(); return c ? c.split(' ').length : 0; };
      var editor = el('textarea', { class: 'tw-editor', rows: '6', 'data-tw-editor': '', 'aria-label': L.tw_editor_label || 'Your response', on: { input: function () { warned = false; update(); } } });
      var assembledOf = function () {
        var out = [];
        segs.forEach(function (seg) {
          var p = [], any = false;
          seg.forEach(function (x) { if (typeof x === 'string') p.push(x); else { var v = String(x.value || '').trim(); if (v) any = true; p.push(v || '___'); } });
          if (any || !blanks.length) out.push(p.join('').replace(/\s+/g, ' ').trim());
        });
        return out.join(' ').trim();
      };
      var textNow = function () { return level === 'frames' ? assembledOf().replace(/___/g, '').replace(/\s+/g, ' ').trim() : String(editor.value || '').replace(/\s+/g, ' ').trim(); };
      var countEl = el('p', { class: 'tw-count', role: 'status', 'aria-live': 'polite', 'data-tw-wordcount': '' });
      var previewEl = el('p', { class: 'tw-preview', 'data-tw-preview': '' });
      var printSheet = el('section', { class: 'tw-print-sheet', 'data-tw-print': '', 'aria-label': L.tw_print_heading || 'Student Writing Sheet' });
      var update = function () {
        var txt = textNow();
        var wc = wordsOf(txt);
        countEl.textContent = fmt(L.tw_words_count || 'Words: {count} (goal: {goal})', { count: wc, goal: minW });
        if (level === 'frames') previewEl.textContent = assembledOf() || 'Fill in the blanks above.';
        printSheet.textContent = '';
        printSheet.appendChild(el('h3', { class: 'sw-h3', text: subItem.word || item.word || 'Student Writing Sheet' }));
        printSheet.appendChild(el('div', { class: 'tw-print-body', text: (level === 'frames' ? assembledOf() : String(editor.value || '').trim()) || '(No response entered yet.)' }));
      };
      var framesPanel = el('div', { class: 'tw-panel', 'data-tw-panel': 'frames' });
      if (bank.length) {
        framesPanel.appendChild(el('div', { class: 'tw-bank' }, [
          el('p', { class: 'sw-label', text: L.tw_word_bank || 'Word bank' }),
          el('div', { class: 'row tw-chips' }, bank.map(function (w) {
            return el('button', { type: 'button', class: 'sw-chip', 'data-tw-bank-word': w, on: { click: function () {
              if (locked) return;
              var t = lastBlank || blanks.filter(function (b) { return !String(b.value || '').trim(); })[0] || blanks[0];
              if (t) { insertWord(t, w); if (subCtx.support) subCtx.support('word_bank_tap'); update(); t.focus(); }
            } }, text: w });
          })),
        ]));
      }
      var bIdx = 0;
      frames.forEach(function (f) {
        var seg = [], pEl = el('p', { class: 'tw-frame-line' }), gotB = false;
        String(f).split(/(_{2,}|\[\s*blank\s*\])/i).forEach(function (part) {
          if (/^(?:_{2,}|\[\s*blank\s*\])$/i.test(part)) {
            gotB = true;
            var curBlankIdx = bIdx++;
            var inp = el('input', { type: 'text', class: 'tw-blank', 'data-tw-blank': String(curBlankIdx), 'aria-label': fmt(L.tw_blank_label || 'Blank {n}', { n: curBlankIdx + 1 }), on: { focus: function () { lastBlank = inp; }, input: function () { warned = false; update(); }, keydown: function (ev) { if (!locked && ev && ev.key === 'Enter' && !ev.repeat && !ev.isComposing && ev.keyCode !== 229 && !ev.ctrlKey && !ev.metaKey && !ev.altKey && curBlankIdx + 1 < blanks.length) { ev.preventDefault(); try { blanks[curBlankIdx + 1].focus(); } catch (_) {} } } } });
            blanks.push(inp); seg.push(inp); pEl.appendChild(inp);
          } else if (part) { seg.push(part); pEl.appendChild(doc.createTextNode(part)); }
        });
        if (!gotB) {
          var curBlankIdx2 = bIdx++;
          var inp2 = el('input', { type: 'text', class: 'tw-blank', 'data-tw-blank': String(curBlankIdx2), 'aria-label': fmt(L.tw_blank_label || 'Blank {n}', { n: curBlankIdx2 + 1 }), on: { focus: function () { lastBlank = inp2; }, input: function () { warned = false; update(); }, keydown: function (ev) { if (!locked && ev && ev.key === 'Enter' && !ev.repeat && !ev.isComposing && ev.keyCode !== 229 && !ev.ctrlKey && !ev.metaKey && !ev.altKey && curBlankIdx2 + 1 < blanks.length) { ev.preventDefault(); try { blanks[curBlankIdx2 + 1].focus(); } catch (_) {} } } } });
          blanks.push(inp2); seg.push(' '); seg.push(inp2); pEl.appendChild(doc.createTextNode(' ')); pEl.appendChild(inp2);
        }
        segs.push(seg); framesPanel.appendChild(pEl);
      });
      framesPanel.appendChild(previewEl);
      var startersBox = el('div', { class: 'tw-starters' }, [
        el('p', { class: 'sw-label', text: L.tw_starters_label || 'Sentence starters' }),
        el('div', { class: 'row tw-chips' }, starters.map(function (st) {
          return el('button', { type: 'button', class: 'sw-chip', 'data-tw-starter': st, on: { click: function () {
            if (locked) return;
            var v = String(editor.value || '');
            editor.value = (v && !/\s$/.test(v) ? v + ' ' : v) + st + ' ';
            if (subCtx.support) subCtx.support('starter_tap');
            update(); editor.focus();
          } }, text: st });
        })),
      ]);
      var chkField = el('fieldset', { class: 'tw-checklist' }, [el('legend', { text: L.tw_checklist_label || 'Self-check checklist' })].concat(checklist.map(function (ct, ci) {
        var cid = 'cb-tw-c-' + ci;
        var cb = el('input', { type: 'checkbox', id: cid, 'data-tw-check': String(ci), on: { change: function () { if (locked) { cb.checked = !!checked[ci]; return; } checked[ci] = !!cb.checked; if (cb.checked && subCtx.support) subCtx.support('checklist_checked'); } } });
        return el('label', { class: 'tw-check-row', for: cid }, [cb, el('span', { text: ct })]);
      })));
      var edPanel = el('div', { class: 'tw-panel', 'data-tw-panel': 'editor' }, [startersBox, editor, chkField]);
      var btns = {};
      var setLvl = function (nl, user) {
        if (locked) return;
        if (level === 'frames' && nl !== 'frames' && !String(editor.value || '').trim()) editor.value = assembledOf().replace(/___/g, '').replace(/\s+/g, ' ').trim();
        var prev = level; level = nl;
        ['frames', 'starters', 'independent'].forEach(function (l) { if (btns[l]) btns[l].setAttribute('aria-pressed', l === level ? 'true' : 'false'); });
        framesPanel.hidden = level !== 'frames'; edPanel.hidden = level === 'frames'; startersBox.hidden = level !== 'starters';
        if (user && prev !== level && subCtx.support) subCtx.support('scaffold_switch');
        update();
      };
      var sw = el('div', { class: 'tw-levels', role: 'group', 'aria-label': L.tw_level_group || 'Writing support level' }, [
        ['frames', L.tw_level_frames || 'Level 1: Full Sentence Frames + Word Bank'],
        ['starters', L.tw_level_starters || 'Level 2: Sentence Starters + Checklist'],
        ['independent', L.tw_level_independent || 'Level 3: Independent + Checklist'],
      ].map(function (pair) {
        var b = el('button', { type: 'button', class: 'tw-level-btn', 'data-tw-level': pair[0], on: { click: function () { setLvl(pair[0], true); } }, text: pair[1] });
        btns[pair[0]] = b; return b;
      }));
      var subBtn = el('button', {
        type: 'button',
        class: 'primary',
        'data-tw-submit': '',
        on: {
          click: function () {
            if (locked) return;
            var txt = textNow(), wc = wordsOf(txt);
            if (!wc) {
              var emptyMsg = L.tw_empty_warn || 'Write a response first.';
              if (subCtx.feedback) subCtx.feedback(emptyMsg);
              if (subCtx.announce) subCtx.announce(emptyMsg);
              return;
            }
            if (wc < minW && !warned && !subCtx.check) {
              warned = true;
              var shortMsg = fmt(L.tw_short_warn || 'Goal: {goal} words.', { count: wc, goal: minW });
              if (subCtx.feedback) subCtx.feedback(shortMsg);
              if (subCtx.announce) subCtx.announce(shortMsg);
              return;
            }
            if (subCtx.support) subCtx.support(level === 'frames' ? 'scaffold_frames' : level === 'starters' ? 'scaffold_starters' : 'scaffold_independent');
            var tag = level === 'frames' ? 'L1' : level === 'starters' ? 'L2' : 'L3';
            var res = subCtx.answer((tag + ' ' + wc + 'w: ' + txt).slice(0, 560), true, { correctText: L.tw_done_note || 'Writing saved.' });
            if (res === 'correct' || res === 'missed' || res === 'recorded') {
              locked = true; subBtn.disabled = true; editor.readOnly = true; blanks.forEach(function (b) { b.readOnly = true; });
              ['frames', 'starters', 'independent'].forEach(function (l) { if (btns[l]) btns[l].disabled = true; });
              Array.prototype.forEach.call(subCtx.root.querySelectorAll('[data-tw-check],[data-tw-bank-word],[data-tw-starter]'), function (ctrl) { ctrl.disabled = true; });
            }
          },
        },
        text: L.tw_submit || 'Finish writing',
      });
      var prBtn = el('button', { type: 'button', 'data-tw-print-btn': '', on: { click: function () { update(); try { if (win && typeof win.print === 'function') win.print(); } catch (_) {} } }, text: L.tw_print || 'Print my writing' });
      if (subItem.passage) subCtx.root.appendChild(el('section', { class: 'tw-passage', 'aria-label': subItem.passageTitle || 'Source text' }, [subItem.passageTitle ? el('h3', { class: 'sw-h3', text: subItem.passageTitle }) : null, el('p', { class: 'tw-passage-body', text: subItem.passage })]));
      subCtx.root.appendChild(el('p', { class: 'sw-prompt', text: subItem.prompt || '' }));
      appendSubHint(subItem, subCtx, L.cs_hint_show || 'Show hint', L.cs_hint_hide || 'Hide hint');
      subCtx.root.appendChild(sw);
      subCtx.root.appendChild(framesPanel);
      subCtx.root.appendChild(edPanel);
      subCtx.root.appendChild(countEl);
      subCtx.root.appendChild(el('div', { class: 'row sw-actions' }, [subBtn, prBtn]));
      subCtx.root.appendChild(printSheet);
      setLvl(level, false);
      return {
        reveal: function () {
          locked = true; subBtn.disabled = true; editor.readOnly = true; blanks.forEach(function (b) { b.readOnly = true; });
          ['frames', 'starters', 'independent'].forEach(function (l) { if (btns[l]) btns[l].disabled = true; });
          Array.prototype.forEach.call(subCtx.root.querySelectorAll('[data-tw-check],[data-tw-bank-word],[data-tw-starter]'), function (ctrl) { ctrl.disabled = true; });
        },
      };
    };

    var launchPathway = function (path) {
      if (done) return;
      chosen = path;
      pickerWrap.hidden = true;
      activeBar.hidden = false;
      activeTitleEl.textContent = fmt(L.cb_active_path || 'Current path: {title}', { title: path.title });
      switchBtn.hidden = done;
      stageEl.textContent = '';
      if (ctx.feedback) ctx.feedback('');
      var wrapped = makeWrappedCtx(path);
      if (path.kind === 'concept_sort') subHandle = runConceptSortPath(path.data || {}, wrapped);
      else if (path.kind === 'sequence_order') subHandle = runSequencePath(path.data || {}, wrapped);
      else if (path.kind === 'cloze_short') subHandle = runClozePath(path.data || {}, wrapped);
      else if (path.kind === 'tiered_writing') subHandle = runWritingPath(path.data || {}, wrapped);
      ctx.announce('Started ' + path.title + '.');
      var nextFocus = stageEl.querySelector('button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex="0"]') || (!switchBtn.hidden ? switchBtn : null);
      if (nextFocus && typeof nextFocus.focus === 'function') {
        try { nextFocus.focus(); } catch (_) {}
      }
    };

    var kindLabel = function (kind) {
      if (kind === 'concept_sort') return 'Concept Sort';
      if (kind === 'sequence_order') return 'Sequence Order';
      if (kind === 'cloze_short') return 'Cloze / Short-Answer';
      return 'Tiered Writing';
    };

    pickerWrap.appendChild(el('h3', { class: 'sw-h3', text: L.cb_pick_heading || 'Choose how to show what you know' }));
    pickerWrap.appendChild(el('p', { class: 'muted sw-sub', text: item.prompt || L.cb_directions || '' }));
    if (!ctx.check && (item.hint || item.workedExample)) {
      var cbPlanTools = [];
      var cbPlanBox = null;
      if (item.hint) {
        var planOpen = false;
        cbPlanBox = el('p', { class: 'sw-hint', hidden: true, 'data-cb-plan': '', text: item.hint });
        var cbPlanBtn = el('button', {
          type: 'button',
          class: 'sw-btn-sm',
          'data-cb-plan-btn': '',
          'aria-expanded': 'false',
          on: {
            click: function () {
              planOpen = !planOpen;
              cbPlanBox.hidden = !planOpen;
              cbPlanBtn.setAttribute('aria-expanded', planOpen ? 'true' : 'false');
              cbPlanBtn.textContent = planOpen ? 'Hide planning tip' : 'Show planning tip';
              if (planOpen && ctx.support) ctx.support('hint_shown');
            },
          },
          text: 'Show planning tip',
        });
        cbPlanTools.push(cbPlanBtn);
      }
      var cbExBox = null;
      if (item.workedExample) {
        var boardExOpen = false;
        cbExBox = el('div', { class: 'sw-example', hidden: true, 'data-cb-board-example': '' }, [
          el('strong', { text: 'Worked example: ' }),
          el('span', { text: item.workedExample }),
        ]);
        var cbExBtn = el('button', {
          type: 'button',
          class: 'sw-btn-sm',
          'data-cb-board-example-btn': '',
          'aria-expanded': 'false',
          on: {
            click: function () {
              boardExOpen = !boardExOpen;
              cbExBox.hidden = !boardExOpen;
              cbExBox.setAttribute('role', 'status');
              cbExBtn.setAttribute('aria-expanded', boardExOpen ? 'true' : 'false');
              cbExBtn.textContent = boardExOpen ? 'Hide worked example' : 'See worked example';
              if (typeof ctx.announce === 'function') ctx.announce(boardExOpen ? ('Worked example shown. ' + cbExBox.textContent) : 'Worked example hidden.');
              if (boardExOpen && !cbExBox._exLogged) { cbExBox._exLogged = true; if (ctx.support) ctx.support('workedExample'); }
            },
          },
          text: 'See worked example',
        });
        cbPlanTools.push(cbExBtn);
      }
      if (cbPlanTools.length) pickerWrap.appendChild(el('div', { class: 'row sw-tools-row' }, cbPlanTools));
      if (cbPlanBox) pickerWrap.appendChild(cbPlanBox);
      if (cbExBox) pickerWrap.appendChild(cbExBox);
    }
    pickerWrap.appendChild(el('div', { class: 'cb-grid' }, pathways.map(function (p, pi) {
      return el('button', {
        type: 'button',
        class: 'cb-card',
        'data-cb-pick': p.kind,
        'data-cb-path-id': p.id || ('p' + pi),
        on: { click: function () { launchPathway(p); } },
      }, [
        el('span', { class: 'cb-badge', text: kindLabel(p.kind) }),
        el('strong', { class: 'cb-card-title', text: p.title }),
        el('span', { class: 'cb-card-summary', text: p.summary }),
      ]);
    })));

    root.appendChild(goalBanner);
    root.appendChild(pickerWrap);
    root.appendChild(activeBar);
    root.appendChild(stageEl);

    return {
      reveal: function (ok) {
        done = true;
        switchBtn.hidden = true;
        Array.prototype.forEach.call(pickerWrap.querySelectorAll('[data-cb-pick]'), function (btn) { btn.disabled = true; });
        if (subHandle && typeof subHandle.reveal === 'function') {
          try { subHandle.reveal(ok); } catch (_) {}
        }
      },
    };
  }

  function scoreChoiceBoard(item, answer, response) {
    var got = String(response == null ? '' : response).trim();
    var sep = got.indexOf(' | ');
    if (got.indexOf('mod:') !== 0 || sep < 5) {
      return { correct: false, digitsCorrect: null, digitsPossible: null };
    }
    var kind = got.slice(4, sep).trim();
    var payload = got.slice(sep + 3).trim();
    var keyMap = null;
    if (typeof answer === 'string' && answer.trim().charAt(0) === '{') {
      try {
        keyMap = JSON.parse(answer, function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; });
      } catch (_) {
        keyMap = null;
      }
    } else if (answer && typeof answer === 'object' && !Array.isArray(answer)) {
      keyMap = answer;
    }
    if (!keyMap || typeof keyMap !== 'object' || Array.isArray(keyMap) || !Object.prototype.hasOwnProperty.call(keyMap, kind)) {
      return { correct: false, digitsCorrect: null, digitsPossible: null };
    }
    var expected = keyMap[kind];
    var isRight = false;
    if (kind === 'concept_sort' || kind === 'sequence_order') {
      var csHash = function (str) {
        var f = function (s, seed) {
          var h = seed >>> 0;
          for (var hi = 0; hi < s.length; hi++) { h ^= s.charCodeAt(hi); h = Math.imul(h, 16777619) >>> 0; }
          return ('00000000' + h.toString(16)).slice(-8);
        };
        return 'h:' + f(str, 2166136261) + f('s2|' + str, 3735928559);
      };
      isRight = typeof expected === 'string' && expected.length > 0 && (payload === expected || (payload.indexOf('h:') === 0 && payload === csHash(expected)));
    } else if (kind === 'cloze_short') {
      var normClozeAns = function (raw) {
        var s = String(raw == null ? '' : raw).replace(/\s+/g, ' ').trim().toLowerCase();
        if (!s) return '';
        try { s = s.normalize('NFD').replace(/[\u0300-\u036f\u064B-\u065F\u0670\u0640]/g, '').normalize('NFC'); }
        catch (_) { s = s.replace(/[\u064B-\u065F\u0670\u0640]/g, ''); }
        return s.replace(/[\u0622\u0623\u0625\u0671]/g, '\u0627').replace(/\u0649/g, '\u064a');
      };
      if (Array.isArray(expected) && expected.length > 0) {
        if (payload.indexOf('b:') === 0) {
          var bTokens = payload.slice(2).split(',');
          if (bTokens.length === expected.length) {
            var fnv6 = function (s) {
              var h = 2166136261 >>> 0;
              for (var hi = 0; hi < s.length; hi++) { h ^= s.charCodeAt(hi); h = Math.imul(h, 16777619) >>> 0; }
              return ('00000000' + h.toString(16)).slice(-6);
            };
            isRight = expected.every(function (acceptedList, idx) {
              var tok = String(bTokens[idx] || '').trim().toLowerCase();
              if (!tok) return false;
              var list = Array.isArray(acceptedList) ? acceptedList : [acceptedList];
              return list.some(function (a) {
                var rawA = String(a == null ? '' : a).replace(/\s+/g, ' ').trim().toLowerCase();
                var foldA = normClozeAns(a);
                return (foldA.length > 0 && fnv6(foldA) === tok) || (rawA.length > 0 && fnv6(rawA) === tok);
              });
            });
          }
        } else {
          var given = null;
          try {
            given = JSON.parse(payload, function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; });
          } catch (_) {
            given = null;
          }
          if (Array.isArray(given) && given.length === expected.length) {
            isRight = expected.every(function (acceptedList, idx) {
              var val = normClozeAns(given[idx]);
              if (!val) return false;
              var list = Array.isArray(acceptedList) ? acceptedList : [acceptedList];
              return list.some(function (a) {
                return normClozeAns(a) === val;
              });
            });
          }
        }
      }
    } else if (kind === 'tiered_writing') {
      if (expected === 'written') {
        var body = payload.replace(/^L[123](?:\([^)]*\))?\s+\d+w(?:\s+c\d+\/\d+)?:\s*/i, '').trim();
        isRight = body.length > 0;
      }
    }
    return { correct: isRight, digitsCorrect: null, digitsPossible: null };
  }

  // ---------------------------------------------------------------------------
  // Check-mode prepare hooks (used by sealCheck when lesson.mode === 'probe')
  // ---------------------------------------------------------------------------
  // 2026-11-29: a check file keeps no card picture that is a group's marker and, when any card's detail repeats a
  // word of a group's name or description, no detail at all (the same rule the card render uses), so the sealed
  // answer is not left in the file either.
  function checkCards(categories, cards) {
    var marks = Object.create(null), groupWords = Object.create(null);
    var keyWords = function (text) {
      var skip = ' the and for with into from that this its their your are was has have own out off down over under not but can all any each other where when what who how than then ';
      var out = [];
      String(text == null ? '' : text).toLowerCase().split(/[^a-z0-9À-￿]+/).forEach(function (w) {
        if (w.length < 3 || skip.indexOf(' ' + w + ' ') >= 0) return;
        var stem = w.replace(/(?:ing|ed|es|s)$/, '');
        out.push(stem.length >= 3 ? stem : w);
      });
      return out;
    };
    (categories || []).forEach(function (g) {
      if (g.icon) marks[String(g.icon)] = true;
      keyWords(String(g.label || '') + ' ' + String(g.description || '')).forEach(function (w) { groupWords[w] = true; });
    });
    var list = cards || [];
    var noDetail = list.some(function (c) { return keyWords(c.detail).some(function (w) { return groupWords[w] === true; }); });
    return list.map(function (c) {
      var out = { id: c.id, text: c.text };
      if (c.detail && !noDetail) out.detail = c.detail;
      if (c.icon && marks[String(c.icon)] !== true) out.icon = c.icon;
      return out;
    });
  }

  function opaqueCheckId(prefix, seed, seen) {
    var h = hashSeed(seed).toString(36);
    var id = prefix + ('000' + h).slice(-3);
    var n = 1;
    while (seen[id]) {
      id = prefix + ('000' + hashSeed(seed + '#' + n).toString(36)).slice(-3);
      n++;
    }
    seen[id] = true;
    return id;
  }

  function prepareConceptSortCheck(raw) {
    var norm = normalizeConceptSortItem(raw, 0);
    if (norm.categories.length < 2 || norm.cards.length < 2) {
      return { item: null, missing: ['at least 2 categories and 2 cards'] };
    }
    var seenCardIds = Object.create(null);
    var mapped = norm.cards.map(function (c, idx) {
      return Object.assign({}, c, {
        id: opaqueCheckId('k', norm.id + ':cs:' + idx + ':' + c.text, seenCardIds),
      });
    });
    var sorted = mapped.slice().sort(function (a, b) { return String(a.id).localeCompare(String(b.id)); });
    var answer = sorted.map(function (c) { return c.id + '=' + c.category; }).join(';');
    var shuffledCards = deterministicShuffle(mapped, norm.id + ':cards');
    var strippedCards = checkCards(norm.categories, shuffledCards);
    return {
      item: {
        id: norm.id,
        word: norm.word,
        prompt: norm.prompt,
        categories: norm.categories,
        cards: strippedCards,
        answer: answer,
      },
    };
  }

  function prepareSequenceOrderCheck(raw) {
    var norm = normalizeSequenceOrderItem(raw, 0);
    if (norm.steps.length < 3) {
      return { item: null, missing: ['at least 3 ordered steps'] };
    }
    var seenStepIds = Object.create(null);
    var mapped = norm.steps.map(function (s, idx) {
      var cleanLabel = plainStepText(s.label, true);
      var cleanText = plainStepText(s.text, false);
      return {
        id: opaqueCheckId('k', norm.id + ':sq:' + idx + ':' + cleanText, seenStepIds),
        label: cleanLabel,
        text: cleanText,
      };
    });
    var answer = mapped.map(function (s) { return s.id; }).join(',');
    var shuffled = deterministicShuffle(mapped, norm.id);
    return {
      item: {
        id: norm.id,
        word: norm.word,
        prompt: norm.prompt,
        steps: shuffled,
        answer: answer,
      },
    };
  }

  function prepareTieredWritingCheck(raw) {
    var norm = normalizeTieredWritingItem(raw, 0);
    var clean = Object.assign({}, norm, { answer: 'written' });
    delete clean.hint;
    delete clean.workedExample;
    return {
      item: clean,
    };
  }

  function prepareChoiceBoardCheck(raw) {
    var norm = normalizeChoiceBoardItem(raw, 0);
    if (norm.pathways.length < 2) {
      return { item: null, missing: ['at least 2 pathways'] };
    }
    var checkKey = {};
    var strippedPathways = norm.pathways.map(function (p) {
      var d = p.data || {};
      if (p.kind === 'concept_sort') {
        var seenCs = Object.create(null);
        var mappedCards = (d.cards || []).map(function (c, idx) {
          return Object.assign({}, c, {
            id: opaqueCheckId('k', String(d.id || norm.id || 'cs') + ':cb-cs:' + idx + ':' + c.text, seenCs),
          });
        });
        var sortedCards = mappedCards.slice().sort(function (a, b) { return String(a.id).localeCompare(String(b.id)); });
        checkKey.concept_sort = sortedCards.map(function (c) { return c.id + '=' + c.category; }).join(';');
        var shuffledCs = deterministicShuffle(mappedCards, String(d.id || norm.id || 'cs') + ':cb-cards');
        return {
          id: p.id,
          kind: p.kind,
          title: p.title,
          summary: p.summary,
          data: {
            id: d.id,
            word: d.word,
            prompt: d.prompt,
            categories: d.categories || [],
            cards: checkCards(d.categories || [], shuffledCs),
          },
        };
      }
      if (p.kind === 'sequence_order') {
        var seenSq = Object.create(null);
        var orderedSteps = (d.steps || []).map(function (s, idx) {
          var cleanLabel = plainStepText(s.label, true);
          var cleanText = plainStepText(s.text, false);
          return {
            id: opaqueCheckId('k', String(d.id || norm.id || 'sq') + ':cb-sq:' + idx + ':' + cleanText, seenSq),
            label: cleanLabel,
            text: cleanText,
          };
        });
        checkKey.sequence_order = orderedSteps.map(function (s) { return s.id; }).join(',');
        var shuffled = deterministicShuffle(orderedSteps, String(d.id || norm.id || 'sq'));
        return {
          id: p.id,
          kind: p.kind,
          title: p.title,
          summary: p.summary,
          data: {
            id: d.id,
            word: d.word,
            prompt: d.prompt,
            steps: shuffled,
          },
        };
      }
      if (p.kind === 'cloze_short') {
        var qs = (d.questions || []).slice();
        checkKey.cloze_short = qs.map(function (q) {
          return (q.answers || []).map(function (a) { return String(a || '').replace(/\s+/g, ' ').trim().toLowerCase(); });
        });
        return {
          id: p.id,
          kind: p.kind,
          title: p.title,
          summary: p.summary,
          data: {
            prompt: d.prompt,
            wordBank: Array.isArray(d.wordBank) ? d.wordBank.slice() : [],
            questions: qs.map(function (q) {
              return { id: q.id, text: q.text };
            }),
          },
        };
      }
      if (p.kind === 'tiered_writing') {
        checkKey.tiered_writing = 'written';
        var twClean = Object.assign({}, d);
        delete twClean.hint;
        delete twClean.workedExample;
        return {
          id: p.id,
          kind: p.kind,
          title: p.title,
          summary: p.summary,
          data: twClean,
        };
      }
      return p;
    });
    var boardClean = Object.assign({}, norm, { pathways: strippedPathways, answer: JSON.stringify(checkKey) });
    delete boardClean.hint;
    delete boardClean.workedExample;
    return {
      item: boardClean,
      checkKey: checkKey,
    };
  }

  // ---------------------------------------------------------------------------
  // Student Packet Extra CSS (inherits all student theme variables cleanly)
  // ---------------------------------------------------------------------------
  var EXTRA_CSS = [
    '.sw-prompt{font-size:1.15rem;font-weight:700;margin:0 0 8px;line-height:1.35}',
    '.sw-sub{margin:0 0 12px;font-size:.95rem}',
    '.sw-h3{margin:0 0 8px;font-size:1.02rem;line-height:1.3}',
    '.sw-label{margin:10px 0 6px;font-weight:700;font-size:.94rem;display:block}',
    '.sw-tools-row{margin:0 0 10px}',
    '.sw-actions{margin-top:16px}',
    '.sw-btn-sm{min-height:44px;min-width:44px;padding:6px 12px;font-size:.9rem;border-radius:10px}',
    '.sw-hint{margin:6px 0 12px;padding:10px 14px;border-radius:12px;border:1px solid var(--accent);background:var(--soft)}',
    '.sw-example{margin:6px 0 12px;padding:10px 14px;border-radius:12px;border:1px solid var(--accent);background:var(--soft);font-size:.94rem;line-height:1.45}',
    '.sw-example[hidden]{display:none}',
    '.sw-select-note{margin:8px 0;padding:8px 12px;border-radius:10px;background:var(--soft);border:1px solid var(--accent);font-weight:700;font-size:.94rem}',
    '.sw-badge{display:inline-block;align-self:flex-start;width:fit-content;margin-inline-start:8px;padding:2px 8px;border-radius:999px;font-size:.82rem;font-weight:700;border:1px solid var(--line)}.cs-card>.sw-badge{margin-inline-start:0}',
    '.sw-badge.is-right{background:var(--ok-bg);color:var(--ok);border-color:var(--ok)}',
    '.sw-badge.is-wrong{background:var(--warn-bg);color:var(--warn);border-color:var(--warn)}',
    '.sw-reveal{margin-top:14px;padding:12px 14px;border-radius:12px;border:1px solid var(--line);background:var(--soft)}',
    '.sw-reveal-list{margin:6px 0 0;padding-inline-start:1.35rem}',
    '.sw-reveal-list li{margin:4px 0}',
    '.sw-chip{min-height:44px;padding:6px 12px;border-radius:999px;font-size:.94rem;background:var(--card);border:1.5px solid var(--accent)}',
    // Concept Sort
    '.cs-tray{margin:10px 0 14px;padding:12px 14px;border:1px dashed var(--line);border-radius:14px;background:var(--bg)}',
    '.cs-card-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:10px}',
    '.cs-bins{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px;margin:12px 0}',
    '.cs-bin{padding:12px;border:2px solid var(--line);border-radius:14px;background:var(--card);display:flex;flex-direction:column;gap:8px}',
    '.cs-bin.is-ready{border-style:dashed;border-color:var(--accent)}',
    '.cs-bin.is-over{background:var(--soft);border-color:var(--accent)}',
    '.cs-bin-head{display:flex;align-items:flex-start;gap:8px}',
    '.cs-bin-desc{margin:2px 0 0;font-size:.88rem}',
    '.cs-bin-cards{display:flex;flex-direction:column;gap:8px}',
    '.cs-bin-cards:empty::after{content:"Drop or choose cards here";color:var(--muted);font-size:.85rem;padding:10px 8px;border:1.5px dashed var(--line);border-radius:10px;text-align:center}',
    '.cs-card{padding:8px;border:2px solid var(--line);border-radius:12px;background:var(--card);display:flex;flex-direction:column;gap:6px}',
    '.cs-card.is-selected{border-color:var(--accent);background:var(--soft)}',
    '.cs-card.is-right{border-color:var(--ok);background:var(--ok-bg)}',
    '.cs-card.is-wrong{border-color:var(--warn);background:var(--warn-bg)}',
    '.cs-card-pick{display:flex;align-items:center;gap:8px;width:100%;text-align:start;background:transparent;border:0;padding:4px;min-height:44px;font-weight:700}',
    '.cs-card-body{display:flex;flex-direction:column;gap:2px}',
    '.cs-card-detail{font-weight:400;font-size:.86rem;color:var(--muted)}',
    '.cs-icon{font-size:1.35rem;line-height:1}',
    '.cs-icon-img{width:28px;height:28px;flex:none;display:block}',
    '.cs-card-controls{display:flex;flex-wrap:wrap;gap:6px;align-items:center}',
    '.cs-select,.sq-slot{font:inherit;font-size:.9rem;min-height:44px;padding:4px 8px;border-radius:8px;border:1.5px solid var(--line);background:var(--bg);color:var(--ink)}',
    // Sequence Order
    '.sq-list{list-style:none;margin:12px 0;padding:0;display:flex;flex-direction:column;gap:10px}',
    '.sq-row{display:flex;flex-wrap:wrap;align-items:center;gap:10px;padding:10px 12px;border:2px solid var(--line);border-radius:14px;background:var(--card)}',
    '.sq-row.is-selected{border-color:var(--accent);background:var(--soft)}',
    '.sq-row.is-right{border-color:var(--ok);background:var(--ok-bg)}',
    '.sq-row.is-wrong{border-color:var(--warn);background:var(--warn-bg)}',
    '.sq-num{flex:none;width:32px;height:32px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;background:var(--soft);border:1.5px solid var(--accent);font-weight:700;font-size:.95rem}',
    '.sq-body{flex:1 1 220px;display:flex;flex-direction:column;gap:2px}',
    '.sq-label{font-size:1rem}',
    '.sq-controls{display:flex;flex-wrap:wrap;gap:6px;align-items:center}',
    '.sq-place-target{border-style:dashed;background:var(--soft)}',
    // Tiered Writing & Cloze
    '.tw-passage{margin:0 0 14px;padding:12px 14px;border-radius:12px;border:1px solid var(--line);background:var(--bg)}',
    '.tw-passage-body{margin:0;white-space:pre-line}',
    '.tw-levels{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0 14px}',
    '.tw-level-btn{min-height:44px;padding:8px 12px;font-size:.92rem;text-align:start;background:var(--card)}',
    '.tw-level-btn[aria-pressed=true]{background:var(--accent);color:var(--accent-ink);border-color:var(--accent);font-weight:700;outline:none}',
    '.tw-level-btn:focus-visible{outline:3px solid var(--focus);outline-offset:2px}',
    '.tw-bank,.tw-starters{margin:8px 0 12px;padding:10px 12px;border-radius:12px;border:1px solid var(--line);background:var(--bg)}',
    '.tw-chips{gap:8px}',
    '.tw-frame-line{margin:10px 0;line-height:2.25}',
    '.tw-blank{display:inline-block;width:clamp(120px,18ch,240px);max-width:calc(100% - 8px);min-height:44px;vertical-align:baseline;font:inherit;padding:4px 10px;margin:2px 4px;border:0;border-bottom:2.5px solid var(--accent);border-radius:8px 8px 0 0;background:var(--soft);color:var(--ink)}',
    '.tw-preview{margin:4px 0 10px;padding:10px 12px;border-radius:10px;border:1px solid var(--line);background:var(--bg)}',
    '.tw-editor{width:100%;min-height:140px;font:inherit;padding:10px 12px;border-radius:12px;border:2px solid var(--line);background:var(--bg);color:var(--ink);resize:vertical}',
    '.tw-checklist{margin:12px 0 0;padding:10px 12px;border-radius:12px;border:1px solid var(--line);background:var(--bg)}',
    '.tw-checklist legend{font-weight:700;padding:0 6px}',
    '.tw-check-row{display:flex;align-items:center;min-height:44px;gap:10px;margin:4px 0;cursor:pointer}',
    '.tw-check-row input[type=checkbox]{width:22px;height:22px;min-width:22px;min-height:22px;margin:0;flex:none;accent-color:var(--accent)}',
    '.tw-count{margin:10px 0 4px;font-weight:700;font-size:.95rem;color:var(--muted)}',
    '.tw-print-sheet{display:none}',
    '.cz-list{margin:10px 0;padding-inline-start:1.4rem;display:flex;flex-direction:column;gap:10px}',
    '.cz-q{line-height:2}',
    // Choice Board
    '.cb-goal{margin:0 0 14px;padding:12px 14px;border-radius:14px;border:2px solid var(--accent);background:var(--soft)}',
    '.cb-goal-kicker{margin:0 0 2px;font-size:.82rem;font-weight:700;text-transform:uppercase;letter-spacing:.04em;color:var(--accent)}',
    '.cb-goal-text{margin:0;font-weight:700;font-size:1.05rem}',
    '.cb-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:12px;margin-top:10px}',
    '.cb-card{display:flex;flex-direction:column;align-items:flex-start;gap:6px;padding:14px;border-radius:16px;border:2px solid var(--accent);background:var(--card);color:var(--ink);text-align:start}',
    '.cb-badge{font-size:.78rem;font-weight:700;padding:2px 8px;border-radius:999px;background:var(--soft);color:var(--accent);border:1px solid var(--accent)}',
    '.cb-card-title{font-size:1.05rem;line-height:1.25}',
    '.cb-card-summary{font-size:.9rem;font-weight:400;color:var(--muted)}',
    '.cb-active-bar{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;margin:0 0 12px;padding:8px 12px;border-radius:12px;background:var(--soft);border:1px solid var(--line)}',
    '.cb-active-title{margin:0;font-weight:700;font-size:.94rem}',
    '@media (prefers-reduced-motion:reduce){*{scroll-behavior:auto}}',
    '@media (forced-colors:active){.cs-card.is-selected,.sq-row.is-selected,.cb-card{border:2px solid Highlight}.tw-level-btn[aria-pressed=true]{forced-color-adjust:none;border:2px solid Highlight;background:Highlight;color:HighlightText}}',
    '@media print{body{background:#fff;color:#000}.card{border:1px solid #000;box-shadow:none}.sw-actions,.sw-tools-row,.tw-levels,.tw-panel,.tw-count,.cb-picker,.cb-active-bar,[data-next],[data-tools-open],[data-feedback]{display:none!important}.tw-print-sheet{display:block!important;margin:12px 0;padding:12px;border:1px solid #000}.tw-print-body{margin-top:10px;white-space:pre-wrap;line-height:1.6}}',
  ].join('\n');

  var ADAPTERS = {
    concept_sort: {
      title: 'Concept Sort',
      labels: CONCEPT_SORT_LABELS,
      render: renderConceptSort,
      prepare: prepareConceptSortCheck,
      score: scoreConceptSort,
    },
    sequence_order: {
      title: 'Sequence Order',
      labels: SEQUENCE_ORDER_LABELS,
      render: renderSequenceOrder,
      prepare: prepareSequenceOrderCheck,
      score: scoreSequenceOrder,
    },
    tiered_writing: {
      title: 'Tiered Writing',
      labels: TIERED_WRITING_LABELS,
      render: renderTieredWriting,
      prepare: prepareTieredWritingCheck,
      score: scoreTieredWriting,
    },
    choice_board: {
      title: 'Choice Board',
      labels: CHOICE_BOARD_LABELS,
      render: renderChoiceBoard,
      prepare: prepareChoiceBoardCheck,
      score: scoreChoiceBoard,
    },
  };

  var api = {
    ACTIVITY_IDS: ACTIVITY_IDS,
    CHOICE_PATHWAY_KINDS: CHOICE_PATHWAY_KINDS,
    ADAPTERS: ADAPTERS,
    EXTRA_CSS: EXTRA_CSS,
    normalizeConceptSortItem: normalizeConceptSortItem,
    normalizeSequenceOrderItem: normalizeSequenceOrderItem,
    normalizeTieredWritingItem: normalizeTieredWritingItem,
    normalizeClozeShortPathway: normalizeClozeShortPathway,
    normalizeChoiceBoardItem: normalizeChoiceBoardItem,
    isSafeSvgDataUri: isSafeSvgDataUri,
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.AlloPacketSortWriteAdapters = api;
})(typeof window !== 'undefined' ? window : globalThis);
