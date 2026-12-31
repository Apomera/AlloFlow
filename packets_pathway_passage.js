// Guided Reading keeps the full source accessible beside each comprehension question.
(function (root) {
  'use strict';
  var indexLoad, lastFile, lastLoad, active;

  function stop() {
    var prior = active;
    active = null;
    if (prior) prior.cleanup();
  }
  if (root && typeof root.addEventListener === 'function') {
    root.addEventListener('pagehide', stop);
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
    region.appendChild(el('p', 'hint', 'Tap any word to hear it aloud. Mark a paragraph to keep your place. You can change your mark at any time.'));
    region.appendChild(notice);
    region.appendChild(flow);

    var tappedWordBtn = null;
    function clearWordHighlights(scopeNode) {
      var target = scopeNode || region;
      if (!target || typeof target.querySelectorAll !== 'function') return;
      var lit = target.querySelectorAll('.pw-passage-word.is-speaking-word, .pw-passage-word.is-word-tapped');
      for (var i = 0; i < lit.length; i += 1) {
        lit[i].classList.remove('is-speaking-word');
        lit[i].classList.remove('is-word-tapped');
        lit[i].removeAttribute('data-pw-speaking-word');
      }
      tappedWordBtn = null;
    }

    function speakSingleWord(cleanWord, displayWord, btn) {
      if (!cleanWord) return;
      stop();
      if (options.stop) options.stop();
      clearWordHighlights(region);
      branch.listenRequested = true;
      tappedWordBtn = btn;
      btn.classList.add('is-word-tapped');
      notice.textContent = 'Reading word: “' + (displayWord || cleanWord) + '”.';
      var done = function () {
        if (tappedWordBtn === btn) {
          btn.classList.remove('is-word-tapped');
          tappedWordBtn = null;
        }
      };
      if (typeof options.playWord === 'function') {
        options.playWord(cleanWord, done);
      } else if (options.speech && typeof options.speech.speak === 'function') {
        options.speech.speak(cleanWord, isSlowNow() ? 0.85 : 0.96, done, done);
      } else {
        done();
      }
    }

    function buildSentenceWords(span, text) {
      var str = String(text || '');
      var re = /([A-Za-z0-9]+(?:['\u2019-][A-Za-z0-9]+)*)/g;
      var wordBtns = [];
      var lastIndex = 0;
      var match;
      var idx = 0;
      while ((match = re.exec(str)) !== null) {
        if (match.index > lastIndex) {
          span.appendChild(root.document.createTextNode(str.slice(lastIndex, match.index)));
        }
        var raw = match[1];
        var clean = raw.replace(/[^A-Za-z0-9'-]/g, '').toLowerCase();
        var wb = el('button', 'pw-passage-word', raw);
        wb.type = 'button';
        wb.setAttribute('data-pw-word-idx', String(idx));
        wb.setAttribute('data-pw-word', clean);
        wb.setAttribute('aria-label', 'Hear word ' + raw);
        (function (c, r, b) {
          b.addEventListener('click', function () { speakSingleWord(c, r, b); });
        })(clean, raw, wb);
        span.appendChild(wb);
        wordBtns.push(wb);
        idx += 1;
        lastIndex = match.index + raw.length;
      }
      if (lastIndex < str.length) {
        span.appendChild(root.document.createTextNode(str.slice(lastIndex)));
      }
      return wordBtns;
    }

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
        var span = el('span', '', '');
        var wordBtns = buildSentenceWords(span, text);
        if (s) body.appendChild(root.document.createTextNode(' '));
        if (p === clue && s === passage.evidenceSentence) span.classList.add('pw-reading-evidence');
        body.appendChild(span);
        sentences.push({ key: 's_' + p + '_' + s, p: p, text: text, node: span, words: wordBtns });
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

    function computeTimeline(text) {
      if (root.AlloPathwaySpeech && typeof root.AlloPathwaySpeech.computeWordTimeline === 'function') {
        return root.AlloPathwaySpeech.computeWordTimeline(text);
      }
      var parts = String(text || '').match(/[A-Za-z0-9]+(?:['\u2019-][A-Za-z0-9]+)*/g) || [];
      var total = 0;
      var weights = parts.map(function (w) { var wt = Math.max(2, w.length) + 1.4; total += wt; return wt; });
      var acc = 0;
      return weights.map(function (wt) {
        var startF = total ? acc / total : 0;
        acc += wt;
        return { fracStart: startF, fracEnd: total ? acc / total : 1 };
      });
    }

    function play(index) {
      options.stop();
      stop();
      clearWordHighlights(region);
      branch.listenRequested = true;
      end.hidden = false;
      notice.textContent = 'Loading paragraph ' + (sentences[index].p + 1) + '…';
      var current, clips, player, karaokeTimer = null, litWordIdx = -1;
      function stopKaraoke() {
        if (karaokeTimer != null) {
          root.clearInterval(karaokeTimer);
          karaokeTimer = null;
        }
        litWordIdx = -1;
      }
      function highlightWord(wordIdx) {
        if (!current || !Array.isArray(current.words) || !current.words.length) return;
        if (wordIdx === litWordIdx || wordIdx < 0 || wordIdx >= current.words.length) return;
        if (litWordIdx >= 0 && current.words[litWordIdx]) {
          current.words[litWordIdx].classList.remove('is-speaking-word');
          current.words[litWordIdx].removeAttribute('data-pw-speaking-word');
        }
        litWordIdx = wordIdx;
        var wBtn = current.words[wordIdx];
        if (wBtn) {
          wBtn.classList.add('is-speaking-word');
          wBtn.setAttribute('data-pw-speaking-word', '1');
        }
      }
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
          stopKaraoke();
          if (player) {
            player.onended = player.onerror = player.onplaying = null;
            player.pause();
          }
          if (options.speech) options.speech.cancel();
          if (current) {
            current.node.classList.remove('is-speaking');
            clearWordHighlights(current.node);
          }
          pause.hidden = end.hidden = true;
          pause.textContent = 'Pause';
          notice.textContent = '';
          notifyState(false);
        },
        pause: function () {
          stopKaraoke();
          if (player) player.pause();
          else if (options.speech) options.speech.cancel();
          notice.textContent = 'Paused at paragraph ' + ((current ? current.p : 0) + 1) + '.';
          notifyState(false);
        },
        resume: function () {
          notifyState(true);
          if (player) {
            notice.textContent = 'Reading paragraph ' + ((current ? current.p : 0) + 1) + '.';
            startClip(player, current);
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
      function startClip(audio, sent) {
        function failed() {
          if (active !== run || player !== audio || run.paused) return;
          stopKaraoke();
          audio.onerror = audio.onended = audio.onplaying = null;
          player = null;
          device();
        }
        var marks = sent && clips && clips.marks && Array.isArray(clips.marks[sent.key]) ? clips.marks[sent.key] : null;
        var timeline = sent ? computeTimeline(sent.text) : [];
        function syncWords() {
          if (active !== run || player !== audio || run.paused || audio.paused) return;
          if (marks && marks.length) {
            var ms = (audio.currentTime || 0) * 1000;
            var wi = 0;
            while (wi + 1 < marks.length && marks[wi + 1] <= ms) wi += 1;
            highlightWord(wi);
          } else if (isFinite(audio.duration) && audio.duration > 0 && timeline.length) {
            var p = Math.max(0, Math.min(0.9999, (audio.currentTime || 0) / audio.duration));
            var idxFound = timeline.length - 1;
            for (var k = 0; k < timeline.length; k += 1) {
              if (p < timeline[k].fracEnd) { idxFound = k; break; }
            }
            highlightWord(idxFound);
          }
        }
        audio.onerror = failed;
        audio.onplaying = function () {
          if (active !== run || player !== audio || run.paused) return;
          highlightWord(0);
          stopKaraoke();
          karaokeTimer = root.setInterval(syncWords, 55);
        };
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
        highlightWord(0);
        if (!speech || !speech.speak(current.text, isSlowNow() ? 0.85 : 0.96, advance, unavailable, { onWordIndex: highlightWord })) unavailable();
      }
      function advance() {
        if (active !== run || run.paused) return;
        stopKaraoke();
        current.node.classList.remove('is-speaking');
        clearWordHighlights(current.node);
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
            startClip(player, current);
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

  if (root && typeof root.addEventListener === 'function') {
    root.addEventListener('pagehide', stop);
  }
  root.AlloPathwayPassage = { mount: mount, stop: stop };
})(typeof window === 'object' ? window : globalThis);
