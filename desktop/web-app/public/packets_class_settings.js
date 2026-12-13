// Keep the last opened or downloaded class in this tab only. Compare exact
// overrides as well as effective settings so "inherit" remains meaningful.
(function (root) {
  'use strict';
  const common = typeof module === 'object' && module.exports;
  const kit = common ? require('./packets_class.js') : root.AlloPacketClass;
  const names = { focus:'Practice', difficulty:'Difficulty', wordStage:'Word stage', count:'Item limit', language:'Language help', ...kit.supports };
  const keys = Object.keys(names);
  function describe(k, value, base) {
    const item = value ?? base[k];
    const label = k === 'focus' ? kit.focus[item] : k === 'difficulty' ? kit.difficulty[item] :
      k === 'wordStage' ? ((kit.wordStage && kit.wordStage[item || '']) || 'Any stage') :
      k === 'language' ? kit.language[item] : k === 'count' ? String(item) : item ? 'On' : 'Off';
    return value === undefined ? 'Class (' + label + ')' : label;
  }
  function compare(before, group) {
    const previous = { ...kit.defaults, ...before.defaults }, now = { ...kit.defaults, ...group.defaults };
    const changes = (a,b) => keys.filter(k => a[k] !== b[k]).map(k =>
      names[k] + ' · ' + describe(k,a[k],previous) + ' → ' + describe(k,b[k],now));
    const defaults = changes(previous,now);
    const students = [], affected = [], ending = [];
    const byCode = new Map(before.students.map(s=>[s.code,s]));
    for (const student of group.students) {
      const code = student.code, old = byCode.get(code);
      if (!old) throw Error('Open the same class to compare learning settings.');
      const lines = changes(old.profile,student.profile);
      const a = kit.resolve(before,old), b = kit.resolve(group,student);
      const was = kit.checkInFor(old,a), active = kit.checkInFor(student,b);
      if (was && !was.reviewed && !active) ending.push(code);
      // A manual edit can temporarily put a follow-up on hold. A deliberate
      // review decision can also change the record without changing a level.
      const decision = (old.checkIn?.since !== student.checkIn?.since ||
        old.checkIn?.reviewed !== student.checkIn?.reviewed);
      if (decision) lines.push(active ? active.reviewed ? 'Follow-up completed' : 'New follow-up' : 'Follow-up removed');
      if (old.kept?.through !== student.kept?.through)
        lines.push(kit.keptFor(student,b) ? 'Reviewed and kept current practice' : 'Previous review cleared');
      if (lines.length) students.push({code,lines});
      if (lines.length || keys.some(k => a[k] !== b[k])) affected.push(code);
    }
    return {defaults, students, affected, ending};
  }
  function restore(before, group, code) {
    if (code == null) {
      group.defaults = { ...before.defaults };
      return;
    }
    const student = group.students.find(s => s.code === code);
    const old = before.students.find(s => s.code === code);
    if (!student || !old) throw Error('Check the code name in this class.');
    student.profile = { ...old.profile };
    if (old.checkIn) student.checkIn = kit.checkInFor(old,kit.resolve(before,old));
    else delete student.checkIn;
    if (old.kept) student.kept = kit.keptFor(old,kit.resolve(before,old));
    else delete student.kept;
  }
  function mount({$, add, say, show, many, button, getClass, rebuild, isSample}) {
    let before, dirty = false, downloaded = false, draft, inDraft = false;
    const box = $('setting-edits'), host = $('setting-edits-list');
    function warn(e) {
      e.preventDefault();
      e.returnValue = '';
    }
    function reset(group, saved = false) {
      before = group && kit.roster(group);
      downloaded = saved;
      draft = null;
      box.open = false;
      update();
    }
    function update() {
      const group = getClass();
      const diff = before && group && compare(before, group);
      dirty = !!(diff && (diff.defaults.length || diff.students.length));
      inDraft = !!(dirty && draft && draft === JSON.stringify(kit.teacherFile(group)));
      if (dirty && !isSample() && !inDraft) root.addEventListener('beforeunload',warn);
      else root.removeEventListener('beforeunload',warn);
      host.replaceChildren();
      show('setting-edits',dirty);
      say('class-save-note',inDraft ? 'Your lesson draft includes these settings. Save class settings to use them for other lessons.' :
        dirty ? 'These changes are in this tab. Save class settings to keep them.' :
        downloaded ? 'Download requested. Keep the teacher file private.' : 'Save class settings to reuse them next time.');
      if (!dirty) { box.open = false; return; }
      say('setting-edits-title',(inDraft ? 'Review changes in the draft' : 'Review unsaved changes') +
        (diff.affected.length ? ' · ' + many(diff.affected.length,'student') : ''));
      if (diff.ending.length) add(host,'p','Saving these settings ends the previous follow-up for ' + diff.ending.join(', ') + '.', 'brief');
      function item(label, lines, code) {
        const row = add(host,'div','', 'setting-diff');
        add(row,'strong',label);
        const list = add(row,'ul');
        lines.forEach(line=>add(list,'li',line));
        button(row,code ? 'Undo edits for ' + code : 'Undo class defaults',() => {
          restore(before,group,code);
          rebuild();
          if (dirty) $('setting-edits-title').focus();
          else $('save-class').focus();
        }).className = 'bare';
      }
      if (diff.defaults.length) {
        item('Class defaults',diff.defaults);
        add(host,'p','Individual choices take priority over class defaults.', 'small');
      }
      for (const {code,lines} of diff.students) item(code,lines,code);
    }
    function saved() {
      const group = getClass();
      // Finish only the mismatched follow-ups when the teacher chooses to save.
      for (const s of group.students) {
        const p = kit.resolve(group,s);
        if (!kit.checkInFor(s,p)) delete s.checkIn;
        if (!kit.keptFor(s,p)) delete s.kept;
      }
      reset(group,true);
    }
    function drafted() {
      draft = JSON.stringify(kit.teacherFile(getClass()));
      update();
    }
    function canLeave(lesson) {
      if (isSample()) return true;
      if (lesson) return root.confirm('Discard this unfinished lesson' + (dirty && !inDraft ? ' and unsaved class settings' : '') +
        '? Cancel to keep working or save a lesson draft under Add materials.');
      return !dirty || inDraft || root.confirm('Change class and discard unsaved settings? Cancel to keep editing or save a copy.');
    }
    return {reset,update,saved,drafted,canLeave};
  }
  const api = { compare,restore,mount };
  if (common) module.exports = api;
  else root.AlloPacketClassSettings = api;
})(typeof window === 'undefined' ? globalThis : window);
