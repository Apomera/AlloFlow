// The preview page (packets-try.html). Makers open it with the blob: address of the built file after #.
// That address is held in the maker tab's memory: read here, never sent. The file runs in a sandboxed frame.
// Teacher tools connect to the open maker tab over BroadcastChannel on this origin.
(function () {
  'use strict';
  if (typeof window !== 'object' || window === null || typeof document !== 'object' || document === null || !window.location) return;
  var doc = document;
  var CHANNEL = 'alloflow-packets-preview';
  var STORE_KIND = 'alloflow-packet-store';
  var NAV_KIND = 'alloflow-packet-nav';
  var SAVE_KIND = 'alloflow-packet-save';
  var PRINT_KIND = 'alloflow-packet-print';
  var MAX_SAVE = 20 * 1024 * 1024;
  var MAX_PRINT_HTML = 4 * 1024 * 1024;
  var SAVE_TYPES = { csv: 'text/csv;charset=utf-8', json: 'application/json' };
  var PRINT_CSP = "default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; form-action 'none'; base-uri 'none'";
  var activeDlUrls = typeof Set === 'function' ? new Set() : null;
  var printFrame = null;
  var lastSave = 0;
  var lastPrint = 0;
  var busyTimer = null;
  function copyTextOffline(text, onOk, onFail) {
    var fallback = function () {
      var prevFocus = doc.activeElement;
      var ta = null;
      var ok = false;
      try {
        if (doc.body && typeof doc.execCommand === 'function') {
          ta = doc.createElement('textarea');
          ta.value = text;
          ta.setAttribute('readonly', '');
          ta.className = 'sr-only';
          doc.body.appendChild(ta);
          if (typeof ta.focus === 'function') ta.focus();
          ta.select();
          ok = !!doc.execCommand('copy');
        }
      } catch (_) {
        ok = false;
      } finally {
        if (ta && ta.parentNode) ta.parentNode.removeChild(ta);
        try {
          if (prevFocus && prevFocus !== doc.body && typeof prevFocus.focus === 'function') {
            prevFocus.focus({ preventScroll: true });
          }
        } catch (_) {
          try { prevFocus.focus(); } catch (__) {}
        }
      }
      if (ok) onOk();
      else onFail();
    };
    try {
      if (window.navigator && window.navigator.clipboard && typeof window.navigator.clipboard.writeText === 'function') {
        var cp = window.navigator.clipboard.writeText(text);
        if (cp && typeof cp.then === 'function') {
          cp.then(onOk, fallback);
          return;
        }
      }
    } catch (_) {}
    fallback();
  }
  var tryClockHandle = null;
  var trySignalTimers = [];
  var cvdOn = false;
  var tryDrawActiveRef = function () { return false; };
  function ensureSrStatus() {
    var node = doc.getElementById('packets-sr-status');
    if (!node && doc.body) {
      node = doc.createElement('div');
      node.id = 'packets-sr-status';
      node.className = 'sr-only';
      doc.body.appendChild(node);
    }
    if (node) {
      if (!node.getAttribute('role')) node.setAttribute('role', 'status');
      if (!node.getAttribute('aria-live')) node.setAttribute('aria-live', 'polite');
      node.setAttribute('aria-atomic', 'true');
    }
    return node;
  }
  function announce(text) {
    var node = ensureSrStatus();
    if (node) node.textContent = String(text == null ? '' : text);
  }
  function prefersReducedMotion() {
    try {
      return !!(window && typeof window.matchMedia === 'function'
        && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (_) {
      return false;
    }
  }
  function isEditableTarget(target) {
    if (!target) return false;
    var tag = target.tagName;
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || !!target.isContentEditable;
  }
  function wireRovingButtons(container, selector) {
    if (!container || container.getAttribute('data-roving-wired') === '1') return;
    container.setAttribute('data-roving-wired', '1');
    container.addEventListener('keydown', function (ev) {
      if (!ev || ev.ctrlKey || ev.metaKey || ev.altKey || ev.isComposing || ev.keyCode === 229) return;
      var k = ev.key;
      if (k !== 'ArrowRight' && k !== 'ArrowLeft' && k !== 'Home' && k !== 'End') return;
      var items = Array.prototype.slice.call(container.querySelectorAll(selector)).filter(function (n) { return !n.hidden && !n.disabled; });
      if (items.length < 2) return;
      var idx = items.indexOf(doc.activeElement);
      if (idx < 0) return;
      ev.preventDefault();
      var next = idx;
      if (k === 'ArrowRight') next = (idx + 1) % items.length;
      else if (k === 'ArrowLeft') next = (idx - 1 + items.length) % items.length;
      else if (k === 'Home') next = 0;
      else if (k === 'End') next = items.length - 1;
      if (items[next] && typeof items[next].focus === 'function') items[next].focus();
    });
  }
  function setPreviewStateCue(cue) {
    var topEl = doc.getElementById('try-top');
    if (topEl) topEl.setAttribute('data-cvd-cue', String(cue || 'ready'));
  }
  function applyCvdPalette(on) {
    cvdOn = !!on;
    if (doc && doc.documentElement) {
      if (cvdOn) doc.documentElement.setAttribute('data-cvd-palette', 'okabe-ito');
      else doc.documentElement.removeAttribute('data-cvd-palette');
    }
    var btn = doc.getElementById('try-cvd-toggle');
    if (btn) {
      btn.setAttribute('aria-pressed', cvdOn ? 'true' : 'false');
      btn.textContent = cvdOn ? 'Colorblind palette: On' : 'Colorblind palette';
    }
  }
  function toggleCvdPalette() {
    applyCvdPalette(!cvdOn);
    announce(cvdOn ? 'Okabe-Ito colorblind palette turned on.' : 'Okabe-Ito colorblind palette turned off.');
  }
  function mountCvdPaletteToggle() {
    if (doc.getElementById('try-cvd-toggle')) return doc.getElementById('try-cvd-toggle');
    var head = doc.querySelector('.try-head') || doc.getElementById('try-top');
    if (!head) return null;
    var btn = doc.createElement('button');
    btn.type = 'button';
    btn.id = 'try-cvd-toggle';
    btn.className = 'btn btn-small';
    btn.setAttribute('data-cvd-toggle', '1');
    btn.setAttribute('aria-pressed', 'false');
    btn.textContent = 'Colorblind palette';
    btn.addEventListener('click', toggleCvdPalette);
    var diBtn = doc.getElementById('try-di-toggle');
    if (diBtn && diBtn.parentNode === head) head.insertBefore(btn, diBtn);
    else head.appendChild(btn);
    applyCvdPalette(cvdOn);
    wireRovingButtons(head, 'button');
    return btn;
  }
  ensureSrStatus();
  mountCvdPaletteToggle();
  var initWaitEl = doc.getElementById('try-wait');
  if (initWaitEl) initWaitEl.setAttribute('data-cvd-cue', 'loading');
  setPreviewStateCue('loading');
  window.addEventListener('keydown', function (ev) {
    if (!ev || ev.repeat || ev.isComposing || ev.keyCode === 229 || ev.ctrlKey || ev.metaKey || ev.altKey) return;
    if ((ev.key === 'c' || ev.key === 'C') && !isEditableTarget(ev.target) && !tryDrawActiveRef()) {
      ev.preventDefault();
      toggleCvdPalette();
    }
  });
  var fail = function () {
    clearBusyTimer();
    if (typeof stopTryTimer === 'function') stopTryTimer();
    if (typeof stopTryClock === 'function') stopTryClock();
    if (typeof stopTrySignal === 'function') stopTrySignal();
    stopSpeech();
    revokeBlob();
    revokeAllDlUrls();
    removePrintFrame();
    if (frame && frame.parentNode) { try { frame.parentNode.removeChild(frame); } catch (_) {} }
    frame = null;
    if (channel && typeof channel.close === 'function') {
      try { channel.close(); } catch (_) {}
      channel = null;
    }
    if (presentBtn) presentBtn.hidden = true;
    if (diToggleBtn) diToggleBtn.hidden = true;
    if (diDrawer) diDrawer.hidden = true;
    if (barHost) barHost.hidden = true;
    var waitEl = doc.getElementById('try-wait');
    var probEl = doc.getElementById('try-problem');
    if (waitEl) waitEl.hidden = true;
    if (probEl) {
      probEl.hidden = false;
      probEl.setAttribute('data-cvd-cue', 'problem');
    }
    setPreviewStateCue('problem');
    announce('Preview is unavailable.');
  };
  var origin = String(window.location.origin || '');
  var address = String(window.location.hash || '').slice(1);
  var mine = 'blob:' + origin + '/';
  if (!origin || origin === 'null' || address.indexOf(mine) !== 0 || typeof window.fetch !== 'function') { fail(); return; }

  // A class presentation may still be open when the teacher personalizes a
  // later copy. Check the actual file before displaying any live replacement.
  var classView = window.location.search === '?present=1';
  function canDisplay(html) {
    if (!classView) return true;
    var block = /<script type="application\/json" id="packet-manifest">([\s\S]*?)<\/script>/.exec(html);
    try {
      var manifest = block && JSON.parse(block[1], function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; });
      if (manifest && manifest.kind === 'alloflow-packet-manifest' && !manifest.learner) return true;
    } catch (_) {}
    if (presenting) setPresent(false);
    fail();
    var problem = doc.getElementById('try-problem');
    if (problem) {
      problem.querySelector('h2').textContent = 'Use a shared file to present';
      problem.querySelector('p').textContent = 'Go back to the maker and choose one shared file without a student code name.';
    }
    return false;
  }

  var barHost = doc.getElementById('try-edit');
  var diToggleBtn = doc.getElementById('try-di-toggle');
  var diDrawer = doc.getElementById('try-di-drawer');
  var diDeck = null;
  var diIndex = 0;
  var diOpen = false;
  var diMarks = Object.create(null);
  var tryTimerDefaultSec = 300;
  var tryTimerSec = 300;
  var tryTimerRunning = false;
  var tryTimerRingOn = true;
  var tryTimerHandle = 0;
  function playTryTimerRing() {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (typeof AC !== 'function') return false;
    try {
      var ctx = window.__alloTryRingCtx || new AC();
      window.__alloTryRingCtx = ctx;
      if (ctx.state === 'suspended' && typeof ctx.resume === 'function') {
        ctx.resume().catch(function () {});
      }
      var now = ctx.currentTime || 0;
      [[523.25, 0, 0.55], [659.25, 0.16, 0.58], [783.99, 0.32, 0.72]].forEach(function (note) {
        var osc = ctx.createOscillator(), gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(note[0], now + note[1]);
        gain.gain.setValueAtTime(0.0001, now + note[1]);
        gain.gain.exponentialRampToValueAtTime(0.07, now + note[1] + 0.045);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + note[1] + note[2]);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + note[1]);
        osc.stop(now + note[1] + note[2] + 0.04);
      });
      return true;
    } catch (_) {
      return false;
    }
  }
  function formatTryTimer(sec) {
    var s = Math.max(0, Math.floor(Number(sec) || 0));
    var m = Math.floor(s / 60);
    var rem = s % 60;
    return m + ':' + (rem < 10 ? '0' : '') + rem;
  }
  function formatTryTimerBtnLabel(sec) {
    var s = Math.max(5, Math.min(3600, Math.floor(Number(sec) || 300)));
    var m = Math.floor(s / 60);
    var rem = s % 60;
    if (m > 0 && rem === 0) return m + 'm timer';
    if (m === 0) return rem + 's timer';
    return m + 'm ' + rem + 's timer';
  }
  function stopTryTimer() {
    if (tryTimerHandle) { try { clearInterval(tryTimerHandle); } catch (_) {} tryTimerHandle = 0; }
    tryTimerRunning = false;
  }
  function updateTryTimerDisplay() {
    if (!diDrawer) return;
    var r = diDrawer.querySelector('[data-try-di-timer-readout="1"]');
    var b = diDrawer.querySelector('[data-try-di-timer-toggle="1"]');
    var rb = diDrawer.querySelector('[data-try-di-timer-ring="1"]');
    if (r) r.textContent = tryTimerSec === 0 ? '0:00 (time)' : formatTryTimer(tryTimerSec);
    if (b) {
      b.textContent = tryTimerRunning ? 'Pause' : formatTryTimerBtnLabel(tryTimerDefaultSec);
      b.setAttribute('aria-pressed', String(tryTimerRunning));
    }
    if (rb) {
      rb.textContent = tryTimerRingOn ? 'Ring: On' : 'Ring: Off';
      rb.setAttribute('aria-pressed', String(tryTimerRingOn));
    }
  }
  function applyTryTimerDuration(minVal, secVal) {
    var rawM = Math.floor(Number(minVal));
    var rawS = Math.floor(Number(secVal));
    var m = Number.isFinite(rawM) ? Math.max(0, Math.min(60, rawM)) : 0;
    var s = Number.isFinite(rawS) ? Math.max(0, Math.min(59, rawS)) : 0;
    var nextSec = Math.max(5, Math.min(3600, m * 60 + s));
    stopTryTimer();
    tryTimerDefaultSec = nextSec;
    tryTimerSec = nextSec;
    if (diDrawer) {
      var minInp = diDrawer.querySelector('[data-try-di-timer-min="1"]');
      var secInp = diDrawer.querySelector('[data-try-di-timer-sec="1"]');
      if (minInp) minInp.value = String(Math.floor(nextSec / 60));
      if (secInp) secInp.value = String(nextSec % 60);
    }
    updateTryTimerDisplay();
  }
  function toggleTryTimer() {
    if (tryTimerRunning) {
      stopTryTimer();
      updateTryTimerDisplay();
      return;
    }
    if (tryTimerSec <= 0) tryTimerSec = tryTimerDefaultSec;
    tryTimerRunning = true;
    updateTryTimerDisplay();
    tryTimerHandle = setInterval(function () {
      if (!tryTimerRunning) return;
      if (tryTimerSec > 0) {
        tryTimerSec -= 1;
        updateTryTimerDisplay();
        if (tryTimerSec === 0) {
          stopTryTimer();
          updateTryTimerDisplay();
          if (tryTimerRingOn) {
            var tp = diDrawer && diDrawer.querySelector('[data-try-di-timer="1"]');
            if (tp) tp.setAttribute('data-try-timer-ring-played', '1');
            playTryTimerRing();
          }
        }
      } else {
        stopTryTimer();
        updateTryTimerDisplay();
      }
    }, 1000);
  }

  var DI_ACTIVITY_FIXES = {
    blending: 'Stretch each sound slowly without stopping, then blend fast together (My turn -> Together -> Your turn).',
    segmentation: 'Tap one box per phoneme aloud; fix any missing middle or ending sound immediately.',
    isolation: 'Repeat the word slowly and emphasize only the target sound position (first, middle, or last).',
    counting: 'Tap one finger per sound, not per letter; digraphs like sh/ch/th count as 1 sound.',
    manipulation: 'Say the original word, name the sound being changed, then blend the new word together.',
    decoding: 'Point under each grapheme left-to-right, say each sound, then blend smoothly into the word.',
    mapping: 'Say the word slowly, tap one sound box per phoneme, then match one spelling tile to each sound.',
    missing_letter: 'Say the whole word slowly, isolate the missing sound in the blank, then match its spelling together.',
    orthography: 'Tap the regular sound-spellings first, then spotlight the tricky heart-word part explicitly.',
    word_scramble: 'Say the word, segment each sound in order, then move one letter or sound chunk at a time.',
    rhyming: 'Emphasize the shared ending rime aloud on both words, say them together, then ask the student to match.',
    sound_sort: 'Clip the target sound cleanly (no extra "uh"), compare it against the header word, then sort together.',
    syllable_blending: 'Say each syllable clearly with a brief pause, then sweep your hand to say the whole word fast.',
    syllable_counting: 'Clap or tap under the chin once for each vowel beat in the spoken word, then count together.',
    word_families: 'Point to the shared ending pattern first, swap only the opening sound, then read the new word together.',
    read_sentence: 'Track under each word left-to-right; decode any missed word sound-by-sound, then reread the whole sentence.',
    sentence_match: 'Read the full sentence aloud together, point to the key action or detail words, then verify the matching picture.',
    read_passage: 'Echo-read tricky phrases together, fix missed words immediately, then reread the sentence smoothly.',
    letter_tracing: 'Model the starting point and stroke path in the air, trace together slowly, then name the letter sound.',
    spelling_bee: 'Say the word, count its sounds in boxes, then map one spelling per sound.',
    math_ccc: 'Model the derived-fact strategy (Make 10, Split at 5, Double, or Think Multiplication), then go back 2 facts.',
    math_rehearsal: 'Model the new fact with its dot strategy, echo together, then fold between 2 known facts.',
    manip_base_ten: 'Build with blocks first, verify if 10 ones trade for 1 ten (or break 1 ten into 10 ones), then link to expanded form.',
    manip_fraction_bars: 'Align equal wholes side by side; never compare denominators alone or add denominators together.',
    manip_number_line: 'Start at the first number, verify left (-) vs. right (+), and count spaces (hops) rather than hash marks.',
    manip_balance_scale: 'Apply the same inverse move to both pans to remove loose units first, then split x into equal groups.',
    manip_clock: 'Read the short hour hand first (before the next number near :45-:55), then count minutes by 5s around the dial.',
    manip_area_model: 'Multiply tens x tens and keep place-value zeros (10 x 20 = 200, not 2), then add all partial boxes.',
    stem_geometry_grid: 'Area counts shaded squares INSIDE; perimeter counts bold outer boundary edges AROUND the outside.',
    stem_forces_lever: 'Multiply weight times distance from the fulcrum on each side; compare left torque and right torque.',
    stem_data_lab: 'Read the axis title and scale unit first before comparing bars or finding the mean, median, and range.',
    stem_food_web: 'Follow arrows from the food source TO the organism that eats it (direction of energy flow).',
    life_money: 'Count up from cost to the next quarter, next whole dollar, then bills up to the amount paid.',
    life_calendar: 'Locate the starting row and day column on the grid first, then count forward one full week or day at a time.',
    life_time: 'Find the starting hour and minutes first, jump by whole hours, then add the remaining minutes.',
    life_recipe: 'Read the unit and fraction aloud together, align equal wholes, then double or halve one ingredient at a time.',
    life_signs: 'Point to the key icon and bold text on the sign, name what action it asks for, then try one real scenario.',
    aac_board: 'Model the target core word on the board while speaking naturally, pause 5 seconds, and honor any communication attempt.',
    sel_first_then: 'Point to First, keep the step concrete and short, then preview Then as the motivating next step.',
    sel_task_chunks: 'Focus on the single highlighted step only; celebrate finishing that chunk before revealing the next step.',
    sel_calm_cards: 'Model one slow breath or grounding move calmly without lecturing, then let the student pick their preferred tool.',
    maze_reading: 'Re-read the words directly before and after the blank; see whether each choice fits both grammar and meaning.',
    concept_sort: 'State the category rule aloud first, then verify whether the card detail matches that rule.',
    sequence_order: 'Lock the first and last anchor steps in place, then verify cause-and-effect transition words in between.',
    tiered_writing: 'Say the complete sentence aloud using the stem first, count the words together, then write one phrase at a time.',
    choice_board: 'Name the task goal and success step aloud, model one brief starter together, then let the student begin.',
    symbol_runner: 'Model the crisp sound or value immediately (no guessing), echo together, then fold back after 2 known items.',
    vocab_meaning: 'Say the word, give a plain definition + example sentence, contrast a non-example, then ask the student to use it.',
    vocab_word: 'Read the meaning aloud, point to the clue words, say the target word together, then revisit it later.',
    vocab_blank: 'Read the full sentence with the blank aloud, name what kind of word fits, then try the choice in context.',
    vocab_picture: 'Say the word clearly, connect it to one concrete detail in the picture, then echo the word together.',
    vocab_picture_word: 'Name what is happening in the picture aloud, connect it to the target word, then say the word together.',
    read_along: 'Echo-read tricky phrases together, then point straight to the evidence sentence before answering.',
  };
  var DI_LITERACY_MODELS = {
    blending: 'My turn: Say each sound smoothly without stopping, then slide them together into the whole word.',
    segmentation: 'My turn: Say the whole word clearly, then tap one box or finger for each single sound.',
    isolation: 'My turn: Say the word slowly, spotlight the target position, and clip the single sound cleanly.',
    counting: 'My turn: Say the word aloud and raise one finger per sound (remembering digraphs count as one sound).',
    manipulation: 'My turn: Say the base word, show which sound swaps out and in, then blend the new word.',
    decoding: 'My turn: Point left-to-right under each spelling, say each sound, then read the whole word smoothly.',
    mapping: 'My turn: Say the word, tap one box per sound, and place one spelling tile into each box.',
    missing_letter: 'My turn: Say the whole word, listen for the sound in the blank, and write the matching spelling.',
    orthography: 'My turn: Sound out the regular parts first, then point out the unexpected heart-word part to remember.',
    word_scramble: 'My turn: Say the word slowly, listen for the first sound to the last, and arrange each chunk in order.',
    rhyming: 'My turn: Say the prompt word, emphasize its ending sound pattern, and show why the matching word rhymes.',
    sound_sort: 'My turn: Say the word cleanly, name its target sound, and place it under the matching header.',
    syllable_blending: 'My turn: Say each syllable clearly, then sweep your hand to blend the parts into one word.',
    syllable_counting: 'My turn: Say the word naturally, clap once per vowel beat, and state the total number of syllables.',
    word_families: 'My turn: Point to the shared ending chunk, add the opening sound, and read the family word smoothly.',
    read_sentence: 'My turn: Track under every word, decode steadily, and read the whole sentence with natural phrasing.',
    sentence_match: 'My turn: Read the sentence aloud, underline the key clue words, and match them to the picture.',
    read_passage: 'My turn: Model smooth phrasing on the first lines, then invite the class to echo-read together.',
    letter_tracing: 'My turn: Say the starting spot and stroke path aloud while tracing cleanly, then say the letter sound.',
    spelling_bee: 'My turn: Repeat the word, tap each sound in order, then spell one sound at a time.',
    maze_reading: 'My turn: Read through the blank aloud, try each choice in context, and show why the best choice fits.',
    vocab_meaning: 'My turn: Pronounce the word clearly, give a student-friendly meaning, and use it in a short sentence.',
    vocab_word: 'My turn: Read the meaning aloud, point to the clue words, and name the exact vocabulary word.',
    vocab_blank: 'My turn: Read the sentence aloud, pause at the blank, and show how the context clues point to the right word.',
    vocab_picture: 'My turn: Say the word clearly and point to the visual cue in the picture that shows its meaning.',
    vocab_picture_word: 'My turn: Describe the picture in plain words and match it directly to the target vocabulary word.',
    read_along: 'My turn: Read the sentence with steady phrasing, pause at any key word, then echo-read together.',
    symbol_runner: 'My turn: Point to the symbol, give its crisp name or sound cleanly, then echo together.',
    concept_sort: 'My turn: Read the card aloud, compare it against the category rule, and explain why it belongs.',
    sequence_order: 'My turn: Read the items aloud, identify the starting event first, and verify the time clues in order.',
    tiered_writing: 'My turn: Think aloud using the sentence frame, rehearse the sentence orally, then write it clearly.',
    choice_board: 'My turn: Preview the choices, model the first step of one option, then confirm understanding.',
    math_ccc: 'My turn: Name a derived-fact strategy on a parallel example, say the steps aloud, then solve together.',
    math_rehearsal: 'My turn: Model the new fact with a visual strategy, echo it twice together, then fold between known facts.',
    manip_base_ten: 'My turn: Build a parallel number with blocks, show any trade of 10 ones for 1 ten, then read expanded form.',
    manip_fraction_bars: 'My turn: Line up two equal wholes side by side, count shaded unit parts, then compare sizes visually.',
    manip_number_line: 'My turn: Mark the start value on a parallel line, show the hop direction, and count spaces aloud.',
    manip_balance_scale: 'My turn: Remove loose units from both pans equally on a parallel equation, then split x into equal groups.',
    manip_clock: 'My turn: Locate the short hour hand first on a parallel time, then skip-count minutes by 5s around the dial.',
    manip_area_model: 'My turn: Split a parallel product into tens and ones boxes, multiply each partial area, then add them up.',
    stem_geometry_grid: 'My turn: Trace shaded squares inside for area and bold outside edges for perimeter on a parallel figure.',
    stem_forces_lever: 'My turn: Compute weight times distance on each side of a parallel lever to show why it balances or tips.',
    stem_data_lab: 'My turn: Read the graph title and scale aloud, point to the exact bar heights, then compute the measure.',
    stem_food_web: 'My turn: Trace one energy arrow from producer to consumer aloud and explain what shifts if one species drops.',
    life_money: 'My turn: Count up aloud from a parallel price to the next quarter and dollar until reaching the bill paid.',
    life_calendar: 'My turn: Point to the starting date on the grid, slide down by full weeks, then count single days across.',
    aac_board: 'My turn: Tap 2 to 3 core words on the board while speaking a natural sentence, then pause expectantly.',
    sel_task_chunks: 'My turn: Read only Step 1 aloud, model starting it calmly, then show how to mark it done before Step 2.',
  };

  function formatDiItemLabel(it, fallbackIndex) {
    if (it && typeof it.word === 'string' && it.word.trim()) return it.word.replace(/\s+/g, ' ').trim();
    if (it && typeof it.a === 'number' && typeof it.b === 'number' && it.op) {
      var opSym = it.op === '*' || it.op === 'x' ? '\u00d7' : (it.op === '/' ? '\u00f7' : (it.op === '-' ? '\u2212' : String(it.op)));
      return it.a + ' ' + opSym + ' ' + it.b;
    }
    if (it && typeof it.title === 'string' && it.title.trim()) return it.title.replace(/\s+/g, ' ').trim();
    if (it && typeof it.prompt === 'string' && it.prompt.trim()) return it.prompt.replace(/\s+/g, ' ').trim().slice(0, 72);
    return 'Item ' + fallbackIndex;
  }

  function isTimedMode(m) {
    return /^(?:probe|c[h]eck)$/i.test(String(m || ''));
  }

  function parseSafeJson(raw) {
    if (!raw || typeof raw !== 'string') return null;
    try {
      return JSON.parse(raw, function (k, v) {
        return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v;
      });
    } catch (_) {
      return null;
    }
  }

  function extractDiDeck(html) {
    var mBlock = /<script\b[^>]*id="packet-manifest"[^>]*>([\s\S]*?)<\/script>/i.exec(html);
    var manifest = mBlock ? parseSafeJson(mBlock[1]) : null;
    if (!manifest || (manifest.packet && isTimedMode(manifest.packet.mode))) return null;
    var dBlock = /<script\b[^>]*id="(?:packet-data|packet-lesson|lesson-data)"[^>]*>([\s\S]*?)<\/script>/i.exec(html);
    var lesson = dBlock ? parseSafeJson(dBlock[1]) : null;
    if (!lesson) {
      var startAt = -1;
      var marker = '"use strict";\nvar lesson=';
      var mIdx = html.indexOf(marker);
      if (mIdx >= 0) {
        startAt = mIdx + marker.length;
      } else {
        var markerCr = '"use strict";\r\nvar lesson=';
        var crIdx = html.indexOf(markerCr);
        if (crIdx >= 0) {
          startAt = crIdx + markerCr.length;
        } else {
          var openMatch = /\(function\s*\(\)\s*\{\s*"use strict";\s*var lesson=/.exec(html);
          if (openMatch) startAt = openMatch.index + openMatch[0].length;
        }
      }
      if (startAt >= 0) {
        var endAt = html.indexOf(';\nvar labels=', startAt);
        if (endAt < 0) endAt = html.indexOf(';\r\nvar labels=', startAt);
        if (endAt > startAt) lesson = parseSafeJson(html.slice(startAt, endAt));
      }
    }
    if (!lesson || lesson.check || isTimedMode(lesson.mode) || (lesson.helpPlan && isTimedMode(lesson.helpPlan.mode))) return null;
    var blocks = Array.isArray(lesson.blocks) ? lesson.blocks : [];
    var items = [];
    var isPhonics = false;
    var isVocab = false;
    var isLiteracy = false;
    var isArithmetic = false;
    var isSymbolRunner = false;
    var primaryManipAct = '';
    var primaryStemAct = '';
    var primaryLifeAct = '';
    blocks.forEach(function (blk) {
      if (!blk || !Array.isArray(blk.items)) return;
      var act = String(blk.activity || '');
      if (/^(?:blending|segmentation|isolation|counting|manipulation|decoding|mapping|missing_letter|orthography|rhyming|sound_sort|spelling_bee|syllable_|word_|letter_tracing|read_sentence|sentence_match|read_passage)/.test(act)) {
        isPhonics = true;
        isLiteracy = true;
      } else if (/^vocab_/.test(act)) {
        isVocab = true;
        isLiteracy = true;
      } else if (/^(?:read_along|maze_reading|concept_sort|sequence_order|tiered_writing|choice_board)/.test(act)) {
        isLiteracy = true;
      } else if (act === 'symbol_runner') {
        isLiteracy = true;
        isSymbolRunner = true;
      } else if (/^(?:math_ccc|math_rehearsal)$/.test(act)) {
        isArithmetic = true;
      } else if (/^manip_/i.test(act)) {
        if (!primaryManipAct) primaryManipAct = act;
      } else if (/^stem_/i.test(act)) {
        if (!primaryStemAct) primaryStemAct = act;
      } else if (/^life_/i.test(act)) {
        if (!primaryLifeAct) primaryLifeAct = act;
      }
      blk.items.forEach(function (it, idx) {
        if (!it || typeof it !== 'object') return;
        items.push({
          n: items.length + 1,
          activity: act,
          word: typeof it.word === 'string' ? it.word.replace(/\s+/g, ' ').trim() : '',
          label: formatDiItemLabel(it, items.length + 1),
          prompt: String(it.prompt || formatDiItemLabel(it, idx + 1)).replace(/\s+/g, ' ').trim(),
          workedExample: String(it.workedExample || it.strategy || '').replace(/\s+/g, ' ').trim(),
          modelCue: DI_LITERACY_MODELS[act] || '',
          hint: String(it.hint || it.teachLine || '').replace(/\s+/g, ' ').trim(),
          fix: DI_ACTIVITY_FIXES[act] || 'Model one parallel example aloud (I Do), complete the first step together (We Do), then try independently (You Do).',
        });
      });
    });
    if (!items.length) return null;
    return {
      title: String(lesson.title || manifest.title || 'Guided Activity'),
      isPhonics: isPhonics,
      isVocab: isVocab,
      isLiteracy: isLiteracy,
      isArithmetic: isArithmetic,
      isSymbolRunner: isSymbolRunner,
      primaryManipAct: primaryManipAct,
      primaryStemAct: primaryStemAct,
      primaryLifeAct: primaryLifeAct,
      items: items,
    };
  }

  function renderDiDrawer() {
    if (!diToggleBtn || !diDrawer) return;
    if (!diDeck || !diDeck.items.length) {
      diToggleBtn.hidden = true;
      diDrawer.hidden = true;
      return;
    }
    diToggleBtn.hidden = false;
    diToggleBtn.setAttribute('aria-expanded', String(diOpen));
    diDrawer.hidden = !diOpen;
    if (typeof syncTryDrawSlideSlot === 'function') syncTryDrawSlideSlot();
    if (!diOpen) return;
    var idx = Math.max(0, Math.min(diIndex, diDeck.items.length - 1));
    var item = diDeck.items[idx];
    var markKey = String(idx);
    var curMark = diMarks[markKey] || '';
    diDrawer.textContent = '';

    var head = doc.createElement('div');
    head.className = 'try-di-head';
    var titleEl = doc.createElement('strong');
    titleEl.textContent = 'Live DI Cue \u2014 Item ' + (idx + 1) + ' of ' + diDeck.items.length + (hideAnswers ? ' (answers hidden)' : (' \u00b7 ' + item.label));
    head.appendChild(titleEl);

    var prevB = doc.createElement('button');
    prevB.type = 'button'; prevB.className = 'btn btn-small'; prevB.textContent = 'Prev cue';
    prevB.disabled = idx <= 0;
    prevB.addEventListener('click', function () { diIndex = Math.max(0, idx - 1); renderDiDrawer(); });
    var nextB = doc.createElement('button');
    nextB.type = 'button'; nextB.className = 'btn btn-small'; nextB.textContent = 'Next cue';
    nextB.disabled = idx >= diDeck.items.length - 1;
    nextB.addEventListener('click', function () { diIndex = Math.min(diDeck.items.length - 1, idx + 1); renderDiDrawer(); });
    head.appendChild(prevB);
    head.appendChild(nextB);

    var tally = doc.createElement('span');
    tally.className = 'try-di-tally';
    tally.setAttribute('role', 'group');
    tally.setAttribute('aria-label', 'Live item tally');
    var okB = doc.createElement('button');
    okB.type = 'button'; okB.className = 'btn btn-small'; okB.textContent = '+ Got it';
    okB.setAttribute('data-try-di-mark', 'ok');
    okB.setAttribute('aria-pressed', String(curMark === 'ok'));
    okB.addEventListener('click', function () {
      diMarks[markKey] = curMark === 'ok' ? '' : 'ok';
      renderDiDrawer();
    });
    var missB = doc.createElement('button');
    missB.type = 'button'; missB.className = 'btn btn-small'; missB.textContent = '\u2212 Ask again';
    missB.setAttribute('data-try-di-mark', 'miss');
    missB.setAttribute('aria-pressed', String(curMark === 'miss'));
    missB.addEventListener('click', function () {
      diMarks[markKey] = curMark === 'miss' ? '' : 'miss';
      renderDiDrawer();
    });
    tally.appendChild(okB);
    tally.appendChild(missB);
    head.appendChild(tally);

    var timerPill = doc.createElement('span');
    timerPill.className = 'try-di-tally try-di-timer';
    timerPill.setAttribute('data-try-di-timer', '1');
    var timerOut = doc.createElement('span');
    timerOut.className = 'try-di-summary';
    timerOut.setAttribute('data-try-di-timer-readout', '1');
    timerOut.textContent = tryTimerSec === 0 ? '0:00 (time)' : formatTryTimer(tryTimerSec);
    var timerBtn = doc.createElement('button');
    timerBtn.type = 'button';
    timerBtn.className = 'btn btn-small';
    timerBtn.setAttribute('data-try-di-timer-toggle', '1');
    timerBtn.setAttribute('aria-pressed', String(tryTimerRunning));
    timerBtn.textContent = tryTimerRunning ? 'Pause' : formatTryTimerBtnLabel(tryTimerDefaultSec);
    timerBtn.addEventListener('click', toggleTryTimer);
    var timerMinInp = doc.createElement('input');
    timerMinInp.type = 'number';
    timerMinInp.min = '0';
    timerMinInp.max = '60';
    timerMinInp.step = '1';
    timerMinInp.className = 'try-timer-inp';
    timerMinInp.value = String(Math.floor(tryTimerDefaultSec / 60));
    timerMinInp.setAttribute('data-try-di-timer-min', '1');
    timerMinInp.setAttribute('aria-label', 'Timer minutes');
    var timerSecInp = doc.createElement('input');
    timerSecInp.type = 'number';
    timerSecInp.min = '0';
    timerSecInp.max = '59';
    timerSecInp.step = '1';
    timerSecInp.className = 'try-timer-inp';
    timerSecInp.value = String(tryTimerDefaultSec % 60);
    timerSecInp.setAttribute('data-try-di-timer-sec', '1');
    timerSecInp.setAttribute('aria-label', 'Timer seconds');
    var onDiTimerKey = function (ev) {
      if (ev.key === 'Enter' && !ev.repeat && !ev.ctrlKey && !ev.metaKey && !ev.altKey) {
        ev.preventDefault();
        applyTryTimerDuration(timerMinInp.value, timerSecInp.value);
      }
    };
    timerMinInp.addEventListener('keydown', onDiTimerKey);
    timerSecInp.addEventListener('keydown', onDiTimerKey);
    var timerSetBtn = doc.createElement('button');
    timerSetBtn.type = 'button';
    timerSetBtn.className = 'btn btn-small';
    timerSetBtn.setAttribute('data-try-di-timer-set', '1');
    timerSetBtn.textContent = 'Set';
    timerSetBtn.addEventListener('click', function () {
      applyTryTimerDuration(timerMinInp.value, timerSecInp.value);
    });
    var timerRingBtn = doc.createElement('button');
    timerRingBtn.type = 'button';
    timerRingBtn.className = 'btn btn-small';
    timerRingBtn.setAttribute('data-try-di-timer-ring', '1');
    timerRingBtn.setAttribute('aria-pressed', String(tryTimerRingOn));
    timerRingBtn.textContent = tryTimerRingOn ? 'Ring: On' : 'Ring: Off';
    timerRingBtn.addEventListener('click', function () {
      tryTimerRingOn = !tryTimerRingOn;
      updateTryTimerDisplay();
    });
    var timerTestBtn = doc.createElement('button');
    timerTestBtn.type = 'button';
    timerTestBtn.className = 'btn btn-small';
    timerTestBtn.setAttribute('data-try-di-timer-ring-test', '1');
    timerTestBtn.setAttribute('aria-label', 'Test timer ring');
    timerTestBtn.textContent = 'Test';
    timerTestBtn.addEventListener('click', function () {
      playTryTimerRing();
    });
    var timerColon = doc.createElement('span');
    timerColon.setAttribute('aria-hidden', 'true');
    timerColon.textContent = ':';
    timerPill.appendChild(timerOut);
    timerPill.appendChild(timerBtn);
    timerPill.appendChild(timerMinInp);
    timerPill.appendChild(timerColon);
    timerPill.appendChild(timerSecInp);
    timerPill.appendChild(timerSetBtn);
    timerPill.appendChild(timerRingBtn);
    timerPill.appendChild(timerTestBtn);
    head.appendChild(timerPill);

    var okCount = 0;
    var missCount = 0;
    Object.keys(diMarks).forEach(function (k) {
      if (diMarks[k] === 'ok') okCount += 1;
      else if (diMarks[k] === 'miss') missCount += 1;
    });
    if (okCount || missCount) {
      var sumSpan = doc.createElement('span');
      sumSpan.className = 'try-di-summary';
      sumSpan.setAttribute('data-try-di-summary', '1');
      sumSpan.textContent = 'Got it: ' + okCount + ' \u00b7 Ask again: ' + missCount;
      head.appendChild(sumSpan);

      var copyBtn = doc.createElement('button');
      copyBtn.type = 'button';
      copyBtn.className = 'btn btn-small';
      copyBtn.setAttribute('data-try-di-copy', '1');
      copyBtn.textContent = 'Copy tally';
      copyBtn.addEventListener('click', function () {
        var missedNums = Object.keys(diMarks)
          .filter(function (k) { return diMarks[k] === 'miss'; })
          .map(function (k) { return Number(k); })
          .sort(function (a, b) { return a - b; })
          .map(function (mi) {
            var itM = diDeck.items[mi];
            return '#' + (itM ? itM.n : (mi + 1)) + (!hideAnswers && itM ? (' ' + itM.label) : '');
          });
        var summaryText = diDeck.title + ' \u2014 Got it: ' + okCount + ', Ask again: ' + missCount
          + (missedNums.length ? (' (' + missedNums.join(', ') + ')') : '') + '.';
        copyTextOffline(summaryText, function () {
          copyBtn.textContent = 'Tally copied';
        }, function () {
          copyBtn.textContent = 'Copy unavailable';
        });
      });
      head.appendChild(copyBtn);
    }

    if (diDeck.isPhonics) {
      var deckWords = [];
      var seenDeckWord = Object.create(null);
      diDeck.items.forEach(function (it) {
        var rw = String((it && it.word) || '').trim();
        var lw = rw.toLowerCase();
        if (rw && /^[A-Za-z][A-Za-z\u0027-]{0,23}$/.test(rw) && !seenDeckWord[lw] && deckWords.length < 20) {
          seenDeckWord[lw] = true;
          deckWords.push(rw);
        }
      });
      var stLink = doc.createElement('a');
      stLink.className = 'btn btn-small';
      stLink.setAttribute('data-try-di-teach-lesson', '1');
      stLink.href = deckWords.length
        ? ('packets-make.html#rehearse=' + encodeURIComponent(deckWords.join(',')) + '&teach=words')
        : 'packets-make.html#teach=1';
      stLink.target = '_blank';
      stLink.rel = 'noopener';
      stLink.textContent = 'Teach sounds (Watch \u00b7 Say \u00b7 Try)';
      head.appendChild(stLink);
    }
    diDrawer.appendChild(head);

    var grid = doc.createElement('div');
    grid.className = 'try-di-grid';
    var mkCard = function (heading, bodyText, attr) {
      var c = doc.createElement('div');
      c.className = 'try-di-card';
      if (attr) c.setAttribute(attr, '1');
      var h = doc.createElement('h3'); h.textContent = heading;
      var p = doc.createElement('p'); p.textContent = bodyText;
      c.appendChild(h); c.appendChild(p);
      return c;
    };
    grid.appendChild(mkCard('I Do (Model)', item.workedExample || item.modelCue || 'Model a parallel example aloud with different numbers or words before starting this item.', 'data-try-di-ido'));
    grid.appendChild(mkCard('We Do (Guide)', hideAnswers ? 'Ask students to explain their first step aloud before selecting or submitting.' : (item.hint || item.prompt), 'data-try-di-wedo'));
    grid.appendChild(mkCard('Fix a Miss Right Away', item.fix, 'data-try-di-fix'));
    diDrawer.appendChild(grid);

    var okCount = 0;
    var missedIndices = [];
    var missedList = [];
    var missedWords = [];
    var seenMissedWord = Object.create(null);
    var missedFacts = [];
    var seenMissedFact = Object.create(null);
    var missedSymbols = [];
    var seenMissedSymbol = Object.create(null);
    Object.keys(diMarks).forEach(function (k) {
      if (diMarks[k] === 'ok') {
        okCount += 1;
      } else if (diMarks[k] === 'miss') {
        var mi = Number(k);
        var mItem = diDeck.items[mi];
        if (mItem) {
          missedIndices.push(mi);
          missedList.push('#' + mItem.n + (hideAnswers ? '' : (' ' + mItem.label)));
          var rawW = String(mItem.word || '').trim();
          if (rawW && /^[A-Za-z][A-Za-z\u0027 -]{0,30}$/.test(rawW) && !seenMissedWord[rawW.toLowerCase()] && missedWords.length < 12) {
            seenMissedWord[rawW.toLowerCase()] = true;
            missedWords.push(rawW);
          }
          var factCandidate = String(mItem.word || mItem.label || '').trim();
          if (diDeck.isArithmetic && factCandidate && /\d+\s*[+\-\u2212\u00d7xX*\u00f7\/]\s*\d+/.test(factCandidate) && !seenMissedFact[factCandidate] && missedFacts.length < 12) {
            seenMissedFact[factCandidate] = true;
            missedFacts.push(factCandidate);
          }
          var symCandidate = String(mItem.word || mItem.label || '').trim();
          if (diDeck.isSymbolRunner && symCandidate && !seenMissedSymbol[symCandidate.toLowerCase()] && missedSymbols.length < 12) {
            seenMissedSymbol[symCandidate.toLowerCase()] = true;
            missedSymbols.push(symCandidate);
          }
        }
      }
    });
    missedIndices.sort(function (a, b) { return a - b; });
    if (missedList.length || okCount > 0) {
      var mBar = doc.createElement('div');
      mBar.className = 'try-di-missed';
      mBar.setAttribute('data-try-di-missed', '1');
      mBar.setAttribute('role', 'status');
      var sumSpan = doc.createElement('span');
      sumSpan.setAttribute('data-try-di-tally-summary', '1');
      sumSpan.textContent = 'Got it: ' + okCount + ' \u00b7 Ask again: ' + missedList.length;
      mBar.appendChild(sumSpan);
      if (missedList.length) {
        mBar.appendChild(doc.createTextNode(' \u00b7 '));
        var mSpan = doc.createElement('span');
        mSpan.textContent = 'Ask again before closing (' + missedList.length + '): ' + missedList.join(', ');
        mBar.appendChild(mSpan);
        var jumpBtn = doc.createElement('button');
        jumpBtn.type = 'button';
        jumpBtn.className = 'btn btn-small';
        jumpBtn.setAttribute('data-try-di-jump-missed', '1');
        jumpBtn.textContent = 'Jump to missed';
        jumpBtn.addEventListener('click', function () {
          var nextMiss = missedIndices.filter(function (i) { return i > idx; })[0];
          diIndex = nextMiss != null ? nextMiss : missedIndices[0];
          sendNav('goto', diIndex, 'goto');
          renderDiDrawer();
        });
        mBar.appendChild(doc.createTextNode(' '));
        mBar.appendChild(jumpBtn);
        missedIndices.slice(0, 6).forEach(function (mi) {
          var mIt = diDeck.items[mi];
          if (!mIt) return;
          var pill = doc.createElement('button');
          pill.type = 'button';
          pill.className = 'btn btn-small try-di-jump-pill';
          pill.setAttribute('data-try-di-jump', String(mi));
          pill.textContent = 'Go #' + mIt.n;
          pill.addEventListener('click', function () {
            diIndex = mi;
            sendNav('goto', mi, 'goto');
            renderDiDrawer();
          });
          mBar.appendChild(doc.createTextNode(' '));
          mBar.appendChild(pill);
        });
      }
      if (diDeck.isLiteracy && !hideAnswers && missedWords.length) {
        var wcLink = doc.createElement('a');
        wcLink.className = 'btn btn-small';
        wcLink.setAttribute('data-try-di-word-cards', '1');
        wcLink.href = 'packets-present-export.html#words=' + encodeURIComponent(missedWords.join(',')) + '&script=1';
        wcLink.target = '_blank';
        wcLink.rel = 'noopener';
        wcLink.textContent = 'Word-Card DI drill';
        mBar.appendChild(doc.createTextNode(' '));
        mBar.appendChild(wcLink);
        if (diDeck.isVocab) {
          var vsLink = doc.createElement('a');
          vsLink.className = 'btn btn-small';
          vsLink.setAttribute('data-try-di-vocab-script', '1');
          vsLink.href = 'packets-vocab.html#rehearse=' + encodeURIComponent(missedWords.join(',')) + '&script=1';
          vsLink.target = '_blank';
          vsLink.rel = 'noopener';
          vsLink.textContent = 'Vocab script (missed)';
          mBar.appendChild(doc.createTextNode(' '));
          mBar.appendChild(vsLink);
          var vtLive = doc.createElement('a');
          vtLive.className = 'btn btn-small';
          vtLive.setAttribute('data-try-di-teach-vocab', '1');
          vtLive.href = "packets-vocab-teach.html#words=" + encodeURIComponent(missedWords.join(","));
          vtLive.target = '_blank';
          vtLive.rel = 'noopener';
          vtLive.textContent = 'Teach vocab live';
          mBar.appendChild(doc.createTextNode(' '));
          mBar.appendChild(vtLive);
        }
        var missedPhonicsWords = missedWords.filter(function (w) { return /^[A-Za-z][A-Za-z\u0027-]{0,23}$/.test(w); });
        if (diDeck.isPhonics && missedPhonicsWords.length) {
          var psLink = doc.createElement('a');
          psLink.className = 'btn btn-small';
          psLink.setAttribute('data-try-di-phonics-script', '1');
          psLink.href = 'packets-make.html#rehearse=' + encodeURIComponent(missedPhonicsWords.join(',')) + '&script=1';
          psLink.target = '_blank';
          psLink.rel = 'noopener';
          psLink.textContent = 'Phonics script (missed)';
          mBar.appendChild(doc.createTextNode(' '));
          mBar.appendChild(psLink);
          var tsLink = doc.createElement('a');
          tsLink.className = 'btn btn-small';
          tsLink.setAttribute('data-try-di-teach-sounds', '1');
          tsLink.href = 'packets-make.html#rehearse=' + encodeURIComponent(missedPhonicsWords.join(',')) + '&teach=words';
          tsLink.target = '_blank';
          tsLink.rel = 'noopener';
          tsLink.textContent = 'Teach missed sounds';
          mBar.appendChild(doc.createTextNode(' '));
          mBar.appendChild(tsLink);
          var spLive = doc.createElement('a');
          spLive.className = 'btn btn-small';
          spLive.setAttribute('data-try-di-teach-spelling', '1');
          spLive.href = "packets-spelling-teach.html#words=" + encodeURIComponent(missedPhonicsWords.join(","));
          spLive.target = '_blank';
          spLive.rel = 'noopener';
          spLive.textContent = 'Teach spelling live';
          mBar.appendChild(doc.createTextNode(' '));
          mBar.appendChild(spLive);
          var chLive = doc.createElement('a');
          chLive.className = 'btn btn-small';
          chLive.setAttribute('data-try-di-teach-chain', '1');
          chLive.href = "packets-chain-teach.html#words=" + encodeURIComponent(missedPhonicsWords.join(","));
          chLive.target = '_blank';
          chLive.rel = 'noopener';
          chLive.textContent = 'Word chain live';
          mBar.appendChild(doc.createTextNode(' '));
          mBar.appendChild(chLive);
        }
        if ((diDeck.isPhonics || diDeck.isVocab) && missedPhonicsWords.some(function (w) { return w.length >= 6; })) {
          var moLive = doc.createElement('a');
          moLive.className = 'btn btn-small';
          moLive.setAttribute('data-try-di-teach-morphology', '1');
          moLive.href = "packets-morphology-teach.html#words=" + encodeURIComponent(missedPhonicsWords.join(","));
          moLive.target = '_blank';
          moLive.rel = 'noopener';
          moLive.textContent = 'Peel morphemes live';
          mBar.appendChild(doc.createTextNode(' '));
          mBar.appendChild(moLive);
        }
      }
      if (diDeck.isArithmetic && !hideAnswers && missedFacts.length) {
        var mfLink = doc.createElement('a');
        mfLink.className = 'btn btn-small';
        mfLink.setAttribute('data-try-di-rehearse-facts', '1');
        mfLink.href = "packets-math-practice.html#rehearse=" + encodeURIComponent(missedFacts.join(",")) + "&script=1";
        mfLink.target = '_blank';
        mfLink.rel = 'noopener';
        mfLink.textContent = 'Rehearse missed facts';
        mBar.appendChild(doc.createTextNode(' '));
        mBar.appendChild(mfLink);
        var mtLink = doc.createElement('a');
        mtLink.className = 'btn btn-small';
        mtLink.setAttribute('data-try-di-teach-facts', '1');
        mtLink.href = "packets-math-teach.html#rehearse=" + encodeURIComponent(missedFacts.slice(0, 8).join(","));
        mtLink.target = '_blank';
        mtLink.rel = 'noopener';
        mtLink.textContent = 'Teach facts live';
        mBar.appendChild(doc.createTextNode(' '));
        mBar.appendChild(mtLink);
        var mqLink = doc.createElement('a');
        mqLink.className = 'btn btn-small';
        mqLink.setAttribute('data-try-di-timed-facts', '1');
        mqLink.href = "packets-check.html#own=" + encodeURIComponent(missedFacts.slice(0, 12).join("\n"));
        mqLink.target = '_blank';
        mqLink.rel = 'noopener';
        mqLink.textContent = 'Timed round (missed)';
        mBar.appendChild(doc.createTextNode(' '));
        mBar.appendChild(mqLink);
        var oqLines = missedFacts.slice(0, 12).map(function (expr) {
          var fm = /^(\d{1,3})\s*([+\-\u2212\u00D7xX*\u00F7/])\s*(\d{1,3})$/.exec(String(expr || '').trim());
          if (!fm) return '';
          var fa = Number(fm[1]), fop = fm[2], fb = Number(fm[3]);
          var fans = NaN, fsym = fop;
          if (fop === '+') { fans = fa + fb; fsym = '+'; }
          else if (fop === '-' || fop === '\u2212') { fans = fa - fb; fsym = '\u2212'; }
          else if (fop === '\u00D7' || fop === 'x' || fop === 'X' || fop === '*') { fans = fa * fb; fsym = '\u00D7'; }
          else if (fb !== 0 && fa % fb === 0) { fans = fa / fb; fsym = '\u00F7'; }
          if (!isFinite(fans) || fans < 0) return '';
          var fDist = [];
          [fans + 1, fans - 1, fans + 2, fans + 10, fans + 3].forEach(function (c) {
            if (c >= 0 && c !== fans && fDist.indexOf(c) < 0 && fDist.length < 3) fDist.push(c);
          });
          return "What is " + fa + " " + fsym + " " + fb + "? | *" + fans + " | " + fDist.join(" | ");
        }).filter(Boolean).join("\n");
        if (oqLines) {
          var moqLink = doc.createElement('a');
          moqLink.className = 'btn btn-small';
          moqLink.setAttribute('data-try-di-offline-ticket', '1');
          moqLink.href = "packets-quiz-export.html#form-title=" + encodeURIComponent("Missed Facts Exit Ticket") + "&form-lines=" + encodeURIComponent(oqLines);
          moqLink.target = '_blank';
          moqLink.rel = 'noopener';
          moqLink.textContent = 'Offline exit ticket';
          mBar.appendChild(doc.createTextNode(' '));
          mBar.appendChild(moqLink);
        }
      }
      if (diDeck.isSymbolRunner && !hideAnswers && missedSymbols.length) {
        var srLink = doc.createElement('a');
        srLink.className = 'btn btn-small';
        srLink.setAttribute('data-try-di-rehearse-symbols', '1');
        srLink.href = 'packets-symbol-runner.html#rehearse=' + encodeURIComponent(missedSymbols.join(',')) + '&script=1';
        srLink.target = '_blank';
        srLink.rel = 'noopener';
        srLink.textContent = 'Rehearse missed symbols';
        mBar.appendChild(doc.createTextNode(' '));
        mBar.appendChild(srLink);
      }
      if (diDeck.primaryManipAct && !hideAnswers) {
        var mnLink = doc.createElement('a');
        mnLink.className = 'btn btn-small';
        mnLink.setAttribute('data-try-di-visual-script', '1');
        mnLink.href = 'packets-manipulatives.html#activity=' + encodeURIComponent(diDeck.primaryManipAct) + '&script=1';
        mnLink.target = '_blank';
        mnLink.rel = 'noopener';
        mnLink.textContent = 'Open visual DI script';
        mBar.appendChild(doc.createTextNode(' '));
        mBar.appendChild(mnLink);
        if (diDeck.primaryManipAct === 'manip_fraction_bars') {
          var frLink = doc.createElement('a');
          frLink.className = 'btn btn-small';
          frLink.setAttribute('data-try-di-teach-fractions', '1');
          frLink.href = "packets-fraction-teach.html";
          frLink.target = '_blank';
          frLink.rel = 'noopener';
          frLink.textContent = 'Teach fractions live';
          mBar.appendChild(doc.createTextNode(' '));
          mBar.appendChild(frLink);
        } else if (diDeck.primaryManipAct === 'manip_base_ten') {
          var pvLink = doc.createElement('a');
          pvLink.className = 'btn btn-small';
          pvLink.setAttribute('data-try-di-teach-place-value', '1');
          pvLink.href = "packets-place-value-teach.html";
          pvLink.target = '_blank';
          pvLink.rel = 'noopener';
          pvLink.textContent = 'Teach place value live';
          mBar.appendChild(doc.createTextNode(' '));
          mBar.appendChild(pvLink);
        } else if (diDeck.primaryManipAct === 'manip_area_model') {
          var amLink = doc.createElement('a');
          amLink.className = 'btn btn-small';
          amLink.setAttribute('data-try-di-teach-area-model', '1');
          amLink.href = "packets-area-model-teach.html";
          amLink.target = '_blank';
          amLink.rel = 'noopener';
          amLink.textContent = 'Teach area model live';
          mBar.appendChild(doc.createTextNode(' '));
          mBar.appendChild(amLink);
        } else if (diDeck.primaryManipAct === 'manip_clock') {
          var tmLink = doc.createElement('a');
          tmLink.className = 'btn btn-small';
          tmLink.setAttribute('data-try-di-teach-time', '1');
          tmLink.href = "packets-time-teach.html";
          tmLink.target = '_blank';
          tmLink.rel = 'noopener';
          tmLink.textContent = 'Teach time live';
          mBar.appendChild(doc.createTextNode(' '));
          mBar.appendChild(tmLink);
        } else if (diDeck.primaryManipAct === 'manip_balance_scale') {
          var bsLink = doc.createElement('a');
          bsLink.className = 'btn btn-small';
          bsLink.setAttribute('data-try-di-teach-balance', '1');
          bsLink.href = "packets-balance-teach.html";
          bsLink.target = '_blank';
          bsLink.rel = 'noopener';
          bsLink.textContent = 'Teach equations live';
          mBar.appendChild(doc.createTextNode(' '));
          mBar.appendChild(bsLink);
        } else if (diDeck.primaryManipAct === 'manip_number_line') {
          var nlLink = doc.createElement('a');
          nlLink.className = 'btn btn-small';
          nlLink.setAttribute('data-try-di-teach-number-line', '1');
          nlLink.href = "packets-number-line-teach.html";
          nlLink.target = '_blank';
          nlLink.rel = 'noopener';
          nlLink.textContent = 'Teach number line live';
          mBar.appendChild(doc.createTextNode(' '));
          mBar.appendChild(nlLink);
        }
      }
      if (diDeck.primaryStemAct && !hideAnswers) {
        var stLabLink = doc.createElement('a');
        stLabLink.className = 'btn btn-small';
        stLabLink.setAttribute('data-try-di-lab-script', '1');
        stLabLink.href = 'packets-stem-lab.html#activity=' + encodeURIComponent(diDeck.primaryStemAct) + '&script=1';
        stLabLink.target = '_blank';
        stLabLink.rel = 'noopener';
        stLabLink.textContent = 'Open lab DI script';
        mBar.appendChild(doc.createTextNode(' '));
        mBar.appendChild(stLabLink);
        var stLive = doc.createElement('a');
        stLive.className = 'btn btn-small';
        stLive.setAttribute('data-try-di-stem-live', '1');
        stLive.href = diDeck.primaryStemAct === 'stem_geometry_grid'
          ? "packets-math-teach.html#family=mul-6"
          : "packets-word-problem-teach.html";
        stLive.target = '_blank';
        stLive.rel = 'noopener';
        stLive.textContent = diDeck.primaryStemAct === 'stem_geometry_grid'
          ? 'Teach facts live'
          : 'Teach bar models live';
        mBar.appendChild(doc.createTextNode(' '));
        mBar.appendChild(stLive);
      }
      if (diDeck.primaryLifeAct && !hideAnswers) {
        var lfLink = doc.createElement('a');
        lfLink.className = 'btn btn-small';
        lfLink.setAttribute('data-try-di-scenario-script', '1');
        lfLink.href = 'packets-life-skills.html#activity=' + encodeURIComponent(diDeck.primaryLifeAct) + '&script=1';
        lfLink.target = '_blank';
        lfLink.rel = 'noopener';
        lfLink.textContent = 'Open scenario DI script';
        mBar.appendChild(doc.createTextNode(' '));
        mBar.appendChild(lfLink);
        var lifeLiveAct = diDeck.primaryLifeAct;
        if (lifeLiveAct === 'life_kitchen' || lifeLiveAct === 'life_money' || lifeLiveAct === 'life_calendar' || lifeLiveAct === 'life_transit') {
          var lfLive = doc.createElement('a');
          lfLive.className = 'btn btn-small';
          lfLive.setAttribute('data-try-di-life-live', '1');
          lfLive.href = lifeLiveAct === 'life_kitchen'
            ? "packets-fraction-teach.html"
            : ((lifeLiveAct === 'life_calendar' || lifeLiveAct === 'life_transit')
              ? "packets-time-teach.html"
              : "packets-word-problem-teach.html");
          lfLive.target = '_blank';
          lfLive.rel = 'noopener';
          lfLive.textContent = lifeLiveAct === 'life_kitchen'
            ? 'Teach fractions live'
            : ((lifeLiveAct === 'life_calendar' || lifeLiveAct === 'life_transit')
              ? 'Teach time live'
              : 'Teach bar models live');
          mBar.appendChild(doc.createTextNode(' '));
          mBar.appendChild(lfLive);
        }
      }
      var tallyStatus = doc.createElement('span');
      tallyStatus.className = 'sr-only';
      tallyStatus.setAttribute('role', 'status');
      tallyStatus.setAttribute('aria-live', 'polite');
      tallyStatus.setAttribute('data-try-di-tally-status', '1');
      var copyTryBtn = doc.createElement('button');
      copyTryBtn.type = 'button';
      copyTryBtn.className = 'btn btn-small';
      copyTryBtn.setAttribute('data-try-di-copy-tally', '1');
      copyTryBtn.textContent = 'Copy tally';
      copyTryBtn.addEventListener('click', function () {
        var txt = (diDeck.title || 'Teach together') + ' \u2014 Got it: ' + okCount + ', Ask again: ' + missedList.length
          + (missedList.length ? (' (' + missedList.join(', ') + ')') : '') + '.';
        var setCopyState = function (ok) {
          copyTryBtn.textContent = ok ? 'Copied tally' : 'Copy unavailable';
          if (tallyStatus) tallyStatus.textContent = ok ? 'Copied live tally to clipboard.' : 'Clipboard copy is unavailable in this browser.';
          if (typeof window.setTimeout === 'function') {
            window.setTimeout(function () { if (copyTryBtn.isConnected) copyTryBtn.textContent = 'Copy tally'; }, 2500);
          }
        };
        copyTextOffline(txt, function () { setCopyState(true); }, function () { setCopyState(false); });
      });
      mBar.appendChild(doc.createTextNode(' '));
      mBar.appendChild(copyTryBtn);
      var csvTryBtn = doc.createElement('button');
      csvTryBtn.type = 'button';
      csvTryBtn.className = 'btn btn-small';
      csvTryBtn.setAttribute('data-try-di-download-csv', '1');
      csvTryBtn.textContent = 'Download tally (.csv)';
      csvTryBtn.addEventListener('click', function () {
        var csvCell = function (v) {
          var s = String(v == null ? '' : v);
          if (/^[ \t\r\n]*[=+\-@|]/.test(s)) s = '\u0027' + s;
          return '"' + s.replace(/"/g, '""') + '"';
        };
        var nowD = new Date();
        var day = nowD.getFullYear() + '-' + String(nowD.getMonth() + 1).padStart(2, '0') + '-' + String(nowD.getDate()).padStart(2, '0');
        var titleStr = diDeck.title || 'Teach together';
        var rows = [['date', 'script', 'item', 'status'].map(csvCell).join(',')];
        diDeck.items.forEach(function (it, i) {
          var mk = diMarks[String(i)];
          if (mk !== 'ok' && mk !== 'miss') return;
          var lbl = hideAnswers ? ('Item #' + it.n) : it.label;
          rows.push([day, titleStr, lbl, mk === 'ok' ? 'Got it' : 'Ask again'].map(csvCell).join(','));
        });
        var csvText = '\ufeff' + rows.join('\r\n') + '\r\n';
        var UrlApi = window.URL || URL;
        var BlobCtor = window.Blob || Blob;
        var u = '';
        try { u = UrlApi.createObjectURL(new BlobCtor([csvText], { type: 'text/csv;charset=utf-8' })); } catch (_) { u = ''; }
        if (u && doc.body) {
          var a = doc.createElement('a');
          a.href = u;
          var slug = String(titleStr).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'teach-together';
          a.download = slug + '-tally-' + day + '.csv';
          var okClick = false;
          try {
            doc.body.appendChild(a);
            a.click();
            okClick = true;
          } finally {
            if (a.parentNode) a.parentNode.removeChild(a);
            if (typeof window.setTimeout === 'function') {
              window.setTimeout(function () { try { UrlApi.revokeObjectURL(u); } catch (_) {} }, okClick ? 15000 : 0);
            } else {
              try { UrlApi.revokeObjectURL(u); } catch (_) {}
            }
          }
          if (okClick) {
            csvTryBtn.textContent = 'Downloaded CSV';
            if (tallyStatus) tallyStatus.textContent = 'Downloaded tally CSV.';
            if (typeof window.setTimeout === 'function') {
              window.setTimeout(function () { if (csvTryBtn.isConnected) csvTryBtn.textContent = 'Download tally (.csv)'; }, 2500);
            }
          }
        }
      });
      mBar.appendChild(doc.createTextNode(' '));
      mBar.appendChild(csvTryBtn);
      mBar.appendChild(tallyStatus);
      diDrawer.appendChild(mBar);
    }
  }

  if (diToggleBtn) {
    diToggleBtn.addEventListener('click', function () {
      diOpen = !diOpen;
      renderDiDrawer();
      if (diDrawer) diDrawer.setAttribute('data-cvd-cue', diOpen ? 'di-open' : 'di-closed');
      announce(diOpen ? 'Direct instruction cues opened.' : 'Direct instruction cues closed.');
    });
  }
  window.addEventListener('keydown', function (ev) {
    if (!ev || closed || !diDeck || !diDeck.items.length || ev.repeat || ev.isComposing || ev.keyCode === 229 || ev.ctrlKey || ev.metaKey || ev.altKey) return;
    var tag = ev.target && ev.target.tagName ? String(ev.target.tagName).toUpperCase() : '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (ev.target && ev.target.isContentEditable)) return;
    var k = String(ev.key || '');
    if (k === 'd' || k === 'D') {
      ev.preventDefault();
      diOpen = !diOpen;
      renderDiDrawer();
      return;
    }
    if (!diOpen) return;
    if (k === 'Escape' && !presenting) {
      ev.preventDefault();
      diOpen = false;
      renderDiDrawer();
      if (diToggleBtn && !diToggleBtn.hidden) { try { diToggleBtn.focus(); } catch (_) {} }
      return;
    }
    if (k === '+' || k === '=') {
      var okEl = diDrawer && diDrawer.querySelector('[data-try-di-mark="ok"]');
      if (okEl) { ev.preventDefault(); okEl.click(); }
    } else if (k === '-' || k === '_') {
      var msEl = diDrawer && diDrawer.querySelector('[data-try-di-mark="miss"]');
      if (msEl) { ev.preventDefault(); msEl.click(); }
    } else if (k === 'j' || k === 'J') {
      var jmEl = diDrawer && diDrawer.querySelector('[data-try-di-jump-missed="1"]');
      if (jmEl) { ev.preventDefault(); jmEl.click(); }
    }
  });
  var frame = null;
  var blobUrl = '';
  var navToken = '';
  var snapItems = Object.create(null);
  var MAX_SNAP_KEYS = 64;
  var MAX_SNAP_VALUE = 512 * 1024;
  var MAX_HTML_CHARS = 60 * 1024 * 1024;
  function isSafeSnapKey(key) {
    return typeof key === 'string' && key.length > 0 && key.length <= 256
      && key !== '__proto__' && key !== 'constructor' && key !== 'prototype';
  }
  function makeNavToken() {
    var hex = '0123456789abcdef';
    var out = '';
    var bytes = null;
    try {
      if (window.crypto && typeof window.crypto.getRandomValues === 'function') {
        bytes = window.crypto.getRandomValues(new window.Uint8Array(16));
      }
    } catch (_) {}
    for (var i = 0; i < 16; i++) {
      var b = bytes ? bytes[i] : Math.floor(Math.random() * 256);
      out += hex[(b >> 4) & 15] + hex[b & 15];
    }
    return out;
  }
  var channel = null;
  var pendingFocus = '';
  var pendingNavFocus = '';
  var navAnnounced = false;
  var busyBar = false;
  var closed = false;

  function withSnapshot(html, items, token) {
    var clean = String(html || '').replace(/<script\b[^>]*id="packet-store-snapshot"[^>]*>[\s\S]*?<\/script>/gi, '');
    var payload = { kind: STORE_KIND, items: items || {} };
    if (typeof token === 'string' && token.length >= 16) payload.nav = token;
    var json = JSON.stringify(payload)
      .replace(/</g, '\\u003c')
      .replace(/>/g, '\\u003e')
      .replace(/&/g, '\\u0026')
      .replace(/\u2028/g, '\\u2028')
      .replace(/\u2029/g, '\\u2029');
    var udlStyle = '';
    try {
      var rawUdl = window.localStorage && window.localStorage.getItem('alloflow-packets-udl/1');
      if (rawUdl) {
        var up = JSON.parse(rawUdl);
        if (up && typeof up === 'object') {
          var rules = [];
          if (up.large) rules.push('html{font-size:118%!important}');
          if (up.spacing) rules.push('body{letter-spacing:0.06em!important;word-spacing:0.14em!important;line-height:1.75!important}svg{letter-spacing:normal!important;word-spacing:normal!important}');
          if (up.font) rules.push('body{font-family:Verdana,"Trebuchet MS","Segoe UI",system-ui,sans-serif!important}');
          if (up.hc) rules.push(':root{color-scheme:dark;--bg:#000;--surface:#000;--card:#000;--paper:#000;--ink:#fff;--text:#fff;--muted:#fff;--line:#fbbf24;--line-strong:#fbbf24;--accent:#ff0;--accent-dark:#fde047;--on-accent:#000;--note:#000}body{background:#000!important;color:#fff!important}');
          else if (up.warm) rules.push(':root{color-scheme:light;--bg:#fdf6ec;--surface:#fffaf5;--card:#fffaf5;--paper:#fffaf5;--ink:#432714;--text:#432714;--muted:#5c381c;--line:#d4b895;--line-strong:#9a7449;--accent:#7c2d12;--accent-dark:#5c1d0c;--accent-soft:#f7ebd9;--note:#f7ebd9}body{background:#fdf6ec!important;color:#432714!important}');
          if (rules.length) udlStyle = '<style id="packet-udl-comfort">' + rules.join('') + '</style>';
        }
      }
    } catch (_) {}
    var block = '<script type="application/json" id="packet-store-snapshot">' + json + '</script>' + udlStyle;
    // In the head, BEFORE the file's own script: the player reads the block once, while it starts. Put before
    // </body> (as it was until 2026-11-16) it came after the script, the player found nothing, said "This browser
    // cannot keep your work" on every screen and never told this page which question was showing, so the teacher
    // bar stayed on question 1 and "Remove question" removed question 1. packets-open.js has always done it this way.
    var at = clean.search(/<\/head\s*>/i);
    return at >= 0 ? clean.slice(0, at) + block + clean.slice(at) : block + clean;
  }

  function revokeBlob() {
    if (blobUrl && typeof URL !== 'undefined' && typeof URL.revokeObjectURL === 'function') {
      try { URL.revokeObjectURL(blobUrl); } catch (_) {}
      blobUrl = '';
    }
  }
  function revokeDlUrl(u) {
    if (!u) return;
    if (activeDlUrls) activeDlUrls.delete(u);
    if (typeof URL !== 'undefined' && typeof URL.revokeObjectURL === 'function') {
      try { URL.revokeObjectURL(u); } catch (_) {}
    }
  }
  function revokeAllDlUrls() {
    if (!activeDlUrls) return;
    activeDlUrls.forEach(function (u) {
      if (typeof URL !== 'undefined' && typeof URL.revokeObjectURL === 'function') {
        try { URL.revokeObjectURL(u); } catch (_) {}
      }
    });
    activeDlUrls.clear();
  }
  function removePrintFrame() {
    if (printFrame && printFrame.parentNode) {
      try { printFrame.parentNode.removeChild(printFrame); } catch (_) {}
    }
    printFrame = null;
  }
  function clearBusyTimer() {
    if (busyTimer !== null) { clearTimeout(busyTimer); busyTimer = null; }
  }
  function armBusyTimer() {
    clearBusyTimer();
    busyTimer = setTimeout(function () {
      busyTimer = null;
      if (!busyBar || closed) return;
      busyBar = false;
      if (lastBar) {
        var recovered = Object.assign({}, lastBar, { busy: false, said: 'The maker tab did not respond in time. Try again.' });
        renderBar(recovered);
      } else if (barHost) {
        Array.prototype.forEach.call(barHost.querySelectorAll('button, select'), function (b) { b.disabled = false; });
      }
    }, 12000);
  }
  function saveFor(data) {
    var name = data.name;
    var ext = typeof name === 'string' ? (/\.(csv|json)$/.exec(name) || [])[1] : '';
    if (!ext || name.length > 160 || /[\\/:*?"<>|]/.test(name) || !Array.prototype.every.call(name, function (c) { return c.charCodeAt(0) >= 32; })) return;
    var typeOk = data.type === SAVE_TYPES[ext] || (ext === 'json' && data.type === 'application/json;charset=utf-8');
    if (!typeOk || typeof data.text !== 'string' || data.text.length > MAX_SAVE) return;
    var now = Date.now();
    if (now - lastSave < 800) return;
    var pressed = !window.navigator || !window.navigator.userActivation || window.navigator.userActivation.isActive;
    if (!pressed) return;
    if (typeof Blob !== 'function' || typeof URL === 'undefined' || typeof URL.createObjectURL !== 'function') return;
    lastSave = now;
    var url = URL.createObjectURL(new Blob([data.text], { type: data.type }));
    if (activeDlUrls) activeDlUrls.add(url);
    var a = doc.createElement('a');
    a.href = url;
    a.download = name;
    a.hidden = true;
    try {
      doc.body.appendChild(a);
      a.click();
    } finally {
      if (a.parentNode) a.parentNode.removeChild(a);
      setTimeout(function () { revokeDlUrl(url); }, 60000);
    }
  }
  function sanitizePrintHtml(rawHtml, opts) {
    if (typeof rawHtml !== 'string' || !rawHtml.trim() || rawHtml.length > MAX_PRINT_HTML) return '';
    if (typeof window.DOMParser !== 'function') return '';
    var parsed = null;
    try { parsed = new window.DOMParser().parseFromString(rawHtml, 'text/html'); } catch (_) { return ''; }
    if (!parsed || !parsed.documentElement) return '';
    var useCvd = !!(opts && opts.cvdPalette != null ? opts.cvdPalette : cvdOn);
    Array.prototype.forEach.call(parsed.querySelectorAll('script, iframe, object, embed, applet, link[rel="import"], base'), function (n) {
      if (n && n.parentNode) n.parentNode.removeChild(n);
    });
    Array.prototype.forEach.call(parsed.querySelectorAll('meta[http-equiv]'), function (m) {
      var eq = String(m.getAttribute('http-equiv') || '').trim().toLowerCase();
      if (eq === 'refresh' || eq === 'content-security-policy') {
        if (m.parentNode) m.parentNode.removeChild(m);
      }
    });
    Array.prototype.forEach.call(parsed.querySelectorAll('*'), function (el) {
      var attrs = el.attributes ? Array.prototype.slice.call(el.attributes) : [];
      attrs.forEach(function (a) {
        var an = String(a.name || '').toLowerCase();
        var av = String(a.value || '').replace(/[\x00-\x20]+/g, '');
        if (an.indexOf('on') === 0 || an === 'srcdoc') {
          el.removeAttribute(a.name);
        } else if ((an === 'href' || an === 'src' || an === 'xlink:href' || an === 'action' || an === 'formaction')
          && (/^(?:javascript|vbscript):/i.test(av) || /^data:text\/html/i.test(av))) {
          el.removeAttribute(a.name);
        }
      });
    });
    var head = parsed.head || parsed.documentElement;
    var cspMeta = parsed.createElement('meta');
    cspMeta.setAttribute('http-equiv', 'Content-Security-Policy');
    cspMeta.setAttribute('content', PRINT_CSP);
    if (head.firstChild) head.insertBefore(cspMeta, head.firstChild);
    else head.appendChild(cspMeta);
    var a11yCss = [
      ':focus-visible { outline: 3px solid #000000; outline-offset: 2px; }',
      '@media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; scroll-behavior: auto !important; } }',
      '@media (forced-colors: active) { body { background: Canvas; color: CanvasText; } }',
      '@media print { body { background: #ffffff; color: #000000; } }'
    ];
    if (useCvd) {
      parsed.documentElement.setAttribute('data-cvd-palette', 'okabe-ito');
      a11yCss.push(
        ':root[data-cvd-palette="okabe-ito"] { --cvd-blue: #0072B2; --cvd-orange: #E69F00; --cvd-vermillion: #D55E00; --cvd-green: #009E73; --cvd-sky: #56B4E9; --cvd-purple: #CC79A7; }',
        ':root[data-cvd-palette="okabe-ito"] :focus-visible { outline: 3px solid #0072B2; outline-offset: 2px; }'
      );
    } else {
      parsed.documentElement.removeAttribute('data-cvd-palette');
    }
    var a11yStyle = parsed.createElement('style');
    a11yStyle.textContent = a11yCss.join('\n');
    head.appendChild(a11yStyle);
    return '<!doctype html>\n' + parsed.documentElement.outerHTML;
  }
  window.AlloPacketTry = { sanitizePrintHtml: sanitizePrintHtml };
  function printFor(data) {
    var rawHtml = typeof data.html === 'string' ? data.html : '';
    if (!rawHtml || rawHtml.length > MAX_PRINT_HTML) return;
    var now = Date.now();
    if (now - lastPrint < 800) return;
    var pressed = !window.navigator || !window.navigator.userActivation || window.navigator.userActivation.isActive;
    if (!pressed) return;
    var safeHtml = sanitizePrintHtml(rawHtml);
    if (!safeHtml) return;
    lastPrint = now;
    removePrintFrame();
    var pf = doc.createElement('iframe');
    pf.setAttribute('sandbox', 'allow-same-origin allow-modals');
    pf.setAttribute('aria-hidden', 'true');
    pf.tabIndex = -1;
    pf.style.position = 'fixed';
    pf.style.width = '0';
    pf.style.height = '0';
    pf.style.border = '0';
    pf.style.opacity = '0';
    pf.style.pointerEvents = 'none';
    printFrame = pf;
    var cleanupTimer = setTimeout(function () { if (printFrame === pf) removePrintFrame(); }, 30000);
    pf.addEventListener('load', function () {
      if (closed || printFrame !== pf) return;
      try {
        if (pf.contentWindow && typeof pf.contentWindow.addEventListener === 'function') {
          pf.contentWindow.addEventListener('afterprint', function () {
            clearTimeout(cleanupTimer);
            if (printFrame === pf) removePrintFrame();
          });
        }
        if (pf.contentWindow && typeof pf.contentWindow.print === 'function') pf.contentWindow.print();
      } catch (_) {}
    });
    pf.srcdoc = safeHtml;
    doc.body.appendChild(pf);
  }
  function onFrameMessage(event) {
    if (closed || !frame || event.source !== frame.contentWindow || event.origin !== 'null') return;
    var d = event.data;
    if (!d || typeof d !== 'object') return;
    if (d.kind === SAVE_KIND) { saveFor(d); return; }
    if (d.kind === PRINT_KIND) { printFor(d); return; }
    if (d.kind !== STORE_KIND || !isSafeSnapKey(d.key)) return;
    if (d.value == null) {
      delete snapItems[d.key];
    } else {
      var strVal = String(d.value);
      if (strVal.length > MAX_SNAP_VALUE) return;
      if (!Object.prototype.hasOwnProperty.call(snapItems, d.key) && Object.keys(snapItems).length >= MAX_SNAP_KEYS) return;
      snapItems[d.key] = strVal;
    }
    postChannel({ type: 'preview-store', id: address, key: d.key, value: d.value == null ? null : String(d.value) });
  }
  window.addEventListener('message', onFrameMessage);

  function stopSpeech() {
    try {
      if (window.speechSynthesis && typeof window.speechSynthesis.cancel === 'function') {
        window.speechSynthesis.cancel();
      }
    } catch (_) {}
  }

  function postChannel(msg) {
    if (!channel || closed) return;
    try { channel.postMessage(msg); } catch (_) {}
  }

  function showHtml(html) {
    if (!frame || closed) return;
    if (typeof URL === 'undefined' || typeof URL.createObjectURL !== 'function' || typeof Blob !== 'function') { fail(); return; }
    stopSpeech();
    revokeBlob();
    navToken = makeNavToken();
    blobUrl = URL.createObjectURL(new Blob([withSnapshot(html, snapItems, navToken)], { type: 'text/html' }));
    frame.src = blobUrl;
  }
  function sendNav(action, index, focusKey) {
    if (!frame || !frame.contentWindow || !navToken || busyBar) return;
    pendingNavFocus = focusKey || '';
    navAnnounced = true;
    var msg = { kind: NAV_KIND, token: navToken, action: action };
    if (index !== undefined) msg.index = index;
    try { frame.contentWindow.postMessage(msg, '*'); } catch (_) {}
    pulseTryFrameTransition(action === 'prev' ? 'prev' : 'next');
  }
  window.addEventListener('pagehide', function () {
    closed = true;
    clearFetchTimer();
    clearBusyTimer();
    stopTryTimer();
    if (typeof stopTryThink === 'function') stopTryThink();
    if (typeof stopTrySignal === 'function') stopTrySignal();
    if (typeof stopTryClock === 'function') stopTryClock();
    if (fetchCtrl) { try { fetchCtrl.abort(); } catch (_) {} }
    stopSpeech();
    revokeBlob();
    revokeAllDlUrls();
    removePrintFrame();
    if (channel && typeof channel.close === 'function') {
      try { channel.close(); } catch (_) {}
      channel = null;
    }
  });

  // 2026-11-18: "Hide answers" leaves the question's word out of the bar (the word is the answer in Word Sounds and
  // vocabulary), for a preview shown to a class. Off when a preview opens; this page keeps nothing in the browser.
  var hideAnswers = false;
  var moreOpen = false;
  var lastBar = null;
  function renderBar(bar) {
    if (!barHost) return;
    var activeNav = doc.activeElement && barHost.contains(doc.activeElement)
      ? String(doc.activeElement.getAttribute('data-preview-nav') || '')
      : '';
    var activeAct = !activeNav && doc.activeElement && barHost.contains(doc.activeElement)
      ? String(doc.activeElement.getAttribute('data-preview-act') || '')
      : '';
    var activeControl = '';
    if (!activeNav && !activeAct && doc.activeElement && barHost.contains(doc.activeElement)) {
      if (doc.activeElement.hasAttribute('data-preview-more')) activeControl = 'more';
      else if (doc.activeElement.hasAttribute('data-preview-hide')) activeControl = 'hide';
    }
    lastBar = bar;
    // Mirror only the position in the collapsed teacher menu, never the word or answer.
    if (menuProgress) {
      var position = bar && !bar.hidden && bar.nav;
      menuProgress.hidden = !position || !(position.total > 0);
      if (!menuProgress.hidden) {
        menuProgress.max = position.total;
        menuProgress.value = position.finished ? position.total : position.started ? position.index + 1 : 0;
      }
      if (position && position.started && !position.finished && typeof position.index === 'number') {
        diIndex = position.index;
        renderDiDrawer();
      }
    }
    if (typeof syncTryNavPill === 'function') syncTryNavPill();
    if (typeof syncTryDrawSlideSlot === 'function') syncTryDrawSlideSlot();
    barHost.textContent = '';
    if (!bar || bar.hidden) { clearBusyTimer(); busyBar = false; barHost.hidden = true; return; }
    busyBar = !!bar.busy;
    if (!busyBar) clearBusyTimer();
    barHost.classList.toggle('try-more-open', moreOpen);
    barHost.setAttribute('data-cvd-cue', busyBar ? 'busy' : (hideAnswers ? 'answers-hidden' : 'ready'));
    var hide = doc.createElement('button');
    hide.type = 'button';
    hide.className = 'btn btn-small try-hide try-edit-extra';
    hide.setAttribute('data-preview-hide', '');
    hide.setAttribute('aria-pressed', String(hideAnswers));
    hide.textContent = 'Hide answers';
    hide.addEventListener('click', function () {
      hideAnswers = !hideAnswers;
      answersByPresent = false;
      renderBar(lastBar);
      renderDiDrawer();
      var again = barHost.querySelector('[data-preview-hide]');
      if (again) again.focus();
    });
    barHost.appendChild(hide);
    var shown = hideAnswers && typeof bar.whereQuiet === 'string' ? bar.whereQuiet : bar.where;
    if (shown) {
      var where = doc.createElement('span');
      where.className = 'try-edit-where';
      where.textContent = String(shown);
      barHost.appendChild(where);
    }
    var nav = bar.nav && typeof bar.nav === 'object' ? bar.nav : null;
    if (nav && Number(nav.total) > 0) {
      var navGroup = doc.createElement('div');
      navGroup.className = 'try-edit-nav';
      wireRovingButtons(navGroup, 'button');
      var prevBtn = doc.createElement('button');
      prevBtn.type = 'button';
      prevBtn.className = 'btn btn-small';
      prevBtn.setAttribute('data-preview-nav', 'prev');
      prevBtn.disabled = !!(busyBar || !nav.canPrev);
      prevBtn.textContent = 'Previous';
      prevBtn.addEventListener('click', function () {
        if (prevBtn.disabled) return;
        sendNav('prev', undefined, 'prev');
      });
      navGroup.appendChild(prevBtn);
      var skipBtn = doc.createElement('button');
      skipBtn.type = 'button';
      skipBtn.className = 'btn btn-small';
      skipBtn.setAttribute('data-preview-nav', 'next');
      skipBtn.disabled = !!(busyBar || !nav.canNext);
      skipBtn.textContent = 'Skip';
      skipBtn.addEventListener('click', function () {
        if (skipBtn.disabled) return;
        sendNav('next', undefined, 'next');
      });
      navGroup.appendChild(skipBtn);
      var navItems = Array.isArray(nav.items) ? nav.items : [];
      if (navItems.length) {
        var jump = doc.createElement('select');
        jump.className = 'try-nav-select try-edit-extra';
        jump.setAttribute('data-preview-nav', 'goto');
        jump.setAttribute('aria-label', 'Jump to question');
        jump.disabled = !!busyBar;
        if (!nav.started && !nav.finished) {
          var startOpt = doc.createElement('option');
          startOpt.value = '';
          startOpt.disabled = true;
          startOpt.hidden = true;
          startOpt.textContent = 'Start screen';
          jump.appendChild(startOpt);
        }
        navItems.forEach(function (entry, idx) {
          if (!entry || typeof entry !== 'object') return;
          var opt = doc.createElement('option');
          var val = typeof entry.index === 'number' ? entry.index : idx;
          opt.value = String(val);
          opt.textContent = hideAnswers && typeof entry.quietLabel === 'string'
            ? entry.quietLabel
            : String(entry.label || ('Question ' + (val + 1)));
          jump.appendChild(opt);
        });
        var endOpt = doc.createElement('option');
        endOpt.value = 'end';
        endOpt.textContent = 'End screen';
        jump.appendChild(endOpt);
        jump.value = nav.finished ? 'end' : (!nav.started ? '' : String(Math.max(0, Math.min(Number(nav.index) || 0, navItems.length - 1))));
        jump.addEventListener('change', function () {
          if (jump.disabled) return;
          var chosen = jump.value;
          if (!chosen) return;
          if (chosen === 'end') sendNav('goto', 'end', 'goto');
          else sendNav('goto', Number(chosen), 'goto');
        });
        navGroup.appendChild(jump);
      }
      barHost.appendChild(navGroup);
    }
    var list = Array.isArray(bar.buttons) ? bar.buttons : [];
    if (list.length) {
      var group = doc.createElement('div');
      group.className = 'try-edit-actions try-edit-extra';
      list.forEach(function (spec) {
        if (!spec || !spec.action) return;
        var btn = doc.createElement('button');
        btn.type = 'button';
        btn.className = 'btn btn-small';
        btn.setAttribute('data-preview-act', String(spec.action));
        btn.disabled = !!(busyBar || spec.disabled);
        btn.textContent = String(spec.label || spec.action);
        btn.addEventListener('click', function () {
          if (!channel || busyBar || btn.disabled) return;
          pendingFocus = String(spec.action);
          pendingNavFocus = '';
          navAnnounced = false;
          busyBar = true;
          armBusyTimer();
          Array.prototype.forEach.call(barHost.querySelectorAll('button, select'), function (b) { b.disabled = true; });
          postChannel({ type: 'preview-act', id: address, action: String(spec.action) });
        });
        group.appendChild(btn);
      });
      barHost.appendChild(group);
    }
    var moreBtn = doc.createElement('button');
    moreBtn.type = 'button';
    moreBtn.className = 'btn btn-small try-more-btn';
    moreBtn.setAttribute('data-preview-more', '');
    moreBtn.setAttribute('aria-expanded', String(moreOpen));
    moreBtn.textContent = moreOpen ? 'Less' : 'More';
    moreBtn.addEventListener('click', function () {
      moreOpen = !moreOpen;
      barHost.classList.toggle('try-more-open', moreOpen);
      moreBtn.setAttribute('aria-expanded', String(moreOpen));
      moreBtn.textContent = moreOpen ? 'Less' : 'More';
    });
    barHost.appendChild(moreBtn);
    var editSaid = String(bar.said || '');
    if (editSaid && !navAnnounced) {
      var said = doc.createElement('span');
      said.className = 'try-edit-said';
      said.setAttribute('role', 'status');
      said.textContent = editSaid;
      barHost.appendChild(said);
    }
    if (navAnnounced && shown) {
      var navStatus = doc.createElement('span');
      navStatus.className = 'sr-only';
      navStatus.setAttribute('data-preview-nav-status', '');
      navStatus.setAttribute('role', 'status');
      navStatus.textContent = String(shown);
      barHost.appendChild(navStatus);
    }
    barHost.hidden = false;
    if (!busyBar && (pendingFocus || activeAct)) {
      var wantAct = pendingFocus || activeAct;
      var target = null;
      var actBtns = barHost.querySelectorAll('[data-preview-act]');
      for (var ai = 0; ai < actBtns.length; ai++) {
        if (actBtns[ai].getAttribute('data-preview-act') === wantAct) { target = actBtns[ai]; break; }
      }
      pendingFocus = '';
      pendingNavFocus = '';
      if (target && !target.disabled) target.focus();
      else if (wantAct) {
        var first = barHost.querySelector('button:not(:disabled)');
        if (first) first.focus();
      }
    } else if (!busyBar && (pendingNavFocus || activeNav)) {
      var wantNav = pendingNavFocus || activeNav;
      pendingNavFocus = '';
      if (wantNav === 'prev' || wantNav === 'next' || wantNav === 'goto') {
        var navTarget = barHost.querySelector('[data-preview-nav="' + wantNav + '"]');
        if (navTarget && !navTarget.disabled) {
          navTarget.focus();
        } else if (wantNav === 'next' || wantNav === 'prev') {
          var fallbackNav = barHost.querySelector('[data-preview-nav="' + (wantNav === 'next' ? 'prev' : 'next') + '"]');
          if (fallbackNav && !fallbackNav.disabled) fallbackNav.focus();
        }
      }
    } else if (!busyBar && activeControl) {
      var ctrlTarget = barHost.querySelector(activeControl === 'more' ? '[data-preview-more]' : '[data-preview-hide]');
      if (ctrlTarget && !ctrlTarget.disabled) ctrlTarget.focus();
    }
  }

  // 2026-11-18: Present, for a teacher showing the file to a group. The top of this page (the word Preview and the
  // teacher tools) slides away and the file fills the screen, in full screen where the browser allows it. The top
  // comes back while the pointer is at the top edge, while a control in it has keyboard focus, or from the tab under
  // it. Present turns Hide answers on, and off again after unless the teacher changed it. Esc, or Present again, ends it.
  var presentBtn = doc.getElementById('try-present');
  var tab = doc.getElementById('try-tab');
  if (tab && !tab.querySelector('.try-tab-label')) {
    var tabLabel = doc.createElement('span');
    tabLabel.className = 'try-tab-label';
    tabLabel.setAttribute('aria-hidden', 'true');
    tabLabel.textContent = 'Menu';
    tab.insertBefore(tabLabel, tab.firstChild);
  }
  var menuProgress = null;
  if (tab) {
    menuProgress = doc.createElement('progress');
    menuProgress.className = 'try-menu-progress';
    menuProgress.hidden = true;
    menuProgress.setAttribute('aria-hidden', 'true');
    tab.appendChild(menuProgress);
  }
  var presenting = false;
  var wentFull = false;
  var answersByPresent = false;
  var tryDimStage = false;
  var tryMotionOn = true;
  var tryTransStyle = 'slide';
  var tryTransTimer = null;
  function pulseTryFrameTransition(dir) {
    if (!tryMotionOn || !frame) return;
    if (prefersReducedMotion()) return;
    if (tryTransTimer) { clearTimeout(tryTransTimer); tryTransTimer = null; }
    frame.setAttribute('data-try-nav-dir', dir || 'next');
    frame.setAttribute('data-try-trans', tryTransStyle);
    frame.classList.remove('try-frame-enter');
    try { void frame.offsetWidth; } catch (_) {}
    frame.classList.add('try-frame-enter');
    tryTransTimer = setTimeout(function () {
      tryTransTimer = null;
      if (frame) frame.classList.remove('try-frame-enter');
    }, 300);
  }
  var tryDimBtn = null;
  var tryMotionBtn = null;
  var tryTransSelect = null;
  if (presentBtn && presentBtn.parentNode) {
    tryDimBtn = doc.createElement('button');
    tryDimBtn.type = 'button';
    tryDimBtn.id = 'try-dim-toggle';
    tryDimBtn.className = 'btn btn-small try-visual-btn';
    tryDimBtn.setAttribute('data-try-dim', '1');
    tryDimBtn.setAttribute('aria-pressed', 'false');
    tryDimBtn.textContent = 'Spotlight frame';
    tryDimBtn.title = 'Spotlight frame around packet';
    tryDimBtn.hidden = true;
    tryDimBtn.addEventListener('click', function () {
      tryDimStage = !tryDimStage;
      doc.body.classList.toggle('try-dim-stage', presenting && tryDimStage);
      tryDimBtn.setAttribute('aria-pressed', String(tryDimStage));
      tryDimBtn.textContent = tryDimStage ? 'Spotlight frame: On' : 'Spotlight frame';
      if (typeof syncTryToolsSummary === 'function') syncTryToolsSummary();
    });
    presentBtn.parentNode.insertBefore(tryDimBtn, presentBtn);

    tryMotionBtn = doc.createElement('button');
    tryMotionBtn.type = 'button';
    tryMotionBtn.id = 'try-motion-toggle';
    tryMotionBtn.className = 'btn btn-small try-visual-btn';
    tryMotionBtn.setAttribute('data-try-motion', '1');
    tryMotionBtn.setAttribute('aria-pressed', 'true');
    tryMotionBtn.textContent = 'Transitions: On';
    tryMotionBtn.hidden = true;
    tryMotionBtn.addEventListener('click', function () {
      tryMotionOn = !tryMotionOn;
      doc.body.setAttribute('data-try-motion', tryMotionOn ? 'on' : 'off');
      tryMotionBtn.setAttribute('aria-pressed', String(tryMotionOn));
      tryMotionBtn.textContent = tryMotionOn ? 'Transitions: On' : 'Transitions: Off';
      if (tryTransSelect) tryTransSelect.disabled = !tryMotionOn;
      if (tryMotionOn) pulseTryFrameTransition('next');
    });
    presentBtn.parentNode.insertBefore(tryMotionBtn, presentBtn);

    tryTransSelect = doc.createElement('select');
    tryTransSelect.id = 'try-transition-style';
    tryTransSelect.className = 'try-visual-select';
    tryTransSelect.setAttribute('data-try-trans-select', '1');
    tryTransSelect.setAttribute('aria-label', 'Transition style');
    tryTransSelect.hidden = true;
    [['slide', 'Slide'], ['fade', 'Fade'], ['zoom', 'Zoom']].forEach(function (pair) {
      var opt = doc.createElement('option');
      opt.value = pair[0];
      opt.textContent = pair[1];
      tryTransSelect.appendChild(opt);
    });
    tryTransSelect.value = tryTransStyle;
    tryTransSelect.addEventListener('change', function () {
      var val = String(tryTransSelect.value || 'slide');
      tryTransStyle = (val === 'fade' || val === 'zoom') ? val : 'slide';
      doc.body.setAttribute('data-try-trans', tryTransStyle);
      if (tryMotionOn) pulseTryFrameTransition('next');
    });
    presentBtn.parentNode.insertBefore(tryTransSelect, presentBtn);
  }
  var tryBlankOn = false;
  var tryBlankBtn = null;
  var tryBlankCurtain = null;
  var tryGuideOn = false;
  var tryGuidePct = 45;
  var tryGuideBtn = null;
  var tryGuideBar = null;
  var tryGuideHandle = null;
  var tryThinkOpen = false;
  var tryThinkTotal = 0;
  var tryThinkRem = 0;
  var tryThinkRunning = false;
  var tryThinkHandle = 0;
  var tryThinkBtn = null;
  var tryThinkPill = null;
  var tryThinkReadout = null;
  var tryThinkPauseBtn = null;
  function stopTryThink() {
    if (tryThinkHandle) { try { clearInterval(tryThinkHandle); } catch (_) {} tryThinkHandle = 0; }
    tryThinkRunning = false;
  }
  function syncTryThink() {
    var show = !!(presenting && tryThinkOpen && !tryBlankOn);
    if (tryThinkPill) {
      tryThinkPill.hidden = !show;
      var done = tryThinkTotal > 0 && tryThinkRem === 0;
      tryThinkPill.setAttribute('data-try-think-done', done ? 'true' : 'false');
    }
    if (tryThinkReadout) {
      if (tryThinkTotal <= 0) tryThinkReadout.textContent = 'Think timer';
      else if (tryThinkRem === 0) tryThinkReadout.textContent = '0:00 · Time\u2019s up!';
      else tryThinkReadout.textContent = '\u23f1 ' + formatTryTimer(tryThinkRem);
    }
    if (tryThinkPauseBtn) {
      tryThinkPauseBtn.disabled = !(tryThinkTotal > 0 && tryThinkRem > 0);
      tryThinkPauseBtn.textContent = tryThinkRunning ? 'Pause' : 'Resume';
    }
    if (tryThinkBtn) {
      tryThinkBtn.setAttribute('aria-pressed', String(!!(presenting && tryThinkOpen)));
      tryThinkBtn.textContent = (presenting && tryThinkOpen) ? 'Think timer: On' : 'Think timer';
    }
  }
  function setTryThinkOpen(on) {
    tryThinkOpen = !!(presenting && on);
    if (!tryThinkOpen) { stopTryThink(); tryThinkTotal = 0; tryThinkRem = 0; }
    syncTryThink();
    if (typeof syncTryDock === 'function') syncTryDock();
  }
  function isSrQuiet() {
    try {
      if (window.AlloPacketUdl && typeof window.AlloPacketUdl.isScreenReaderQuiet === 'function' && window.AlloPacketUdl.isScreenReaderQuiet()) return true;
      var de = document.documentElement;
      if (de && de.dataset && (de.dataset.udlSrQuiet === '1' || de.dataset.alloSrQuiet === '1')) return true;
    } catch (_) {}
    return false;
  }
  var tryThinkChimeOn = true;
  var tryThinkRingOn = true;
  function playTryThinkChime() {
    if (!tryThinkChimeOn || isSrQuiet()) return;
    if (tryThinkPill) tryThinkPill.setAttribute('data-try-chime-played', '1');
    playTryTimerRing();
  }
  function startTryThink(secs) {
    stopTryThink();
    tryThinkTotal = Math.max(1, Math.round(Number(secs) || 5));
    tryThinkRem = tryThinkTotal;
    tryThinkRunning = true;
    tryThinkOpen = true;
    syncTryThink();
    tryThinkHandle = setInterval(function () {
      if (!tryThinkRunning) return;
      if (tryThinkRem > 0) {
        tryThinkRem -= 1;
        syncTryThink();
        if (tryThinkRem === 0) { stopTryThink(); syncTryThink(); playTryThinkChime(); }
      } else {
        stopTryThink();
        syncTryThink();
      }
    }, 1000);
  }
  function extendTryThink(extraSecs) {
    var add = Math.max(1, Math.round(Number(extraSecs) || 10));
    if (tryThinkTotal <= 0) { startTryThink(add); return; }
    var wasDone = tryThinkRem === 0;
    tryThinkTotal += add;
    tryThinkRem += add;
    if (wasDone) {
      tryThinkRunning = true;
      tryThinkHandle = setInterval(function () {
        if (!tryThinkRunning || closed) return;
        if (tryThinkRem > 0) {
          tryThinkRem -= 1;
          syncTryThink();
          if (tryThinkRem === 0) { stopTryThink(); syncTryThink(); playTryThinkChime(); }
        } else {
          stopTryThink();
          syncTryThink();
        }
      }, 1000);
    }
    syncTryThink();
  }
  function toggleTryThinkPause() {
    if (tryThinkTotal <= 0 || tryThinkRem <= 0) return;
    if (tryThinkRunning) {
      stopTryThink();
      syncTryThink();
    } else {
      tryThinkRunning = true;
      syncTryThink();
      tryThinkHandle = setInterval(function () {
        if (!tryThinkRunning) return;
        if (tryThinkRem > 0) {
          tryThinkRem -= 1;
          syncTryThink();
          if (tryThinkRem === 0) { stopTryThink(); syncTryThink(); playTryThinkChime(); }
        } else {
          stopTryThink();
          syncTryThink();
        }
      }, 1000);
    }
  }
  function syncTryGuide() {
    var show = !!(presenting && tryGuideOn && !tryBlankOn);
    if (tryGuideBar) {
      tryGuideBar.hidden = !show;
      tryGuideBar.style.top = tryGuidePct + '%';
    }
    if (tryGuideHandle) {
      tryGuideHandle.setAttribute('aria-valuenow', String(tryGuidePct));
    }
    if (tryGuideBtn) {
      tryGuideBtn.setAttribute('aria-pressed', String(!!(presenting && tryGuideOn)));
      tryGuideBtn.textContent = (presenting && tryGuideOn) ? 'Reading guide: On' : 'Reading guide';
    }
  }
  function setTryGuide(on) {
    tryGuideOn = !!(presenting && on);
    syncTryGuide();
    if (typeof syncTryDock === 'function') syncTryDock();
  }
  function setTryGuidePos(pct) {
    tryGuidePct = Math.max(10, Math.min(90, Math.round(Number(pct) || 45)));
    syncTryGuide();
  }
  var tryShadeOn = false;
  var tryShadeTopPct = 50;
  var tryShadeBtn = null;
  var tryShadePanel = null;
  var tryShadeHandle = null;
  function syncTryShade() {
    var show = !!(presenting && tryShadeOn && !tryBlankOn);
    if (tryShadePanel) {
      tryShadePanel.hidden = !show;
      tryShadePanel.style.height = (100 - tryShadeTopPct) + '%';
    }
    if (tryShadeHandle) tryShadeHandle.setAttribute('aria-valuenow', String(tryShadeTopPct));
    if (tryShadeBtn) {
      tryShadeBtn.setAttribute('aria-pressed', String(!!(presenting && tryShadeOn)));
      tryShadeBtn.textContent = (presenting && tryShadeOn) ? 'Shade: On' : 'Shade';
    }
  }
  function setTryShade(on) {
    tryShadeOn = !!(presenting && on);
    syncTryShade();
    if (typeof syncTryDock === 'function') syncTryDock();
  }
  function setTryShadeTop(pct) {
    tryShadeTopPct = Math.max(10, Math.min(95, Math.round(Number(pct) || 50)));
    syncTryShade();
  }
  var TRY_SPOT_RADII = [90, 140, 200];
  var trySpotOn = false;
  var trySpotRadIdx = 1;
  var trySpotBtn = null;
  var trySpotLayer = null;
  function syncTrySpot() {
    var active = !!(presenting && trySpotOn && !tryBlankOn && !tryDrawActive && !tryPointerOn);
    if (trySpotLayer) {
      trySpotLayer.hidden = !active;
      var rad = TRY_SPOT_RADII[trySpotRadIdx] || 140;
      trySpotLayer.style.setProperty('--try-spot-r', rad + 'px');
      trySpotLayer.setAttribute('data-try-spot-radius', String(rad));
    }
    if (trySpotBtn) {
      trySpotBtn.setAttribute('aria-pressed', String(!!(presenting && trySpotOn)));
      trySpotBtn.textContent = (presenting && trySpotOn) ? 'Spotlight: On' : 'Spotlight';
    }
    if (typeof syncTryDock === 'function') syncTryDock();
  }
  function setTrySpot(on) {
    trySpotOn = !!(presenting && on);
    if (trySpotOn) {
      setOpen(false);
      if (trySpotBtn && trySpotBtn.blur) trySpotBtn.blur();
      if (tryDrawActive) setTryDrawActive(false);
      if (tryPointerOn) setTryPointer(false);
    }
    syncTrySpot();
  }
  function stepTrySpotRadius(delta) {
    trySpotRadIdx = Math.max(0, Math.min(TRY_SPOT_RADII.length - 1, trySpotRadIdx + delta));
    syncTrySpot();
  }
  var TRY_ZOOM_LEVELS = [100, 110, 125];
  var tryZoomPct = 100;
  var tryZoomBtn = null;
  function setTryZoom(pct) {
    var next = TRY_ZOOM_LEVELS.indexOf(pct) >= 0 ? pct : 100;
    tryZoomPct = presenting ? next : 100;
    if (presenting && tryZoomPct !== 100) doc.body.setAttribute('data-try-zoom', String(tryZoomPct));
    else doc.body.removeAttribute('data-try-zoom');
    if (tryZoomBtn) {
      tryZoomBtn.setAttribute('aria-pressed', String(tryZoomPct !== 100));
      tryZoomBtn.setAttribute('aria-label', 'Projector zoom ' + tryZoomPct + ' percent');
      tryZoomBtn.textContent = 'Zoom: ' + tryZoomPct + '%';
    }
  }
  function setTryBlank(on) {
    tryBlankOn = !!(presenting && on);
    doc.body.classList.toggle('try-blank-screen', tryBlankOn);
    if (tryBlankCurtain) tryBlankCurtain.hidden = !tryBlankOn;
    if (tryBlankBtn) {
      tryBlankBtn.setAttribute('aria-pressed', String(tryBlankOn));
      tryBlankBtn.textContent = tryBlankOn ? 'Resume screen' : 'Pause screen';
    }
    if (frame) {
      if (tryBlankOn) frame.setAttribute('aria-hidden', 'true');
      else frame.removeAttribute('aria-hidden');
    }
    if (tryBlankOn) stopTrySignal();
    syncTryGuide();
    syncTryShade();
    syncTrySpot();
    syncTryThink();
    syncTryDiPhase();
    syncTryNavPill();
    syncTryDraw();
    syncTryPointer();
    syncTrySpot();
    syncTryDock();
  }
  var TRY_SVG_NS = ['http:', '', 'www.w3.org', '2000', 'svg'].join('/');
  var TRY_DRAW_TOOLS = [['pen', 'Pen'], ['highlighter', 'Highlight'], ['line', 'Line'], ['arrow', 'Arrow'], ['rect', 'Box'], ['ellipse', 'Circle'], ['erase', 'Erase'], ['text', 'Text'], ['stamp', 'Stamp \u2665']];
  var TRY_STAMPS = [['\u2665', '#dc2626', 'Heart'], ['\u2713', '#16a34a', "Check"], ['\u2605', '#d97706', 'Star']];
  var tryStampIdx = 0;
  var TRY_DRAW_COLORS = [['#dc2626', 'Red'], ['#2563eb', 'Blue'], ['#16a34a', 'Green'], ['#d97706', 'Amber'], ['#111827', 'Black']];
  var TRY_DRAW_WIDTHS = [[2.5, 'S', 'Thin'], [4, 'M', 'Medium'], [7, 'L', 'Bold']];
  var TRY_DRAW_BGS = [['clear', 'Board: Overlay'], ['white', 'Board: White'], ['dots', 'Board: Dots'], ['lines', 'Board: Lines'], ['frayer', 'Board: Frayer 4'], ['phonemes', 'Board: Sound Boxes'], ['morphemes', 'Board: Word Parts'], ['tchart', 'Board: T-Chart'], ['venn', 'Board: Venn 2'], ['sequence', 'Board: Sequence 4']];
  var tryDrawActive = false;
  var tryDrawTool = 'pen';
  var tryDrawColor = '#dc2626';
  var tryDrawWidthIdx = 1;
  var tryDrawWidth = TRY_DRAW_WIDTHS[1][0];
  var tryDrawBgIdx = 0;
  var tryDrawBg = 'clear';
  var tryDrawPerSlide = false;
  var tryDrawActiveSlot = '__shared__';
  var tryDrawSlideStates = Object.create(null);
  var tryDrawStrokes = [];
  var tryDrawRedo = [];
  var tryDrawCur = null;
  var tryDrawBtn = null;
  var tryDrawScopeBtn = null;
  var tryDrawSvg = null;
  var tryDrawBgGroup = null;
  var tryDrawBgRect = null;
  var tryDrawDotsRect = null;
  var tryDrawLinesRect = null;
  var tryDrawFrayerGroup = null;
  var tryDrawPhonemesGroup = null;
  var tryDrawMorphemesGroup = null;
  var tryDrawTchartGroup = null;
  var tryDrawVennGroup = null;
  var tryDrawSequenceGroup = null;
  var tryDrawBar = null;
  var tryDrawBgBtn = null;
  var tryDrawBgSelect = null;
  var tryDrawSizeBtn = null;
  var tryDrawUndoBtn = null;
  var tryDrawRedoBtn = null;
  var tryDrawClearBtn = null;
  var tryDrawSaveBtn = null;
  var tryDrawSavePngBtn = null;
  var tryDrawToolBtns = [];
  var tryDrawColorBtns = [];
  var tryPointerOn = false;
  var tryPointerBtn = null;
  var tryPointerLayer = null;
  var tryPointerDot = null;
  var tryDock = null;
  var tryDockDiBtn = null;
  var tryDockDrawBtn = null;
  var tryDockPtrBtn = null;
  var tryDockKeysBtn = null;
  var tryDockResetBtn = null;
  var tryClockBtn = null;
  var tryClockSec = 0;
  var tryClockRunning = true;
  function stopTryClock() {
    if (tryClockHandle !== null) { try { clearInterval(tryClockHandle); } catch (_) {} tryClockHandle = null; }
  }
  function syncTryClock() {
    if (!tryClockBtn) return;
    tryClockBtn.setAttribute('aria-pressed', String(tryClockRunning));
    tryClockBtn.textContent = (tryClockRunning ? '\u23f1 ' : '\u23f8 ') + formatTryTimer(tryClockSec);
  }
  function startTryClock() {
    stopTryClock();
    tryClockSec = 0;
    tryClockRunning = true;
    syncTryClock();
    tryClockHandle = setInterval(function () {
      if (closed || !presenting || !tryClockRunning || tryBlankOn || doc.hidden) return;
      tryClockSec += 1;
      syncTryClock();
    }, 1000);
  }
  function syncTryDock() {
    if (tryDock) tryDock.hidden = !(presenting && !tryBlankOn);
    if (tryDockDiBtn) tryDockDiBtn.setAttribute('aria-pressed', String(!!(presenting && tryDiPhaseOn)));
    if (tryDockDrawBtn) tryDockDrawBtn.setAttribute('aria-pressed', String(!!(presenting && tryDrawActive)));
    if (tryDockPtrBtn) tryDockPtrBtn.setAttribute('aria-pressed', String(!!(presenting && tryPointerOn)));
    if (tryDockKeysBtn) tryDockKeysBtn.setAttribute('aria-pressed', String(!!(presenting && tryShortcutsOpen)));
    if (tryDockResetBtn) {
      var hasAnySlideInk = Object.keys(tryDrawSlideStates).some(function (k) { return tryDrawSlideStates[k] && tryDrawSlideStates[k].strokes && tryDrawSlideStates[k].strokes.length > 0; });
      var anyActive = !!(presenting && (tryDrawActive || tryDrawStrokes.length > 0 || hasAnySlideInk || tryPointerOn || trySpotOn || tryShadeOn || tryGuideOn || tryDiPhaseOn || tryThinkOpen));
      tryDockResetBtn.hidden = !anyActive;
    }
    if (typeof syncTryToolsSummary === 'function') syncTryToolsSummary();
  }
  function resetTryOverlays() {
    setTryDrawActive(false);
    clearTryDrawInk(true);
    setTryPointer(false);
    setTrySpot(false);
    setTryShade(false);
    setTryGuide(false);
    setTryDiPhaseOpen(false);
    setTryThinkOpen(false);
    stopTrySignal();
    setTryShortcuts(false);
    syncTryDock();
  }
  function syncTryPointer() {
    var active = !!(presenting && tryPointerOn && !tryBlankOn && !tryDrawActive);
    if (tryPointerLayer) tryPointerLayer.hidden = !active;
    if (tryPointerDot && !active) tryPointerDot.hidden = true;
    if (tryPointerBtn) {
      tryPointerBtn.setAttribute('aria-pressed', String(!!(presenting && tryPointerOn)));
      tryPointerBtn.textContent = (presenting && tryPointerOn) ? 'Pointer: On' : 'Pointer';
    }
    syncTryDock();
  }
  function setTryPointer(on) {
    tryPointerOn = !!(presenting && on);
    if (tryPointerOn) { setOpen(false); if (tryPointerBtn && tryPointerBtn.blur) tryPointerBtn.blur(); }
    if (tryPointerOn && tryDrawActive) setTryDrawActive(false);
    syncTryPointer();
    syncTrySpot();
  }
  function currentTryDrawSlotKey() {
    if (!tryDrawPerSlide) return '__shared__';
    var nav = lastBar && lastBar.nav && typeof lastBar.nav === 'object' ? lastBar.nav : null;
    var slideIdx = nav && Number.isFinite(Number(nav.index)) ? Number(nav.index) : diIndex;
    return 'slide:' + Math.max(0, slideIdx);
  }
  function switchTryDrawSlot(nextKey) {
    if (nextKey === tryDrawActiveSlot) { syncTryDraw(); return; }
    tryDrawSlideStates[tryDrawActiveSlot] = {
      strokes: tryDrawStrokes.slice(),
      redo: tryDrawRedo.slice(),
      bgIdx: tryDrawBgIdx,
    };
    while (tryDrawStrokes.length) {
      var el = tryDrawStrokes.pop();
      if (el && el.parentNode) el.parentNode.removeChild(el);
    }
    tryDrawRedo.length = 0;
    tryDrawActiveSlot = nextKey;
    var saved = tryDrawSlideStates[nextKey];
    if (saved) {
      saved.strokes.forEach(function (node) {
        if (node && tryDrawSvg) tryDrawSvg.appendChild(node);
        tryDrawStrokes.push(node);
      });
      saved.redo.forEach(function (item) { tryDrawRedo.push(item); });
      tryDrawBgIdx = Math.max(0, Math.min(TRY_DRAW_BGS.length - 1, Number(saved.bgIdx) || 0));
      tryDrawBg = TRY_DRAW_BGS[tryDrawBgIdx][0];
    } else {
      tryDrawBgIdx = 0;
      tryDrawBg = 'clear';
    }
    syncTryDraw();
  }
  function syncTryDrawSlideSlot() {
    if (!tryDrawPerSlide) return;
    var key = currentTryDrawSlotKey();
    if (key !== tryDrawActiveSlot) switchTryDrawSlot(key);
    else syncTryDraw();
  }
  function toggleTryDrawScope(force) {
    tryDrawPerSlide = typeof force === 'boolean' ? force : !tryDrawPerSlide;
    switchTryDrawSlot(currentTryDrawSlotKey());
  }
  function syncTryDraw() {
    var hasInk = tryDrawStrokes.length > 0;
    var showSvg = !!(presenting && !tryBlankOn && (tryDrawActive || hasInk));
    var showBar = !!(presenting && !tryBlankOn && tryDrawActive);
    if (tryDrawSvg) {
      var activeBg = showBar ? tryDrawBg : 'clear';
      tryDrawSvg.hidden = !showSvg;
      tryDrawSvg.classList.toggle('is-active', showBar);
      tryDrawSvg.setAttribute('data-try-draw-tool', tryDrawTool);
      tryDrawSvg.setAttribute('data-try-draw-bg', activeBg);
      tryDrawSvg.setAttribute('data-try-stroke-count', String(tryDrawStrokes.length));
      if (tryDrawBgRect) tryDrawBgRect.setAttribute('fill', activeBg === 'clear' ? 'none' : '#ffffff');
      if (tryDrawDotsRect) tryDrawDotsRect.setAttribute('display', activeBg === 'dots' ? '' : 'none');
      if (tryDrawLinesRect) tryDrawLinesRect.setAttribute('display', activeBg === 'lines' ? '' : 'none');
      if (tryDrawFrayerGroup) tryDrawFrayerGroup.setAttribute('display', activeBg === 'frayer' ? '' : 'none');
      if (tryDrawPhonemesGroup) tryDrawPhonemesGroup.setAttribute('display', activeBg === 'phonemes' ? '' : 'none');
      if (tryDrawMorphemesGroup) tryDrawMorphemesGroup.setAttribute('display', activeBg === 'morphemes' ? '' : 'none');
      if (tryDrawTchartGroup) tryDrawTchartGroup.setAttribute('display', activeBg === 'tchart' ? '' : 'none');
      if (tryDrawVennGroup) tryDrawVennGroup.setAttribute('display', activeBg === 'venn' ? '' : 'none');
      if (tryDrawSequenceGroup) tryDrawSequenceGroup.setAttribute('display', activeBg === 'sequence' ? '' : 'none');
    }
    if (tryDrawBar) tryDrawBar.hidden = !showBar;
    if (tryDrawBgBtn) {
      var bgInfo = TRY_DRAW_BGS[tryDrawBgIdx] || TRY_DRAW_BGS[0];
      tryDrawBgBtn.textContent = bgInfo[1];
      tryDrawBgBtn.setAttribute('data-try-draw-bg-mode', bgInfo[0]);
      tryDrawBgBtn.setAttribute('aria-pressed', String(bgInfo[0] !== 'clear'));
    }
    if (tryDrawScopeBtn) {
      var navForLbl = lastBar && lastBar.nav && typeof lastBar.nav === 'object' ? lastBar.nav : null;
      var sNum = (navForLbl && Number.isFinite(Number(navForLbl.index)) ? Number(navForLbl.index) : diIndex) + 1;
      tryDrawScopeBtn.setAttribute('aria-pressed', String(tryDrawPerSlide));
      tryDrawScopeBtn.setAttribute('data-try-draw-scope-mode', tryDrawPerSlide ? 'slide' : 'shared');
      tryDrawScopeBtn.textContent = tryDrawPerSlide ? ('Slide ' + sNum) : 'Shared';
    }
    if (tryDrawBgSelect) {
      var selBg = (TRY_DRAW_BGS[tryDrawBgIdx] || TRY_DRAW_BGS[0])[0];
      if (tryDrawBgSelect.value !== selBg) tryDrawBgSelect.value = selBg;
    }
    if (tryDrawUndoBtn) tryDrawUndoBtn.disabled = !hasInk;
    if (tryDrawRedoBtn) tryDrawRedoBtn.disabled = tryDrawRedo.length === 0;
    if (tryDrawClearBtn) tryDrawClearBtn.disabled = !hasInk;
    if (tryDrawSaveBtn) tryDrawSaveBtn.disabled = !hasInk;
    if (tryDrawSavePngBtn) tryDrawSavePngBtn.disabled = !hasInk;
    if (tryDrawSizeBtn) {
      var wInfo = TRY_DRAW_WIDTHS[tryDrawWidthIdx] || TRY_DRAW_WIDTHS[1];
      tryDrawSizeBtn.textContent = wInfo[1];
      tryDrawSizeBtn.setAttribute('data-try-draw-width', String(wInfo[0]));
      tryDrawSizeBtn.setAttribute('aria-label', 'Pen size: ' + wInfo[2]);
    }
    if (tryDrawBtn) {
      tryDrawBtn.setAttribute('aria-pressed', String(!!(presenting && tryDrawActive)));
      tryDrawBtn.textContent = (presenting && tryDrawActive) ? 'Draw: On' : 'Draw';
    }
    tryDrawToolBtns.forEach(function (b) {
      var tid = b.getAttribute('data-try-draw-tool');
      b.setAttribute('aria-pressed', String(tid === tryDrawTool));
      if (tid === 'stamp') {
        var st = TRY_STAMPS[tryStampIdx] || TRY_STAMPS[0];
        b.textContent = 'Stamp ' + st[0];
        b.setAttribute('data-try-stamp-kind', st[2]);
        b.title = 'Stamp ' + st[2] + ' (9 — click or press 9 again to cycle \u2665 / \u2713 / \u2605)';
      }
    });
    tryDrawColorBtns.forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-try-draw-color') === tryDrawColor)); });
    syncTryDock();
  }
  function setTryDrawActive(on) {
    tryDrawActive = !!(presenting && on);
    if (tryDrawActive) { setOpen(false); if (tryDrawBtn && tryDrawBtn.blur) tryDrawBtn.blur(); }
    if (!tryDrawActive) {
      tryDrawCur = null;
      tryDrawBgIdx = 0;
      tryDrawBg = 'clear';
    }
    syncTryDraw();
    syncTryPointer();
    syncTrySpot();
    if (tryDrawActive && tryDrawBar) {
      var doneBtn = tryDrawBar.querySelector('[data-try-draw-done="1"]');
      if (doneBtn && doneBtn.focus) try { doneBtn.focus({ preventScroll: true }); } catch (_) {}
    }
  }
  function setTryDrawBgById(id) {
    var idx = TRY_DRAW_BGS.findIndex(function (p) { return p[0] === id; });
    tryDrawBgIdx = idx >= 0 ? idx : 0;
    tryDrawBg = TRY_DRAW_BGS[tryDrawBgIdx][0];
    syncTryDraw();
  }
  function cycleTryDrawBg(dir) {
    var step = dir === -1 ? -1 : 1;
    tryDrawBgIdx = (tryDrawBgIdx + step + TRY_DRAW_BGS.length) % TRY_DRAW_BGS.length;
    tryDrawBg = TRY_DRAW_BGS[tryDrawBgIdx][0];
    syncTryDraw();
  }
  function cycleTryDrawWidth() {
    tryDrawWidthIdx = (tryDrawWidthIdx + 1) % TRY_DRAW_WIDTHS.length;
    tryDrawWidth = TRY_DRAW_WIDTHS[tryDrawWidthIdx][0];
    syncTryDraw();
  }
  function cycleTryDrawColor(dir) {
    var step = dir === -1 ? -1 : 1;
    var idx = TRY_DRAW_COLORS.findIndex(function (p) { return p[0] === tryDrawColor; });
    var next = TRY_DRAW_COLORS[(idx + step + TRY_DRAW_COLORS.length) % TRY_DRAW_COLORS.length];
    if (next) tryDrawColor = next[0];
    syncTryDraw();
  }
  function undoTryDraw() {
    var last = tryDrawStrokes.pop();
    if (!last) return;
    if (last.parentNode) last.parentNode.removeChild(last);
    tryDrawRedo.push(last);
    syncTryDraw();
  }
  function redoTryDraw() {
    var item = tryDrawRedo.pop();
    if (!item || !tryDrawSvg) return;
    if (Array.isArray(item)) {
      item.forEach(function (el) { if (el) { tryDrawSvg.appendChild(el); tryDrawStrokes.push(el); } });
    } else {
      tryDrawSvg.appendChild(item);
      tryDrawStrokes.push(item);
    }
    syncTryDraw();
  }
  function clearTryDrawInk(purge) {
    if (purge) {
      while (tryDrawStrokes.length) {
        var el = tryDrawStrokes.pop();
        if (el && el.parentNode) el.parentNode.removeChild(el);
      }
      tryDrawRedo.length = 0;
      tryDrawSlideStates = Object.create(null);
    } else if (tryDrawStrokes.length) {
      var cleared = tryDrawStrokes.splice(0, tryDrawStrokes.length);
      cleared.forEach(function (el) { if (el && el.parentNode) el.parentNode.removeChild(el); });
      tryDrawRedo.push(cleared);
    }
    syncTryDraw();
  }
  function removeTryDrawHit(target) {
    var stroke = target && target.closest ? target.closest('[data-try-draw-stroke="1"]') : null;
    if (!stroke) return;
    var idx = tryDrawStrokes.indexOf(stroke);
    if (idx >= 0) tryDrawStrokes.splice(idx, 1);
    if (stroke.parentNode) stroke.parentNode.removeChild(stroke);
    tryDrawRedo.push(stroke);
    syncTryDraw();
  }
  function buildTryDrawSvgMarkup() {
    if (!tryDrawSvg || !tryDrawStrokes.length) return '';
    var body = '';
    var inkKids = Array.prototype.slice.call(tryDrawSvg.children || []).filter(function (c) {
      return !c.getAttribute || c.getAttribute('data-try-draw-backdrop') !== '1';
    });
    if (typeof window.XMLSerializer === 'function') {
      var ser = new window.XMLSerializer();
      body = inkKids.map(function (c) { return ser.serializeToString(c); }).join('');
    } else {
      body = inkKids.map(function (c) { return c.outerHTML || ''; }).join('');
    }
    var bgMarkup = '';
    if (tryDrawBg === 'white') bgMarkup = '<rect width="1000" height="600" fill="#ffffff"/>';
    else if (tryDrawBg === 'dots') bgMarkup = '<rect width="1000" height="600" fill="#ffffff"/><defs><pattern id="tryDots" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="11" cy="11" r="1.4" fill="#cbd5e1"/></pattern></defs><rect width="1000" height="600" fill="url(#tryDots)"/>';
    else if (tryDrawBg === 'lines') bgMarkup = '<rect width="1000" height="600" fill="#ffffff"/><defs><pattern id="tryLines" width="1000" height="60" patternUnits="userSpaceOnUse"><line x1="0" y1="30" x2="1000" y2="30" stroke="#93c5fd" stroke-width="1.5" stroke-dasharray="6 4"/><line x1="0" y1="60" x2="1000" y2="60" stroke="#cbd5e1" stroke-width="1.5"/></pattern></defs><rect width="1000" height="600" fill="url(#tryLines)"/>';
    else if (tryDrawBg === 'frayer') bgMarkup = '<rect width="1000" height="600" fill="#ffffff"/><g><line x1="500" y1="0" x2="500" y2="600" stroke="#94a3b8" stroke-width="2.5" stroke-dasharray="8 6"/><line x1="0" y1="300" x2="1000" y2="300" stroke="#94a3b8" stroke-width="2.5" stroke-dasharray="8 6"/><ellipse cx="500" cy="300" rx="115" ry="46" fill="#f8fafc" stroke="#294fc3" stroke-width="3"/><text x="24" y="36" fill="#64748b" font-size="20" font-weight="700">Definition</text><text x="524" y="36" fill="#64748b" font-size="20" font-weight="700">Example</text><text x="24" y="334" fill="#64748b" font-size="20" font-weight="700">Non-Example</text><text x="636" y="334" fill="#64748b" font-size="20" font-weight="700">Sketch / Clue</text></g>';
    else if (tryDrawBg === 'phonemes' && tryDrawPhonemesGroup) bgMarkup = '<rect width="1000" height="600" fill="#ffffff"/><g>' + (typeof window.XMLSerializer === 'function' ? Array.prototype.slice.call(tryDrawPhonemesGroup.children || []).map(function (c) { return new window.XMLSerializer().serializeToString(c); }).join('') : (tryDrawPhonemesGroup.innerHTML || '')) + '</g>';
    else if (tryDrawBg === 'morphemes' && tryDrawMorphemesGroup) bgMarkup = '<rect width="1000" height="600" fill="#ffffff"/><g>' + (typeof window.XMLSerializer === 'function' ? Array.prototype.slice.call(tryDrawMorphemesGroup.children || []).map(function (c) { return new window.XMLSerializer().serializeToString(c); }).join('') : (tryDrawMorphemesGroup.innerHTML || '')) + '</g>';
    else if (tryDrawBg === 'tchart' && tryDrawTchartGroup) bgMarkup = '<rect width="1000" height="600" fill="#ffffff"/><g>' + (typeof window.XMLSerializer === 'function' ? Array.prototype.slice.call(tryDrawTchartGroup.children || []).map(function (c) { return new window.XMLSerializer().serializeToString(c); }).join('') : (tryDrawTchartGroup.innerHTML || '')) + '</g>';
    else if (tryDrawBg === 'venn' && tryDrawVennGroup) bgMarkup = '<rect width="1000" height="600" fill="#ffffff"/><g>' + (typeof window.XMLSerializer === 'function' ? Array.prototype.slice.call(tryDrawVennGroup.children || []).map(function (c) { return new window.XMLSerializer().serializeToString(c); }).join('') : (tryDrawVennGroup.innerHTML || '')) + '</g>';
    else if (tryDrawBg === 'sequence' && tryDrawSequenceGroup) bgMarkup = '<rect width="1000" height="600" fill="#ffffff"/><g>' + (typeof window.XMLSerializer === 'function' ? Array.prototype.slice.call(tryDrawSequenceGroup.children || []).map(function (c) { return new window.XMLSerializer().serializeToString(c); }).join('') : (tryDrawSequenceGroup.innerHTML || '')) + '</g>';
    return '<?xml version="1.0" encoding="UTF-8"?><svg xmlns="' + TRY_SVG_NS + '" viewBox="0 0 1000 600" width="1000" height="600" role="img" focusable="false" aria-label="Projector ink drawing">' + bgMarkup + body + '</svg>';
  }
  function saveTryDrawSvg() {
    var svgText = buildTryDrawSvgMarkup();
    if (!svgText) return;
    tryDrawSvg.setAttribute('data-try-last-export-bytes', String(svgText.length));
    if (window.URL && typeof window.URL.createObjectURL === 'function') {
      var blob = new window.Blob([svgText], { type: 'image/svg+xml;charset=utf-8' });
      var url = window.URL.createObjectURL(blob);
      var a = doc.createElement('a');
      a.href = url;
      a.download = "projector-ink.svg";
      try { doc.body.appendChild(a); a.click(); } finally { a.remove(); window.setTimeout(function () { try { window.URL.revokeObjectURL(url); } catch (_) {} }, 10000); }
    }
  }
  function saveTryDrawPng() {
    var svgText = buildTryDrawSvgMarkup();
    if (!svgText) return;
    tryDrawSvg.setAttribute('data-try-last-png-attempt', String(svgText.length));
    var canvas = doc.createElement('canvas');
    canvas.width = 1000;
    canvas.height = 600;
    var ctx = typeof canvas.getContext === 'function' ? canvas.getContext('2d') : null;
    if (!ctx || typeof window.Image !== 'function') { saveTryDrawSvg(); return; }
    var img = new window.Image();
    img.onload = function () {
      try {
        ctx.drawImage(img, 0, 0, 1000, 600);
        var pngUrl = canvas.toDataURL('image/png');
        var a = doc.createElement('a');
        a.href = pngUrl;
        a.download = 'projector-ink.png';
        try { doc.body.appendChild(a); a.click(); } finally { a.remove(); }
        tryDrawSvg.setAttribute('data-try-last-png-export', '1');
      } catch (_) { saveTryDrawSvg(); }
    };
    img.onerror = function () { saveTryDrawSvg(); };
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgText);
  }
  var TRY_DI_PHASES = [
    ['ido', '1. I Do'],
    ['wedo', '2. We Do'],
    ['youdo', '3. You Do'],
  ];
  var TRY_RESPONSE_CUES = [
    ['choral', 'Choral'],
    ['partner', 'Partner'],
    ['silent', 'Silent'],
    ['coldcall', 'Cold Call'],
  ];
  var tryDiPhaseOn = false;
  var tryDiPhase = 'ido';
  var tryResponseCue = 'choral';
  var tryDiPhaseBtn = null;
  var tryDiPhasePill = null;
  var tryDiPhaseButtons = [];
  var tryCueButtons = [];
  var trySignalBadge = null;
  var TRY_COLD_CALL_SIZES = [12, 18, 24, 30];
  var tryColdCallSizeIdx = 2;
  var tryColdCallBag = [];
  var tryColdCallBtn = null;
  function stopTrySignal() {
    if (Array.isArray(trySignalTimers)) {
      while (trySignalTimers.length) { try { clearTimeout(trySignalTimers.pop()); } catch (_) {} }
    }
    if (trySignalBadge) {
      trySignalBadge.hidden = true;
      trySignalBadge.removeAttribute('data-try-signal-step');
      trySignalBadge.removeAttribute('data-try-pick-seat');
      trySignalBadge.removeAttribute('data-try-pick-remaining');
    }
  }
  function refillTryColdCallBag() {
    var sz = TRY_COLD_CALL_SIZES[tryColdCallSizeIdx] || 24;
    tryColdCallBag = [];
    for (var i = 1; i <= sz; i += 1) tryColdCallBag.push(i);
    for (var j = tryColdCallBag.length - 1; j > 0; j -= 1) {
      var k = Math.floor(Math.random() * (j + 1));
      var tmp = tryColdCallBag[j]; tryColdCallBag[j] = tryColdCallBag[k]; tryColdCallBag[k] = tmp;
    }
  }
  function cycleTryColdCallSize() {
    tryColdCallSizeIdx = (tryColdCallSizeIdx + 1) % TRY_COLD_CALL_SIZES.length;
    var sz = TRY_COLD_CALL_SIZES[tryColdCallSizeIdx];
    tryColdCallBag = [];
    if (tryColdCallBtn) tryColdCallBtn.setAttribute('data-try-coldcall-size', String(sz));
    stopTrySignal();
    if (presenting && !tryBlankOn && trySignalBadge) {
      trySignalBadge.hidden = false;
      trySignalBadge.setAttribute('data-try-signal-step', 'pick');
      trySignalBadge.textContent = 'Seats: 1\u2013' + sz;
      trySignalTimers.push(setTimeout(function () { if (!closed) stopTrySignal(); }, 2200));
    }
  }
  function pickTryColdCallSeat() {
    if (!presenting || tryBlankOn || !trySignalBadge) return;
    if (!tryColdCallBag.length) refillTryColdCallBag();
    var seat = tryColdCallBag.pop();
    var rem = tryColdCallBag.length;
    stopTrySignal();
    trySignalBadge.hidden = false;
    trySignalBadge.setAttribute('data-try-signal-step', 'pick');
    trySignalBadge.setAttribute('data-try-pick-seat', String(seat));
    trySignalBadge.setAttribute('data-try-pick-remaining', String(rem));
    trySignalBadge.textContent = 'Seat #' + seat;
    playTryThinkChime();
    trySignalTimers.push(setTimeout(function () { if (!closed) stopTrySignal(); }, 3800));
  }
  function startTrySignal() {
    stopTrySignal();
    if (!presenting || tryBlankOn || !trySignalBadge) return;
    [['3', '3', 0], ['2', '2', 650], ['1', '1', 1300], ['go', 'Together!', 1950]].forEach(function (entry) {
      var tid = setTimeout(function () {
        if (closed || !presenting || tryBlankOn || !trySignalBadge) return;
        trySignalBadge.hidden = false;
        trySignalBadge.setAttribute('data-try-signal-step', entry[0]);
        trySignalBadge.textContent = entry[1];
        if (entry[0] === 'go') playTryThinkChime();
      }, entry[2]);
      trySignalTimers.push(tid);
    });
    trySignalTimers.push(setTimeout(function () { if (!closed) stopTrySignal(); }, 3450));
  }
  function syncTryDiPhase() {
    var show = !!(presenting && tryDiPhaseOn && !tryBlankOn);
    if (tryDiPhasePill) {
      tryDiPhasePill.hidden = !show;
      tryDiPhasePill.setAttribute('data-try-di-phase', tryDiPhase);
      tryDiPhasePill.setAttribute('data-try-response-cue', tryResponseCue);
    }
    tryDiPhaseButtons.forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-try-di-phase-btn') === tryDiPhase));
    });
    tryCueButtons.forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-try-cue') === tryResponseCue));
    });
    if (tryDiPhaseBtn) {
      tryDiPhaseBtn.setAttribute('aria-pressed', String(!!(presenting && tryDiPhaseOn)));
      tryDiPhaseBtn.textContent = (presenting && tryDiPhaseOn) ? 'DI phase: On' : 'DI phase';
    }
  }
  function setTryResponseCue(cue) {
    var ok = TRY_RESPONSE_CUES.some(function (c) { return c[0] === cue; });
    tryResponseCue = ok ? cue : 'choral';
    syncTryDiPhase();
  }
  function setTryDiPhaseOpen(on) {
    tryDiPhaseOn = !!(presenting && on);
    syncTryDiPhase();
    syncTryDock();
  }
  function setTryDiPhase(phase) {
    var ok = TRY_DI_PHASES.some(function (p) { return p[0] === phase; });
    tryDiPhase = ok ? phase : 'ido';
    syncTryDiPhase();
  }
  function stepTryDiPhase() {
    if (!tryDiPhaseOn) { setTryDiPhase('ido'); setTryDiPhaseOpen(true); return; }
    var idx = TRY_DI_PHASES.findIndex(function (p) { return p[0] === tryDiPhase; });
    setTryDiPhase(TRY_DI_PHASES[(idx + 1) % TRY_DI_PHASES.length][0]);
  }
  if (presentBtn && presentBtn.parentNode) {
    tryDrawBtn = doc.createElement('button');
    tryDrawBtn.type = 'button';
    tryDrawBtn.id = 'try-draw-toggle';
    tryDrawBtn.className = 'btn btn-small try-visual-btn';
    tryDrawBtn.setAttribute('data-try-draw', '1');
    tryDrawBtn.setAttribute('aria-pressed', 'false');
    tryDrawBtn.textContent = 'Draw';
    tryDrawBtn.title = 'Draw / annotate over slide (K)';
    tryDrawBtn.hidden = true;
    tryDrawBtn.addEventListener('click', function () { setTryDrawActive(!tryDrawActive); });
    presentBtn.parentNode.insertBefore(tryDrawBtn, presentBtn);

    tryPointerBtn = doc.createElement('button');
    tryPointerBtn.type = 'button';
    tryPointerBtn.id = 'try-pointer-toggle';
    tryPointerBtn.className = 'btn btn-small try-visual-btn';
    tryPointerBtn.setAttribute('data-try-pointer', '1');
    tryPointerBtn.setAttribute('aria-pressed', 'false');
    tryPointerBtn.textContent = 'Pointer';
    tryPointerBtn.title = 'Classroom laser pointer (P)';
    tryPointerBtn.hidden = true;
    tryPointerBtn.addEventListener('click', function () { setTryPointer(!tryPointerOn); });
    presentBtn.parentNode.insertBefore(tryPointerBtn, presentBtn);

    tryShadeBtn = doc.createElement('button');
    tryShadeBtn.type = 'button';
    tryShadeBtn.id = 'try-shade-toggle';
    tryShadeBtn.className = 'btn btn-small try-visual-btn';
    tryShadeBtn.setAttribute('data-try-shade', '1');
    tryShadeBtn.setAttribute('aria-pressed', 'false');
    tryShadeBtn.textContent = 'Shade';
    tryShadeBtn.title = 'Draggable reveal shade curtain (O)';
    tryShadeBtn.hidden = true;
    tryShadeBtn.addEventListener('click', function () { setTryShade(!tryShadeOn); });
    presentBtn.parentNode.insertBefore(tryShadeBtn, presentBtn);

    trySpotBtn = doc.createElement('button');
    trySpotBtn.type = 'button';
    trySpotBtn.id = 'try-spotlight-toggle';
    trySpotBtn.className = 'btn btn-small try-visual-btn';
    trySpotBtn.setAttribute('data-try-spotlight', '1');
    trySpotBtn.setAttribute('aria-pressed', 'false');
    trySpotBtn.textContent = 'Spotlight';
    trySpotBtn.title = 'Spotlight focus circle (Q; [ / ] or click to resize)';
    trySpotBtn.hidden = true;
    trySpotBtn.addEventListener('click', function () { setTrySpot(!trySpotOn); });
    presentBtn.parentNode.insertBefore(trySpotBtn, presentBtn);

    tryDiPhaseBtn = doc.createElement('button');
    tryDiPhaseBtn.type = 'button';
    tryDiPhaseBtn.id = 'try-di-phase-toggle';
    tryDiPhaseBtn.className = 'btn btn-small try-visual-btn';
    tryDiPhaseBtn.setAttribute('data-try-di-phase-toggle', '1');
    tryDiPhaseBtn.setAttribute('aria-pressed', 'false');
    tryDiPhaseBtn.textContent = 'DI phase';
    tryDiPhaseBtn.title = 'Direct Instruction phase (I / Shift+I)';
    tryDiPhaseBtn.hidden = true;
    tryDiPhaseBtn.addEventListener('click', function () { setTryDiPhaseOpen(!tryDiPhaseOn); });
    presentBtn.parentNode.insertBefore(tryDiPhaseBtn, presentBtn);

    tryThinkBtn = doc.createElement('button');
    tryThinkBtn.type = 'button';
    tryThinkBtn.id = 'try-think-toggle';
    tryThinkBtn.className = 'btn btn-small try-visual-btn';
    tryThinkBtn.setAttribute('data-try-think', '1');
    tryThinkBtn.setAttribute('aria-pressed', 'false');
    tryThinkBtn.textContent = 'Think timer';
    tryThinkBtn.title = 'Think / wait-time timer (W)';
    tryThinkBtn.hidden = true;
    tryThinkBtn.addEventListener('click', function () { setTryThinkOpen(!tryThinkOpen); });
    presentBtn.parentNode.insertBefore(tryThinkBtn, presentBtn);

    tryGuideBtn = doc.createElement('button');
    tryGuideBtn.type = 'button';
    tryGuideBtn.id = 'try-guide-toggle';
    tryGuideBtn.className = 'btn btn-small try-visual-btn';
    tryGuideBtn.setAttribute('data-try-guide', '1');
    tryGuideBtn.setAttribute('aria-pressed', 'false');
    tryGuideBtn.textContent = 'Reading guide';
    tryGuideBtn.title = 'Line-focus reading guide (U)';
    tryGuideBtn.hidden = true;
    tryGuideBtn.addEventListener('click', function () { setTryGuide(!tryGuideOn); });
    presentBtn.parentNode.insertBefore(tryGuideBtn, presentBtn);

    tryZoomBtn = doc.createElement('button');
    tryZoomBtn.type = 'button';
    tryZoomBtn.id = 'try-zoom-toggle';
    tryZoomBtn.className = 'btn btn-small try-visual-btn';
    tryZoomBtn.setAttribute('data-try-zoom', '1');
    tryZoomBtn.setAttribute('aria-pressed', 'false');
    tryZoomBtn.setAttribute('aria-label', 'Projector zoom 100 percent');
    tryZoomBtn.textContent = 'Zoom: 100%';
    tryZoomBtn.hidden = true;
    tryZoomBtn.addEventListener('click', function () {
      var nextIdx = (TRY_ZOOM_LEVELS.indexOf(tryZoomPct) + 1) % TRY_ZOOM_LEVELS.length;
      setTryZoom(TRY_ZOOM_LEVELS[nextIdx]);
    });
    presentBtn.parentNode.insertBefore(tryZoomBtn, presentBtn);

    tryBlankBtn = doc.createElement('button');
    tryBlankBtn.type = 'button';
    tryBlankBtn.id = 'try-blank-toggle';
    tryBlankBtn.className = 'btn btn-small try-visual-btn';
    tryBlankBtn.setAttribute('data-try-blank', '1');
    tryBlankBtn.setAttribute('aria-pressed', 'false');
    tryBlankBtn.textContent = 'Pause screen';
    tryBlankBtn.title = 'Pause screen curtain (.)';
    tryBlankBtn.hidden = true;
    tryBlankBtn.addEventListener('click', function () { setTryBlank(!tryBlankOn); });
    presentBtn.parentNode.insertBefore(tryBlankBtn, presentBtn);
  }
  // 2026-12-24: Group secondary stage overlays into a clean "Stage tools ▾" popover so the Present top bar fits on ONE row.
  var tryToolsWrap = null;
  var tryToolsBtn = null;
  var tryToolsMenu = null;
  var tryToolsOpen = false;
  function syncTryToolsSummary() {
    if (!tryToolsBtn) return;
    var activeCount = (tryDimStage ? 1 : 0) + (tryShadeOn ? 1 : 0) + (trySpotOn ? 1 : 0) + (tryGuideOn ? 1 : 0) + (tryDiPhaseOn ? 1 : 0) + (tryThinkOpen ? 1 : 0);
    tryToolsBtn.textContent = (activeCount > 0 ? ('Stage tools (' + activeCount + ') \u25be') : 'Stage tools \u25be');
    tryToolsBtn.setAttribute('data-try-tools-active', activeCount > 0 ? '1' : '0');
  }
  function setTryToolsOpen(open) {
    tryToolsOpen = !!(presenting && open);
    if (tryToolsMenu) tryToolsMenu.hidden = !tryToolsOpen;
    if (tryToolsBtn) tryToolsBtn.setAttribute('aria-expanded', String(tryToolsOpen));
  }
  if (presentBtn && presentBtn.parentNode) {
    tryToolsWrap = doc.createElement('div');
    tryToolsWrap.className = 'try-tools-wrap';
    tryToolsWrap.setAttribute('data-try-tools-wrap', '1');
    tryToolsWrap.hidden = true;
    tryToolsBtn = doc.createElement('button');
    tryToolsBtn.type = 'button';
    tryToolsBtn.id = 'try-tools-toggle';
    tryToolsBtn.className = 'btn btn-small try-visual-btn try-tools-btn';
    tryToolsBtn.setAttribute('data-try-tools-toggle', '1');
    tryToolsBtn.setAttribute('aria-expanded', 'false');
    tryToolsBtn.setAttribute('aria-controls', 'try-tools-menu');
    tryToolsBtn.title = 'Spotlight, Shade, Reading guide, DI phase, Think timer & Transitions';
    tryToolsBtn.textContent = 'Stage tools \u25be';
    tryToolsBtn.addEventListener('click', function (ev) {
      ev.stopPropagation();
      setTryToolsOpen(!tryToolsOpen);
    });
    tryToolsMenu = doc.createElement('div');
    tryToolsMenu.id = 'try-tools-menu';
    tryToolsMenu.className = 'try-tools-menu';
    tryToolsMenu.setAttribute('data-try-tools-menu', '1');
    tryToolsMenu.setAttribute('role', 'region');
    tryToolsMenu.setAttribute('aria-label', 'Stage presentation tools');
    tryToolsMenu.hidden = true;
    var mkGrpLbl = function (txt) {
      var sp = doc.createElement('span');
      sp.className = 'try-tools-group-lbl';
      sp.textContent = txt;
      return sp;
    };
    tryToolsMenu.appendChild(mkGrpLbl('Focus & Stage'));
    [tryDimBtn, trySpotBtn, tryShadeBtn, tryGuideBtn].forEach(function (el) {
      if (el) tryToolsMenu.appendChild(el);
    });
    tryToolsMenu.appendChild(mkGrpLbl('Pacing & Motion'));
    [tryDiPhaseBtn, tryThinkBtn, tryMotionBtn, tryTransSelect].forEach(function (el) {
      if (el) tryToolsMenu.appendChild(el);
    });
    tryToolsWrap.appendChild(tryToolsBtn);
    tryToolsWrap.appendChild(tryToolsMenu);
    presentBtn.parentNode.insertBefore(tryToolsWrap, tryBlankBtn || presentBtn);
    doc.addEventListener('click', function (ev) {
      if (tryToolsOpen && tryToolsWrap && !tryToolsWrap.contains(ev.target)) setTryToolsOpen(false);
    });
  }
  var mainHostEl = doc.getElementById('try-main');
  if (mainHostEl && !doc.getElementById('try-blank-curtain')) {
    tryBlankCurtain = doc.createElement('div');
    tryBlankCurtain.id = 'try-blank-curtain';
    tryBlankCurtain.className = 'try-blank-curtain';
    tryBlankCurtain.setAttribute('data-try-blank-curtain', '1');
    tryBlankCurtain.setAttribute('role', 'status');
    tryBlankCurtain.hidden = true;
    var bBadge = doc.createElement('span');
    bBadge.className = 'try-blank-badge';
    bBadge.setAttribute('aria-hidden', 'true');
    bBadge.textContent = '\u23f8';
    var bTitle = doc.createElement('p');
    bTitle.className = 'try-blank-title';
    bTitle.textContent = 'Screen paused';
    var bSub = doc.createElement('p');
    bSub.className = 'try-blank-sub';
    bSub.textContent = 'Eyes up \u2014 listen to your teacher. Press . or Esc to resume.';
    var bResume = doc.createElement('button');
    bResume.type = 'button';
    bResume.className = 'btn btn-primary';
    bResume.setAttribute('data-try-blank-resume', '1');
    bResume.textContent = 'Resume screen';
    bResume.addEventListener('click', function () { setTryBlank(false); });
    tryBlankCurtain.appendChild(bBadge);
    tryBlankCurtain.appendChild(bTitle);
    tryBlankCurtain.appendChild(bSub);
    tryBlankCurtain.appendChild(bResume);
    mainHostEl.appendChild(tryBlankCurtain);
  }
  if (mainHostEl && !doc.getElementById('try-reading-guide')) {
    tryGuideBar = doc.createElement('div');
    tryGuideBar.id = 'try-reading-guide';
    tryGuideBar.className = 'try-reading-guide';
    tryGuideBar.setAttribute('data-try-reading-guide', '1');
    tryGuideBar.hidden = true;
    tryGuideHandle = doc.createElement('button');
    tryGuideHandle.type = 'button';
    tryGuideHandle.className = 'try-guide-handle';
    tryGuideHandle.setAttribute('data-try-guide-handle', '1');
    tryGuideHandle.setAttribute('role', 'slider');
    tryGuideHandle.setAttribute('aria-label', 'Reading guide position');
    tryGuideHandle.setAttribute('aria-orientation', 'vertical');
    tryGuideHandle.setAttribute('aria-valuemin', '10');
    tryGuideHandle.setAttribute('aria-valuemax', '90');
    tryGuideHandle.setAttribute('aria-valuenow', String(tryGuidePct));
    tryGuideHandle.textContent = '\u2195 Guide';
    var draggingGuide = false;
    tryGuideHandle.addEventListener('pointerdown', function (ev) {
      draggingGuide = true;
      try { if (tryGuideHandle.setPointerCapture) tryGuideHandle.setPointerCapture(ev.pointerId); } catch (_) {}
      ev.preventDefault();
    });
    tryGuideHandle.addEventListener('pointermove', function (ev) {
      if (!draggingGuide || !mainHostEl) return;
      var rect = mainHostEl.getBoundingClientRect ? mainHostEl.getBoundingClientRect() : { top: 0, height: 1 };
      var h = Math.max(1, rect.height || 1);
      setTryGuidePos(((ev.clientY - rect.top) / h) * 100);
    });
    var endGuideDrag = function () { draggingGuide = false; };
    tryGuideHandle.addEventListener('pointerup', endGuideDrag);
    tryGuideHandle.addEventListener('pointercancel', endGuideDrag);
    tryGuideHandle.addEventListener('keydown', function (ev) {
      if (ev.key === 'ArrowUp') { ev.preventDefault(); setTryGuidePos(tryGuidePct - 4); }
      else if (ev.key === 'ArrowDown') { ev.preventDefault(); setTryGuidePos(tryGuidePct + 4); }
      else if (ev.key === 'Home') { ev.preventDefault(); setTryGuidePos(10); }
      else if (ev.key === 'End') { ev.preventDefault(); setTryGuidePos(90); }
    });
    tryGuideBar.appendChild(tryGuideHandle);
    mainHostEl.appendChild(tryGuideBar);
  }
  if (mainHostEl && !doc.getElementById('try-shade')) {
    tryShadePanel = doc.createElement('div');
    tryShadePanel.id = 'try-shade';
    tryShadePanel.className = 'try-shade-panel';
    tryShadePanel.setAttribute('data-try-shade-panel', '1');
    tryShadePanel.hidden = true;
    tryShadeHandle = doc.createElement('div');
    tryShadeHandle.id = 'try-shade-handle';
    tryShadeHandle.className = 'try-shade-handle';
    tryShadeHandle.setAttribute('data-try-shade-handle', '1');
    tryShadeHandle.setAttribute('role', 'slider');
    tryShadeHandle.setAttribute('tabindex', '0');
    tryShadeHandle.setAttribute('aria-label', 'Reveal shade position');
    tryShadeHandle.setAttribute('aria-orientation', 'vertical');
    tryShadeHandle.setAttribute('aria-valuemin', '10');
    tryShadeHandle.setAttribute('aria-valuemax', '95');
    tryShadeHandle.setAttribute('aria-valuenow', String(tryShadeTopPct));
    tryShadeHandle.textContent = 'Shade \u2195';
    var draggingShade = false;
    tryShadeHandle.addEventListener('pointerdown', function (ev) {
      draggingShade = true;
      try { if (tryShadeHandle.setPointerCapture) tryShadeHandle.setPointerCapture(ev.pointerId); } catch (_) {}
      ev.preventDefault();
    });
    tryShadeHandle.addEventListener('pointermove', function (ev) {
      if (!draggingShade || !mainHostEl) return;
      var rect = mainHostEl.getBoundingClientRect ? mainHostEl.getBoundingClientRect() : { top: 0, height: 1 };
      var h = Math.max(1, rect.height || 1);
      setTryShadeTop(((ev.clientY - rect.top) / h) * 100);
    });
    var endShadeDrag = function () { draggingShade = false; };
    tryShadeHandle.addEventListener('pointerup', endShadeDrag);
    tryShadeHandle.addEventListener('pointercancel', endShadeDrag);
    tryShadeHandle.addEventListener('keydown', function (ev) {
      if (ev.key === 'ArrowUp') { ev.preventDefault(); setTryShadeTop(tryShadeTopPct - 5); }
      else if (ev.key === 'ArrowDown') { ev.preventDefault(); setTryShadeTop(tryShadeTopPct + 5); }
      else if (ev.key === 'Home') { ev.preventDefault(); setTryShadeTop(10); }
      else if (ev.key === 'End') { ev.preventDefault(); setTryShadeTop(95); }
    });
    tryShadePanel.appendChild(tryShadeHandle);
    mainHostEl.appendChild(tryShadePanel);
  }
  if (mainHostEl && !doc.getElementById('try-spotlight-layer')) {
    trySpotLayer = doc.createElement('div');
    trySpotLayer.id = 'try-spotlight-layer';
    trySpotLayer.className = 'try-spotlight-layer';
    trySpotLayer.setAttribute('data-try-spotlight-layer', '1');
    trySpotLayer.setAttribute('data-try-spot-radius', String(TRY_SPOT_RADII[trySpotRadIdx]));
    trySpotLayer.setAttribute('aria-hidden', 'true');
    trySpotLayer.hidden = true;
    trySpotLayer.addEventListener('pointermove', function (ev) {
      if (!trySpotOn || !presenting || tryBlankOn || tryDrawActive || tryPointerOn) return;
      var rect = trySpotLayer.getBoundingClientRect ? trySpotLayer.getBoundingClientRect() : { left: 0, top: 0 };
      trySpotLayer.style.setProperty('--try-spot-x', Math.max(0, Math.round((Number(ev.clientX) || 0) - (rect.left || 0))) + 'px');
      trySpotLayer.style.setProperty('--try-spot-y', Math.max(0, Math.round((Number(ev.clientY) || 0) - (rect.top || 0))) + 'px');
    });
    trySpotLayer.addEventListener('click', function () {
      if (!trySpotOn) return;
      trySpotRadIdx = (trySpotRadIdx + 1) % TRY_SPOT_RADII.length;
      syncTrySpot();
    });
    mainHostEl.appendChild(trySpotLayer);
  }
  if (mainHostEl && !doc.getElementById('try-think-pill')) {
    tryThinkPill = doc.createElement('div');
    tryThinkPill.id = 'try-think-pill';
    tryThinkPill.className = 'try-think-pill';
    tryThinkPill.setAttribute('data-try-think-pill', '1');
    tryThinkPill.setAttribute('role', 'region');
    tryThinkPill.setAttribute('aria-label', 'Think timer');
    tryThinkPill.hidden = true;
    tryThinkReadout = doc.createElement('span');
    tryThinkReadout.className = 'try-think-readout';
    tryThinkReadout.setAttribute('data-try-think-readout', '1');
    tryThinkReadout.setAttribute('role', 'status');
    tryThinkReadout.textContent = 'Think timer';
    tryThinkPill.appendChild(tryThinkReadout);
    [[5, '5s'], [15, '15s'], [30, '30s'], [60, '1m']].forEach(function (pair) {
      var pb = doc.createElement('button');
      pb.type = 'button';
      pb.className = 'btn btn-small';
      pb.setAttribute('data-try-think-preset', String(pair[0]));
      pb.textContent = pair[1];
      pb.addEventListener('click', function () { startTryThink(pair[0]); });
      tryThinkPill.appendChild(pb);
    });
    tryThinkPauseBtn = doc.createElement('button');
    tryThinkPauseBtn.type = 'button';
    tryThinkPauseBtn.className = 'btn btn-small';
    tryThinkPauseBtn.setAttribute('data-try-think-pause', '1');
    tryThinkPauseBtn.textContent = 'Pause';
    tryThinkPauseBtn.disabled = true;
    tryThinkPauseBtn.addEventListener('click', toggleTryThinkPause);
    var tAdd10 = doc.createElement('button');
    tAdd10.type = 'button';
    tAdd10.className = 'btn btn-small';
    tAdd10.setAttribute('data-try-think-add', '10');
    tAdd10.title = 'Add 10 seconds to Think timer';
    tAdd10.textContent = '+10s';
    tAdd10.addEventListener('click', function () { extendTryThink(10); });
    tryThinkPill.appendChild(tAdd10);
    tryThinkPill.appendChild(tryThinkPauseBtn);
    var thinkMinInp = doc.createElement('input');
    thinkMinInp.type = 'number';
    thinkMinInp.min = '0';
    thinkMinInp.max = '60';
    thinkMinInp.step = '1';
    thinkMinInp.className = 'try-timer-inp';
    thinkMinInp.value = '0';
    thinkMinInp.setAttribute('data-try-think-custom-min', '1');
    thinkMinInp.setAttribute('aria-label', 'Think timer minutes');
    var thinkColon = doc.createElement('span');
    thinkColon.setAttribute('aria-hidden', 'true');
    thinkColon.textContent = ':';
    var thinkSecInp = doc.createElement('input');
    thinkSecInp.type = 'number';
    thinkSecInp.min = '0';
    thinkSecInp.max = '59';
    thinkSecInp.step = '1';
    thinkSecInp.className = 'try-timer-inp';
    thinkSecInp.value = '30';
    thinkSecInp.setAttribute('data-try-think-custom-sec', '1');
    thinkSecInp.setAttribute('aria-label', 'Think timer seconds');
    var applyThinkCustom = function () {
      var rawM = Math.floor(Number(thinkMinInp.value));
      var rawS = Math.floor(Number(thinkSecInp.value));
      var m = Number.isFinite(rawM) ? Math.max(0, Math.min(60, rawM)) : 0;
      var s = Number.isFinite(rawS) ? Math.max(0, Math.min(59, rawS)) : 0;
      var nextSec = Math.max(5, Math.min(3600, m * 60 + s));
      thinkMinInp.value = String(Math.floor(nextSec / 60));
      thinkSecInp.value = String(nextSec % 60);
      startTryThink(nextSec);
    };
    var onThinkCustomKey = function (ev) {
      if (ev.key === 'Enter' && !ev.repeat && !ev.ctrlKey && !ev.metaKey && !ev.altKey) {
        ev.preventDefault();
        applyThinkCustom();
      }
    };
    thinkMinInp.addEventListener('keydown', onThinkCustomKey);
    thinkSecInp.addEventListener('keydown', onThinkCustomKey);
    var thinkSetBtn = doc.createElement('button');
    thinkSetBtn.type = 'button';
    thinkSetBtn.className = 'btn btn-small';
    thinkSetBtn.setAttribute('data-try-think-custom-set', '1');
    thinkSetBtn.textContent = 'Set';
    thinkSetBtn.addEventListener('click', applyThinkCustom);
    tryThinkPill.appendChild(thinkMinInp);
    tryThinkPill.appendChild(thinkColon);
    tryThinkPill.appendChild(thinkSecInp);
    tryThinkPill.appendChild(thinkSetBtn);
    var tRing = doc.createElement('button');
    tRing.type = 'button';
    tRing.className = 'btn btn-small';
    tRing.setAttribute('data-try-think-ring', '1');
    tRing.setAttribute('aria-pressed', 'true');
    tRing.title = 'Play gentle ring when timer finishes';
    tRing.textContent = 'Ring: On';
    var tChime = doc.createElement('button');
    tChime.type = 'button';
    tChime.className = 'btn btn-small';
    tChime.setAttribute('data-try-think-chime', '1');
    tChime.setAttribute('aria-pressed', 'true');
    tChime.hidden = true;
    tChime.textContent = 'Chime: On';
    var toggleThinkSound = function () {
      tryThinkRingOn = !tryThinkRingOn;
      tryThinkChimeOn = tryThinkRingOn;
      tRing.setAttribute('aria-pressed', String(tryThinkRingOn));
      tRing.textContent = tryThinkRingOn ? 'Ring: On' : 'Ring: Off';
      tChime.setAttribute('aria-pressed', String(tryThinkChimeOn));
      tChime.textContent = tryThinkChimeOn ? 'Chime: On' : 'Chime: Off';
    };
    tRing.addEventListener('click', toggleThinkSound);
    tChime.addEventListener('click', toggleThinkSound);
    var tRingTest = doc.createElement('button');
    tRingTest.type = 'button';
    tRingTest.className = 'btn btn-small';
    tRingTest.setAttribute('data-try-think-ring-test', '1');
    tRingTest.setAttribute('aria-label', 'Test timer ring');
    tRingTest.textContent = 'Test';
    tRingTest.addEventListener('click', function () {
      playTryTimerRing();
    });
    tryThinkPill.appendChild(tRing);
    tryThinkPill.appendChild(tRingTest);
    tryThinkPill.appendChild(tChime);
    var tClose = doc.createElement('button');
    tClose.type = 'button';
    tClose.className = 'btn btn-small';
    tClose.setAttribute('data-try-think-close', '1');
    tClose.textContent = 'Hide';
    tClose.addEventListener('click', function () { setTryThinkOpen(false); });
    tryThinkPill.appendChild(tClose);
    mainHostEl.appendChild(tryThinkPill);
  }
  if (mainHostEl && !doc.getElementById('try-di-phase-pill')) {
    tryDiPhasePill = doc.createElement('div');
    tryDiPhasePill.id = 'try-di-phase-pill';
    tryDiPhasePill.className = 'try-di-phase-pill';
    tryDiPhasePill.setAttribute('data-try-di-phase-pill', '1');
    tryDiPhasePill.setAttribute('role', 'region');
    tryDiPhasePill.setAttribute('aria-label', 'Direct Instruction phase');
    tryDiPhasePill.hidden = true;
    TRY_DI_PHASES.forEach(function (pair) {
      var pb = doc.createElement('button');
      pb.type = 'button';
      pb.className = 'btn btn-small try-di-phase-btn';
      pb.setAttribute('data-try-di-phase-btn', pair[0]);
      pb.setAttribute('aria-pressed', String(pair[0] === tryDiPhase));
      pb.textContent = pair[1];
      pb.addEventListener('click', function () { setTryDiPhase(pair[0]); });
      tryDiPhaseButtons.push(pb);
      tryDiPhasePill.appendChild(pb);
    });
    var sep = doc.createElement('span');
    sep.className = 'try-di-sep';
    sep.setAttribute('aria-hidden', 'true');
    tryDiPhasePill.appendChild(sep);
    TRY_RESPONSE_CUES.forEach(function (pair) {
      var cb = doc.createElement('button');
      cb.type = 'button';
      cb.className = 'btn btn-small try-di-cue-btn';
      cb.setAttribute('data-try-cue', pair[0]);
      cb.setAttribute('aria-pressed', String(pair[0] === tryResponseCue));
      cb.textContent = pair[1];
      cb.addEventListener('click', function () { setTryResponseCue(pair[0]); });
      tryCueButtons.push(cb);
      tryDiPhasePill.appendChild(cb);
    });
    var sigBtn = doc.createElement('button');
    sigBtn.type = 'button';
    sigBtn.className = 'btn btn-small try-di-cue-btn';
    sigBtn.setAttribute('data-try-signal-btn', '1');
    sigBtn.title = 'Run a 3-2-1 visual choral response countdown (Shift+S)';
    sigBtn.textContent = '3-2-1 Signal';
    sigBtn.addEventListener('click', function () { startTrySignal(); });
    tryDiPhasePill.appendChild(sigBtn);
    tryColdCallBtn = doc.createElement('button');
    tryColdCallBtn.type = 'button';
    tryColdCallBtn.className = 'btn btn-small try-di-cue-btn';
    tryColdCallBtn.setAttribute('data-try-coldcall-btn', '1');
    tryColdCallBtn.setAttribute('data-try-coldcall-size', String(TRY_COLD_CALL_SIZES[tryColdCallSizeIdx]));
    tryColdCallBtn.title = 'Fair no-repeat Cold Call seat picker (Shift+N; Shift+click to change class size 12/18/24/30)';
    tryColdCallBtn.textContent = 'Pick #';
    tryColdCallBtn.addEventListener('click', function (ev) {
      if (ev && ev.shiftKey) cycleTryColdCallSize();
      else pickTryColdCallSeat();
    });
    tryDiPhasePill.appendChild(tryColdCallBtn);
    mainHostEl.appendChild(tryDiPhasePill);
    trySignalBadge = doc.createElement('div');
    trySignalBadge.id = 'try-signal-badge';
    trySignalBadge.className = 'try-signal-badge';
    trySignalBadge.setAttribute('data-try-signal-badge', '1');
    trySignalBadge.setAttribute('role', 'status');
    trySignalBadge.setAttribute('aria-live', 'polite');
    trySignalBadge.hidden = true;
    mainHostEl.appendChild(trySignalBadge);
  }
  var tryNavPill = null;
  var tryNavPrevBtn = null;
  var tryNavCountEl = null;
  var tryNavNextBtn = null;
  function syncTryNavPill() {
    if (!tryNavPill) return;
    var nav = lastBar && !lastBar.hidden && lastBar.nav && typeof lastBar.nav === 'object' ? lastBar.nav : null;
    var show = !!(presenting && !tryBlankOn && nav && Number(nav.total) > 0);
    tryNavPill.hidden = !show;
    if (!show) return;
    var total = Number(nav.total) || 0;
    if (tryNavCountEl) {
      if (nav.finished) tryNavCountEl.textContent = 'Done (' + total + ')';
      else if (nav.started) tryNavCountEl.textContent = ((Number(nav.index) || 0) + 1) + ' / ' + total;
      else tryNavCountEl.textContent = 'Start (' + total + ')';
    }
    if (tryNavPrevBtn) tryNavPrevBtn.disabled = !!(busyBar || !nav.canPrev);
    if (tryNavNextBtn) tryNavNextBtn.disabled = !!(busyBar || !nav.canNext);
  }
  if (mainHostEl && !doc.getElementById('try-nav-pill')) {
    tryNavPill = doc.createElement('nav');
    tryNavPill.id = 'try-nav-pill';
    tryNavPill.className = 'try-nav-pill';
    tryNavPill.setAttribute('data-try-nav-pill', '1');
    tryNavPill.setAttribute('aria-label', 'Slide quick navigation');
    tryNavPill.hidden = true;
    tryNavPrevBtn = doc.createElement('button');
    tryNavPrevBtn.type = 'button';
    tryNavPrevBtn.className = 'btn btn-small try-nav-pill-btn';
    tryNavPrevBtn.setAttribute('data-try-quick-nav', 'prev');
    tryNavPrevBtn.setAttribute('aria-label', 'Previous question');
    tryNavPrevBtn.textContent = '\u2039';
    tryNavPrevBtn.addEventListener('click', function () {
      if (!tryNavPrevBtn.disabled) sendNav('prev', undefined, 'prev');
    });
    tryNavCountEl = doc.createElement('span');
    tryNavCountEl.className = 'try-nav-pill-count';
    tryNavCountEl.setAttribute('data-try-nav-count', '1');
    tryNavNextBtn = doc.createElement('button');
    tryNavNextBtn.type = 'button';
    tryNavNextBtn.className = 'btn btn-small try-nav-pill-btn';
    tryNavNextBtn.setAttribute('data-try-quick-nav', 'next');
    tryNavNextBtn.setAttribute('aria-label', 'Next question');
    tryNavNextBtn.textContent = '\u203a';
    tryNavNextBtn.addEventListener('click', function () {
      if (!tryNavNextBtn.disabled) sendNav('next', undefined, 'next');
    });
    tryNavPill.appendChild(tryNavPrevBtn);
    tryNavPill.appendChild(tryNavCountEl);
    tryNavPill.appendChild(tryNavNextBtn);
    mainHostEl.appendChild(tryNavPill);
  }
  if (mainHostEl && !doc.getElementById('try-draw-layer')) {
    tryDrawSvg = doc.createElementNS(TRY_SVG_NS, 'svg');
    tryDrawSvg.id = 'try-draw-layer';
    tryDrawSvg.setAttribute('class', 'try-draw-layer');
    tryDrawSvg.setAttribute('data-try-draw-layer', '1');
    tryDrawSvg.setAttribute('viewBox', '0 0 1000 600');
    tryDrawSvg.setAttribute('preserveAspectRatio', 'none');
    tryDrawSvg.setAttribute('role', 'img');
    tryDrawSvg.setAttribute('focusable', 'false');
    tryDrawSvg.setAttribute('aria-label', 'Projector ink overlay');
    tryDrawSvg.hidden = true;
    tryDrawBgGroup = doc.createElementNS(TRY_SVG_NS, 'g');
    tryDrawBgGroup.setAttribute('data-try-draw-backdrop', '1');
    tryDrawBgGroup.setAttribute('pointer-events', 'none');
    var bgDefs = doc.createElementNS(TRY_SVG_NS, 'defs');
    var bgPat = doc.createElementNS(TRY_SVG_NS, 'pattern');
    bgPat.setAttribute('id', 'tryBoardDotsPat');
    bgPat.setAttribute('width', '22');
    bgPat.setAttribute('height', '22');
    bgPat.setAttribute('patternUnits', 'userSpaceOnUse');
    var bgDot = doc.createElementNS(TRY_SVG_NS, 'circle');
    bgDot.setAttribute('cx', '11');
    bgDot.setAttribute('cy', '11');
    bgDot.setAttribute('r', '1.4');
    bgDot.setAttribute('fill', '#cbd5e1');
    bgPat.appendChild(bgDot);
    bgDefs.appendChild(bgPat);
    var lnPat = doc.createElementNS(TRY_SVG_NS, 'pattern');
    lnPat.setAttribute('id', 'tryBoardLinesPat');
    lnPat.setAttribute('width', '1000');
    lnPat.setAttribute('height', '60');
    lnPat.setAttribute('patternUnits', 'userSpaceOnUse');
    var lnMid = doc.createElementNS(TRY_SVG_NS, 'line');
    lnMid.setAttribute('x1', '0'); lnMid.setAttribute('y1', '30'); lnMid.setAttribute('x2', '1000'); lnMid.setAttribute('y2', '30');
    lnMid.setAttribute('stroke', '#93c5fd'); lnMid.setAttribute('stroke-width', '1.5'); lnMid.setAttribute('stroke-dasharray', '6 4');
    var lnBase = doc.createElementNS(TRY_SVG_NS, 'line');
    lnBase.setAttribute('x1', '0'); lnBase.setAttribute('y1', '60'); lnBase.setAttribute('x2', '1000'); lnBase.setAttribute('y2', '60');
    lnBase.setAttribute('stroke', '#cbd5e1'); lnBase.setAttribute('stroke-width', '1.5');
    lnPat.appendChild(lnMid);
    lnPat.appendChild(lnBase);
    bgDefs.appendChild(lnPat);
    tryDrawBgRect = doc.createElementNS(TRY_SVG_NS, 'rect');
    tryDrawBgRect.setAttribute('width', '1000');
    tryDrawBgRect.setAttribute('height', '600');
    tryDrawBgRect.setAttribute('fill', 'none');
    tryDrawDotsRect = doc.createElementNS(TRY_SVG_NS, 'rect');
    tryDrawDotsRect.setAttribute('width', '1000');
    tryDrawDotsRect.setAttribute('height', '600');
    tryDrawDotsRect.setAttribute('fill', 'url(#tryBoardDotsPat)');
    tryDrawDotsRect.setAttribute('display', 'none');
    tryDrawLinesRect = doc.createElementNS(TRY_SVG_NS, 'rect');
    tryDrawLinesRect.setAttribute('width', '1000');
    tryDrawLinesRect.setAttribute('height', '600');
    tryDrawLinesRect.setAttribute('fill', 'url(#tryBoardLinesPat)');
    tryDrawLinesRect.setAttribute('display', 'none');
    tryDrawFrayerGroup = doc.createElementNS(TRY_SVG_NS, 'g');
    tryDrawFrayerGroup.setAttribute('data-try-draw-frayer', '1');
    tryDrawFrayerGroup.setAttribute('display', 'none');
    var addFrayerEl = function (tag, attrs, txt) {
      var el = doc.createElementNS(TRY_SVG_NS, tag);
      Object.keys(attrs).forEach(function (k) { el.setAttribute(k, String(attrs[k])); });
      if (txt) el.textContent = txt;
      tryDrawFrayerGroup.appendChild(el);
    };
    addFrayerEl('line', { x1: 500, y1: 0, x2: 500, y2: 600, stroke: '#94a3b8', 'stroke-width': 2.5, 'stroke-dasharray': '8 6' });
    addFrayerEl('line', { x1: 0, y1: 300, x2: 1000, y2: 300, stroke: '#94a3b8', 'stroke-width': 2.5, 'stroke-dasharray': '8 6' });
    addFrayerEl('ellipse', { cx: 500, cy: 300, rx: 115, ry: 46, fill: '#f8fafc', stroke: '#294fc3', 'stroke-width': 3 });
    addFrayerEl('text', { x: 24, y: 36, fill: '#64748b', 'font-size': 20, 'font-weight': 700 }, 'Definition');
    addFrayerEl('text', { x: 524, y: 36, fill: '#64748b', 'font-size': 20, 'font-weight': 700 }, 'Example');
    addFrayerEl('text', { x: 24, y: 334, fill: '#64748b', 'font-size': 20, 'font-weight': 700 }, 'Non-Example');
    addFrayerEl('text', { x: 636, y: 334, fill: '#64748b', 'font-size': 20, 'font-weight': 700 }, 'Sketch / Clue');
    tryDrawPhonemesGroup = doc.createElementNS(TRY_SVG_NS, 'g');
    tryDrawPhonemesGroup.setAttribute('data-try-draw-phonemes', '1');
    tryDrawPhonemesGroup.setAttribute('display', 'none');
    var addLayerEl = function (grp, tag, attrs, txt) {
      var el = doc.createElementNS(TRY_SVG_NS, tag);
      Object.keys(attrs).forEach(function (k) { el.setAttribute(k, String(attrs[k])); });
      if (txt) el.textContent = txt;
      grp.appendChild(el);
    };
    addLayerEl(tryDrawPhonemesGroup, 'text', { x: 40, y: 40, fill: '#64748b', 'font-size': 20, 'font-weight': 700 }, 'Sound Boxes (Elkonin)');
    for (var pbi = 0; pbi < 6; pbi++) {
      var pbx = 40 + pbi * 156;
      addLayerEl(tryDrawPhonemesGroup, 'rect', { x: pbx, y: 60, width: 140, height: 164, rx: 12, fill: 'rgba(41, 79, 195, 0.04)', stroke: '#294fc3', 'stroke-width': 3 });
      addLayerEl(tryDrawPhonemesGroup, 'circle', { cx: pbx + 70, cy: 254, r: 9, fill: 'none', stroke: '#94a3b8', 'stroke-width': 2.5 });
    }
    addLayerEl(tryDrawPhonemesGroup, 'line', { x1: 30, y1: 300, x2: 970, y2: 300, stroke: '#94a3b8', 'stroke-width': 2, 'stroke-dasharray': '8 6' });
    addLayerEl(tryDrawPhonemesGroup, 'text', { x: 40, y: 340, fill: '#64748b', 'font-size': 20, 'font-weight': 700 }, 'Syllables / Word');
    addLayerEl(tryDrawPhonemesGroup, 'line', { x1: 40, y1: 400, x2: 960, y2: 400, stroke: '#93c5fd', 'stroke-width': 2, 'stroke-dasharray': '8 6' });
    addLayerEl(tryDrawPhonemesGroup, 'line', { x1: 40, y1: 448, x2: 960, y2: 448, stroke: '#64748b', 'stroke-width': 2.5 });
    addLayerEl(tryDrawPhonemesGroup, 'line', { x1: 40, y1: 506, x2: 960, y2: 506, stroke: '#93c5fd', 'stroke-width': 2, 'stroke-dasharray': '8 6' });
    addLayerEl(tryDrawPhonemesGroup, 'line', { x1: 40, y1: 554, x2: 960, y2: 554, stroke: '#64748b', 'stroke-width': 2.5 });
    tryDrawMorphemesGroup = doc.createElementNS(TRY_SVG_NS, 'g');
    tryDrawMorphemesGroup.setAttribute('data-try-draw-morphemes', '1');
    tryDrawMorphemesGroup.setAttribute('display', 'none');
    addLayerEl(tryDrawMorphemesGroup, 'text', { x: 40, y: 40, fill: '#64748b', 'font-size': 20, 'font-weight': 700 }, 'Word Parts (Morphology)');
    addLayerEl(tryDrawMorphemesGroup, 'rect', { x: 36, y: 60, width: 268, height: 224, rx: 12, fill: 'rgba(41, 79, 195, 0.04)', stroke: '#94a3b8', 'stroke-width': 2.5 });
    addLayerEl(tryDrawMorphemesGroup, 'rect', { x: 326, y: 60, width: 348, height: 224, rx: 12, fill: 'rgba(41, 79, 195, 0.07)', stroke: '#294fc3', 'stroke-width': 3 });
    addLayerEl(tryDrawMorphemesGroup, 'rect', { x: 696, y: 60, width: 268, height: 224, rx: 12, fill: 'rgba(41, 79, 195, 0.04)', stroke: '#94a3b8', 'stroke-width': 2.5 });
    addLayerEl(tryDrawMorphemesGroup, 'text', { x: 170, y: 96, 'text-anchor': 'middle', fill: '#64748b', 'font-size': 20, 'font-weight': 700 }, 'Prefix');
    addLayerEl(tryDrawMorphemesGroup, 'text', { x: 500, y: 96, 'text-anchor': 'middle', fill: '#294fc3', 'font-size': 20, 'font-weight': 800 }, 'Root / Base');
    addLayerEl(tryDrawMorphemesGroup, 'text', { x: 830, y: 96, 'text-anchor': 'middle', fill: '#64748b', 'font-size': 20, 'font-weight': 700 }, 'Suffix');
    addLayerEl(tryDrawMorphemesGroup, 'text', { x: 315, y: 194, 'text-anchor': 'middle', fill: '#94a3b8', 'font-size': 26, 'font-weight': 800 }, '+');
    addLayerEl(tryDrawMorphemesGroup, 'text', { x: 685, y: 194, 'text-anchor': 'middle', fill: '#94a3b8', 'font-size': 26, 'font-weight': 800 }, '+');
    addLayerEl(tryDrawMorphemesGroup, 'line', { x1: 30, y1: 312, x2: 970, y2: 312, stroke: '#94a3b8', 'stroke-width': 2, 'stroke-dasharray': '8 6' });
    addLayerEl(tryDrawMorphemesGroup, 'text', { x: 40, y: 352, fill: '#64748b', 'font-size': 20, 'font-weight': 700 }, 'Meaning / New Word');
    addLayerEl(tryDrawMorphemesGroup, 'line', { x1: 40, y1: 410, x2: 960, y2: 410, stroke: '#93c5fd', 'stroke-width': 2, 'stroke-dasharray': '8 6' });
    addLayerEl(tryDrawMorphemesGroup, 'line', { x1: 40, y1: 456, x2: 960, y2: 456, stroke: '#64748b', 'stroke-width': 2.5 });
    addLayerEl(tryDrawMorphemesGroup, 'line', { x1: 40, y1: 512, x2: 960, y2: 512, stroke: '#93c5fd', 'stroke-width': 2, 'stroke-dasharray': '8 6' });
    addLayerEl(tryDrawMorphemesGroup, 'line', { x1: 40, y1: 558, x2: 960, y2: 558, stroke: '#64748b', 'stroke-width': 2.5 });
    tryDrawTchartGroup = doc.createElementNS(TRY_SVG_NS, 'g');
    tryDrawTchartGroup.setAttribute('data-try-draw-tchart', '1');
    tryDrawTchartGroup.setAttribute('display', 'none');
    addLayerEl(tryDrawTchartGroup, 'line', { x1: 30, y1: 100, x2: 970, y2: 100, stroke: '#294fc3', 'stroke-width': 3.5 });
    addLayerEl(tryDrawTchartGroup, 'line', { x1: 500, y1: 100, x2: 500, y2: 575, stroke: '#294fc3', 'stroke-width': 3.5 });
    addLayerEl(tryDrawTchartGroup, 'text', { x: 250, y: 80, 'text-anchor': 'middle', fill: '#64748b', 'font-size': 22, 'font-weight': 800 }, 'Column A');
    addLayerEl(tryDrawTchartGroup, 'text', { x: 750, y: 80, 'text-anchor': 'middle', fill: '#64748b', 'font-size': 22, 'font-weight': 800 }, 'Column B');
    [190, 282, 374, 466, 558].forEach(function (ry) {
      addLayerEl(tryDrawTchartGroup, 'line', { x1: 40, y1: ry, x2: 480, y2: ry, stroke: '#cbd5e1', 'stroke-width': 1.5, 'stroke-dasharray': '6 6' });
      addLayerEl(tryDrawTchartGroup, 'line', { x1: 520, y1: ry, x2: 960, y2: ry, stroke: '#cbd5e1', 'stroke-width': 1.5, 'stroke-dasharray': '6 6' });
    });
    tryDrawVennGroup = doc.createElementNS(TRY_SVG_NS, 'g');
    tryDrawVennGroup.setAttribute('data-try-draw-venn', '1');
    tryDrawVennGroup.setAttribute('display', 'none');
    addLayerEl(tryDrawVennGroup, 'circle', { cx: 365, cy: 320, r: 220, fill: 'rgba(41, 79, 195, 0.06)', stroke: '#294fc3', 'stroke-width': 3 });
    addLayerEl(tryDrawVennGroup, 'circle', { cx: 635, cy: 320, r: 220, fill: 'rgba(13, 148, 136, 0.06)', stroke: '#0d9488', 'stroke-width': 3 });
    addLayerEl(tryDrawVennGroup, 'text', { x: 270, y: 74, 'text-anchor': 'middle', fill: '#294fc3', 'font-size': 22, 'font-weight': 800 }, 'Topic A');
    addLayerEl(tryDrawVennGroup, 'text', { x: 500, y: 136, 'text-anchor': 'middle', fill: '#64748b', 'font-size': 20, 'font-weight': 800 }, 'Both');
    addLayerEl(tryDrawVennGroup, 'text', { x: 730, y: 74, 'text-anchor': 'middle', fill: '#0d9488', 'font-size': 22, 'font-weight': 800 }, 'Topic B');
    tryDrawSequenceGroup = doc.createElementNS(TRY_SVG_NS, 'g');
    tryDrawSequenceGroup.setAttribute('data-try-draw-sequence', '1');
    tryDrawSequenceGroup.setAttribute('display', 'none');
    ['1. First', '2. Next', '3. Then', '4. Last'].forEach(function (lbl, idx) {
      var bx = 24 + idx * 244;
      addLayerEl(tryDrawSequenceGroup, 'rect', { x: bx, y: 66, width: 220, height: 298, rx: 12, fill: 'rgba(41, 79, 195, 0.04)', stroke: '#294fc3', 'stroke-width': 2.5 });
      addLayerEl(tryDrawSequenceGroup, 'text', { x: bx + 110, y: 98, 'text-anchor': 'middle', fill: '#294fc3', 'font-size': 20, 'font-weight': 800 }, lbl);
      addLayerEl(tryDrawSequenceGroup, 'line', { x1: bx + 14, y1: 114, x2: bx + 206, y2: 114, stroke: '#cbd5e1', 'stroke-width': 1.5 });
      if (idx < 3) addLayerEl(tryDrawSequenceGroup, 'text', { x: bx + 232, y: 220, 'text-anchor': 'middle', fill: '#64748b', 'font-size': 26, 'font-weight': 800 }, '\u2192');
    });
    addLayerEl(tryDrawSequenceGroup, 'line', { x1: 24, y1: 396, x2: 976, y2: 396, stroke: '#94a3b8', 'stroke-width': 2, 'stroke-dasharray': '8 6' });
    addLayerEl(tryDrawSequenceGroup, 'text', { x: 32, y: 432, fill: '#64748b', 'font-size': 20, 'font-weight': 700 }, 'Main Idea / Summary');
    addLayerEl(tryDrawSequenceGroup, 'line', { x1: 32, y1: 482, x2: 968, y2: 482, stroke: '#93c5fd', 'stroke-width': 2, 'stroke-dasharray': '8 6' });
    addLayerEl(tryDrawSequenceGroup, 'line', { x1: 32, y1: 516, x2: 968, y2: 516, stroke: '#64748b', 'stroke-width': 2.5 });
    addLayerEl(tryDrawSequenceGroup, 'line', { x1: 32, y1: 552, x2: 968, y2: 552, stroke: '#93c5fd', 'stroke-width': 2, 'stroke-dasharray': '8 6' });
    addLayerEl(tryDrawSequenceGroup, 'line', { x1: 32, y1: 580, x2: 968, y2: 580, stroke: '#64748b', 'stroke-width': 2.5 });
    tryDrawBgGroup.appendChild(bgDefs);
    tryDrawBgGroup.appendChild(tryDrawBgRect);
    tryDrawBgGroup.appendChild(tryDrawDotsRect);
    tryDrawBgGroup.appendChild(tryDrawLinesRect);
    tryDrawBgGroup.appendChild(tryDrawFrayerGroup);
    tryDrawBgGroup.appendChild(tryDrawPhonemesGroup);
    tryDrawBgGroup.appendChild(tryDrawMorphemesGroup);
    tryDrawBgGroup.appendChild(tryDrawTchartGroup);
    tryDrawBgGroup.appendChild(tryDrawVennGroup);
    tryDrawBgGroup.appendChild(tryDrawSequenceGroup);
    tryDrawSvg.appendChild(tryDrawBgGroup);
    var tryDrawPt = function (ev) {
      var rect = tryDrawSvg.getBoundingClientRect ? tryDrawSvg.getBoundingClientRect() : { left: 0, top: 0, width: 1000, height: 600 };
      var w = Math.max(1, rect.width || 1000), h = Math.max(1, rect.height || 600);
      return {
        x: Math.max(0, Math.min(1000, Math.round((((Number(ev.clientX) || 0) - (rect.left || 0)) / w) * 1000))),
        y: Math.max(0, Math.min(600, Math.round((((Number(ev.clientY) || 0) - (rect.top || 0)) / h) * 600))),
      };
    };
    tryDrawSvg.addEventListener('pointerdown', function (ev) {
      if (!tryDrawActive) return;
      ev.preventDefault();
      var pt = tryDrawPt(ev);
      if (tryDrawTool === 'erase') {
        removeTryDrawHit(ev.target);
        tryDrawCur = { kind: 'erase' };
        return;
      }
      if (tryDrawTool === 'stamp') {
        var st = TRY_STAMPS[tryStampIdx] || TRY_STAMPS[0];
        var sEl = doc.createElementNS(TRY_SVG_NS, 'text');
        sEl.setAttribute('data-try-draw-stroke', '1');
        sEl.setAttribute('data-try-draw-stamp', st[2]);
        sEl.setAttribute('x', String(pt.x));
        sEl.setAttribute('y', String(pt.y));
        sEl.setAttribute('text-anchor', 'middle');
        sEl.setAttribute('dominant-baseline', 'central');
        sEl.setAttribute('fill', st[1]);
        sEl.setAttribute('font-size', '38');
        sEl.setAttribute('font-weight', '800');
        sEl.textContent = st[0];
        tryDrawSvg.appendChild(sEl);
        tryDrawStrokes.push(sEl);
        tryDrawRedo.length = 0;
        syncTryDraw();
        return;
      }
      if (tryDrawTool === 'text') {
        var oldInp = mainHostEl.querySelector('.try-draw-text-input');
        if (oldInp) oldInp.remove();
        var inp = doc.createElement('input');
        inp.type = 'text';
        inp.className = 'try-draw-text-input';
        inp.setAttribute('data-try-draw-text-input', '1');
        inp.placeholder = 'Type label\u2026';
        inp.style.left = Math.min(72, Math.max(2, (pt.x / 1000) * 100)) + '%';
        inp.style.top = Math.min(82, Math.max(4, (pt.y / 600) * 100)) + '%';
        var commitTxt = function () {
          var val = String(inp.value || '').trim();
          inp.remove();
          if (!val) return;
          var tEl = doc.createElementNS(TRY_SVG_NS, 'text');
          tEl.setAttribute('data-try-draw-stroke', '1');
          tEl.setAttribute('x', String(pt.x));
          tEl.setAttribute('y', String(Math.max(28, pt.y)));
          tEl.setAttribute('fill', tryDrawColor);
          tEl.setAttribute('font-size', '28');
          tEl.setAttribute('font-weight', '700');
          tEl.textContent = val;
          tryDrawSvg.appendChild(tEl);
          tryDrawStrokes.push(tEl);
          tryDrawRedo.length = 0;
          syncTryDraw();
        };
        inp.addEventListener('keydown', function (ke) {
          ke.stopPropagation();
          if (ke.isComposing || ke.keyCode === 229) return;
          if (ke.key === 'Enter') { ke.preventDefault(); commitTxt(); }
          else if (ke.key === 'Escape') { ke.preventDefault(); inp.remove(); }
        });
        inp.addEventListener('blur', commitTxt);
        mainHostEl.appendChild(inp);
        inp.focus();
        return;
      }
      tryDrawRedo.length = 0;
      if (tryDrawTool === 'pen' || tryDrawTool === 'highlighter') {
        var pl = doc.createElementNS(TRY_SVG_NS, 'polyline');
        pl.setAttribute('data-try-draw-stroke', '1');
        pl.setAttribute('fill', 'none');
        pl.setAttribute('stroke', tryDrawTool === 'highlighter' ? '#facc15' : tryDrawColor);
        pl.setAttribute('stroke-width', tryDrawTool === 'highlighter' ? String(Math.round(tryDrawWidth * 4.5)) : String(tryDrawWidth));
        pl.setAttribute('stroke-linecap', 'round');
        pl.setAttribute('stroke-linejoin', 'round');
        if (tryDrawTool === 'highlighter') pl.setAttribute('stroke-opacity', '0.42');
        var pts = pt.x + ',' + pt.y;
        pl.setAttribute('points', pts);
        tryDrawSvg.appendChild(pl);
        tryDrawStrokes.push(pl);
        tryDrawCur = { kind: 'poly', el: pl, pts: pts };
      } else if (tryDrawTool === 'line') {
        var sLn = doc.createElementNS(TRY_SVG_NS, 'line');
        sLn.setAttribute('data-try-draw-stroke', '1');
        sLn.setAttribute('stroke', tryDrawColor);
        sLn.setAttribute('stroke-width', String(tryDrawWidth));
        sLn.setAttribute('stroke-linecap', 'round');
        sLn.setAttribute('x1', String(pt.x)); sLn.setAttribute('y1', String(pt.y));
        sLn.setAttribute('x2', String(pt.x)); sLn.setAttribute('y2', String(pt.y));
        tryDrawSvg.appendChild(sLn);
        tryDrawStrokes.push(sLn);
        tryDrawCur = { kind: 'line', el: sLn, start: pt };
      } else if (tryDrawTool === 'rect') {
        var rc = doc.createElementNS(TRY_SVG_NS, 'rect');
        rc.setAttribute('data-try-draw-stroke', '1');
        rc.setAttribute('fill', 'none');
        rc.setAttribute('stroke', tryDrawColor);
        rc.setAttribute('stroke-width', String(tryDrawWidth));
        rc.setAttribute('rx', '6');
        rc.setAttribute('x', String(pt.x)); rc.setAttribute('y', String(pt.y));
        rc.setAttribute('width', '1'); rc.setAttribute('height', '1');
        tryDrawSvg.appendChild(rc);
        tryDrawStrokes.push(rc);
        tryDrawCur = { kind: 'rect', el: rc, start: pt };
      } else if (tryDrawTool === 'ellipse') {
        var elp = doc.createElementNS(TRY_SVG_NS, 'ellipse');
        elp.setAttribute('data-try-draw-stroke', '1');
        elp.setAttribute('fill', 'none');
        elp.setAttribute('stroke', tryDrawColor);
        elp.setAttribute('stroke-width', String(tryDrawWidth));
        elp.setAttribute('cx', String(pt.x)); elp.setAttribute('cy', String(pt.y));
        elp.setAttribute('rx', '1'); elp.setAttribute('ry', '1');
        tryDrawSvg.appendChild(elp);
        tryDrawStrokes.push(elp);
        tryDrawCur = { kind: 'ellipse', el: elp, start: pt };
      } else if (tryDrawTool === 'arrow') {
        var g = doc.createElementNS(TRY_SVG_NS, 'g');
        g.setAttribute('data-try-draw-stroke', '1');
        var ln = doc.createElementNS(TRY_SVG_NS, 'line');
        ln.setAttribute('stroke', tryDrawColor);
        ln.setAttribute('stroke-width', String(tryDrawWidth));
        ln.setAttribute('stroke-linecap', 'round');
        ln.setAttribute('x1', String(pt.x)); ln.setAttribute('y1', String(pt.y));
        ln.setAttribute('x2', String(pt.x)); ln.setAttribute('y2', String(pt.y));
        var hd = doc.createElementNS(TRY_SVG_NS, 'polygon');
        hd.setAttribute('fill', tryDrawColor);
        hd.setAttribute('points', pt.x + ',' + pt.y);
        g.appendChild(ln); g.appendChild(hd);
        tryDrawSvg.appendChild(g);
        tryDrawStrokes.push(g);
        tryDrawCur = { kind: 'arrow', el: g, ln: ln, hd: hd, start: pt };
      }
      syncTryDraw();
    });
    tryDrawSvg.addEventListener('pointermove', function (ev) {
      if (!tryDrawCur || !tryDrawActive) return;
      if (tryDrawCur.kind === 'erase') { removeTryDrawHit(ev.target); return; }
      var pt = tryDrawPt(ev);
      if (tryDrawCur.kind === 'poly') {
        tryDrawCur.pts += ' ' + pt.x + ',' + pt.y;
        tryDrawCur.el.setAttribute('points', tryDrawCur.pts);
      } else if (tryDrawCur.kind === 'line') {
        tryDrawCur.el.setAttribute('x2', String(pt.x));
        tryDrawCur.el.setAttribute('y2', String(pt.y));
      } else if (tryDrawCur.kind === 'rect') {
        tryDrawCur.el.setAttribute('x', String(Math.min(tryDrawCur.start.x, pt.x)));
        tryDrawCur.el.setAttribute('y', String(Math.min(tryDrawCur.start.y, pt.y)));
        tryDrawCur.el.setAttribute('width', String(Math.max(2, Math.abs(pt.x - tryDrawCur.start.x))));
        tryDrawCur.el.setAttribute('height', String(Math.max(2, Math.abs(pt.y - tryDrawCur.start.y))));
      } else if (tryDrawCur.kind === 'ellipse') {
        tryDrawCur.el.setAttribute('cx', String(Math.round((tryDrawCur.start.x + pt.x) / 2)));
        tryDrawCur.el.setAttribute('cy', String(Math.round((tryDrawCur.start.y + pt.y) / 2)));
        tryDrawCur.el.setAttribute('rx', String(Math.max(2, Math.round(Math.abs(pt.x - tryDrawCur.start.x) / 2))));
        tryDrawCur.el.setAttribute('ry', String(Math.max(2, Math.round(Math.abs(pt.y - tryDrawCur.start.y) / 2))));
      } else if (tryDrawCur.kind === 'arrow') {
        tryDrawCur.ln.setAttribute('x2', String(pt.x));
        tryDrawCur.ln.setAttribute('y2', String(pt.y));
        var ang = Math.atan2(pt.y - tryDrawCur.start.y, pt.x - tryDrawCur.start.x);
        var p1x = Math.round(pt.x - 16 * Math.cos(ang - 0.45)), p1y = Math.round(pt.y - 16 * Math.sin(ang - 0.45));
        var p2x = Math.round(pt.x - 16 * Math.cos(ang + 0.45)), p2y = Math.round(pt.y - 16 * Math.sin(ang + 0.45));
        tryDrawCur.hd.setAttribute('points', pt.x + ',' + pt.y + ' ' + p1x + ',' + p1y + ' ' + p2x + ',' + p2y);
      }
    });
    var endTryDraw = function () { tryDrawCur = null; };
    tryDrawSvg.addEventListener('pointerup', endTryDraw);
    tryDrawSvg.addEventListener('pointercancel', endTryDraw);
    tryDrawSvg.addEventListener('pointerleave', endTryDraw);
    mainHostEl.appendChild(tryDrawSvg);

    tryDrawBar = doc.createElement('div');
    tryDrawBar.id = 'try-draw-bar';
    tryDrawBar.className = 'try-draw-bar';
    tryDrawBar.setAttribute('data-try-draw-bar', '1');
    tryDrawBar.setAttribute('role', 'toolbar');
    tryDrawBar.setAttribute('aria-label', 'Projector ink tools');
    tryDrawBar.hidden = true;
    TRY_DRAW_TOOLS.forEach(function (pair, idx) {
      var tb = doc.createElement('button');
      tb.type = 'button';
      tb.className = 'btn btn-small';
      tb.setAttribute('data-try-draw-tool', pair[0]);
      tb.setAttribute('aria-pressed', String(pair[0] === tryDrawTool));
      tb.title = pair[1] + ' (' + (idx + 1) + ')';
      tb.textContent = pair[1];
      tb.addEventListener('click', function () {
        if (pair[0] === 'stamp' && tryDrawTool === 'stamp') tryStampIdx = (tryStampIdx + 1) % TRY_STAMPS.length;
        tryDrawTool = pair[0];
        syncTryDraw();
      });
      tryDrawToolBtns.push(tb);
      tryDrawBar.appendChild(tb);
    });
    TRY_DRAW_COLORS.forEach(function (pair) {
      var cb = doc.createElement('button');
      cb.type = 'button';
      cb.className = 'btn btn-small try-draw-swatch';
      cb.setAttribute('data-try-draw-color', pair[0]);
      cb.setAttribute('aria-label', pair[1]);
      cb.setAttribute('aria-pressed', String(pair[0] === tryDrawColor));
      var dot = doc.createElement('span');
      dot.className = 'try-draw-swatch-dot';
      dot.style.background = pair[0];
      cb.appendChild(dot);
      cb.addEventListener('click', function () { tryDrawColor = pair[0]; syncTryDraw(); });
      tryDrawColorBtns.push(cb);
      tryDrawBar.appendChild(cb);
    });
    tryDrawSizeBtn = doc.createElement('button');
    tryDrawSizeBtn.type = 'button';
    tryDrawSizeBtn.className = 'btn btn-small';
    tryDrawSizeBtn.setAttribute('data-try-draw-size', '1');
    tryDrawSizeBtn.setAttribute('data-try-draw-width', String(tryDrawWidth));
    tryDrawSizeBtn.setAttribute('aria-label', 'Pen size: Medium');
    tryDrawSizeBtn.title = 'Cycle stroke size (S)';
    tryDrawSizeBtn.textContent = 'M';
    tryDrawSizeBtn.addEventListener('click', cycleTryDrawWidth);
    tryDrawBgBtn = doc.createElement('button');
    tryDrawBgBtn.type = 'button';
    tryDrawBgBtn.className = 'btn btn-small';
    tryDrawBgBtn.setAttribute('data-try-draw-bg', '1');
    tryDrawBgBtn.setAttribute('data-try-draw-bg-mode', 'clear');
    tryDrawBgBtn.setAttribute('aria-pressed', 'false');
    tryDrawBgBtn.title = 'Cycle board template (B / Shift+B; or Shift+click for previous)';
    tryDrawBgBtn.textContent = 'Board: Overlay';
    tryDrawBgBtn.addEventListener('click', function (ev) { cycleTryDrawBg(ev && ev.shiftKey ? -1 : 1); });
    tryDrawBgSelect = doc.createElement('select');
    tryDrawBgSelect.id = 'try-draw-bg-select';
    tryDrawBgSelect.className = 'try-draw-bg-select';
    tryDrawBgSelect.setAttribute('data-try-draw-bg-select', '1');
    tryDrawBgSelect.setAttribute('aria-label', 'Choose board template');
    tryDrawBgSelect.title = 'Jump directly to any board template';
    TRY_DRAW_BGS.forEach(function (pair) {
      var opt = doc.createElement('option');
      opt.value = pair[0];
      opt.textContent = pair[1].replace(/^Board:\s*/, '');
      tryDrawBgSelect.appendChild(opt);
    });
    tryDrawBgSelect.value = 'clear';
    tryDrawBgSelect.addEventListener('change', function () {
      setTryDrawBgById(tryDrawBgSelect.value);
      if (tryDrawBgSelect.blur) tryDrawBgSelect.blur();
    });
    tryDrawUndoBtn = doc.createElement('button');
    tryDrawUndoBtn.type = 'button';
    tryDrawUndoBtn.className = 'btn btn-small';
    tryDrawUndoBtn.setAttribute('data-try-draw-undo', '1');
    tryDrawUndoBtn.title = 'Undo (Ctrl+Z)';
    tryDrawUndoBtn.textContent = 'Undo';
    tryDrawUndoBtn.disabled = true;
    tryDrawUndoBtn.addEventListener('click', undoTryDraw);
    tryDrawRedoBtn = doc.createElement('button');
    tryDrawRedoBtn.type = 'button';
    tryDrawRedoBtn.className = 'btn btn-small';
    tryDrawRedoBtn.setAttribute('data-try-draw-redo', '1');
    tryDrawRedoBtn.title = 'Redo (Ctrl+Y)';
    tryDrawRedoBtn.textContent = 'Redo';
    tryDrawRedoBtn.disabled = true;
    tryDrawRedoBtn.addEventListener('click', redoTryDraw);
    tryDrawClearBtn = doc.createElement('button');
    tryDrawClearBtn.type = 'button';
    tryDrawClearBtn.className = 'btn btn-small';
    tryDrawClearBtn.setAttribute('data-try-draw-clear', '1');
    tryDrawClearBtn.title = 'Clear ink (press Ctrl+Y or Redo to restore)';
    tryDrawClearBtn.textContent = 'Clear';
    tryDrawClearBtn.disabled = true;
    tryDrawClearBtn.addEventListener('click', function () { clearTryDrawInk(false); });
    tryDrawSaveBtn = doc.createElement('button');
    tryDrawSaveBtn.type = 'button';
    tryDrawSaveBtn.className = 'btn btn-small';
    tryDrawSaveBtn.setAttribute('data-try-draw-save', '1');
    tryDrawSaveBtn.title = 'Download ink overlay as SVG';
    tryDrawSaveBtn.textContent = 'Save SVG';
    tryDrawSaveBtn.disabled = true;
    tryDrawSaveBtn.addEventListener('click', saveTryDrawSvg);
    tryDrawSavePngBtn = doc.createElement('button');
    tryDrawSavePngBtn.type = 'button';
    tryDrawSavePngBtn.className = 'btn btn-small';
    tryDrawSavePngBtn.setAttribute('data-try-draw-save-png', '1');
    tryDrawSavePngBtn.title = 'Download ink overlay as PNG image';
    tryDrawSavePngBtn.textContent = 'Save PNG';
    tryDrawSavePngBtn.disabled = true;
    tryDrawSavePngBtn.addEventListener('click', saveTryDrawPng);
    var tdDone = doc.createElement('button');
    tdDone.type = 'button';
    tdDone.className = 'btn btn-small btn-primary';
    tdDone.setAttribute('data-try-draw-done', '1');
    tdDone.textContent = 'Done';
    tdDone.addEventListener('click', function () { setTryDrawActive(false); });
    tryDrawScopeBtn = doc.createElement('button');
    tryDrawScopeBtn.type = 'button';
    tryDrawScopeBtn.className = 'btn btn-small';
    tryDrawScopeBtn.setAttribute('data-try-draw-scope', '1');
    tryDrawScopeBtn.setAttribute('data-try-draw-scope-mode', 'shared');
    tryDrawScopeBtn.setAttribute('aria-pressed', 'false');
    tryDrawScopeBtn.title = 'Switch between Shared ink across all slides and independent Per-Slide ink';
    tryDrawScopeBtn.textContent = 'Shared';
    tryDrawScopeBtn.addEventListener('click', function () { toggleTryDrawScope(); });
    tryDrawBar.appendChild(tryDrawSizeBtn);
    tryDrawBar.appendChild(tryDrawScopeBtn);
    tryDrawBar.appendChild(tryDrawBgBtn);
    tryDrawBar.appendChild(tryDrawBgSelect);
    tryDrawBar.appendChild(tryDrawUndoBtn);
    tryDrawBar.appendChild(tryDrawRedoBtn);
    tryDrawBar.appendChild(tryDrawClearBtn);
    tryDrawBar.appendChild(tryDrawSaveBtn);
    tryDrawBar.appendChild(tryDrawSavePngBtn);
    tryDrawBar.appendChild(tdDone);
    mainHostEl.appendChild(tryDrawBar);
  }
  if (mainHostEl && !doc.getElementById('try-pointer-layer')) {
    tryPointerLayer = doc.createElement('div');
    tryPointerLayer.id = 'try-pointer-layer';
    tryPointerLayer.className = 'try-pointer-layer';
    tryPointerLayer.setAttribute('data-try-pointer-layer', '1');
    tryPointerLayer.setAttribute('aria-hidden', 'true');
    tryPointerLayer.hidden = true;
    tryPointerDot = doc.createElement('div');
    tryPointerDot.id = 'try-pointer-dot';
    tryPointerDot.className = 'try-laser-dot';
    tryPointerDot.setAttribute('data-try-pointer-dot', '1');
    tryPointerDot.setAttribute('aria-hidden', 'true');
    tryPointerDot.hidden = true;
    tryPointerLayer.appendChild(tryPointerDot);
    tryPointerLayer.addEventListener('pointermove', function (ev) {
      if (!tryPointerOn || !presenting || tryBlankOn || tryDrawActive) return;
      var rect = tryPointerLayer.getBoundingClientRect ? tryPointerLayer.getBoundingClientRect() : { left: 0, top: 0 };
      tryPointerDot.hidden = false;
      tryPointerDot.style.left = Math.max(0, Math.round((Number(ev.clientX) || 0) - (rect.left || 0))) + 'px';
      tryPointerDot.style.top = Math.max(0, Math.round((Number(ev.clientY) || 0) - (rect.top || 0))) + 'px';
    });
    tryPointerLayer.addEventListener('pointerleave', function () {
      if (tryPointerDot) tryPointerDot.hidden = true;
    });
    mainHostEl.appendChild(tryPointerLayer);
  }
  if (mainHostEl && !doc.getElementById('try-dock')) {
    tryDock = doc.createElement('div');
    tryDock.id = 'try-dock';
    tryDock.className = 'try-dock';
    tryDock.setAttribute('data-try-dock', '1');
    tryDock.setAttribute('role', 'toolbar');
    tryDock.setAttribute('aria-label', 'Quick projector controls');
    tryDock.hidden = true;
    var mkDockBtn = function (id, label, ariaLabel, hint, onClick) {
      var b = doc.createElement('button');
      b.type = 'button';
      b.className = 'btn btn-small try-dock-btn';
      b.setAttribute('data-try-dock-btn', id);
      if (ariaLabel) b.setAttribute('aria-label', ariaLabel);
      b.title = hint;
      b.textContent = label;
      b.addEventListener('click', onClick);
      tryDock.appendChild(b);
      return b;
    };
    tryClockBtn = mkDockBtn('clock', '\u23f1 0:00', 'Elapsed lesson clock', 'Elapsed lesson clock — click to pause/resume, Shift+click to reset', function (ev) {
      if (ev && ev.shiftKey) { tryClockSec = 0; tryClockRunning = true; }
      else tryClockRunning = !tryClockRunning;
      syncTryClock();
    });
    tryClockBtn.id = 'try-clock';
    tryClockBtn.setAttribute('data-try-clock', '1');
    tryClockBtn.setAttribute('aria-pressed', 'true');
    tryDockDiBtn = mkDockBtn('di', 'DI', 'Direct Instruction bar', 'Direct Instruction: I Do / We Do / You Do, 3-2-1 Signal & Pick # (I)', function () { setTryDiPhaseOpen(!tryDiPhaseOn); });
    tryDockDiBtn.setAttribute('aria-pressed', 'false');
    tryDockDrawBtn = mkDockBtn('draw', 'Draw', 'Draw over slide', 'Draw / whiteboard (K)', function () { setTryDrawActive(!tryDrawActive); });
    tryDockDrawBtn.setAttribute('aria-pressed', 'false');
    tryDockPtrBtn = mkDockBtn('pointer', 'Pointer', 'Laser pointer', 'Laser pointer (P)', function () { setTryPointer(!tryPointerOn); });
    tryDockPtrBtn.setAttribute('aria-pressed', 'false');
    mkDockBtn('pause', 'Pause', 'Pause screen', 'Pause screen curtain (.)', function () { setTryBlank(!tryBlankOn); });
    tryDockKeysBtn = mkDockBtn('keys', '?', 'Present mode shortcuts', 'Keyboard shortcuts (?)', function () { setTryShortcuts(!tryShortcutsOpen); });
    tryDockKeysBtn.setAttribute('aria-pressed', 'false');
    tryDockResetBtn = mkDockBtn('reset', 'Reset', 'Clear all projector overlays and ink', 'Turn off all active overlays & clear ink', resetTryOverlays);
    tryDockResetBtn.hidden = true;
    mainHostEl.appendChild(tryDock);
  }
  var tryShortcutsOpen = false;
  var tryShortcutsOverlay = null;
  function setTryShortcuts(on) {
    tryShortcutsOpen = !!(presenting && on);
    if (tryShortcutsOverlay) tryShortcutsOverlay.hidden = !tryShortcutsOpen;
    if (tryShortcutsOpen && tryShortcutsOverlay) {
      var cb = tryShortcutsOverlay.querySelector('[data-try-shortcuts-close="1"]');
      if (cb && cb.focus) cb.focus();
    }
    syncTryDock();
  }
  if (mainHostEl && !doc.getElementById('try-shortcuts-overlay')) {
    tryShortcutsOverlay = doc.createElement('div');
    tryShortcutsOverlay.id = 'try-shortcuts-overlay';
    tryShortcutsOverlay.className = 'try-shortcuts-overlay';
    tryShortcutsOverlay.setAttribute('data-try-shortcuts', '1');
    tryShortcutsOverlay.setAttribute('role', 'region');
    tryShortcutsOverlay.setAttribute('aria-label', 'Present mode keyboard shortcuts');
    tryShortcutsOverlay.hidden = true;
    var scBox = doc.createElement('div');
    scBox.className = 'try-shortcuts-card';
    var scHead = doc.createElement('div');
    scHead.className = 'try-shortcuts-head';
    var scTitle = doc.createElement('h2');
    scTitle.textContent = 'Present mode shortcuts';
    var scClose = doc.createElement('button');
    scClose.type = 'button';
    scClose.className = 'btn btn-small';
    scClose.setAttribute('data-try-shortcuts-close', '1');
    scClose.textContent = 'Close';
    scClose.addEventListener('click', function () { setTryShortcuts(false); });
    scHead.appendChild(scTitle);
    scHead.appendChild(scClose);
    var scList = doc.createElement('ul');
    scList.className = 'try-shortcuts-list';
    [
      ['.', 'Pause / resume screen curtain'],
      ['K', 'Draw / annotate over slide'],
      ['1\u20139 / S / C / B', 'Ink tool / stroke size / color / board backdrop (while drawing)'],
      ['Ctrl+Z / Ctrl+Y', 'Undo / redo ink (while drawing)'],
      ['P / U / O', 'Toggle laser pointer / reading guide / reveal shade'],
      ['Q / [ ]', 'Spotlight focus circle / shrink or grow spotlight'],
      ['I / Shift+I', 'Direct Instruction phase (I Do / We Do / You Do)'],
      ['Shift+S / Shift+N', 'Run 3-2-1 choral signal / Cold Call seat #'],
      ['W', 'Toggle Think / wait-time timer'],
      ['?', 'Show or hide these shortcuts'],
      ['Esc', 'Close overlay / resume / exit Present'],
    ].forEach(function (row) {
      var li = doc.createElement('li');
      var sp = doc.createElement('span');
      sp.textContent = row[1];
      var kb = doc.createElement('kbd');
      kb.textContent = row[0];
      li.appendChild(sp);
      li.appendChild(kb);
      scList.appendChild(li);
    });
    scBox.appendChild(scHead);
    scBox.appendChild(scList);
    tryShortcutsOverlay.appendChild(scBox);
    tryShortcutsOverlay.addEventListener('click', function (ev) { if (ev.target === tryShortcutsOverlay) setTryShortcuts(false); });
    mainHostEl.appendChild(tryShortcutsOverlay);
  }
  function fullNow() { return doc.fullscreenElement || doc.webkitFullscreenElement || null; }
  function setOpen(open) {
    doc.body.classList.toggle('try-open', !!open);
    tab.setAttribute('aria-expanded', String(!!open));
  }
  function setPresent(on, startInTab) {
    if (!!on === presenting) return;
    presenting = !!on;
    doc.body.classList.toggle('try-present', presenting);
    doc.body.classList.toggle('try-dim-stage', presenting && tryDimStage);
    doc.body.setAttribute('data-try-motion', tryMotionOn ? 'on' : 'off');
    doc.body.classList.remove('try-no-full');
    presentBtn.setAttribute('aria-pressed', String(presenting));
    presentBtn.textContent = presenting ? 'Exit present' : 'Present';
    if (tryDimBtn) tryDimBtn.hidden = !presenting;
    if (tryMotionBtn) tryMotionBtn.hidden = !presenting;
    if (tryTransSelect) { tryTransSelect.hidden = !presenting; tryTransSelect.disabled = !tryMotionOn; }
    if (tryGuideBtn) tryGuideBtn.hidden = !presenting;
    if (tryShadeBtn) tryShadeBtn.hidden = !presenting;
    if (trySpotBtn) trySpotBtn.hidden = !presenting;
    if (tryDrawBtn) tryDrawBtn.hidden = !presenting;
    if (tryPointerBtn) tryPointerBtn.hidden = !presenting;
    if (tryDiPhaseBtn) tryDiPhaseBtn.hidden = !presenting;
    if (tryThinkBtn) tryThinkBtn.hidden = !presenting;
    if (tryZoomBtn) tryZoomBtn.hidden = !presenting;
    if (tryToolsWrap) tryToolsWrap.hidden = !presenting;
    if (tryBlankBtn) tryBlankBtn.hidden = !presenting;
    if (!presenting) { setTryToolsOpen(false); stopTryClock(); stopTrySignal(); tryClockSec = 0; tryClockRunning = true; syncTryClock(); tryDrawPerSlide = false; tryDrawActiveSlot = '__shared__'; setTryDrawActive(false); clearTryDrawInk(true); setTryPointer(false); setTrySpot(false); setTryShortcuts(false); setTryBlank(false); setTryGuide(false); setTryShade(false); setTryDiPhaseOpen(false); setTryThinkOpen(false); setTryZoom(100); syncTryNavPill(); syncTryDock(); syncTryToolsSummary(); }
    else { doc.body.setAttribute('data-try-trans', tryTransStyle); startTryClock(); syncTryGuide(); syncTryShade(); syncTrySpot(); syncTryDiPhase(); syncTryThink(); syncTryNavPill(); syncTryDraw(); syncTryPointer(); syncTryDock(); syncTryToolsSummary(); }
    setPreviewStateCue(presenting ? 'presenting' : 'ready');
    announce(presenting ? 'Presentation mode turned on.' : 'Presentation mode turned off.');
    tryDrawActiveRef = function () { return !!tryDrawActive; };
    tab.hidden = !presenting;
    setOpen(false);
    if (presenting) pulseTryFrameTransition('next');
    if (presenting && !hideAnswers) { hideAnswers = true; answersByPresent = true; if (lastBar) renderBar(lastBar); renderDiDrawer(); }
    if (!presenting && answersByPresent) { hideAnswers = false; answersByPresent = false; if (lastBar) renderBar(lastBar); renderDiDrawer(); }
    var root = doc.documentElement;
    if (presenting) {
      var ask = root.requestFullscreen || root.webkitRequestFullscreen;
      var onDeclined = function () {
        wentFull = false;
        if (!presenting) return;
        doc.body.classList.add('try-no-full');
        tab.hidden = false;
        tab.setAttribute('aria-label', 'Top bar (press Escape to exit)');
        try { tab.focus(); } catch (_) {}
      };
      if (!startInTab && ask && !fullNow()) {
        wentFull = true;
        try {
          var asked = ask.call(root);
          if (asked && typeof asked.catch === 'function') asked.catch(onDeclined);
          if (frame) frame.focus();
        } catch (_) { onDeclined(); }
      } else {
        wentFull = false;
        doc.body.classList.add('try-no-full');
        tab.setAttribute('aria-label', 'Top bar (press Escape to exit)');
        if (frame) frame.focus();
      }
    } else {
      tab.setAttribute('aria-label', 'Top bar');
      var leave = doc.exitFullscreen || doc.webkitExitFullscreen;
      if (wentFull && fullNow() && leave) { try { leave.call(doc); } catch (_) {} }
      wentFull = false;
    }
  }
  if (presentBtn && tab) {
    presentBtn.addEventListener('click', function () { setPresent(!presenting); });
    tab.addEventListener('click', function () { setOpen(!doc.body.classList.contains('try-open')); });
    var onEscape = function (event) {
      if (!presenting || !event || event.isComposing || event.keyCode === 229) return;
      var tgt = event.target;
      var inField = !!(tgt && (tgt.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(tgt.tagName)));
      if (tryDrawActive && !tryBlankOn && !tryShortcutsOpen && !inField && (event.ctrlKey || event.metaKey) && !event.altKey) {
        var modKey = typeof event.key === 'string' ? event.key.toLowerCase() : '';
        if (modKey === 'z' && !event.shiftKey) { event.preventDefault(); undoTryDraw(); return; }
        if ((modKey === 'z' && event.shiftKey) || modKey === 'y') { event.preventDefault(); redoTryDraw(); return; }
      }
      if (tryDrawActive && !tryBlankOn && !tryShortcutsOpen && !inField && !event.ctrlKey && !event.metaKey && !event.altKey) {
        if (/^[1-9]$/.test(event.key)) {
          var drawToolPair = TRY_DRAW_TOOLS[Number(event.key) - 1];
          if (drawToolPair) {
            event.preventDefault();
            if (drawToolPair[0] === 'stamp' && tryDrawTool === 'stamp') tryStampIdx = (tryStampIdx + 1) % TRY_STAMPS.length;
            tryDrawTool = drawToolPair[0];
            syncTryDraw();
            return;
          }
        }
        if (event.key === 's' || event.key === 'S') {
          event.preventDefault();
          cycleTryDrawWidth();
          return;
        }
        if (event.key === 'c' || event.key === 'C') {
          event.preventDefault();
          cycleTryDrawColor(event.shiftKey ? -1 : 1);
          return;
        }
        if (event.key === 'b' || event.key === 'B') {
          event.preventDefault();
          cycleTryDrawBg(event.shiftKey ? -1 : 1);
          return;
        }
      }
      if (event.key === '.' && !inField && !event.ctrlKey && !event.metaKey && !event.altKey) {
        event.preventDefault();
        if (tryShortcutsOpen) setTryShortcuts(false);
        setTryBlank(!tryBlankOn);
        return;
      }
      if (event.key === '?' && !tryBlankOn && !inField && !event.ctrlKey && !event.metaKey && !event.altKey) {
        event.preventDefault();
        if (tryDrawActive) setTryDrawActive(false);
        setTryShortcuts(!tryShortcutsOpen);
        return;
      }
      if ((event.key === 'k' || event.key === 'K') && !tryBlankOn && !tryShortcutsOpen && !inField && !event.ctrlKey && !event.metaKey && !event.altKey) {
        event.preventDefault();
        setTryDrawActive(!tryDrawActive);
        return;
      }
      if ((event.key === 'p' || event.key === 'P') && !tryBlankOn && !tryShortcutsOpen && !inField && !event.ctrlKey && !event.metaKey && !event.altKey) {
        event.preventDefault();
        setTryPointer(!tryPointerOn);
        return;
      }
      if ((event.key === 'u' || event.key === 'U') && !tryBlankOn && !tryShortcutsOpen && !inField && !event.ctrlKey && !event.metaKey && !event.altKey) {
        event.preventDefault();
        setTryGuide(!tryGuideOn);
        return;
      }
      if ((event.key === 'o' || event.key === 'O') && !tryBlankOn && !tryShortcutsOpen && !inField && !event.ctrlKey && !event.metaKey && !event.altKey) {
        event.preventDefault();
        setTryShade(!tryShadeOn);
        return;
      }
      if ((event.key === 'q' || event.key === 'Q') && !tryBlankOn && !tryShortcutsOpen && !inField && !event.ctrlKey && !event.metaKey && !event.altKey) {
        event.preventDefault();
        setTrySpot(!trySpotOn);
        return;
      }
      if (trySpotOn && (event.key === '[' || event.key === ']') && !tryBlankOn && !tryShortcutsOpen && !inField && !event.ctrlKey && !event.metaKey && !event.altKey) {
        event.preventDefault();
        stepTrySpotRadius(event.key === ']' ? 1 : -1);
        return;
      }
      if ((event.key === 'w' || event.key === 'W') && !tryBlankOn && !tryShortcutsOpen && !inField && !event.ctrlKey && !event.metaKey && !event.altKey) {
        event.preventDefault();
        setTryThinkOpen(!tryThinkOpen);
        return;
      }
      if ((event.key === 'i' || event.key === 'I') && !tryBlankOn && !tryShortcutsOpen && !inField && !event.ctrlKey && !event.metaKey && !event.altKey) {
        event.preventDefault();
        if (event.shiftKey) stepTryDiPhase();
        else setTryDiPhaseOpen(!tryDiPhaseOn);
        return;
      }
      if (!tryDrawActive && (event.key === 's' || event.key === 'S') && event.shiftKey && !tryBlankOn && !tryShortcutsOpen && !inField && !event.ctrlKey && !event.metaKey && !event.altKey) {
        event.preventDefault();
        startTrySignal();
        return;
      }
      if (!tryDrawActive && (event.key === 'n' || event.key === 'N') && event.shiftKey && !tryBlankOn && !tryShortcutsOpen && !inField && !event.ctrlKey && !event.metaKey && !event.altKey) {
        event.preventDefault();
        pickTryColdCallSeat();
        return;
      }
      if (event.key !== 'Escape') return;
      if (tryToolsOpen) {
        event.preventDefault();
        setTryToolsOpen(false);
        if (tryToolsBtn) tryToolsBtn.focus();
        return;
      }
      if (tryDrawActive) {
        event.preventDefault();
        setTryDrawActive(false);
        return;
      }
      if (tryPointerOn) {
        event.preventDefault();
        setTryPointer(false);
        return;
      }
      if (trySpotOn) {
        event.preventDefault();
        setTrySpot(false);
        return;
      }
      if (tryShortcutsOpen) {
        event.preventDefault();
        setTryShortcuts(false);
        return;
      }
      if (tryBlankOn) {
        event.preventDefault();
        setTryBlank(false);
        if (tryBlankBtn) tryBlankBtn.focus();
        return;
      }
      if (diOpen) {
        event.preventDefault();
        diOpen = false;
        renderDiDrawer();
        if (diToggleBtn && !diToggleBtn.hidden) { try { diToggleBtn.focus(); } catch (_) {} }
        return;
      }
      if (tryThinkOpen) {
        event.preventDefault();
        setTryThinkOpen(false);
        if (tryThinkBtn && !tryThinkBtn.hidden) { try { tryThinkBtn.focus(); } catch (_) {} }
        return;
      }
      if (tryDiPhaseOn) {
        event.preventDefault();
        setTryDiPhaseOpen(false);
        if (tryDiPhaseBtn && !tryDiPhaseBtn.hidden) { try { tryDiPhaseBtn.focus(); } catch (_) {} }
        return;
      }
      if (tryShadeOn) {
        event.preventDefault();
        setTryShade(false);
        if (tryShadeBtn && !tryShadeBtn.hidden) { try { tryShadeBtn.focus(); } catch (_) {} }
        return;
      }
      if (tryGuideOn) {
        event.preventDefault();
        setTryGuide(false);
        if (tryGuideBtn && !tryGuideBtn.hidden) { try { tryGuideBtn.focus(); } catch (_) {} }
        return;
      }
      setPresent(false);
      presentBtn.focus();
    };
    window.addEventListener('keydown', onEscape);
    var onFull = function () { if (presenting && wentFull && !fullNow()) setPresent(false); };
    doc.addEventListener('fullscreenchange', onFull);
    doc.addEventListener('webkitfullscreenchange', onFull);
  }

  function wireChannel() {
    if (typeof window.BroadcastChannel !== 'function') return;
    try { channel = new window.BroadcastChannel(CHANNEL); } catch (_) { channel = null; }
    if (!channel) return;
    if (typeof channel.unref === 'function') channel.unref();
    channel.onmessage = function (event) {
      var msg = event && event.data;
      if (!msg || typeof msg !== 'object' || msg.id !== address) return;
      if (msg.type === 'preview-bar') { renderBar(msg.bar || msg); return; }
      if (msg.type === 'preview-reload') {
        if (typeof msg.html !== 'string' || msg.html.length > MAX_HTML_CHARS || !/^<!doctype html>/i.test(msg.html) || msg.html.indexOf('id="packet-manifest"') < 0) return;
        if (!canDisplay(msg.html)) return;
        clearBusyTimer();
        navAnnounced = false;
        diDeck = extractDiDeck(msg.html);
        diMarks = Object.create(null);
        renderDiDrawer();
        if (msg.snapshot && typeof msg.snapshot === 'object' && !Array.isArray(msg.snapshot)) {
          var nextSnap = Object.create(null);
          var snapKeys = Object.keys(msg.snapshot);
          var kept = 0;
          for (var si = 0; si < snapKeys.length && kept < MAX_SNAP_KEYS; si++) {
            var sk = snapKeys[si];
            if (!isSafeSnapKey(sk)) continue;
            var sv = msg.snapshot[sk];
            if (typeof sv === 'string' && sv.length <= MAX_SNAP_VALUE) { nextSnap[sk] = sv; kept++; }
          }
          snapItems = nextSnap;
        } else {
          snapItems = Object.create(null);
        }
        showHtml(msg.html);
        if (msg.bar) renderBar(msg.bar);
        return;
      }
      if (msg.type === 'preview-stop') { renderBar({ hidden: true }); }
    };
    postChannel({ type: 'preview-hello', id: address });
  }

  var fetchCtrl = typeof window.AbortController === 'function' ? new window.AbortController() : null;
  var fetchTimer = fetchCtrl ? setTimeout(function () { try { fetchCtrl.abort(); } catch (_) {} }, 15000) : null;
  var clearFetchTimer = function () { if (fetchTimer !== null) { clearTimeout(fetchTimer); fetchTimer = null; } };
  window.fetch(address, fetchCtrl ? { signal: fetchCtrl.signal } : undefined).then(function (reply) {
    if (closed) throw new Error('closed');
    if (!reply || !reply.ok) throw new Error('gone');
    var cl = Number(reply.headers && typeof reply.headers.get === 'function' ? reply.headers.get('content-length') : NaN);
    if (isFinite(cl) && cl > MAX_HTML_CHARS) throw new Error('too big');
    return reply.text();
  }).then(function (html) {
    clearFetchTimer();
    if (closed) return;
    if (typeof html !== 'string' || html.length > MAX_HTML_CHARS || !/^<!doctype html>/i.test(html) || html.indexOf('id="packet-manifest"') < 0) throw new Error('not a file from a maker');
    if (!canDisplay(html)) return;
    var mainEl = doc.getElementById('try-main');
    if (!mainEl) throw new Error('missing host');
    frame = doc.createElement('iframe');
    frame.className = 'try-frame';
    frame.title = 'The file a student gets';
    frame.setAttribute('sandbox', 'allow-scripts allow-downloads');
    showHtml(html);
    diDeck = extractDiDeck(html);
    diIndex = 0;
    diMarks = Object.create(null);
    renderDiDrawer();
    var waitEl = doc.getElementById('try-wait');
    if (waitEl) waitEl.hidden = true;
    frame.setAttribute('data-cvd-cue', 'ready');
    setPreviewStateCue('ready');
    announce('Preview ready.');
    mainEl.appendChild(frame);
    if (presentBtn) presentBtn.hidden = false;
    // A new tab has no fullscreen gesture. The teacher can opt in from its menu.
    if (classView && presentBtn && tab) setPresent(true, true);
    wireChannel();
  }).catch(function () {
    clearFetchTimer();
    if (!closed) fail();
  });
})();
