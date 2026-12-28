// Guided Reading. Render observations separately from scored practice.
(function (root) {
  'use strict';
  var document = root.document;
  var oral = root.AlloPathwayOral;
  function add(host, tag, text, cls) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    host.appendChild(node);
    return node;
  }
  function button(host, text, id, fn, primary) {
    var b = add(host, 'button', text, 'pw-btn ' + (primary ? 'pw-btn-primary' : 'pw-btn-quiet'));
    b.type = 'button';
    if (id) b.id = id;
    b.addEventListener('click', function () { if (b.isConnected && !b.disabled) fn(); });
    return b;
  }
  function select(host, title, id, options) {
    var label = add(host, 'label', title, 'pw-field');
    var input = add(label, 'select');
    label.htmlFor = input.id = id;
    Object.keys(options).forEach(function (key) { add(input, 'option', options[key]).value = key; });
    return input;
  }
  function check(host, title, id) {
    var label = add(host, 'label', null, 'pw-check-label');
    var input = add(label, 'input');
    input.type = 'checkbox';
    label.htmlFor = input.id = id;
    add(label, 'span', title);
    return input;
  }

  // Capture is optional. Each request owns its stream, even when permissions
  // arrive late, construction fails or the recorder never fires a stop event.
  function recorder(host, api, form) {
    var nav = root.navigator;
    if (!nav.mediaDevices || !nav.mediaDevices.getUserMedia || !root.MediaRecorder) return null;
    var wrap = add(host, 'details', null, 'pw-oral-record pw-no-print');
    add(wrap, 'summary', 'Optional local recording');
    add(wrap, 'p', 'Use a microphone only with permission. Record up to 45 seconds. A recording does not run the reading timer. You can listen, keep a local file or discard it. No automatic voice sharing.', 'hint');
    var box = add(wrap, 'div', null, 'pw-alert-actions');
    var idle = 'Record locally';
    var trigger = button(box, idle, 'pw-oral-record-clip', startOrStop);
    var status = add(wrap, 'p', '', 'hint');
    status.setAttribute('role', 'status');
    var preview = add(wrap, 'div');
    var token = 0, stream = null, current = null, url = '', limit = 0;
    function release(s) {
      if (s) s.getTracks().forEach(function (track) { try { track.stop(); } catch (_) {} });
    }
    function resetPreview() {
      var player = preview.querySelector('audio');
      if (player) { try { player.pause(); } catch (_) {} }
      preview.textContent = '';
      if (url) { root.URL.revokeObjectURL(url); url = ''; }
    }
    function cancel(message) {
      token++;
      root.clearTimeout(limit);
      var mr = current;
      current = null;
      if (mr) {
        mr.onstop = mr.onerror = mr.ondataavailable = null;
        try { if (mr.state !== 'inactive') mr.stop(); } catch (_) {}
      }
      release(stream);
      stream = null;
      trigger.disabled = false;
      trigger.textContent = idle;
      status.textContent = message || '';
    }
    function stopped() {
      if (!current) return;
      root.clearTimeout(limit);
      trigger.disabled = true;
      try { current.stop(); } catch (_) { cancel('Recording stopped. You can still mark words.'); }
      release(stream);
      stream = null;
    }
    function startOrStop() {
      if (current) { stopped(); return; }
      if (!api.alive() || document.visibilityState === 'hidden') return;
      resetPreview();
      var my = ++token;
      trigger.disabled = true;
      status.textContent = 'Waiting for microphone permission…';
      function valid() { return token === my && api.alive() && document.visibilityState !== 'hidden'; }
      function failed() {
        if (my === token) cancel('Microphone unavailable. The reading check works without a recording.');
      }
      var permission;
      try { permission = nav.mediaDevices.getUserMedia({ audio: true }); } catch (_) { failed(); return; }
      Promise.resolve(permission).then(function (incoming) {
        if (!valid()) { release(incoming); return; }
        stream = incoming;
        var mr = current = new root.MediaRecorder(incoming, { audioBitsPerSecond: 24000 });
        var chunks = [], start = Date.now();
        mr.ondataavailable = function (event) { if (event.data && event.data.size) chunks.push(event.data); };
        mr.onerror = failed;
        mr.onstop = function () {
          root.clearTimeout(limit);
          release(incoming);
          if (my !== token) return;
          stream = current = null;
          trigger.disabled = false;
          trigger.textContent = idle;
          if (!valid()) return;
          try {
            var mime = mr.mimeType || 'audio/webm';
            var blob = new root.Blob(chunks, { type: mime });
            if (!blob.size) { status.textContent = 'No sound was captured. Try again or continue without recording.'; return; }
            var duration = Math.max(1, Math.min(45, Math.round((Date.now() - start) / 1000)));
            url = root.URL.createObjectURL(blob);
            var audio = add(preview, 'audio');
            audio.controls = true;
            audio.src = url;
            audio.setAttribute('aria-label', 'Listen to your recording');
            var controls = add(preview, 'div', null, 'pw-alert-actions');
            var link = add(controls, 'a', 'Download audio only', 'pw-btn pw-btn-quiet');
            link.href = url;
            link.download = 'reading-step-' + form.step + (mime.indexOf('mp4') >= 0 ? '.m4a' : mime.indexOf('ogg') >= 0 ? '.ogg' : '.webm');
            var keep = button(controls, 'Keep for local JSON', 'pw-oral-keep', function () {
              keep.disabled = true;
              var reader = new root.FileReader();
              reader.onload = function () {
                if (!valid() || !keep.isConnected) return;
                var result = api.keep({
                  title: form.title, step: form.step, text: form.text, source: 'oral_check',
                  durationSec: duration, byteLength: blob.size, dataUrl: String(reader.result), mime: mime
                });
                if (result) {
                  status.textContent = 'Kept in this open page. Choose a local download below before leaving.';
                  resetPreview();
                } else {
                  keep.disabled = false;
                  status.textContent = 'Could not keep this clip. Download the audio separately or remove a previous clip.';
                }
              };
              reader.onerror = function () { keep.disabled = false; status.textContent = 'Could not read the recording.'; };
              reader.readAsDataURL(blob);
            });
            button(controls, 'Discard preview', 'pw-oral-discard', function () { token++; resetPreview(); status.textContent = 'Preview discarded.'; });
            status.textContent = 'Preview only. Leaving the check discards this preview.';
          } catch (_) { failed(); }
        };
        mr.start();
        trigger.textContent = 'Stop recording';
        trigger.disabled = false;
        status.textContent = 'Recording locally. Stops after 45 seconds.';
        limit = root.setTimeout(stopped, 45000);
      }).catch(failed);
    }
    return {
      suspend: function () {
        if (current || trigger.disabled) cancel('Recording cancelled when the page was hidden.');
        var player = preview.querySelector('audio');
        if (player) { try { player.pause(); } catch (_) {} }
      },
      destroy: function () { cancel(); resetPreview(); }
    };
  }

  function oralScreen(api) {
    var profile = api.profile, step = profile.currentStep;
    var node = document.createElement('div');
    node.className = 'pw-observation';
    var ticket = null, capture = null, interval = null, start = null, elapsed = 0;
    var pause = function () {};
    function suspend() { pause(); if (capture) capture.suspend(); }
    root.addEventListener('pagehide', suspend);
    function destroy() {
      root.removeEventListener('pagehide', suspend);
      suspend();
      if (capture) capture.destroy();
      oral.cancel(profile, ticket);
    }
    function cancel() { api.done(null); }
    var setup = add(node, 'div');
    add(setup, 'h3', 'Choose a reading sample');
    var a = oral.get(step, 'A'), b = oral.get(step, 'B');
    add(setup, 'p', a.focus + '. ' + a.note);
    var fields = add(setup, 'div', null, 'pw-observation-fields');
    function name(f) { return f.letter + ' · ' + f.title + (oral.shown(profile, f.id) ? ' (opened)' : ''); }
    var formChoice = select(fields, 'Passage', 'pw-oral-form', { A: name(a), B: name(b) });
    if (oral.shown(profile, a.id) && !oral.shown(profile, b.id)) formChoice.value = 'B';
    var shortUse = { first: 'First read alone', reread: 'Practice reread', untimed: 'Alone, no timer', supported: 'With word help', listen: 'Listen and retell' };
    var modeChoice = select(fields, 'How will you read?', 'pw-oral-use', shortUse);
    function refresh() {
      var form = oral.get(step, formChoice.value);
      Array.from(modeChoice.options).forEach(function (o) {
        o.disabled = !oral.allowed(profile, form, o.value);
      });
      modeChoice.value = step < 3 ? 'listen' : profile.untimedMode ? 'untimed' :
        oral.shown(profile, form.id) ? 'reread' : 'first';
    }
    formChoice.addEventListener('change', refresh);
    refresh();
    add(setup, 'p', step < 3 ? 'An adult reads. Record what the learner can tell, point to or sign. No word rate is recorded.'
      : 'Opening the text marks it as seen. Choose reread if the reader knows this passage. Only a timed first read without word help enters the rate summary.', 'hint');
    var buttons = add(setup, 'div', null, 'pw-alert-actions');
    button(buttons, 'Show passage', 'pw-oral-begin', reveal, true);
    button(buttons, 'Back to practice', 'pw-oral-cancel-setup', cancel);
    var records = profile.oralChecks || [];
    if (records.length) {
      var hist = add(setup, 'details', null, 'pw-oral-history');
      add(hist, 'summary', 'Review previous observations (' + records.length + ')');
      var list = add(hist, 'ol');
      records.slice().reverse().forEach(function (r) {
        var line = 'Step ' + r.step + ' · ' + r.passageTitle + ' · ' + oral.label(r);
        if (r.recordedAt) line += ' · ' + r.recordedAt.slice(0, 10);
        if (r.earlierWcpm != null) line += ' · earlier reported rate ' + r.earlierWcpm + ' (unverified)';
        if (r.wcpm != null) line += ' · ' + r.wcpm + (r.use === 'reread' ? ' practice WCPM' : ' WCPM');
        if (r.accuracyPct != null) line += ' · ' + r.accuracyPct + '% accuracy';
        if (r.wordsRead) line += ' · ' + r.wordsRead + ' words, ' + r.errors + ' errors, ' + (r.selfCorrections || 0) + ' self-corrections';
        if (r.seconds) line += ' · ' + r.seconds + ' s';
        var li = add(list, 'li', line);
        var f = r.passageId && oral.get(r.step, r.passageId.slice(-1));
        if (f && f.id === r.passageId) {
          var words = f.text.split(/\s+/);
          [['errorIndices', 'Misread'], ['scIndices', 'Self-corrected']].forEach(function (pair) {
            if (r[pair[0]] && r[pair[0]].length) add(li, 'div', pair[1] + ' · ' + r[pair[0]].map(function (i) { return words[i]; }).join(', '));
          });
        }
        var details = [oral.phrasing[r.phrasing], oral.expression[r.expression], oral.retell[r.retell]].filter(function (v) { return v && v !== 'Not observed'; });
        if (details.length) add(li, 'div', details.join(' · '));
      });
    }
    function reveal() {
      if (ticket || !api.alive()) return;
      ticket = oral.begin(profile, step, formChoice.value, modeChoice.value);
      if (!ticket) return;
      setup.hidden = true;
      api.persist();
      var form = ticket.form, listening = ticket.use === 'listen', isTimed = oral.timed(ticket.use);
      var heading = add(node, 'h3', form.title + ' · ' + oral.uses[ticket.use]);
      heading.tabIndex = -1;
      var words = form.text.split(/\s+/), marks = [], wordButtons = [], stopAt = -1, tap = 'error';
      var clock, timer, watch, watchTime, timing, downgrade, modes = {};
      if (!listening) {
        add(node, 'p', 'Mark errors and self-corrections. Choose the last word reached, or confirm the whole passage. A self-correction counts as correct.', 'hint');
        if (isTimed) {
          timing = add(node, 'div', null, 'pw-oral-timer-bar');
          clock = add(timing, 'span', '0s / 60s', 'pw-oral-clock');
          clock.id = 'pw-oral-clock';
          timer = button(timing, 'Start timer', 'pw-oral-timer-toggle', function () {
            if (start != null) { pause(); return; }
            if (elapsed >= 60000 || watch.checked || !api.alive() || document.visibilityState === 'hidden') return;
            start = root.performance.now();
            interval = root.setInterval(tick, 200);
            update(true);
          }, true);
          watch = check(timing, 'I used a separate timer', 'pw-oral-watch');
          var wl = add(timing, 'label', 'Measured seconds (1 to 60)', 'pw-field');
          watchTime = add(wl, 'input');
          wl.htmlFor = watchTime.id = 'pw-oral-seconds';
          watchTime.type = 'number'; watchTime.min = '1'; watchTime.max = '60'; watchTime.step = '1';
          watchTime.inputMode = 'numeric';
          wl.hidden = true;
          watch.addEventListener('change', function () {
            clock.hidden = timer.hidden = watch.checked;
            wl.hidden = !watch.checked;
            update(true);
          });
          watchTime.addEventListener('input', function () { update(true); });
          downgrade = select(node, 'Record as', 'pw-oral-kind', { timed: shortUse[ticket.use],
            untimed: shortUse.untimed, supported: shortUse.supported });
          downgrade.addEventListener('change', function () {
            pause();
            timing.hidden = downgrade.value !== 'timed';
            update(true);
          });
        } else if (ticket.use === 'untimed') {
          downgrade = select(node, 'Record as', 'pw-oral-kind', { untimed: shortUse.untimed, supported: shortUse.supported });
          downgrade.addEventListener('change', function () { update(true); });
        }
        var bar = add(node, 'div', null, 'pw-alert-actions');
        bar.setAttribute('role', 'group');
        bar.setAttribute('aria-label', 'Tap a word to mark');
        [['error', 'Error'], ['sc', 'Self-correction'], ['last', 'Mark last word']].forEach(function (pair) {
          modes[pair[0]] = button(bar, pair[1], 'pw-oral-mode-' + pair[0], function () { tap = pair[0]; update(false); });
        });
        button(bar, 'Read whole passage', 'pw-oral-finish', function () {
          stopAt = words.length - 1;
          tap = 'error';
          pause();
          update(true);
        });
      }
      var text = add(node, 'div', listening ? form.text : '', 'pw-oral-passage');
      if (!listening) words.forEach(function (w, i) {
        var wb = button(text, w, '', function () {
          if (tap === 'last') { stopAt = i; tap = 'error'; pause(); }
          else marks[i] = marks[i] === tap ? '' : tap;
          update(true);
        });
        wb.className = 'pw-oral-word';
        wb.setAttribute('data-oral-word-idx', String(i));
        wordButtons.push(wb);
      });
      var tally = add(node, 'p', '', 'pw-oral-tally');
      tally.id = 'pw-oral-tally';
      tally.setAttribute('role', 'status');
      if (!listening) capture = recorder(node, api, form);
      var retellBox = add(node, 'div', null, 'pw-observe-retell');
      add(retellBox, 'strong', 'After reading');
      add(retellBox, 'p', form.question);
      var adult = add(retellBox, 'details');
      add(adult, 'summary', 'Teacher guide');
      add(adult, 'p', form.key);
      var ratings = add(retellBox, 'div', null, 'pw-observation-fields');
      var phrase = !listening && select(ratings, 'Phrasing', 'pw-oral-phrasing', oral.phrasing);
      var voice = !listening && select(ratings, 'Expression', 'pw-oral-expression', oral.expression);
      var retell = select(ratings, 'Retell or response', 'pw-oral-retell', oral.retell);
      ratings.addEventListener('change', function () { update(true); });
      var confirmed = check(node, listening ? 'I observed the learner’s response.' : 'I checked the stopping point, time if used, and word markings.', 'pw-oral-confirm');
      confirmed.addEventListener('change', function () { update(false); });
      var hint = add(node, 'p', '', 'hint');
      hint.id = 'pw-oral-save-hint';
      var actions = add(node, 'div', null, 'pw-alert-actions');
      var save = button(actions, 'Save observation', 'pw-oral-save', function () {
        if (!api.alive()) return;
        var entry = update(false);
        if (entry && !save.disabled) api.done(entry);
      }, true);
      save.setAttribute('aria-describedby', hint.id);
      button(actions, 'Cancel check', 'pw-oral-cancel', cancel);

      function ms() {
        return Math.min(60000, elapsed + (start == null ? 0 : Math.max(0, root.performance.now() - start)));
      }
      function tick() {
        if (start == null) return;
        if (ms() >= 60000 || document.visibilityState === 'hidden' || !api.alive()) { pause(); return; }
        clock.textContent = Math.floor(ms() / 1000) + 's / 60s';
      }
      pause = function () {
        if (start == null) return;
        elapsed = ms();
        start = null;
        root.clearInterval(interval);
        interval = null;
        update(true);
      };
      function update(reset) {
        if (reset) confirmed.checked = false;
        var use = downgrade && downgrade.value !== 'timed' ? downgrade.value : ticket.use;
        var timed = oral.timed(use), running = start != null;
        var seconds = timed ? (watch.checked ? watchTime.valueAsNumber : Math.floor(ms() / 1000)) : null;
        var errors = [], corrected = [], beyond = false;
        if (isTimed) {
          clock.textContent = Math.floor(ms() / 1000) + 's / 60s';
          timer.textContent = running ? 'Pause timer' : elapsed >= 60000 ? 'Time is up' : elapsed ? 'Resume timer' : 'Start timer';
          timer.disabled = elapsed >= 60000;
          watch.disabled = running || elapsed > 0;
        }
        Object.keys(modes).forEach(function (k) { modes[k].setAttribute('aria-pressed', String(tap === k)); });
        wordButtons.forEach(function (b, i) {
          var state = marks[i];
          if (i <= stopAt) {
            if (state === 'error') errors.push(i);
            if (state === 'sc') corrected.push(i);
          } else if (state) beyond = true;
          b.classList.toggle('is-error', state === 'error');
          b.classList.toggle('is-sc', state === 'sc');
          b.classList.toggle('is-last-read', stopAt === i);
          b.setAttribute('aria-pressed', String(!!state || stopAt === i));
          b.setAttribute('aria-label', words[i] + ', word ' + (i + 1) + (state === 'error' ? ', error' : state === 'sc' ? ', self-corrected' : '') + (stopAt === i ? ', last word' : ''));
        });
        var result = oral.counts(stopAt + 1, errors.length, seconds, words.length);
        var missing = listening ? (retell.value === 'unrated' ? 'Choose the response you observed.' : '') :
          running ? 'Pause the timer or mark the last word.' :
          stopAt < 0 ? 'Mark the last word reached or confirm the whole passage.' :
          beyond ? 'Some marks come after the last word. Check those words and the stopping point.' :
          !result ? 'Check the measured seconds or choose an untimed reading.' : '';
        tally.textContent = listening ? 'Listening only. No accuracy score or rate.' :
          stopAt < 0 ? 'No stopping point yet.' :
          (stopAt + 1) + ' words · ' + errors.length + ' errors · ' + corrected.length + ' self-corrections' +
          (result && !missing ? ' · ' + result.accuracyPct + '% accuracy' +
            (timed ? ' · ' + result.wcpm + (use === 'reread' ? ' practice WCPM' : ' WCPM') + ' (' + seconds + 's)' : ' · untimed') : '');
        confirmed.disabled = !!missing;
        hint.textContent = missing || (!confirmed.checked ? 'Confirm the observation before saving.' : '');
        save.disabled = !!missing || !confirmed.checked;
        if (save.disabled) return null;
        return { ticket: ticket, use: use, confirmed: true, timing: timed ? (watch.checked ? 'watch' : 'timer') : 'none',
          wordsRead: stopAt + 1, errors: errors.length, selfCorrections: corrected.length, seconds: seconds,
          errorIndices: errors, scIndices: corrected, phrasing: phrase && phrase.value,
          expression: voice && voice.value, retell: retell.value };
      }
      update(true);
      heading.focus();
    }
    return { node: node, owner: profile, suspend: suspend, destroy: destroy };
  }

  // A short transfer prompt at each secondary step lets a reader explain
  // thinking even when the current strand has no connected passage.
  var prompts = [
    ['The shade test', 'On Tuesday, students put a cup of ice in the sun and another under a tree. Both cups started with ten cubes. After twenty minutes, the sunny cup held two cubes. The shaded cup still held seven.', 'Where should the class set up its cold drink table? Give a detail from the test and explain your choice.'],
    ['The extra stop', 'The bus used to reach the pool at 4:15. A new stop near the library added twelve minutes to the trip. Practice still begins at 4:20, and riders must change before getting in the water.', 'Can riders on this bus be ready when practice starts? Use the schedule to explain.'],
    ['A quieter floor', 'The library put felt pads on the legs of half its chairs. For a week, staff recorded scraping noises when people moved the chairs. Padded chairs made three noises in forty moves. Other chairs made twenty in forty moves.', 'Should the library put pads on the other chairs? Compare the results and explain why they matter.'],
    ['The missing posters', 'A club reported fewer visitors on Friday and blamed a new poster design. On Thursday night, a storm tore down most of the posters near the entrance. Friday was also the first day the club closed an hour early.', 'Is the new design the only likely reason for the drop? Explain one alternative using the account.'],
    ['Two views of a bike lane', 'A survey at the bike rack found that 36 of 40 riders wanted a protected lane. A second survey reached 200 households across town. Half supported the lane, and a quarter were unsure. Both surveys asked the same question.', 'Which survey better describes opinion across town? Explain how the people selected affect the claim.'],
    ['What changed at lunch?', 'The student paper credited new menu signs for a fall in cafeteria waste. The kitchen log shows that waste per lunch fell by a fifth in September. That month, portions also became smaller and students could ask for more. Neither source compared days with and without signs.', 'What conclusion do both sources support, and what is still uncertain? Use a detail to explain the limit of the evidence.']
  ];
  function writingTask(item, story, step, helped) {
    if (story && story.step >= 11) {
      return { step: story.step, id: 'story_' + story.step + '_' + story.form, passageTitle: story.title,
        passageText: story.passage, prompt: 'What idea matters most here? Point to a detail and explain how it supports your idea.',
        support: helped ? 'read_aloud' : '' };
    }
    if (item && item.step >= 11 && item.strand === 'comprehension' && item.stimulus && item.stimulus.length >= 48) {
      return { step: item.step, id: 'read_' + item.id, passageTitle: item.skillName || 'Reading practice', passageText: item.stimulus,
        prompt: 'Explain your answer to “' + item.prompt + '” Use a detail from the text.', support: helped ? 'help' : '' };
    }
    var p = prompts[step - 11];
    return p && { step: step, id: 'transfer_' + step, passageTitle: p[0], passageText: p[1], prompt: p[2] };
  }

  // Always read the published task. Never speak a saved draft, a
  // response, a file name or a passage merely to replay the question.
  function writingCues(task, item, voice) {
    if (!task || !voice) return [];
    if (task.id.indexOf('read_') === 0) {
      return voice.question(item && item.prompt).concat(voice.question('Explain your answer. Use a detail from the text.'));
    }
    return voice.question(task.prompt);
  }

  function writingPanel(host, api) {
    var profile = api.profile, drafts = profile.writingDrafts, saved = profile.cerWrites;
    var wasOpen = host.querySelector('details[open]'), old = host.querySelector('select');
    var task = api.task, choices = [];
    if (task) choices.push(task);
    drafts.slice().reverse().concat(saved.slice().reverse()).forEach(function (w) {
      if (!choices.some(function (c) { return c.id === w.id; })) choices.push(w);
    });
    host.textContent = '';
    host.hidden = !choices.length;
    if (host.hidden) return;
    var panel = add(host, 'details', null, 'pw-write');
    var summary = add(panel, 'summary');
    add(panel, 'p', 'Use your own words. A teacher will review the writing. You can work in this tab and save a backpack to take drafts with you.', 'hint');
    var pickLabel = add(panel, 'label', 'Choose a text', 'pw-field');
    var pick = add(pickLabel, 'select');
    pick.id = pickLabel.htmlFor = 'pw-write-source';
    var body = add(panel, 'div');
    var selected = Math.max(0, choices.findIndex(function (c) {
      return c.id === (wasOpen && old ? old.value : drafts.length ? drafts[drafts.length - 1].id : '');
    }));
    panel.open = !!wasOpen || !!drafts.length;
    function labels() {
      drafts = profile.writingDrafts;
      summary.textContent = 'Quick Evidence Write' + (drafts.length ? ' · ' + drafts.length + (drafts.length === 1 ? ' draft' : ' drafts') : '') +
        (saved.length ? ' · ' + saved.length + ' saved' : '');
      choices.forEach(function (c, i) {
        var opt = pick.options[i] || add(pick, 'option');
        opt.value = c.id;
        opt.textContent = 'Step ' + c.step + ' · ' + c.passageTitle +
          (drafts.some(function (d) { return d.id === c.id; }) ? ' (draft)' :
            saved.some(function (r) { return r.id === c.id; }) ? ' (saved)' : '');
      });
      pickLabel.hidden = choices.length < 2;
    }
    labels();
    pick.selectedIndex = selected;
    pick.addEventListener('change', function () {
      if (api.stop) api.stop();
      open();
    });
    open();

    function open() {
      var source = choices[pick.selectedIndex];
      var draft = profile.writingDrafts.find(function (r) { return r.id === source.id; });
      var previous = saved.slice().reverse().find(function (r) { return r.id === source.id; });
      var entry = draft || previous || source;
      body.textContent = '';
      add(body, 'h3', entry.passageTitle);
      if (entry.passageText) add(body, 'p', entry.passageText, 'pw-write-passage');
      if (task && task.id === entry.id && task.prompt === entry.prompt && api.listen) {
        var row = add(body, 'div', null, 'pw-audio-row');
        button(row, 'Hear the writing question', 'pw-cer-hear', api.listen);
        button(row, 'Stop', 'pw-cer-stop', api.stop);
      }
      var label = add(body, 'label', entry.prompt, 'pw-write-prompt');
      var write = add(body, 'textarea');
      write.maxLength = 400;
      write.rows = 5;
      write.id = label.htmlFor = 'pw-cer-text';
      write.value = entry.text || '';
      write.setAttribute('aria-describedby', 'pw-write-count pw-write-note');
      var count = add(body, 'span', null, 'hint');
      count.id = 'pw-write-count';
      var help = select(body, 'How did you work?', 'pw-write-support', {
        unspecified: 'Choose if you wish', independent: 'I read and wrote on my own',
        read_aloud: 'Someone or a device read to me', dictated: 'I dictated my ideas', help: 'I had help with my ideas or words'
      });
      help.value = entry.support || 'unspecified';
      var list = add(body, 'fieldset');
      add(list, 'legend', 'Check your work');
      var checks = {};
      [['claim', 'I answered the question.'], ['evidence', 'I included a detail from the text.'],
        ['reasoning', 'I explained how the detail supports my answer.']].forEach(function (pair) {
        var box = check(list, pair[1], 'pw-write-' + pair[0]);
        checks[pair[0]] = box;
        box.checked = !!(entry.selfChecked && entry.checks && entry.checks[pair[0]]);
      });
      var note = add(body, 'p', 'Only saved responses go into results. Later edits stay in a draft until you save again.', 'hint');
      note.id = 'pw-write-note';
      var actions = add(body, 'div', null, 'pw-alert-actions');
      var save = button(actions, 'Save writing for review', 'pw-cer-save', commit, true);
      var discard = button(actions, 'Discard draft', 'pw-write-clear', function () {
        if (!api.alive() || !root.confirm('Discard the draft for this text? Earlier saved writing will stay.')) return;
        api.draft(Object.assign({}, source, { text: '' }));
        api.refresh();
        var target = document.getElementById('pw-cer-text');
        if (target) target.focus();
      });
      var status = add(body, 'p', draft ? 'Your draft is here. Save it when ready for review.' :
        previous ? 'Showing your latest saved writing. Edits make a new draft.' : '', 'hint');
      status.setAttribute('role', 'status');
      function data() {
        return { id: entry.id, step: entry.step, passageTitle: entry.passageTitle, passageText: entry.passageText,
          prompt: entry.prompt, text: write.value, support: help.value, selfChecked: true,
          checks: { claim: checks.claim.checked, evidence: checks.evidence.checked, reasoning: checks.reasoning.checked } };
      }
      function update() {
        var len = write.value.length;
        count.textContent = len + ' of 400 characters';
        save.disabled = len > 400 || !write.value.trim();
        discard.hidden = !profile.writingDrafts.some(function (r) { return r.id === entry.id; });
        labels();
      }
      function changed() {
        if (!api.alive() || !write.isConnected) return;
        var ok = write.value.length <= 400 && api.draft(data());
        update();
        status.textContent = !ok ? 'This draft could not be stored. Keep this page open and save a backpack.' :
          write.value ? 'Draft kept in this tab.' : 'Draft cleared. Any saved version stays in your results.';
      }
      function commit() {
        if (!api.alive() || save.disabled) return;
        var result = api.save(data());
        update();
        status.textContent = result === 'saved' ? 'Writing saved for teacher review. Answers and scores have not changed.' :
          result === 'memory' ? 'Writing added to results in this open page. Download a backpack before leaving.' :
            'Could not save. Check that you used 1 to 400 characters.';
      }
      write.addEventListener('input', changed);
      list.addEventListener('change', changed);
      help.addEventListener('change', changed);
      update();
    }
  }

  // A normal launch has no history token. A refresh of this specific entry
  // can recover work in the same tab without reopening it on a new visit.
  function tabSession(engine) {
    var key = '';
    function storageKey(create) {
      if (key) return key;
      var state = root.history.state || {};
      var token = state.readingTab;
      if (typeof token !== 'string' || !/^[a-z0-9-]{6,60}$/i.test(token)) {
        if (!create) return '';
        token = root.AlloPathwayReturns.stationEntry(true).stationId;
        root.history.replaceState(Object.assign({}, state, { readingTab: token }), '');
      }
      key = 'alloflow-reading-tab/1/' + token;
      return key;
    }
    function restore(assigned) {
      try {
        var k = storageKey(false);
        if (!k) return null;
        var value = engine.importBackpack(root.sessionStorage.getItem(k));
        if (value.ok && (!assigned || assigned === value.profile.learnerCode)) return value.profile;
      } catch (_) {}
      return null;
    }
    function clear() {
      try {
        var k = storageKey(false);
        if (k) root.sessionStorage.removeItem(k);
        return true;
      } catch (_) { return false; }
    }
    function persist(p) {
      try {
        root.sessionStorage.setItem(storageKey(true), engine.exportBackpack(p, true));
        return true;
      } catch (_) { return false; }
    }
    return { restore: restore, persist: persist, clear: clear };
  }

  var api = { tabSession: tabSession, oralScreen: oralScreen, writingPanel: writingPanel, writingTask: writingTask, writingCues: writingCues };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.AlloPathwayReadingTools = api;
})(typeof window === 'undefined' ? globalThis : window);
