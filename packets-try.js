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
  var fail = function () {
    clearBusyTimer();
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
    if (probEl) probEl.hidden = false;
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
      var manifest = block && JSON.parse(block[1]);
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
  var tryTimerSec = 300;
  var tryTimerRunning = false;
  var tryTimerHandle = 0;
  function formatTryTimer(sec) {
    var s = Math.max(0, Math.floor(Number(sec) || 0));
    var m = Math.floor(s / 60);
    var rem = s % 60;
    return m + ':' + (rem < 10 ? '0' : '') + rem;
  }
  function stopTryTimer() {
    if (tryTimerHandle) { try { clearInterval(tryTimerHandle); } catch (_) {} tryTimerHandle = 0; }
    tryTimerRunning = false;
  }
  function updateTryTimerDisplay() {
    if (!diDrawer) return;
    var r = diDrawer.querySelector('[data-try-di-timer-readout="1"]');
    var b = diDrawer.querySelector('[data-try-di-timer-toggle="1"]');
    if (r) r.textContent = tryTimerSec === 0 ? '0:00 (time)' : formatTryTimer(tryTimerSec);
    if (b) {
      b.textContent = tryTimerRunning ? 'Pause' : '5m timer';
      b.setAttribute('aria-pressed', String(tryTimerRunning));
    }
  }
  function toggleTryTimer() {
    if (tryTimerRunning) {
      stopTryTimer();
      updateTryTimerDisplay();
      return;
    }
    if (tryTimerSec <= 0) tryTimerSec = 300;
    tryTimerRunning = true;
    updateTryTimerDisplay();
    tryTimerHandle = setInterval(function () {
      if (!tryTimerRunning) return;
      if (tryTimerSec > 0) {
        tryTimerSec -= 1;
        updateTryTimerDisplay();
        if (tryTimerSec === 0) { stopTryTimer(); updateTryTimerDisplay(); }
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
    life_signs: 'Point to the key icon and bold text on the sign, name what action it asks for, then test one real scenario.',
    aac_board: 'Model the target core word on the board while speaking naturally, pause 5 seconds, and honor any communication attempt.',
    sel_first_then: 'Point to First, keep the step concrete and short, then preview Then as the motivating next step.',
    sel_task_chunks: 'Focus on the single highlighted step only; celebrate finishing that chunk before revealing the next step.',
    sel_calm_cards: 'Model one slow breath or grounding move calmly without lecturing, then let the student pick their preferred tool.',
    maze_reading: 'Re-read the words directly before and after the blank; test whether each choice fits both grammar and meaning.',
    concept_sort: 'State the category rule aloud first, then verify whether the card detail matches that rule.',
    sequence_order: 'Lock the first and last anchor steps in place, then verify cause-and-effect transition words in between.',
    tiered_writing: 'Say the complete sentence aloud using the stem first, count the words together, then write one phrase at a time.',
    choice_board: 'Name the task goal and success step aloud, model one brief starter together, then let the student begin.',
    symbol_runner: 'Model the crisp sound or value immediately (no guessing), echo together, then fold back after 2 known items.',
    vocab_meaning: 'Say the word, give a plain definition + example sentence, contrast a non-example, then ask the student to use it.',
    vocab_word: 'Read the meaning aloud, point to the clue words, say the target word together, then revisit it later.',
    vocab_blank: 'Read the full sentence with the blank aloud, name what kind of word fits, then test the choice in context.',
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
    timerPill.className = 'try-di-tally';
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
    timerBtn.textContent = tryTimerRunning ? 'Pause' : '5m timer';
    timerBtn.addEventListener('click', toggleTryTimer);
    timerPill.appendChild(timerOut);
    timerPill.appendChild(timerBtn);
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
        if (window.navigator && window.navigator.clipboard && typeof window.navigator.clipboard.writeText === 'function') {
          window.navigator.clipboard.writeText(summaryText).then(function () {
            copyBtn.textContent = 'Tally copied';
          }, function () {
            copyBtn.textContent = 'Copy unavailable';
          });
        } else {
          copyBtn.textContent = 'Tally ready';
        }
      });
      head.appendChild(copyBtn);
    }

    if (diDeck.isPhonics) {
      var deckWords = [];
      var seenDeckWord = Object.create(null);
      diDeck.items.forEach(function (it) {
        var rw = String((it && it.word) || '').trim();
        var lw = rw.toLowerCase();
        if (rw && /^[A-Za-z][A-Za-z'-]{0,23}$/.test(rw) && !seenDeckWord[lw] && deckWords.length < 20) {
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
          if (rawW && /^[A-Za-z][A-Za-z' -]{0,30}$/.test(rawW) && !seenMissedWord[rawW.toLowerCase()] && missedWords.length < 12) {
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
        }
        var missedPhonicsWords = missedWords.filter(function (w) { return /^[A-Za-z][A-Za-z'-]{0,23}$/.test(w); });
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
        mqLink.setAttribute('data-try-di-quiz-facts', '1');
        mqLink.href = "packets-check.html#own=" + encodeURIComponent(missedFacts.slice(0, 12).join("\n"));
        mqLink.target = '_blank';
        mqLink.rel = 'noopener';
        mqLink.textContent = 'Timed quiz (missed)';
        mBar.appendChild(doc.createTextNode(' '));
        mBar.appendChild(mqLink);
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
      }
      var copyTryBtn = doc.createElement('button');
      copyTryBtn.type = 'button';
      copyTryBtn.className = 'btn btn-small';
      copyTryBtn.setAttribute('data-try-di-copy-tally', '1');
      copyTryBtn.textContent = 'Copy tally';
      copyTryBtn.addEventListener('click', function () {
        var txt = (diDeck.title || 'Teach together') + ' \u2014 Got it: ' + okCount + ', Ask again: ' + missedList.length
          + (missedList.length ? (' (' + missedList.join(', ') + ')') : '') + '.';
        if (window.navigator && window.navigator.clipboard && typeof window.navigator.clipboard.writeText === 'function') {
          window.navigator.clipboard.writeText(txt).then(function () {
            copyTryBtn.textContent = 'Copied tally';
          }, function () {
            copyTryBtn.textContent = 'Copy unavailable';
          });
        } else {
          copyTryBtn.textContent = 'Copied tally';
        }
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
          if (/^[ \t\r\n]*[=+\-@|]/.test(s)) s = "'" + s;
          return '"' + s.replace(/"/g, '""') + '"';
        };
        var day = new Date().toISOString().slice(0, 10);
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
          doc.body.appendChild(a);
          a.click();
          a.remove();
          if (typeof window.setTimeout === 'function') {
            window.setTimeout(function () { try { UrlApi.revokeObjectURL(u); } catch (_) {} }, 5000);
          }
          csvTryBtn.textContent = 'Downloaded CSV';
        }
      });
      mBar.appendChild(doc.createTextNode(' '));
      mBar.appendChild(csvTryBtn);
      diDrawer.appendChild(mBar);
    }
  }

  if (diToggleBtn) {
    diToggleBtn.addEventListener('click', function () {
      diOpen = !diOpen;
      renderDiDrawer();
    });
  }
  window.addEventListener('keydown', function (ev) {
    if (!ev || closed || !diDeck || !diDeck.items.length || ev.ctrlKey || ev.metaKey || ev.altKey) return;
    var tag = ev.target && ev.target.tagName ? String(ev.target.tagName).toUpperCase() : '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    var k = String(ev.key || '');
    if (k === 'd' || k === 'D') {
      ev.preventDefault();
      diOpen = !diOpen;
      renderDiDrawer();
      return;
    }
    if (!diOpen) return;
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
    var block = '<script type="application/json" id="packet-store-snapshot">' + json + '</script>';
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
    doc.body.appendChild(a);
    a.click();
    if (a.parentNode) a.parentNode.removeChild(a);
    setTimeout(function () { revokeDlUrl(url); }, 60000);
  }
  function sanitizePrintHtml(rawHtml) {
    if (typeof rawHtml !== 'string' || !rawHtml.trim() || rawHtml.length > MAX_PRINT_HTML) return '';
    if (typeof window.DOMParser !== 'function') return '';
    var parsed = null;
    try { parsed = new window.DOMParser().parseFromString(rawHtml, 'text/html'); } catch (_) { return ''; }
    if (!parsed || !parsed.documentElement) return '';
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
    return '<!doctype html>\n' + parsed.documentElement.outerHTML;
  }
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
  }
  window.addEventListener('pagehide', function () {
    closed = true;
    clearFetchTimer();
    clearBusyTimer();
    stopTryTimer();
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
    barHost.textContent = '';
    if (!bar || bar.hidden) { clearBusyTimer(); busyBar = false; barHost.hidden = true; return; }
    busyBar = !!bar.busy;
    if (!busyBar) clearBusyTimer();
    barHost.classList.toggle('try-more-open', moreOpen);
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
  function fullNow() { return doc.fullscreenElement || doc.webkitFullscreenElement || null; }
  function setOpen(open) {
    doc.body.classList.toggle('try-open', !!open);
    tab.setAttribute('aria-expanded', String(!!open));
  }
  function setPresent(on, startInTab) {
    if (!!on === presenting) return;
    presenting = !!on;
    doc.body.classList.toggle('try-present', presenting);
    doc.body.classList.remove('try-no-full');
    presentBtn.setAttribute('aria-pressed', String(presenting));
    presentBtn.textContent = presenting ? 'Exit present' : 'Present';
    tab.hidden = !presenting;
    setOpen(false);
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
      if (!presenting || !event || event.isComposing || event.keyCode === 229 || event.key !== 'Escape') return;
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
