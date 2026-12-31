// AlloFlow Packets — Standalone Math Direct Instruction (DI) Scripts Module
// Decouples Math Fact Practice & Manipulative Teacher DI Scripts from the 911 KB
// packets-print-cards.js bundle. Strict CSP safe: zero innerHTML, zero inline styles,
// zero eval, zero network calls (connect-src 'none').
(function (root) {
  'use strict';

  var VERSION = '1.0';
  var WS_KEY_NOTICE = 'For the teacher \u2014 keep apart from the student copy';
  var DI_TALLY_KEY = 'Mark one box for each item: + right on the first try, \u2212 missed. Circle the \u2212 when it is right after you go back to it.';
  var DI_TALLY_BOXES = '[ + ]  [ \u2212 ]';
  var DI_TAGLINE = 'A Direct Instruction script: I do, we do, you do. Teach it before students open the file.';
  var DI_HOW_TO = 'Say the lines in quotes. My turn: you show it. Together: you and the student. Your turn: the student alone.';
  var NOTHING_TEXT = 'Add facts or problems first, then open the Teacher script.';

  function escHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function withFamilyLangsOpts(given, opts) {
    var o = opts && typeof opts === 'object' ? Object.assign({}, opts) : {};
    if (!o.homeLanguages && given && Array.isArray(given.homeLanguages) && given.homeLanguages.length) {
      o.homeLanguages = given.homeLanguages.slice();
    }
    return o;
  }

  function buildCustomDiScriptModel(given) {
    var s = given || {};
    var kind = String(s.kind || 'custom_di_script');
    var isCheckMode = s.isCheckMode === true || s.mode === 'probe' || s.mode === 'check' || s.packetMode === 'check';
    var packetTitle = String(s.packetTitle || s.title || 'Practice Packet').replace(/\s+/g, ' ').trim();
    if (isCheckMode) {
      return {
        kind: kind,
        title: 'Teacher script',
        tagline: DI_TAGLINE,
        howTo: '',
        notice: WS_KEY_NOTICE,
        packetTitle: packetTitle,
        subtitle: 'Not used with a Check',
        objective: '',
        longNote: '',
        empty: true,
        emptyMessage: 'Teacher scripts are for Practice mode only. Switch to Practice to model before independent work.',
        estimatedMinutes: 0,
        isCheckMode: true,
        sections: [],
        wordList: [],
        caveats: []
      };
    }
    var rawItems = Array.isArray(s.items) ? s.items : [];
    var items = rawItems.map(function (it, idx) {
      if (typeof it === 'string') return { primary: it.trim(), secondary: '' };
      if (!it || typeof it !== 'object') return null;
      var primary = String(it.primary || it.prompt || it.word || ('Item ' + (idx + 1))).replace(/\s+/g, ' ').trim();
      var secondary = String(it.secondary || it.cue || it.workedExample || '').replace(/\s+/g, ' ').trim();
      var rawHref = typeof it.href === 'string' ? it.href.trim() : '';
      var safeHref = (rawHref && !/\.\./.test(rawHref) && /^[a-z0-9_.-]+\.html(?:#[^\s<>"']*)?$/i.test(rawHref)) ? rawHref : '';
      var hrefLabel = safeHref ? String(it.hrefLabel || 'Open station').replace(/\s+/g, ' ').trim().slice(0, 40) : '';
      if (!primary) return null;
      return safeHref ? { primary: primary, secondary: secondary, href: safeHref, hrefLabel: hrefLabel } : { primary: primary, secondary: secondary };
    }).filter(Boolean);
    var miscList = Array.isArray(s.misconceptions) ? s.misconceptions : [];
    var firstPrimary = items[0] ? items[0].primary : 'Item 1';
    var demoText = String(s.parallelDemo || '').trim();
    var demoSay = String(s.demoSay || s.concreteCue || '').trim();
    var stretchList = Array.isArray(s.stretchItems) ? s.stretchItems.filter(Boolean) : [];
    var checkMin = Math.max(2, Math.min(10, Math.ceil(Math.max(1, items.length) * 0.8)));
    var totalMinutes = Number(s.estimatedMinutes) > 0 ? Number(s.estimatedMinutes) : (3 + checkMin + 2);
    var introTurns = [
      {
        label: 'My turn',
        note: String(s.iDoNote || 'Model a parallel example with different numbers or content so Item 1 stays unspoiled.'),
        lines: [
          demoText ? { cue: 'Parallel model', say: demoText } : { cue: 'Model', say: 'Watch how I work through this step by step.' },
          demoSay ? { cue: 'Think aloud', say: demoSay } : null
        ].filter(Boolean)
      },
      {
        label: 'Together',
        note: String(s.weDoNote || 'Walk through Item 1 together before independent practice.'),
        lines: [
          { cue: 'Together', say: 'Let us do the first one together ("' + firstPrimary + '"). Tell me the first step before we enter an answer.' }
        ]
      }
    ];
    var corrGroups = miscList.length ? miscList.map(function (m) {
      var ifText = Array.isArray(m) ? String(m[0] || '') : String((m && (m.when || m.ifText || m.label)) || 'A student misses an item');
      var fixText = Array.isArray(m) ? String(m[1] || '') : String((m && (m.fix || m.say)) || 'Model the correct step, rebuild together, then retry.');
      return {
        kind: kind,
        label: 'If the student: ' + ifText,
        example: '',
        steps: [
          { step: 'My turn', say: fixText, note: 'Model immediately with clear visual or verbal cues.' },
          { step: 'Together', say: 'Try that step with me right now.', note: 'Guide the student through the exact corrected move.' },
          { step: 'Your turn', say: 'Now try one on your own and explain why it works.', note: 'Confirm independent accuracy before moving on.' }
        ]
      };
    }) : [{
      kind: kind,
      label: 'A missed or hesitant item',
      example: 'Use whichever item the student missed.',
      steps: [
        { step: 'My turn', say: 'My turn. Watch how I check each part carefully.', note: 'Model immediately so errors are not rehearsed.' },
        { step: 'Together', say: 'Let us do this step together.', note: 'Complete one guided trial together.' },
        { step: 'Your turn', say: 'Your turn. Try it on your own now.', note: 'Go back 1 item before retrying independently.' }
      ]
    }];
    var sections = Array.isArray(s.sections) && s.sections.length ? s.sections : [
      {
        id: 'intro_custom',
        title: String(s.introTitle || '1. I Do & We Do \u2014 Model with a parallel example'),
        minutes: 3,
        intent: String(s.objective || 'Model the strategy explicitly with different numbers or content before asking students to try independently.'),
        turns: introTurns,
        teacherDoes: Array.isArray(s.teacherDoes) && s.teacherDoes.length ? s.teacherDoes : ['Keep student eyes on the visual model or rule while thinking aloud.']
      },
      {
        id: 'practice_items',
        title: String(s.itemsTitle || '2. Guided to independent practice tally'),
        minutes: checkMin,
        intent: 'Mark + if accurate on the first try, or \u2212 if guided or retried (adds the item to the Ask-again bar below).',
        turns: [{ label: 'Your turn', note: 'Student completes each item and explains their reasoning.', lines: [{ cue: '', say: String(s.youDoSay || 'Your turn. Work through each item carefully and check your answer.') }] }],
        showTally: items.length > 0,
        tallyKey: DI_TALLY_KEY,
        items: items.slice(0, 60)
      },
      {
        id: 'correction',
        title: '3. Fix a miss right away',
        minutes: 0,
        intent: 'Use the matching watch-for fix below, practice one step together, then return after 1\u20132 items.',
        groups: corrGroups,
        notes: stretchList.length
          ? ['Stretch items (do not pre-teach today; keep fresh for after mastery): ' + stretchList.map(function (st) { return String((st && (st.prompt || st.word || st)) || '').trim(); }).filter(Boolean).join(' | ')]
          : (Array.isArray(s.notes) ? s.notes : [])
      },
      {
        id: 'close',
        title: '4. Check and close',
        minutes: 2,
        intent: '',
        teacherSays: [
          'Ask again any item with a minus sign above before closing.',
          String(s.closeSay || 'Great focus today. Open your practice file to build speed and confidence.')
        ],
        teacherDoes: [String(s.closeDoes || 'Keep any repeated misses for tomorrow\'s warm-up or small-group table.')]
      }
    ];
    return {
      kind: kind,
      title: String(s.scriptTitle || 'Teacher script'),
      tagline: String(s.tagline || DI_TAGLINE),
      howTo: DI_HOW_TO,
      notice: WS_KEY_NOTICE,
      packetTitle: packetTitle,
      subtitle: String(s.subtitle || ((items.length ? (items.length + (items.length === 1 ? ' item' : ' items') + ' \u00b7 ') : '') + 'about ' + totalMinutes + ' min')),
      objective: String(s.objective || ''),
      longNote: String(s.longNote || ''),
      empty: false,
      emptyMessage: '',
      estimatedMinutes: totalMinutes,
      isCheckMode: false,
      l1Note: null,
      followUp: null,
      homeLanguages: Array.isArray(s.homeLanguages) && s.homeLanguages.length ? s.homeLanguages.slice() : null,
      sections: sections,
      wordList: items.map(function (x) { return x.primary; }),
      caveats: Array.isArray(s.caveats) && s.caveats.length ? s.caveats : [
        'For Practice mode guided instruction only. Never hand this script to students during a Check.',
        'Built offline directly from your packet settings.'
      ]
    };
  }

  function buildMathRoutineDiScriptModel(given) {
    var s = given || {};
    var facts = Array.isArray(s.facts) ? s.facts : [];
    var isRehearsal = s.mode === 'rehearsal';
    var items = facts.map(function (f) {
      if (typeof f === 'string') return { primary: f, secondary: '' };
      var expr = String(f.word || f.fact || (f.a != null && f.op && f.b != null ? (f.a + ' ' + f.op + ' ' + f.b) : '')).trim();
      var primary = expr + (f.answer != null ? (' = ' + f.answer) : '');
      var roleTag = f.role === 'new' ? 'New fact (teach first)' : f.role === 'known' ? 'Known fact (interleave)' : '';
      var cue = [roleTag, f.strategy || f.countingLine || ''].filter(Boolean).join(' \u00b7 ');
      return { primary: primary.trim(), secondary: cue };
    }).filter(function (x) { return x.primary; });
    return buildCustomDiScriptModel({
      kind: 'math_routine_di_script',
      isCheckMode: s.mode === 'probe' || s.mode === 'check' || s.isCheckMode === true,
      packetTitle: s.title || 'Math Fact Practice',
      subtitle: items.length + (items.length === 1 ? ' fact' : ' facts') + (isRehearsal ? ' \u00b7 Incremental Rehearsal' : ' \u00b7 Cover, Copy, Compare'),
      objective: isRehearsal
        ? 'Pre-teach new facts explicitly, then fold each new fact into known facts (1 new + 1 known, then 2, then 3) for high-success automaticity.'
        : 'Build accurate, fluent math fact recall using explicit I Do / We Do / You Do strategy modeling and immediate 2-fact delayed return on misses.',
      parallelDemo: String(s.parallelDemo || 'Model a parallel fact from the same family using different numbers (for example, split at 5, bridge to 10, or use a double) before starting Fact 1.'),
      demoSay: 'Name the strategy aloud before giving the answer so students learn how to derive forgotten facts instead of guessing.',
      youDoSay: 'Your turn. Say or write each fact cleanly. If you pause more than 3 seconds, use the strategy.',
      items: items,
      homeLanguages: s.homeLanguages,
      misconceptions: [
        ['Counts all from 1 or guesses wildly', 'Stop and model a derived-fact shortcut (Make 10, Double, Split at 5, or Think Multiplication), say the full fact together, then ask again after 2 facts.'],
        ['Mixes up the operation (adds instead of multiplying)', 'Point directly to the operation sign first: "Name the sign before you compute."'],
        ['Misses the same fact twice in one sitting', 'Flag it for adult-guided concrete practice (base-ten blocks or dot array) rather than repeating timed drills.']
      ],
      closeSay: 'Let us revisit any fact flagged with a minus sign, then open your math fact practice file.',
      closeDoes: 'Keep any fact missed twice for tomorrow\'s small-group warm-up.'
    });
  }

  function buildManipulativeDiScriptModel(given) {
    var s = given || {};
    var hoGuides = (root && root.AlloPacketHandoff && typeof root.AlloPacketHandoff.getDiGuides === 'function')
      ? root.AlloPacketHandoff.getDiGuides()
      : null;
    var act = String(s.activity || 'manip_base_ten');
    var guide = (hoGuides && hoGuides.manip && hoGuides.manip[act]) || {
      name: 'Visual Math Manipulative',
      objective: 'Bridge concrete visual models to equations using explicit CRA (Concrete -> Representational -> Abstract) steps.',
      parallelDemo: 'Model a parallel problem with different numbers on the manipulative workspace before Problem 1.',
      concreteCue: 'Name every trade, equal part, hop, or balanced move aloud.',
      misconceptions: [['Skips the visual model and guesses a number', 'Return to the blocks, bars, or scale and build each quantity before writing the final equation.']]
    };
    var items = (Array.isArray(s.items) ? s.items : []).map(function (it, idx) {
      return {
        primary: String((it && (it.prompt || it.word)) || ('Problem ' + (idx + 1))).trim(),
        secondary: String((it && it.workedExample) || '').trim()
      };
    });
    return buildCustomDiScriptModel({
      kind: 'manipulative_di_script',
      isCheckMode: s.mode === 'probe' || s.mode === 'check' || s.isCheckMode === true,
      packetTitle: s.title || guide.name,
      subtitle: guide.name + ' \u00b7 CRA Direct Instruction \u00b7 ' + items.length + (items.length === 1 ? ' problem' : ' problems'),
      objective: guide.objective,
      parallelDemo: String(s.workedExample || (s.items && s.items[0] && s.items[0].workedExample) || guide.parallelDemo),
      demoSay: guide.concreteCue,
      items: items,
      stretchItems: s.stretchItems,
      homeLanguages: s.homeLanguages,
      misconceptions: guide.misconceptions
    });
  }

  function resolveModel(given) {
    if (!given || typeof given !== 'object') return buildCustomDiScriptModel({});
    if (Array.isArray(given.sections) && given.packetTitle) return given;
    if (given.kind === 'math_routine_di_script' || Array.isArray(given.facts)) return buildMathRoutineDiScriptModel(given);
    if (given.kind === 'manipulative_di_script' || /^manip_/.test(String(given.activity || ''))) return buildManipulativeDiScriptModel(given);
    return buildCustomDiScriptModel(given);
  }

  function diScriptParts(model) {
    var parts = [];
    parts.push({ kind: 'title', text: model.title });
    parts.push({ kind: 'sub', text: model.packetTitle + '  \u00b7  ' + model.subtitle });
    if (model.tagline) parts.push({ kind: 'tagline', text: model.tagline });
    if (model.notice) parts.push({ kind: 'notice', text: model.notice });
    if (model.empty || !(model.wordList && model.wordList.length)) {
      parts.push({ kind: 'empty', text: model.emptyMessage || NOTHING_TEXT });
      return parts;
    }
    if (model.objective) parts.push({ kind: 'objective', text: model.objective });
    if (model.longNote) parts.push({ kind: 'long', text: model.longNote });
    if (model.howTo) parts.push({ kind: 'howto', text: model.howTo });
    (model.sections || []).forEach(function (sec) {
      var inner = [];
      if (sec.intent) inner.push({ kind: 'intent', text: sec.intent });
      (sec.turns || []).forEach(function (turn) {
        if (turn.lines && turn.lines.length) inner.push({ kind: 'turn', label: turn.label, note: turn.note || '', lines: turn.lines });
      });
      if (sec.teacherSays && sec.teacherSays.length) {
        inner.push({ kind: 'turn', label: 'Teacher says', note: '', lines: sec.teacherSays.map(function (l) { return { cue: '', say: l }; }) });
      }
      (sec.groups || []).forEach(function (group) {
        inner.push({ kind: 'group', label: group.label, example: group.example || '', steps: group.steps || [] });
      });
      if (sec.teacherDoes && sec.teacherDoes.length) inner.push({ kind: 'does', lines: sec.teacherDoes });
      if (sec.items && sec.items.length) {
        if (sec.showTally && sec.tallyKey) inner.push({ kind: 'key', text: sec.tallyKey });
        inner.push({ kind: 'items', items: sec.items, tally: !!sec.showTally });
      }
      if (sec.notes && sec.notes.length) inner.push({ kind: 'notes', lines: sec.notes });
      parts.push({ kind: 'section', sectionId: sec.id || '', title: sec.title, minutes: sec.minutes || 0, breakBefore: !!sec.breakBefore, parts: inner });
    });
    if (model.caveats && model.caveats.length) parts.push({ kind: 'caveats', lines: model.caveats });
    return parts;
  }

  function diScriptToText(given) {
    var model = resolveModel(given);
    var out = [];
    diScriptParts(model).forEach(function (part) {
      if (part.kind === 'title') out.push(part.text.toUpperCase());
      else if (part.kind === 'sub' || part.kind === 'tagline' || part.kind === 'notice') out.push(part.text);
      else if (part.kind === 'empty') { out.push(''); out.push(part.text); }
      else if (part.kind === 'objective') { out.push(''); out.push('OBJECTIVE'); out.push(part.text); }
      else if (part.kind === 'long' || part.kind === 'howto') { out.push(''); out.push(part.text); }
      else if (part.kind === 'section') {
        out.push('');
        out.push('----------------------------------------');
        out.push(part.title.toUpperCase() + (part.minutes ? ' (' + part.minutes + ' min)' : ''));
        part.parts.forEach(function (p) {
          if (p.kind === 'intent') out.push(p.text);
          else if (p.kind === 'turn') {
            out.push('  ' + p.label.toUpperCase() + (p.note ? ' (' + p.note + ')' : ''));
            p.lines.forEach(function (l) { out.push('    SAY: ' + (l.cue ? l.cue + ': ' : '') + '"' + l.say + '"'); });
          } else if (p.kind === 'group') {
            out.push('  ' + p.label.toUpperCase());
            if (p.example) out.push('    ' + p.example);
            p.steps.forEach(function (st, si) { out.push('    ' + (si + 1) + '. ' + st.step + ': "' + st.say + '" ' + st.note); });
          } else if (p.kind === 'does') {
            p.lines.forEach(function (l) { out.push('  DO:  ' + l); });
          } else if (p.kind === 'key') {
            out.push('  ' + p.text);
          } else if (p.kind === 'items') {
            p.items.forEach(function (it) {
              var rowTally = p.tally && it.tally !== false;
              out.push('    - ' + it.primary + (it.secondary ? '   ' + it.secondary : '') + (rowTally ? '   ' + DI_TALLY_BOXES : ''));
            });
          } else if (p.kind === 'notes') {
            p.lines.forEach(function (n) { out.push('  * ' + n); });
          }
        });
      } else if (part.kind === 'caveats') {
        out.push('');
        out.push('----------------------------------------');
        out.push('BEFORE YOU TEACH THIS');
        part.lines.forEach(function (c) { out.push('  - ' + c); });
      }
    });
    return out.join('\n');
  }

  function buildDiScriptHtml(given, opts) {
    var model = resolveModel(given);
    var o = withFamilyLangsOpts(given, opts);
    var pageSize = String(o.pageSize || 'letter').toLowerCase() === 'a4' ? 'A4' : 'letter';
    var headParts = [], bodyParts = [];
    var sayLine = function (l) {
      return '<li>' + (l.cue ? '<span class="di-cue">' + escHtml(l.cue) + ':</span> ' : '') + '&ldquo;' + escHtml(l.say) + '&rdquo;</li>';
    };
    var innerHtml = function (p) {
      if (p.kind === 'intent') return '<p class="di-intent">' + escHtml(p.text) + '</p>';
      if (p.kind === 'turn') return '<div class="di-say"><h3>' + escHtml(p.label) + (p.note ? ' <span class="di-turn-note">' + escHtml(p.note) + '</span>' : '') + '</h3><ul>' + p.lines.map(sayLine).join('') + '</ul></div>';
      if (p.kind === 'group') {
        return '<div class="di-group"><h3>' + escHtml(p.label) + '</h3>' + (p.example ? '<p class="di-example">' + escHtml(p.example) + '</p>' : '')
          + '<ol class="di-steps">' + p.steps.map(function (st) {
            return '<li><strong>' + escHtml(st.step) + ':</strong> &ldquo;' + escHtml(st.say) + '&rdquo; <span class="di-step-note">' + escHtml(st.note) + '</span></li>';
          }).join('') + '</ol></div>';
      }
      if (p.kind === 'does') return '<ul class="di-do">' + p.lines.map(function (l) { return '<li>' + escHtml(l) + '</li>'; }).join('') + '</ul>';
      if (p.kind === 'key') return '<p class="di-key">' + escHtml(p.text) + '</p>';
      if (p.kind === 'items') {
        return '<ul class="di-items' + (p.tally ? ' di-rows' : '') + '">' + p.items.map(function (it) {
          var rowTally = p.tally && it.tally !== false;
          return '<li><strong class="di-item-main">' + escHtml(it.primary) + '</strong> <span class="di-item-sub">' + escHtml(it.secondary) + '</span>' + (rowTally ? '<span class="di-tally" aria-hidden="true">[&nbsp;+&nbsp;] [&nbsp;&minus;&nbsp;]</span>' : '') + '</li>';
        }).join('') + '</ul>';
      }
      if (p.kind === 'notes') return p.lines.map(function (n) { return '<p class="di-bridge">' + escHtml(n) + '</p>'; }).join('');
      return '';
    };
    diScriptParts(model).forEach(function (part) {
      if (part.kind === 'title') headParts.push('<h1>' + escHtml(part.text) + '</h1>');
      else if (part.kind === 'sub') headParts.push('<p class="di-sub"><strong>' + escHtml(part.text) + '</strong></p>');
      else if (part.kind === 'tagline') headParts.push('<p class="di-tag">' + escHtml(part.text) + '</p>');
      else if (part.kind === 'notice') headParts.push('<p class="di-note">' + escHtml(part.text) + '</p>');
      else if (part.kind === 'objective') headParts.push('<p class="di-obj"><strong>Objective:</strong> ' + escHtml(part.text) + '</p>');
      else if (part.kind === 'long') headParts.push('<p class="di-long">' + escHtml(part.text) + '</p>');
      else if (part.kind === 'howto') headParts.push('<p class="di-howto">' + escHtml(part.text) + '</p>');
      else if (part.kind === 'empty') bodyParts.push('<p class="di-empty">' + escHtml(part.text) + '</p>');
      else if (part.kind === 'section') {
        var keepTo = -1;
        part.parts.some(function (p, i) { if (p.kind !== 'intent') { keepTo = i; return true; } return false; });
        if (keepTo >= 0 && part.parts[keepTo].kind === 'items') keepTo -= 1;
        var kept = part.parts.slice(0, keepTo + 1).map(innerHtml).join('');
        var rest = part.parts.slice(keepTo + 1).map(innerHtml).join('');
        bodyParts.push('<section class="di-sec' + (part.breakBefore ? ' di-break' : '') + '"><div class="di-keep"><h2>' + escHtml(part.title) + (part.minutes ? ' <span class="di-min">(' + part.minutes + ' min)</span>' : '') + '</h2>' + kept + '</div>' + rest + '</section>');
      } else if (part.kind === 'caveats') {
        bodyParts.push('<footer class="di-foot"><ul>' + part.lines.map(function (c) { return '<li>' + escHtml(c) + '</li>'; }).join('') + '</ul></footer>');
      }
    });
    var familyLangs = o.homeLanguages || (model && model.homeLanguages) || null;
    if (!model.isCheckMode && !model.empty && familyLangs && root && root.AlloPacketHandoff && typeof root.AlloPacketHandoff.buildBilingualFamilyDiCueBlock === 'function') {
      var famBlock = root.AlloPacketHandoff.buildBilingualFamilyDiCueBlock(familyLangs, 'general');
      if (famBlock) bodyParts.push(famBlock);
    }
    if (!model.isCheckMode && !model.empty && model.sections && model.sections.length) {
      bodyParts.push('<div class="di-paper-log" data-di-paper-log="1"><p><strong>Quick session log</strong> &mdash; Date: ____________ &nbsp; Group / code: ________________ &nbsp; Got it (+): ____ / ____</p><p>Ask again next session: ___________________________________________________________</p></div>');
    }
    return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
      + '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; object-src \'none\'; style-src \'unsafe-inline\'; img-src data:; form-action \'none\'; base-uri \'none\'">'
      + '<title>' + escHtml(model.title + ' - ' + model.packetTitle) + '</title><style>'
      + '@page{size:' + pageSize + ';margin:12mm}body{font:10.5pt/1.38 system-ui,-apple-system,"Segoe UI",Arial,sans-serif;color:#111;background:#fff;max-width:740px;margin:0 auto;padding:16px}'
      + '@media print{body{padding:0;max-width:none}}'
      + '.di-head{border-bottom:2px solid #111;padding-bottom:6px;margin-bottom:10px;break-inside:avoid;page-break-inside:avoid}.di-head h1{margin:0 0 2px;font-size:16pt}.di-sub,.di-obj,.di-note,.di-tag,.di-long,.di-howto{margin:3px 0}.di-note{font-size:9.5pt;font-weight:700}.di-howto{font-size:9.5pt}'
      + '.di-sec{border:1px solid #444;border-radius:8px;padding:7px 10px;margin:0 0 9px}.di-keep,.di-group{break-inside:avoid;page-break-inside:avoid}.di-break{break-before:page;page-break-before:always}'
      + '.di-sec h2{margin:0 0 4px;font-size:12pt;break-after:avoid;page-break-after:avoid}.di-min{font-weight:400;font-size:10pt}.di-intent,.di-example{margin:0 0 4px;font-style:italic;break-after:avoid;page-break-after:avoid}'
      + '.di-say{border-left:3px solid #111;padding-left:9px;margin:5px 0;break-inside:avoid;page-break-inside:avoid}.di-say h3,.di-group h3{margin:0 0 2px;font-size:10pt;text-transform:uppercase;letter-spacing:.03em}.di-turn-note,.di-step-note{font-weight:400;text-transform:none;letter-spacing:0;font-style:italic}.di-cue{font-weight:700}'
      + 'ul,ol{margin:3px 0 5px;padding-left:20px}li{margin:1px 0}.di-do{list-style:none;padding-left:0}.di-key{margin:5px 0 2px;font-size:9.5pt}'
      + '.di-items{list-style:none;padding-left:0}.di-items li{display:flex;flex-wrap:wrap;align-items:baseline;gap:2px 8px;padding:3px 0;border-bottom:1px dotted #999;break-inside:avoid;page-break-inside:avoid}'
      + '.di-rows{columns:2;column-gap:22px}.di-item-main{display:inline-block;min-width:64px}.di-item-sub{flex:1 1 150px}.di-tally{margin-left:auto;font-size:9pt;white-space:nowrap}.di-bridge{margin:5px 0 0;padding:5px 8px;border:1px dashed #333;font-weight:600}'
      + '.di-foot{font-size:9pt;margin-top:8px;border-top:1px solid #999;padding-top:6px}.di-paper-log{border:1px solid #444;border-radius:6px;padding:6px 9px;margin:8px 0;font-size:9.5pt}'
      + '@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}}'
      + '@media (forced-colors:active){body,.di-head,.di-sec,.di-say,.di-bridge,.di-foot,.di-paper-log{background:Canvas!important;color:CanvasText!important;border-color:CanvasText!important}}'
      + '</style></head><body><header class="di-head">' + headParts.join('') + '</header><main>' + bodyParts.join('') + '</main></body></html>';
  }

  function create(doc, win) {
    var diView = null, diNodes = {}, diModel = null, diOpener = null, docEscBound = false;
    var diTimerSec = 300, diTimerPresetSec = 300, diTimerHandle = 0, diTimerRunning = false;

    function el(tag, cls, text) {
      var n = doc.createElement(tag);
      if (cls) n.className = cls;
      if (text !== undefined && text !== null) n.textContent = String(text);
      return n;
    }

    function ensureStylesheet() {
      if (!doc || !doc.head) return;
      if (doc.querySelector('link[href*="packets-print-cards.css"]')) return;
      var link = doc.createElement('link');
      link.rel = 'stylesheet';
      link.href = 'packets-print-cards.css';
      doc.head.appendChild(link);
    }

    function formatTimer(sec) {
      var s = Math.max(0, Math.floor(Number(sec) || 0));
      var m = Math.floor(s / 60);
      var rem = s % 60;
      return m + ':' + (rem < 10 ? '0' : '') + rem;
    }

    function syncTimerUi() {
      if (!diNodes || !diNodes.timerReadout) return;
      diNodes.timerReadout.textContent = diTimerSec === 0 ? '0:00 (time)' : formatTimer(diTimerSec);
      diNodes.timerReadout.classList.toggle('is-done', diTimerSec === 0);
      if (diNodes.timerToggle) {
        diNodes.timerToggle.textContent = diTimerRunning ? 'Pause' : 'Start';
        diNodes.timerToggle.setAttribute('aria-pressed', String(diTimerRunning));
      }
    }

    function stopTimer() {
      if (diTimerHandle) {
        try { win.clearInterval(diTimerHandle); } catch (_) {}
        diTimerHandle = 0;
      }
      diTimerRunning = false;
      syncTimerUi();
    }

    function startTimer() {
      if (diTimerRunning) return;
      if (diTimerSec <= 0) diTimerSec = diTimerPresetSec;
      diTimerRunning = true;
      syncTimerUi();
      diTimerHandle = win.setInterval(function () {
        if (!diTimerRunning) return;
        if (diTimerSec > 0) {
          diTimerSec -= 1;
          syncTimerUi();
          if (diTimerSec === 0) {
            stopTimer();
            if (diNodes.status) diNodes.status.textContent = 'Pacing timer reached 0:00. Ready for your closing review.';
          }
        } else {
          stopTimer();
        }
      }, 1000);
    }

    function onDocKeyDown(e) {
      if (e && e.key === 'Escape' && diView && !diView.hidden) close();
    }

    function buildModal() {
      if (diView) return;
      ensureStylesheet();
      diView = el('div', 'pc-view pc-di-view');
      diView.hidden = true;
      diView.setAttribute('role', 'dialog');
      diView.setAttribute('aria-modal', 'true');
      diView.setAttribute('aria-labelledby', 'pc-math-di-title');
      diView.setAttribute('data-math-di-modal', '1');

      var bar = el('div', 'pc-bar no-print');
      var heading = el('h2', 'pc-title', 'Teacher script');
      heading.id = 'pc-math-di-title';
      var actions = el('div', 'pc-actions');

      var printBtn = el('button', 'btn btn-primary', 'Print');
      printBtn.type = 'button';
      printBtn.addEventListener('click', function () {
        if (typeof win.print === 'function') win.print();
      });

      var copyBtn = el('button', 'btn', 'Copy text');
      copyBtn.type = 'button';

      var dlBtn = el('button', 'btn', 'Download HTML');
      dlBtn.type = 'button';

      var timerWrap = el('div', 'pc-di-timer');
      var timerSel = doc.createElement('select');
      timerSel.className = 'pc-di-timer-sel';
      timerSel.setAttribute('aria-label', 'Pacing timer length');
      [[180, '3 min'], [300, '5 min'], [480, '8 min'], [600, '10 min']].forEach(function (pair) {
        var opt = doc.createElement('option');
        opt.value = String(pair[0]);
        opt.textContent = pair[1];
        if (pair[0] === 300) opt.selected = true;
        timerSel.appendChild(opt);
      });
      var timerReadout = el('span', 'pc-di-timer-readout', '5:00');
      timerReadout.setAttribute('role', 'timer');
      var timerToggle = el('button', 'btn btn-small', 'Start');
      timerToggle.type = 'button';
      timerToggle.setAttribute('aria-pressed', 'false');
      var timerReset = el('button', 'btn btn-small', 'Reset');
      timerReset.type = 'button';
      timerSel.addEventListener('change', function () {
        stopTimer();
        diTimerPresetSec = Math.max(60, Number(timerSel.value) || 300);
        diTimerSec = diTimerPresetSec;
        syncTimerUi();
      });
      timerToggle.addEventListener('click', function () {
        if (diTimerRunning) stopTimer();
        else startTimer();
      });
      timerReset.addEventListener('click', function () {
        stopTimer();
        diTimerSec = diTimerPresetSec;
        syncTimerUi();
      });
      timerWrap.appendChild(timerSel);
      timerWrap.appendChild(timerReadout);
      timerWrap.appendChild(timerToggle);
      timerWrap.appendChild(timerReset);

      var closeBtn = el('button', 'btn', 'Close');
      closeBtn.type = 'button';
      closeBtn.addEventListener('click', close);

      actions.appendChild(printBtn);
      actions.appendChild(copyBtn);
      actions.appendChild(dlBtn);
      actions.appendChild(timerWrap);
      actions.appendChild(closeBtn);

      var status = el('p', 'pc-said', '');
      status.setAttribute('role', 'status');
      status.setAttribute('aria-live', 'polite');

      bar.appendChild(heading);
      bar.appendChild(actions);
      bar.appendChild(status);
      var host = el('div', 'pc-sheets');
      diView.appendChild(bar);
      diView.appendChild(host);
      doc.body.appendChild(diView);

      diView.addEventListener('keydown', function (ev) {
        if (!ev || (ev.key !== 'ArrowDown' && ev.key !== 'ArrowUp')) return;
        var rowEl = ev.target && typeof ev.target.closest === 'function' ? ev.target.closest('li[data-di-row]') : null;
        if (!rowEl) return;
        var rows = Array.prototype.slice.call(diView.querySelectorAll('li[data-di-row]')).filter(function (n) {
          return n.querySelector('[data-di-mark="ok"]') && (!diView.querySelector('.pc-di-sheet.is-di-missed-only') || n.classList.contains('is-tally-miss'));
        });
        var curIdx = rows.indexOf(rowEl);
        if (curIdx < 0) return;
        var nextIdx = ev.key === 'ArrowDown' ? curIdx + 1 : curIdx - 1;
        if (nextIdx >= 0 && nextIdx < rows.length) {
          var onMiss = !!(ev.target && ev.target.closest('[data-di-mark="miss"]'));
          var nextBtn = rows[nextIdx].querySelector(onMiss ? '[data-di-mark="miss"]' : '[data-di-mark="ok"]') || rows[nextIdx].querySelector('[data-di-mark="ok"]');
          if (nextBtn && typeof nextBtn.focus === 'function') { ev.preventDefault(); nextBtn.focus(); }
        }
      });

      copyBtn.addEventListener('click', function () {
        if (!diModel) return;
        var plain = diScriptToText(diModel);
        var doneOk = function () { status.textContent = 'Copied the Teacher script.'; };
        var doneFail = function () { status.textContent = 'Copy unavailable in this browser; use Print or Download HTML.'; };
        try {
          if (win.navigator && win.navigator.clipboard && typeof win.navigator.clipboard.writeText === 'function') {
            var p = win.navigator.clipboard.writeText(plain);
            if (p && typeof p.then === 'function') { p.then(doneOk, doneFail); return; }
          }
        } catch (_) {}
        doneFail();
      });

      dlBtn.addEventListener('click', function () {
        if (!diModel) return;
        try {
          var html = buildDiScriptHtml(diModel, { pageSize: 'letter' });
          var blob = new win.Blob([html], { type: 'text/html;charset=utf-8' });
          var url = win.URL.createObjectURL(blob);
          var a = doc.createElement('a');
          a.href = url;
          var baseSlug = String(diModel.packetTitle || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'math-practice';
          a.download = baseSlug + '-teacher-script.html';
          a.hidden = true;
          doc.body.appendChild(a);
          a.click();
          if (a.parentNode) a.parentNode.removeChild(a);
          win.setTimeout(function () { try { win.URL.revokeObjectURL(url); } catch (_) {} }, 10000);
          status.textContent = 'Downloaded the Teacher script (.html).';
        } catch (_) {
          status.textContent = 'Download unavailable in this browser; use Print.';
        }
      });

      diNodes = { heading: heading, status: status, host: host, timerReadout: timerReadout, timerToggle: timerToggle, timerSel: timerSel };
    }

    function drawScript(given) {
      diModel = resolveModel(given);
      var missedOrder = [];
      var missedByRow = Object.create(null);
      var okByRow = Object.create(null);
      var rowControls = [];
      var filterMissedOnly = false;
      var lastJumpIdx = -1;
      var sheet = el('article', 'pc-di-sheet');
      var missedBar = el('div', 'pc-di-missed-bar no-print');
      missedBar.setAttribute('data-di-missed-bar', '1');
      missedBar.setAttribute('role', 'status');
      missedBar.setAttribute('aria-live', 'polite');
      missedBar.hidden = true;

      function updateMissedBar() {
        var unique = [];
        var seen = Object.create(null);
        missedOrder.forEach(function (rid) {
          var lbl = missedByRow[rid];
          if (lbl && !seen[lbl]) { seen[lbl] = true; unique.push(lbl); }
        });
        var okCount = Object.keys(okByRow).length;
        if (!unique.length) filterMissedOnly = false;
        sheet.classList.toggle('is-di-missed-only', filterMissedOnly && unique.length > 0);
        missedBar.textContent = '';
        if (!unique.length && !okCount) { missedBar.hidden = true; return; }
        missedBar.hidden = false;
        var sumPill = el('span', 'pc-di-tally-summary', 'Got it: ' + okCount + ' \u00b7 Ask again: ' + unique.length);
        sumPill.setAttribute('data-di-tally-summary', '1');
        missedBar.appendChild(sumPill);
        if (unique.length) {
          missedBar.appendChild(doc.createTextNode(' '));
          missedBar.appendChild(el('strong', '', 'Ask again before closing (' + unique.length + '): '));
          missedBar.appendChild(el('span', 'pc-di-missed-words', unique.join(', ')));
          var filterBtn = el('button', 'btn btn-small', filterMissedOnly ? 'Show all' : ('Show missed only (' + unique.length + ')'));
          filterBtn.type = 'button';
          filterBtn.setAttribute('data-di-filter-missed', '1');
          filterBtn.setAttribute('aria-pressed', String(filterMissedOnly));
          filterBtn.addEventListener('click', function () { filterMissedOnly = !filterMissedOnly; updateMissedBar(); });
          missedBar.appendChild(doc.createTextNode(' '));
          missedBar.appendChild(filterBtn);

          var jumpBtn = el('button', 'btn btn-small', 'Jump to missed');
          jumpBtn.type = 'button';
          jumpBtn.setAttribute('data-di-jump-missed', '1');
          jumpBtn.addEventListener('click', function () {
            var indices = [];
            for (var ri = 0; ri < rowControls.length; ri++) {
              if (rowControls[ri].li.classList.contains('is-tally-miss')) indices.push(ri);
            }
            if (!indices.length) return;
            var nextIdx = indices.filter(function (i) { return i > lastJumpIdx; })[0];
            if (nextIdx == null) nextIdx = indices[0];
            lastJumpIdx = nextIdx;
            var target = rowControls[nextIdx];
            if (target && target.missBtn && typeof target.missBtn.focus === 'function') target.missBtn.focus();
          });
          missedBar.appendChild(doc.createTextNode(' '));
          missedBar.appendChild(jumpBtn);

          var mathFacts = unique.map(function (u) {
            return String(u || '').replace(/\s*=\s*-?\d+(?:\.\d+)?\s*$/, '').trim();
          }).filter(function (u) {
            return /^\d{1,3}\s*[+\-\u2212\u00D7xX*\u00F7/]\s*\d{1,3}$/.test(u);
          }).slice(0, 12);
          if (mathFacts.length) {
            var mDrill = el('a', 'btn btn-small', 'Rehearse missed facts');
            mDrill.setAttribute('data-di-followup-drill', 'math');
            mDrill.href = 'packets-math-practice.html#rehearse=' + encodeURIComponent(mathFacts.join(',')) + '&script=1';
            mDrill.target = '_blank';
            mDrill.rel = 'noopener';
            missedBar.appendChild(doc.createTextNode(' '));
            missedBar.appendChild(mDrill);

            var mLive = el('a', 'btn btn-small', 'Teach live on screen');
            mLive.setAttribute('data-di-teach-live', 'math');
            mLive.href = 'packets-math-teach.html#rehearse=' + encodeURIComponent(mathFacts.slice(0, 8).join(','));
            mLive.target = '_blank';
            mLive.rel = 'noopener';
            missedBar.appendChild(doc.createTextNode(' '));
            missedBar.appendChild(mLive);
          }
        }
      }

      var header = el('header', 'pc-di-head');
      sheet.appendChild(header);
      sheet.appendChild(missedBar);

      var rowCounter = 0;
      diScriptParts(diModel).forEach(function (part) {
        if (part.kind === 'title') header.appendChild(el('h3', 'pc-di-h1', part.text));
        else if (part.kind === 'sub') header.appendChild(el('p', 'pc-di-sub', part.text));
        else if (part.kind === 'tagline') header.appendChild(el('p', 'pc-di-tag', part.text));
        else if (part.kind === 'notice') header.appendChild(el('p', 'pc-di-note', part.text));
        else if (part.kind === 'objective') {
          var op = el('p', 'pc-di-obj');
          op.appendChild(el('strong', '', 'Objective: '));
          op.appendChild(doc.createTextNode(part.text));
          header.appendChild(op);
        } else if (part.kind === 'howto') header.appendChild(el('p', 'pc-di-howto', part.text));
        else if (part.kind === 'empty') sheet.appendChild(el('p', 'pc-di-empty', part.text));
        else if (part.kind === 'section') {
          var sec = el('section', 'pc-di-sec');
          sec.appendChild(el('h4', 'pc-di-sec-title', part.title + (part.minutes ? (' (' + part.minutes + ' min)') : '')));
          part.parts.forEach(function (p) {
            if (p.kind === 'intent') sec.appendChild(el('p', 'pc-di-intent', p.text));
            else if (p.kind === 'turn') {
              var box = el('div', 'pc-di-say');
              box.appendChild(el('h5', '', p.label + (p.note ? (' \u2014 ' + p.note) : '')));
              var ul = el('ul', '');
              p.lines.forEach(function (l) {
                var li = el('li', '');
                if (l.cue) li.appendChild(el('strong', 'pc-di-cue', l.cue + ': '));
                li.appendChild(doc.createTextNode('\u201C' + l.say + '\u201D'));
                ul.appendChild(li);
              });
              box.appendChild(ul);
              sec.appendChild(box);
            } else if (p.kind === 'group') {
              var gBox = el('div', 'pc-di-group');
              gBox.appendChild(el('h5', '', p.label));
              var ol = el('ol', 'pc-di-steps');
              p.steps.forEach(function (st) {
                var li = el('li', '');
                li.appendChild(el('strong', '', st.step + ': '));
                li.appendChild(doc.createTextNode('\u201C' + st.say + '\u201D '));
                if (st.note) li.appendChild(el('span', 'pc-di-step-note', st.note));
                ol.appendChild(li);
              });
              gBox.appendChild(ol);
              sec.appendChild(gBox);
            } else if (p.kind === 'does') {
              var dl = el('ul', 'pc-di-do');
              p.lines.forEach(function (l) { dl.appendChild(el('li', '', l)); });
              sec.appendChild(dl);
            } else if (p.kind === 'key') {
              sec.appendChild(el('p', 'pc-di-key', p.text));
            } else if (p.kind === 'items') {
              var list = el('ul', 'pc-di-items' + (p.tally ? ' pc-di-rows' : ''));
              p.items.forEach(function (it) {
                rowCounter += 1;
                var rid = 'mdi_' + rowCounter;
                var li = el('li', '');
                li.setAttribute('data-di-row', rid);
                li.appendChild(el('strong', 'pc-di-item-main', it.primary));
                if (it.secondary) li.appendChild(el('span', 'pc-di-item-sub', it.secondary));
                if (p.tally && it.tally !== false) {
                  var controls = el('span', 'pc-di-tally-controls no-print');
                  var okBtn = el('button', 'pc-di-mark-btn', '+');
                  okBtn.type = 'button';
                  okBtn.setAttribute('data-di-mark', 'ok');
                  okBtn.setAttribute('aria-pressed', 'false');
                  okBtn.setAttribute('aria-label', 'Got it: ' + it.primary);
                  var missBtn = el('button', 'pc-di-mark-btn', '\u2212');
                  missBtn.type = 'button';
                  missBtn.setAttribute('data-di-mark', 'miss');
                  missBtn.setAttribute('aria-pressed', 'false');
                  missBtn.setAttribute('aria-label', 'Ask again: ' + it.primary);
                  okBtn.addEventListener('click', function () {
                    var on = okBtn.getAttribute('aria-pressed') !== 'true';
                    okBtn.setAttribute('aria-pressed', String(on));
                    missBtn.setAttribute('aria-pressed', 'false');
                    li.classList.toggle('is-tally-ok', on);
                    li.classList.remove('is-tally-miss');
                    if (on) okByRow[rid] = it.primary; else delete okByRow[rid];
                    delete missedByRow[rid];
                    updateMissedBar();
                  });
                  missBtn.addEventListener('click', function () {
                    var on = missBtn.getAttribute('aria-pressed') !== 'true';
                    missBtn.setAttribute('aria-pressed', String(on));
                    okBtn.setAttribute('aria-pressed', 'false');
                    li.classList.toggle('is-tally-miss', on);
                    li.classList.remove('is-tally-ok');
                    delete okByRow[rid];
                    if (on) {
                      missedByRow[rid] = it.primary;
                      if (missedOrder.indexOf(rid) < 0) missedOrder.push(rid);
                    } else {
                      delete missedByRow[rid];
                    }
                    updateMissedBar();
                  });
                  controls.appendChild(okBtn);
                  controls.appendChild(missBtn);
                  li.appendChild(controls);
                  rowControls.push({ li: li, okBtn: okBtn, missBtn: missBtn });
                }
                list.appendChild(li);
              });
              sec.appendChild(list);
            } else if (p.kind === 'notes') {
              p.lines.forEach(function (n) { sec.appendChild(el('p', 'pc-di-bridge', n)); });
            }
          });
          sheet.appendChild(sec);
        } else if (part.kind === 'caveats') {
          var foot = el('footer', 'pc-di-foot');
          var ful = el('ul', '');
          part.lines.forEach(function (c) { ful.appendChild(el('li', '', c)); });
          foot.appendChild(ful);
          sheet.appendChild(foot);
        }
      });

      diNodes.heading.textContent = diModel.title + ' \u2014 ' + diModel.packetTitle;
      diNodes.host.textContent = '';
      diNodes.host.appendChild(sheet);
      diNodes.status.textContent = diModel.empty ? (diModel.emptyMessage || '') : (diModel.subtitle || '');
    }

    function openDirectInstructionScript(given) {
      buildModal();
      diOpener = doc.activeElement;
      stopTimer();
      diTimerSec = diTimerPresetSec;
      syncTimerUi();
      drawScript(given);
      diView.hidden = false;
      doc.body.classList.add('pc-on');
      if (!docEscBound) {
        doc.addEventListener('keydown', onDocKeyDown);
        docEscBound = true;
      }
      var closeBtn = diView.querySelector('.pc-actions button:last-child');
      if (closeBtn && typeof closeBtn.focus === 'function') closeBtn.focus();
    }

    function close() {
      if (!diView || diView.hidden) return;
      stopTimer();
      diView.hidden = true;
      if (docEscBound) {
        doc.removeEventListener('keydown', onDocKeyDown);
        docEscBound = false;
      }
      doc.body.classList.remove('pc-on');
      if (diOpener && typeof diOpener.focus === 'function' && doc.contains(diOpener)) diOpener.focus();
    }

    function openMathRoutineDiScript(given) {
      openDirectInstructionScript(Object.assign({}, given || {}, { kind: 'math_routine_di_script' }));
    }

    function openManipulativeDiScript(given) {
      openDirectInstructionScript(Object.assign({}, given || {}, { kind: 'manipulative_di_script' }));
    }

    function openCustomDiScript(given) {
      var st = (given && Array.isArray(given.sections) && given.packetTitle)
        ? given
        : Object.assign({}, given || {}, { kind: 'custom_di_script' });
      openDirectInstructionScript(st);
    }

    function wireMathRoutineDiScript(button, getState) {
      if (!button || typeof getState !== 'function') return false;
      button.hidden = false;
      button.addEventListener('click', function () { openMathRoutineDiScript(getState()); });
      return true;
    }

    function wireManipulativeDiScript(button, getState) {
      if (!button || typeof getState !== 'function') return false;
      button.hidden = false;
      button.addEventListener('click', function () { openManipulativeDiScript(getState()); });
      return true;
    }

    if (win && typeof win.addEventListener === 'function') {
      win.addEventListener('pagehide', stopTimer);
    }

    return {
      openDirectInstructionScript: openDirectInstructionScript,
      closeDirectInstructionScript: close,
      close: close,
      openMathRoutineDiScript: openMathRoutineDiScript,
      openManipulativeDiScript: openManipulativeDiScript,
      openCustomDiScript: openCustomDiScript,
      wireMathRoutineDiScript: wireMathRoutineDiScript,
      wireManipulativeDiScript: wireManipulativeDiScript,
      diScriptView: function () { return diView; }
    };
  }

  var api = (root && root.document) ? create(root.document, root) : {};
  api.VERSION = VERSION;
  api.DI_TAGLINE = DI_TAGLINE;
  api.DI_HOW_TO = DI_HOW_TO;
  api.DI_TALLY_KEY = DI_TALLY_KEY;
  api.WS_KEY_NOTICE = WS_KEY_NOTICE;
  api.create = create;
  api.buildCustomDiScriptModel = buildCustomDiScriptModel;
  api.buildMathRoutineDiScriptModel = buildMathRoutineDiScriptModel;
  api.buildManipulativeDiScriptModel = buildManipulativeDiScriptModel;
  api.diScriptParts = diScriptParts;
  api.diScriptToText = diScriptToText;
  api.customDiScriptToText = diScriptToText;
  api.mathRoutineDiScriptToText = function (given) { return diScriptToText(buildMathRoutineDiScriptModel(given)); };
  api.manipulativeDiScriptToText = function (given) { return diScriptToText(buildManipulativeDiScriptModel(given)); };
  api.buildDiScriptHtml = buildDiScriptHtml;
  api.buildCustomDiScriptHtml = buildDiScriptHtml;
  api.buildMathRoutineDiScriptHtml = function (given, opts) { return buildDiScriptHtml(buildMathRoutineDiScriptModel(given), withFamilyLangsOpts(given, opts)); };
  api.buildManipulativeDiScriptHtml = function (given, opts) { return buildDiScriptHtml(buildManipulativeDiScriptModel(given), withFamilyLangsOpts(given, opts)); };

  if (root) root.AlloPacketMathDiScripts = api;
  if (typeof module === 'object' && module && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
