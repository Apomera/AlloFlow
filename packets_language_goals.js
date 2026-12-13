/* AlloFlow Packets — Co-Taught Language Goals & Scaffold-Independence Tracker
 * Browser-local, zero-network, pure-DOM UMD module.
 * Supports paired multilingual language goals (Reading, Writing, Listening, Speaking)
 * and 3-level scaffold-independence check-ins in Add up results (packets-results.html).
 * Classroom instructional observations only — not a standardized ELP or WIDA score.
 */
(function (root, factory) {
  'use strict';
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.AlloPacketLanguageGoals = api;
})(typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : this, function () {
  'use strict';

  var DOMAINS = ['Reading', 'Writing', 'Listening', 'Speaking'];
  var KEY_USES = ['Explain', 'Argue', 'Inform', 'Narrate', 'General Academic'];
  var LEVELS = [
    { value: 1, short: '1 - Heavy support', label: '1 - With heavy support (bilingual + frame / teacher model)' },
    { value: 2, short: '2 - Light scaffold', label: '2 - With light scaffold (sentence starter or word bank)' },
    { value: 3, short: '3 - Independent', label: '3 - Independent (met language goal on their own)' }
  ];
  var STARTER_TEMPLATES = [
    {
      label: 'Explain a reading clue (Writing / Explain)',
      domain: 'Writing',
      keyUse: 'Explain',
      goal: 'Use causal connectors (because, since, as a result) in 1-2 sentences to explain which context clue supports a word choice.'
    },
    {
      label: 'Justify an answer orally (Speaking / Argue)',
      domain: 'Speaking',
      keyUse: 'Argue',
      goal: 'State a claim and support it with one piece of evidence from the text or math model during partner or group discussion.'
    },
    {
      label: 'Use academic vocabulary in context (Reading / Inform)',
      domain: 'Reading',
      keyUse: 'Inform',
      goal: 'Identify and apply target unit vocabulary accurately when reading a short grade-level passage.'
    },
    {
      label: 'Follow multi-step academic directions (Listening / General Academic)',
      domain: 'Listening',
      keyUse: 'General Academic',
      goal: 'Listen to multi-step academic directions and paraphrase the next step using sequence words (first, next, then).'
    }
  ];
  var MAX_GOALS = 400;
  var MAX_CHECKS = 2000;
  var DISCLAIMER = 'Teacher-logged classroom observations for co-taught instructional planning. Not a standardized ELP or WIDA score. Use student code names only.';

  function cleanText(value, maxLen) {
    var s = value == null ? '' : String(value);
    s = s.replace(/[\r\n\t]+/g, ' ').replace(/\s+/g, ' ').trim();
    return maxLen && s.length > maxLen ? s.slice(0, maxLen) : s;
  }

  function cleanDay(value) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(cleanText(value, 16));
    if (!m) return '';
    var y = Number(m[1]), mo = Number(m[2]), da = Number(m[3]);
    var d = new Date(Date.UTC(y, mo - 1, da));
    return d.getUTCFullYear() === y && d.getUTCMonth() === mo - 1 && d.getUTCDate() === da && y >= 2000 && y <= 2100 ? m[0] : '';
  }

  function cleanDomain(value) {
    var v = cleanText(value, 32).toLowerCase();
    for (var i = 0; i < DOMAINS.length; i++) {
      if (DOMAINS[i].toLowerCase() === v) return DOMAINS[i];
    }
    return 'Writing';
  }

  function cleanKeyUse(value) {
    var v = cleanText(value, 40).toLowerCase();
    for (var i = 0; i < KEY_USES.length; i++) {
      if (KEY_USES[i].toLowerCase() === v) return KEY_USES[i];
    }
    return 'General Academic';
  }

  function cleanLevel(value) {
    var n = Number(value);
    if (n === 1 || n === 2 || n === 3) return n;
    return null;
  }

  function levelInfo(level) {
    var n = cleanLevel(level);
    for (var i = 0; i < LEVELS.length; i++) {
      if (LEVELS[i].value === n) return LEVELS[i];
    }
    return null;
  }

  function cleanId(value, prefix, fallbackIndex) {
    var raw = cleanText(value, 64).replace(/[^a-zA-Z0-9_-]/g, '');
    return raw || (prefix + '-' + String(fallbackIndex || 1));
  }

  function cleanLanguageGoals(list) {
    if (!Array.isArray(list)) return [];
    var out = [];
    var seen = Object.create(null);
    for (var i = 0; i < list.length && out.length < MAX_GOALS; i++) {
      var row = list[i];
      if (!row || typeof row !== 'object') continue;
      var learner = cleanText(row.learner, 80);
      var goal = cleanText(row.goal, 280);
      if (!learner || !goal) continue;
      var id = cleanId(row.id, 'lg', i + 1);
      if (seen[id]) continue;
      seen[id] = true;
      var item = {
        id: id,
        learner: learner,
        learnerLabel: cleanText(row.learnerLabel, 80) || learner,
        domain: cleanDomain(row.domain),
        keyUse: cleanKeyUse(row.keyUse),
        goal: goal
      };
      var td = cleanDay(row.targetDate);
      if (td) item.targetDate = td;
      out.push(item);
    }
    return out;
  }

  function cleanLanguageChecks(list, validGoalIds) {
    if (!Array.isArray(list)) return [];
    var out = [];
    var seen = Object.create(null);
    for (var i = 0; i < list.length && out.length < MAX_CHECKS; i++) {
      var row = list[i];
      if (!row || typeof row !== 'object') continue;
      var goalId = cleanId(row.goalId, '', 0);
      var learner = cleanText(row.learner, 80);
      var date = cleanDay(row.date);
      var level = cleanLevel(row.level);
      if (!goalId || !learner || !date || level === null) continue;
      if (validGoalIds && !validGoalIds[goalId]) continue;
      var id = cleanId(row.id, 'lgc', i + 1);
      if (seen[id]) continue;
      seen[id] = true;
      var item = {
        id: id,
        goalId: goalId,
        learner: learner,
        date: date,
        level: level
      };
      var scaffold = cleanText(row.scaffold, 120);
      var note = cleanText(row.note, 220);
      if (scaffold) item.scaffold = scaffold;
      if (note) item.note = note;
      out.push(item);
    }
    return out;
  }

  function summarizeLanguageGoals(goals, checks) {
    var gList = cleanLanguageGoals(goals);
    var idMap = Object.create(null);
    gList.forEach(function (g) { idMap[g.id] = g; });
    var cList = cleanLanguageChecks(checks, idMap);
    var byGoal = Object.create(null);
    cList.forEach(function (c) {
      if (!byGoal[c.goalId]) byGoal[c.goalId] = [];
      byGoal[c.goalId].push(c);
    });
    var rows = gList.map(function (g) {
      var entries = (byGoal[g.id] || []).slice().sort(function (a, b) {
        if (a.date !== b.date) return a.date < b.date ? -1 : 1;
        return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
      });
      var first = entries.length ? entries[0] : null;
      var latest = entries.length ? entries[entries.length - 1] : null;
      return {
        goal: g,
        checks: entries,
        count: entries.length,
        firstLevel: first ? first.level : null,
        latestLevel: latest ? latest.level : null,
        delta: first && latest ? latest.level - first.level : null,
        reachedIndependent: entries.some(function (e) { return e.level === 3; }),
        latestDate: latest ? latest.date : '',
        latestScaffold: latest && latest.scaffold ? latest.scaffold : '',
        latestNote: latest && latest.note ? latest.note : ''
      };
    });
    var byDomain = Object.create(null);
    DOMAINS.forEach(function (d) { byDomain[d] = { goals: 0, checks: 0, independent: 0 }; });
    rows.forEach(function (r) {
      var bucket = byDomain[r.goal.domain];
      if (!bucket) return;
      bucket.goals += 1;
      bucket.checks += r.count;
      if (r.reachedIndependent) bucket.independent += 1;
    });
    return { rows: rows, totalGoals: rows.length, totalChecks: cList.length, byDomain: byDomain };
  }

  function csvCell(value) {
    var s = value == null ? '' : String(value);
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
    if (/[",\r\n]/.test(s)) s = '"' + s.replace(/"/g, '""') + '"';
    return s;
  }

  function buildLanguageGoalsCsv(goals, checks) {
    var summary = summarizeLanguageGoals(goals, checks);
    var header = [
      'student_code', 'domain', 'key_use', 'language_goal', 'target_date',
      'check_ins', 'first_level', 'latest_level', 'level_change',
      'reached_independent', 'latest_date', 'latest_scaffold', 'latest_note'
    ];
    var lines = [header.join(',')];
    summary.rows.forEach(function (r) {
      var firstInfo = levelInfo(r.firstLevel);
      var latestInfo = levelInfo(r.latestLevel);
      var cols = [
        r.goal.learnerLabel || r.goal.learner,
        r.goal.domain,
        r.goal.keyUse,
        r.goal.goal,
        r.goal.targetDate || '',
        String(r.count),
        firstInfo ? firstInfo.short : '',
        latestInfo ? latestInfo.short : '',
        r.delta === null ? '' : (r.delta > 0 ? '+' + r.delta : String(r.delta)),
        r.reachedIndependent ? 'Yes' : (r.count ? 'Not yet' : ''),
        r.latestDate,
        r.latestScaffold,
        r.latestNote
      ];
      lines.push(cols.map(csvCell).join(','));
    });
    return lines.join('\r\n') + '\r\n';
  }

  function makeId(prefix) {
    return prefix + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7);
  }

  function renderPanel(host, opts) {
    if (!host || !host.ownerDocument) return;
    opts = opts || {};
    var doc = host.ownerDocument;
    var learners = Array.isArray(opts.learners) ? opts.learners : [];
    var goals = Array.isArray(opts.goals) ? opts.goals : [];
    var checks = Array.isArray(opts.checks) ? opts.checks : [];
    var todayStr = cleanDay(opts.today) || new Date().toISOString().slice(0, 10);
    var onChange = typeof opts.onChange === 'function' ? opts.onChange : function () {};
    var onExportCsv = typeof opts.onExportCsv === 'function' ? opts.onExportCsv : null;
    var say = typeof opts.say === 'function' ? opts.say : function () {};

    var el = function (tag, cls, txt) {
      var node = doc.createElement(tag);
      if (cls) node.className = cls;
      if (txt !== undefined && txt !== null) node.textContent = String(txt);
      return node;
    };

    host.textContent = '';
    host.appendChild(el('p', 'hint', DISCLAIMER));

    // --- 1. Add Language Goal form ---
    var addWrap = el('div', 'lg-form-card');
    addWrap.appendChild(el('h4', '', 'Add a language goal'));

    var tplRow = el('div', 'field');
    var tplLabel = el('label', '', 'Starter template (optional)');
    tplLabel.setAttribute('for', 'lg-template');
    var tplSel = el('select', '');
    tplSel.id = 'lg-template';
    var blankOpt = el('option', '', 'Choose a co-taught template or type your own...');
    blankOpt.value = '';
    tplSel.appendChild(blankOpt);
    STARTER_TEMPLATES.forEach(function (t, idx) {
      var o = el('option', '', t.label);
      o.value = String(idx);
      tplSel.appendChild(o);
    });
    tplRow.appendChild(tplLabel);
    tplRow.appendChild(tplSel);
    addWrap.appendChild(tplRow);

    var row1 = el('div', 'manual-merge-row');

    var stuField = el('div', 'field');
    var stuLabel = el('label', '', 'Student code');
    stuLabel.setAttribute('for', 'lg-student');
    var stuSel = el('select', '');
    stuSel.id = 'lg-student';
    if (learners.length > 1) {
      var allOpt = el('option', '', 'All loaded students (' + learners.length + ')');
      allOpt.value = '__ALL__';
      stuSel.appendChild(allOpt);
    }
    learners.forEach(function (l) {
      var o = el('option', '', l.label || l.key);
      o.value = l.key;
      stuSel.appendChild(o);
    });
    if (!learners.length) {
      var noneOpt = el('option', '', 'Load student results first');
      noneOpt.value = '';
      stuSel.appendChild(noneOpt);
    }
    stuField.appendChild(stuLabel);
    stuField.appendChild(stuSel);
    row1.appendChild(stuField);

    var domField = el('div', 'field');
    var domLabel = el('label', '', 'Language domain');
    domLabel.setAttribute('for', 'lg-domain');
    var domSel = el('select', '');
    domSel.id = 'lg-domain';
    DOMAINS.forEach(function (d) {
      var o = el('option', '', d);
      o.value = d;
      domSel.appendChild(o);
    });
    domField.appendChild(domLabel);
    domField.appendChild(domSel);
    row1.appendChild(domField);

    var useField = el('div', 'field');
    var useLabel = el('label', '', 'Key language use');
    useLabel.setAttribute('for', 'lg-key-use');
    var useSel = el('select', '');
    useSel.id = 'lg-key-use';
    KEY_USES.forEach(function (u) {
      var o = el('option', '', u);
      o.value = u;
      useSel.appendChild(o);
    });
    useField.appendChild(useLabel);
    useField.appendChild(useSel);
    row1.appendChild(useField);

    var dateField = el('div', 'field');
    var dateLabel = el('label', '', 'Target date (optional)');
    dateLabel.setAttribute('for', 'lg-target-date');
    var dateInput = el('input', '');
    dateInput.id = 'lg-target-date';
    dateInput.type = 'date';
    dateField.appendChild(dateLabel);
    dateField.appendChild(dateInput);
    row1.appendChild(dateField);

    addWrap.appendChild(row1);

    var goalField = el('div', 'field');
    var goalLabel = el('label', '', 'Language goal statement');
    goalLabel.setAttribute('for', 'lg-goal-text');
    var goalInput = el('input', '');
    goalInput.id = 'lg-goal-text';
    goalInput.type = 'text';
    goalInput.maxLength = 280;
    goalInput.placeholder = 'Example: Use causal connectors (because, as a result) to explain a reading clue.';
    goalField.appendChild(goalLabel);
    goalField.appendChild(goalInput);
    addWrap.appendChild(goalField);

    tplSel.addEventListener('change', function () {
      var idx = Number(tplSel.value);
      if (tplSel.value === '' || !STARTER_TEMPLATES[idx]) return;
      domSel.value = STARTER_TEMPLATES[idx].domain;
      useSel.value = STARTER_TEMPLATES[idx].keyUse;
      goalInput.value = STARTER_TEMPLATES[idx].goal;
    });

    var addBtn = el('button', 'btn btn-small btn-primary', 'Add language goal');
    addBtn.type = 'button';
    addBtn.id = 'lg-add-btn';
    addBtn.disabled = !learners.length;
    addBtn.addEventListener('click', function () {
      var textVal = cleanText(goalInput.value, 280);
      if (!textVal) {
        say('Type a language goal statement first.');
        goalInput.focus();
        return;
      }
      var targets = stuSel.value === '__ALL__'
        ? learners
        : learners.filter(function (l) { return l.key === stuSel.value; });
      if (!targets.length) return;
      var added = 0;
      targets.forEach(function (t) {
        if (goals.length >= MAX_GOALS) return;
        var entry = {
          id: makeId('lg'),
          learner: t.key,
          learnerLabel: t.label || t.key,
          domain: cleanDomain(domSel.value),
          keyUse: cleanKeyUse(useSel.value),
          goal: textVal
        };
        var td = cleanDay(dateInput.value);
        if (td) entry.targetDate = td;
        goals.push(entry);
        added++;
      });
      if (added) {
        goalInput.value = '';
        tplSel.value = '';
        say('Added ' + added + ' language ' + (added === 1 ? 'goal.' : 'goals.'));
        onChange();
      }
    });
    addWrap.appendChild(addBtn);
    host.appendChild(addWrap);

    // --- 2. Log Check-In form (shown when at least one goal exists) ---
    if (goals.length) {
      var chkWrap = el('div', 'lg-form-card');
      chkWrap.appendChild(el('h4', '', 'Log a language check-in'));

      var chkRow = el('div', 'manual-merge-row');

      var gPickField = el('div', 'field');
      var gPickLabel = el('label', '', 'Student & goal');
      gPickLabel.setAttribute('for', 'lg-check-goal');
      var gPickSel = el('select', '');
      gPickSel.id = 'lg-check-goal';
      goals.forEach(function (g) {
        var shortGoal = g.goal.length > 52 ? g.goal.slice(0, 49) + '...' : g.goal;
        var o = el('option', '', (g.learnerLabel || g.learner) + ' - ' + g.domain + ': ' + shortGoal);
        o.value = g.id;
        gPickSel.appendChild(o);
      });
      gPickField.appendChild(gPickLabel);
      gPickField.appendChild(gPickSel);
      chkRow.appendChild(gPickField);

      var cDateField = el('div', 'field');
      var cDateLabel = el('label', '', 'Date');
      cDateLabel.setAttribute('for', 'lg-check-date');
      var cDateInput = el('input', '');
      cDateInput.id = 'lg-check-date';
      cDateInput.type = 'date';
      cDateInput.value = todayStr;
      cDateField.appendChild(cDateLabel);
      cDateField.appendChild(cDateInput);
      chkRow.appendChild(cDateField);

      var lvlField = el('div', 'field');
      var lvlLabel = el('label', '', 'Scaffold independence');
      lvlLabel.setAttribute('for', 'lg-check-level');
      var lvlSel = el('select', '');
      lvlSel.id = 'lg-check-level';
      LEVELS.forEach(function (lv) {
        var o = el('option', '', lv.label);
        o.value = String(lv.value);
        lvlSel.appendChild(o);
      });
      lvlField.appendChild(lvlLabel);
      lvlField.appendChild(lvlSel);
      chkRow.appendChild(lvlField);

      chkWrap.appendChild(chkRow);

      var chkRow2 = el('div', 'manual-merge-row');
      var scafField = el('div', 'field');
      var scafLabel = el('label', '', 'Support used (optional)');
      scafLabel.setAttribute('for', 'lg-check-scaffold');
      var scafInput = el('input', '');
      scafInput.id = 'lg-check-scaffold';
      scafInput.type = 'text';
      scafInput.maxLength = 120;
      scafInput.placeholder = 'e.g., Bilingual directions + sentence starter';
      scafField.appendChild(scafLabel);
      scafField.appendChild(scafInput);
      chkRow2.appendChild(scafField);

      var noteField = el('div', 'field');
      var noteLabel = el('label', '', 'Brief observation (optional, no real names)');
      noteLabel.setAttribute('for', 'lg-check-note');
      var noteInput = el('input', '');
      noteInput.id = 'lg-check-note';
      noteInput.type = 'text';
      noteInput.maxLength = 220;
      noteInput.placeholder = 'e.g., Used "because" accurately in 2 of 2 clues.';
      noteField.appendChild(noteLabel);
      noteField.appendChild(noteInput);
      chkRow2.appendChild(noteField);

      chkWrap.appendChild(chkRow2);

      var logBtn = el('button', 'btn btn-small', 'Log check-in');
      logBtn.type = 'button';
      logBtn.id = 'lg-log-btn';
      logBtn.addEventListener('click', function () {
        var goalObj = null;
        for (var i = 0; i < goals.length; i++) {
          if (goals[i].id === gPickSel.value) { goalObj = goals[i]; break; }
        }
        var d = cleanDay(cDateInput.value) || todayStr;
        var lv = cleanLevel(lvlSel.value);
        if (!goalObj || lv === null || checks.length >= MAX_CHECKS) return;
        var entry = {
          id: makeId('lgc'),
          goalId: goalObj.id,
          learner: goalObj.learner,
          date: d,
          level: lv
        };
        var sc = cleanText(scafInput.value, 120);
        var nt = cleanText(noteInput.value, 220);
        if (sc) entry.scaffold = sc;
        if (nt) entry.note = nt;
        checks.push(entry);
        scafInput.value = '';
        noteInput.value = '';
        say('Logged level ' + lv + ' check-in for ' + (goalObj.learnerLabel || goalObj.learner) + '.');
        onChange();
      });
      chkWrap.appendChild(logBtn);
      host.appendChild(chkWrap);
    }

    // --- 3. Summary table + CSV export ---
    var summary = summarizeLanguageGoals(goals, checks);
    if (summary.rows.length) {
      var tbl = el('table', 'results-table');
      var thead = doc.createElement('thead');
      var htr = doc.createElement('tr');
      ['Student', 'Domain & use', 'Language goal', 'Check-ins', 'Progress', 'Action'].forEach(function (h) {
        htr.appendChild(el('th', '', h));
      });
      thead.appendChild(htr);
      tbl.appendChild(thead);

      var tbody = doc.createElement('tbody');
      summary.rows.forEach(function (r) {
        var tr = doc.createElement('tr');
        tr.appendChild(el('td', '', r.goal.learnerLabel || r.goal.learner));
        tr.appendChild(el('td', '', r.goal.domain + ' / ' + r.goal.keyUse));
        var gTd = el('td', '', r.goal.goal + (r.goal.targetDate ? ' (Target: ' + r.goal.targetDate + ')' : ''));
        tr.appendChild(gTd);
        tr.appendChild(el('td', '', String(r.count)));
        var progText = 'No check-ins yet';
        if (r.count) {
          var fInfo = levelInfo(r.firstLevel);
          var lInfo = levelInfo(r.latestLevel);
          progText = r.count === 1
            ? (lInfo ? lInfo.short : String(r.latestLevel))
            : (fInfo ? fInfo.short : String(r.firstLevel)) + ' -> ' + (lInfo ? lInfo.short : String(r.latestLevel));
          if (r.reachedIndependent) progText += ' (Independent reached)';
        }
        tr.appendChild(el('td', '', progText));
        var actTd = doc.createElement('td');
        var rmBtn = el('button', 'btn btn-text btn-small', 'Remove');
        rmBtn.type = 'button';
        rmBtn.addEventListener('click', function () {
          for (var i = goals.length - 1; i >= 0; i--) {
            if (goals[i].id === r.goal.id) goals.splice(i, 1);
          }
          for (var j = checks.length - 1; j >= 0; j--) {
            if (checks[j].goalId === r.goal.id) checks.splice(j, 1);
          }
          say('Removed language goal for ' + (r.goal.learnerLabel || r.goal.learner) + '.');
          onChange();
        });
        actTd.appendChild(rmBtn);
        tr.appendChild(actTd);
        tbody.appendChild(tr);
      });
      tbl.appendChild(tbody);
      host.appendChild(tbl);

      if (onExportCsv) {
        var expRow = el('div', 'take-row');
        var expBtn = el('button', 'btn btn-small', 'Save language goals (CSV)');
        expBtn.type = 'button';
        expBtn.id = 'lg-export-csv';
        expBtn.addEventListener('click', function () {
          onExportCsv(buildLanguageGoalsCsv(goals, checks));
        });
        expRow.appendChild(expBtn);
        host.appendChild(expRow);
      }
    }
  }

  return {
    DOMAINS: DOMAINS,
    KEY_USES: KEY_USES,
    LEVELS: LEVELS,
    STARTER_TEMPLATES: STARTER_TEMPLATES,
    DISCLAIMER: DISCLAIMER,
    cleanLanguageGoals: cleanLanguageGoals,
    cleanLanguageChecks: cleanLanguageChecks,
    summarizeLanguageGoals: summarizeLanguageGoals,
    buildLanguageGoalsCsv: buildLanguageGoalsCsv,
    renderPanel: renderPanel
  };
});
