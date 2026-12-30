// A teacher-initiated download. A draft only describes the editor, never a
// prepared lesson, answers, return checklist, approval, links or credentials.
(function (root) {
  'use strict';
  const common = typeof module === 'object' && module.exports;
  const kit = common ? require('./packets_class.js') : root.AlloPacketClass;
  const audio = common ? require('./packets_class_recordings.js') : root.AlloPacketClassRecordings;
  const kind = 'alloflow-packets-lesson-draft';
  const maxBytes = 8 * 1024 * 1024;
  const languages = {...kit.language, en:'English', de:'German', he:'Hebrew', ur:'Urdu', ja:'Japanese'};
  const limits = {words:1800, facts:1000, passage:6000, manip:3000};
  const own = (obj,key) => Object.prototype.hasOwnProperty.call(obj,key);
  const record = obj => !!obj && typeof obj === 'object' && !Array.isArray(obj);
  const invalid = () => { throw Error('This lesson draft is incomplete. Open the original draft saved in Make for my class.'); };
  function text(value, max) {
    if (typeof value !== 'string' || value.length > max || value.includes('\0')) invalid();
    return value.replace(/\r\n?/g,'\n');
  }
  // Match by exact code name. Duplicate or unknown entries must never silently
  // change which students are included or who gets an individual list.
  function rows(values, group, project, all = false) {
    const names = new Set(group.students.map(s => s.code));
    if (!Array.isArray(values) || values.length > names.size || (all && values.length !== names.size)) invalid();
    return values.map(row => {
      if (!record(row) || !names.delete(row.code)) invalid();
      return {code:row.code, ...project(row)};
    });
  }
  function clean(raw) {
    if (!record(raw) || raw.kind !== kind || raw.version !== 1 || !Number.isSafeInteger(raw.saved) ||
        raw.saved <= 0 || raw.saved >= 8640000000000000 || typeof raw.sample !== 'boolean') invalid();
    const title = text(raw.title,60).trim();
    if (/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/.test(title)) invalid();
    const group = kit.teacherFile(raw.group);
    if (raw.sample) for (const s of group.students) { delete s.checkIn; delete s.kept; }
    const data = raw.lesson;
    if (!record(data) || !['regular','trial','items','mixed'].includes(data.mode) || typeof data.today !== 'string' ||
        (data.today && !own(kit.focus,data.today))) invalid();
    const mixed = data.mode === 'mixed';
    if (mixed && (!Array.isArray(data.lists) || !data.lists.length || data.lists.length >= group.students.length)) invalid();
    const people = rows(data.people,group, s => {
      if (typeof s.included !== 'boolean') invalid();
      const person = {included:s.included, profile:kit.profile(s.profile)};
      if (s.materials !== undefined) {
        if ((!mixed && data.lists !== undefined) || group.students.length < 2 || !record(s.materials)) invalid();
        const entries = Object.entries(s.materials);
        if (!entries.length) invalid();
        person.materials = {};
        for (const [key, value] of entries) {
          if (key === 'choices' && own(s.materials,'words')) person.materials.choices = text(value,limits.words);
          else if (key === 'words' || key === 'facts') person.materials[key] = text(value,limits[key]);
          else invalid();
        }
      }
      return person;
    },true);
    if (people.length === 1 && !people[0].included) invalid();
    const lesson = {mode:data.mode, today:data.today, people};
    if (data.extraActivities !== undefined) {
      const soundFocuses = new Set(['isolation', 'blending', 'segmentation', 'rhyming', 'syllable_counting', 'missing_letter', 'mapping', 'spelling_bee']);
      const manipFocuses = new Set(['manip_base_ten', 'manip_fraction_bars', 'manip_number_line', 'manip_balance_scale', 'manip_clock', 'manip_area_model']);
      const activePool = soundFocuses.has(data.today) ? soundFocuses : (manipFocuses.has(data.today) ? manipFocuses : null);
      if (!activePool || !Array.isArray(data.extraActivities) || data.extraActivities.length > 7) invalid();
      const seenExtra = new Set();
      const cleanExtra = [];
      for (const act of data.extraActivities) {
        if (typeof act !== 'string' || !activePool.has(act) || act === data.today || seenExtra.has(act)) invalid();
        seenExtra.add(act);
        cleanExtra.push(act);
      }
      if (cleanExtra.length) lesson.extraActivities = cleanExtra;
    }
    if (data.lists !== undefined) {
      if ((!mixed && lesson.mode !== 'items') || lesson.today) invalid();
      lesson.lists = rows(data.lists,group, s => {
        const list = {words:text(s.words,limits.words),facts:text(s.facts,limits.facts),choices:text(s.choices,limits.words)};
        if (mixed) {
          if (people.some(p => p.code === s.code && p.materials) || typeof s.useClass !== 'boolean' ||
              typeof s.focus !== 'string' || !own(kit.focus,s.focus) || s.focus === 'read_along') invalid();
          const type = kit.material(s.focus);
          if (type === 'words' ? list.facts : list.words || list.choices) invalid();
          list.focus = s.focus;
          list.useClass = s.useClass;
        }
        return list;
      },!mixed);
    }
    const input = raw.input;
    if (!record(input) || typeof input.lang !== 'string' || !own(languages,input.lang)) invalid();
    const materials = {lang:input.lang};
    for (const [key, max] of Object.entries(limits)) {
      if (key === 'manip' && input[key] === undefined) continue;
      materials[key] = text(input[key], max);
    }
    if (input.choices !== undefined) materials.choices = text(input.choices,limits.words);
    if (input.manipLabelMode !== undefined) {
      if (!['auto', 'after', 'always', 'never'].includes(input.manipLabelMode)) invalid();
      materials.manipLabelMode = input.manipLabelMode;
    }
    if (lesson.lists && !mixed && (materials.words || materials.facts || materials.choices)) invalid();
    const draft = {kind, version:1, saved:raw.saved, title, sample:raw.sample, group, lesson, input:materials};
    if (raw.recording !== undefined) {
      if (!record(raw.recording)) invalid();
      // Reconstruct from the current passage. Drop every clip and timing from
      // text that was edited away before the teacher saved this copy.
      const {clips, clipSources, timings, voice} = audio.clean({
        text:materials.passage, lang:materials.lang, clips:raw.recording.clips,
        clipSources:raw.recording.clipSources, timings:raw.recording.timings, voice:raw.recording.voice
      },languages);
      draft.recording = {clips, clipSources, timings, voice};
    }
    return draft;
  }
  function recording(draft) {
    return draft.recording ? {...draft.recording, text:draft.input.passage, lang:draft.input.lang} : null;
  }
  // Review can hand the editor to another tab or save it as a private file.
  // Project the same teacher choices in both cases, without a result payload.
  function practice(source) {
    const review = common ? require('./packets_class_review.js') : root.AlloPacketClassReview;
    if (!record(source) || !record(source.inputs)) invalid();
    const {inputs, personal, trial, mixed, targeted, fresh} = source;
    for (const flag of [mixed,targeted,fresh]) if (flag !== undefined && flag !== true) invalid();
    const group = kit.roster(source.roster);
    if (group.students.some(s=>!s.profile.focus || s.checkIn || s.kept)) invalid();
    if (trial !== undefined && (mixed || personal !== undefined || targeted || fresh)) invalid();
    if (fresh && (targeted || personal !== undefined || group.students.length !== 1 ||
        group.students[0].profile.focus === 'read_along')) invalid();
    if (mixed && personal === undefined) invalid();
    const plan = review.draftPlan(group,trial);
    const types = new Set(plan.students.map(s=>kit.material(s.profile.focus)));
    if (types.has('passage')) types.add('lang');
    if (types.has('manip')) types.add('manipLabelMode');
    if (inputs.words && plan.students.some(s=>s.profile.focus === 'vocab_meaning')) types.add('choices');
    if (Object.keys(inputs).some(key=>!types.has(key))) invalid();
    const lesson = {mode:plan.trial ? 'trial' : mixed ? 'mixed' : targeted || personal ? 'items' : 'regular',
      today:'',people:group.students.map(({code})=>({code,included:true,profile:plan.overrides.get(code) || {}}))};
    if (personal !== undefined) {
      if (targeted || (!mixed && Object.keys(inputs).length)) invalid();
      const lists = review.personalDraft(group,personal).personal;
      lesson.lists = lists.map(({code,focus,items,choices})=>({code,words:'',facts:'',
        [kit.material(focus)]:items.join(', '),choices:choices.join(', '),
        ...(mixed ? {focus,useClass:false} : {})}));
    }
    const raw = {kind,version:1,saved:Date.now(),title:'',sample:false,group,lesson,
      input:{words:'',facts:'',passage:'',lang:'en',...inputs}};
    if (source.recording !== undefined) {
      if (!types.has('passage') || !inputs.passage || !inputs.lang) invalid();
      raw.recording = source.recording;
    }
    return clean(raw);
  }
  function encode(fields) {
    const draft = clean({...fields, kind, version:1, saved:Date.now()});
    const body = JSON.stringify(draft);
    if (new TextEncoder().encode(body).length > maxBytes)
      throw Error('This draft is too large. Save it without the recordings or use shorter lists.');
    const day = new Date(draft.saved), pad = n => String(n).padStart(2,'0');
    const stamp = day.getFullYear() + '-' + pad(day.getMonth()+1) + '-' + pad(day.getDate()) +
      '-' + pad(day.getHours()) + pad(day.getMinutes());
    const title = draft.title.replace(/[^\p{L}\p{M}\p{N}]+/gu,'-').replace(/^-|-$/g,'');
    return {body, name:'Packets-lesson-draft-' + (title ? title + '-' : '') + stamp + '.json'};
  }
  function decode(raw) {
    let data;
    try { data = JSON.parse(raw.trimStart(), (k, v) => (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v); } catch (_) { invalid(); }
    return clean(data);
  }
  // Reuse is deliberately one-way. No code name, list, support or activity
  // can cross into another class when copying shared materials.
  function shared(draft, visible) {
    if (draft.lesson.mode !== 'regular' || draft.lesson.lists)
      throw Error('For a trial or individual practice, open the draft itself from Choose your class. Only regular class materials can be reused here.');
    const items = [];
    for (const key of Object.keys(limits)) {
      if (!visible.includes(key) || !String(draft.input[key] || '').trim()) continue;
      const item = {key, value:draft.input[key]};
      if (key === 'passage') { item.lang = draft.input.lang; item.recording = recording(draft); }
      if (key === 'words' && draft.input.choices) item.choices = draft.input.choices;
      if (key === 'manip' && draft.input.manipLabelMode) item.manipLabelMode = draft.input.manipLabelMode;
      items.push(item);
    }
    if (!items.length) throw Error('This draft has no materials for today’s activities. Check the activity above or choose a different draft.');
    return items;
  }
  function mount({$, add, button, say, show, save, task, problem, reading, materials, edits,
      getClass, setClass, isSample}) {
    const tools = $('draft-tools'), host = $('reuse-preview'), file = $('draft-file');
    const labels = {words:'English words', facts:'Math facts', passage:'Passage', manip:'Visual math problems'};
    const boxes = {words:'word-box', facts:'fact-box', passage:'passage-box', manip:'manip-box'};
    const inputs = () => ({words:$('words').value, facts:$('facts').value, passage:$('passage').value, lang:$('lang').value,
      ...($('manip') && $('manip').value ? {manip:$('manip').value} : {}),
      ...($('manip-label-mode') && $('manip-label-mode').value && $('manip-label-mode').value !== 'auto' ? {manipLabelMode:$('manip-label-mode').value} : {}),
      ...($('class-choices').value ? {choices:$('class-choices').value} : {})});
    const visible = () => Object.keys(boxes).filter(k => $(boxes[k]) && !$(boxes[k]).hidden);
    const status = message => say('draft-status',message);
    let baseline, canReuse = false;
    const recordings = new WeakMap();
    const signature = () => {
      const source = reading.recording;
      if (source && !recordings.has(source)) recordings.set(source,reading.serial);
      return JSON.stringify([inputs(),source && recordings.get(source),materials.snapshot()]);
    };
    const dirty = () => !!getClass() && !isSample() && baseline !== undefined && signature() !== baseline;
    function warn(event) {
      if (!dirty()) return;
      event.preventDefault();
      event.returnValue = '';
    }
    function completed() {
      if (getClass()) baseline = signature();
    }
    function dismiss() {
      show('reuse-preview', false);
      host.replaceChildren();
    }
    function reset() {
      root.removeEventListener('beforeunload',warn);
      baseline = undefined;
      tools.open = false;
      $('draft-name').value = '';
      $('draft-clips').checked = true;
      status('');
      dismiss();
      show('draft-resumed',false);
      say('draft-caption','');
      say('draft-instructions','');
    }
    function visit(page) {
      dismiss();
      tools.open = false;
      status('');
      if (page !== 'materials' && page !== 'review') return;
      if (baseline === undefined) {
        completed();
        root.addEventListener('beforeunload',warn);
      }
      const lesson = materials.snapshot();
      canReuse = page === 'materials' && (!lesson.lists || lesson.mode === 'mixed');
      $(page).appendChild(tools);
      say('draft-summary',canReuse ? 'Save for later or reuse materials' : 'Save for later');
      show('reuse-draft',canReuse);
      update();
    }
    function matches() {
      return audio.match(reading.recording,$('passage').value,$('lang').value);
    }
    function update() {
      if (!reading.recording) { show('draft-clips-label',false); return; }
      const part = matches();
      show('draft-clips-label',true);
      $('draft-clips').disabled = !part.count;
      say('draft-clips-text',part.count ? 'Include matching recordings (' + part.count + ' of ' + part.total + ' sentences)' :
        'No recordings match this text and language. This draft will save the text only.');
    }
    tools.ontoggle = () => {
      if (tools.open) update();
      else dismiss();
    };
    function changed() {
      if (!getClass()) return;
      if (tools.open) update();
      if (!host.hidden) dismiss();
      status('');
    }
    $('draft-name').oninput = $('draft-clips').onchange = () => status('');
    $('save-draft').onclick = () => task(() => {
      const include = $('draft-clips').checked && matches().count;
      const result = encode({title:$('draft-name').value, group:getClass(), sample:isSample(),
        input:inputs(), lesson:materials.snapshot(), recording:include ? reading.recording : undefined});
      save(result.name,result.body);
      dismiss();
      completed();
      edits.drafted();
      status('Draft download requested. Keep it private. Use Open class file to continue later.' +
        (reading.recording && !include ? ' This copy has no recordings.' : ''));
    });
    async function resume(draft, launch) {
      let source = recording(draft);
      // Decode before replacing any editor state. Never play a file on open.
      if (source) {
        try { await reading.checkAudio(source); }
        catch (err) {
          if (!root.confirm(err.message + '\n\nOpen the class and materials without recordings? The original file will stay the same.')) return;
          source = null;
        }
      }
      setClass(draft.group,draft.sample);
      $('draft-name').value = draft.title;
      for (const id of ['words','facts']) $(id).value = draft.input[id];
      if ($('manip')) $('manip').value = draft.input.manip || '';
      if ($('manip-label-mode')) $('manip-label-mode').value = draft.input.manipLabelMode || 'auto';
      $('class-choices').value = draft.input.choices || '';
      reading.restore(draft.input.passage,draft.input.lang,source);
      materials.restore(draft.lesson,!!launch);
      if (launch && !draft.recording && launch.fresh) {
        const student = draft.group.students[0], type = kit.material(student.profile.focus);
        say('draft-caption','Different ' + type + ' for ' + student.code);
        say('draft-instructions',(draft.input[type] ? 'These come from your class list, with recently practiced items left out. ' :
          'Enter a different list. ') + 'This lesson starts with the usual level and supports.');
        show('draft-resumed',true);
        return;
      }
      if (launch && (!draft.recording || source)) return;
      const when = new Date(draft.saved).toLocaleDateString();
      const type = draft.lesson.mode === 'trial' ? 'One-lesson trial' :
        draft.lesson.mode === 'items' ? 'Individual practice' : draft.lesson.mode === 'mixed' ? 'Class practice and retries' : 'Lesson draft';
      say('draft-caption',[draft.sample && 'Sample class', draft.title, type, when].filter(Boolean).join(' · '));
      const instructions = draft.lesson.mode === 'trial' ?
        'For this lesson only. Compare returns with your original class file.' :
        'Using the settings saved in this draft. Check who is included before sharing.';
      say('draft-instructions', (draft.recording && !source ? 'Opened without recordings. ' : '') + instructions);
      show('draft-resumed',true);
    }
    function write(items) {
      for (const item of items) {
        if (item.key === 'passage') reading.restore(item.value,item.lang,item.recording);
        else if ($(item.key)) $(item.key).value = item.value;
        if (item.key === 'words') $('class-choices').value = item.choices || '';
        if (item.key === 'manip' && $('manip-label-mode')) $('manip-label-mode').value = item.manipLabelMode || 'auto';
      }
      materials.refresh();
      update();
    }
    function preview(draft) {
      const items = shared(draft,visible());
      const start = signature();
      const heading = add(host,'h3',draft.title || 'Choose materials');
      heading.tabIndex = -1;
      add(host,'p','Only checked materials will change. This class keeps its students and settings.','small');
      const checks = items.map(item => {
        const key = item.key;
        const replace = !!$(key).value || (key === 'passage' && !!reading.recording) ||
          (key === 'words' && !!$('class-choices').value);
        const label = add(host,'label','','ack');
        const box = add(label,'input');
        box.type = 'checkbox';
        box.checked = !replace;
        const description = key === 'passage' ? ' · ' + languages[item.lang] +
          (item.recording ? ' with recordings' : ' without recordings') : '';
        add(label,'span',(replace ? 'Replace ' : 'Add ') + labels[key] + description);
        function material(caption,value) {
          const box = add(host,'p','','small reuse-item');
          add(box,'strong',caption);
          const details = add(box,'bdi',value);
          details.dir = 'auto';
        }
        if (replace) material(key === 'passage' && reading.recording ? 'Now · includes a recording' : 'Now',$(key).value);
        if (key === 'words' && $('class-choices').value) material('Now · answer choices only',$('class-choices').value);
        material('From the draft',item.value);
        if (item.choices) material('From the draft · answer choices only',item.choices);
        return box;
      });
      const buttons = add(host,'div','','actions');
      const apply = button(buttons,'Use selected materials', () => task(async () => {
        if (start !== signature()) {
          dismiss();
          status('Your lesson changed. Choose the draft again to check what will be replaced.');
          return;
        }
        const selected = items.filter((item,i) => checks[i].checked);
        const old = selected.map(({key}) => ({key,value:$(key).value,lang:$('lang').value,
          recording:reading.recording,choices:$('class-choices').value,
          manipLabelMode:$('manip-label-mode') ? $('manip-label-mode').value : 'auto'}));
        for (const item of selected) if (item.recording) {
          try { await reading.checkAudio(item.recording); }
          catch (err) {
            if (!root.confirm(err.message + '\n\nUse the passage without recordings? This also removes any recording on the current passage.')) return;
            // Leave the preview intact so a cancelled import can be retried.
            selected[selected.indexOf(item)] = {...item,recording:null};
          }
        }
        write(selected);
        const applied = signature();
        host.replaceChildren();
        status('Added ' + selected.map(i=>labels[i.key].toLowerCase() +
          (i.key === 'passage' && !i.recording ? ' without recordings' : '')).join(', ') + '. Review the materials above.');
        const undo = button(host,'Undo material changes', () => {
          if (signature() === applied) { write(old); status('Your previous materials are back.'); }
          else status('Your lesson changed. Check the materials above.');
          dismiss();
          $('reuse-draft').focus();
        });
        undo.className = 'bare';
        root.setTimeout(() => undo.focus(),0);
      }));
      apply.className = 'btn btn-primary';
      const check = () => { apply.disabled = !checks.some(el => el.checked); };
      for (const input of checks) input.onchange = check;
      check();
      button(buttons,'Cancel', () => { dismiss(); $('reuse-draft').focus(); }).className = 'bare';
      show('reuse-preview',true);
      for (const box of host.querySelectorAll('.reuse-item')) if (box.scrollHeight > box.clientHeight) box.tabIndex = 0;
      root.setTimeout(() => { heading.focus(); host.scrollIntoView({block:'nearest'}); },0);
    }
    $('reuse-draft').onclick = () => {
      if (!canReuse) return;
      problem('');
      if (!visible().length) return problem('Choose at least one student who uses shared materials. Individual lists stay separate.');
      file.click();
    };
    file.onchange = () => {
      const chosen = file.files[0];
      file.value = '';
      if (!chosen || !canReuse) return;
      task(async () => {
        dismiss();
        status('');
        preview(await root.AlloPacketClassImport.openDraft(chosen));
      });
    };
    return {reset,visit,resume,changed,dirty,completed,inputs};
  }
  const api = {kind, maxBytes, languages, clean, encode, decode, recording, practice, shared, mount};
  if (common) module.exports = api;
  else root.AlloPacketClassDraft = api;
})(typeof window === 'undefined' ? globalThis : window);
