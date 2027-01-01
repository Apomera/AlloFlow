// Educator maker controller for packets-choice.html (Concept Sort, Sequence Order, Tiered Writing, UDL Choice Board).
// Everything runs in this browser tab. Zero network, zero cookies, zero markup strings.
(function () {
  'use strict';

  var STORE_KEY = 'alloflow-packets-choice/1';
  var TRY_PAGE = 'packets-try.html';
  var MAX_STUDENTS = 40;
  var MAX_REOPEN_BYTES = 60 * 1024 * 1024;
  function studioHelpers() { return window.AlloPacketStudioHelpers || null; }
  function safeLocalStorage() {
    var h = studioHelpers();
    if (h && typeof h.safeLocalStorage === 'function') return h.safeLocalStorage(window);
    try { return window.localStorage || null; } catch (_) { return null; }
  }
  function safeJsonParse(raw) {
    var h = studioHelpers();
    if (h && typeof h.safeJsonParse === 'function') return h.safeJsonParse(raw);
    try {
      var text = String(raw == null ? '' : raw);
      if (text.charCodeAt(0) === 0xFEFF) text = text.slice(1);
      return JSON.parse(text, function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; });
    } catch (_) { return null; }
  }
  function isFileWithinLimit(f, maxBytes) {
    var h = studioHelpers();
    if (h && typeof h.isFileWithinLimit === 'function') return h.isFileWithinLimit(f, maxBytes);
    return !!(f && typeof f.size === 'number' && Number.isFinite(f.size) && f.size >= 0 && f.size <= maxBytes);
  }
  function copyTextSafe(text, onOk, onFail) {
    var h = studioHelpers();
    if (h && typeof h.copyTextSafe === 'function') {
      h.copyTextSafe(text, document, window, { onOk: onOk, onFail: onFail });
      return;
    }
    var runFb = function () {
      var ok = false;
      try {
        if (document.body && typeof document.execCommand === 'function') {
          var prev = document.activeElement;
          var ta = document.createElement('textarea');
          ta.value = String(text == null ? '' : text); ta.setAttribute('readonly', '');
          ta.style.position = 'fixed'; ta.style.top = '0'; ta.style.left = '-9999px'; ta.style.opacity = '0';
          document.body.appendChild(ta);
          try { ta.focus(); ta.select(); ok = !!document.execCommand('copy'); }
          finally {
            if (ta.parentNode) ta.parentNode.removeChild(ta);
            if (prev && typeof prev.focus === 'function') { try { prev.focus({ preventScroll: true }); } catch (_) { try { prev.focus(); } catch (__) {} } }
          }
        }
      } catch (_) { ok = false; }
      if (ok) { if (typeof onOk === 'function') onOk(); } else if (typeof onFail === 'function') onFail();
    };
    try {
      if (window.navigator && window.navigator.clipboard && typeof window.navigator.clipboard.writeText === 'function') {
        window.navigator.clipboard.writeText(String(text == null ? '' : text)).then(function () { if (typeof onOk === 'function') onOk(); }, runFb);
        return;
      }
    } catch (_) {}
    runFb();
  }

  var $ = function (id) { return document.getElementById(id); };
  var builder = null;
  var adapters = null;
  var loader = null;
  var bilingualMod = null;
  var verifyCore = null;
  var step = 1;
  var built = null;
  var builtLearner = '';
  var previewSession = null;
  var previewUrl = '';
  var activeSubject = 'all';
  var state = null;

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function setText(id, text) {
    var node = $(id);
    if (node) node.textContent = text == null ? '' : String(text);
  }

  function ensureSrStatus() {
    var node = $('choice-sr-status');
    if (!node && typeof document !== 'undefined' && document.body) {
      node = document.createElement('div');
      node.id = 'choice-sr-status';
      node.className = 'sr-only';
      node.setAttribute('role', 'status');
      node.setAttribute('aria-live', 'polite');
      node.setAttribute('aria-atomic', 'true');
      document.body.appendChild(node);
    }
    return node;
  }

  function announce(msg) {
    var text = msg == null ? '' : String(msg);
    var sr = ensureSrStatus();
    if (sr) sr.textContent = text;
    setText('live-status', '');
    setTimeout(function () { setText('live-status', text); }, 25);
  }

  function prefersReducedMotion() {
    try {
      return !!(typeof window !== 'undefined' && typeof window.matchMedia === 'function'
        && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (_) {
      return false;
    }
  }

  function scrollIntoViewRespectingMotion(node, opts) {
    if (!node || typeof node.scrollIntoView !== 'function') return;
    var behavior = prefersReducedMotion() ? 'auto' : ((opts && opts.behavior) || 'smooth');
    var block = (opts && opts.block) || 'nearest';
    try {
      node.scrollIntoView({ behavior: behavior, block: block });
    } catch (_) {
      try { node.scrollIntoView(); } catch (__) {}
    }
  }

  function isEditableTarget(target) {
    if (!target) return false;
    var tag = target.tagName;
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || !!target.isContentEditable;
  }

  var CHOICE_ACTIVITY_CUES = {
    concept_sort: { sym: '\u25A3', tag: 'Sort' },
    sequence_order: { sym: '\u2195', tag: 'Order' },
    tiered_writing: { sym: '\u270E', tag: 'Write' },
    choice_board: { sym: '\u2726', tag: 'Choice' },
  };

  function applyCvdPalette(on) {
    var active = !!on;
    if (typeof document !== 'undefined' && document.documentElement) {
      if (active) document.documentElement.setAttribute('data-cvd-palette', 'okabe-ito');
      else document.documentElement.removeAttribute('data-cvd-palette');
    }
    var btn = $('choice-cvd-toggle');
    if (btn) {
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      btn.textContent = active ? 'Colorblind palette: On' : 'Colorblind palette';
    }
  }

  function toggleCvdPalette() {
    if (!state) return;
    state.cvdPalette = !state.cvdPalette;
    applyCvdPalette(state.cvdPalette);
    remember();
    if (built && builtCfg) drawPaperSheet(builtCfg, built);
    announce(state.cvdPalette ? 'Okabe-Ito colorblind palette turned on.' : 'Okabe-Ito colorblind palette turned off.');
  }

  function mountCvdPaletteToggle() {
    if ($('choice-cvd-toggle') || typeof document === 'undefined') return $('choice-cvd-toggle');
    var host = $('subject-filters') || ($('reopen') && $('reopen').querySelector('.reopen-row')) || $('step-1');
    if (!host) return null;
    var btn = el('button', 'btn btn-small', state && state.cvdPalette ? 'Colorblind palette: On' : 'Colorblind palette');
    btn.type = 'button';
    btn.id = 'choice-cvd-toggle';
    btn.setAttribute('data-cvd-toggle', '1');
    btn.setAttribute('aria-pressed', state && state.cvdPalette ? 'true' : 'false');
    btn.addEventListener('click', toggleCvdPalette);
    host.appendChild(btn);
    applyCvdPalette(!!(state && state.cvdPalette));
    return btn;
  }

  function fileSize(bytes) {
    if (!(bytes > 0)) return '0 KB';
    return bytes >= 1048576 ? (bytes / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(bytes / 1024)) + ' KB';
  }

  function splitLines(text) {
    return String(text || '').replace(/\r\n?/g, '\n').split('\n').map(function (s) { return s.trim(); }).filter(Boolean);
  }

  function splitComma(text) {
    return String(text || '').split(',').map(function (s) { return s.trim(); }).filter(Boolean);
  }

  function extractIcons(list, keyProp) {
    var map = Object.create(null);
    (Array.isArray(list) ? list : []).forEach(function (entry) {
      if (!entry || typeof entry !== 'object') return;
      var k = String(entry[keyProp] || '').trim().toLowerCase();
      var ic = String(entry.icon || '').trim();
      if (k && k !== '__proto__' && k !== 'constructor' && k !== 'prototype' && ic) map[k] = ic;
    });
    return map;
  }

  function parseCategoriesText(text, iconMap) {
    var icons = iconMap && typeof iconMap === 'object' ? iconMap : null;
    return splitLines(text).slice(0, 4).map(function (line, i) {
      var parts = line.split('|').map(function (p) { return p.trim(); });
      var label = parts[0] || '';
      var icon = parts[2] || (icons && label && Object.prototype.hasOwnProperty.call(icons, label.toLowerCase()) ? icons[label.toLowerCase()] : '');
      var out = { id: 'g' + (i + 1), label: label, description: parts[1] || '' };
      if (icon) out.icon = icon;
      return out;
    }).filter(function (c) { return !!c.label; });
  }

  function formatCategoriesText(cats) {
    return (Array.isArray(cats) ? cats : []).map(function (c) {
      var cols = [c.label];
      if (c.description || (c.icon && String(c.icon).indexOf('data:') !== 0)) cols.push(c.description || '');
      if (c.icon && String(c.icon).indexOf('data:') !== 0) cols.push(c.icon);
      return cols.join(' | ');
    }).join('\n');
  }

  function parseCardsText(text, categories, iconMap) {
    var icons = iconMap && typeof iconMap === 'object' ? iconMap : null;
    var byLabel = Object.create(null);
    (categories || []).forEach(function (c) {
      byLabel[c.label.toLowerCase()] = c.id;
      byLabel[c.id.toLowerCase()] = c.id;
    });
    return splitLines(text).slice(0, 12).map(function (line, i) {
      var parts = line.split('|').map(function (p) { return p.trim(); });
      var catKey = String(parts[1] || '').toLowerCase();
      var cardText = parts[0] || '';
      var icon = parts[3] || (icons && cardText && Object.prototype.hasOwnProperty.call(icons, cardText.toLowerCase()) ? icons[cardText.toLowerCase()] : '');
      var resolvedCat = (catKey && catKey !== '?' && Object.prototype.hasOwnProperty.call(byLabel, catKey)) ? byLabel[catKey] : '';
      return {
        id: 'c' + (i + 1),
        text: cardText,
        category: resolvedCat,
        detail: parts[2] || '',
        icon: icon,
      };
    }).filter(function (c) { return !!c.text && !!c.category; });
  }

  function findInvalidCardLines(text, categories) {
    var byLabel = Object.create(null);
    (categories || []).forEach(function (c) {
      if (!c) return;
      if (c.label) byLabel[c.label.toLowerCase()] = c.id;
      if (c.id) byLabel[c.id.toLowerCase()] = c.id;
    });
    var bad = [];
    splitLines(text).slice(0, 12).forEach(function (line, i) {
      var parts = line.split('|').map(function (p) { return p.trim(); });
      var catKey = String(parts[1] || '').toLowerCase();
      if (!parts[0]) return;
      if (!catKey || catKey === '?' || !Object.prototype.hasOwnProperty.call(byLabel, catKey)) bad.push(i + 1);
    });
    return bad;
  }

  function formatCardsText(cards, categories, markMissing) {
    var labelById = Object.create(null);
    (categories || []).forEach(function (c) { labelById[c.id] = c.label; });
    return (Array.isArray(cards) ? cards : []).map(function (c) {
      var catLabel = (c.category && labelById[c.category]) || c.category || (markMissing ? '?' : '');
      var cols = [c.text, catLabel];
      if (c.detail || (c.icon && String(c.icon).indexOf('data:') !== 0)) cols.push(c.detail || '');
      if (c.icon && String(c.icon).indexOf('data:') !== 0) cols.push(c.icon);
      return cols.join(' | ');
    }).join('\n');
  }

  function parseStepsText(text) {
    return splitLines(text).slice(0, 8).map(function (line, i) {
      var parts = line.split('|').map(function (p) { return p.trim(); });
      if (parts.length >= 2) return { id: 's' + (i + 1), label: parts[0], text: parts.slice(1).join(' | '), order: i };
      return { id: 's' + (i + 1), label: '', text: parts[0], order: i };
    }).filter(function (s) { return !!s.text; });
  }

  function formatStepsText(steps) {
    return (Array.isArray(steps) ? steps : []).map(function (s) {
      return s.label ? (s.label + ' | ' + s.text) : s.text;
    }).join('\n');
  }

  function parseClozeQuestionsText(text) {
    return splitLines(text).slice(0, 8).map(function (line, i) {
      var parts = line.split('|').map(function (p) { return p.trim(); });
      var qText = parts[0] || '';
      var ans = splitComma(parts[1] || '');
      return { id: 'q' + (i + 1), text: qText, answers: ans };
    }).filter(function (q) { return !!q.text && q.answers.length > 0; });
  }

  function formatClozeQuestionsText(qs) {
    return (Array.isArray(qs) ? qs : []).map(function (q) {
      return q.text + ' | ' + (q.answers || []).join(', ');
    }).join('\n');
  }

  function parseGlossaryText(text) {
    var out = {};
    splitLines(text).slice(0, 40).forEach(function (line) {
      var parts = line.split('|').map(function (p) { return p.trim(); });
      var en = parts[0] || '';
      if (!en || en === '__proto__' || en === 'constructor' || en === 'prototype') return;
      var translations = {};
      parts.slice(1).forEach(function (pair) {
        var idx = pair.indexOf(':');
        if (idx > 0) {
          var code = pair.slice(0, idx).trim().toLowerCase();
          var val = pair.slice(idx + 1).trim();
          if (/^[a-z]{2,8}$/.test(code) && code !== '__proto__' && code !== 'constructor' && code !== 'prototype' && val) translations[code] = val;
        }
      });
      if (Object.keys(translations).length) out[en] = translations;
    });
    return out;
  }

  function formatGlossaryText(map) {
    if (!map || typeof map !== 'object') return '';
    return Object.keys(map).map(function (word) {
      var t = map[word] && typeof map[word] === 'object' ? map[word] : {};
      var pairs = Object.keys(t).map(function (code) { return code + ':' + t[code]; });
      return [word].concat(pairs).join(' | ');
    }).join('\n');
  }

  // Keep the same structured fields in the editor, saved draft and student packet.
  // Rebuilding one list never edits the source template or resets the other lists.
  var writingGroups = {
    combine: { key: 'combineWarmup', name: 'Sentence pair', limit: 3, fields: [
      ['a', 'First sentence', 140], ['b', 'Second sentence', 140],
      ['cue', 'Joining words (optional)', 40], ['model', 'Sample combined sentence (optional)', 240],
    ] },
    mentor: { key: 'mentorText', name: 'Model sentence', limit: 6, fields: [
      ['role', 'Role', 32], ['text', 'Sentence', 220],
    ] },
    planner: { key: 'plannerFields', name: 'Planning prompt', limit: 5, fields: [
      ['label', 'Prompt', 48], ['placeholder', 'Hint (optional)', 120],
    ] },
    checks: { key: 'checks', name: 'Feature', limit: 5, fields: [
      ['label', 'Writing feature', 120], ['weakPass', 'In the first draft'], ['strongPass', 'In the revision'],
    ] },
  };

  function drawWritingGroup(id, focus) {
    var group = writingGroups[id];
    var host = $('f-tw-' + id);
    var owner = id === 'checks' ? state.write.exemplar : state.write;
    var rows = Array.isArray(owner[group.key]) ? owner[group.key] : [];
    host.textContent = '';
    function changeList(list, next) {
      owner[group.key] = list;
      drawWritingGroup(id, next);
      remember();
      updateWritingStatus();
    }
    rows.forEach(function (row, i) {
      var source = typeof row === 'string' ? { label: row } : row || {};
      var card = el('fieldset');
      var name = group.name + ' ' + (i + 1);
      card.appendChild(el('legend', '', name));
      group.fields.forEach(function (field) {
        var key = field[0], limit = field[2];
        var control = el(limit > 100 ? 'textarea' : 'input');
        control.id = host.id + '-' + i + '-' + key;
        var label = el('label', '', field[1]);
        label.htmlFor = control.id;
        if (limit) {
          var box = el('div', 'field');
          if (limit > 100) control.rows = 2;
          else control.type = 'text';
          control.maxLength = limit;
          control.value = source[key] || '';
          box.appendChild(label);
          box.appendChild(control);
          card.appendChild(box);
        } else {
          label.className = 'tw-include';
          control.type = 'checkbox';
          control.checked = !!source[key];
          label.insertBefore(control, label.firstChild);
          card.appendChild(label);
        }
        control.addEventListener(limit ? 'input' : 'change', function () {
          // A shallow copy avoids changing the template when a teacher edits a row.
          rows[i] = Object.assign({}, typeof rows[i] === 'string' ? source : rows[i]);
          rows[i][key] = limit ? control.value : control.checked;
          owner[group.key] = rows;
          remember();
          updateWritingStatus();
        });
      });
      var remove = el('button', 'btn', 'Remove ' + name.toLowerCase());
      remove.type = 'button';
      remove.addEventListener('click', function () {
        changeList(rows.filter(function (_, k) { return k !== i; }), i);
      });
      card.appendChild(remove);
      host.appendChild(card);
    });
    var add = el('button', 'btn', 'Add ' + group.name.toLowerCase());
    add.type = 'button';
    add.disabled = rows.length >= group.limit;
    add.addEventListener('click', function () {
      if (rows.length < group.limit) changeList(rows.concat([{}]), rows.length);
    });
    host.appendChild(add);
    setText('tw-total-' + id, '(' + rows.length + ')');
    if (typeof focus === 'number') {
      var input = $(host.id + '-' + focus + '-' + group.fields[0][0]);
      (input || add).focus();
    }
  }

  function writingProblem() {
    var w = state.write;
    if (!w || w.skipExtras) return null;
    function issue(field, text) { return { id: 'f-tw-' + field, message: text }; }
    var ex = w.exemplar || {};
    var first = !!String(ex.weak || '').trim(), last = !!String(ex.strong || '').trim();
    if (first !== last || (!first && ((ex.weakNotes || []).length || (ex.strongNotes || []).length))) {
      return issue(first ? 'ex-strong' : 'ex-weak', 'Add both drafts for comparison, or clear both drafts and their notes.');
    }
    function tooLong(list, count, length) {
      return Array.isArray(list) && (list.length > count || list.some(function (v) { return String(v).length > length; }));
    }
    if (tooLong(ex.weakNotes, 4, 160)) return issue('ex-weak-notes', 'Use up to four first-draft notes of 160 characters each.');
    if (tooLong(ex.strongNotes, 4, 160)) return issue('ex-strong-notes', 'Use up to four revision notes of 160 characters each.');
    if (tooLong(w.transitionBank, 12, 40)) return issue('transitions', 'Use up to 12 linking phrases of 40 characters each.');
    var ids = ['combine', 'mentor', 'planner'];
    for (var i = 0; i < ids.length; i++) {
      var group = writingGroups[ids[i]], rows = w[group.key] || [];
      for (var j = 0; j < rows.length; j++) {
        var row = rows[j];
        if (!row || typeof row === 'string' || !group.fields.some(function (f) { return String(row[f[0]] || '').trim(); })) continue;
        for (var k = 0; k < (ids[i] === 'planner' ? 1 : 2); k++) {
          var field = group.fields[k];
          if (!String(row[field[0]] || '').trim()) {
            return issue(ids[i] + '-' + j + '-' + field[0], group.name + ' ' + (j + 1) + ' needs a ' + field[1].toLowerCase() + '. Complete or remove this row.');
          }
        }
      }
    }
    return null;
  }

  function updateWritingStatus() {
    var edit = $('tw-extras-edit');
    if (!edit) return;
    edit.hidden = !!state.write.skipExtras;
    var previous = edit.querySelector('[aria-invalid="true"]');
    if (previous) {
      previous.removeAttribute('aria-invalid');
      if (previous.dataset.help) previous.setAttribute('aria-describedby', previous.dataset.help);
      else previous.removeAttribute('aria-describedby');
      delete previous.dataset.help;
    }
    var issue = writingProblem();
    var note = $('tw-support-problem');
    note.hidden = !issue;
    note.textContent = issue ? issue.message : '';
    if (issue && $(issue.id)) {
      var target = $(issue.id);
      target.setAttribute('aria-invalid', 'true');
      target.dataset.help = target.getAttribute('aria-describedby') || '';
      target.setAttribute('aria-describedby', ('tw-support-problem ' + target.dataset.help).trim());
    }
    var status = edit.hidden ? 'Extra supports are off. Your frames, starters and word bank stay in the packet.'
      : 'Open a section to review or change what students will see.';
    if ($('tw-extras-status').textContent !== status) setText('tw-extras-status', status);
  }

  function cloneExemplar(ex) {
    if (!ex || typeof ex !== 'object') return { weak: '', weakNotes: [], strong: '', strongNotes: [], checks: [] };
    return {
      weak: String(ex.weak || '').slice(0, 600),
      weakNotes: Array.isArray(ex.weakNotes) ? ex.weakNotes.slice(0, 4) : [],
      strong: String(ex.strong || '').slice(0, 900),
      strongNotes: Array.isArray(ex.strongNotes) ? ex.strongNotes.slice(0, 4) : [],
      checks: Array.isArray(ex.checks) ? ex.checks.slice(0, 5).map(function (c) { return { label: c.label, weakPass: !!c.weakPass, strongPass: c.strongPass !== false }; }) : [],
    };
  }

  function defaultStateFromTemplates() {
    var tpl = builder.templateById('sci_ecosystems_choice') || builder.templates()[0];
    var sortTpl = builder.templateById('sci_states_matter_sort');
    var seqTpl = builder.templateById('sci_water_cycle_seq');
    var writeTpl = builder.templateById('ela_claim_evidence_write');
    var elaChoice = builder.templateById('ela_story_elements_choice');
    var clozePath = elaChoice ? elaChoice.item.pathways.filter(function (p) { return p.kind === 'cloze_short'; })[0] : null;
    var ecoPaths = tpl.item.pathways;
    var pathByKind = function (k) { return ecoPaths.filter(function (p) { return p.kind === k; })[0] || null; };

    return {
      templateId: tpl.id,
      activity: tpl.activity,
      mode: 'practice',
      form: 'Form A',
      timeLimitMin: '',
      allowReadAloudInCheck: false,
      title: tpl.title,
      homeLanguages: [],
      glossaryText: '',
      stationMode: false,
      qrPublicKey: '',
      wsForm: 'A',
      wsEasier: false,
      wsFont: 'arial',
      wsPageSize: 'letter',
      wsReflection: false,
      cvdPalette: false,
      sort: {
        topic: sortTpl.item.word,
        prompt: sortTpl.item.prompt,
        hint: sortTpl.item.hint || '',
        workedExample: sortTpl.item.workedExample || '',
        catsText: formatCategoriesText(sortTpl.item.categories),
        cardsText: formatCardsText(sortTpl.item.cards, sortTpl.item.categories),
        catIcons: extractIcons(sortTpl.item.categories, 'label'),
        cardIcons: extractIcons(sortTpl.item.cards, 'text'),
      },
      seq: {
        topic: seqTpl.item.word,
        prompt: seqTpl.item.prompt,
        hint: seqTpl.item.hint || '',
        workedExample: seqTpl.item.workedExample || '',
        stepsText: formatStepsText(seqTpl.item.steps),
      },
      write: {
        topic: writeTpl.item.word,
        prompt: writeTpl.item.prompt,
        hint: writeTpl.item.hint || '',
        workedExample: writeTpl.item.workedExample || '',
        passageTitle: writeTpl.item.passageTitle || '',
        passage: writeTpl.item.passage || '',
        minWords: writeTpl.item.minWords || 14,
        defaultLevel: 'frames',
        bankText: (writeTpl.item.wordBank || []).join(', '),
        transitionBank: Array.isArray(writeTpl.item.transitionBank) ? writeTpl.item.transitionBank.slice() : [],
        mentorText: Array.isArray(writeTpl.item.mentorText) ? writeTpl.item.mentorText.slice() : [],
        plannerFields: Array.isArray(writeTpl.item.plannerFields) ? writeTpl.item.plannerFields.slice() : [],
        combineWarmup: Array.isArray(writeTpl.item.combineWarmup) ? writeTpl.item.combineWarmup.slice() : [],
        exemplar: cloneExemplar(writeTpl.item.exemplar),
        framesText: (writeTpl.item.frames || []).join('\n'),
        startersText: (writeTpl.item.starters || []).join('\n'),
        checklistText: (writeTpl.item.checklist || []).join('\n'),
      },
      choice: {
        topic: tpl.item.word,
        goal: tpl.item.goal,
        prompt: tpl.item.prompt,
        hint: tpl.item.hint || '',
        workedExample: tpl.item.workedExample || '',
        enabled: { concept_sort: true, sequence_order: true, cloze_short: false, tiered_writing: true },
        sort: {
          title: pathByKind('concept_sort').title,
          summary: pathByKind('concept_sort').summary,
          prompt: pathByKind('concept_sort').data.prompt || '',
          hint: pathByKind('concept_sort').data.hint || '',
          workedExample: pathByKind('concept_sort').data.workedExample || '',
          catsText: formatCategoriesText(pathByKind('concept_sort').data.categories),
          cardsText: formatCardsText(pathByKind('concept_sort').data.cards, pathByKind('concept_sort').data.categories),
          catIcons: extractIcons(pathByKind('concept_sort').data.categories, 'label'),
          cardIcons: extractIcons(pathByKind('concept_sort').data.cards, 'text'),
        },
        seq: {
          title: pathByKind('sequence_order').title,
          summary: pathByKind('sequence_order').summary,
          prompt: pathByKind('sequence_order').data.prompt || '',
          hint: pathByKind('sequence_order').data.hint || '',
          workedExample: pathByKind('sequence_order').data.workedExample || '',
          stepsText: formatStepsText(pathByKind('sequence_order').data.steps),
        },
        cloze: {
          title: clozePath ? clozePath.title : 'Complete Key Statements',
          summary: clozePath ? clozePath.summary : 'Fill in key terms in short sentences.',
          prompt: clozePath ? (clozePath.data.prompt || '') : '',
          hint: clozePath ? (clozePath.data.hint || '') : '',
          workedExample: clozePath ? (clozePath.data.workedExample || '') : '',
          bankText: clozePath ? (clozePath.data.wordBank || []).join(', ') : '',
          qsText: clozePath ? formatClozeQuestionsText(clozePath.data.questions) : '',
        },
        write: {
          title: pathByKind('tiered_writing').title,
          summary: pathByKind('tiered_writing').summary,
          prompt: pathByKind('tiered_writing').data.prompt,
          hint: pathByKind('tiered_writing').data.hint || '',
          workedExample: pathByKind('tiered_writing').data.workedExample || '',
          passageTitle: pathByKind('tiered_writing').data.passageTitle || '',
          passage: pathByKind('tiered_writing').data.passage || '',
          minWords: pathByKind('tiered_writing').data.minWords || 12,
          defaultLevel: pathByKind('tiered_writing').data.defaultLevel || 'frames',
          bankText: (pathByKind('tiered_writing').data.wordBank || []).join(', '),
          framesText: (pathByKind('tiered_writing').data.frames || []).join('\n'),
          startersText: (pathByKind('tiered_writing').data.starters || []).join('\n'),
          checklistText: (pathByKind('tiered_writing').data.checklist || []).join('\n'),
        },
      },
    };
  }

  function applyTemplate(tpl) {
    if (!tpl) return;
    state.templateId = tpl.id;
    state.activity = tpl.activity;
    state.mode = 'practice';
    state.title = tpl.title;
    if (tpl.activity === 'concept_sort') {
      state.sort = {
        topic: tpl.item.word,
        prompt: tpl.item.prompt,
        hint: tpl.item.hint || '',
        workedExample: tpl.item.workedExample || '',
        catsText: formatCategoriesText(tpl.item.categories),
        cardsText: formatCardsText(tpl.item.cards, tpl.item.categories),
        catIcons: extractIcons(tpl.item.categories, 'label'),
        cardIcons: extractIcons(tpl.item.cards, 'text'),
      };
    } else if (tpl.activity === 'sequence_order') {
      state.seq = {
        topic: tpl.item.word,
        prompt: tpl.item.prompt,
        hint: tpl.item.hint || '',
        workedExample: tpl.item.workedExample || '',
        stepsText: formatStepsText(tpl.item.steps),
      };
    } else if (tpl.activity === 'tiered_writing') {
      state.write = {
        topic: tpl.item.word,
        prompt: tpl.item.prompt,
        hint: tpl.item.hint || '',
        workedExample: tpl.item.workedExample || '',
        passageTitle: tpl.item.passageTitle || '',
        passage: tpl.item.passage || '',
        minWords: tpl.item.minWords || 14,
        defaultLevel: tpl.item.defaultLevel || 'frames',
        bankText: (tpl.item.wordBank || []).join(', '),
        transitionBank: Array.isArray(tpl.item.transitionBank) ? tpl.item.transitionBank.slice() : [],
        mentorText: Array.isArray(tpl.item.mentorText) ? tpl.item.mentorText.slice() : [],
        plannerFields: Array.isArray(tpl.item.plannerFields) ? tpl.item.plannerFields.slice() : [],
        combineWarmup: Array.isArray(tpl.item.combineWarmup) ? tpl.item.combineWarmup.slice() : [],
        exemplar: cloneExemplar(tpl.item.exemplar),
        framesText: (tpl.item.frames || []).join('\n'),
        startersText: (tpl.item.starters || []).join('\n'),
        checklistText: (tpl.item.checklist || []).join('\n'),
      };
    } else if (tpl.activity === 'choice_board') {
      state.choice.topic = tpl.item.word;
      state.choice.goal = tpl.item.goal;
      state.choice.prompt = tpl.item.prompt;
      state.choice.hint = tpl.item.hint || '';
      state.choice.workedExample = tpl.item.workedExample || '';
      state.choice.enabled = { concept_sort: false, sequence_order: false, cloze_short: false, tiered_writing: false };
      (tpl.item.pathways || []).forEach(function (p) {
        state.choice.enabled[p.kind] = true;
        if (p.kind === 'concept_sort') {
          state.choice.sort = {
            title: p.title,
            summary: p.summary,
            prompt: p.data.prompt || '',
            hint: p.data.hint || '',
            workedExample: p.data.workedExample || '',
            catsText: formatCategoriesText(p.data.categories),
            cardsText: formatCardsText(p.data.cards, p.data.categories),
            catIcons: extractIcons(p.data.categories, 'label'),
            cardIcons: extractIcons(p.data.cards, 'text'),
          };
        } else if (p.kind === 'sequence_order') {
          state.choice.seq = {
            title: p.title,
            summary: p.summary,
            prompt: p.data.prompt || '',
            hint: p.data.hint || '',
            workedExample: p.data.workedExample || '',
            stepsText: formatStepsText(p.data.steps),
          };
        } else if (p.kind === 'cloze_short') {
          state.choice.cloze = {
            title: p.title,
            summary: p.summary,
            prompt: p.data.prompt || '',
            hint: p.data.hint || '',
            workedExample: p.data.workedExample || '',
            bankText: (p.data.wordBank || []).join(', '),
            qsText: formatClozeQuestionsText(p.data.questions),
          };
        } else if (p.kind === 'tiered_writing') {
          state.choice.write = {
            title: p.title,
            summary: p.summary,
            prompt: p.data.prompt,
            hint: p.data.hint || '',
            workedExample: p.data.workedExample || '',
            passageTitle: p.data.passageTitle || '',
            passage: p.data.passage || '',
            minWords: p.data.minWords || 12,
            defaultLevel: p.data.defaultLevel || 'frames',
            bankText: (p.data.wordBank || []).join(', '),
            framesText: (p.data.frames || []).join('\n'),
            startersText: (p.data.starters || []).join('\n'),
            checklistText: (p.data.checklist || []).join('\n'),
          };
        }
      });
    }
    remember();
  }

  var drafts = null;
  function remember() {
    if (drafts) return drafts.saveLocal();
    var h = studioHelpers();
    if (h && typeof h.writeStorageItem === 'function') { h.writeStorageItem(window, STORE_KEY, JSON.stringify(state)); return; }
    try { var ls = safeLocalStorage(); if (ls) ls.setItem(STORE_KEY, JSON.stringify(state)); } catch (_) {}
  }

  var SHARED_UDL_KEY = 'alloflow-packets-packs-udl/1';
  function readSharedUdlDefaults() {
    var empty = { fontFamily: '', pageSize: '', form: '', bilingualLang: '' };
    try {
      var ls = safeLocalStorage();
      if (!ls || typeof ls.getItem !== 'function') return empty;
      var raw = ls.getItem(SHARED_UDL_KEY);
      if (!raw) return empty;
      var parsed = safeJsonParse(raw);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return empty;
      var f = typeof parsed.fontFamily === 'string' ? parsed.fontFamily.trim().toLowerCase() : '';
      var p = typeof parsed.pageSize === 'string' ? parsed.pageSize.trim().toLowerCase() : '';
      var frmRaw = typeof parsed.form === 'string' ? parsed.form.trim().toLowerCase() : '';
      var frm = frmRaw === 'a' ? 'A' : (frmRaw === 'b' ? 'B' : (frmRaw === 'c' ? 'C' : (frmRaw === 'mix' ? 'mix' : '')));
      var bi = typeof parsed.bilingualLang === 'string' ? parsed.bilingualLang.trim().toLowerCase() : '';
      return {
        fontFamily: (f === 'arial' || f === 'lexend' || f === 'atkinson' || f === 'opendyslexic' || f === 'andika') ? f : '',
        pageSize: (p === 'letter' || p === 'a4') ? p : '',
        form: frm,
        bilingualLang: /^(es|fr|zh|ar|vi|pt|so|ht|sw|fa|ln|rw|rn|ps|uk|ru|hi|bn|ur|ne|ko|tl)$/.test(bi) ? bi : '',
      };
    } catch (_) {
      return empty;
    }
  }
  function applySharedUdlDefaults(base) {
    var udl = readSharedUdlDefaults();
    if (udl.fontFamily) base.wsFont = wsNormalizeFontFamily(udl.fontFamily);
    if (udl.pageSize) base.wsPageSize = wsNormalizePageSize(udl.pageSize);
    if (udl.form) base.wsForm = wsNormalizeForm(udl.form);
    if (udl.bilingualLang) base.homeLanguages = [udl.bilingualLang];
    return base;
  }

  function recall() {
    var base = defaultStateFromTemplates();
    try {
      var ls = safeLocalStorage();
      var raw = ls && typeof ls.getItem === 'function' ? ls.getItem(STORE_KEY) : null;
      if (!raw) return applySharedUdlDefaults(base);
      var parsed = safeJsonParse(raw);
      if (!parsed || typeof parsed !== 'object') return base;
      var merged = Object.assign(base, parsed, {
        allowReadAloudInCheck: !!parsed.allowReadAloudInCheck,
        wsForm: wsNormalizeForm(parsed.wsForm),
        wsEasier: !!parsed.wsEasier,
        wsFont: wsNormalizeFontFamily(parsed.wsFont),
        wsPageSize: wsNormalizePageSize(parsed.wsPageSize),
        wsReflection: !!parsed.wsReflection,
        cvdPalette: !!parsed.cvdPalette,
        sort: Object.assign(base.sort, parsed.sort || {}),
        seq: Object.assign(base.seq, parsed.seq || {}),
        write: Object.assign(base.write, parsed.write || {}),
        choice: Object.assign(base.choice, parsed.choice || {}, {
          enabled: Object.assign(base.choice.enabled, (parsed.choice && parsed.choice.enabled) || {}),
          sort: Object.assign(base.choice.sort, (parsed.choice && parsed.choice.sort) || {}),
          seq: Object.assign(base.choice.seq, (parsed.choice && parsed.choice.seq) || {}),
          cloze: Object.assign(base.choice.cloze, (parsed.choice && parsed.choice.cloze) || {}),
          write: Object.assign(base.choice.write, (parsed.choice && parsed.choice.write) || {}),
        }),
      });
      return merged;
    } catch (_) {
      return base;
    }
  }

  function buildLessonConfig() {
    var act = state.activity;
    var item = null;
    if (act === 'concept_sort') {
      var cats = parseCategoriesText(state.sort.catsText, state.sort.catIcons);
      var cards = parseCardsText(state.sort.cardsText, cats, state.sort.cardIcons);
      item = {
        id: 'cs-1',
        word: state.sort.topic || state.title || 'Concept Sort',
        prompt: state.sort.prompt,
        hint: state.sort.hint,
        workedExample: state.sort.workedExample || '',
        categories: cats,
        cards: cards,
      };
    } else if (act === 'sequence_order') {
      item = {
        id: 'sq-1',
        word: state.seq.topic || state.title || 'Sequence Order',
        prompt: state.seq.prompt,
        hint: state.seq.hint,
        workedExample: state.seq.workedExample || '',
        steps: parseStepsText(state.seq.stepsText),
      };
    } else if (act === 'tiered_writing') {
      item = {
        id: 'tw-1',
        word: state.write.topic || state.title || 'Tiered Writing',
        prompt: state.write.prompt,
        hint: state.write.hint || '',
        workedExample: state.write.workedExample || '',
        passageTitle: state.write.passageTitle,
        passage: state.write.passage,
        minWords: Math.max(3, Math.min(250, Number(state.write.minWords) || 14)),
        defaultLevel: state.write.defaultLevel || 'frames',
        wordBank: splitComma(state.write.bankText),
        transitionBank: Array.isArray(state.write.transitionBank) ? state.write.transitionBank.slice() : [],
        mentorText: Array.isArray(state.write.mentorText) ? state.write.mentorText.slice() : [],
        plannerFields: Array.isArray(state.write.plannerFields) ? state.write.plannerFields.slice() : [],
        combineWarmup: Array.isArray(state.write.combineWarmup) ? state.write.combineWarmup.slice() : [],
        exemplar: state.write.exemplar && state.write.exemplar.weak && state.write.exemplar.strong ? cloneExemplar(state.write.exemplar) : null,
        frames: splitLines(state.write.framesText),
        starters: splitLines(state.write.startersText),
        checklist: splitLines(state.write.checklistText),
      };
      if (state.write.skipExtras) {
        item.hint = '';
        item.workedExample = '';
        item.transitionBank = [];
        item.mentorText = [];
        item.plannerFields = [];
        item.combineWarmup = [];
        item.exemplar = null;
      }
    } else {
      var pathways = [];
      if (state.choice.enabled.concept_sort) {
        var cbCats = parseCategoriesText(state.choice.sort.catsText, state.choice.sort.catIcons);
        pathways.push({
          id: 'path_sort',
          kind: 'concept_sort',
          title: state.choice.sort.title || 'Sort the Concepts',
          summary: state.choice.sort.summary || 'Group cards into categories.',
          data: {
            id: 'cb-cs',
            word: state.choice.topic,
            prompt: state.choice.sort.prompt || state.choice.sort.summary,
            hint: state.choice.sort.hint || '',
            workedExample: state.choice.sort.workedExample || '',
            categories: cbCats,
            cards: parseCardsText(state.choice.sort.cardsText, cbCats, state.choice.sort.cardIcons),
          },
        });
      }
      if (state.choice.enabled.sequence_order) {
        pathways.push({
          id: 'path_seq',
          kind: 'sequence_order',
          title: state.choice.seq.title || 'Order the Steps',
          summary: state.choice.seq.summary || 'Put the steps in order.',
          data: {
            id: 'cb-sq',
            word: state.choice.topic,
            prompt: state.choice.seq.prompt || state.choice.seq.summary,
            hint: state.choice.seq.hint || '',
            workedExample: state.choice.seq.workedExample || '',
            steps: parseStepsText(state.choice.seq.stepsText),
          },
        });
      }
      if (state.choice.enabled.cloze_short) {
        pathways.push({
          id: 'path_cloze',
          kind: 'cloze_short',
          title: state.choice.cloze.title || 'Complete the Statements',
          summary: state.choice.cloze.summary || 'Fill in key terms.',
          data: {
            prompt: state.choice.cloze.prompt || state.choice.cloze.summary,
            hint: state.choice.cloze.hint || '',
            workedExample: state.choice.cloze.workedExample || '',
            wordBank: splitComma(state.choice.cloze.bankText),
            questions: parseClozeQuestionsText(state.choice.cloze.qsText),
          },
        });
      }
      if (state.choice.enabled.tiered_writing) {
        pathways.push({
          id: 'path_write',
          kind: 'tiered_writing',
          title: state.choice.write.title || 'Write an Explanation',
          summary: state.choice.write.summary || 'Explain with frames, starters, or your own words.',
          data: {
            id: 'cb-tw',
            word: state.choice.topic,
            prompt: state.choice.write.prompt,
            hint: state.choice.write.hint || '',
            workedExample: state.choice.write.workedExample || '',
            passageTitle: state.choice.write.passageTitle || '',
            passage: state.choice.write.passage,
            minWords: Math.max(3, Math.min(250, Number(state.choice.write.minWords) || 12)),
            defaultLevel: state.choice.write.defaultLevel || 'frames',
            wordBank: splitComma(state.choice.write.bankText),
            frames: splitLines(state.choice.write.framesText),
            starters: splitLines(state.choice.write.startersText),
            checklist: splitLines(state.choice.write.checklistText),
          },
        });
      }
      item = {
        id: 'cb-1',
        word: state.choice.topic || state.title || 'UDL Choice Board',
        goal: state.choice.goal,
        prompt: state.choice.prompt,
        hint: state.choice.hint || '',
        workedExample: state.choice.workedExample || '',
        pathways: pathways.slice(0, 3),
      };
    }

    var mins = Number(state.timeLimitMin);
    var rawCode = ($('f-check-code') && typeof $('f-check-code').value === 'string') ? $('f-check-code').value.trim() : '';
    var resolvedMode = builder.CHECK_CAPABLE[act] && state.mode === 'probe' ? 'probe' : 'practice';
    return {
      title: state.title || (item && item.word) || 'Choice Packet',
      activity: act,
      mode: resolvedMode,
      form: state.form || 'Form A',
      timeLimitS: mins > 0 ? Math.round(mins * 60) : null,
      teacherCode: (resolvedMode === 'probe' && rawCode.length >= 4) ? rawCode.slice(0, 64) : undefined,
      allowReadAloudInCheck: Boolean(state.allowReadAloudInCheck),
      items: [item],
      homeLanguages: Array.isArray(state.homeLanguages) ? state.homeLanguages.slice() : [],
      bilingualGlossary: resolvedMode === 'probe' ? undefined : parseGlossaryText(state.glossaryText),
      stationMode: !!state.stationMode,
      qrPublicKey: String(state.qrPublicKey || '').trim() || undefined,
    };
  }

  function validateStep2() {
    var act = state.activity;
    if (act === 'concept_sort') {
      var cats = parseCategoriesText(state.sort.catsText);
      if (cats.length < 2) return 'Enter at least 2 categories (one per line).';
      var badSort = findInvalidCardLines(state.sort.cardsText, cats);
      if (badSort.length) return 'Every card needs a matching category (replace ? or fix unmatched categories on card line ' + badSort.join(', ') + ').';
      var cards = parseCardsText(state.sort.cardsText, cats);
      if (cards.length < 2) return 'Enter at least 2 cards with matching categories.';
    } else if (act === 'sequence_order') {
      if (String(state.seq.stepsText || '').trim().indexOf('?') === 0) {
        return 'Check files strip the true step order. Put the steps in order from first to last and remove the leading ? before making the file.';
      }
      var steps = parseStepsText(state.seq.stepsText);
      if (steps.length < 3) return 'Enter at least 3 ordered steps (one per line).';
    } else if (act === 'tiered_writing') {
      if (!String(state.write.prompt || '').trim()) return 'Enter a writing prompt.';
      if (!splitLines(state.write.framesText).length) return 'Enter at least 1 Level 1 sentence frame.';
      var problem = writingProblem();
      if (problem) return problem.message;
    } else if (act === 'choice_board') {
      if (state.choice.enabled.concept_sort && state.choice.sort) {
        var cbCats = parseCategoriesText(state.choice.sort.catsText);
        var badCbSort = findInvalidCardLines(state.choice.sort.cardsText, cbCats);
        if (badCbSort.length) return 'Every Concept Sort card needs a matching category (replace ? or fix unmatched categories on card line ' + badCbSort.join(', ') + ').';
      }
      if (state.choice.enabled.sequence_order && String((state.choice.seq && state.choice.seq.stepsText) || '').trim().indexOf('?') === 0) {
        return 'Check files strip the true step order in the Sequence pathway. Put the steps in order and remove the leading ? before making the file.';
      }
      var chosen = Object.keys(state.choice.enabled).filter(function (k) { return state.choice.enabled[k]; });
      if (chosen.length < 2 || chosen.length > 3) return 'Select 2 or 3 pathways for the Choice Board.';
      var cfg = buildLessonConfig();
      if (!cfg.items[0].pathways || cfg.items[0].pathways.length < 2) return 'At least 2 selected pathways need valid items.';
    }
    var qrKey = String(state.qrPublicKey || '').trim();
    if (qrKey && window.AlloPacketQrCrypto && !window.AlloPacketQrCrypto.parsePublicKey(qrKey)) {
      return 'That Sealed QR key is not valid. Leave it blank, or turn on Show QR code at end in the last step and pick a QR password.';
    }
    return '';
  }

  // ---------------------------------------------------------------------------
  // Rendering Steps
  // ---------------------------------------------------------------------------
  function drawTemplates() {
    var host = $('template-list');
    if (!host) return;
    host.textContent = '';
    var list = builder.templates().filter(function (t) {
      return activeSubject === 'all' || t.subject === activeSubject;
    });
    list.forEach(function (tpl) {
      var actName = adapters.ADAPTERS[tpl.activity] ? adapters.ADAPTERS[tpl.activity].title : tpl.activity;
      var btn = el('button', 'template-card');
      btn.type = 'button';
      btn.setAttribute('data-template-id', tpl.id);
      btn.setAttribute('aria-pressed', state.templateId === tpl.id ? 'true' : 'false');
      var meta = el('span', 'template-meta');
      meta.appendChild(el('span', 'template-tag', tpl.subject));
      meta.appendChild(el('span', 'template-tag', tpl.gradeBand));
      var cueInfo = CHOICE_ACTIVITY_CUES[tpl.activity] || { sym: '\u25C6', tag: actName };
      var actTag = el('span', 'template-tag', cueInfo.sym + ' ' + actName);
      actTag.setAttribute('data-choice-cue', tpl.activity);
      meta.appendChild(actTag);
      var gCount = tpl.suggestedGlossary && typeof tpl.suggestedGlossary === 'object' ? Object.keys(tpl.suggestedGlossary).length : 0;
      if (gCount > 0) {
        var gTag = el('span', 'template-tag', gCount + '-term glossary');
        gTag.setAttribute('data-tpl-glossary-cue', String(gCount));
        meta.appendChild(gTag);
      }
      btn.appendChild(meta);
      btn.appendChild(el('span', 'template-name', tpl.name));
      btn.appendChild(el('span', 'template-summary', tpl.summary));
      btn.addEventListener('click', function () {
        applyTemplate(tpl);
        drawStep1();
        announce('Loaded template ' + tpl.name + '.');
      });
      host.appendChild(btn);
    });
  }

  var QUICK_CLASSROOM_RECIPES = [
    { id: 'concept_sort', templateId: 'sci_states_matter_sort', label: 'Concept Sort', sub: 'Solid, Liquid & Gas · 3 categories, instant feedback' },
    { id: 'timeline', templateId: 'ss_bill_to_law_seq', label: 'Historical / Story Timeline', sub: 'Sequence events first to last with Up/Down controls' },
    { id: 'cer_writing', templateId: 'ela_claim_evidence_write', label: 'Tiered CER Writing Frame', sub: 'Claim, evidence & reasoning with 3 scaffold levels' },
    { id: 'udl_choice', templateId: 'sci_ecosystems_choice', label: 'UDL Choice Board', sub: 'Students pick 1 of 3 pathways toward one goal' },
  ];

  function syncQuickRecipes() {
    var box = $('choice-quick-recipes');
    if (!box) return;
    var btns = box.querySelectorAll('button[data-choice-recipe]');
    for (var i = 0; i < btns.length; i++) {
      var tplId = btns[i].getAttribute('data-choice-tpl');
      btns[i].setAttribute('aria-pressed', state && state.templateId === tplId ? 'true' : 'false');
    }
  }

  function mountQuickRecipes() {
    var step1 = $('step-1');
    if (!step1 || $('choice-quick-recipes') || !builder || typeof builder.templateById !== 'function') return;
    var anchor = step1.querySelector('.block');
    var box = el('div', 'quick-classroom-recipes');
    box.id = 'choice-quick-recipes';
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', 'Quick-start classroom recipes');

    var label = el('span', 'choice-qr-label', 'Quick-start classroom recipes');
    box.appendChild(label);

    var grid = el('div', 'choice-qr-grid');
    var status = el('p', 'choice-qr-status hint');
    status.id = 'choice-quick-status';
    status.setAttribute('role', 'status');
    status.setAttribute('aria-live', 'polite');

    QUICK_CLASSROOM_RECIPES.forEach(function (recipe) {
      var tpl = builder.templateById(recipe.templateId);
      if (!tpl) return;
      var btn = el('button', 'choice-qr-btn');
      btn.type = 'button';
      btn.setAttribute('data-choice-recipe', recipe.id);
      btn.setAttribute('data-choice-tpl', recipe.templateId);
      btn.setAttribute('aria-pressed', 'false');
      btn.appendChild(el('strong', 'choice-qr-title', recipe.label));
      btn.appendChild(el('span', 'choice-qr-sub', recipe.sub));
      btn.addEventListener('click', function () {
        applyTemplate(tpl);
        state.mode = 'practice';
        remember();
        drawStep1();
        drawStep2();
        var msg = 'Loaded recipe: ' + recipe.label + ' (' + tpl.name + '). Review in Step 2 or make the file.';
        status.textContent = msg;
        announce(msg);
      });
      grid.appendChild(btn);
    });

    if (!grid.children.length) return;
    box.appendChild(grid);
    box.appendChild(status);
    if (anchor) step1.insertBefore(box, anchor);
    else step1.appendChild(box);
    syncQuickRecipes();
  }

  function drawStep1() {
    mountQuickRecipes();
    syncQuickRecipes();
    drawTemplates();
    var radios = document.querySelectorAll('input[name="activity"]');
    for (var i = 0; i < radios.length; i++) {
      radios[i].checked = radios[i].value === state.activity;
    }
    var checkOk = !!builder.CHECK_CAPABLE[state.activity];
    var modeBlock = $('mode-block');
    if (modeBlock) modeBlock.hidden = !checkOk;
    if (!checkOk) state.mode = 'practice';
    var modeRadios = document.querySelectorAll('input[name="mode"]');
    for (var j = 0; j < modeRadios.length; j++) {
      modeRadios[j].checked = modeRadios[j].value === state.mode;
    }
    var checkExtra = $('check-extra');
    if (checkExtra) checkExtra.hidden = !(checkOk && state.mode === 'probe');
    if ($('f-check-form')) $('f-check-form').value = state.form || 'Form A';
    if ($('f-check-time')) $('f-check-time').value = state.timeLimitMin === '' ? '' : String(state.timeLimitMin);
    if ($('f-check-read-aloud')) $('f-check-read-aloud').checked = !!state.allowReadAloudInCheck;
  }

  function updateParseNotes() {
    if (state.activity === 'concept_sort') {
      var cats = parseCategoriesText(state.sort.catsText);
      var cards = parseCardsText(state.sort.cardsText, cats);
      setText('cs-parse-note', cats.length + ' categories, ' + cards.length + ' cards ready.');
    } else if (state.activity === 'sequence_order') {
      var steps = parseStepsText(state.seq.stepsText);
      setText('sq-parse-note', steps.length + ' ordered steps ready.');
    } else if (state.activity === 'choice_board') {
      var count = Object.keys(state.choice.enabled).filter(function (k) { return state.choice.enabled[k]; }).length;
      setText('cb-path-note', count + ' of 2-3 pathways selected.');
    }
    var langs = Array.isArray(state.homeLanguages) ? state.homeLanguages : [];
    var parts = [langs.length ? (langs.length + ' home language' + (langs.length === 1 ? '' : 's')) : 'English only'];
    var glossCount = Object.keys(parseGlossaryText(state.glossaryText)).length;
    if (glossCount) parts.push(glossCount + (glossCount === 1 ? ' glossary term' : ' glossary terms'));
    if (state.stationMode) parts.push('Station Mode on');
    if (String(state.qrPublicKey || '').trim()) parts.push('Sealed QR on');
    setText('supports-now', parts.join(' | '));
  }

  function drawBilingualPills() {
    var host = $('bilingual-langs');
    if (!host || !bilingualMod || !bilingualMod.LANGUAGES) return;
    var codes = Array.isArray(bilingualMod.ALL_LANGUAGES) ? bilingualMod.ALL_LANGUAGES : (Array.isArray(bilingualMod.SUPPORTED_LANGUAGES) ? bilingualMod.SUPPORTED_LANGUAGES : Object.keys(bilingualMod.LANGUAGES));
    host.textContent = '';
    codes.forEach(function (code) {
      var lang = (typeof bilingualMod.getLanguagePack === 'function' ? bilingualMod.getLanguagePack(code) : null) || bilingualMod.LANGUAGES[code];
      if (!lang) return;
      var on = state.homeLanguages.indexOf(lang.code) >= 0;
      var lbl = el('label', 'pill' + (on ? ' is-on' : ''));
      var cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.value = lang.code;
      cb.checked = on;
      cb.setAttribute('data-lang-code', lang.code);
      cb.addEventListener('change', function () {
        var idx = state.homeLanguages.indexOf(lang.code);
        if (cb.checked && idx < 0) state.homeLanguages.push(lang.code);
        else if (!cb.checked && idx >= 0) state.homeLanguages.splice(idx, 1);
        lbl.className = 'pill' + (cb.checked ? ' is-on' : '');
        remember();
        updateParseNotes();
        if (typeof bilingualMod.renderBilingualPreview === 'function') bilingualMod.renderBilingualPreview(document, host, state.homeLanguages, { allLanguages: true });
      });
      lbl.appendChild(cb);
      lbl.appendChild(el('span', 'pill-name', lang.nativeName));
      lbl.appendChild(el('span', 'pill-ex', lang.name + (lang.dir === 'rtl' ? ' (RTL)' : '')));
      host.appendChild(lbl);
    });
    if (typeof bilingualMod.renderBilingualPreview === 'function') bilingualMod.renderBilingualPreview(document, host, state.homeLanguages, { allLanguages: true });
  }

  function drawStep2() {
    $('ed-sort').hidden = state.activity !== 'concept_sort';
    $('ed-seq').hidden = state.activity !== 'sequence_order';
    $('ed-write').hidden = state.activity !== 'tiered_writing';
    $('ed-choice').hidden = state.activity !== 'choice_board';

    $('f-cs-topic').value = state.sort.topic || '';
    $('f-cs-prompt').value = state.sort.prompt || '';
    $('f-cs-hint').value = state.sort.hint || '';
    $('f-cs-cats').value = state.sort.catsText || '';
    $('f-cs-cards').value = state.sort.cardsText || '';

    $('f-sq-topic').value = state.seq.topic || '';
    $('f-sq-prompt').value = state.seq.prompt || '';
    $('f-sq-hint').value = state.seq.hint || '';
    $('f-sq-steps').value = state.seq.stepsText || '';

    if (window.AlloPacketHandoff && typeof window.AlloPacketHandoff.mountPipeRowEditor === 'function') {
      window.AlloPacketHandoff.mountPipeRowEditor($('f-cs-cats'), {
        itemLabel: 'Category',
        maxRows: 4,
        columns: [
          { label: 'Category label', placeholder: 'e.g. Solid' },
          { label: 'Optional description', placeholder: 'Short clue' },
        ],
        defaultRow: 'New Category | Description',
      });
      window.AlloPacketHandoff.mountPipeRowEditor($('f-cs-cards'), {
        itemLabel: 'Card',
        maxRows: 12,
        columns: [
          { label: 'Card text', placeholder: 'Item to sort' },
          { label: 'Category label', placeholder: 'Matches a category above' },
          { label: 'Optional detail', placeholder: 'Short clue' },
        ],
        defaultRow: 'New card | Category',
      });
      window.AlloPacketHandoff.mountPipeRowEditor($('f-sq-steps'), {
        itemLabel: 'Step',
        maxRows: 8,
        columns: [
          { label: 'Step label', placeholder: 'e.g. Step 1' },
          { label: 'Step description', placeholder: 'What happens in this step' },
        ],
        defaultRow: 'Step | Describe what happens',
      });
    }

    $('f-tw-topic').value = state.write.topic || '';
    $('f-tw-prompt').value = state.write.prompt || '';
    $('f-tw-ptitle').value = state.write.passageTitle || '';
    $('f-tw-passage').value = state.write.passage || '';
    $('f-tw-minwords').value = String(state.write.minWords || 14);
    $('f-tw-default').value = state.write.defaultLevel || 'frames';
    $('f-tw-bank').value = state.write.bankText || '';
    $('f-tw-frames').value = state.write.framesText || '';
    $('f-tw-starters').value = state.write.startersText || '';
    $('f-tw-checklist').value = state.write.checklistText || '';
    if ($('f-tw-extras') && state.activity === 'tiered_writing') {
      var w = state.write;
      $('f-tw-extras').checked = !w.skipExtras;
      $('f-tw-hint').value = w.hint || '';
      $('f-tw-example').value = w.workedExample || '';
      $('f-tw-transitions').value = (w.transitionBank || []).join('\n');
      var ex = w.exemplar || (w.exemplar = cloneExemplar(null));
      $('f-tw-ex-weak').value = ex.weak || '';
      $('f-tw-ex-strong').value = ex.strong || '';
      $('f-tw-ex-weak-notes').value = (ex.weakNotes || []).join('\n');
      $('f-tw-ex-strong-notes').value = (ex.strongNotes || []).join('\n');
      Object.keys(writingGroups).forEach(function (id) { drawWritingGroup(id); });
      updateWritingStatus();
    }

    $('f-cb-topic').value = state.choice.topic || '';
    $('f-cb-goal').value = state.choice.goal || '';
    $('f-cb-prompt').value = state.choice.prompt || '';
    $('cb-on-sort').checked = !!state.choice.enabled.concept_sort;
    $('cb-on-seq').checked = !!state.choice.enabled.sequence_order;
    $('cb-on-cloze').checked = !!state.choice.enabled.cloze_short;
    $('cb-on-write').checked = !!state.choice.enabled.tiered_writing;
    $('cb-fold-sort').hidden = !state.choice.enabled.concept_sort;
    $('cb-fold-seq').hidden = !state.choice.enabled.sequence_order;
    $('cb-fold-cloze').hidden = !state.choice.enabled.cloze_short;
    $('cb-fold-write').hidden = !state.choice.enabled.tiered_writing;

    $('f-cbs-title').value = state.choice.sort.title || '';
    $('f-cbs-summary').value = state.choice.sort.summary || '';
    $('f-cbs-cats').value = state.choice.sort.catsText || '';
    $('f-cbs-cards').value = state.choice.sort.cardsText || '';

    $('f-cbq-title').value = state.choice.seq.title || '';
    $('f-cbq-summary').value = state.choice.seq.summary || '';
    $('f-cbq-steps').value = state.choice.seq.stepsText || '';

    $('f-cbc-title').value = state.choice.cloze.title || '';
    $('f-cbc-summary').value = state.choice.cloze.summary || '';
    $('f-cbc-bank').value = state.choice.cloze.bankText || '';
    $('f-cbc-qs').value = state.choice.cloze.qsText || '';

    if (window.AlloPacketHandoff && typeof window.AlloPacketHandoff.mountPipeRowEditor === 'function') {
      window.AlloPacketHandoff.mountPipeRowEditor($('f-cbs-cats'), {
        itemLabel: 'Category',
        maxRows: 4,
        columns: [
          { label: 'Category label', placeholder: 'e.g. Producer' },
          { label: 'Optional description', placeholder: 'Short clue' },
        ],
        defaultRow: 'New Category | Description',
      });
      window.AlloPacketHandoff.mountPipeRowEditor($('f-cbs-cards'), {
        itemLabel: 'Card',
        maxRows: 12,
        columns: [
          { label: 'Card text', placeholder: 'Item to sort' },
          { label: 'Category label', placeholder: 'Matches a category above' },
          { label: 'Optional detail', placeholder: 'Short clue' },
        ],
        defaultRow: 'New card | Category',
      });
      window.AlloPacketHandoff.mountPipeRowEditor($('f-cbq-steps'), {
        itemLabel: 'Step',
        maxRows: 8,
        columns: [
          { label: 'Step label', placeholder: 'e.g. Step 1' },
          { label: 'Step description', placeholder: 'What happens in this step' },
        ],
        defaultRow: 'Step | Describe what happens',
      });
      window.AlloPacketHandoff.mountPipeRowEditor($('f-cbc-qs'), {
        itemLabel: 'Question',
        maxRows: 10,
        columns: [
          { label: 'Sentence with ___ blank', placeholder: 'e.g. Plants make food using ___.' },
          { label: 'Accepted answers (comma-separated)', placeholder: 'e.g. sunlight, light' },
        ],
        defaultRow: 'Write a sentence with ___ here. | answer',
      });
    }

    $('f-cbw-title').value = state.choice.write.title || '';
    $('f-cbw-summary').value = state.choice.write.summary || '';
    $('f-cbw-prompt').value = state.choice.write.prompt || '';
    $('f-cbw-passage').value = state.choice.write.passage || '';
    $('f-cbw-bank').value = state.choice.write.bankText || '';
    $('f-cbw-frames').value = state.choice.write.framesText || '';
    $('f-cbw-starters').value = state.choice.write.startersText || '';
    $('f-cbw-checklist').value = state.choice.write.checklistText || '';

    $('f-glossary').value = state.glossaryText || '';
    if (window.AlloPacketHandoff && typeof window.AlloPacketHandoff.mountGlossaryEditor === 'function') window.AlloPacketHandoff.mountGlossaryEditor($('f-glossary'));
    if (window.AlloPacketHandoff && typeof window.AlloPacketHandoff.mountStarterGlossaryButton === 'function') {
      window.AlloPacketHandoff.mountStarterGlossaryButton($('f-glossary'), {
        buttonId: 'ch-load-starter-glossary',
        getGlossary: function () {
          var tpl = builder.templateById(state.templateId) || builder.templates()[0];
          return tpl && tpl.suggestedGlossary ? tpl.suggestedGlossary : null;
        },
        getSelectedLanguages: function () {
          return Array.isArray(state.homeLanguages) ? state.homeLanguages.slice() : [];
        },
        onLoad: function (_picked, loadedCodes, formatted, termCount) {
          loadedCodes.forEach(function (c) {
            if (state.homeLanguages.indexOf(c) < 0) state.homeLanguages.push(c);
          });
          state.glossaryText = formatted;
          drawBilingualPills();
          remember();
          updateParseNotes();
          announce('Loaded ' + termCount + ' unit glossary terms.');
        },
      });
    }
    $('f-station-mode').checked = !!state.stationMode;
    $('f-qr-key').value = state.qrPublicKey || '';
    if (window.AlloPacketHandoff && typeof window.AlloPacketHandoff.mountQrKeyHelper === 'function') window.AlloPacketHandoff.mountQrKeyHelper($('f-qr-key'), { qrCrypto: window.AlloPacketQrCrypto });
    drawBilingualPills();
    updateParseNotes();
  }

  function resetPreview() {
    if (previewUrl) { try { URL.revokeObjectURL(previewUrl); } catch (_) {} previewUrl = ''; }
    if (previewSession && typeof previewSession.stop === 'function') {
      try { previewSession.stop(); } catch (_) {}
    }
    previewSession = null;
  }

  function batchList() {
    var seen = Object.create(null);
    var out = { names: [], twice: [], over: 0 };
    var raw = String(($('f-batch-names') && $('f-batch-names').value) || '').replace(/^\uFEFF/, '');
    raw.split(/\r?\n/).forEach(function (line) {
      var trimmed = line.trim();
      if (!trimmed) return;
      var name = builder.codeName(trimmed);
      if (!name) return;
      var key = name.toLowerCase();
      if (seen[key]) { if (out.twice.indexOf(name) < 0) out.twice.push(name); return; }
      seen[key] = true;
      if (out.names.length >= MAX_STUDENTS) { out.over++; return; }
      out.names.push(name);
    });
    return out;
  }

  function drawBatch() {
    var list = batchList();
    var n = list.names.length;
    var btn = $('batch-make');
    var parts = [];
    if (n === 0) {
      parts.push('Leave empty so each student types a code name at the start.');
      if (btn) btn.hidden = true;
    } else if (n === 1) {
      parts.push('Using ' + list.names[0] + ' in the file above. Add another line to save a .zip.');
      if (btn) btn.hidden = true;
    } else {
      parts.push(n + ' files ready' + (built ? ', about ' + fileSize(n * built.bytes) + ' total.' : '.'));
      if (btn) { btn.hidden = false; btn.textContent = 'Save .zip for ' + n + ' students'; }
    }
    if (list.over) parts.push('Not used: ' + list.over + ' extra names (max ' + MAX_STUDENTS + ').');
    if (list.twice.length) parts.push('Listed more than once, used once: ' + list.twice.join(', ') + '.');
    setText('batch-said', parts.join(' '));
  }

  var builtCfg = null;

  var WS_CSP = "default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; form-action 'none'; base-uri 'none'; object-src 'none'";
  var WS_PRINT_FONTS = {
    arial: { id: 'arial', label: 'Arial (Default)', css: 'Arial, Helvetica, sans-serif', docx: 'Arial' },
    lexend: { id: 'lexend', label: 'Lexend', css: 'Lexend, "Atkinson Hyperlegible", Verdana, sans-serif', docx: 'Lexend' },
    atkinson: { id: 'atkinson', label: 'Atkinson Hyperlegible', css: '"Atkinson Hyperlegible", Verdana, sans-serif', docx: 'Atkinson Hyperlegible' },
    opendyslexic: { id: 'opendyslexic', label: 'OpenDyslexic', css: 'OpenDyslexic, "Comic Sans MS", Arial, sans-serif', docx: 'OpenDyslexic' },
    andika: { id: 'andika', label: 'Andika (SIL)', css: 'Andika, Verdana, sans-serif', docx: 'Andika' }
  };
  var WS_BILINGUAL_CODES = ['es', 'fr', 'zh', 'ar', 'vi', 'pt', 'so', 'ht', 'sw', 'fa', 'ln', 'rw', 'rn', 'ps', 'uk', 'ru', 'hi', 'bn', 'ur', 'ne', 'ko', 'tl'];
  var WS_BILINGUAL_FALLBACK = {
    es: { code: 'es', name: 'Spanish', nativeName: 'Espa\u00f1ol', dir: 'ltr', directionsHeading: 'Instrucciones (Espa\u00f1ol)', directionsText: 'Lee con atenci\u00f3n y completa cada actividad. Puedes tomar tu tiempo y revisar tu trabajo.', familyNoteHeading: 'Nota para la familia', familyNote: 'Practiquen juntos en casa. Su hijo o hija puede tomar su tiempo.' },
    fr: { code: 'fr', name: 'French', nativeName: 'Fran\u00e7ais', dir: 'ltr', directionsHeading: 'Consignes (Fran\u00e7ais)', directionsText: 'Lis attentivement et compl\u00e8te chaque activit\u00e9. Tu peux prendre ton temps et v\u00e9rifier ton travail.', familyNoteHeading: 'Note pour la famille', familyNote: 'Pratiquez ensemble \u00e0 la maison. Votre enfant peut avancer \u00e0 son rythme.' },
    zh: { code: 'zh', name: 'Simplified Chinese', nativeName: '\u7b80\u4f53\u4e2d\u6587', dir: 'ltr', directionsHeading: '\u7ec3\u4e60\u8bf4\u660e\uff08\u7b80\u4f53\u4e2d\u6587\uff09', directionsText: '\u8bf7\u4ed4\u7ec6\u9605\u8bfb\u5e76\u5b8c\u6210\u6bcf\u4e00\u9879\u4efb\u52a1\u3002\u4f60\u53ef\u4ee5\u6162\u6162\u6765\uff0c\u4e5f\u53ef\u4ee5\u68c0\u67e5\u7b54\u6848\u3002', familyNoteHeading: '\u5bb6\u957f\u8bf4\u660e', familyNote: '\u8bf7\u5728\u5bb6\u4e0e\u5b69\u5b50\u4e00\u8d77\u7ec3\u4e60\u3002\u5b69\u5b50\u53ef\u4ee5\u6309\u81ea\u5df1\u7684\u8282\u594f\u5b8c\u6210\u3002' },
    ar: { code: 'ar', name: 'Arabic', nativeName: '\u0627\u0644\u0639\u0631\u0628\u064a\u0629', dir: 'rtl', directionsHeading: '\u0627\u0644\u062a\u0639\u0644\u064a\u0645\u0627\u062a (\u0627\u0644\u0639\u0631\u0628\u064a\u0629)', directionsText: '\u0627\u0642\u0631\u0623 \u0628\u0639\u0646\u0627\u064a\u0629 \u0648\u0623\u0643\u0645\u0644 \u0643\u0644 \u0646\u0634\u0627\u0637. \u064a\u0645\u0643\u0646\u0643 \u0623\u062e\u0630 \u0648\u0642\u062a\u0643 \u0648\u0645\u0631\u0627\u062c\u0639\u0629 \u0639\u0645\u0644\u0643.', familyNoteHeading: '\u0645\u0644\u0627\u062d\u0638\u0629 \u0644\u0644\u0623\u0633\u0631\u0629', familyNote: '\u062a\u062f\u0631\u0628\u0648\u0627 \u0645\u0639\u064b\u0627 \u0641\u064a \u0627\u0644\u0645\u0646\u0632\u0644. \u064a\u0645\u0643\u0646 \u0644\u0637\u0641\u0644\u0643 \u0623\u062e\u0630 \u0648\u0642\u062a\u0647.' },
    vi: { code: 'vi', name: 'Vietnamese', nativeName: 'Ti\u1ebfng Vi\u1ec7t', dir: 'ltr', directionsHeading: 'H\u01b0\u1edbng d\u1eabn (Ti\u1ebfng Vi\u1ec7t)', directionsText: 'H\u00e3y \u0111\u1ecdc k\u1ef9 v\u00e0 ho\u00e0n th\u00e0nh t\u1eebng ho\u1ea1t \u0111\u1ed9ng. Em c\u00f3 th\u1ec3 l\u00e0m t\u1eeb t\u1eeb v\u00e0 ki\u1ec3m tra l\u1ea1i b\u00e0i.', familyNoteHeading: 'Ghi ch\u00fa cho gia \u0111\u00ecnh', familyNote: 'H\u00e3y c\u00f9ng con luy\u1ec7n t\u1eadp \u1edf nh\u00e0. Con c\u00f3 th\u1ec3 l\u00e0m theo nh\u1ecbp ri\u00eang.' },
    pt: { code: 'pt', name: 'Portuguese', nativeName: 'Portugu\u00eas', dir: 'ltr', directionsHeading: 'Instru\u00e7\u00f5es (Portugu\u00eas)', directionsText: 'Leia com aten\u00e7\u00e3o e complete cada atividade. Voc\u00ea pode levar o tempo que precisar e revisar seu trabalho.', familyNoteHeading: 'Nota para a fam\u00edlia', familyNote: 'Pratiquem juntos em casa. A crian\u00e7a pode trabalhar no pr\u00f3prio ritmo.' },
    so: { code: 'so', name: 'Somali', nativeName: 'Soomaali', dir: 'ltr', directionsHeading: 'Tilmaamaha (Soomaali)', directionsText: 'Si taxaddar leh u akhri oo dhammee hawl kasta. Waqti qaado oo dib u eeg shaqadaada.', familyNoteHeading: 'Qoraal loogu talagalay qoyska', familyNote: 'Guriga ku wada tababarta. Ilmahaagu waqti wuu qaadan karaa.' },
    ht: { code: 'ht', name: 'Haitian Creole', nativeName: 'Krey\u00f2l Ayisyen', dir: 'ltr', directionsHeading: 'Enstriksyon (Krey\u00f2l Ayisyen)', directionsText: 'Li ak atansyon epi konplete chak aktivite. Ou ka pran tan ou epi verifye travay ou.', familyNoteHeading: 'N\u00f2t pou fanmi an', familyNote: 'Pratike ansanm lakay ou. Pitit ou a ka travay nan ritm pa li.' },
    sw: { code: 'sw', name: 'Swahili', nativeName: 'Kiswahili', dir: 'ltr', directionsHeading: 'Maelekezo (Kiswahili)', directionsText: 'Soma kwa makini na ukamilishe kila zoezi. Unaweza kuchukua muda wako na kukagua kazi yako.', familyNoteHeading: 'Ujumbe kwa familia', familyNote: 'Fanyeni mazoezi pamoja nyumbani. Mtoto wako anaweza kufanya kwa kasi yake.' },
    fa: { code: 'fa', name: 'Farsi / Dari', nativeName: '\u0641\u0627\u0631\u0633\u06cc / \u062f\u0631\u06cc', dir: 'rtl', directionsHeading: '\u0631\u0627\u0647\u0646\u0645\u0627 (\u0641\u0627\u0631\u0633\u06cc / \u062f\u0631\u06cc)', directionsText: '\u0628\u0627 \u062f\u0642\u062a \u0628\u062e\u0648\u0627\u0646\u06cc\u062f \u0648 \u0647\u0631 \u0641\u0639\u0627\u0644\u06cc\u062a \u0631\u0627 \u06a9\u0627\u0645\u0644 \u06a9\u0646\u06cc\u062f. \u0645\u06cc\u200c\u062a\u0648\u0627\u0646\u06cc\u062f \u0628\u0627 \u0622\u0631\u0627\u0645\u0634 \u06a9\u0627\u0631 \u06a9\u0646\u06cc\u062f \u0648 \u06a9\u0627\u0631 \u062e\u0648\u062f \u0631\u0627 \u0628\u0631\u0631\u0633\u06cc \u06a9\u0646\u06cc\u062f.', familyNoteHeading: '\u06cc\u0627\u062f\u062f\u0627\u0634\u062a \u0628\u0631\u0627\u06cc \u062e\u0627\u0646\u0648\u0627\u062f\u0647', familyNote: '\u062f\u0631 \u062e\u0627\u0646\u0647 \u0628\u0627 \u0647\u0645 \u062a\u0645\u0631\u06cc\u0646 \u06a9\u0646\u06cc\u062f. \u0641\u0631\u0632\u0646\u062f \u0634\u0645\u0627 \u0645\u06cc\u200c\u062a\u0648\u0627\u0646\u062f \u0628\u0627 \u0622\u0631\u0627\u0645\u0634 \u067e\u06cc\u0634 \u0628\u0631\u0648\u062f.' },
    ln: { code: 'ln', name: 'Lingala', nativeName: 'Ling\u00e1la', dir: 'ltr', directionsHeading: 'Malako (Ling\u00e1la)', directionsText: 'T\u00e1ng\u00e1 mal\u00e1mu mpe silis\u00e1 mosala mokomoko. Okoki kozwa nt\u00e1ngo na yo mpe kotala mosala na yo lisusu.', familyNoteHeading: 'Maloba mpo na libota', familyNote: 'B\u00f3mesana elongo na nd\u00e1ko. Mwana na yo akoki kosala mal\u025bmb\u025b na ye.' },
    rw: { code: 'rw', name: 'Kinyarwanda', nativeName: 'Ikinyarwanda', dir: 'ltr', directionsHeading: 'Amabwiriza (Ikinyarwanda)', directionsText: 'Soma witonze, maze urangize buri gikorwa. Ushobora gufata umwanya wawe no gusubiramo umukoro wawe.', familyNoteHeading: 'Ubutumwa bugenewe umuryango', familyNote: 'Mwitoze hamwe mu rugo. Umwana wanyu ashobora gufata umwanya we.' },
    rn: { code: 'rn', name: 'Kirundi', nativeName: 'Ikirundi', dir: 'ltr', directionsHeading: 'Amabwirizwa (Ikirundi)', directionsText: 'Soma witonze, maze uheze igikorwa cose. Urashobora gufata umwanya wawe no gusubiramwo igikorwa cawe.', familyNoteHeading: 'Ubutumwa bwagenewe umuryango', familyNote: 'Mwimenyereze hamwe muhira. Umwana wanyu arashobora gufata umwanya wiwe.' },
    ps: { code: 'ps', name: 'Pashto', nativeName: '\u067e\u069a\u062a\u0648', dir: 'rtl', directionsHeading: '\u0644\u0627\u0631\u069a\u0648\u0648\u0646\u06d0 (\u067e\u069a\u062a\u0648)', directionsText: '\u067e\u0647 \u067e\u0627\u0645 \u0633\u0631\u0647 \u0648\u0644\u0648\u0644\u0626 \u0627\u0648 \u0647\u0631 \u0641\u0639\u0627\u0644\u06cc\u062a \u0628\u0634\u067e\u0693 \u06a9\u0693\u0626. \u062a\u0627\u0633\u0648 \u06a9\u0648\u0644\u06cc \u0634\u0626 \u062e\u067e\u0644 \u0648\u062e\u062a \u0648\u0627\u062e\u0644\u0626 \u0627\u0648 \u062e\u067e\u0644 \u06a9\u0627\u0631 \u0628\u06cc\u0627 \u0648\u06ab\u0648\u0631\u0626.', familyNoteHeading: '\u06a9\u0648\u0631\u0646\u06cd \u062a\u0647 \u06cc\u0627\u062f\u069a\u062a', familyNote: '\u067e\u0647 \u06a9\u0648\u0631 \u06a9\u06d0 \u06cc\u0648\u0681\u0627\u06cc \u062a\u0645\u0631\u06cc\u0646 \u0648\u06a9\u0693\u0626. \u0633\u062a\u0627\u0633\u0648 \u0645\u0627\u0634\u0648\u0645 \u06a9\u0648\u0644\u06cc \u0634\u064a \u062e\u067e\u0644 \u0648\u062e\u062a \u0648\u0627\u062e\u0644\u064a.' },
    uk: { code: 'uk', name: "Ukrainian", nativeName: "Українська", dir: 'ltr', directionsHeading: "Вказівки (Українська)", directionsText: "Уважно читай і виконуй кожне завдання. Можеш не поспішати й перевіряти свою роботу.", familyNoteHeading: "Примітка для родини", familyNote: "Тренуйтеся разом удома. Дитина може працювати у своєму темпі." },
    ru: { code: 'ru', name: "Russian", nativeName: "Русский", dir: 'ltr', directionsHeading: "Инструкции (Русский)", directionsText: "Внимательно читай и выполняй каждое задание. Можно не спешить и проверять свою работу.", familyNoteHeading: "Заметка для семьи", familyNote: "Занимайтесь вместе дома. Ребёнок может работать в своём темпе." },
    hi: { code: 'hi', name: "Hindi", nativeName: "हिन्दी", dir: 'ltr', directionsHeading: "निर्देश (हिन्दी)", directionsText: "ध्यान से पढ़ो और हर गतिविधि पूरी करो। तुम अपना समय ले सकते हो और अपना काम जाँच सकते हो।", familyNoteHeading: "परिवार के लिए नोट", familyNote: "घर पर साथ अभ्यास करें। बच्चा अपनी गति से काम कर सकता है।" },
    bn: { code: 'bn', name: "Bengali", nativeName: "বাংলা", dir: 'ltr', directionsHeading: "নির্দেশনা (বাংলা)", directionsText: "মন দিয়ে পড়ো এবং প্রতিটি কাজ সম্পূর্ণ করো। তুমি সময় নিয়ে নিজের কাজ যাচাই করতে পারো।", familyNoteHeading: "পরিবারের জন্য বার্তা", familyNote: "বাড়িতে একসঙ্গে অনুশীলন করুন। শিশু নিজের গতিতে কাজ করতে পারবে।" },
    ur: { code: 'ur', name: "Urdu", nativeName: "اردو", dir: 'rtl', directionsHeading: "ہدایات (اردو)", directionsText: "غور سے پڑھو اور ہر سرگرمی مکمل کرو۔ تم اپنا وقت لے سکتے ہو اور اپنا کام جانچ سکتے ہو۔", familyNoteHeading: "خاندان کے لیے نوٹ", familyNote: "گھر پر ساتھ مشق کریں۔ بچہ اپنی رفتار سے کام کر سکتا ہے۔" },
    ne: { code: 'ne', name: "Nepali", nativeName: "नेपाली", dir: 'ltr', directionsHeading: "निर्देशन (नेपाली)", directionsText: "ध्यान दिएर पढ अनि हरेक क्रियाकलाप पूरा गर। तिमी आफ्नै समय लिएर आफ्नो काम जाँच्न सक्छौ।", familyNoteHeading: "परिवारका लागि सन्देश", familyNote: "घरमा सँगै अभ्यास गर्नुहोस्। बच्चाले आफ्नै गतिमा काम गर्न सक्छन्।" },
    ko: { code: 'ko', name: "Korean", nativeName: "한국어", dir: 'ltr', directionsHeading: "안내 (한국어)", directionsText: "주의 깊게 읽고 각 활동을 완성해 보세요. 천천히 풀고 답을 확인해도 됩니다.", familyNoteHeading: "가족 안내", familyNote: "가정에서 함께 연습해 보세요. 아이가 자신의 속도에 맞춰 진행할 수 있습니다." },
    tl: { code: 'tl', name: "Tagalog", nativeName: "Tagalog", dir: 'ltr', directionsHeading: "Mga tagubilin (Tagalog)", directionsText: "Magbasa nang mabuti at tapusin ang bawat gawain. Maaari kang maglaan ng oras at suriin ang iyong gawa.", familyNoteHeading: "Paalala para sa pamilya", familyNote: "Magsanay nang magkasama sa bahay. Maaaring magtrabaho ang bata sa sariling bilis." }
  };

  function wsEsc(val) {
    return String(val == null ? '' : val)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }
  function wsNormalizeForm(value) {
    var s = String(value == null ? '' : value).trim().toLowerCase();
    if (s === 'b' || s === 'form b') return 'B';
    if (s === 'c' || s === 'form c') return 'C';
    if (s === 'mix' || s === 'mixed' || s === 'form mix') return 'mix';
    return 'A';
  }
  function wsFormBadgeLabel(form) {
    var f = wsNormalizeForm(form);
    if (f === 'B') return 'Form B';
    if (f === 'C') return 'Form C';
    if (f === 'mix') return 'Mix';
    return '';
  }
  function wsNormalizeFontFamily(value) {
    var s = String(value == null ? '' : value).trim().toLowerCase().replace(/[\s_-]+/g, '');
    if (s === 'lexend') return 'lexend';
    if (s === 'atkinson' || s === 'atkinsonhyperlegible') return 'atkinson';
    if (s === 'opendyslexic') return 'opendyslexic';
    if (s === 'andika' || s === 'andikasil') return 'andika';
    return 'arial';
  }
  function wsFontEntry(value) {
    return WS_PRINT_FONTS[wsNormalizeFontFamily(value)] || WS_PRINT_FONTS.arial;
  }
  function wsNormalizePageSize(value) {
    return String(value == null ? '' : value).trim().toLowerCase() === 'a4' ? 'a4' : 'letter';
  }
  function wsNormalizeBilingualLang(value) {
    var s = String(value == null ? '' : value).trim().toLowerCase().slice(0, 8);
    if (s.indexOf('-') > 0) s = s.split('-')[0];
    return WS_BILINGUAL_CODES.indexOf(s) >= 0 ? s : '';
  }
  function wsBilingualPack(langCode, isCheckArg) {
    var code = wsNormalizeBilingualLang(langCode);
    if (!code) return null;
    var fb = WS_BILINGUAL_FALLBACK[code];
    var mod = bilingualMod || (window && (window.AlloPacketStationBilingual || window.AlloStationBilingual));
    var src = mod && ((typeof mod.getLanguagePack === 'function' && mod.getLanguagePack(code)) || (mod.LANGUAGES && mod.LANGUAGES[code])) || null;
    var str = src && src.strings ? src.strings : null;
    var isCheck = typeof isCheckArg === 'boolean' ? isCheckArg : !!(state && (state.mode === 'probe' || state.mode === 'check'));
    var checkIntro = (str && str.intro_check) || (mod && mod.CHECK_INTROS && mod.CHECK_INTROS[code]) || '';
    return {
      code: code,
      name: (src && src.name) || (fb && fb.name) || code,
      nativeName: (src && src.nativeName) || (fb && fb.nativeName) || code,
      dir: (src && src.dir === 'rtl') || (fb && fb.dir === 'rtl') ? 'rtl' : 'ltr',
      directionsHeading: (str && str.directions_heading) || (fb && fb.directionsHeading) || 'Directions',
      directionsText: isCheck
        ? (checkIntro || (fb && fb.directionsText) || '')
        : ((str && str.intro) || (fb && fb.directionsText) || ''),
      familyNoteHeading: (str && str.family_note_heading) || (fb && fb.familyNoteHeading) || 'Family note',
      familyNote: isCheck ? '' : ((str && str.family_note) || (fb && fb.familyNote) || '')
    };
  }
  function fnv1a32(text) {
    var h = 2166136261 >>> 0;
    var s = String(text || '');
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul ? Math.imul(h, 16777619) : ((h * 16777619) >>> 0);
    }
    return (h >>> 0) || 1;
  }
  function makeSeededPrng(seedStr) {
    var st = fnv1a32(seedStr);
    return function () {
      st = (st + 0x6D2B79F5) >>> 0;
      var t = st;
      t = Math.imul ? Math.imul(t ^ (t >>> 15), t | 1) : (((t ^ (t >>> 15)) * (t | 1)) >>> 0);
      t ^= t + (Math.imul ? Math.imul(t ^ (t >>> 7), t | 61) : (((t ^ (t >>> 7)) * (t | 61)) >>> 0));
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function seededShuffle(arr, seedStr) {
    var out = Array.isArray(arr) ? arr.slice() : [];
    if (out.length < 2) return out;
    var rng = makeSeededPrng(seedStr);
    for (var i = out.length - 1; i > 0; i--) {
      var j = Math.floor(rng() * (i + 1));
      var tmp = out[i]; out[i] = out[j]; out[j] = tmp;
    }
    return out;
  }
  function sameArrOrder(a, b) {
    if (a.length !== b.length) return false;
    for (var i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
    return true;
  }
  function shuffleForForm(list, form, seedBase) {
    var src = Array.isArray(list) ? list.slice() : [];
    var f = wsNormalizeForm(form);
    if (f === 'A' || src.length < 2) return src;
    var base = String(seedBase || 'choice');
    var formB = seededShuffle(src, base + '|form:B');
    if (sameArrOrder(formB, src)) formB = src.slice(1).concat(src.slice(0, 1));
    if (f === 'B') return formB;
    if (f === 'C') {
      var formC = seededShuffle(src, base + '|form:C');
      if (sameArrOrder(formC, src) || sameArrOrder(formC, formB)) {
        formC = src.slice().reverse();
        if (sameArrOrder(formC, src) || sameArrOrder(formC, formB)) {
          formC = formB.slice(1).concat(formB.slice(0, 1));
        }
      }
      return formC;
    }
    var formMix = seededShuffle(src, base + '|form:mix');
    if (sameArrOrder(formMix, src)) formMix = src.slice(1).concat(src.slice(0, 1));
    return formMix;
  }
  function trimChoicesEasier(arr, isRightFn, seedStr) {
    if (!Array.isArray(arr) || arr.length <= 2) return Array.isArray(arr) ? arr.slice() : [];
    var rightItem = null;
    var wrongs = [];
    for (var i = 0; i < arr.length; i++) {
      if (isRightFn(arr[i])) {
        if (rightItem === null) rightItem = arr[i];
      } else {
        wrongs.push(arr[i]);
      }
    }
    if (rightItem === null || !wrongs.length) return arr.slice();
    var pickIdx = fnv1a32(seedStr || 'easier') % wrongs.length;
    var wrongItem = wrongs[pickIdx];
    return arr.filter(function (c) { return c === rightItem || c === wrongItem; });
  }
  function getChoicePrintOpts(cfg, overrides) {
    var o = overrides && typeof overrides === 'object' ? overrides : {};
    var formSel = $('f-ws-form');
    var easierBox = $('f-ws-easier');
    var fontSel = $('f-ws-font');
    var pageSel = $('f-ws-page-size');
    var keyBox = $('f-paper-choice-key');
    var denSel = $('f-docx-density');
    var refBox = $('f-ws-reflection');
    var form = wsNormalizeForm(o.form !== undefined ? o.form : (formSel ? formSel.value : (state && state.wsForm)));
    var easier = o.easier !== undefined ? !!o.easier : (easierBox ? !!easierBox.checked : !!(state && state.wsEasier));
    var fontId = wsNormalizeFontFamily(o.fontFamily !== undefined ? o.fontFamily : (o.font !== undefined ? o.font : (fontSel ? fontSel.value : (state && state.wsFont))));
    var pageSize = wsNormalizePageSize(o.pageSize !== undefined ? o.pageSize : (pageSel ? pageSel.value : (state && state.wsPageSize)));
    var answerKey = o.answerKey !== undefined ? !!o.answerKey : (o.answerKeyOn !== undefined ? !!o.answerKeyOn : (!keyBox || !!keyBox.checked));
    var selfReflection = o.selfReflection !== undefined ? !!o.selfReflection : (refBox ? !!refBox.checked : !!(state && state.wsReflection));
    var rawDen = o.density !== undefined ? o.density : (denSel ? denSel.value : 'standard');
    var density = (rawDen === 'primary' || rawDen === 'compact') ? rawDen : 'standard';
    var rawLangs = [];
    if (Array.isArray(o.homeLanguages)) rawLangs = o.homeLanguages.slice();
    else if (o.bilingualLang) rawLangs = [o.bilingualLang];
    else if (cfg && Array.isArray(cfg.homeLanguages)) rawLangs = cfg.homeLanguages.slice();
    else if (state && Array.isArray(state.homeLanguages)) rawLangs = state.homeLanguages.slice();
    var bilingualLangs = [];
    rawLangs.forEach(function (c) {
      var norm = wsNormalizeBilingualLang(c);
      if (norm && bilingualLangs.indexOf(norm) < 0) bilingualLangs.push(norm);
    });
    var resolvedMode = o.mode !== undefined ? o.mode : ((cfg && cfg.mode) || (state && state.mode) || 'practice');
    var isCheckMode = resolvedMode === 'probe' || resolvedMode === 'check';
    var bilingualPacks = bilingualLangs.map(function (c) { return wsBilingualPack(c, isCheckMode); }).filter(Boolean);
    var formSeed = o.formSeed != null && String(o.formSeed).trim() !== '' ? String(o.formSeed).trim() : (cfg && cfg.title ? cfg.title : 'choice');
    return {
      form: form,
      formBadge: wsFormBadgeLabel(form),
      formSeed: formSeed,
      isCheck: isCheckMode,
      easier: isCheckMode ? false : easier,
      fontId: fontId,
      font: wsFontEntry(fontId),
      pageSize: pageSize,
      answerKey: answerKey,
      selfReflection: isCheckMode ? false : selfReflection,
      density: density,
      bilingualLangs: bilingualLangs,
      bilingualPacks: bilingualPacks,
      bilingualLang: bilingualPacks.length ? bilingualPacks[0].code : '',
      bilingual: bilingualPacks.length ? bilingualPacks[0] : null
    };
  }

  function wsSelfReflectionHtml(enabled) {
    if (!enabled) return '';
    return '<aside class="ws-self-reflect" data-self-reflection="true" aria-label="Student self-reflection">'
      + '<p class="ws-self-reflect-head">How did this feel?</p>'
      + '<div class="ws-self-reflect-checks">'
      + '<span class="ws-check-item"><span class="ws-checkbox" aria-hidden="true"></span> Felt confident</span>'
      + '<span class="ws-check-item"><span class="ws-checkbox" aria-hidden="true"></span> Needed a little help</span>'
      + '<span class="ws-check-item"><span class="ws-checkbox" aria-hidden="true"></span> Want more practice</span>'
      + '</div>'
      + '<p class="ws-self-reflect-prompt">One thing I noticed or want to ask:</p>'
      + '<div class="ws-self-reflect-line" aria-label="writing line"></div>'
      + '</aside>';
  }

  function appendSelfReflectionDom(host) {
    if (!host) return;
    var aside = el('aside', 'ws-self-reflect');
    aside.setAttribute('data-self-reflection', 'true');
    aside.setAttribute('aria-label', 'Student self-reflection');
    aside.appendChild(el('p', 'ws-self-reflect-head', 'How did this feel?'));
    var checks = el('div', 'ws-self-reflect-checks');
    ['Felt confident', 'Needed a little help', 'Want more practice'].forEach(function (lbl) {
      var ci = el('span', 'ws-check-item');
      var cb = el('span', 'ws-checkbox');
      cb.setAttribute('aria-hidden', 'true');
      ci.appendChild(cb);
      ci.appendChild(document.createTextNode(' ' + lbl));
      checks.appendChild(ci);
    });
    aside.appendChild(checks);
    aside.appendChild(el('p', 'ws-self-reflect-prompt', 'One thing I noticed or want to ask:'));
    var line = el('div', 'ws-self-reflect-line');
    line.setAttribute('aria-label', 'writing line');
    aside.appendChild(line);
    host.appendChild(aside);
  }

  function paperMixedOrder(list) {
    var src = Array.isArray(list) ? list.slice() : [];
    if (src.length < 2) return src;
    // Deterministic non-answer order so printed sort cards and sequence steps are mixed reproducibly.
    var out = [];
    for (var stride = 0; stride < 2; stride++) {
      for (var i = stride; i < src.length; i += 2) out.push(src[i]);
    }
    if (out.length > 2 && out[0] === src[0]) {
      var first = out.shift();
      out.push(first);
    }
    return out;
  }

  function prepareSortData(data, opts, seedTag) {
    if (!data) return null;
    var rawCats = Array.isArray(data.categories) ? data.categories.map(function (c) {
      return { id: c.id || '', label: c.label || '', description: c.description || '' };
    }) : [];
    var rawCards = Array.isArray(data.cards) ? data.cards.map(function (c) {
      return { id: c.id || '', text: c.text || '', detail: opts.isCheck ? '' : (c.detail || ''), category: c.category || '' };
    }) : [];
    var cats = opts.form !== 'A' ? shuffleForForm(rawCats, opts.form, seedTag + ':cats') : rawCats;
    var bankCards = opts.form !== 'A'
      ? shuffleForForm(rawCards, opts.form, seedTag + ':cards')
      : paperMixedOrder(rawCards);
    var keyCards = opts.form !== 'A' ? bankCards : rawCards;
    var catNames = Object.create(null);
    cats.forEach(function (c) { catNames[c.id] = c.label; });
    if (opts.easier && cats.length > 2) {
      bankCards = bankCards.map(function (card, ci) {
        var catOpts = cats.map(function (c) { return c.label; });
        var rightLabel = catNames[card.category] || card.category;
        var orderedOpts = opts.form !== 'A' ? shuffleForForm(catOpts, opts.form, seedTag + ':catopt:' + ci) : catOpts;
        var two = trimChoicesEasier(orderedOpts, function (lbl) {
          return String(lbl).toLowerCase() === String(rightLabel).toLowerCase();
        }, seedTag + ':easycat:' + card.text);
        return Object.assign({}, card, { easierChoices: two });
      });
    }
    return {
      prompt: data.prompt || '',
      categories: cats,
      catNames: catNames,
      bankCards: bankCards,
      keyCards: keyCards
    };
  }

  function prepareSequenceData(data, opts, seedTag) {
    if (!data) return null;
    var stripOrd = function (s) {
      var clean = String(s || '').replace(/^(?:step\s*\d+|part\s*\d+|\d+[.)]|first|second|third|fourth|fifth|next|then|finally|last)\s*[:\-\u2013\u2014.]?\s+/i, '').trim();
      return clean || String(s || '');
    };
    var steps = (Array.isArray(data.steps) ? data.steps : []).map(function (st, idx) {
      return {
        id: st.id || ('s' + (idx + 1)),
        label: opts.isCheck ? '' : (st.label || ''),
        text: opts.isCheck ? stripOrd(st.text || '') : (st.text || ''),
        order: typeof st.order === 'number' ? st.order : idx
      };
    });
    var bankSteps = opts.form !== 'A'
      ? shuffleForForm(steps, opts.form, seedTag + ':steps')
      : paperMixedOrder(steps);
    var letterByKey = Object.create(null);
    bankSteps.forEach(function (st, idx) {
      letterByKey[st.order] = String.fromCharCode(65 + (idx % 26));
    });
    return {
      prompt: data.prompt || '',
      steps: steps,
      bankSteps: bankSteps,
      letterByOrder: letterByKey
    };
  }

  function prepareClozeData(data, opts, seedTag) {
    if (!data) return null;
    var rawBank = Array.isArray(data.wordBank) ? data.wordBank.slice() : [];
    var rawQs = (Array.isArray(data.questions) ? data.questions : []).map(function (q, idx) {
      return {
        id: q.id || ('q' + (idx + 1)),
        text: q.text || '',
        answers: Array.isArray(q.answers) ? q.answers.slice() : [],
        choices: Array.isArray(q.choices) ? q.choices.slice() : []
      };
    });
    var wordBank = opts.isCheck ? [] : (opts.form !== 'A' ? shuffleForForm(rawBank, opts.form, seedTag + ':bank') : rawBank);
    var questions = opts.form !== 'A' ? shuffleForForm(rawQs, opts.form, seedTag + ':qs') : rawQs;
    questions = questions.map(function (q, qi) {
      var ans0 = q.answers[0] || '';
      var ch = q.choices.slice();
      if (!ch.length && opts.easier && wordBank.length >= 2 && ans0) {
        ch = wordBank.slice();
        if (!ch.some(function (w) { return String(w).toLowerCase() === String(ans0).toLowerCase(); })) ch.unshift(ans0);
      }
      if (ch.length > 1 && opts.form !== 'A') {
        ch = shuffleForForm(ch, opts.form, seedTag + ':qch:' + qi + ':' + q.text);
      }
      if (opts.easier && ch.length > 2 && ans0) {
        ch = trimChoicesEasier(ch, function (c) {
          return q.answers.some(function (a) { return String(a).toLowerCase() === String(c).toLowerCase(); });
        }, seedTag + ':qeasy:' + q.text);
      }
      return Object.assign({}, q, { choices: ch });
    });
    return {
      prompt: data.prompt || '',
      wordBank: wordBank,
      questions: questions
    };
  }

  function prepareWritingData(data, opts, seedTag) {
    if (!data) return null;
    var bank = opts.isCheck ? [] : (Array.isArray(data.wordBank) ? data.wordBank.slice() : []);
    var starters = opts.isCheck ? [] : (Array.isArray(data.starters) ? data.starters.slice() : []);
    return {
      isCheck: !!opts.isCheck,
      prompt: data.prompt || '',
      passageTitle: data.passageTitle || '',
      passage: data.passage || '',
      minWords: data.minWords || 0,
      wordBank: opts.form !== 'A' ? shuffleForForm(bank, opts.form, seedTag + ':wbank') : bank,
      transitionBank: opts.isCheck ? [] : (Array.isArray(data.transitionBank) ? data.transitionBank.slice() : []),
      mentorText: opts.isCheck ? [] : (Array.isArray(data.mentorText) ? data.mentorText.slice() : []),
      plannerFields: opts.isCheck ? [] : (Array.isArray(data.plannerFields) ? data.plannerFields.slice() : []),
      frames: opts.isCheck ? [] : (Array.isArray(data.frames) ? data.frames.slice() : []),
      starters: opts.form !== 'A' ? shuffleForForm(starters, opts.form, seedTag + ':starters') : starters,
      checklist: opts.isCheck ? [] : (Array.isArray(data.checklist) ? data.checklist.slice() : [])
    };
  }

  function prepareChoicePrintData(cfg, opts) {
    if (!hasPrintableChoiceContent(cfg)) return null;
    var item = cfg.items[0];
    var seedBase = opts.formSeed + '|' + (cfg.activity || 'choice');
    var title = cfg.title || item.word || 'Practice Worksheet';
    if (cfg.activity === 'concept_sort') {
      return { activity: 'concept_sort', title: title, data: prepareSortData(item, opts, seedBase) };
    }
    if (cfg.activity === 'sequence_order') {
      return { activity: 'sequence_order', title: title, data: prepareSequenceData(item, opts, seedBase) };
    }
    if (cfg.activity === 'tiered_writing') {
      return { activity: 'tiered_writing', title: title, data: prepareWritingData(item, opts, seedBase) };
    }
    if (cfg.activity === 'choice_board') {
      var rawPws = Array.isArray(item.pathways) ? item.pathways.slice() : [];
      var orderedPws = opts.form !== 'A' ? shuffleForForm(rawPws, opts.form, seedBase + ':pathways') : rawPws;
      var pathways = orderedPws.map(function (pw, pi) {
        var pwSeed = seedBase + ':pw:' + (pw.id || pw.kind || pi);
        var pData = null;
        if (pw.kind === 'concept_sort') pData = prepareSortData(pw.data, opts, pwSeed);
        else if (pw.kind === 'sequence_order') pData = prepareSequenceData(pw.data, opts, pwSeed);
        else if (pw.kind === 'cloze_short') pData = prepareClozeData(pw.data, opts, pwSeed);
        else if (pw.kind === 'tiered_writing') pData = prepareWritingData(pw.data, opts, pwSeed);
        return { kind: pw.kind, title: pw.title || pw.kind, summary: pw.summary || '', data: pData };
      });
      return {
        activity: 'choice_board',
        title: title,
        goal: item.goal || '',
        prompt: item.prompt || 'Choose ONE pathway below to show what you learned. Check the box beside the option you choose.',
        pathways: pathways
      };
    }
    return null;
  }

  function appendWritingLines(host, count) {
    var box = el('div', 'paper-choice-lines');
    for (var i = 0; i < count; i++) box.appendChild(el('div', 'paper-choice-line'));
    host.appendChild(box);
  }

  function renderSortPaper(host, data, keyEntries, keyPrefix) {
    if (!data) return;
    if (data.prompt) host.appendChild(el('p', 'paper-choice-prompt', data.prompt));
    var cats = Array.isArray(data.categories) ? data.categories : [];
    var bankCards = Array.isArray(data.bankCards) ? data.bankCards : [];
    var keyCards = Array.isArray(data.keyCards) ? data.keyCards : bankCards;
    var catNames = data.catNames || Object.create(null);
    var grid = el('div', 'paper-choice-cat-grid');
    cats.forEach(function (c) {
      catNames[c.id] = c.label;
      var box = el('div', 'paper-choice-cat-box');
      box.appendChild(el('p', 'paper-choice-sub', c.label));
      if (c.description) box.appendChild(el('p', 'paper-choice-note', c.description));
      appendWritingLines(box, Math.max(3, Math.min(5, Math.ceil(bankCards.length / Math.max(1, cats.length)) + 1)));
      grid.appendChild(box);
    });
    host.appendChild(grid);

    if (bankCards.length) {
      var bank = el('div', 'paper-choice-bank');
      bank.appendChild(el('p', 'paper-choice-sub', 'Cards to sort (write each card into a category box, or cut and sort)'));
      var chips = el('ul', 'paper-choice-chips');
      bankCards.forEach(function (card) {
        var extra = Array.isArray(card.easierChoices) && card.easierChoices.length === 2
          ? (' [Choose: ' + card.easierChoices.join(' / ') + ']')
          : '';
        chips.appendChild(el('li', '', card.text + (card.detail ? ' \u2014 ' + card.detail : '') + extra));
      });
      bank.appendChild(chips);
      host.appendChild(bank);

      keyCards.forEach(function (card) {
        keyEntries.push((keyPrefix ? keyPrefix + ': ' : '') + card.text + ' \u2192 ' + (catNames[card.category] || card.category));
      });
    }
  }

  function renderSequencePaper(host, data, keyEntries, keyPrefix) {
    if (!data) return;
    if (data.prompt) host.appendChild(el('p', 'paper-choice-prompt', data.prompt));
    var steps = Array.isArray(data.steps) ? data.steps : [];
    var bankSteps = Array.isArray(data.bankSteps) ? data.bankSteps : paperMixedOrder(steps);
    var grid = el('ol', 'paper-choice-seq-grid');
    steps.forEach(function (_, idx) {
      var row = el('li', 'paper-choice-seq-row');
      row.appendChild(el('span', 'paper-choice-seq-num', (idx + 1) + '.'));
      row.appendChild(el('span', 'paper-choice-line'));
      grid.appendChild(row);
    });
    host.appendChild(grid);

    if (steps.length) {
      var bank = el('div', 'paper-choice-bank');
      bank.appendChild(el('p', 'paper-choice-sub', 'Steps to put in order (write the step letter or text on the numbered lines above)'));
      var chips = el('ul', 'paper-choice-chips');
      bankSteps.forEach(function (st, idx) {
        var letter = String.fromCharCode(65 + (idx % 26));
        chips.appendChild(el('li', '', letter + '. ' + (st.label ? st.label + ': ' : '') + st.text));
      });
      bank.appendChild(chips);
      host.appendChild(bank);

      steps.forEach(function (st, idx) {
        var letter = data.letterByOrder && data.letterByOrder[st.order] ? ('(' + data.letterByOrder[st.order] + ') ') : '';
        keyEntries.push((keyPrefix ? keyPrefix + ' ' : '') + (idx + 1) + '. ' + letter + (st.label ? st.label + ': ' : '') + st.text);
      });
    }
  }

  function renderClozePaper(host, data, keyEntries, keyPrefix) {
    if (!data) return;
    if (data.prompt) host.appendChild(el('p', 'paper-choice-prompt', data.prompt));
    var bankWords = Array.isArray(data.wordBank) ? data.wordBank : [];
    if (bankWords.length) {
      var bank = el('div', 'paper-choice-bank');
      bank.appendChild(el('p', 'paper-choice-sub', 'Word Bank'));
      var chips = el('ul', 'paper-choice-chips');
      bankWords.forEach(function (w) { chips.appendChild(el('li', '', w)); });
      bank.appendChild(chips);
      host.appendChild(bank);
    }
    var qs = Array.isArray(data.questions) ? data.questions : [];
    if (qs.length) {
      var ol = el('ol', 'paper-choice-cloze');
      qs.forEach(function (q, idx) {
        var li = el('li', '');
        var text = String(q.text || '').replace(/_{2,}|\[blank\]/gi, '______________');
        li.appendChild(document.createTextNode(text));
        if (Array.isArray(q.choices) && q.choices.length) {
          var chUl = el('ul', 'paper-choice-chips');
          q.choices.forEach(function (c) { chUl.appendChild(el('li', '', '\u2610 ' + c)); });
          li.appendChild(chUl);
        }
        ol.appendChild(li);
        var ans = Array.isArray(q.answers) ? q.answers.join(' / ') : '';
        if (ans) keyEntries.push((keyPrefix ? keyPrefix + ' ' : '') + 'Item ' + (idx + 1) + ': ' + ans);
      });
      host.appendChild(ol);
    }
  }

  function renderWritingPaper(host, data, compact) {
    if (!data) return;
    if (data.passage) {
      var pBox = el('div', 'paper-choice-passage');
      if (data.passageTitle) pBox.appendChild(el('p', 'paper-choice-sub', data.passageTitle));
      pBox.appendChild(document.createTextNode(data.passage));
      host.appendChild(pBox);
    }
    if (data.prompt) host.appendChild(el('p', 'paper-choice-prompt', data.prompt));
    if (data.minWords) host.appendChild(el('p', 'paper-choice-note', data.isCheck ? ('Aim for at least ' + data.minWords + ' words. Write your own response.') : ('Aim for at least ' + data.minWords + ' words. Use the word bank, sentence frames, or your own words.')));
    var bankWords = Array.isArray(data.wordBank) ? data.wordBank : [];
    if (bankWords.length) {
      var bank = el('div', 'paper-choice-bank');
      bank.appendChild(el('p', 'paper-choice-sub', 'Academic Word Bank'));
      var chips = el('ul', 'paper-choice-chips');
      bankWords.forEach(function (w) { chips.appendChild(el('li', '', w)); });
      bank.appendChild(chips);
      host.appendChild(bank);
    }
    var frames = Array.isArray(data.frames) ? data.frames : [];
    var starters = Array.isArray(data.starters) ? data.starters : [];
    if (frames.length || starters.length) {
      var fBox = el('div', 'paper-choice-frames');
      fBox.appendChild(el('p', 'paper-choice-sub', frames.length ? 'Optional Sentence Frames (Level 1) or Starters (Level 2)' : 'Optional Sentence Starters'));
      var ul = el('ul');
      frames.forEach(function (f) { ul.appendChild(el('li', '', f)); });
      starters.slice(0, compact ? 2 : 4).forEach(function (s) { ul.appendChild(el('li', '', s)); });
      fBox.appendChild(ul);
      host.appendChild(fBox);
    }
    appendWritingLines(host, compact ? 5 : 8);
    var checks = Array.isArray(data.checklist) ? data.checklist : [];
    if (checks.length) {
      host.appendChild(el('p', 'paper-choice-sub', 'Self-Check Rubric'));
      var cul = el('ul', 'paper-choice-checklist');
      checks.forEach(function (ch) {
        var li = el('li');
        var bx = el('span', 'paper-choice-box');
        bx.setAttribute('aria-hidden', 'true');
        li.appendChild(bx);
        li.appendChild(el('span', '', ch));
        cul.appendChild(li);
      });
      host.appendChild(cul);
    }
  }

  function hasPrintableChoiceContent(cfg) {
    if (!cfg || !Array.isArray(cfg.items) || !cfg.items[0]) return false;
    var item = cfg.items[0];
    if (cfg.activity === 'concept_sort') {
      return (Array.isArray(item.categories) && item.categories.length > 0)
        || (Array.isArray(item.cards) && item.cards.length > 0);
    }
    if (cfg.activity === 'sequence_order') {
      return Array.isArray(item.steps) && item.steps.length > 0;
    }
    if (cfg.activity === 'tiered_writing') {
      return !!(item.prompt || item.passage
        || (Array.isArray(item.frames) && item.frames.length > 0)
        || (Array.isArray(item.starters) && item.starters.length > 0));
    }
    if (cfg.activity === 'choice_board') {
      return Array.isArray(item.pathways) && item.pathways.length > 0;
    }
    return false;
  }

  function drawPaperSheet(cfg, result) {
    var sheet = $('paper-choice-sheet');
    var fold = $('paper-choice-fold');
    var docxBtn = $('download-docx');
    var wsBtn = $('download-worksheet');
    var bundleBtn = $('download-bundle');
    var scriptBtn = $('print-choice-di-script');
    if (!sheet) return;
    sheet.textContent = '';
    if (!cfg || !result || !hasPrintableChoiceContent(cfg)) {
      sheet.setAttribute('data-ready', '0');
      sheet.hidden = true;
      if (docxBtn) docxBtn.hidden = true;
      if (wsBtn) wsBtn.hidden = true;
      if (bundleBtn) bundleBtn.hidden = true;
      if (scriptBtn) scriptBtn.hidden = true;
      if ($('choice-preteach-links')) $('choice-preteach-links').hidden = true;
      return;
    }

    var opts = getChoicePrintOpts(cfg);
    var prep = prepareChoicePrintData(cfg, opts);
    if (!prep) return;

    sheet.setAttribute('data-form', opts.form);
    sheet.setAttribute('data-easier', opts.easier ? '1' : '0');
    sheet.setAttribute('data-font', opts.fontId);
    sheet.setAttribute('data-page-size', opts.pageSize);
    if (opts.bilingualLang) sheet.setAttribute('data-bilingual-lang', opts.bilingualLang);
    else sheet.removeAttribute('data-bilingual-lang');

    var header = el('div', 'paper-choice-header');
    var titleNode = el('h4', 'paper-choice-title', prep.title);
    header.appendChild(titleNode);
    if (opts.formBadge) {
      var badge = el('span', 'ws-form-badge', opts.formBadge);
      header.appendChild(badge);
    }
    header.appendChild(el('p', 'paper-choice-fields', 'Name: ________________________   Date: ______________'));
    sheet.appendChild(header);

    opts.bilingualPacks.forEach(function (pack) {
      var biBox = el('div', 'ws-bilingual-box');
      biBox.setAttribute('lang', pack.code);
      biBox.setAttribute('dir', pack.dir);
      biBox.setAttribute('data-bilingual-lang', pack.code);
      biBox.appendChild(el('p', 'paper-choice-sub', pack.directionsHeading));
      biBox.appendChild(el('p', 'paper-choice-note', pack.directionsText));
      sheet.appendChild(biBox);
    });
    var choiceMode = (cfg && cfg.mode) || (state && state.mode) || 'practice';
    var choiceIsCheck = choiceMode === 'probe' || choiceMode === 'check';
    var paperGloss = choiceIsCheck ? null : ((cfg && cfg.bilingualGlossary) || parseGlossaryText(state && state.glossaryText));
    if (!choiceIsCheck && window.AlloPacketHandoff && typeof window.AlloPacketHandoff.renderPaperGlossaryCard === 'function') {
      var glossCard = window.AlloPacketHandoff.renderPaperGlossaryCard(document, paperGloss, { homeLanguages: cfg && cfg.homeLanguages, bilingualLang: opts.bilingualLang });
      if (glossCard) sheet.appendChild(glossCard);
    }
    if (!choiceIsCheck && window.AlloPacketHandoff && typeof window.AlloPacketHandoff.renderPaperWorkedExamplesCard === 'function') {
      var rawChoiceItem = cfg && Array.isArray(cfg.items) ? cfg.items[0] : null;
      var choiceExRaw = [];
      if (rawChoiceItem && rawChoiceItem.workedExample) choiceExRaw.push({ label: rawChoiceItem.word || prep.title, text: rawChoiceItem.workedExample });
      if (rawChoiceItem && Array.isArray(rawChoiceItem.pathways)) {
        rawChoiceItem.pathways.forEach(function (pw) {
          if (pw && pw.data && pw.data.workedExample) choiceExRaw.push({ label: pw.title || pw.kind, text: pw.data.workedExample });
        });
      }
      var choiceExCard = window.AlloPacketHandoff.renderPaperWorkedExamplesCard(document, choiceExRaw, { mode: choiceMode, max: 3 });
      if (choiceExCard) sheet.appendChild(choiceExCard);
    }

    var keyEntries = [];
    if (prep.activity === 'concept_sort') {
      renderSortPaper(sheet, prep.data, keyEntries, '');
    } else if (prep.activity === 'sequence_order') {
      renderSequencePaper(sheet, prep.data, keyEntries, '');
    } else if (prep.activity === 'tiered_writing') {
      renderWritingPaper(sheet, prep.data, false);
    } else if (prep.activity === 'choice_board') {
      if (prep.goal) sheet.appendChild(el('p', 'paper-choice-goal', 'Learning Goal: ' + prep.goal));
      sheet.appendChild(el('p', 'paper-choice-prompt', prep.prompt));
      prep.pathways.forEach(function (pw, idx) {
        var card = el('div', 'paper-choice-option');
        var head = el('div', 'paper-choice-option-head');
        head.appendChild(el('p', 'paper-choice-sub', 'Option ' + (idx + 1) + ': ' + pw.title));
        var pick = el('span', 'paper-choice-option-pick');
        var bx = el('span', 'paper-choice-box');
        bx.setAttribute('aria-hidden', 'true');
        pick.appendChild(bx);
        pick.appendChild(el('span', '', 'I chose Option ' + (idx + 1)));
        head.appendChild(pick);
        card.appendChild(head);
        var pPrefix = 'Option ' + (idx + 1) + ' (' + pw.title + ')';
        if (pw.kind === 'concept_sort') renderSortPaper(card, pw.data, keyEntries, pPrefix);
        else if (pw.kind === 'sequence_order') renderSequencePaper(card, pw.data, keyEntries, pPrefix);
        else if (pw.kind === 'cloze_short') renderClozePaper(card, pw.data, keyEntries, pPrefix);
        else if (pw.kind === 'tiered_writing') renderWritingPaper(card, pw.data, true);
        sheet.appendChild(card);
      });
    }

    if (opts.selfReflection) appendSelfReflectionDom(sheet);

    if (keyEntries.length && opts.answerKey) {
      var keySection = el('div', 'paper-choice-key');
      keySection.appendChild(el('h4', '', 'Teacher Answer Key \u2014 ' + prep.title + (opts.formBadge ? ' (' + opts.formBadge + ')' : '')));
      var keyList = el('ul', 'paper-choice-key-list');
      keyEntries.forEach(function (line) { keyList.appendChild(el('li', '', line)); });
      keySection.appendChild(keyList);
      sheet.appendChild(keySection);
    }

    sheet.setAttribute('data-ready', '1');
    sheet.hidden = !(fold && fold.open);
    if (docxBtn) docxBtn.hidden = false;
    if (wsBtn) wsBtn.hidden = false;
    if (bundleBtn) bundleBtn.hidden = !(window.AlloPacketZip && typeof window.AlloPacketZip.create === 'function');
    if (scriptBtn) scriptBtn.hidden = !!choiceIsCheck;
    syncChoicePreteachLinks(prep, choiceIsCheck);
  }

  function syncChoicePreteachLinks(prep, isCheck) {
    var anchor = $('print-choice-di-script');
    if (!anchor || !anchor.parentNode) return;
    var bar = $('choice-preteach-links');
    var terms = [];
    var seen = Object.create(null);
    var pushTerm = function (raw) {
      var clean = String(raw || '').trim().replace(/\s+/g, ' ');
      if (!clean || clean.split(' ').length > 3 || !/^[A-Za-z][A-Za-z' -]{1,30}$/.test(clean)) return;
      var low = clean.toLowerCase();
      if (seen[low] || terms.length >= 16) return;
      seen[low] = true;
      terms.push(clean);
    };
    var collectFromData = function (data) {
      if (!data || typeof data !== 'object') return;
      if (Array.isArray(data.wordBank)) data.wordBank.forEach(pushTerm);
      if (Array.isArray(data.bankCards)) data.bankCards.forEach(function (c) { pushTerm(c && c.text); });
    };
    if (!isCheck && prep && typeof prep === 'object') {
      collectFromData(prep.data);
      if (Array.isArray(prep.pathways)) {
        prep.pathways.forEach(function (pw) { if (pw && pw.data) collectFromData(pw.data); });
      }
    }
    var hasWriting = !!(prep && (prep.activity === 'tiered_writing'
      || (prep.activity === 'choice_board' && Array.isArray(prep.pathways)
        && prep.pathways.some(function (pw) { return pw && pw.kind === 'tiered_writing'; }))));
    if (isCheck || (!terms.length && !hasWriting)) {
      if (bar) bar.hidden = true;
      return;
    }
    if (!bar) {
      bar = el('span', 'choice-preteach-links no-print');
      bar.id = 'choice-preteach-links';
      bar.setAttribute('data-choice-preteach', '1');
      if (anchor.nextSibling) anchor.parentNode.insertBefore(bar, anchor.nextSibling);
      else anchor.parentNode.appendChild(bar);
    }
    bar.hidden = false;
    bar.textContent = '';
    var mkLink = function (label, href, attr) {
      var a = el('a', 'btn btn-small', label);
      a.href = href;
      a.target = '_blank';
      a.rel = 'noopener';
      a.setAttribute(attr, '1');
      return a;
    };
    if (terms.length) {
      bar.appendChild(mkLink('Word-Card DI drill', 'packets-present-export.html#words=' + encodeURIComponent(terms.join(',')) + '&script=1', 'data-choice-preteach-cards'));
      bar.appendChild(mkLink('Vocab Teacher script', 'packets-vocab.html#rehearse=' + encodeURIComponent(terms.join(',')) + '&script=1', 'data-choice-preteach-vocab'));
      var singleTerms = terms.filter(function (wTxt) { return /^[A-Za-z][A-Za-z'-]{1,23}$/.test(wTxt); }).slice(0, 12);
      if (singleTerms.length) {
        bar.appendChild(mkLink('Teach vocab live', 'packets-vocab-teach.html#words=' + encodeURIComponent(singleTerms.join(',')), 'data-choice-preteach-vocab-live'));
        bar.appendChild(mkLink('Teach & blend terms', 'packets-make.html#rehearse=' + encodeURIComponent(singleTerms.join(',')) + '&teach=words', 'data-choice-preteach-blend'));
        if (singleTerms.some(function (wTxt) { return wTxt.length >= 6; })) {
          bar.appendChild(mkLink('Peel morphemes live', 'packets-morphology-teach.html#words=' + encodeURIComponent(singleTerms.join(',')), 'data-choice-preteach-morphology'));
        }
      }
    }
    if (hasWriting) {
      bar.appendChild(mkLink('Teach sentences live', 'packets-sentence-teach.html', 'data-choice-preteach-sentence'));
    }
    var chLbTitle = String((state && state.title) || 'Choice & Writing Lesson Block').replace(/\|/g, '-').slice(0, 90);
    var chSingle = terms.filter(function (wTxt) { return /^[A-Za-z][A-Za-z'-]{1,23}$/.test(wTxt); }).slice(0, 12);
    var chLbSteps = hasWriting
      ? ['5 | Pre-Teach Unit Vocabulary | vocab | Model core terms aloud', '8 | Sentence Expansion & Writing | sentence | Oral partner rehearsal then written response']
      : ['6 | Explicit Concept Vocabulary | vocab | Model category rules and examples', '6 | Fluency & Discussion | fluency | Read and explain category proofs aloud'];
    var chLbHref = 'packets-lesson-block.html#title=' + encodeURIComponent(chLbTitle) + '&steps=' + encodeURIComponent(chLbSteps.join('\n'))
      + (chSingle.length ? ('&words=' + encodeURIComponent(chSingle.join(','))) : '');
    bar.appendChild(mkLink('Launch Lesson Block', chLbHref, 'data-choice-preteach-lesson-block'));
    if (terms.length) {
      var chOqLines = terms.slice(0, 10).map(function (tTxt) {
        return 'Explain "' + String(tTxt || '').replace(/\|/g, '-') + '" in your own words or give one clear example.';
      }).join('\n');
      var chOqHref = 'packets-quiz-export.html#form-title=' + encodeURIComponent(chLbTitle + ' Exit Ticket') + '&form-lines=' + encodeURIComponent(chOqLines);
      bar.appendChild(mkLink('Offline / paper exit ticket', chOqHref, 'data-choice-preteach-offline-quiz'));
    }
  }

  function buildPrintableChoiceHtml(cfg, overrides) {
    var opts = getChoicePrintOpts(cfg, overrides);
    var prep = prepareChoicePrintData(cfg, opts);
    if (!prep) return '';
    var pageRule = '@page { size: ' + (opts.pageSize === 'a4' ? 'A4' : 'letter') + '; margin: 12mm; }';
    var extraSpacing = opts.fontId === 'opendyslexic'
      ? 'letter-spacing: 0.03em; word-spacing: 0.1em; line-height: 1.55;'
      : 'line-height: 1.45;';
    var baseSize = opts.density === 'primary' ? '16px' : (opts.density === 'compact' ? '12.5px' : '14px');
    var useCvd = !!(overrides && overrides.cvdPalette != null ? overrides.cvdPalette : (state && state.cvdPalette));
    var cssLines = [
      pageRule,
      '* { box-sizing: border-box; }',
      'body { margin: 0; padding: 12mm; font-family: ' + opts.font.css + '; font-size: ' + baseSize + '; ' + extraSpacing + ' color: #000000; background: #ffffff; }',
      '.ws-head { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: baseline; gap: 6px 14px; border-bottom: 2px solid #000000; padding-bottom: 8px; margin-bottom: 12px; }',
      '.ws-title-row { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }',
      '.ws-title { margin: 0; font-size: 1.4em; font-weight: 700; color: #000000; }',
      '.ws-form-badge { display: inline-block; padding: 2px 8px; border: 1.5px solid #000000; font-weight: 700; font-size: 0.9em; background: #ffffff; color: #000000; }',
      '.ws-fields { margin: 0; font-size: 0.92em; font-weight: 600; color: #000000; }',
      '.ws-bilingual-box { margin: 8px 0 10px; padding: 8px 10px; border: 1.5px solid #000000; border-left: 4px solid #000000; background: #ffffff; color: #000000; break-inside: avoid; }',
      '.ws-bilingual-box[dir="rtl"] { direction: rtl; text-align: right; border-left: 1.5px solid #000000; border-right: 4px solid #000000; }',
      '.ws-bilingual-head { margin: 0 0 3px; font-weight: 700; font-size: 0.92em; color: #000000; }',
      '.ws-bilingual-text { margin: 0; font-size: 0.92em; color: #000000; }',
      '.paper-glossary, .paper-examples { margin: 8px 0 10px; padding: 8px 10px; border: 1.5px solid #000000; background: #ffffff; color: #000000; break-inside: avoid; }',
      '.paper-glossary-head, .paper-examples-head { margin: 0 0 4px; font-weight: 700; font-size: 0.92em; color: #000000; }',
      '.paper-glossary-grid { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 4px 14px; font-size: 0.88em; }',
      '.paper-examples-list { margin: 0; padding-left: 18px; display: grid; gap: 4px; font-size: 0.88em; }',
      '.ws-goal { margin: 8px 0; padding: 6px 10px; border-left: 3px solid #000000; background: #ffffff; color: #000000; }',
      '.ws-prompt { margin: 8px 0 6px; font-weight: 700; color: #000000; }',
      '.ws-sub { margin: 0 0 4px; font-weight: 700; font-size: 0.95em; color: #000000; }',
      '.ws-note { margin: 4px 0; font-size: 0.88em; color: #000000; }',
      '.ws-cat-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; margin-top: 8px; }',
      '.ws-cat-box { padding: 8px 10px; border: 1.5px solid #000000; background: #ffffff; break-inside: avoid; }',
      '.ws-bank { margin-top: 10px; padding: 8px 10px; border: 1.5px dashed #000000; background: #ffffff; break-inside: avoid; }',
      '.ws-chips { display: flex; flex-wrap: wrap; gap: 6px; margin: 6px 0 0; padding: 0; list-style: none; }',
      '.ws-chips li { padding: 3px 8px; border: 1px solid #000000; background: #ffffff; color: #000000; font-weight: 600; font-size: 0.92em; }',
      '.ws-seq-list { margin: 8px 0 0; padding: 0; list-style: none; display: grid; gap: 8px; }',
      '.ws-seq-row { display: grid; grid-template-columns: 24px 1fr; gap: 6px; align-items: end; }',
      '.ws-line { border-bottom: 1.5px solid #000000; height: 22px; }',
      '.ws-lines { display: grid; gap: 10px; margin-top: 8px; }',
      '.ws-passage { margin: 8px 0; padding: 8px 10px; border: 1px solid #000000; background: #ffffff; white-space: pre-wrap; }',
      '.ws-frames { margin: 8px 0; padding: 8px 10px; border: 1px solid #808080; background: #ffffff; break-inside: avoid; }',
      '.ws-frames ul { margin: 4px 0 0; padding-left: 18px; }',
      '.ws-check { margin: 6px 0 0; padding: 0; list-style: none; display: grid; gap: 5px; }',
      '.ws-check li { display: flex; align-items: flex-start; gap: 6px; }',
      '.ws-box { display: inline-block; width: 13px; height: 13px; margin-top: 2px; border: 1.5px solid #000000; background: #ffffff; flex: none; }',
      '.ws-cloze { margin: 8px 0 0; padding-left: 20px; display: grid; gap: 8px; }',
      '.ws-option { margin-top: 12px; padding: 10px 12px; border: 1.5px solid #000000; background: #ffffff; break-inside: avoid; }',
      '.ws-option-head { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 6px 10px; padding-bottom: 6px; border-bottom: 1px solid #808080; }',
      '.ws-key { break-before: page; page-break-before: always; padding-top: 4px; }',
      '.ws-key h2 { margin: 0 0 6px; font-size: 1.2em; border-bottom: 2px solid #000000; padding-bottom: 4px; color: #000000; }',
      '.ws-key-note { margin: 0 0 8px; font-size: 0.86em; color: #000000; }',
      '.ws-key-list { margin: 0; padding-left: 20px; display: grid; gap: 4px; }',
      '.ws-self-reflect { margin: 16px 0 12px; padding: 10px 12px; border: 1.5px solid #000000; border-radius: 6px; background: #ffffff; color: #000000; break-inside: avoid; page-break-inside: avoid; }',
      '.ws-self-reflect-head { margin: 0 0 6px; font-size: 13.5px; font-weight: 700; color: #000000; }',
      '.ws-self-reflect-checks { display: flex; flex-wrap: wrap; gap: 8px 18px; font-size: 13px; color: #000000; margin-bottom: 8px; }',
      '.ws-check-item { display: inline-flex; align-items: center; gap: 6px; }',
      '.ws-checkbox { display: inline-block; width: 15px; height: 15px; border: 1.5px solid #000000; background: #ffffff; }',
      '.ws-self-reflect-prompt { margin: 0 0 4px; font-size: 12.5px; font-weight: 700; color: #000000; }',
      '.ws-self-reflect-line { height: 24px; border-bottom: 1.5px solid #000000; }',
      ':focus-visible { outline: 3px solid #000000; outline-offset: 2px; }',
      '@media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; scroll-behavior: auto !important; } }',
      '@media (forced-colors: active) { body, .ws-bilingual-box, .ws-self-reflect, .ws-card, .ws-bank, .ws-passage, .paper-glossary, .paper-examples { background: Canvas; color: CanvasText; border-color: CanvasText; } .ws-head, .ws-key h2, .ws-line, .ws-box, .ws-checkbox, .ws-self-reflect-line, .ws-chips li { border-color: CanvasText; } }',
      '@media print { body { padding: 0; } }'
    ];
    if (useCvd) {
      cssLines.push(
        ':root[data-cvd-palette="okabe-ito"] { --cvd-blue: #0072B2; --cvd-orange: #E69F00; --cvd-vermillion: #D55E00; --cvd-green: #009E73; --cvd-sky: #56B4E9; --cvd-purple: #CC79A7; }',
        ':root[data-cvd-palette="okabe-ito"] :focus-visible { outline: 3px solid #0072B2; outline-offset: 2px; }',
        ':root[data-cvd-palette="okabe-ito"] .ws-head { border-bottom: 3px solid #0072B2; }',
        ':root[data-cvd-palette="okabe-ito"] .ws-cat-box, :root[data-cvd-palette="okabe-ito"] .ws-option { border: 2px solid #0072B2; border-left: 5px solid #009E73; }',
        ':root[data-cvd-palette="okabe-ito"] .ws-bilingual-box { border-color: #0072B2; border-left: 5px solid #D55E00; background: #F5FAFD; }',
        ':root[data-cvd-palette="okabe-ito"] .ws-goal { border-left: 5px solid #D55E00; background: #FFF8F2; }',
        ':root[data-cvd-palette="okabe-ito"] .ws-bank { border: 2px dashed #0072B2; background: #F5FAFD; }'
      );
    }
    var css = cssLines.join('\n');

    var keyEntries = [];
    var writeLinesHtml = function (n) {
      var arr = ['<div class="ws-lines">'];
      for (var i = 0; i < n; i++) arr.push('<div class="ws-line"></div>');
      arr.push('</div>');
      return arr.join('');
    };
    var sortHtml = function (d, prefix) {
      if (!d) return '';
      var out = [];
      if (d.prompt) out.push('<p class="ws-prompt">' + wsEsc(d.prompt) + '</p>');
      out.push('<div class="ws-cat-grid">');
      d.categories.forEach(function (c) {
        out.push('<div class="ws-cat-box"><p class="ws-sub">' + wsEsc(c.label) + '</p>');
        if (c.description) out.push('<p class="ws-note">' + wsEsc(c.description) + '</p>');
        out.push(writeLinesHtml(Math.max(3, Math.min(5, Math.ceil(d.bankCards.length / Math.max(1, d.categories.length)) + 1))));
        out.push('</div>');
      });
      out.push('</div>');
      if (d.bankCards.length) {
        out.push('<div class="ws-bank"><p class="ws-sub">Cards to sort (write each card into a category box, or cut and sort)</p><ul class="ws-chips">');
        d.bankCards.forEach(function (card) {
          var extra = Array.isArray(card.easierChoices) && card.easierChoices.length === 2
            ? (' [Choose: ' + card.easierChoices.join(' / ') + ']')
            : '';
          out.push('<li class="ws-card-chip">' + wsEsc(card.text + (card.detail ? ' \u2014 ' + card.detail : '') + extra) + '</li>');
        });
        out.push('</ul></div>');
        d.keyCards.forEach(function (card) {
          keyEntries.push((prefix ? prefix + ': ' : '') + card.text + ' \u2192 ' + (d.catNames[card.category] || card.category));
        });
      }
      return out.join('');
    };
    var seqHtml = function (d, prefix) {
      if (!d) return '';
      var out = [];
      if (d.prompt) out.push('<p class="ws-prompt">' + wsEsc(d.prompt) + '</p>');
      out.push('<ol class="ws-seq-list">');
      d.steps.forEach(function (_, idx) {
        out.push('<li class="ws-seq-row"><span><strong>' + (idx + 1) + '.</strong></span><span class="ws-line"></span></li>');
      });
      out.push('</ol>');
      if (d.bankSteps.length) {
        out.push('<div class="ws-bank"><p class="ws-sub">Steps to put in order (write the step letter or text on the numbered lines above)</p><ul class="ws-chips">');
        d.bankSteps.forEach(function (st, idx) {
          var letter = String.fromCharCode(65 + (idx % 26));
          out.push('<li class="ws-step-chip">' + wsEsc(letter + '. ' + (st.label ? st.label + ': ' : '') + st.text) + '</li>');
        });
        out.push('</ul></div>');
        d.steps.forEach(function (st, idx) {
          var letter = d.letterByOrder && d.letterByOrder[st.order] ? ('(' + d.letterByOrder[st.order] + ') ') : '';
          keyEntries.push((prefix ? prefix + ' ' : '') + (idx + 1) + '. ' + letter + (st.label ? st.label + ': ' : '') + st.text);
        });
      }
      return out.join('');
    };
    var clozeHtml = function (d, prefix) {
      if (!d) return '';
      var out = [];
      if (d.prompt) out.push('<p class="ws-prompt">' + wsEsc(d.prompt) + '</p>');
      if (d.wordBank.length) {
        out.push('<div class="ws-bank"><p class="ws-sub">Word Bank</p><ul class="ws-chips">');
        d.wordBank.forEach(function (w) { out.push('<li>' + wsEsc(w) + '</li>'); });
        out.push('</ul></div>');
      }
      if (d.questions.length) {
        out.push('<ol class="ws-cloze">');
        d.questions.forEach(function (q, idx) {
          var text = String(q.text || '').replace(/_{2,}|\[blank\]/gi, '______________');
          out.push('<li class="ws-cloze-item">' + wsEsc(text));
          if (Array.isArray(q.choices) && q.choices.length) {
            out.push('<ul class="ws-chips ws-choices">');
            q.choices.forEach(function (c) { out.push('<li class="ws-choice-item">\u2610 ' + wsEsc(c) + '</li>'); });
            out.push('</ul>');
          }
          out.push('</li>');
          var ans = Array.isArray(q.answers) ? q.answers.join(' / ') : '';
          if (ans) keyEntries.push((prefix ? prefix + ' ' : '') + 'Item ' + (idx + 1) + ': ' + ans);
        });
        out.push('</ol>');
      }
      return out.join('');
    };
    var writingHtml = function (d, compact) {
      if (!d) return '';
      var out = [];
      if (d.passage) {
        out.push('<div class="ws-passage">');
        if (d.passageTitle) out.push('<p class="ws-sub">' + wsEsc(d.passageTitle) + '</p>');
        out.push(wsEsc(d.passage) + '</div>');
      }
      if (d.prompt) out.push('<p class="ws-prompt">' + wsEsc(d.prompt) + '</p>');
      if (d.minWords) out.push('<p class="ws-note">Aim for at least ' + wsEsc(d.minWords) + ' words. ' + (d.isCheck ? 'Write your own response.' : 'Use the word bank, sentence frames, or your own words.') + '</p>');
      if (d.wordBank.length) {
        out.push('<div class="ws-bank"><p class="ws-sub">Academic Word Bank</p><ul class="ws-chips">');
        d.wordBank.forEach(function (w) { out.push('<li>' + wsEsc(w) + '</li>'); });
        out.push('</ul></div>');
      }
      if (d.frames.length || d.starters.length) {
        out.push('<div class="ws-frames"><p class="ws-sub">' + wsEsc(d.frames.length ? 'Optional Sentence Frames (Level 1) or Starters (Level 2)' : 'Optional Sentence Starters') + '</p><ul>');
        d.frames.forEach(function (f) { out.push('<li>' + wsEsc(f) + '</li>'); });
        d.starters.slice(0, compact ? 2 : 4).forEach(function (s) { out.push('<li>' + wsEsc(s) + '</li>'); });
        out.push('</ul></div>');
      }
      out.push(writeLinesHtml(compact ? 5 : 8));
      if (d.checklist.length) {
        out.push('<p class="ws-sub">Self-Check Rubric</p><ul class="ws-check">');
        d.checklist.forEach(function (ch) { out.push('<li><span class="ws-box" aria-hidden="true"></span><span>' + wsEsc(ch) + '</span></li>'); });
        out.push('</ul>');
      }
      return out.join('');
    };

    var body = [];
    body.push('<main class="ws-sheet" data-form="' + wsEsc(opts.form) + '" data-easier="' + (opts.easier ? '1' : '0') + '" data-font="' + wsEsc(opts.fontId) + '" data-page-size="' + wsEsc(opts.pageSize) + '"' + (opts.bilingualLang ? ' data-bilingual-lang="' + wsEsc(opts.bilingualLang) + '"' : '') + '>');
    body.push('<header class="ws-head"><div class="ws-title-row"><h1 class="ws-title">' + wsEsc(prep.title) + '</h1>');
    if (opts.formBadge) body.push('<span class="ws-form-badge">' + wsEsc(opts.formBadge) + '</span>');
    body.push('</div><p class="ws-fields">Name: ________________________ &nbsp; Date: ______________</p></header>');

    opts.bilingualPacks.forEach(function (pack) {
      body.push('<div class="ws-bilingual-box" lang="' + wsEsc(pack.code) + '" dir="' + wsEsc(pack.dir) + '" data-bilingual-lang="' + wsEsc(pack.code) + '">');
      body.push('<p class="ws-bilingual-head">' + wsEsc(pack.directionsHeading) + '</p>');
      body.push('<p class="ws-bilingual-text">' + wsEsc(pack.directionsText) + '</p>');
      body.push('</div>');
    });
    var chWsMode = (cfg && cfg.mode) || (state && state.mode) || 'practice';
    var chWsIsCheck = chWsMode === 'probe' || chWsMode === 'check';
    var chWsGloss = chWsIsCheck ? null : ((cfg && cfg.bilingualGlossary) || parseGlossaryText(state && state.glossaryText));
    if (!chWsIsCheck && window.AlloPacketHandoff && typeof window.AlloPacketHandoff.renderPaperGlossaryHtml === 'function') {
      var chWsGlossHtml = window.AlloPacketHandoff.renderPaperGlossaryHtml(chWsGloss, { homeLanguages: cfg && cfg.homeLanguages, bilingualLang: opts.bilingualLang });
      if (chWsGlossHtml) body.push(chWsGlossHtml);
    }
    if (!chWsIsCheck && window.AlloPacketHandoff && typeof window.AlloPacketHandoff.renderPaperWorkedExamplesHtml === 'function') {
      var rawChWsItem = cfg && Array.isArray(cfg.items) ? cfg.items[0] : null;
      var chWsExRaw = [];
      if (rawChWsItem && rawChWsItem.workedExample) chWsExRaw.push({ label: rawChWsItem.word || prep.title, text: rawChWsItem.workedExample });
      if (rawChWsItem && Array.isArray(rawChWsItem.pathways)) {
        rawChWsItem.pathways.forEach(function (pw) {
          if (pw && pw.data && pw.data.workedExample) chWsExRaw.push({ label: pw.title || pw.kind, text: pw.data.workedExample });
        });
      }
      var chWsExHtml = window.AlloPacketHandoff.renderPaperWorkedExamplesHtml(chWsExRaw, { mode: chWsMode, max: 3 });
      if (chWsExHtml) body.push(chWsExHtml);
    }

    if (prep.activity === 'concept_sort') body.push(sortHtml(prep.data, ''));
    else if (prep.activity === 'sequence_order') body.push(seqHtml(prep.data, ''));
    else if (prep.activity === 'tiered_writing') body.push(writingHtml(prep.data, false));
    else if (prep.activity === 'choice_board') {
      if (prep.goal) body.push('<p class="ws-goal"><strong>Learning Goal:</strong> ' + wsEsc(prep.goal) + '</p>');
      body.push('<p class="ws-prompt">' + wsEsc(prep.prompt) + '</p>');
      prep.pathways.forEach(function (pw, idx) {
        var pPrefix = 'Option ' + (idx + 1) + ' (' + pw.title + ')';
        body.push('<article class="ws-option"><div class="ws-option-head"><p class="ws-sub">Option ' + (idx + 1) + ': ' + wsEsc(pw.title) + '</p><span><span class="ws-box" aria-hidden="true"></span> I chose Option ' + (idx + 1) + '</span></div>');
        if (pw.kind === 'concept_sort') body.push(sortHtml(pw.data, pPrefix));
        else if (pw.kind === 'sequence_order') body.push(seqHtml(pw.data, pPrefix));
        else if (pw.kind === 'cloze_short') body.push(clozeHtml(pw.data, pPrefix));
        else if (pw.kind === 'tiered_writing') body.push(writingHtml(pw.data, true));
        body.push('</article>');
      });
    }

    if (opts.selfReflection) body.push(wsSelfReflectionHtml(true));

    if (opts.answerKey && keyEntries.length) {
      body.push('<section class="ws-key"><h2>Teacher Answer Key \u2014 ' + wsEsc(prep.title) + (opts.formBadge ? ' (' + wsEsc(opts.formBadge) + ')' : '') + '</h2>');
      body.push('<p class="ws-key-note">For the teacher \u2014 keep apart from the student copy.</p><ul class="ws-key-list">');
      keyEntries.forEach(function (line) { body.push('<li>' + wsEsc(line) + '</li>'); });
      body.push('</ul></section>');
    }
    body.push('</main>');

    return '<!doctype html>\n<html lang="en"' + (useCvd ? ' data-cvd-palette="okabe-ito"' : '') + '>\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n'
      + '<meta http-equiv="Content-Security-Policy" content="' + WS_CSP + '">\n'
      + '<meta name="referrer" content="no-referrer">\n'
      + '<title>' + wsEsc(prep.title) + (opts.formBadge ? ' (' + wsEsc(opts.formBadge) + ')' : '') + '</title>\n'
      + '<style>\n' + css + '\n</style>\n</head>\n<body>\n' + body.join('\n') + '\n</body>\n</html>\n';
  }

  var lazyScriptPromises = Object.create(null);
  function loadLocalScript(file, attr, isReady) {
    if (isReady()) return Promise.resolve(true);
    if (lazyScriptPromises[file]) return lazyScriptPromises[file];
    if (!document || typeof document.createElement !== 'function') return Promise.resolve(false);
    lazyScriptPromises[file] = new Promise(function (resolve) {
      var settled = false;
      var sc = null;
      var timer = 0;
      var finish = function () {
        if (settled) return;
        settled = true;
        if (timer && typeof window.clearTimeout === 'function') { window.clearTimeout(timer); timer = 0; }
        var ok = !!isReady();
        if (!ok) {
          delete lazyScriptPromises[file];
          try { if (sc && sc.parentNode) sc.parentNode.removeChild(sc); } catch (_) {}
        }
        resolve(ok);
      };
      try {
        var existing = document.querySelector && document.querySelector('script[' + attr + '="1"]');
        if (existing) {
          sc = existing;
          existing.addEventListener('load', finish);
          existing.addEventListener('error', finish);
          if (typeof window.setTimeout === 'function') timer = window.setTimeout(finish, 4000);
          return;
        }
        sc = document.createElement('script');
        sc.setAttribute('src', file);
        sc.async = true;
        sc.setAttribute(attr, '1');
        sc.onload = finish;
        sc.onerror = finish;
        (document.head || document.documentElement || document.body).appendChild(sc);
        if (typeof window.setTimeout === 'function') timer = window.setTimeout(finish, 12000);
      } catch (_) {
        if (timer && typeof window.clearTimeout === 'function') { window.clearTimeout(timer); timer = 0; }
        delete lazyScriptPromises[file];
        resolve(false);
      }
    });
    return lazyScriptPromises[file];
  }

  function ensureDocxTools() {
    var hasZip = function () {
      return !!(window.AlloPacketZip && typeof window.AlloPacketZip.create === 'function');
    };
    var hasDocx = function () {
      return !!(window.AlloPacketDocx
        && typeof window.AlloPacketDocx.buildChoiceWorksheetDocx === 'function'
        && typeof window.AlloPacketDocx.downloadDocx === 'function');
    };
    return loadLocalScript('packets_zip.js', 'data-allo-zip', hasZip).then(function (zipOk) {
      if (!zipOk) return null;
      return loadLocalScript('packets_docx.js', 'data-allo-docx', hasDocx).then(function (docxOk) {
        return docxOk ? window.AlloPacketDocx : null;
      });
    });
  }

  function buildChoiceDocxOptions(cfg, overrides) {
    var opts = getChoicePrintOpts(cfg, overrides);
    var mode = (cfg && cfg.mode) || (state && state.mode) || 'practice';
    var isCheck = mode === 'probe' || mode === 'check';
    var gloss = isCheck ? null : ((cfg && cfg.bilingualGlossary) || parseGlossaryText(state && state.glossaryText));
    return {
      zip: window.AlloPacketZip,
      mode: mode,
      density: opts.density,
      fontFamily: opts.font.docx,
      pageSize: opts.pageSize,
      bilingualLang: opts.bilingualLang,
      bilingual: opts.bilingual,
      bilingualGlossary: gloss && Object.keys(gloss).length ? gloss : undefined,
      selfReflection: opts.selfReflection
    };
  }

  function buildChoiceDocxPayload(cfg, overrides) {
    if (!hasPrintableChoiceContent(cfg)) return null;
    var opts = getChoicePrintOpts(cfg, overrides);
    var prep = prepareChoicePrintData(cfg, opts);
    if (!prep) return null;
    var choiceDocxMode = (cfg && cfg.mode) || (state && state.mode) || 'practice';
    var choiceDocxExamples = [];
    if (choiceDocxMode !== 'probe' && choiceDocxMode !== 'check' && window.AlloPacketHandoff && typeof window.AlloPacketHandoff.normalizePaperWorkedExamples === 'function') {
      var rawChoiceDocxItem = cfg && Array.isArray(cfg.items) ? cfg.items[0] : null;
      var rawChoiceExList = [];
      if (rawChoiceDocxItem && rawChoiceDocxItem.workedExample) rawChoiceExList.push({ label: rawChoiceDocxItem.word || prep.title, text: rawChoiceDocxItem.workedExample });
      if (rawChoiceDocxItem && Array.isArray(rawChoiceDocxItem.pathways)) {
        rawChoiceDocxItem.pathways.forEach(function (pw) {
          if (pw && pw.data && pw.data.workedExample) rawChoiceExList.push({ label: pw.title || pw.kind, text: pw.data.workedExample });
        });
      }
      choiceDocxExamples = window.AlloPacketHandoff.normalizePaperWorkedExamples(rawChoiceExList, { mode: choiceDocxMode, max: 3 });
    }
    var choiceDocxLangs = (cfg && Array.isArray(cfg.homeLanguages) && cfg.homeLanguages.length)
      ? cfg.homeLanguages.slice()
      : (Array.isArray(state && state.homeLanguages) ? state.homeLanguages.slice() : []);
    var common = {
      title: prep.title,
      subtitle: opts.formBadge || '',
      mode: choiceDocxMode,
      density: opts.density,
      fontFamily: opts.font.docx,
      pageSize: opts.pageSize,
      bilingualLang: opts.bilingualLang,
      homeLanguages: choiceDocxLangs,
      bilingual: opts.bilingual,
      workedExamples: choiceDocxExamples.length ? choiceDocxExamples : undefined,
      answerKeyOn: opts.answerKey,
      selfReflection: opts.selfReflection
    };

    if (prep.activity === 'concept_sort') {
      return Object.assign(common, {
        activity: 'concept_sort',
        prompt: prep.data.prompt || '',
        directions: 'Write each card from the bank into the matching category box below, or cut and sort.',
        categories: prep.data.categories,
        cards: prep.data.bankCards.map(function (c) {
          var extra = Array.isArray(c.easierChoices) && c.easierChoices.length === 2 ? (' [Choose: ' + c.easierChoices.join(' / ') + ']') : '';
          return { text: c.text + extra, detail: c.detail || '', category: c.category || '' };
        }),
      });
    }
    if (prep.activity === 'sequence_order') {
      return Object.assign(common, {
        activity: 'sequence_order',
        prompt: prep.data.prompt || '',
        directions: 'Write the correct order number (1, 2, 3...) in the box beside each step.',
        steps: prep.data.bankSteps,
      });
    }
    if (prep.activity === 'tiered_writing') {
      return Object.assign(common, {
        activity: 'tiered_writing',
        prompt: prep.data.prompt || '',
        directions: 'Read the writing prompt carefully. Use the sentence supports and word bank as needed.',
        passageTitle: prep.data.passageTitle || '',
        passage: prep.data.passage || '',
        minWords: prep.data.minWords || 0,
        wordBank: prep.data.wordBank,
        frames: prep.data.frames,
        starters: prep.data.starters,
        writeLines: 8,
        checklist: prep.data.checklist,
      });
    }
    if (prep.activity === 'choice_board') {
      var pathways = prep.pathways.map(function (pw) {
        var cleanData = {};
        if (pw.kind === 'concept_sort') {
          cleanData = {
            prompt: pw.data.prompt || '',
            categories: pw.data.categories,
            cards: pw.data.bankCards.map(function (c) {
              var extra = Array.isArray(c.easierChoices) && c.easierChoices.length === 2 ? (' [Choose: ' + c.easierChoices.join(' / ') + ']') : '';
              return { text: c.text + extra, detail: c.detail || '', category: c.category || '' };
            }),
          };
        } else if (pw.kind === 'sequence_order') {
          cleanData = { prompt: pw.data.prompt || '', steps: pw.data.bankSteps };
        } else if (pw.kind === 'cloze_short') {
          cleanData = {
            prompt: pw.data.prompt || '',
            wordBank: pw.data.wordBank,
            questions: pw.data.questions.map(function (q) {
              var choiceHint = Array.isArray(q.choices) && q.choices.length ? (' (' + q.choices.join(' / ') + ')') : '';
              return { text: (q.text || '') + choiceHint, answers: q.answers };
            }),
          };
        } else if (pw.kind === 'tiered_writing') {
          cleanData = {
            prompt: pw.data.prompt || '',
            passageTitle: pw.data.passageTitle || '',
            passage: pw.data.passage || '',
            minWords: pw.data.minWords || 0,
            wordBank: pw.data.wordBank,
            frames: pw.data.frames,
            starters: pw.data.starters,
            writeLines: 5,
            checklist: pw.data.checklist,
          };
        }
        return { kind: pw.kind, title: pw.title, summary: pw.summary, data: cleanData };
      });
      return Object.assign(common, {
        activity: 'choice_board',
        goal: prep.goal || '',
        prompt: prep.prompt || '',
        directions: 'Choose one option below to show what you learned. Check the box beside the option you choose.',
        pathways: pathways,
      });
    }
    return null;
  }

  function downloadChoiceWorksheetHtml() {
    if (!built || !builtCfg) buildNow();
    if (!builtCfg || !hasPrintableChoiceContent(builtCfg)) {
      announce('Build a worksheet with printable content first.');
      return false;
    }
    var html = buildPrintableChoiceHtml(builtCfg);
    if (!html) return false;
    var slugBase = (built && built.plain ? built.plain.replace(/\.html$/i, '') : 'choice-worksheet');
    var fname = slugBase + '-worksheet.html';
    downloadBlob(new Blob([html], { type: 'text/html;charset=utf-8' }), fname);
    announce('Downloaded ' + fname + '.');
    return true;
  }

  function downloadChoiceDocx() {
    if (!built || !builtCfg) buildNow();
    var payload = buildChoiceDocxPayload(builtCfg);
    if (!payload) {
      announce('Build a worksheet with printable content first.');
      return Promise.resolve(false);
    }
    var btn = $('download-docx');
    if (btn) btn.disabled = true;
    announce('Preparing Word worksheet (.docx)...');
    return ensureDocxTools().then(function (docxLib) {
      if (!docxLib || !window.AlloPacketZip) {
        announce('Could not load the Word worksheet builder. Load the page again.');
        return false;
      }
      var docxOpts = buildChoiceDocxOptions(builtCfg);
      var res = docxLib.buildChoiceWorksheetDocx(payload, docxOpts);
      if (docxLib.downloadDocx(res, window, document)) {
        announce('Downloaded ' + res.filename + '.');
        return true;
      }
      announce('This browser could not save the Word file.');
      return false;
    }).catch(function () {
      announce('Could not create the Word worksheet.');
      return false;
    }).then(function (ok) {
      if (btn) btn.disabled = false;
      return ok;
    });
  }

  var printCardsLoadPromise = null;
  function ensurePrintCards() {
    if (document && document.head && !document.querySelector('link[href="packets-print-cards.css"]')) {
      var lk = document.createElement('link');
      lk.rel = 'stylesheet';
      lk.href = 'packets-print-cards.css';
      document.head.appendChild(lk);
    }
    if (window.AlloPacketPrintCards && typeof window.AlloPacketPrintCards.openChoiceDiScript === 'function') {
      return Promise.resolve(window.AlloPacketPrintCards);
    }
    if (printCardsLoadPromise) return printCardsLoadPromise;
    printCardsLoadPromise = new Promise(function (resolve, reject) {
      var settled = false, sc = null, timer = 0;
      var clearT = function () { if (timer && typeof window.clearTimeout === 'function') { window.clearTimeout(timer); timer = 0; } };
      var fail = function (msg) {
        if (settled) return;
        settled = true; clearT();
        try { if (sc && sc.parentNode) sc.parentNode.removeChild(sc); } catch (_) {}
        printCardsLoadPromise = null;
        reject(new Error(msg));
      };
      var finish = function () {
        if (settled) return;
        settled = true; clearT();
        if (window.AlloPacketPrintCards && typeof window.AlloPacketPrintCards.openChoiceDiScript === 'function') resolve(window.AlloPacketPrintCards);
        else fail('Teacher script helper did not load');
      };
      var existing = document.querySelector('script[data-allo-print-cards="1"]');
      if (existing) {
        sc = existing;
        if (existing.getAttribute('data-loaded') === '1') { finish(); return; }
        existing.addEventListener('load', finish, { once: true });
        existing.addEventListener('error', function () { fail('could not load packets-print-cards.js'); }, { once: true });
        if (typeof window.setTimeout === 'function') timer = window.setTimeout(function () { fail('timed out loading packets-print-cards.js'); }, 12000);
        return;
      }
      var s = document.createElement('script');
      sc = s;
      s.src = 'packets-print-cards.js';
      s.async = true;
      s.setAttribute('data-allo-print-cards', '1');
      s.addEventListener('load', function () { s.setAttribute('data-loaded', '1'); finish(); }, { once: true });
      s.addEventListener('error', function () { fail('could not load packets-print-cards.js'); }, { once: true });
      (document.head || document.body || document.documentElement).appendChild(s);
      if (typeof window.setTimeout === 'function') timer = window.setTimeout(function () { fail('timed out loading packets-print-cards.js'); }, 12000);
    });
    return printCardsLoadPromise;
  }

  function choiceDiScriptState(cfgArg) {
    var cfg = cfgArg || builtCfg || buildLessonConfig();
    var mode = (cfg && cfg.mode) || (state && state.mode) || 'practice';
    var opts = getChoicePrintOpts(cfg);
    var prep = prepareChoicePrintData(cfg, opts);
    var choiceLangs = Array.isArray(cfg && cfg.homeLanguages) ? cfg.homeLanguages.slice() : (Array.isArray(state && state.homeLanguages) ? state.homeLanguages.slice() : []);
    if (!prep) return { kind: 'choice_di_script', mode: mode, title: (cfg && cfg.title) || 'Choice, Sort & Write', activity: (cfg && cfg.activity) || '', homeLanguages: choiceLangs };
    return Object.assign({ kind: 'choice_di_script', mode: mode, homeLanguages: choiceLangs }, prep);
  }

  function downloadChoiceClassroomBundle() {
    if (!built || !builtCfg || builtCfg.allowReadAloudInCheck !== Boolean(state.allowReadAloudInCheck)) buildNow();
    if (!built || !built.html || !builtCfg || !hasPrintableChoiceContent(builtCfg)) {
      announce('Build a worksheet first to download a classroom bundle.');
      return Promise.resolve(false);
    }
    if (!window.AlloPacketZip || typeof window.AlloPacketZip.create !== 'function') {
      announce('The zip helper did not load. Load the page again.');
      return Promise.resolve(false);
    }
    var btn = $('download-bundle');
    if (btn) btn.disabled = true;
    announce('Preparing classroom bundle (.zip)...');
    var finishBundle = function (docxEntry, scriptHtml) {
      try {
        var zip = window.AlloPacketZip.create();
        var enc = new TextEncoder();
        var studentHtml = buildPrintableChoiceHtml(builtCfg, { answerKey: false });
        var teacherHtml = buildPrintableChoiceHtml(builtCfg, { answerKey: true });
        var chOpts = getChoicePrintOpts(builtCfg);
        var bundleMode = (builtCfg && builtCfg.mode) || (state && state.mode) || 'practice';
        var isCheckBundle = bundleMode === 'probe' || bundleMode === 'check';
        var bundleFiles = [
          { name: '01-Interactive-Packet.html', role: 'Student digital', note: 'Offline interactive packet (open in any browser)' },
          { name: '02-Worksheet-Student.html', role: 'Student paper', note: 'Printable student worksheet (no answer key)' },
          { name: '03-Worksheet-With-Key.html', role: 'Teacher only', note: 'Printable worksheet with Teacher Answer Key' },
        ];
        zip.add('01-Interactive-Packet.html', enc.encode(built.html));
        zip.add('02-Worksheet-Student.html', enc.encode(studentHtml));
        zip.add('03-Worksheet-With-Key.html', enc.encode(teacherHtml));
        if (docxEntry && docxEntry.bytes) {
          zip.add(docxEntry.name, docxEntry.bytes);
          bundleFiles.push({ name: docxEntry.name, role: 'Editable Word', note: 'Editable Word worksheet (.docx)' });
        }
        if (!isCheckBundle && scriptHtml) {
          zip.add('05-Teacher-Script.html', enc.encode(scriptHtml));
          bundleFiles.push({ name: '05-Teacher-Script.html', role: 'Teacher only', note: 'Direct Instruction Teacher script (I do, we do, you do) — keep separate from students' });
        }
        if (window.AlloPacketHandoff && typeof window.AlloPacketHandoff.buildBundleReadme === 'function') {
          zip.add('00-README.txt', enc.encode(window.AlloPacketHandoff.buildBundleReadme({
            title: (builtCfg && builtCfg.title) || (state && state.title) || 'Choice & Activities Packet',
            maker: 'Choice Boards, Sorts, Timelines & Writing Maker',
            mode: (builtCfg && builtCfg.mode) || (state && state.mode) || 'practice',
            fontFamily: chOpts && chOpts.font ? chOpts.font.docx : '',
            pageSize: chOpts ? chOpts.pageSize : 'letter',
            homeLanguages: (builtCfg && builtCfg.homeLanguages) || (state && state.homeLanguages),
            stationMode: !!(state && state.stationMode),
            files: bundleFiles,
          })));
        }
        var parts = zip.finish();
        var slugBase = (built.plain ? built.plain.replace(/\.html$/i, '') : 'choice-packet');
        var zname = slugBase + '-classroom-bundle.zip';
        downloadBlob(new Blob(parts, { type: 'application/zip' }), zname);
        announce('Downloaded ' + zname + '.');
        return true;
      } catch (_) {
        announce('Could not create the classroom bundle.');
        return false;
      }
    };
    var bundleModeTop = (builtCfg && builtCfg.mode) || (state && state.mode) || 'practice';
    var wantScript = bundleModeTop !== 'probe' && bundleModeTop !== 'check';
    var scriptPromise = wantScript
      ? ensurePrintCards().then(function (pc) {
        if (pc && typeof pc.buildChoiceDiScriptHtml === 'function') {
          var optsForScript = getChoicePrintOpts(builtCfg);
          return pc.buildChoiceDiScriptHtml(choiceDiScriptState(builtCfg), { pageSize: optsForScript ? optsForScript.pageSize : 'letter' });
        }
        return '';
      }).catch(function () { return ''; })
      : Promise.resolve('');
    return Promise.all([ensureDocxTools().catch(function () { return null; }), scriptPromise]).then(function (mods) {
      var docxLib = mods[0], scriptHtml = mods[1] || '';
      var docxEntry = null;
      if (docxLib) {
        var payload = buildChoiceDocxPayload(builtCfg);
        var docxOpts = Object.assign(buildChoiceDocxOptions(builtCfg), { filename: '04-Worksheet-Editable.docx' });
        var docxRes = payload ? docxLib.buildChoiceWorksheetDocx(payload, docxOpts) : null;
        if (docxRes && docxRes.bytes) docxEntry = { name: '04-Worksheet-Editable.docx', bytes: docxRes.bytes };
      }
      return finishBundle(docxEntry, scriptHtml);
    }).catch(function () {
      return finishBundle(null, '');
    }).then(function (ok) {
      if (btn) btn.disabled = false;
      return ok;
    });
  }

  window.AlloChoicePrint = {
    getPrintOpts: getChoicePrintOpts,
    prepareData: prepareChoicePrintData,
    buildPrintableHtml: buildPrintableChoiceHtml,
    buildDocxPayload: buildChoiceDocxPayload,
    buildDocxOptions: buildChoiceDocxOptions,
    downloadWorksheetHtml: downloadChoiceWorksheetHtml,
    downloadClassroomBundle: downloadChoiceClassroomBundle,
    choiceDiScriptState: choiceDiScriptState
  };

  function describeChoiceSize(result) {
    var first = result && result.lesson && Array.isArray(result.lesson.blocks)
      && result.lesson.blocks[0] && Array.isArray(result.lesson.blocks[0].items)
      ? result.lesson.blocks[0].items[0] : null;
    if (!first || typeof first !== 'object') return '';
    if (result.activity === 'choice_board' && Array.isArray(first.pathways) && first.pathways.length) {
      return first.pathways.length + (first.pathways.length === 1 ? ' pathway' : ' pathways');
    }
    if (result.activity === 'concept_sort' && Array.isArray(first.cards) && first.cards.length) {
      return first.cards.length + (first.cards.length === 1 ? ' card' : ' cards');
    }
    if (result.activity === 'sequence_order' && Array.isArray(first.steps) && first.steps.length) {
      return first.steps.length + (first.steps.length === 1 ? ' step' : ' steps');
    }
    if (result.activity === 'tiered_writing') return '3 scaffold tiers';
    return '';
  }

  function formatChoiceSummary(result, cfg) {
    if (!result || !cfg) return '';
    var actTitle = adapters && adapters.ADAPTERS && adapters.ADAPTERS[result.activity]
      ? adapters.ADAPTERS[result.activity].title
      : result.activity;
    var sizeDetail = describeChoiceSize(result);
    var modeLabel = result.mode === 'probe' ? 'Check mode (one try)' : 'Practice mode (feedback and retry)';
    var lines = [];
    lines.push('AlloFlow Choice, Sort & Write \u2014 ' + ((cfg.title) || (result.lesson && result.lesson.title) || actTitle || 'Activity'));
    lines.push('Activity: ' + actTitle + (sizeDetail ? (' (' + sizeDetail + ')') : '') + ' \u00b7 ' + modeLabel);
    var first = result.lesson && Array.isArray(result.lesson.blocks)
      && result.lesson.blocks[0] && Array.isArray(result.lesson.blocks[0].items)
      ? result.lesson.blocks[0].items[0] : null;
    if (first && result.activity === 'choice_board' && Array.isArray(first.pathways) && first.pathways.length) {
      lines.push('Pathways: ' + first.pathways.map(function (p, i) { return (i + 1) + '. ' + (p.title || p.kind || 'Option'); }).join(', '));
    } else if (first && result.activity === 'concept_sort' && Array.isArray(first.categories) && first.categories.length) {
      lines.push('Groups: ' + first.categories.map(function (c) { return c.label || c.id; }).filter(Boolean).join(', '));
    }
    if (result.mode === 'probe') {
      lines.push('Read aloud (Check): ' + (cfg.allowReadAloudInCheck ? 'Allowed (accommodation recorded in results)' : 'Off'));
      lines.push('Check integrity: hints, worked examples, and bilingual glossary omitted in Check mode.');
    } else {
      lines.push('Practice scaffolds: optional worked-example toggle and step-by-step hints available.');
    }
    lines.push('File: ' + (result.name || 'choice-packet.html') + ' (' + fileSize(result.bytes) + ')');
    var langs = Array.isArray(cfg.homeLanguages) && cfg.homeLanguages.length ? cfg.homeLanguages.join(', ').toUpperCase() : 'English only';
    var glossN = result.mode !== 'probe' && cfg && cfg.bilingualGlossary ? Object.keys(cfg.bilingualGlossary).length : 0;
    lines.push('Home languages: ' + langs + (glossN ? (' \u00b7 Glossary: ' + glossN + (glossN === 1 ? ' term' : ' terms')) : '') + ' \u00b7 Station Mode: ' + (cfg.stationMode ? 'On' : 'Off') + ' \u00b7 Sealed QR: ' + (cfg.qrPublicKey ? 'Enabled' : 'Off'));
    lines.push('Runs offline with zero AI and zero network connections.');
    return lines.join('\n');
  }

  function mountChoiceSummaryCopy() {
    var rows = $('summary-rows');
    if (!rows || !rows.parentNode) return;
    var existing = $('ch-copy-summary-said');
    if (existing) existing.textContent = '';
    if ($('ch-copy-summary')) return;
    var wrap = el('p', 'row');
    wrap.id = 'ch-copy-summary-row';
    var btn = el('button', 'btn btn-text btn-small', 'Copy activity summary');
    btn.type = 'button';
    btn.id = 'ch-copy-summary';
    btn.setAttribute('data-copy-activity-summary', '1');
    var said = el('span', 'hint', '');
    said.id = 'ch-copy-summary-said';
    said.setAttribute('role', 'status');
    btn.addEventListener('click', function () {
      var text = formatChoiceSummary(built, builtCfg);
      if (!text) return;
      var onCopied = function () {
        btn.textContent = 'Copied';
        window.setTimeout(function () { btn.textContent = 'Copy activity summary'; }, 2000);
        said.textContent = 'Copied activity summary to clipboard.';
        announce('Copied activity summary to clipboard.');
      };
      copyTextSafe(text, onCopied, function () {
        said.textContent = 'Could not copy activity summary on this browser.';
      });
    });
    wrap.appendChild(btn);
    wrap.appendChild(said);
    rows.parentNode.insertBefore(wrap, rows.nextSibling);
  }

  var readAloudLoadTried = false;
  function ensureReadAloudClips() {
    var hasClips = function () {
      return !!(window.AlloPacketReadAloudClips && window.AlloPacketReadAloudClips.choice);
    };
    if (hasClips()) return Promise.resolve(true);
    if (typeof navigator !== 'undefined' && /jsdom/i.test(String(navigator.userAgent || ''))) {
      return Promise.resolve(false);
    }
    return loadLocalScript('packets_read_aloud_choice.js', 'data-allo-ra-choice', hasClips);
  }

  function buildNow() {
    if (!readAloudLoadTried
      && !(window.AlloPacketReadAloudClips && window.AlloPacketReadAloudClips.choice)
      && !(typeof navigator !== 'undefined' && /jsdom/i.test(String(navigator.userAgent || '')))) {
      readAloudLoadTried = true;
      resetPreview();
      $('build-problem').hidden = true;
      $('summary').hidden = true;
      $('save').hidden = true;
      $('try').hidden = true;
      $('after-save').hidden = true;
      $('making').hidden = false;
      setText('making-line', 'Loading Read aloud voice clips...');
      ensureReadAloudClips().then(function () { buildNow(); }, function () { buildNow(); });
      return;
    }
    resetPreview();
    built = null;
    builtCfg = null;
    builtLearner = '';
    $('build-problem').hidden = true;
    $('summary').hidden = true;
    $('save').hidden = true;
    $('try').hidden = true;
    $('after-save').hidden = true;
    $('making').hidden = false;
    drawPaperSheet(null, null);
    setText('making-line', 'Building the file in this browser tab...');

    try {
      var cfg = buildLessonConfig();
      var list = batchList();
      var singleCode = list.names.length === 1 ? list.names[0] : '';
      var result = builder.buildChoicePacket(Object.assign({}, cfg, {
        adapters: adapters,
        loader: loader,
        stationBilingual: bilingualMod,
        qrCrypto: window.AlloPacketQrCrypto,
        learner: singleCode,
      }));
      built = result;
      builtCfg = cfg;
      builtLearner = singleCode;
      $('making').hidden = true;
      $('summary').hidden = false;
      $('save').hidden = false;
      $('try').hidden = false;
      var actionsRow = $('save') && $('save').parentNode;
      if (actionsRow && window.AlloPacketHandoff && typeof window.AlloPacketHandoff.mountAddToPlaylistButton === 'function') {
        var plBtn = window.AlloPacketHandoff.mountAddToPlaylistButton(actionsRow, function () {
          return built && built.html ? { name: built.name || 'choice-packet.html', bytes: built.html } : null;
        });
        if (plBtn) plBtn.hidden = false;
      }
      var actTitle = adapters.ADAPTERS[result.activity] ? adapters.ADAPTERS[result.activity].title : result.activity;
      if (actionsRow && window.AlloPacketHandoff && typeof window.AlloPacketHandoff.renderReadinessBar === 'function') {
        var readyMode = result.mode === 'probe' ? 'Check' : 'Practice';
        var readySize = describeChoiceSize(result);
        window.AlloPacketHandoff.renderReadinessBar(actionsRow, {
          bytes: result.bytes,
          homeLanguages: cfg.homeLanguages,
          stationMode: !!cfg.stationMode,
          qrSealed: !!cfg.qrPublicKey,
          extra: [actTitle, readySize, readyMode].filter(Boolean).join(' \u00b7 '),
        });
      }

      var modeLabel = result.mode === 'probe' ? 'Check mode (one try)' : 'Practice mode (feedback and retry)';
      setText('summary-facts', result.name + ' (' + fileSize(result.bytes) + ') — ' + actTitle + ', ' + modeLabel + '.');
      sizeWarning(result.bytes);
      setText('making-said', 'The file is ready: ' + result.name);
      announce('Built ' + result.name + ' (' + fileSize(result.bytes) + ').');

      var rows = $('summary-rows');
      rows.textContent = '';
      var addRow = function (k, v) {
        rows.appendChild(el('dt', '', k));
        rows.appendChild(el('dd', '', v));
      };
      addRow('Activity', actTitle);
      addRow('Mode', modeLabel);
      if (result.mode === 'probe') addRow('Read aloud (Check)', cfg.allowReadAloudInCheck ? 'Allowed (accommodation recorded in results)' : 'Off');
      addRow('File size', fileSize(result.bytes));
      addRow('Home languages', cfg.homeLanguages.length ? cfg.homeLanguages.join(', ') : 'English only');
      addRow('Station Mode', cfg.stationMode ? 'On (shared-device kiosk reset)' : 'Off');
      addRow('Sealed QR', cfg.qrPublicKey ? 'Enabled' : 'Off');
      addRow('Network access', 'None (connect-src none)');
      mountChoiceSummaryCopy();

      if (typeof Blob === 'function' && typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
        previewUrl = URL.createObjectURL(new Blob([result.html], { type: 'text/html;charset=utf-8' }));
        $('try').setAttribute('href', TRY_PAGE + '#' + previewUrl);
        if (window.AlloPacketHandoff && typeof window.AlloPacketHandoff.hostPreview === 'function') {
          previewSession = window.AlloPacketHandoff.hostPreview({ url: previewUrl, html: result.html });
        }
      } else {
        $('try').setAttribute('href', TRY_PAGE);
      }
      drawPaperSheet(cfg, result);
      drawBatch();
    } catch (err) {
      $('making').hidden = true;
      buildProblem(err);
    }
  }

  // Step 3 helpers shared with the other newer makers (packets_handoff.js): a plain message when the file cannot be
  // made or saved, the same large-file warning the older makers show, and the "Show QR code at end" switch. The
  // switch fills the Sealed QR box in step 2 and the box is what goes into the file, so the two cannot disagree.
  var CANNOT_SAVE_SAID = 'This browser cannot save files from a page. Open this page in Chrome, Edge, Firefox or Safari.';
  function buildProblem(err, said) {
    var ho = window.AlloPacketHandoff;
    if (ho && typeof ho.showBuildProblem === 'function') { ho.showBuildProblem(document, err, said); return; }
    if ($('build-problem')) $('build-problem').hidden = false;
    if ($('build-problem-text')) $('build-problem-text').textContent = said || 'The file could not be made. Press Try again.';
  }
  function sizeWarning(bytes) {
    var ho = window.AlloPacketHandoff;
    if (ho && typeof ho.showSizeWarning === 'function') ho.showSizeWarning(document, bytes);
  }
  function syncQrSwitch() {
    var ho = window.AlloPacketHandoff;
    if (!ho || ho.QR_SWITCH_LINKS_BOX !== true || typeof ho.mountStep3AutoQrToggle !== 'function' || !$('batch') || !$('f-qr-key')) return;
    var sw = ho.mountStep3AutoQrToggle($('batch'), {
      qrCrypto: window.AlloPacketQrCrypto,
      input: $('f-qr-key'),
      onChange: function () { if (step === 3) buildNow(); },
    });
    if (sw && typeof sw.sync === 'function') sw.sync(String((state && state.qrPublicKey) || ''));
  }

  function downloadBlob(blob, filename) {
    var ho = window.AlloPacketHandoff;
    if (ho && typeof ho.startDownload === 'function') {
      if (!ho.startDownload(document, blob, filename)) throw new Error(CANNOT_SAVE_SAID);
      return;
    }
    var h = studioHelpers();
    if (h && typeof h.downloadBlob === 'function') {
      if (!h.downloadBlob(document, window, filename, blob, undefined, { revokeMs: 60000 })) throw new Error(CANNOT_SAVE_SAID);
      return;
    }
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    var ok = false;
    try {
      document.body.appendChild(a);
      a.click();
      ok = true;
    } finally {
      if (a.parentNode) a.parentNode.removeChild(a);
      setTimeout(function () { try { URL.revokeObjectURL(url); } catch (_) {} }, ok ? 60000 : 0);
    }
  }

  function saveFile() {
    if (!built) return;
    try {
      downloadBlob(new Blob([built.html], { type: 'text/html;charset=utf-8' }), built.name);
    } catch (_) {
      $('after-save').hidden = true;
      buildProblem(null, CANNOT_SAVE_SAID);
      announce(CANNOT_SAVE_SAID);
      return;
    }
    $('after-save').hidden = false;
    $('after-save').focus();
    announce('Saved ' + built.name + '.');
  }

  function saveBatchZip() {
    setText('batch-problem', '');
    var list = batchList();
    if (list.names.length < 2) { setText('batch-problem', 'Enter at least 2 code names to save a .zip.'); return; }
    if (!built || !built.baseHtml) { setText('batch-problem', 'Build the file first.'); return; }
    if (!window.AlloPacketZip || typeof window.AlloPacketZip.create !== 'function') {
      setText('batch-problem', 'The zip helper did not load. Load the page again.');
      return;
    }
    try {
      var zip = window.AlloPacketZip.create();
      var enc = new TextEncoder();
      list.names.forEach(function (who) {
        var html = builder.withCodeName(built.baseHtml, who);
        var fname = builder.fileName(built.lesson.title, built.mode, who);
        zip.add(fname, enc.encode(html));
      });
      var parts = zip.finish();
      var zname = built.plain.replace(/\.html$/, '') + '__' + list.names.length + '-students.zip';
      downloadBlob(new Blob(parts, { type: 'application/zip' }), zname);
      setText('batch-said', 'Saved ' + zname + ' (' + fileSize(zip.bytes) + ').');
    } catch (err) {
      setText('batch-problem', (err && err.message) || 'Could not create the .zip file.');
    }
  }

  function gotoStep(next, focusHeading) {
    if (next === 3) {
      var problem = validateStep2();
      setText('step-2-problem', problem);
      if (problem) {
        if (step !== 2) gotoStep(2, false);
        var issue = state.activity === 'tiered_writing' && writingProblem();
        if (issue && issue.message === problem && $(issue.id)) {
          var details = $(issue.id).closest('details');
          if (details) details.open = true;
          $(issue.id).focus();
        }
        return;
      }
    }
    step = next;
    syncQrSwitch();
    [1, 2, 3].forEach(function (n) {
      var sec = $('step-' + n);
      if (sec) sec.hidden = n !== step;
      var tab = document.querySelector('.step-tab[data-go="' + n + '"]');
      if (tab) {
        if (n === step) tab.setAttribute('aria-current', 'step');
        else tab.removeAttribute('aria-current');
      }
    });
    if (step === 1) drawStep1();
    if (step === 2) drawStep2();
    if (step === 3) {
      $('f-title').value = state.title || '';
      if ($('f-ws-form')) $('f-ws-form').value = wsNormalizeForm(state.wsForm);
      if ($('f-ws-easier')) $('f-ws-easier').checked = !!state.wsEasier;
      if ($('f-ws-font')) $('f-ws-font').value = wsNormalizeFontFamily(state.wsFont);
      if ($('f-ws-page-size')) $('f-ws-page-size').value = wsNormalizePageSize(state.wsPageSize);
      if ($('f-ws-reflection')) $('f-ws-reflection').checked = !!state.wsReflection;
      buildNow();
    }
    if (focusHeading) {
      var h = $('step-' + step + '-title');
      if (h) {
        if (typeof h.focus === 'function') h.focus();
        scrollIntoViewRespectingMotion(h, { behavior: 'smooth', block: 'nearest' });
      }
    }
  }

  // ---------------------------------------------------------------------------
  // Reopen an existing .html file
  // ---------------------------------------------------------------------------
  var reopenPending = null;

  function showReopenNote(line, notes, page) {
    setText('reopen-line', line);
    var ul = $('reopen-list');
    ul.textContent = '';
    (notes || []).forEach(function (n) { ul.appendChild(el('li', '', n)); });
    var link = $('reopen-page');
    if (page && page.href) {
      link.href = page.href;
      link.textContent = 'Open ' + (page.name || 'that page');
      link.hidden = false;
    } else {
      link.hidden = true;
    }
    $('reopen-note').hidden = false;
    $('reopen-note').focus();
  }

  function applyReopened(res) {
    state.templateId = '';
    state.activity = res.activity;
    state.mode = res.mode || 'practice';
    state.title = res.title || state.title;
    state.form = res.form || 'Form A';
    state.timeLimitMin = res.timeLimitS ? Math.round(res.timeLimitS / 60) : '';
    state.allowReadAloudInCheck = !!res.allowReadAloudInCheck;
    state.homeLanguages = Array.isArray(res.homeLanguages) ? res.homeLanguages.slice() : [];
    state.glossaryText = formatGlossaryText(res.bilingualGlossary || []);
    state.stationMode = !!res.stationMode;
    state.qrPublicKey = typeof res.qrPublicKey === 'string' ? res.qrPublicKey : '';
    var first = res.items && res.items[0];
    if (first) {
      if (res.activity === 'concept_sort') {
        var missingCats = res.mode === 'probe' && Array.isArray(first.cards) && first.cards.some(function (c) { return !c || !c.category; });
        state.sort = {
          topic: first.word || res.title,
          prompt: first.prompt || '',
          hint: first.hint || '',
          workedExample: first.workedExample || '',
          catsText: formatCategoriesText(first.categories),
          cardsText: formatCardsText(first.cards, first.categories, missingCats),
          catIcons: extractIcons(first.categories, 'label'),
          cardIcons: extractIcons(first.cards, 'text'),
        };
        if (missingCats && Array.isArray(res.notes)) {
          res.notes.push('Check files strip the true card categories. Assign each card to a category and replace ? before saving.');
        }
      } else if (res.activity === 'sequence_order') {
        var rawSeqText = formatStepsText(first.steps);
        var isUnorderedCheck = res.mode === 'probe' && rawSeqText.length > 0;
        state.seq = {
          topic: first.word || res.title,
          prompt: first.prompt || '',
          hint: first.hint || '',
          workedExample: first.workedExample || '',
          stepsText: isUnorderedCheck ? ('? ' + rawSeqText) : rawSeqText,
        };
        if (isUnorderedCheck && Array.isArray(res.notes)) {
          res.notes.push('Check files strip the true step order. Put the steps in order and remove the leading ? before saving.');
        }
      } else if (res.activity === 'tiered_writing') {
        state.write = {
          topic: first.word || res.title,
          prompt: first.prompt || '',
          hint: first.hint || '',
          workedExample: first.workedExample || '',
          passageTitle: first.passageTitle || '',
          passage: first.passage || '',
          minWords: first.minWords || 14,
          defaultLevel: first.defaultLevel || 'frames',
          bankText: (first.wordBank || []).join(', '),
          transitionBank: Array.isArray(first.transitionBank) ? first.transitionBank.slice() : [],
          mentorText: Array.isArray(first.mentorText) ? first.mentorText.slice() : [],
          plannerFields: Array.isArray(first.plannerFields) ? first.plannerFields.slice() : [],
          combineWarmup: Array.isArray(first.combineWarmup) ? first.combineWarmup.slice() : [],
          exemplar: cloneExemplar(first.exemplar),
          framesText: (first.frames || []).join('\n'),
          startersText: (first.starters || []).join('\n'),
          checklistText: (first.checklist || []).join('\n'),
        };
      } else if (res.activity === 'choice_board') {
        applyTemplate({ id: '', activity: 'choice_board', title: res.title, item: first });
        state.mode = res.mode || 'practice';
        if (res.mode === 'probe' && state.choice && state.choice.enabled && state.choice.enabled.concept_sort && state.choice.sort) {
          var sortPath = Array.isArray(first.pathways) ? first.pathways.filter(function (pw) { return pw && pw.activity === 'concept_sort'; })[0] : null;
          var cbMissingCats = !!(sortPath && Array.isArray(sortPath.cards) && sortPath.cards.some(function (c) { return !c || !c.category; }));
          if (cbMissingCats) {
            state.choice.sort.cardsText = formatCardsText(sortPath.cards, sortPath.categories, true);
            if (Array.isArray(res.notes)) {
              res.notes.push('Check files strip the true card categories in the Concept Sort pathway. Replace ? with the right category before saving.');
            }
          }
        }
        if (res.mode === 'probe' && state.choice && state.choice.enabled && state.choice.enabled.sequence_order && state.choice.seq && state.choice.seq.stepsText) {
          state.choice.seq.stepsText = '? ' + state.choice.seq.stepsText;
          if (Array.isArray(res.notes)) {
            res.notes.push('Check files strip the true step order in the Sequence pathway. Put the steps in order and remove the leading ? before saving.');
          }
        }
      }
    }
    if ($('f-batch-names')) $('f-batch-names').value = res.learner || '';
    remember();
    gotoStep(2, false);
  }

  function handleReopenBytes(bytes, fileName) {
    var u8 = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
    var res = builder.readChoicePacket(u8, verifyCore);
    if (!res.ok) {
      var handoff = window.AlloPacketHandoff;
      var owner = handoff && typeof handoff.ownerPage === 'function' ? handoff.ownerPage(u8, verifyCore) : null;
      var targetPage = (owner && owner.href !== 'packets-choice.html') ? owner : res.page;
      if (targetPage && targetPage.href && targetPage.href !== 'packets.html' && targetPage.href !== 'packets-choice.html') {
        reopenPending = {
          file: { name: String(fileName || 'packet.html').slice(0, 120), bytes: u8.buffer.slice(u8.byteOffset, u8.byteOffset + u8.byteLength) },
          href: targetPage.href,
          hash: targetPage.hash || (targetPage.href === 'packets-results.html' ? ((handoff && handoff.RESULTS_HASH) || '#import-results') : ((handoff && handoff.HASH) || '#open-file')),
        };
      } else {
        reopenPending = null;
      }
      showReopenNote(res.why || 'Could not read that file.', res.notes, targetPage);
      return;
    }
    reopenPending = null;
    if (res.allowReadAloudInCheck === undefined && verifyCore && typeof verifyCore.readParts === 'function') {
      try {
        var rParts = verifyCore.readParts(u8);
        res.allowReadAloudInCheck = !!(rParts && rParts.lesson && rParts.lesson.check && rParts.lesson.check.readAloudAccommodation === true);
      } catch (_) {}
    }
    applyReopened(res);
    showReopenNote('Loaded "' + res.title + '" into the editor.', res.notes, null);
  }

  function handleReopenFile(file) {
    if (!file) return;
    if (!isFileWithinLimit(file, MAX_REOPEN_BYTES)) {
      reopenPending = null;
      showReopenNote('That file is larger than 60 MB.', [], null);
      return;
    }
    var reader = new FileReader();
    reader.onload = function () { handleReopenBytes(new Uint8Array(reader.result), file.name); };
    reader.onerror = function () {
      reopenPending = null;
      showReopenNote('This browser could not read that file.', [], null);
    };
    reader.readAsArrayBuffer(file);
  }

  function applyFollowupDraft(draft) {
    if (!draft || typeof draft !== 'object' || draft.kind !== 'choice_board') return false;
    var act = String(draft.activity || '').trim();
    var tpl = (draft.templateId && builder.templateById(draft.templateId))
      || (act && builder.templates().filter(function (t) { return t.activity === act; })[0])
      || builder.templates()[0];
    if (tpl) applyTemplate(tpl);
    state.mode = 'practice';
    if (typeof draft.title === 'string' && draft.title.trim()) state.title = draft.title.replace(/\s+/g, ' ').trim().slice(0, 80);
    var handoff = window.AlloPacketHandoff;
    var codes = (handoff && typeof handoff.cleanStudentCodes === 'function') ? handoff.cleanStudentCodes(draft.studentCodes) : [];
    if (codes.length && $('f-batch-names')) {
      $('f-batch-names').value = codes.join('\n');
      drawBatch();
    }
    var notes = [];
    if (codes.length) notes.push('Students (' + codes.length + ' pre-filled in batch list): ' + codes.join(', ') + '.');
    if (Array.isArray(draft.missedItems) && draft.missedItems.length) notes.push('Missed items to revisit: ' + draft.missedItems.slice(0, 8).join(', ') + '.');
    remember();
    gotoStep(2, false);
    showReopenNote('Follow-up practice ready: ' + (state.title || 'Choice, Sort & Write') + '.', notes, null);
    return true;
  }

  function checkHandoff() {
    var handoff = window.AlloPacketHandoff;
    if (!handoff) return;
    var h = window.location ? window.location.hash : '';
    if (h === (handoff.DRAFT_HASH || '#import-draft') && typeof handoff.takeDraft === 'function') {
      try { window.history.replaceState(null, '', window.location.href.split('#')[0]); } catch (_) {}
      handoff.takeDraft().then(function (draft) {
        if (!applyFollowupDraft(draft)) showReopenNote('The follow-up draft is not here any more. Choose a template below.', [], null);
      }, function () {});
      return;
    }
    if (typeof handoff.take !== 'function' || h !== (handoff.HASH || '#open-file')) return;
    try { window.history.replaceState(null, '', window.location.href.split('#')[0]); } catch (_) {}
    handoff.take().then(function (file) {
      if (file && file.bytes) {
        var wantHandedScript = file.openScript === true;
        handleReopenBytes(file.bytes, file.name);
        if (wantHandedScript && state && state.mode !== 'probe' && state.mode !== 'check') {
          if (!built) buildNow();
          var cfg = builtCfg || buildLessonConfig();
          var m = (cfg && cfg.mode) || (state && state.mode) || 'practice';
          if (m !== 'probe' && m !== 'check') {
            ensurePrintCards().then(function (pc) {
              if (pc && typeof pc.openChoiceDiScript === 'function') pc.openChoiceDiScript(choiceDiScriptState(cfg));
            }).catch(function () {});
          }
        }
      }
    }, function () {});
  }

  // ---------------------------------------------------------------------------
  // Event Wiring
  // ---------------------------------------------------------------------------
  function bindInput(id, onValue) {
    var node = $(id);
    if (!node) return;
    var handler = function () { onValue(node.value); remember(); updateParseNotes(); };
    node.addEventListener('input', handler);
    node.addEventListener('change', handler);
  }

  function wireEvents() {
    var filters = document.querySelectorAll('#subject-filters button[data-subject]');
    for (var fi = 0; fi < filters.length; fi++) {
      (function (btn) {
        btn.addEventListener('click', function () {
          activeSubject = btn.getAttribute('data-subject') || 'all';
          for (var j = 0; j < filters.length; j++) {
            filters[j].setAttribute('aria-pressed', filters[j] === btn ? 'true' : 'false');
          }
          drawTemplates();
          announce('Filtered templates: ' + (btn.textContent || activeSubject) + '.');
        });
      })(filters[fi]);
    }

    var actRadios = document.querySelectorAll('input[name="activity"]');
    for (var ai = 0; ai < actRadios.length; ai++) {
      actRadios[ai].addEventListener('change', function (e) {
        state.activity = e.target.value;
        state.templateId = '';
        if (!builder.CHECK_CAPABLE[state.activity]) state.mode = 'practice';
        remember();
        drawStep1();
        var actTitleNow = adapters.ADAPTERS[state.activity] ? adapters.ADAPTERS[state.activity].title : state.activity;
        announce('Selected activity: ' + actTitleNow + '.');
      });
    }

    var modeRadios = document.querySelectorAll('input[name="mode"]');
    for (var mi = 0; mi < modeRadios.length; mi++) {
      modeRadios[mi].addEventListener('change', function (e) {
        state.mode = e.target.value === 'probe' ? 'probe' : 'practice';
        remember();
        drawStep1();
        announce(state.mode === 'probe' ? 'Switched to Check mode.' : 'Switched to Practice mode.');
      });
    }

    bindInput('f-check-form', function (v) { state.form = v; });
    bindInput('f-check-time', function (v) { state.timeLimitMin = v; });
    if ($('f-check-code')) {
      $('f-check-code').addEventListener('input', function () {
        if (step === 3) buildNow();
      });
    }
    if ($('f-check-read-aloud')) {
      $('f-check-read-aloud').addEventListener('change', function (e) {
        state.allowReadAloudInCheck = !!e.target.checked;
        remember();
      });
    }

    bindInput('f-cs-topic', function (v) { state.sort.topic = v; });
    bindInput('f-cs-prompt', function (v) { state.sort.prompt = v; });
    bindInput('f-cs-hint', function (v) { state.sort.hint = v; });
    bindInput('f-cs-cats', function (v) { state.sort.catsText = v; });
    bindInput('f-cs-cards', function (v) { state.sort.cardsText = v; });

    bindInput('f-sq-topic', function (v) { state.seq.topic = v; });
    bindInput('f-sq-prompt', function (v) { state.seq.prompt = v; });
    bindInput('f-sq-hint', function (v) { state.seq.hint = v; });
    bindInput('f-sq-steps', function (v) { state.seq.stepsText = v; });

    bindInput('f-tw-topic', function (v) { state.write.topic = v; });
    bindInput('f-tw-prompt', function (v) { state.write.prompt = v; });
    bindInput('f-tw-ptitle', function (v) { state.write.passageTitle = v; });
    bindInput('f-tw-passage', function (v) { state.write.passage = v; });
    bindInput('f-tw-minwords', function (v) { state.write.minWords = Number(v) || 14; });
    bindInput('f-tw-default', function (v) { state.write.defaultLevel = v; });
    bindInput('f-tw-bank', function (v) { state.write.bankText = v; });
    bindInput('f-tw-frames', function (v) { state.write.framesText = v; });
    bindInput('f-tw-starters', function (v) { state.write.startersText = v; });
    bindInput('f-tw-checklist', function (v) { state.write.checklistText = v; });
    if ($('f-tw-extras')) {
      $('f-tw-extras').addEventListener('change', function () {
        state.write.skipExtras = !this.checked;
        updateWritingStatus();
        remember();
      });
      bindInput('f-tw-hint', function (v) { state.write.hint = v; });
      bindInput('f-tw-example', function (v) { state.write.workedExample = v; });
      bindInput('f-tw-transitions', function (v) { state.write.transitionBank = splitLines(v); updateWritingStatus(); });
      ['weak', 'strong'].forEach(function (key) {
        bindInput('f-tw-ex-' + key, function (v) { state.write.exemplar[key] = v; updateWritingStatus(); });
        bindInput('f-tw-ex-' + key + '-notes', function (v) { state.write.exemplar[key + 'Notes'] = splitLines(v); updateWritingStatus(); });
      });
    }

    bindInput('f-cb-topic', function (v) { state.choice.topic = v; });
    bindInput('f-cb-goal', function (v) { state.choice.goal = v; });
    bindInput('f-cb-prompt', function (v) { state.choice.prompt = v; });
    bindInput('f-cbs-title', function (v) { state.choice.sort.title = v; });
    bindInput('f-cbs-summary', function (v) { state.choice.sort.summary = v; });
    bindInput('f-cbs-cats', function (v) { state.choice.sort.catsText = v; });
    bindInput('f-cbs-cards', function (v) { state.choice.sort.cardsText = v; });
    bindInput('f-cbq-title', function (v) { state.choice.seq.title = v; });
    bindInput('f-cbq-summary', function (v) { state.choice.seq.summary = v; });
    bindInput('f-cbq-steps', function (v) { state.choice.seq.stepsText = v; });
    bindInput('f-cbc-title', function (v) { state.choice.cloze.title = v; });
    bindInput('f-cbc-summary', function (v) { state.choice.cloze.summary = v; });
    bindInput('f-cbc-bank', function (v) { state.choice.cloze.bankText = v; });
    bindInput('f-cbc-qs', function (v) { state.choice.cloze.qsText = v; });
    bindInput('f-cbw-title', function (v) { state.choice.write.title = v; });
    bindInput('f-cbw-summary', function (v) { state.choice.write.summary = v; });
    bindInput('f-cbw-prompt', function (v) { state.choice.write.prompt = v; });
    bindInput('f-cbw-passage', function (v) { state.choice.write.passage = v; });
    bindInput('f-cbw-bank', function (v) { state.choice.write.bankText = v; });
    bindInput('f-cbw-frames', function (v) { state.choice.write.framesText = v; });
    bindInput('f-cbw-starters', function (v) { state.choice.write.startersText = v; });
    bindInput('f-cbw-checklist', function (v) { state.choice.write.checklistText = v; });

    [
      ['cb-on-sort', 'concept_sort', 'cb-fold-sort'],
      ['cb-on-seq', 'sequence_order', 'cb-fold-seq'],
      ['cb-on-cloze', 'cloze_short', 'cb-fold-cloze'],
      ['cb-on-write', 'tiered_writing', 'cb-fold-write'],
    ].forEach(function (row) {
      var cb = $(row[0]);
      if (!cb) return;
      cb.addEventListener('change', function () {
        state.choice.enabled[row[1]] = !!cb.checked;
        $(row[2]).hidden = !cb.checked;
        remember();
        updateParseNotes();
      });
    });

    bindInput('f-glossary', function (v) { state.glossaryText = v; });
    bindInput('f-qr-key', function (v) { state.qrPublicKey = v; });
    if ($('f-station-mode')) {
      $('f-station-mode').addEventListener('change', function (e) {
        state.stationMode = !!e.target.checked;
        remember();
        updateParseNotes();
      });
    }

    var titleTimer = 0;
    if ($('f-title')) {
      $('f-title').addEventListener('input', function (e) {
        state.title = e.target.value;
        remember();
        clearTimeout(titleTimer);
        titleTimer = setTimeout(function () { if (step === 3) buildNow(); }, 180);
      });
    }

    if ($('f-batch-names')) {
      $('f-batch-names').addEventListener('input', function () {
        var list = batchList();
        var nextSingle = list.names.length === 1 ? list.names[0] : '';
        drawBatch();
        if (step === 3 && nextSingle !== builtLearner) buildNow();
      });
      if (window.AlloPacketHandoff && typeof window.AlloPacketHandoff.mountBatchListHelper === 'function') {
        window.AlloPacketHandoff.mountBatchListHelper($('f-batch-names'), { maxNames: MAX_STUDENTS, announce: announce });
      }
    }

    var tabs = document.querySelectorAll('.step-tab[data-go]');
    for (var ti = 0; ti < tabs.length; ti++) {
      (function (tab, idx) {
        tab.addEventListener('click', function () { gotoStep(Number(tab.getAttribute('data-go')) || 1, true); });
        tab.addEventListener('keydown', function (ev) {
          if (ev.key === 'ArrowRight' || ev.key === 'ArrowLeft' || ev.key === 'Home' || ev.key === 'End') {
            ev.preventDefault();
            var nextIdx = ev.key === 'Home' ? 0 : ev.key === 'End' ? tabs.length - 1 : (idx + (ev.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
            if (tabs[nextIdx] && typeof tabs[nextIdx].focus === 'function') tabs[nextIdx].focus();
          }
        });
      })(tabs[ti], ti);
    }
    var subjFilterHost = $('subject-filters');
    if (subjFilterHost) {
      subjFilterHost.addEventListener('keydown', function (ev) {
        var btns = subjFilterHost.querySelectorAll('button');
        if (!btns.length) return;
        var cur = Array.prototype.indexOf.call(btns, document.activeElement);
        if (cur < 0) return;
        if (ev.key === 'ArrowRight' || ev.key === 'ArrowLeft' || ev.key === 'Home' || ev.key === 'End') {
          ev.preventDefault();
          var targetIdx = ev.key === 'Home' ? 0 : ev.key === 'End' ? btns.length - 1 : (cur + (ev.key === 'ArrowRight' ? 1 : -1) + btns.length) % btns.length;
          if (btns[targetIdx] && typeof btns[targetIdx].focus === 'function') btns[targetIdx].focus();
        }
      });
    }
    document.addEventListener('keydown', function (ev) {
      if (ev.repeat || ev.isComposing || ev.keyCode === 229 || ev.altKey || ev.ctrlKey || ev.metaKey) return;
      if (ev.key === 'Escape') {
        var note = $('reopen-note');
        if (note && !note.hidden) {
          ev.preventDefault();
          reopenPending = null;
          note.hidden = true;
          if ($('reopen-choose') && typeof $('reopen-choose').focus === 'function') $('reopen-choose').focus();
          announce('Closed file notice.');
          return;
        }
        var fold = $('paper-choice-fold');
        if (fold && fold.open && document.activeElement && fold.contains(document.activeElement)) {
          ev.preventDefault();
          fold.open = false;
          var sum = fold.querySelector('summary');
          if (sum && typeof sum.focus === 'function') sum.focus();
          announce('Collapsed printable worksheet section.');
        }
        return;
      }
      if ((ev.key === 'c' || ev.key === 'C') && !isEditableTarget(ev.target)) {
        ev.preventDefault();
        toggleCvdPalette();
      }
    });
    $('next-1').addEventListener('click', function () { gotoStep(2, true); });
    $('back-2').addEventListener('click', function () { gotoStep(1, true); });
    $('next-2').addEventListener('click', function () { gotoStep(3, true); });
    $('back-3').addEventListener('click', function () { gotoStep(2, true); });
    $('retry').addEventListener('click', buildNow);
    $('fix-choices').addEventListener('click', function () { gotoStep(2, true); });
    $('save').addEventListener('click', saveFile);
    $('batch-make').addEventListener('click', saveBatchZip);

    var paperFold = $('paper-choice-fold');
    if (paperFold) {
      paperFold.addEventListener('toggle', function () {
        var sheet = $('paper-choice-sheet');
        if (sheet) sheet.hidden = !(paperFold.open && sheet.getAttribute('data-ready') === '1');
      });
    }
    var paperKey = $('f-paper-choice-key');
    if (paperKey) {
      paperKey.addEventListener('change', function () {
        if (built && builtCfg) drawPaperSheet(builtCfg, built);
      });
    }
    var refreshPrintOpts = function () {
      if ($('f-ws-form')) state.wsForm = wsNormalizeForm($('f-ws-form').value);
      if ($('f-ws-easier')) state.wsEasier = !!$('f-ws-easier').checked;
      if ($('f-ws-font')) state.wsFont = wsNormalizeFontFamily($('f-ws-font').value);
      if ($('f-ws-page-size')) state.wsPageSize = wsNormalizePageSize($('f-ws-page-size').value);
      if ($('f-ws-reflection')) state.wsReflection = !!$('f-ws-reflection').checked;
      remember();
      if (built && builtCfg) drawPaperSheet(builtCfg, built);
    };
    ['f-ws-form', 'f-ws-easier', 'f-ws-font', 'f-ws-page-size', 'f-docx-density', 'f-ws-reflection'].forEach(function (id) {
      var ctrl = $(id);
      if (ctrl) ctrl.addEventListener('change', refreshPrintOpts);
    });
    var paperBtn = $('print-paper-choice');
    if (paperBtn) {
      paperBtn.addEventListener('click', function () {
        if (!built) buildNow();
        var sheet = $('paper-choice-sheet');
        if (!sheet || sheet.getAttribute('data-ready') !== '1') return;
        if (paperFold) paperFold.open = true;
        sheet.hidden = false;
        announce('Opening print dialog for the paper worksheet.');
        try { window.print(); } catch (_) {}
      });
    }
    var choiceScriptBtn = $('print-choice-di-script');
    if (choiceScriptBtn) {
      choiceScriptBtn.addEventListener('click', function () {
        if (!built) buildNow();
        var cfg = builtCfg || buildLessonConfig();
        var m = (cfg && cfg.mode) || (state && state.mode) || 'practice';
        if (m === 'probe' || m === 'check') return;
        ensurePrintCards().then(function (pc) {
          if (pc && typeof pc.openChoiceDiScript === 'function') pc.openChoiceDiScript(choiceDiScriptState(cfg));
        }).catch(function () {
          announce('Could not open the Teacher script on this browser.');
        });
      });
    }
    var wsBtn = $('download-worksheet');
    if (wsBtn) {
      wsBtn.addEventListener('click', function () { downloadChoiceWorksheetHtml(); });
    }
    var docxBtn = $('download-docx');
    if (docxBtn) {
      docxBtn.addEventListener('click', function () { downloadChoiceDocx(); });
    }
    var bundleBtn = $('download-bundle');
    if (bundleBtn) {
      bundleBtn.addEventListener('click', function () { downloadChoiceClassroomBundle(); });
    }
    var deskBtn = $('btn-writing-desk-card');
    if (deskBtn) {
      deskBtn.addEventListener('click', function () {
        deskBtn.disabled = true;
        announce('Building printable Writing & Transition Desk Card (.html)...');
        loadLocalScript('packets_literacy_desk_cards.js', 'data-allo-desk-cards', function () {
          return !!(window.AlloPacketLiteracyDeskCards && typeof window.AlloPacketLiteracyDeskCards.buildWritingGrammarDeskCardHtml === 'function');
        }).then(function (ok) {
          if (!ok) { announce('Could not load the Writing Desk Card builder.'); return; }
          var title = String(($('f-title') && $('f-title').value) || 'Academic Writing, Transitions & Revision Desk Card').trim();
          var res = window.AlloPacketLiteracyDeskCards.buildWritingGrammarDeskCardHtml({
            title: 'Academic Writing, Transitions & Revision Desk Card',
            focusRule: title,
          });
          var blob = new Blob([res.html], { type: 'text/html;charset=utf-8' });
          var url = URL.createObjectURL(blob);
          var a = document.createElement('a');
          a.href = url;
          a.download = res.fileName;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          setTimeout(function () { try { URL.revokeObjectURL(url); } catch (_) {} }, 1500);
          announce('Downloaded ' + res.fileName + ' (2-up printable Writing & Transition Desk Card).');
        }).finally(function () { deskBtn.disabled = false; });
      });
    }
    var famWritingBtn = $('btn-writing-family-slip');
    if (famWritingBtn) {
      famWritingBtn.addEventListener('click', function () {
        famWritingBtn.disabled = true;
        announce('Building Family Writing Conversation Slip (.html)...');
        loadLocalScript('packets_family_note.js', 'data-allo-family-note', function () {
          return !!(window.AlloPacketFamilyNote && typeof window.AlloPacketFamilyNote.buildFamilyPracticeNoteHtml === 'function');
        }).then(function (ok) {
          if (!ok) { announce('Could not load the Family Slip builder.'); return; }
          var title = String(($('f-title') && $('f-title').value) || 'Structured Writing Practice').trim();
          var promptTxt = String(($('f-tw-prompt') && $('f-tw-prompt').value) || '').trim();
          var transTxt = String(($('f-tw-transitions') && $('f-tw-transitions').value) || '').trim();
          var items = [];
          if (promptTxt) items.push({ primary: 'Writing Prompt', secondary: promptTxt.slice(0, 180) });
          if (transTxt) items.push({ primary: 'Helpful Transition Words', secondary: transTxt.slice(0, 180) });
          if (!items.length) items.push({ primary: 'Ask at home', secondary: 'Have your student read their draft aloud and share one reason or detail.' });
          var hLang = (typeof selectedHomeLanguages === 'function' && selectedHomeLanguages()[0]) || 'en';
          var html = window.AlloPacketFamilyNote.buildFamilyPracticeNoteHtml({
            title: title,
            studioLabel: 'AlloFlow K–12 Structured Writing Studio',
            homeLang: hLang,
            literacySkill: 'comprehension_talk',
            items: items,
            stationBilingual: window.AlloPacketStationBilingual,
          });
          var slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'writing';
          var fname = slug + '__family-writing-slip.html';
          var blob = new Blob([html], { type: 'text/html;charset=utf-8' });
          var url = URL.createObjectURL(blob);
          var a = document.createElement('a');
          a.href = url; a.download = fname;
          document.body.appendChild(a); a.click(); document.body.removeChild(a);
          setTimeout(function () { try { URL.revokeObjectURL(url); } catch (_) {} }, 1500);
          announce('Downloaded ' + fname + ' (2-up zero-script Family Writing Slip).');
        }).finally(function () { famWritingBtn.disabled = false; });
      });
    }

    $('reopen-choose').addEventListener('click', function () { $('reopen-file').click(); });
    $('reopen-file').addEventListener('change', function (e) {
      if (e.target.files && e.target.files[0]) handleReopenFile(e.target.files[0]);
      e.target.value = '';
    });
    $('reopen-close').addEventListener('click', function () { reopenPending = null; $('reopen-note').hidden = true; });
    if ($('reopen-page')) {
      $('reopen-page').addEventListener('click', function (event) {
        var handoff = window.AlloPacketHandoff;
        if (!reopenPending || !handoff || typeof handoff.redirect !== 'function') return;
        event.preventDefault();
        var target = reopenPending;
        reopenPending = null;
        handoff.redirect(target.file, target.href, target.hash).catch(function () { window.location.href = target.href; });
      });
    }
    var reopenBox = $('reopen');
    reopenBox.addEventListener('dragover', function (e) { e.preventDefault(); reopenBox.classList.add('is-dropping'); });
    reopenBox.addEventListener('dragleave', function () { reopenBox.classList.remove('is-dropping'); });
    reopenBox.addEventListener('drop', function (e) {
      e.preventDefault();
      reopenBox.classList.remove('is-dropping');
      if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) handleReopenFile(e.dataTransfer.files[0]);
    });

    $('forget').addEventListener('click', function () {
      try { var ls = safeLocalStorage(); if (ls && typeof ls.removeItem === 'function') ls.removeItem(STORE_KEY); } catch (_) {}
      if (window.AlloPacketHandoff && typeof window.AlloPacketHandoff.clearSavedQrPublicKey === 'function') window.AlloPacketHandoff.clearSavedQrPublicKey();
      state = defaultStateFromTemplates();
      if ($('f-ws-reflection')) $('f-ws-reflection').checked = false;
      if ($('f-qr-key') && $('f-qr-key')._alloQrHelper) $('f-qr-key')._alloQrHelper.sync('');
      setText('forget-said', 'Choices removed on this device.');
      applyCvdPalette(false);
      announce('Choices removed on this device.');
      gotoStep(1, false);
    });
  }

  var started = false;
  function start() {
    if (started) return;
    started = true;
    builder = window.AlloPacketChoice || null;
    adapters = window.AlloPacketSortWriteAdapters || null;
    loader = window.AlloWordSoundsTakeHome || null;
    bilingualMod = window.AlloPacketStationBilingual || null;
    verifyCore = window.AlloPacketVerify || null;

    $('loading').hidden = true;
    if (!builder || !adapters || !loader) {
      $('load-problem').hidden = false;
      return;
    }
    $('reopen').hidden = false;
    state = recall();
    var helper = window.AlloPacketTeacherDrafts;
    if (helper) drafts = helper.stateEditor({
      editor: 'choice', initial: defaultStateFromTemplates(), get: function () { return state; },
      fields: 'f-docx-density f-paper-choice-key',
      capture: function (s) { s.timeLimitMin = String(s.timeLimitMin); },
      validate: function (s) { return /^(concept_sort|sequence_order|tiered_writing|choice_board)$/.test(s.activity); },
      apply: function (next, startup) {
        state = next;
        if (startup) return;
        resetPreview();
        built = null;
        drawBilingualPills();
        gotoStep(1, true);
      }
    });
    if (drafts) drafts.loadLocal();
    // 2026-12-13 (Wave 19): Order-independent hash support (#script=1, #practice-mode, #check-mode, #activity=...)
    // plus AlloFlow Main App handoffs for Concept Sort, Sequence Order (Timeline), and Tiered Writing (Sentence Frames)
    // with strict Check-mode protection (Check mode never auto-opens the Teacher DI script).
    var CHOICE_FROM_MAP = {
      results: { label: 'Add up results', href: 'packets-results.html' },
      console: { label: 'Class progress', href: 'packets-district-console.html' },
      'district-console': { label: 'Class progress', href: 'packets-district-console.html' },
      'week-planner': { label: 'Weekly Rotation Planner', href: 'packets-week-planner.html' },
      week: { label: 'Weekly Rotation Planner', href: 'packets-week-planner.html' },
      'lesson-block': { label: 'Small-Group Lesson Block', href: 'packets-lesson-block.html' },
      block: { label: 'Small-Group Lesson Block', href: 'packets-lesson-block.html' },
      progress: { label: 'My Reading & Math Progress', href: 'packets-my-progress.html' },
      alloflow: { label: 'AlloFlow', href: 'packets.html' },
    };
    var showChoiceHandoffBanner = function (fromKey, learners, words, extraText) {
      var fKey = String(fromKey || '').trim().toLowerCase();
      var fromCtx = fKey && Object.prototype.hasOwnProperty.call(CHOICE_FROM_MAP, fKey) ? CHOICE_FROM_MAP[fKey] : null;
      var lList = Array.isArray(learners) ? learners.filter(Boolean) : [];
      var wList = Array.isArray(words) ? words.filter(Boolean) : [];
      if (!fromCtx && !lList.length && !wList.length && !extraText) return;
      var host = $('step-2') && !$('step-2').hidden ? $('step-2') : ($('step-1') || document.body);
      var banner = $('choice-handoff-banner');
      if (!banner) {
        banner = el('div', 'note');
        banner.id = 'choice-handoff-banner';
        banner.setAttribute('data-handoff-banner', '');
        banner.setAttribute('role', 'status');
        banner.setAttribute('aria-live', 'polite');
      }
      if (banner.parentNode !== host) {
        if (host.firstChild) host.insertBefore(banner, host.firstChild);
        else host.appendChild(banner);
      }
      banner.textContent = '';
      var msg = [];
      if (fromCtx) msg.push('Launched from ' + fromCtx.label + (lList.length ? (' for ' + lList.join(', ')) : '') + '.');
      else if (lList.length) msg.push('Loaded code name' + (lList.length === 1 ? '' : 's') + ': ' + lList.join(', ') + '.');
      if (wList.length) msg.push('Focus words: ' + wList.join(', ') + '.');
      if (extraText) msg.push(extraText);
      if (msg.length) banner.appendChild(el('p', '', msg.join(' ')));
      if (fromCtx) {
        var row = el('div', 'actions');
        var link = el('a', 'btn btn-small', 'Return to ' + fromCtx.label);
        link.href = fromCtx.href;
        link.setAttribute('data-return-context-link', fKey);
        row.appendChild(link);
        banner.appendChild(row);
      }
      banner.hidden = false;
    };

    var rawStartHash = String(window.location && window.location.hash ? window.location.hash : '');
    var startKind = '', startAct = '', startScript = false, startWritingStudio = false, hasAnyHashParam = false;
    var startTopic = '', startCats = '', startCards = '', startSteps = '', startFrames = '', startStarters = '', startBank = '', startPrompt = '', startFrom = '';
    var startLearners = [], startWords = [];
    if (rawStartHash && rawStartHash.charAt(0) === '#') {
      rawStartHash.slice(1).split('&').forEach(function (seg) {
        var trimmed = String(seg || '').trim();
        if (!trimmed) return;
        var low = trimmed.toLowerCase();
        if (low === 'check-mode') { startKind = 'check'; hasAnyHashParam = true; return; }
        if (low === 'practice-mode') { if (startKind !== 'check') startKind = 'practice'; hasAnyHashParam = true; return; }
        var eq = trimmed.indexOf('=');
        if (eq <= 0) return;
        var k = trimmed.slice(0, eq).trim().toLowerCase();
        var rawV = trimmed.slice(eq + 1);
        var decV = rawV;
        try { decV = decodeURIComponent(rawV.replace(/\+/g, ' ')); } catch (_) {}
        var v = decV.trim().toLowerCase();
        if (k === 'script' && v === '1') { startScript = true; hasAnyHashParam = true; }
        else if (k === 'activity' && /^(?:concept_sort|sequence_order|tiered_writing|choice_board)$/.test(v)) { startAct = v; hasAnyHashParam = true; }
        else if (k === 'mode' && v === 'writing') { startAct = 'tiered_writing'; startWritingStudio = true; hasAnyHashParam = true; }
        else if (k === 'topic') { startTopic = decV.trim().slice(0, 80); hasAnyHashParam = true; }
        else if (k === 'prompt') { startPrompt = decV.trim().slice(0, 220); hasAnyHashParam = true; }
        else if (k === 'cats') { startCats = decV.trim().slice(0, 1200); hasAnyHashParam = true; }
        else if (k === 'cards') { startCards = decV.trim().slice(0, 3600); hasAnyHashParam = true; }
        else if (k === 'steps') { startSteps = decV.trim().slice(0, 2400); hasAnyHashParam = true; }
        else if (k === 'frames') { startFrames = decV.trim().slice(0, 2400); hasAnyHashParam = true; }
        else if (k === 'starters') { startStarters = decV.trim().slice(0, 1600); hasAnyHashParam = true; }
        else if (k === 'bank') { startBank = decV.trim().slice(0, 1200); hasAnyHashParam = true; }
        else if (k === 'from') { startFrom = v.slice(0, 40); hasAnyHashParam = true; }
        else if (k === 'learners' || k === 'learner') {
          hasAnyHashParam = true;
          var seenL = Object.create(null);
          decV.split(/[\r\n,;]+/).forEach(function (tok) {
            var clean = String(tok || '').replace(/[^\w .-]+/g, '').replace(/\s+/g, ' ').trim().slice(0, 40);
            if (!clean || /^smallgroup$/i.test(clean) || seenL[clean.toLowerCase()] || startLearners.length >= MAX_STUDENTS) return;
            seenL[clean.toLowerCase()] = true;
            startLearners.push(clean);
          });
        } else if (k === 'words') {
          hasAnyHashParam = true;
          var seenW = Object.create(null);
          decV.split(/[\r\n,;]+/).forEach(function (tok) {
            var cw = String(tok || '').replace(/[^A-Za-z0-9' -]+/g, '').replace(/\s+/g, ' ').trim().slice(0, 48);
            if (!cw || seenW[cw.toLowerCase()] || startWords.length >= 16) return;
            seenW[cw.toLowerCase()] = true;
            startWords.push(cw);
          });
        }
      });
    }
    var loadedCustomSort = false;
    var loadedCustomLabel = '';
    if (startWritingStudio && !startFrames && !startStarters && !startBank && !startPrompt && !startTopic) {
      var writingTpl = builder.templateById('write_35_opinion_oreo') || builder.templateById('ela_claim_evidence_write');
      if (writingTpl) applyTemplate(writingTpl);
      else state.activity = 'tiered_writing';
    } else if (startAct) {
      state.activity = startAct;
      state.templateId = '';
    }
    if ((startCats || startCards) && (!startAct || startAct === 'concept_sort')) {
      state.activity = 'concept_sort';
      state.templateId = '';
      if (startTopic) {
        state.title = startTopic;
        state.sort.topic = startTopic;
      }
      if (startPrompt) state.sort.prompt = startPrompt;
      else if (startTopic) state.sort.prompt = 'Sort each card into the best category for ' + startTopic + '.';
      if (startCats) state.sort.catsText = startCats;
      if (startCards) state.sort.cardsText = startCards;
      state.sort.catIcons = {};
      state.sort.cardIcons = {};
      loadedCustomSort = true;
      loadedCustomLabel = 'Concept Sort';
    } else if (startSteps && (!startAct || startAct === 'sequence_order')) {
      state.activity = 'sequence_order';
      state.templateId = '';
      if (startTopic) {
        state.title = startTopic;
        state.seq.topic = startTopic;
      }
      if (startPrompt) state.seq.prompt = startPrompt;
      else if (startTopic) state.seq.prompt = 'Put the steps of ' + startTopic + ' in order from first to last.';
      state.seq.stepsText = startSteps;
      loadedCustomSort = true;
      loadedCustomLabel = 'Sequence Order';
    } else if ((startFrames || startStarters || startBank || (startAct === 'tiered_writing' && (startPrompt || startTopic))) && (!startAct || startAct === 'tiered_writing')) {
      state.activity = 'tiered_writing';
      state.templateId = '';
      // A new topic supplied by another maker must not borrow the previous topic's
      // reading passage, hints or worked answers. Teachers can still review the extras.
      state.title = startTopic || 'Writing response';
      state.write.topic = state.title;
      state.write.prompt = startPrompt || (startTopic ? 'Write about ' + startTopic + '. Give a detail to support your idea.' : 'Write a response using the words or sentence starters.');
      state.write.passageTitle = '';
      state.write.passage = '';
      state.write.skipExtras = true;
      state.write.framesText = startFrames || 'One key idea is ___.\nThis matters because ___.';
      state.write.startersText = startStarters || 'One important detail is...\nThis shows...';
      state.write.bankText = startBank || '';
      state.write.checklistText = 'I answered the question.\nI included a detail.\nI reread my response.';
      loadedCustomSort = true;
      loadedCustomLabel = 'Tiered Writing';
    }
    if (startWords.length && state.activity === 'tiered_writing' && !startBank) {
      var curBank = splitComma(state.write.bankText);
      var mergedBank = startWords.slice();
      curBank.forEach(function (w) { if (mergedBank.indexOf(w) < 0 && mergedBank.length < 16) mergedBank.push(w); });
      state.write.bankText = mergedBank.join(', ');
    }
    if (startLearners.length && $('f-batch-names')) {
      $('f-batch-names').value = startLearners.join('\n');
      if ($('batch')) $('batch').open = true;
    }
    var wantStartScript = false;
    if (startKind || startScript || startAct || loadedCustomSort || hasAnyHashParam) {
      if (startKind === 'check') {
        if (!startAct && !(builder.CHECK_CAPABLE && builder.CHECK_CAPABLE[state.activity])) {
          state.activity = 'concept_sort';
          state.templateId = '';
        }
        state.mode = (builder.CHECK_CAPABLE && builder.CHECK_CAPABLE[state.activity]) ? 'probe' : 'practice';
      } else if (startKind === 'practice' || startScript) {
        state.mode = 'practice';
        if (startScript) wantStartScript = true;
      }
      remember();
      if (rawStartHash !== '#import-draft' && rawStartHash !== '#open-file') {
        try { window.history.replaceState(null, '', window.location.pathname + (window.location.search || '')); } catch (_) {}
      }
    }
    if ($('f-ws-form')) $('f-ws-form').value = wsNormalizeForm(state.wsForm);
    if ($('f-ws-font')) $('f-ws-font').value = wsNormalizeFontFamily(state.wsFont);
    if ($('f-ws-page-size')) $('f-ws-page-size').value = wsNormalizePageSize(state.wsPageSize);
    if ($('f-ws-reflection')) $('f-ws-reflection').checked = !!state.wsReflection;
    drawBilingualPills();
    ensureSrStatus();
    mountCvdPaletteToggle();
    wireEvents();
    window.addEventListener('pagehide', resetPreview);
    if (wantStartScript && state.mode !== 'probe' && state.mode !== 'check') {
      drawStep1();
      gotoStep(3, false);
      if (!built) buildNow();
      var startCfg = builtCfg || buildLessonConfig();
      var startModeNow = (startCfg && startCfg.mode) || state.mode || 'practice';
      if (startModeNow !== 'probe' && startModeNow !== 'check') {
        ensurePrintCards().then(function (pc) {
          if (pc && typeof pc.openChoiceDiScript === 'function') pc.openChoiceDiScript(choiceDiScriptState(startCfg));
        }).catch(function () {});
      }
    } else if (loadedCustomSort || startWritingStudio) {
      drawStep1();
      gotoStep(2, false);
      if ($('tw-studio-fold')) $('tw-studio-fold').open = true;
      if (loadedCustomSort) {
        announce('Loaded ' + (loadedCustomLabel || 'Concept Sort') + (startFrom === 'alloflow' ? ' from AlloFlow' : '') + ' — review details, then build your offline student file.');
      }
    } else {
      gotoStep(1, false);
    }
    if (startFrom || startLearners.length || startWords.length) {
      showChoiceHandoffBanner(startFrom, startLearners, startWords, '');
    }
    checkHandoff();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
