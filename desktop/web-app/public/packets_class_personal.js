// The weekly draft keeps one editable list per student until the teacher saves a private copy.
// No result, review history or list belonging to a classmate goes into a lesson.
(function (w) {
  'use strict';
  const kit = w.AlloPacketClass, build = w.AlloPacketClassBuild;
  const foldCodeSearch = (s) => {
    let t = String(s == null ? '' : s).trim().toLowerCase();
    if (t.normalize) {
      t = t.normalize('NFD').replace(/[\u0300-\u036f\u064B-\u065F\u0670\u0640]/g, '').normalize('NFC');
    }
    return t.replace(/[\u0622\u0623\u0625\u0671]/g, '\u0627').replace(/\u0649/g, '\u064A');
  };
  const batch = 8;
  // Shared by weekly follow-ups and one-off lists. The builder needs the
  // answer pool, but the lesson limit must only count the teacher's targets.
  function inspect(type, value, vocabulary, choices = '') {
    const {count, repeated, words} = build.inspect(type, value);
    const list = {type, value, count, repeated};
    if (!vocabulary || count >= 4) return list;
    list.targets = words;
    if (!choices.trim()) return list;
    const prefix = value + ', ';
    list.value = prefix + choices;
    try {
      list.choices = build.inspect('words',list.value).count - count;
      if (!list.choices) throw Error('Choose words outside the practice list or leave this blank to use the word bank.');
    }
    catch (err) {
      err.targets = words;
      if (Number.isInteger(err.start)) { err.start -= prefix.length; err.end -= prefix.length; }
      throw err;
    }
    return list;
  }
  function create({$, add, button, many, say, show, changed}) {
    const cards = new Map();
    let limit = batch, mixed = false;
    // Offer only teacher-entered shared words, never a classmate's list.
    function choiceOffer(area, extra) {
      let suggested = [];
      const offer = button(area,'',() => {
        if (offer.hidden || extra.value.trim()) return;
        extra.value = suggested.join(', ');
        extra.oninput();
        extra.focus();
      });
      offer.className = 'bare';
      offer.hidden = true;
      return targets => {
        offer.hidden = true;
        if (!targets || extra.value.trim() || !$('words').value.trim()) return;
        const need = 4 - targets.length;
        let words;
        try { words = build.inspect('words',$('words').value).words; }
        catch (_) { return; }
        suggested = words.filter(word => !targets.includes(word)).slice(0,need);
        if (suggested.length !== need) return;
        offer.textContent = 'Use ' + many(need,'word') + ' from the class list';
        offer.hidden = false;
      };
    }
    const uses = row => {
      const c = cards.get(row.code);
      return !!c && kit.material(row.profile.focus) !== 'passage' &&
        (!mixed || (row.profile.focus === c.focus && !c.shared.checked));
    };
    function clear() {
      cards.clear();
      mixed = false;
      $('weekly-retries').open = false;
      show('weekly-retries',false);
      $('passage-box').before($('personal-lists'));
      $('personal-rows').replaceChildren();
      $('personal-find').value = '';
      $('personal-help').open = false;
      limit = batch;
      show('personal-lists', false);
    }
    function draw() {
      const q = foldCodeSearch($('personal-find').value);
      let total = 0, found = 0, missing = 0, using = 0;
      for (const c of cards.values()) {
        const matches = c.visible && foldCodeSearch(c.code).includes(q);
        if (c.visible) total++;
        if (c.active) { using++; if (c.error) missing++; }
        if (matches) found++;
        c.host.hidden = !matches || found > limit;
      }
      show('weekly-retries',mixed && total > 0);
      if (mixed) {
        const title = (using ? 'Check ' + many(using,'retry list') : 'Review retry lists') +
          (total > using ? ' · ' + (total - using) + ' using class materials' : '') +
          (missing ? ' · ' + missing + ' to fix' : '');
        if ($('weekly-retry-heading').textContent !== title) say('weekly-retry-heading',title);
      }
      show('personal-lists', total > 0);
      show('personal-find-label', total > batch || !!q);
      show('personal-more', found > limit);
      if (found > limit) say('personal-more', 'Show ' + Math.min(batch,found-limit) + ' more · ' + (found-limit) + ' left');
      const count = q ? (found ? many(found,'match','matches') : 'No matching code name') +
        (mixed ? ' · Searching does not change who gets a lesson.' : ' · All ' + total + ' selected lists will be reviewed.') :
        (total > limit ? 'Showing ' + limit + ' of ' + total + ' lists' : many(total,'list') + ' to review');
      const note = !q && mixed && total <= limit ? '' : count + (missing ? ' · ' + missing + ' to fix' : '');
      if ($('personal-count').textContent !== note) say('personal-count', note);
    }
    function check(c) {
      c.error = null;
      c.input.removeAttribute('aria-invalid');
      c.extra.removeAttribute('aria-invalid');
      c.extraLabel.hidden = true;
      const vocabulary = c.profile.focus === 'vocab_meaning';
      const value = c.input.value;
      try {
        const result = inspect(c.type,value,vocabulary,c.extra.value);
        const count = result.count, used = Math.min(c.profile.count, count);
        c.extraLabel.hidden = !result.targets;
        c.list = result;
        c.status.textContent = (used < count ? 'Only the first ' + used + ' of ' + count :
          many(count, c.type === 'facts' ? 'fact' : 'word')) + ' for practice.' +
          (result.repeated ? ' Repeats removed.' : '') +
          (result.choices ? ' ' + result.choices + ' for answer choices only.' :
            result.targets ? ' Possible answers come from the word bank.' : '');
        const preview = value.trim().replace(/\s+/g, ' ');
        c.preview.textContent = preview.slice(0,85) + (preview.length > 85 ? '…' : '');
      } catch (err) {
        const field = err.targets ? c.extra : c.input;
        c.extraLabel.hidden = !err.targets;
        c.list = null;
        c.error = {field, err};
        c.preview.textContent = 'Needs a fix · ' + err.message;
        c.status.textContent = err.message;
        field.setAttribute('aria-invalid','true');
      }
      if (c.offer) c.offer(c.list?.targets);
      c.status.classList.toggle('warning', !!c.error);
      c.host.classList.toggle('needs-input', !!c.error);
    }
    function start(lists, saved = false, withClass = false) {
      clear();
      mixed = withClass;
      if (mixed) $('weekly-retries').appendChild($('personal-lists'));
      for (const list of lists) {
        const {code, focus, choices} = list, index = cards.size;
        const host = add($('personal-rows'), 'details', '', 'personal-list');
        host.setAttribute('name', 'personal-targets');
        const summary = add(host, 'summary');
        add(summary, 'bdi', code);
        const activity = add(summary, 'span', '', 'personal-activity');
        const preview = add(summary, 'span', '', 'small');
        let shared;
        if (mixed) {
          const label = add(host,'label','','ack');
          shared = add(label,'input');
          shared.type = 'checkbox';
          shared.checked = saved && list.useClass;
          add(label,'span','Use class materials for ' + code + ' instead');
          shared.onchange = () => changed();
        }
        const fields = add(host,'div');
        const caption = add(fields, 'label');
        const input = add(fields, 'textarea');
        input.id = 'personal-input-' + index;
        input.rows = 2;
        input.spellcheck = false;
        caption.htmlFor = input.id;
        const extraLabel = add(fields, 'label', 'Extra words for answer choices only');
        const extra = add(extraLabel, 'textarea');
        extra.rows = 1;
        extra.spellcheck = false;
        extra.maxLength = 1800;
        const extraValue = choices;
        extra.value = extraValue;
        const offer = mixed && choiceOffer(fields,extra);
        const status = add(fields, 'p', '', 'small material-status');
        status.id = 'personal-status-' + index;
        status.setAttribute('role','status');
        for (const el of [input, extra]) el.setAttribute('aria-describedby', status.id);
        const original = saved ? '' : list.facts ? 'facts' : 'words';
        const initial = {words:list.words, facts:list.facts};
        const c = {code, host, summary, activity, preview, input, caption, extraLabel, extra, offer, status, focus, shared, fields,
          values:{...initial}, active:false};
        cards.set(code,c);
        input.oninput = extra.oninput = () => {
          c.values[c.type] = input.value;
          check(c);
          draw();
        };
        const undo = button(fields, saved ? 'Restore saved list' : 'Restore suggested items', () => {
          input.value = initial[c.type];
          if (c.type === 'words') extra.value = extraValue;
          input.oninput();
          input.focus();
        });
        undo.className = 'bare';
        c.undo = undo;
        c.original = original;
      }
    }
    function refresh(rows) {
      if (!cards.size) return;
      for (const row of rows) {
        const c = cards.get(row.code);
        if (!c) continue;
        const type = kit.material(row.profile.focus);
        // A passage, if selected by the teacher, uses the standard passage field.
        c.visible = row.included && (mixed ? row.profile.focus === c.focus : type !== 'passage');
        c.active = row.included && uses(row);
        c.fields.hidden = !c.active;
        if (!c.active) {
          c.host.classList.remove('needs-input');
          c.activity.textContent = ' · Class materials';
          c.preview.textContent = 'Open to return to the retry list.';
          continue;
        }
        c.profile = row.profile;
        if (c.type !== type) {
          c.type = type;
          c.input.value = c.values[type];
          c.input.maxLength = $(type).maxLength;
          c.caption.textContent = (type === 'facts' ? 'Math facts' : 'English words') + ' for ' + c.code;
          c.undo.hidden = !!c.original && c.original !== type;
        }
        c.activity.textContent = ' · ' + kit.focus[c.profile.focus];
        check(c);
      }
      draw();
    }
    function edit(code, invalid) {
      const c = cards.get(code);
      if (!c?.active) return false;
      $('personal-find').value = '';
      const visible = Array.from(cards.values()).filter(r => r.visible);
      limit = Math.max(limit, batch * Math.ceil((visible.indexOf(c) + 1) / batch));
      draw();
      if (mixed) $('weekly-retries').open = true;
      c.host.open = true;
      const {field,err} = invalid && c.error || {field:c.input};
      field.focus();
      if (Number.isInteger(err?.start)) field.setSelectionRange(err.start,err.end);
      field.scrollIntoView({block:'center'});
      return true;
    }
    function validate() {
      const lists = new Map();
      for (const c of cards.values()) {
        if (!c.active) continue;
        if (c.error) { edit(c.code,true); return null; }
        lists.set(c.code,mixed ? {...c.list,targeted:true} : c.list);
      }
      return lists;
    }
    $('personal-find').oninput = () => { limit = batch; draw(); };
    $('personal-find').addEventListener('keydown', (ev) => {
      if (ev.key === 'Escape' && !ev.repeat && !ev.isComposing && ev.keyCode !== 229 && !ev.ctrlKey && !ev.metaKey && !ev.altKey && $('personal-find').value) {
        ev.preventDefault();
        $('personal-find').value = '';
        limit = batch;
        draw();
      }
    });
    $('personal-more').onclick = () => {
      const next = new Set(Array.from(cards.values()).filter(c => c.host.hidden));
      limit += batch;
      draw();
      Array.from(next).find(c => !c.host.hidden)?.summary.focus();
    };
    const snapshot = () => Array.from(cards.values(), c => ({code:c.code, ...c.values, choices:c.extra.value,
      ...(mixed ? {focus:c.focus,useClass:c.shared.checked} : {})}));
    function restoreRetries() {
      if (mixed) for (const c of cards.values()) c.shared.checked = false;
    }
    function updateOffers() {
      if (mixed) for (const c of cards.values()) if (c.active) c.offer(c.list?.targets);
    }
    return {start, clear, refresh, validate, edit, snapshot, inspect, uses, restoreRetries, choiceOffer, updateOffers,
      active:() => cards.size > 0, mixed:() => mixed, has:code => cards.has(code),
      changed:() => mixed && [...cards.values()].some(c=>c.shared.checked)};
  }
  w.AlloPacketClassPersonal = {create};
})(window);
