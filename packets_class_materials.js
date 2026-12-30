// Temporary choices belong to the lesson and its private draft, never to the saved roster.
(function (w) {
  'use strict';
  const kit = w.AlloPacketClass, build = w.AlloPacketClassBuild, levels = w.AlloPacketClassLevels;
  const SOUND_FOCUSES = ['isolation', 'blending', 'segmentation', 'rhyming', 'syllable_counting', 'missing_letter', 'mapping', 'spelling_bee'];
  const MANIP_FOCUSES = ['manip_base_ten', 'manip_fraction_bars', 'manip_number_line', 'manip_balance_scale', 'manip_clock', 'manip_area_model'];
  const types = ['passage', 'words', 'facts', 'manip'];
  const nouns = { passage:'sentence', words:'word', facts:'fact', manip:'problem' };
  function foldCodeSearch(raw) {
    let s = String(raw || '').trim().toLowerCase();
    if (!s) return '';
    try { s = s.normalize('NFD').replace(/[\u0300-\u036f\u064B-\u065F\u0670\u0640]/g, '').normalize('NFC'); }
    catch (_) { s = s.replace(/[\u064B-\u065F\u0670\u0640]/g, ''); }
    return s.replace(/[\u0622\u0623\u0625\u0671]/g, '\u0627').replace(/\u0649/g, '\u064a');
  }
  function create({ $, add, button, show, say, many, brief, fields, getClass, go, problem }) {
    const excluded = new Set(), overrides = new Map(), controls = new Map();
    const lists = new Map(), paused = new Map();
    const extraActivities = new Set();
    const personal = w.AlloPacketClassPersonal.create({$, add, button, show, say, many, changed:refresh});
    const touched = new Set();
    let state, trial = false, targeted = false;
    function clear(keepLists = false) {
      if (!keepLists) { personal.clear(); targeted = false; trial = false; }
      else personal.restoreRetries();
      excluded.clear(); overrides.clear(); controls.clear(); touched.clear();
      lists.clear(); paused.clear(); extraActivities.clear();
      state = null;
      $('pick-list').replaceChildren();
      if ($('today-multi-list')) $('today-multi-list').replaceChildren();
      if ($('today-multi')) show('today-multi', false);
      $('today').value = $('pick-search').value = '';
      if ($('guided-di-warmups')) $('guided-di-warmups').checked = false;
      if ($('guided-di-wrap')) show('guided-di-wrap', false);
      if ($('math-docx-handout')) $('math-docx-handout').checked = false;
      if ($('math-docx-wrap')) show('math-docx-wrap', false);
      $('lesson-students').open = false;
      show('draft-note', false);
      for (const type of types) {
        if (!$(type)) continue;
        $(type).removeAttribute('aria-invalid');
        say(type + '-status', '');
      }
    }
    function hasList(row) {
      return lists.get(row.code)?.[kit.material(row.profile.focus)] !== undefined;
    }
    function inspect(type, submitted) {
      const el = $(type), status = $(type + '-status');
      if (!el || !status) return;
      const students = state.shared.filter(s => kit.material(s.profile.focus) === type);
      const vocabulary = students.some(s => s.profile.focus === 'vocab_meaning');
      const extra = $('class-choices');
      if (type === 'words') {
        state.wordPool = null;
        extra.removeAttribute('aria-invalid');
        if (!vocabulary) show('class-choice-tools',false);
      }
      el.removeAttribute('aria-invalid');
      status.classList.remove('warning');
      if (!students.length) { status.textContent = ''; return; }
      try {
        const manipAct = type === 'manip' ? (students[0] && students[0].profile.focus) : '';
        const info = vocabulary ? personal.inspect(type,el.value,true,extra.value) : build.inspect(type,el.value,false,manipAct);
        const messages = [many(info.count, nouns[type]) + ' for ' + many(students.length, 'student')];
        if (vocabulary) {
          show('class-choice-tools',!!info.targets);
          if (info.choices) {
            state.wordPool = {words:info.value,choiceCount:info.choices,count:info.count};
            messages.push(info.choices + ' for answer choices only');
          } else if (info.targets) messages.push('Possible answers come from the word bank.');
        }
        if (info.repeated) messages.push(many(info.repeated, 'repeat') + ' removed');
        if (type !== 'passage') {
          const caps = students.map(s => s.profile.count), max = Math.max(...caps), min = Math.min(...caps);
          if (info.count > max) messages.push('Only the first ' + max + ' will be assigned.' +
            (vocabulary ? ' Other words can be answer choices.' : ''));
          if (min < Math.min(max, info.count)) messages.push('Shorter lists start with the first ' + min + '.');
        }
        status.textContent = messages.join(' · ');
      } catch (e) {
        if (vocabulary) show('class-choice-tools',!!e.targets);
        if (submitted || touched.has(type) || e.targets) {
          (e.targets ? extra : el).setAttribute('aria-invalid', 'true');
          status.classList.add('warning');
          status.textContent = e.message;
        } else status.textContent = '';
        return e;
      }
    }
    function refresh() {
      const group = getClass();
      const todayVal = $('today').value;
      const multiPool = !personal.active()
        ? (SOUND_FOCUSES.includes(todayVal) ? SOUND_FOCUSES : (MANIP_FOCUSES.includes(todayVal) ? MANIP_FOCUSES : null))
        : null;
      if (!multiPool) extraActivities.clear();
      else {
        for (const existing of Array.from(extraActivities)) {
          if (existing === todayVal || !multiPool.includes(existing)) extraActivities.delete(existing);
        }
      }
      const multiBox = $('today-multi'), multiList = $('today-multi-list');
      if (multiBox && multiList) {
        show('today-multi', !!multiPool);
        if ($('today-multi-legend') && multiPool) {
          $('today-multi-legend').textContent = multiPool === MANIP_FOCUSES
            ? 'Also include in the same Visual Math Manipulatives packet (optional)'
            : 'Also include in the same Word Sounds packet (optional)';
        }
        if (multiPool) {
          multiList.replaceChildren();
          for (const id of multiPool) {
            if (id === todayVal) continue;
            const lbl = add(multiList, 'label', undefined, 'today-multi-chip');
            const cb = add(lbl, 'input');
            cb.type = 'checkbox';
            cb.value = id;
            cb.checked = extraActivities.has(id);
            cb.setAttribute('data-extra-activity', id);
            cb.addEventListener('change', () => {
              if (cb.checked) extraActivities.add(id);
              else extraActivities.delete(id);
              refresh();
            });
            add(lbl, 'span', kit.focus[id] || id);
          }
        }
      }
      state = kit.lesson(group, todayVal, excluded, overrides);
      state.extraActivities = multiPool ? Array.from(extraActivities) : [];
      state.targeted = targeted;
      state.trial = trial;
      const {rows, included} = state;
      const mixed = personal.mixed(), individual = personal.active() && !mixed;
      const shared = included.filter(s => !hasList(s) && !personal.uses(s));
      const separate = included.filter(hasList).length;
      const retries = included.length - shared.length - separate;
      state.shared = shared;
      state.mixed = mixed;
      state.retries = retries;
      show('targeted-note', targeted || (mixed && retries > 0));
      say('targeted-note', mixed ? 'Only regular practice counts toward difficulty suggestions.' :
        'This lesson tracks individual items. Difficulty suggestions use regular lessons.');
      const counts = new Map(), kinds = new Set(shared.map(s => kit.material(s.profile.focus)));
      for (const row of included) {
        const id = row.profile.focus;
        counts.set(id, (counts.get(id) || 0) + 1);
      }
      const custom = included.filter(s => s.customized || hasList(s)).length;
      const dirty = !!($('today').value || excluded.size || lists.size || personal.changed() || rows.some(row => row.customized));
      say('materials-title', mixed ? 'Prepare class practice' : individual ? 'Review individual lists' : 'What are you teaching?');
      show('today-label', !personal.active());
      show('today', !personal.active());
      const count = included.length + ' of ' + many(rows.length, 'student');
      const materials = [kinds.has('passage') && 'Passage', kinds.has('words') && 'English words',
        kinds.has('facts') && 'Math facts', kinds.has('manip') && 'Visual math problems'].filter(Boolean);
      const extraSuffix = state.extraActivities.length
        ? (' + ' + state.extraActivities.map(id => kit.focus[id] || id).join(' + ')) : '';
      const activities = counts.size > 3 ? [counts.size + ' activities', ...materials] :
        Array.from(counts, ([id,n]) => n + ' × ' + kit.focus[id] + (id === todayVal ? extraSuffix : ''));
      if (separate) activities.push(many(separate,'individual list'));
      say('mix',mixed ? many(retries,'retry list') + ' · Regular practice for ' + many(included.length-retries,'student') +
        (separate ? '. Open Choose or adjust to edit individual lists.' : '') :
        activities.join(' · ') + (separate && !shared.length ? '. Open Choose or adjust to edit lists.' : ''));
      show('mix', counts.size > 0);
      say('lesson-summary', rows.length === 1 ? 'Adjust this lesson for ' + rows[0].code :
        (excluded.size ? count : 'All ' + many(rows.length,'student')) + ' · Choose or adjust');
      show('pick-status', !included.length || !!custom);
      say('pick-status', !included.length ? 'Choose at least one student to continue.' :
        many(custom, 'student') + ' with changes for this lesson only.' +
        (trial ? ' To update the class, return to the original review tab.' : ''));
      say('pick-done', included.length ? 'Done · ' + included.length + ' selected' : 'Choose a student above');
      $('pick-done').disabled = !included.length;
      show('pick-reset', dirty);
      show('draft-note', personal.active() || dirty || trial);
      say('draft-note', trial ? 'One-lesson trial. Open the returns with your original class to compare practice.' :
        personal.active() ? 'Individual lists are ready under Add materials. Save a lesson draft there to keep them.' :
        'Your current lesson has temporary choices for ' + count + '. Review them under Add materials.');
      for (const row of rows) {
        const control = controls.get(row.code);
        if (!control) continue;
        control.input.checked = row.included;
        control.info.textContent = row.included ? [hasList(row) ? 'Individual list' :
          mixed && personal.uses(row) ? 'Retry list' : mixed && personal.has(row.code) ? 'Class materials' : row.customized && 'For today',
          brief(row.profile)].filter(Boolean).join(' · ') : 'Not included today';
        control.reset.hidden = !row.customized && !lists.has(row.code);
        if (control.list) control.list.sync(row);
      }
      show('passage-box', kinds.has('passage'));
      personal.refresh(rows);
      show('word-box', !individual && kinds.has('words'));
      show('fact-box', !individual && kinds.has('facts'));
      const factBoxEl = $('fact-box');
      if (factBoxEl) {
        const hasVisualOrSecMath = !individual && included.some(s => s && s.profile && (s.profile.focus === 'math_visual_routine' || s.profile.focus === 'math_secondary'));
        let docxWrap = $('math-docx-wrap');
        if (!docxWrap && hasVisualOrSecMath) {
          docxWrap = add(factBoxEl, 'label', '', 'ack');
          docxWrap.id = 'math-docx-wrap';
          const cb = add(docxWrap, 'input');
          cb.type = 'checkbox';
          cb.id = 'math-docx-handout';
          cb.setAttribute('data-math-docx-handout', '1');
          add(docxWrap, 'span', 'Include editable Word (.docx) companion handouts in class ZIP (Visual & 6\u201312 Math)');
        }
        if (docxWrap) docxWrap.hidden = !hasVisualOrSecMath;
      }
      if ($('manip-box')) {
        const showManip = !individual && kinds.has('manip');
        show('manip-box', showManip);
        if (showManip && w.AlloPacketManipulatives) {
          const manipStudent = shared.find(s => kit.material(s.profile.focus) === 'manip');
          const act = manipStudent ? manipStudent.profile.focus : '';
          const starterSel = $('manip-starter');
          if (starterSel && starterSel.dataset.act !== act) {
            starterSel.dataset.act = act;
            starterSel.replaceChildren();
            const sets = (w.AlloPacketManipulatives.STARTER_SETS || []).filter(st => st.activity === act);
            for (const st of sets) starterSel.add(new Option(st.title + (st.gradeBand ? ' (' + st.gradeBand + ')' : ''), st.id));
            const firstSet = sets[0] || w.AlloPacketManipulatives.defaultStarterFor(act);
            if (firstSet && $('manip') && (!$('manip').value.trim() || $('manip').dataset.autoAct !== act)) {
              $('manip').value = w.AlloPacketManipulatives.formatItemsText(act, firstSet.items);
              $('manip').dataset.autoAct = act;
            }
            const manipHints = {
              manip_base_ten: 'One per line: target | Prompt | exact (optional) | start=H,T,O (optional) — e.g. 235 | Regroup into 235 | exact | start=1,13,5',
              manip_fraction_bars: 'One per line: build | 3/4, compare | 2/3 > 3/6, or add | 3/4 | Model 1/2 + 1/4 | 1/2+1/4',
              manip_number_line: 'One per line: start | target | min..max(/denom) | Prompt — e.g. -4 | 3 | -10..10 | Start at -4 and add +7',
              manip_balance_scale: 'One per line: equation | Prompt — e.g. 2x + 2 = 10 | Solve 2x + 2 = 10 on the balance scale',
              manip_clock: 'One per line: read | 3:15, set | 4:40, or elapsed | 2:45 | 3:20 | 35 minutes after 2:45',
              manip_area_model: 'One per line: array | 4x6, partial | 23x4, or partial2x2 | 14x23'
            };
            if ($('manip-hint') && manipHints[act]) $('manip-hint').textContent = manipHints[act];
          }
        }
      }
      say('words-label', separate || mixed ? 'English words for the class' : 'English words');
      say('facts-label', separate || mixed ? 'Math facts for the class' : 'Math facts');
      show('from-passage', !individual && kinds.has('passage') && kinds.has('words') && $('lang').value === 'en');
      const stageBtn = $('fill-stage-words');
      if (stageBtn) {
        const phonicsSet = new Set(['isolation', 'blending', 'segmentation', 'rhyming', 'syllable_counting', 'missing_letter', 'mapping', 'spelling_bee']);
        const stagedRow = !individual && kinds.has('words')
          ? shared.find(s => phonicsSet.has(s.profile.focus) && s.profile.wordStage)
          : null;
        const activeStage = stagedRow ? stagedRow.profile.wordStage : (group && group.defaults && group.defaults.wordStage && !individual && kinds.has('words') && shared.some(s => phonicsSet.has(s.profile.focus)) ? group.defaults.wordStage : '');
        stageBtn.hidden = !activeStage;
        if (activeStage) {
          stageBtn.dataset.stage = activeStage;
          const shortLabel = String((kit.wordStage && kit.wordStage[activeStage]) || activeStage).split('(')[0].trim();
          stageBtn.textContent = 'Fill words for ' + shortLabel;
        }
      }
      if ($('guided-di-wrap')) {
        const guidedWarmupFocuses = new Set(['isolation', 'blending', 'segmentation', 'vocab_meaning', 'math_ccc', 'math_rehearsal', 'math_comp_practice', 'missing_number', 'math_visual_routine', 'math_secondary']);
        const hasGuidedDi = included.some(s => {
          if (!s || !s.profile || !guidedWarmupFocuses.has(s.profile.focus)) return false;
          const eff = levels && typeof levels.effective === 'function' ? levels.effective(s.profile.focus, s.profile.difficulty) : s.profile.difficulty;
          return s.profile.focus === 'math_ccc' ? eff !== 'all' : eff === 'guided';
        });
        show('guided-di-wrap', hasGuidedDi);
      }
      say('word-hint', 'Use spaces or commas.' + (shared.some(s => s.profile.focus === 'vocab_meaning') ?
        ' Enter just the words to practice.' : ''));
      for (const type of types) inspect(type, false);
    }
    function search() {
      const q = foldCodeSearch($('pick-search').value);
      let found = false;
      for (const [code, c] of controls) {
        c.host.hidden = !foldCodeSearch(code).includes(q);
        if (!c.host.hidden) found = true;
      }
      show('pick-empty', !found);
    }
    function inspectList(row) {
      const type = kit.material(row.profile.focus);
      const entry = lists.get(row.code);
      return personal.inspect(type,entry[type],row.profile.focus === 'vocab_meaning',entry.choices);
    }
    // Keep a separate copy for each kind of material. Changing activity, finding
    // another student or reopening the roster must not move or erase a list.
    function listEditor(code, editor) {
      const box = add(editor, 'div', '', 'lesson-list');
      editor.querySelector('details').before(box);
      const label = add(box, 'label', '', 'ack'), toggle = add(label, 'input');
      toggle.type = 'checkbox';
      const prompt = add(label,'span');
      const area = add(box,'div');
      const description = add(area,'p','','small');
      const input = add(area,'textarea');
      input.className = 'lesson-targets';
      input.rows = 2;
      input.spellcheck = false;
      const extraLabel = add(area,'label','Extra words for answer choices only');
      const extra = add(extraLabel,'textarea');
      extra.rows = 1;
      extra.spellcheck = false;
      extra.maxLength = $('words').maxLength;
      const suggest = personal.choiceOffer(area,extra);
      const status = add(area,'p','','small material-status');
      const id = 'lesson-list-' + state.rows.findIndex(s => s.code === code);
      description.id = id + '-help';
      status.id = id + '-status';
      status.setAttribute('role','status');
      input.setAttribute('aria-describedby',description.id + ' ' + status.id);
      extra.setAttribute('aria-describedby',status.id);
      let row, type;
      function check(submitted = false) {
        input.removeAttribute('aria-invalid');
        extra.removeAttribute('aria-invalid');
        suggest();
        status.classList.remove('warning');
        try {
          const {count, repeated, choices, targets} = inspectList(row);
          extraLabel.hidden = !targets;
          suggest(targets);
          const lines = [many(Math.min(row.profile.count,count),nouns[type]) + ' for practice'];
          if (choices) lines.push(choices + ' for answer choices only');
          else if (targets) lines.push('Possible answers come from the word bank.');
          if (repeated) lines.push(many(repeated,'repeat') + ' removed');
          if (count > row.profile.count) lines.push('Only the first ' + row.profile.count + ' will be assigned.' +
            (row.profile.focus === 'vocab_meaning' ? ' Other words can be answer choices.' : ''));
          status.textContent = lines.join(' · ');
        } catch (err) {
          extraLabel.hidden = !err.targets;
          if (!submitted && !(err.targets ? extra : input).value.trim()) {
            status.textContent = '';
            return;
          }
          (err.targets ? extra : input).setAttribute('aria-invalid','true');
          status.classList.add('warning');
          status.textContent = err.message;
        }
      }
      function sync(current) {
        row = current;
        type = kit.material(row.profile.focus);
        box.hidden = type === 'passage' || type === 'manip' || !row.included;
        if (box.hidden) return;
        const words = type === 'words';
        prompt.textContent = 'Use different ' + (words ? 'words' : 'math facts');
        toggle.setAttribute('aria-label',prompt.textContent + ' for ' + code);
        toggle.checked = hasList(row);
        area.hidden = !toggle.checked;
        if (!toggle.checked) { input.value = ''; return; }
        input.setAttribute('aria-label',(words ? 'English words' : 'Math facts') + ' for ' + code);
        description.textContent = 'Uncheck to use the class list.';
        input.maxLength = $(type).maxLength;
        input.placeholder = $(type).placeholder;
        const value = lists.get(code)[type];
        if (input.value !== value) input.value = value;
        const choices = lists.get(code).choices || '';
        if (extra.value !== choices) extra.value = choices;
        check();
      }
      toggle.onchange = () => {
        const active = lists.get(code) || {}, held = paused.get(code) || {};
        if (toggle.checked) {
          active[type] = held[type] ?? $(type).value;
          delete held[type];
          if (type === 'words' && held.choices) { active.choices = held.choices; delete held.choices; }
        } else {
          // Rechecking restores the teacher's work in this tab. Unchecked
          // values are never written to a draft or used for generation.
          held[type] = active[type];
          delete active[type];
          if (type === 'words' && active.choices) { held.choices = active.choices; delete active.choices; }
        }
        paused.set(code,held);
        if (Object.keys(active).length) lists.set(code,active);
        else lists.delete(code);
        refresh();
        if (toggle.checked) { input.focus(); input.select(); }
      };
      input.oninput = () => {
        lists.get(code)[type] = input.value;
        check();
      };
      extra.oninput = () => {
        if (extra.value) lists.get(code).choices = extra.value;
        else delete lists.get(code).choices;
        check();
      };
      return {input, extra, sync, check, updateOffer:() => { if (!box.hidden && !area.hidden && !extraLabel.hidden) check(); }};
    }
    function showEditor(row, c) {
      if (c.editor.childElementCount) return;
      const changes = overrides.get(row.code) || {};
      overrides.set(row.code, changes);
      fields(c.editor, changes, row.usual, refresh, 'Lesson');
      if (state.rows.length > 1 && !personal.has(row.code)) {
        c.list = listEditor(row.code,c.editor);
        c.list.sync(state.rows.find(s => s.code === row.code));
      }
    }
    function drawRoster() {
      const host = $('pick-list'), group = getClass();
      controls.clear();
      host.replaceChildren();
      refresh();
      show('pick-search-label', state.rows.length > 7);
      const common = new Set(group.students.map(s => kit.resolve(group, s).focus));
      const byFocus = $('pick-group');
      byFocus.replaceChildren(new Option('Choose a group…', ''));
      for (const focus of common) byFocus.add(new Option(kit.focus[focus], focus));
      show('pick-group-label', common.size > 1 && state.rows.length > 3);
      show('pick-all', state.rows.length > 1);
      show('pick-none', state.rows.length > 1);
      for (const row of state.rows) {
        const line = add(host, 'div', '', 'lesson-person');
        const check = add(line, 'label', '', 'ack');
        const input = add(check, 'input');
        input.type = 'checkbox';
        input.setAttribute('aria-label', 'Include ' + row.code);
        check.hidden = state.rows.length === 1;
        input.onchange = () => {
          if (input.checked) excluded.delete(row.code);
          else excluded.add(row.code);
          refresh();
        };
        const panel = add(line, 'details');
        panel.setAttribute('name', 'adjust-for-today');
        const heading = add(panel, 'summary');
        add(heading, 'strong', row.code);
        const info = add(heading, 'span', '', 'small');
        const editor = add(panel, 'div');
        const reset = button(panel, 'Undo changes for ' + row.code, () => {
          overrides.delete(row.code);
          lists.delete(row.code);
          paused.delete(row.code);
          c.list = null;
          editor.replaceChildren();
          refresh();
          showEditor(row, c);
          heading.focus();
        });
        reset.className = 'bare';
        const c = {host:line, panel, input, info, reset, editor};
        controls.set(row.code, c);
        panel.ontoggle = () => { if (panel.open && panel.isConnected) showEditor(row, c); };
      }
      refresh();
      search();
    }
    function choose(predicate) {
      excluded.clear();
      for (const student of getClass().students) if (!predicate(student)) excluded.add(student.code);
      $('pick-search').value = '';
      search();
      refresh();
    }
    function open() {
      $('lesson-students').open = false;
      $('pick-search').value = '';
      drawRoster();
      go('materials');
    }
    function snapshot() {
      const people = getClass().students.map(s => ({code:s.code, included:!excluded.has(s.code),
        profile:{...overrides.get(s.code)}, ...(lists.has(s.code) ? {materials:{...lists.get(s.code)}} : {})}));
      const todayVal = $('today').value;
      const snapPool = !personal.active()
        ? (SOUND_FOCUSES.includes(todayVal) ? SOUND_FOCUSES : (MANIP_FOCUSES.includes(todayVal) ? MANIP_FOCUSES : null))
        : null;
      const extras = snapPool
        ? Array.from(extraActivities).filter(id => id !== todayVal && snapPool.includes(id)) : [];
      const includeMathDocx = !!($('math-docx-handout') && $('math-docx-handout').checked && $('math-docx-wrap') && !$('math-docx-wrap').hidden);
      return {mode:trial ? 'trial' : targeted ? 'items' : personal.mixed() ? 'mixed' : 'regular', today:todayVal, people,
        ...(extras.length ? {extraActivities:extras} : {}),
        ...(includeMathDocx ? {includeMathDocx:true} : {}),
        ...(personal.active() ? {lists:personal.snapshot()} : {})};
    }
    function restore(lesson, fromReview = false) {
      clear();
      trial = lesson.mode === 'trial';
      targeted = lesson.mode === 'items';
      $('today').value = lesson.today;
      const restPool = SOUND_FOCUSES.includes(lesson.today) ? SOUND_FOCUSES : (MANIP_FOCUSES.includes(lesson.today) ? MANIP_FOCUSES : null);
      if (restPool && Array.isArray(lesson.extraActivities)) {
        for (const id of lesson.extraActivities) {
          if (id !== lesson.today && restPool.includes(id)) extraActivities.add(id);
        }
      }
      for (const s of lesson.people) {
        if (!s.included) excluded.add(s.code);
        if (Object.keys(s.profile).length) overrides.set(s.code, {...s.profile});
        if (s.materials) lists.set(s.code,{...s.materials});
      }
      if (lesson.lists) {
        personal.start(lesson.lists,!fromReview,lesson.mode === 'mixed');
        say('personal-explain',fromReview ?
          'Each list starts with items this student retried in the last seven days. Repeated retries come first. A later first-try success removes an item.' :
          'These are the lists you saved with this draft. Check them before sharing.');
      }
      open();
      if (lesson.includeMathDocx && $('math-docx-handout')) {
        $('math-docx-handout').checked = true;
      }
    }
    function editStudent(code) {
      open();
      if (lesson.includeMathDocx && $('math-docx-handout')) {
        $('math-docx-handout').checked = true;
      }
      $('lesson-students').open = true;
      const c = controls.get(code);
      if (!c) return;
      c.panel.open = true;
      showEditor(state.rows.find(s => s.code === code), c);
      c.panel.querySelector('summary').focus();
      c.host.scrollIntoView({block:'center'});
    }
    function editList(code, err) {
      editStudent(code);
      const list = controls.get(code).list;
      if (err) list.check(true);
      const el = err?.targets ? list.extra : list.input;
      el.focus();
      if (Number.isInteger(err?.start)) el.setSelectionRange(err.start, err.end);
      el.scrollIntoView({block:'center'});
    }
    function editMaterial(type, code) {
      const row = state.rows.find(s => s.code === code);
      if (row && hasList(row)) return editList(code);
      open();
      if (lesson.includeMathDocx && $('math-docx-handout')) {
        $('math-docx-handout').checked = true;
      }
      if (personal.active() && type !== 'passage' && personal.edit(code)) return;
      $(type).focus();
      $(type).scrollIntoView({block:'center'});
    }
    function validate() {
      problem('');
      refresh();
      if (!state.included.length) {
        $('lesson-students').open = true;
        $('pick-all').focus();
        return null;
      }
      const weekly = personal.validate();
      if (!weekly) return null;
      let first;
      for (const type of types) {
        const err = inspect(type, true);
        if (!err) continue;
        touched.add(type);
        if (!first) first = {el: err.targets ? $('class-choices') : $(type), err};
      }
      if (first) {
        const {el, err} = first;
        if (err.targets) $('class-choice-tools').open = true;
        el.focus();
        if (Number.isInteger(err.start)) el.setSelectionRange(err.start,err.end);
        el.scrollIntoView({block:'center'});
        return null;
      }
      if (personal.active() && !personal.mixed()) {
        state.variants = kit.plan({students:state.included,defaults:{}}, null, weekly);
      } else if (lists.size || personal.mixed()) {
        const separate = weekly;
        for (const row of state.included.filter(hasList)) {
          try { separate.set(row.code,inspectList(row)); }
          catch (e) { editList(row.code,e); return null; }
        }
        state.variants = kit.plan({students:state.included,defaults:{}}, null, null, separate);
      }
      return state;
    }
    $('pick-search').oninput = search;
    $('pick-search').onkeydown = ev => {
      if (!ev || ev.repeat || ev.isComposing || ev.keyCode === 229 || ev.ctrlKey || ev.metaKey || ev.altKey) return;
      if (ev.key === 'Escape' && $('pick-search').value) {
        ev.preventDefault();
        $('pick-search').value = '';
        search();
      }
    };
    $('pick-all').onclick = () => choose(() => true);
    $('pick-none').onclick = () => choose(() => false);
    $('pick-group').onchange = () => {
      const id = $('pick-group').value;
      if (id) choose(student => kit.resolve(getClass(), student).focus === id);
      $('pick-group').value = '';
    };
    $('pick-reset').onclick = () => {
      const different = [...lists.values()].some(items => Object.entries(items).some(([key,value]) =>
        value.trim() && (key === 'choices' || value !== $(key).value)));
      if (different && !w.confirm('Reset today and remove the individual lists you edited? The shared class materials will stay.')) return;
      clear(true);
      drawRoster();
      $('lesson-students').open = true;
      $('lesson-summary').focus();
    };
    $('pick-done').onclick = () => {
      if (!state.included.length) { $('pick-all').focus(); return; }
      $('lesson-students').open = false;
      $('lesson-summary').focus();
    };
    $('today').onchange = drawRoster;
    $('lang').onchange = refresh;
    $('class-choices').oninput = () => { if (state) inspect('words',false); };
    if ($('manip-starter')) {
      $('manip-starter').onchange = () => {
        if (!w.AlloPacketManipulatives || !$('manip')) return;
        const found = w.AlloPacketManipulatives.findStarter($('manip-starter').value);
        if (!found) return;
        $('manip').value = w.AlloPacketManipulatives.formatItemsText(found.activity, found.items);
        $('manip').dataset.autoAct = found.activity;
        if (state) inspect('manip', false);
      };
    }
    for (const type of types) {
      if (!$(type)) continue;
      // Avoid inserting an error on blur. That moves the next button between pointer down and up.
      $(type).oninput = event => {
        if (!state) return;
        if (event.inputType === 'insertFromPaste') touched.add(type);
        inspect(type, false);
        if (type === 'words') {
          for (const c of controls.values()) c.list?.updateOffer();
          personal.updateOffers();
        }
      };
    }
    return { clear, open, validate, editStudent, editMaterial, refresh, snapshot, restore };
  }
  w.AlloPacketClassMaterials = {create};
})(window);
