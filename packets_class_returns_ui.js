// The same return list serves downloaded assignments and optional Class Mailbox links.
// Keep the visible rows alive through a refresh, including expanded results and keyboard focus.
(function (w) {
  'use strict';
  const kit = w.AlloPacketClass, returns = w.AlloPacketClassReturns;
  const foldCodeSearch = (s) => {
    let t = String(s == null ? '' : s).trim().toLowerCase();
    if (t.normalize) {
      t = t.normalize('NFD').replace(/[\u0300-\u036f\u064B-\u065F\u0670\u0640]/g, '').normalize('NFC');
    }
    return t.replace(/[\u0622\u0623\u0625\u0671]/g, '\u0627').replace(/\u0649/g, '\u064A');
  };
  function mount({ $, add, button, detail, many, show, say, followup, closeLink }) {
    const cards = new Map(), groups = new Map(), copied = new Set();
    const buttons = ['all', 'waiting', 'received', 'copy'];
    const batch = 8;
    let state, filter, limit, usedScan;
    const scan = w.AlloPacketClassScan.mount({$, say, show,
      linkFor:card => state?.live && state.links.get(card.id),
      shared:card => markCopied(card,true)});
    function clear() {
      scan.close();
      usedScan = false;
      cards.clear(); groups.clear(); copied.clear();
      state = null;
      filter = 'all'; limit = batch;
      $('returns').replaceChildren();
      $('return-find').value = '';
      show('copy-status', false);
      say('copy-status', '');
      show('file-report', false);
      say('file-report', '');
    }
    function choose(next) {
      filter = next;
      limit = batch;
      showRows();
    }
    for (const id of buttons) $('view-' + id).onclick = () => choose(id);
    $('return-find').oninput = () => choose(filter);
    $('return-find').addEventListener('keydown', (ev) => {
      if (ev.key === 'Escape' && !ev.repeat && !ev.isComposing && ev.keyCode !== 229 && !ev.ctrlKey && !ev.metaKey && !ev.altKey && $('return-find').value) {
        ev.preventDefault();
        $('return-find').value = '';
        choose(filter);
      }
    });
    $('return-show-all').onclick = () => {
      $('return-find').value = '';
      choose('all');
      $('view-all').focus();
    };
    $('more-returns').onclick = () => {
      const previous = new Set(Array.from(groups.values()).filter(g => !g.host.hidden));
      limit += batch;
      showRows();
      const next = Array.from(groups.values()).find(g => !previous.has(g) && !g.host.hidden);
      if (next) next.heading.focus();
    };
    function showRows() {
      if (!state) return;
      const {rows, received, combined} = state;
      const find = foldCodeSearch($('return-find').value);
      let matches = 0, toCopy = 0;
      const focused = $('returns').ownerDocument.activeElement;
      for (const [code, group] of groups) {
        let any = false, done = 0;
        for (const card of group.cards) {
          const back = received.has(card.id);
          if (back) done++;
          const needed = card.openLink && !back && !copied.has(card.id);
          if (needed) toCopy++;
          const visible = filter === 'all' || (filter === 'waiting' && !back) ||
            (filter === 'received' && back) || (filter === 'copy' && needed);
          card.row.hidden = !visible;
          any = any || visible;
        }
        if (combined) group.heading.textContent = code + ' · ' + done + ' of ' + group.cards.length + ' received';
        const match = any && foldCodeSearch(code).includes(find);
        if (match) matches++;
        group.host.hidden = !match || matches > limit;
        for (const card of group.cards) {
          if (card.manual && (group.host.hidden || card.row.hidden)) card.manual.replaceChildren();
        }
      }
      for (const id of buttons) $('view-' + id).setAttribute('aria-pressed', String(filter === id));
      say('view-all', 'All ' + rows.length);
      say('view-waiting', 'Waiting ' + (rows.length - received.size));
      say('view-received', 'Received ' + received.size);
      say('view-copy', 'To share ' + toCopy);
      show('view-copy', (state.live && toCopy > 0) || filter === 'copy');
      show('return-filters', rows.length > 1);
      show('return-search', groups.size > 7);
      show('no-returns', matches === 0);
      if (!matches) say('return-empty', find ? 'No code names match this view.' :
        filter === 'waiting' ? 'Every lesson has a return.' :
        filter === 'copy' ? 'No more open links to share for students still waiting.' : 'No results received yet.');
      scan.check();
      show('more-returns', matches > limit);
      if (matches > limit) say('more-returns', 'Show ' + Math.min(matches - limit, batch) + ' more · ' + (matches - limit) + ' left');
      if (focused && focused.closest('[hidden]') && $('returns').contains(focused)) {
        ($('return-filters').hidden ? $('dashboard').querySelector('h2') : $('view-' + filter)).focus({preventScroll:true});
      }
    }
    function markCopied(card,viaScan = false) {
      copied.add(card.id);
      card.manual.replaceChildren();
      if (viaScan) {
        usedScan = true;
        card.scan.textContent = 'Show QR again';
        card.scan.setAttribute('aria-label','Show QR again for ' + card.code);
      } else card.copy.textContent = 'Copy again for ' + card.code;
      card.copy.classList.add('copied');
      show('return-help', false);
      show('copy-status', true);
      say('copy-status', card.code + ' · ' + copied.size + ' of ' +
        state.rows.length + (usedScan ? ' copied or shared by QR. Check returns for completed work.' : ' copied here. Share privately.'));
      showRows();
      if (filter === 'copy') {
        const next = Array.from(cards.values()).find(c => c.openLink && !c.row.closest('[hidden]'));
        (next?.copy || $('return-show-all')).focus();
      } else (viaScan ? card.scan : card.copy).focus({preventScroll:true});
    }
    function linkActions(card) {
      const {code, id, row} = card;
      const actions = add(row, 'div', '', 'class-tools return-links');
      card.actions = actions;
      card.copy = button(actions, 'Copy link for ' + code, async () => {
        const link = state.links.get(id);
        if (!link || !card.openLink) return;
        if (card.expires <= Date.now()) { update(state); return; }
        let copiedOk = false;
        try {
          if (w.navigator && w.navigator.clipboard && typeof w.navigator.clipboard.writeText === 'function') {
            await w.navigator.clipboard.writeText(link);
            copiedOk = true;
          }
        } catch (_) {}
        if (!copiedOk) {
          try {
            const d = w.document;
            if (d && d.body && typeof d.execCommand === 'function') {
              const prev = d.activeElement;
              const ta = d.createElement('textarea');
              ta.value = link;
              ta.readOnly = true;
              ta.style.position = 'fixed'; ta.style.top = '-9999px'; ta.style.left = '-9999px'; ta.style.opacity = '0';
              d.body.appendChild(ta);
              ta.focus();
              ta.select();
              try { copiedOk = !!d.execCommand('copy'); } catch (_) { copiedOk = false; }
              d.body.removeChild(ta);
              if (prev && typeof prev.focus === 'function') { try { prev.focus(); } catch (_) {} }
            }
          } catch (_) { copiedOk = false; }
        }
        if (copiedOk) {
          if (state?.links.get(id) === link && row.isConnected) markCopied(card);
          return;
        }
        if (state?.links.get(id) !== link || !row.isConnected) return;
        card.manual.replaceChildren();
        const label = add(card.manual, 'label', 'Copy this private link for ' + code);
        const input = add(label, 'input');
        input.type = 'text'; input.readOnly = true; input.autocomplete = 'off'; input.value = link;
        input.addEventListener('keydown', ev => {
          if (!ev || ev.repeat || ev.isComposing || ev.keyCode === 229 || ev.ctrlKey || ev.metaKey || ev.altKey) return;
          if (ev.key === 'Escape') {
            ev.preventDefault();
            card.manual.replaceChildren();
            card.copy.focus();
          }
        });
        button(card.manual, 'I copied it', () => markCopied(card));
        button(card.manual, 'Hide link', () => {
          card.manual.replaceChildren();
          card.copy.focus();
        }).className = 'bare';
        input.focus();
        input.select();
      });
      if (scan.available) {
        card.scan = button(actions, 'Show QR', () => scan.open(card));
        card.scan.className = 'bare';
        card.scan.setAttribute('aria-label','Show QR for ' + code);
        card.scan.setAttribute('aria-haspopup','dialog');
      }
      const close = button(actions, 'Close link', () => closeLink(id, code, card.heading));
      close.className = 'bare';
      close.setAttribute('aria-label', 'Close link for ' + code);
      card.manual = add(row, 'div', '', 'manual-copy');
    }
    function create(r) {
      const id = returns.key(r), code = r.code;
      let group = groups.get(code);
      if (!group) {
        const host = add($('returns'), state.combined ? 'details' : 'div', '', 'return-group');
        group = {host, cards:[], heading:state.combined ? add(host, 'summary', code) : null};
        groups.set(code, group);
      }
      const row = add(group.host, 'article', '', 'return-card');
      const info = add(row, 'div', '', 'return-info');
      const heading = add(info, 'h3');
      heading.tabIndex = -1;
      add(heading, 'bdi', code);
      const badge = add(heading, 'span', '', 'return-badge');
      const subtitle = add(info, 'p', '', 'small');
      const work = add(row, 'div', '', 'return-work');
      const card = {id, code, row, heading, badge, subtitle, work};
      group.cards.push(card);
      if (!group.heading) group.heading = heading;
      cards.set(id, card);
      return card;
    }
    function result(card, r, entry) {
      const host = card.work;
      const opened = Array.from(host.querySelectorAll('details'), d => d.open);
      const focused = Array.from(host.querySelectorAll('summary, button')).indexOf(host.ownerDocument.activeElement);
      host.replaceChildren();
      if (!entry) return;
      if (entry.saved) {
        add(host, 'p', 'Checked off in the teacher copy. Add the original result to review the work.', 'small');
        return;
      }
      const s = entry.session;
      if (r.focus === 'read_along') {
        add(host, 'p', 'Passage completed · No score');
        return;
      }
      const matchesAct = act => {
        if (r.focus === 'math_comp_practice') return act === 'math_computation';
        if (r.focus === 'math_secondary') return act === 'math_secondary' || act === 'math_sec_rational' || act === 'math_sec_algebra' || act === 'math_sec_geometry';
        return act === r.focus;
      };
      const items = s.items.filter(t => matchesAct(t.activity) && !t.practice && t.attempted);
      const correct = items.filter(t => t.firstTry && t.correct);
      const retry = items.filter(t => !t.firstTry || !t.correct).map(t => t.word).filter(Boolean);
      if (items.length) add(host, 'p', correct.length + ' of ' + items.length + ' correct on the first try.');
      const words = correct.map(t => t.word).filter(Boolean);
      if (words.length) detail(host, 'Correct on the first try', words);
      if (retry.length) {
        detail(host, 'Suggested practice', retry);
        button(host, 'Review follow-up in a new tab', () => followup(r, retry)).className = 'bare';
      }
      host.querySelectorAll('details').forEach((d, i) => { d.open = !!opened[i]; });
      if (focused >= 0) (host.querySelectorAll('summary, button')[focused] || card.heading).focus({preventScroll:true});
    }
    function update(next) {
      state = next;
      show('return-help', !copied.size);
      const {rows, received, links, closed, combined, assignments, offline} = state;
      const text = received.size + ' of ' + rows.length + (combined ?
        ' lessons returned across ' + many(assignments, 'assignment') : ' received');
      if ($('received').textContent !== text) say('received', text);
      $('return-bar').max = rows.length;
      $('return-bar').value = received.size;
      const now = Date.now();
      for (const r of rows) {
        const id = returns.key(r), entry = received.get(id);
        const card = cards.get(id) || create(r);
        card.expires = offline ? 0 : Date.parse(r.expiresAt);
        const expired = !offline && (!Number.isFinite(card.expires) || card.expires <= now);
        const active = !offline && !expired && !closed.has(id) && links.has(id);
        const when = combined && entry?.received ? ' ' + new Date(entry.received).toLocaleDateString() : '';
        const status = entry ? 'Received' + when : closed.has(id) ? 'Closed' : expired ? 'Expired' : 'Waiting';
        card.badge.textContent = ' · ' + status;
        card.row.classList.toggle('returned', !!entry);
        const isMath = kit.isMathFocus ? kit.isMathFocus(r.focus) : (r.focus === 'math_ccc' || r.focus === 'math_rehearsal');
        const type = isMath ? 'fact' : r.focus === 'read_along' ? 'page' : 'word';
        const notes = [kit.focus[r.focus], many(r.total, type)];
        if (!offline) notes.push(closed.has(id) ? 'Link closed' :
          (expired ? 'Expired ' : 'Open until ') + new Date(r.expiresAt).toLocaleString());
        if (!offline && entry?.local) notes.push('From a file');
        card.subtitle.textContent = notes.join(' · ');
        if (card.session !== entry?.session || card.saved !== entry?.saved) {
          result(card, r, entry);
          card.session = entry?.session;
          card.saved = entry?.saved;
        }
        card.openLink = active;
        if (active && !card.actions) linkActions(card);
        if (card.actions) {
          card.actions.hidden = !active;
          if (!active) card.manual.replaceChildren();
        }
      }
      showRows();
    }
    clear();
    return {clear, update};
  }
  w.AlloPacketClassReturnsUI = {mount};
})(window);
