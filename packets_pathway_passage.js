// Guided Reading keeps the full source accessible beside each comprehension question.
(function (root) {
  'use strict';
  var indexLoad, lastFile, lastLoad, active;

  function stop() {
    var prior = active;
    active = null;
    if (prior) prior.cleanup();
  }

  function setSlow(enabled) {
    if (active && typeof active.setSlow === 'function') active.setSlow(enabled);
  }

  function readJson(file) {
    return Promise.resolve().then(function () {
      return root.fetch(file);
    }).then(function (r) { return r && r.ok ? r.json() : null; }).catch(function () { return null; });
  }

  // Retain only the latest recording. The local index is shared with the
  // comprehension studio. Failed requests can be retried on the next listen.
  function recording(id) {
    if (!root.fetch || root.location.protocol === 'file:') return Promise.resolve(null);
    if (!indexLoad) {
      indexLoad = readJson('packets_comp_audio_shards/index.json').then(function (index) {
        if (!index || !index.passages) indexLoad = null;
        return index;
      });
    }
    return indexLoad.then(function (index) {
      var entry = index && index.passages && index.passages[id];
      if (!entry || !/^[a-z0-9_-]+\.json$/i.test(entry.file || '')) return null;
      if (lastFile !== entry.file || !lastLoad) {
        lastFile = entry.file;
        lastLoad = readJson('packets_comp_audio_shards/' + entry.file).then(function (clips) {
          if (!clips || clips.passageId !== id || !clips.texts || !clips.clips) {
            if (lastFile === entry.file) lastLoad = null;
            return null;
          }
          return clips;
        });
      }
      return lastLoad;
    });
  }

  function mount(host, item, branch, options) {
    var passage = item.passage;
    var el = options.el;
    var region = el('section', 'pw-reading');
    region.setAttribute('aria-label', 'Passage · ' + passage.title);
    region.appendChild(el('h4', '', passage.title));
    var toolbar = el('div', 'pw-reading-tools');
    var read = button('Read aloud', 'play', function () { play(0); });
    var pause = button('Pause', 'pause', togglePause);
    var end = button('Stop', 'stop', function () { stop(); read.focus(); });
    pause.hidden = end.hidden = true;
    toolbar.appendChild(read);
    toolbar.appendChild(pause);
    toolbar.appendChild(end);
    var notice = el('div', 'hint', '');
    notice.setAttribute('role', 'status');
    var flow = el('div', 'pw-reading-text');
    flow.tabIndex = 0;
    flow.setAttribute('role', 'region');
    flow.setAttribute('aria-label', 'Scrollable passage. Mark a paragraph to keep your place.');
    var rows = [], sentences = [], marks = [];
    var clue = branch.phase === 'guided' ? passage.evidenceParagraph : -1;
    if (clue >= 0 && passage.paragraphs[clue]) {
      toolbar.appendChild(button('Go to clue', 'clue', function () {
        reveal(rows[clue]);
        rows[clue].focus({ preventScroll: true });
      }));
    }
    region.appendChild(toolbar);
    region.appendChild(el('p', 'hint', 'Mark a paragraph to keep your place. You can change your mark at any time.'));
    region.appendChild(notice);
    region.appendChild(flow);

    function button(label, action, fn) {
      var b = el('button', 'pw-btn pw-btn-quiet', label);
      b.type = 'button';
      b.setAttribute('data-passage-action', action);
      b.addEventListener('click', fn);
      return b;
    }
    function reveal(node) {
      var top = node.getBoundingClientRect().top - flow.getBoundingClientRect().top;
      flow.scrollTop = Math.max(0, flow.scrollTop + top - 12);
    }
    function updateMark() {
      marks.forEach(function (b, idx) {
        var flagged = branch.markedParagraph === idx + 1;
        b.textContent = flagged ? 'Marked' : 'Mark';
        b.setAttribute('aria-pressed', flagged ? 'true' : 'false');
        rows[idx].classList.toggle('is-marked', flagged);
      });
    }
    passage.paragraphs.forEach(function (paragraph, p) {
      var start = sentences.length;
      var source = passage.sources && passage.sources[p];
      var row = el('div', 'pw-reading-paragraph');
      row.tabIndex = -1;
      row.setAttribute('data-passage-paragraph', String(p + 1));
      var head = el('div', 'pw-reading-head');
      var label = (source ? source + ' · ' : '') + 'Paragraph ' + (p + 1);
      head.appendChild(el('strong', '', label));
      var from = button('Read from here', 'from', function () { play(start); });
      from.setAttribute('aria-label', 'Read from ' + label);
      var mark = button('Mark', 'mark', function () {
        branch.markedParagraph = branch.markedParagraph === p + 1 ? 0 : p + 1;
        updateMark();
        notice.textContent = branch.markedParagraph ? 'Marked ' + label + '.' : 'Mark removed.';
      });
      mark.setAttribute('aria-label', 'Mark ' + label);
      head.appendChild(from);
      head.appendChild(mark);
      marks.push(mark);
      row.appendChild(head);
      if (p === clue) {
        row.classList.add('is-clue');
        row.appendChild(el('strong', 'pw-reading-clue', 'Look here'));
      }
      var body = el('p');
      paragraph.forEach(function (text, s) {
        var span = el('span', '', text);
        if (s) body.appendChild(root.document.createTextNode(' '));
        if (p === clue && s === passage.evidenceSentence) span.classList.add('pw-reading-evidence');
        body.appendChild(span);
        sentences.push({ key: 's_' + p + '_' + s, p: p, text: text, node: span });
      });
      row.appendChild(body);
      rows.push(row);
      flow.appendChild(row);
    });
    updateMark();
    host.appendChild(region);
    if (clue >= 0 && rows[clue] && root.requestAnimationFrame) {
      root.requestAnimationFrame(function () {
        if (flow.isConnected && !flow.scrollTop && !active) reveal(rows[clue]);
      });
    }

    var slowOverride = null;
    function isSlowNow() {
      if (typeof slowOverride === 'boolean') return slowOverride;
      if (options && typeof options.isSlow === 'function') {
        try { return Boolean(options.isSlow()); } catch (_) {}
      }
      return Boolean(options && options.slow);
    }
    function notifyState(isPlaying) {
      if (options && typeof options.onStateChange === 'function') {
        try { options.onStateChange(Boolean(isPlaying)); } catch (_) {}
      }
    }
    function setMountedSlow(enabled) {
      slowOverride = typeof enabled === 'boolean' ? enabled : null;
      if (active && active.control === pause && typeof active.updateRate === 'function') {
        active.updateRate(isSlowNow());
      }
    }

    function togglePause() {
      if (!active || active.control !== pause) return;
      if (active.paused) {
        active.paused = false;
        pause.textContent = 'Pause';
        active.resume();
      } else {
        active.paused = true;
        pause.textContent = 'Resume';
        active.pause();
      }
    }

    function play(index) {
      options.stop();
      stop();
      branch.listenRequested = true;
      end.hidden = false;
      notice.textContent = 'Loading paragraph ' + (sentences[index].p + 1) + '…';
      var current, clips, player;
      var run = {
        control: pause,
        paused: false,
        updateRate: function (slow) {
          if (player) {
            try { player.playbackRate = slow ? 0.85 : 1; } catch (_) {}
          }
        },
        setSlow: function (enabled) {
          setMountedSlow(enabled);
        },
        cleanup: function () {
          if (player) {
            player.onended = player.onerror = null;
            player.pause();
          }
          if (options.speech) options.speech.cancel();
          if (current) current.node.classList.remove('is-speaking');
          pause.hidden = end.hidden = true;
          pause.textContent = 'Pause';
          notice.textContent = '';
          notifyState(false);
        },
        pause: function () {
          if (player) player.pause();
          else if (options.speech) options.speech.cancel();
          notice.textContent = 'Paused at paragraph ' + ((current ? current.p : 0) + 1) + '.';
          notifyState(false);
        },
        resume: function () {
          notifyState(true);
          if (player) {
            notice.textContent = 'Reading paragraph ' + ((current ? current.p : 0) + 1) + '.';
            startClip(player);
          } else next();
        }
      };
      active = run;
      notifyState(true);
      function endRead(message) {
        if (active !== run) return;
        stop();
        notice.textContent = message;
      }
      function startClip(audio) {
        function failed() {
          if (active !== run || player !== audio || run.paused) return;
          audio.onerror = audio.onended = null;
          player = null;
          device();
        }
        audio.onerror = failed;
        try {
          var promise = audio.play();
          if (promise && promise.catch) promise.catch(failed);
        } catch (_) { failed(); }
      }
      function device() {
        var speech = options.speech;
        function unavailable() {
          endRead('Read-aloud is unavailable. The full passage is here to read.');
        }
        if (!speech || !speech.speak(current.text, isSlowNow() ? 0.85 : 0.96, advance, unavailable)) unavailable();
      }
      function advance() {
        if (active !== run || run.paused) return;
        current.node.classList.remove('is-speaking');
        player = null;
        index++;
        next();
      }
      function next() {
        if (active !== run || run.paused) return;
        if (!host.isConnected) { stop(); return; }
        current = sentences[index];
        if (!current) { endRead('End of passage.'); return; }
        notifyState(true);
        pause.hidden = false;
        notice.textContent = 'Reading paragraph ' + (current.p + 1) + '.';
        current.node.classList.add('is-speaking');
        var bounds = flow.getBoundingClientRect();
        var rect = current.node.getBoundingClientRect();
        if (rect.top < bounds.top || rect.bottom > bounds.bottom) reveal(current.node);
        var src = clips && clips.texts[current.key] === current.text && clips.clips[current.key];
        if (typeof src === 'string' && /^data:audio\//.test(src) && typeof root.Audio === 'function') {
          try {
            player = new root.Audio(src);
            player.playbackRate = isSlowNow() ? 0.85 : 1;
            player.onended = advance;
            startClip(player);
            return;
          } catch (_) { player = null; }
        }
        device();
      }
      recording(passage.id).then(function (bank) { clips = bank; next(); });
    }

    return {
      stop: function () { if (active && active.control === pause) stop(); },
      setSlow: setMountedSlow,
      isPlaying: function () { return Boolean(active && active.control === pause && !active.paused); }
    };
  }

  root.AlloPathwayPassage = { mount: mount, stop: stop, setSlow: setSlow };
})(typeof window === 'object' ? window : globalThis);
