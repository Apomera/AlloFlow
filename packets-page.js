// Shared by the Packets pages. No network. Only opt-in Reading Comfort preferences are stored.
// 1. The product name is written once on each page (in #product-name); it is put in front of the page title.
// 2. The page's own Content-Security-Policy is shown, word for word, wherever [data-show-rule] asks for it.
// 3. The Open page's address is filled in where a page names it (below).
// 4. A closed fold that asks for it ([data-open-by-address]) is opened when the address names it, as packets.html#check does.
(function () {
  'use strict';
  var name = document.getElementById('product-name');
  var text = name ? String(name.textContent || '').trim() : '';
  if (text && document.title.indexOf(text) !== 0) document.title = text + ': ' + document.title;
  var meta = document.querySelector('meta[http-equiv="Content-Security-Policy"]');
  var rule = meta ? meta.getAttribute('content') : '';
  if (rule) Array.prototype.forEach.call(document.querySelectorAll('[data-show-rule]'), function (node) { node.textContent = rule; });
  // 3. The Open page's address, where a page names it ([data-open-address]): this site's own, when the page is served from a real
  //    site (not a test or local address). The same rule as the files the makers make (word_sounds_take_home_loader.js, openAddress).
  var at = window.location, host = String(at && at.hostname || '');
  if (at && /^https?:$/.test(at.protocol) && !/(?:^|\.)(?:test|localhost)$|^127\.|^\[?::1\]?$/.test(host)) {
    var open = at.host + at.pathname.replace(/[^/]*$/, '') + 'packets-open.html';
    Array.prototype.forEach.call(document.querySelectorAll('[data-open-address]'), function (node) { node.textContent = open; });
  }
  // One vocabulary for Quick Find and both hubs. Only an explicit skill
  // selects a starter. General searches keep the full catalog available.
  function skillRoutes(query, grade) {
    var q = String(query || '').toLowerCase().replace(/[-–—/.,?!]+/g, ' ').replace(/\s+/g, ' ').trim();
    var routes = [];
    function add(page, label, hash, check) {
      var file = 'packets-' + page + '.html';
      routes.push({ file: file, label: label, href: file + (hash ? '#' + hash : ''), check: check ? file + '#' + check : '' });
    }
    function reading(page, label, genre) {
      var band = page === 'comprehension' ? { '35': 'elem', '68': 'ms', '912': 'hs' }[grade] : grade === '35' ? 'elem' : '';
      var extra = genre ? 'genre=' + genre + '&' : band ? 'zone=' + band + '&' : '';
      add(page, label, extra + 'mode=practice', extra + 'mode=check');
    }
    function visual(starter, label) {
      add('manipulatives', label, 'starter=' + starter + '&mode=practice', 'starter=' + starter + '&mode=check');
    }
    if (/^(?:main idea|central idea|key details?|summary|summarize|text evidence|inference|inferencing|drawing conclusions|reading comprehension)$/.test(q)) {
      reading('comprehension', 'Choose a reading passage');
    } else if (/^(?:compare texts|paired texts|paired passages|compare and contrast)$/.test(q)) {
      reading('comprehension', 'Compare two passages', 'paired_synthesis');
    } else if (/^(?:word parts?|prefixes|prefix|suffixes|suffix|roots?|morphemes|long words|multisyllabic(?: words)?)$/.test(q)) {
      reading('morphology', 'Practice word parts');
      add('morphology-teach', 'Teach word parts');
    } else if (/^(?:b and d|b d|d b|b vs d|letter reversals?|confusable letters)$/.test(q)) {
      add('symbol-runner', 'Practice similar letters', 'practice-mode&mode=confusable_letters', 'check-mode&mode=confusable_letters');
    } else if (/^(?:sight words?|high frequency words?)$/.test(q)) {
      var wordList = grade === '35' ? 'sight_words_g2_3' : 'sight_words';
      add('symbol-runner', 'Practice sight words', 'practice-mode&mode=' + wordList, 'check-mode&mode=' + wordList);
    } else if (/^(?:read aloud|listen and read|read along)$/.test(q)) {
      add('read-along', 'Make a read-along passage');
    } else if (/^(?:reading level|word reading check)$/.test(q)) {
      add('cat', 'Check word reading patterns');
    } else if (/^(?:sentence writing|write a sentence|writing sentences)$/.test(q)) {
      add('choice', 'Set up a writing activity', 'mode=writing');
      add('sentence-teach', 'Teach sentence building');
    } else if (/^(?:short (?:vowels?|[aeiou])|cvc words?|sound it out|sounding out|sh|ch|th|digraphs?|blend sounds|blending|phonics|decoding)$/.test(q)) {
      add('make', 'Choose a phonics set', 'help=standard');
      add('chain-teach', 'Teach sound swaps');
      add('pathway', 'Start guided reading', 'zen=1');
    } else if (/^(?:spelling test|spell words|dictation)$/.test(q)) {
      add('spelling-teach', 'Lead a spelling activity');
      add('make', 'Choose spelling words', 'help=standard');
    } else if (q === 'dyslexia') {
      add('sound-skills-guide', 'Explore sound and decoding skills');
      add('make', 'Choose a phonics set', 'help=standard');
    } else if (/^(?:compare|comparing|equivalent|add|adding|ordering) fractions?$|^fraction (?:comparison|equivalence|addition|bars)$/.test(q)) {
      if (/equiv|bars/.test(q)) visual('frac_equiv_g4', 'Build equivalent fractions');
      else visual('frac_compare_add_g5', 'Compare and add fractions');
      if (!/add/.test(q)) add('fraction-teach', 'Teach fraction comparison');
    } else if (/^(?:make (?:10|ten)|pairs to (?:10|ten)|number bonds to (?:10|ten))$/.test(q)) {
      add('symbol-runner', 'Practice making 10', 'practice-mode&mode=math_make_10', 'check-mode&mode=math_make_10');
      add('math-teach', 'Teach making 10', 'family=add-make-10');
    } else if (/^(?:adding|addition|subtracting|subtraction|math facts?|times tables?|multiply|multiplying|multiplication facts?|fact fluency)$/.test(q)) {
      add('math-practice', 'Choose a math fact set');
      add('math-teach', 'Teach math facts');
      add('check', 'Choose a timed math check');
    } else if (/^(?:solve|solving|one step|two step|1 step|2 step) equations?$/.test(q)) {
      add('math-secondary', 'Solve one- and two-step equations', 'unit=ms_alg_u5&mode=practice', 'unit=ms_alg_u5&mode=check');
      add('balance-teach', 'Teach equations with a balance');
    } else if (/^(?:slope|rise over run|find slope)$/.test(q)) {
      add('math-secondary', 'Find slope on a graph', 'unit=ms_geo_u2&mode=practice', 'unit=ms_geo_u2&mode=check');
      add('coord-teach', 'Teach on a coordinate grid');
    } else if (/^(?:story problems?|word problems?)$/.test(q)) {
      add('word-problem-teach', 'Teach a word problem');
    } else if (/^(?:negative numbers?|signed numbers?|integers?|adding negatives)$/.test(q)) {
      add('math-secondary', 'Practice signed integers', 'unit=ms_rat_u1&mode=practice', 'unit=ms_rat_u1&mode=check');
      visual('nl_integers_fracs_g6', 'Use a number line');
      add('number-line-teach', 'Teach integers on a number line');
    } else if (/^(?:borrowing|regrouping|carrying|tens and ones|place value|base ten)$/.test(q)) {
      if (q === 'borrowing') visual('b10_regroup_sub_g3', 'Regroup to subtract');
      else if (/regroup|carrying/.test(q)) visual('b10_regroup_add_g3', 'Regroup to add');
      else visual('b10_place_value_g2', 'Build tens and ones');
      add('place-value-teach', 'Teach place value');
    } else if (/^(?:telling time|tell time|read (?:a )?clock|elapsed time)$/.test(q)) {
      visual(q === 'elapsed time' ? 'clk_elapsed_time_g3' : 'clk_tell_time_g2', q === 'elapsed time' ? 'Practice elapsed time' : 'Practice telling time');
      add('time-teach', 'Teach with a clock');
    }
    return routes;
  }

  // This helper runs on the hubs only. Keep links and focus in sync with
  // the filtered list without replacing a shareable search with a section ID.
  function hubSearch(input, entries) {
    var controls = input.closest('[role="search"]');
    var jumps = document.querySelectorAll('a[href^="#sec-"], a[href="#compare"]');
    var recommendation = document.createElement('div');
    recommendation.className = 'packet-suggestion';
    recommendation.hidden = true;
    var row = input.parentNode;
    row.after(recommendation);
    var actions = row.querySelectorAll('button');
    var actionRow = document.createElement('div');
    actionRow.className = 'packet-filter-actions';
    Array.prototype.forEach.call(actions, function (action) { actionRow.appendChild(action); });
    recommendation.after(actionRow);
    var narrow = window.matchMedia && window.matchMedia('(max-width: 640px)');
    var filter = controls.querySelector('[data-skill-filter]');
    if (filter && narrow && narrow.matches) filter.open = false;
    entries.forEach(function (entry) {
      var primary = entry.el.querySelector('h3 a[href], a[href]');
      if (primary) {
        entry.address = primary.getAttribute('href');
        entry.file = entry.address.split(/[?#]/)[0];
      }
    });
    Array.prototype.forEach.call(jumps, function (a) {
      a.addEventListener('click', function (e) {
        if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button) return;
        var target = document.getElementById(a.hash.slice(1));
        if (!target || target.hidden) return;
        e.preventDefault();
        if (target.tagName === 'DETAILS') target.open = true;
        var title = target.querySelector('summary, h2, h3') || target;
        if (title.tagName !== 'SUMMARY') title.tabIndex = -1;
        title.focus({ preventScroll: true });
        if (target.scrollIntoView) target.scrollIntoView({ block: 'start' });
      });
    });
    function link(label, address, primary) {
      var a = document.createElement('a');
      a.className = 'btn btn-small' + (primary ? ' btn-primary' : '');
      a.textContent = label;
      a.href = address;
      recommendation.appendChild(a);
    }
    return function (state, tokens) {
      var routes = skillRoutes(state.q, state.grade);
      var best;
      entries.forEach(function (entry) {
        var route = routes.find(function (r) {
          if (r.file !== entry.file) return false;
          if (r.file === 'packets-make.html' || r.file === 'packets-choice.html') return r.href === entry.address;
          if (r.file === 'packets-symbol-runner.html') return /math_make_10/.test(r.href) === (input.id === 'mh-search');
          return true;
        });
        var matches = route || tokens.every(function (t) {
          if (t.length <= 2 && routes.length) return entry.haystack.split(/[^a-z0-9]+/).indexOf(t) >= 0;
          return entry.haystack.indexOf(t) >= 0;
        });
        entry.found = !!matches;
        if (!route || (state.role !== 'all' && entry.roles.indexOf(state.role) < 0) ||
            (state.grade !== 'all' && entry.grades.indexOf(state.grade) < 0)) return;
        if (!best || routes.indexOf(route) < routes.indexOf(best)) best = route;
      });
      recommendation.textContent = '';
      recommendation.hidden = !best;
      actionRow.hidden = !(tokens.length || state.role !== 'all' || state.grade !== 'all');
      if (best) {
        link(best.label, best.href, true);
        if (best.check && state.role !== 'student') link('Make a check', best.check, false);
      }
      if (filter) {
        var active = Array.prototype.map.call(filter.querySelectorAll('button[aria-pressed="true"]'), function (btn) {
          return btn.textContent.trim();
        });
        filter.querySelector('summary').textContent = (state.role === 'all' && state.grade === 'all') ? 'Filter by goal or grade' : active.join(' · ');
      }
      return function () {
        Array.prototype.forEach.call(jumps, function (a) {
          var target = document.getElementById(a.hash.slice(1));
          a.hidden = !target || target.hidden;
        });
      };
    };
  }
  if (document.getElementById('lh-search') || document.getElementById('mh-search')) window.AlloPacketHubSearch = hubSearch;

  // Keep the chosen work, the actual mode controls and the next step together.
  // Each maker still owns selection, drafts, filtering, validation and export.
  function mountPicker(host, choice) {
    var library = host.closest('.block');
    var step = document.getElementById('step-1');
    var mode = step && step.querySelector('input[name="mode"]');
    var fieldset = mode && mode.closest('fieldset');
    var next = document.getElementById('next-1');
    if (!library || !fieldset || !next) return;
    function node(tag, css, text) {
      var el = document.createElement(tag);
      if (css) el.className = css;
      if (text) el.textContent = text;
      return el;
    }
    var summary = node('div', 'packet-pick');
    var heading = node('h3', 'packet-pick-title');
    heading.tabIndex = -1;
    var note = node('p', 'packet-pick-note');
    var fold = node('details', 'packet-pick-library');
    var browse = node('summary');
    var editor = document.getElementById(choice.editor);
    var actions = next.parentNode;
    actions.classList.add('packet-pick-actions');
    next.textContent = choice.next;
    library.before(summary);
    summary.appendChild(heading);
    summary.appendChild(note);
    summary.appendChild(fold);
    fold.appendChild(browse);
    fold.appendChild(library);
    if (editor && editor.tagName === 'DETAILS') {
      summary.appendChild(editor);
    } else if (editor) {
      var alternate = node('details', 'packet-pick-library');
      alternate.appendChild(node('summary', '', choice.edit));
      alternate.appendChild(editor.closest('.block') || editor);
      summary.appendChild(alternate);
    }
    summary.appendChild(fieldset);
    if (choice.editor === 'f-passage') {
      var mazeOptions = node('details', 'packet-pick-library');
      mazeOptions.appendChild(node('summary', '', 'Timer, warm-up and reading support'));
      ['practice-opts', 'check-opts'].forEach(function (id) {
        var opts = document.getElementById(id);
        if (opts) mazeOptions.appendChild(opts);
      });
      summary.appendChild(mazeOptions);
    }
    summary.appendChild(actions);
    step.addEventListener('click', function (e) {
      var problem = document.getElementById('step-1-problem');
      if (e.target !== next || !problem || !problem.textContent.trim()) return;
      if (mazeOptions) mazeOptions.open = true;
      if (alternate && choice.editor === 'f-passage') alternate.open = true;
      if (editor && editor.tagName === 'DETAILS') editor.open = true;
    });
    // Maze has its own full-text search across all bands.
    var search;
    if (!document.getElementById('mz-passage-filter-count')) {
      var label = node('label', 'packet-pick-search', 'Find ' + choice.plural);
      search = node('input');
      search.type = 'search';
      search.autocomplete = 'off';
      search.placeholder = choice.example;
      search.setAttribute('aria-controls', host.id);
      label.appendChild(search);
      host.before(label);
      search.addEventListener('input', function () { display(false); });
    }
    var count = node('p', 'packet-pick-count');
    count.setAttribute('role', 'status');
    host.before(count);
    var more = node('button', 'btn packet-pick-more');
    more.type = 'button';
    host.after(more);
    var rows = [], selecting = false;
    host.addEventListener('click', function (event) {
      selecting = !!event.target.closest('button[aria-pressed]');
    }, true);
    var limit = 6;
    function display(all) {
      var words = (search ? search.value : '').toLowerCase().trim().split(/\s+/);
      var matches = rows.filter(function (row) {
        return words.every(function (word) { return row.text.indexOf(word) >= 0; });
      });
      rows.forEach(function (row) { row.card.hidden = true; });
      var visible = all ? matches : matches.slice(0, limit);
      visible.forEach(function (row) { row.card.hidden = false; });
      more.hidden = all || matches.length <= limit;
      more.textContent = 'Show all ' + matches.length + ' ' + choice.plural;
      count.textContent = !matches.length ? 'No matches. Clear your search or change a filter.' :
        (visible.length === matches.length ? matches.length + ' available' : 'Showing ' + visible.length + ' of ' + matches.length);
      if (all && matches[limit]) matches[limit].card.focus();
    }
    more.addEventListener('click', function () { display(true); });
    return function update(current) {
      rows = Array.prototype.map.call(host.querySelectorAll('button[aria-pressed]'), function (card) {
        var text = Array.prototype.map.call(card.querySelectorAll('span'), function (part) { return part.textContent; });
        return { card: card, text: text.join(' ').toLowerCase() };
      });
      heading.textContent = current.title || 'Choose a ' + current.singular;
      note.textContent = current.note || '';
      note.hidden = !current.note;
      if (mazeOptions) mazeOptions.querySelector('summary').textContent = current.options;
      browse.textContent = (current.title ? 'Change ' : 'Browse ') + (current.title ? current.singular : current.plural);
      if (!current.title) fold.open = true;
      display(false);
      if (selecting) {
        // The maker recreated the button. Put keyboard and screen reader
        // users at the new selection instead of dropping them onto the body.
        selecting = false;
        fold.open = false;
        if (editor && editor.tagName === 'DETAILS') editor.open = false;
        heading.focus({ preventScroll: true });
        if (summary.scrollIntoView) summary.scrollIntoView({ block: 'start' });
      }
    };
  }
  if (document.getElementById('next-1')) {
    var activePicker;
    window.AlloPacketPicker = function (host, choice) {
      if (!activePicker) activePicker = mountPicker(host, choice);
      if (activePicker) activePicker(choice);
    };
  }

  // One set of routes for the home questions and the links back from makers.
  function guideSteps() {
    // Give subject choices the same order under every goal. Where there is
    // just one maker (e.g. math checks), go straight there without another step.
    var subjects = function (goal, title, literacy, math, shortcut) {
      return { goal: goal, title: title, subjects: true, choices: [['Language and literacy', literacy], ['Math', math]], shortcut: shortcut };
    };
    return {
      practice: subjects('Make practice', 'What should students practice?', '#reading', '#math-practice', ['Browse ready-made activities', 'packets-packs.html']),
      progress: subjects('Give a quick check', 'What would you like to check?', '#reading-checks', '#math-checks', ['Check quick naming', 'packets-symbol-runner.html#check-mode']),
      teach: subjects('Teach together', 'What are you teaching?', '#reading-together', '#math-together', ['More tools (AAC, Focus, Quiz, Pictures, Voice, RTI)', '#more-tools']),
      reading: { parent: 'practice', title: 'What should students work on?', choices: [
        ['Guided Reading Pathway (Steps 1–16 · choose a step, practice or download a packet)', 'packets-pathway.html'],
        ['Story Trail · Practice words in an illustrated adventure', 'packets-story-trail.html'],
        ['Letter sounds, rhyming or spelling', 'packets-make.html#help=standard'],
        ['Vocabulary', 'packets-vocab.html#practice-mode'],
        ['Listen and read along', 'packets-read-along.html'],
        ['Choose missing words in a passage', 'packets-maze.html#practice-mode'],
        ['Name letters or sounds quickly', 'packets-symbol-runner.html#mode=letter_sounds'],
        ['Compare all literacy tools in the Literacy Hub', 'packets-literacy.html']
      ], shortcut: ['Reading and writing by grade (Grades 2–12)', '#reading-hs'] },
      'reading-hs': { parent: 'reading', title: 'Reading and writing by grade', choices: [
        ['Elementary word parts and morphology', 'packets-morphology.html#zone=elem'],
        ['Elementary reading comprehension', 'packets-comprehension.html#zone=elem'],
        ['Elementary grammar and syntax', 'packets-grammar.html#zone=elem'],
        ['Structured Writing Studio', 'packets-choice.html#mode=writing'],
        ['Elementary Reading Pathway (Grades 2–5)', 'packets-packs.html#path=path_25_reading'],
        ['Middle School Reading Pathway (Grades 6–8 · 3 tracks)', 'packets-packs.html#path=path_68_reading'],
        ['High School Reading Pathway (Grades 9–12 · 3 tracks)', 'packets-packs.html#path=path_912_reading'],
        ['Open Literacy Hub & Tool Chooser', 'packets-literacy.html']
      ] },
      'math-practice': { parent: 'practice', title: 'Which math skill?', choices: [
        ['Guided Math Pathway (K–12 visual CRA, Steps 1–20 · visual models & spiral review)', 'packets-math-pathway.html'],
        ['Practice math facts', 'packets-math-practice.html'],
        ['Story Trail · Make 10 in an illustrated adventure', 'packets-story-trail.html#subject=math'],
        ['Build with visual math manipulatives', 'packets-manipulatives.html#practice-mode'],
        ['Find the number that makes 10', 'packets-symbol-runner.html#mode=math_make_10'],
        ['Explore STEM math quick checks', 'packets-stem-lab.html'],
        ['Explore the STEM labs', 'packets-stem-suite.html'],
        ['Compare all math tools in the Math Hub', 'packets-math.html']
      ], shortcut: ['Grades 6–12 math and life skills', '#math-practice-more'] },
      'math-practice-more': { parent: 'math-practice', title: 'Grades 6–12 math and life skills', choices: [
        ['Find a starting point with the Math Practice-Track Check', 'packets-math-placement.html'],
        ['Make secondary math practice', 'packets-math-secondary.html#practice-mode'],
        ['Practice money, schedules and life skills', 'packets-life-skills.html'],
        ['Open Math Hub & Tool Chooser', 'packets-math.html']
      ] },
      'math-checks': { parent: 'progress', title: 'Which math check do you need?', choices: [
        ['Timed Math Check (K–5 · Quantity, Missing Number & Fluency)', 'packets-check.html'],
        ['Math Practice-Track Check (Grades 6–12 · 3 Strands)', 'packets-math-placement.html'],
        ['Secondary Math Unit Checks (Grades 6–12 · Form A/B)', 'packets-math-secondary.html#check-mode'],
        ['Visual Math Manipulative Checks (K–8 · 6 models)', 'packets-manipulatives.html#check-mode'],
        ['1-Minute Quick Naming Math Check (Make 10, 0–9, Squares, Dots)', 'packets-symbol-runner.html#check-mode&mode=math_make_10']
      ], shortcut: ['Compare all math tools in the Math Hub', 'packets-math.html'] },
      'math-together': { parent: 'teach', title: 'What math skill are you teaching?', choices: [
        ['Teach a math fact step by step (on screen)', 'packets-math-teach.html'],
        ['Teach a short visual math lesson (23 lessons)', 'packets-math-routines.html'],
        ['Model with visual math manipulatives', 'packets-manipulatives.html'],
        ['Open Math Intervention Studio (18 lessons)', 'packets-math-studio.html'],
        ['Ratios, graphs, geometry, data and applied math', '#math-applied'],
        ['Warm up make-10 or number sense', 'packets-symbol-runner.html#mode=math_make_10'],
        ['Run a timed small-group lesson block', 'packets-lesson-block.html'],
        ['Plan Mon–Fri small-group rotations', 'packets-week-planner.html']
      ], shortcut: ['More math studios and teaching tools', '#math-together-more'] },
      'math-together-more': { parent: 'math-together', title: 'More live math teaching studios', choices: [
        ['Teach math facts with a teacher script', 'packets-math-practice.html#script=1'],
        ['Teach place value & regrouping (on screen)', 'packets-place-value-teach.html'],
        ['Teach multiplication area models & partial products (on screen)', 'packets-area-model-teach.html'],
        ['Teach word-problem schemas & bar models (on screen)', 'packets-word-problem-teach.html'],
        ['Teach fraction comparison & equivalence (on screen)', 'packets-fraction-teach.html'],
        ['Teach analog clocks & elapsed time (on screen)', 'packets-time-teach.html'],
        ['Teach balance-scale equations (on screen)', 'packets-balance-teach.html'],
        ['Teach open number lines, integers & decimals (on screen)', 'packets-number-line-teach.html']
      ] },
      'math-applied': { parent: 'math-together', title: 'Which topic would you like to model?', choices: [
        ['Teach Ratios & Double Number Lines', 'packets-ratio-teach.html'],
        ['Teach Coordinate Plane & Linear Slope', 'packets-coord-teach.html'],
        ['Teach Geometry, Angles & Volume', 'packets-geom-teach.html'],
        ['Teach Data, Statistics & Probability', 'packets-data-teach.html'],
        ['Model a STEM quick check lab', 'packets-stem-lab.html'],
        ['Model money, schedules or life skills', 'packets-life-skills.html']
      ] },
      'reading-checks': { parent: 'progress', title: 'Which skill would you like to check?', choices: [
        ['Hearing sounds in words', 'packets-sound-check.html'],
        ['Reading word patterns', 'packets-cat.html'],
        ['Vocabulary', 'packets-vocab.html#check-mode'],
        ['Reading fluently or naming letters quickly', 'packets-literacy-cbm.html'],
        ['Understanding a passage', 'packets-maze.html#check-mode'],
        ['Compare all literacy tools in the Literacy Hub', 'packets-literacy.html']
      ], shortcut: ['Middle & High School reading checks, Grades 6–12 (Morphology, Comprehension, Grammar, Placement)', '#reading-checks-hs'] },
      'reading-checks-hs': { parent: 'reading-checks', title: 'Which Middle or High School reading check?', choices: [
        ['Multisyllabic words & morphology', 'packets-morphology.html#check-mode'],
        ['Guided reading comprehension', 'packets-comprehension.html#check-mode'],
        ['Grammar & academic syntax', 'packets-grammar.html#check-mode'],
        ['3-Strand Reading Placement Check (Grades 6–12)', 'packets-packs.html#path=path_912_reading']
      ], shortcut: ['Compare all literacy tools in the Literacy Hub', 'packets-literacy.html'] },
      'reading-together': { parent: 'teach', title: 'What would help your class?', choices: [
        ['Teach sounds step by step', 'packets-make.html#teach=1'],
        ['Teach vocabulary step by step (on screen)', 'packets-vocab-teach.html'],
        ['Present or print word cards', 'packets-present-export.html'],
        ['Run a timed small-group lesson block', 'packets-lesson-block.html'],
        ['Teach a sound after a mistake', 'packets-make.html#help=dynamic'],
        ['Compare all literacy tools in the Literacy Hub', 'packets-literacy.html']
      ], shortcut: ['More literacy studios (Chaining, Spelling, Morphology, Fluency, Sentences, Rotations)', '#reading-together-more'] },
      'reading-together-more': { parent: 'reading-together', title: 'More live literacy teaching studios', choices: [
        ['Teach word chaining & sound swaps (on screen)', 'packets-chain-teach.html'],
        ['Teach spelling & sound-box dictation (on screen)', 'packets-spelling-teach.html'],
        ['Teach multisyllabic words & morphology (on screen)', 'packets-morphology-teach.html'],
        ['Teach fluency & echo reading (on screen)', 'packets-fluency-teach.html'],
        ['Teach sentence building & combining (on screen)', 'packets-sentence-teach.html'],
        ['Plan Mon–Fri small-group rotations', 'packets-week-planner.html'],
        ['Read a passage aloud', 'packets-read-along.html'],
        ['Make a choice board or writing activity', 'packets-choice.html']
      ], shortcut: ['Open Literacy Hub & Tool Chooser', 'packets-literacy.html'] },
      'more-tools': { parent: 'teach', title: 'More classroom & teacher tools', choices: [
        ['AAC communication boards', 'packets-aac.html'],
        ['Focus & calm-down tools (SEL)', 'packets-sel.html'],
        ['Bring in an activity from AlloFlow', 'packets-compile.html'],
        ['Offline quiz & paper exit ticket', 'packets-quiz-export.html'],
        ['Search free picture cards', 'packets-pictures.html'],
        ['Download an offline computer voice', 'packets-voice.html'],
        ['RTI studies & local norms', 'packets-rti.html']
      ] }
    };
  }
  // The question is a fixed route name. The maker still owns the fragment
  // and can consume its starting choices without losing the way back.
  function guidedHref(id, href) {
    return href.replace('.html', '.html?via=' + id);
  }
  var guide = document.getElementById('start');
  if (guide && guide.classList.contains('home-guide')) {
    var tools = document.getElementById('tools'), results = document.getElementById('results');
    var practiceFiles = document.getElementById('practice-files'), studentDoor = document.querySelector('.student-door');
    // Keep the overview in the no-script page, but put tasks first in the guided view.
    var facts = document.querySelector('.hero .showcase-facts'), aboutPackets = document.querySelector('#what .wrap');
    if (facts && aboutPackets) aboutPackets.appendChild(facts);
    var question = guide.querySelector('h2'), shortcut = guide.querySelector('.guide-shortcut');
    var first = guide.querySelector('.guide-choices'), next = guide.querySelector('.guide-next');
    var back = guide.querySelector('.guide-back'), links = document.querySelector('.guide-links');
    var searchRow = guide.querySelector('.guide-search');
    var homeTitle = question.textContent, steps = guideSteps();
    var directoryExpanded = false;
    var dirToggleWrap = document.getElementById('directory-toggle-wrap');
    var dirToggleBtn = null;
    if (tools && !dirToggleWrap) {
      dirToggleWrap = document.createElement('div');
      dirToggleWrap.id = 'directory-toggle-wrap';
      dirToggleWrap.className = 'directory-toggle-wrap';
      dirToggleBtn = document.createElement('button');
      dirToggleBtn.type = 'button';
      dirToggleBtn.id = 'directory-toggle-btn';
      dirToggleBtn.className = 'btn directory-toggle-btn';
      dirToggleBtn.setAttribute('aria-expanded', 'false');
      dirToggleBtn.setAttribute('aria-controls', 'tools');
      dirToggleBtn.textContent = 'Show All Tools Directory (49 tools & makers)';
      dirToggleBtn.addEventListener('click', function () {
        directoryExpanded = !directoryExpanded;
        dirToggleBtn.setAttribute('aria-expanded', directoryExpanded ? 'true' : 'false');
        dirToggleBtn.textContent = directoryExpanded
          ? 'Hide All Tools Directory'
          : 'Show All Tools Directory (49 tools & makers)';
        tools.hidden = !directoryExpanded;
        if (directoryExpanded) {
          var searchInp = document.getElementById('hub-search');
          if (searchInp && searchInp.focus) searchInp.focus({ preventScroll: true });
        }
      });
      dirToggleWrap.appendChild(dirToggleBtn);
      tools.parentNode.insertBefore(dirToggleWrap, tools);
    }
    var showPath = function (event) {
      var id = (at.hash || '').slice(1), target = id && document.getElementById(id);
      var step = Object.prototype.hasOwnProperty.call(steps, id) ? steps[id] : null;
      var all = !!target && tools.contains(target), scores = !!target && results.contains(target);
      var home = !step && !all && !scores;
      if (studentDoor) studentDoor.hidden = !home;
      if (practiceFiles) practiceFiles.hidden = !home;
      tools.hidden = !all;
      results.hidden = !scores && !all;
      first.hidden = !home;
      links.hidden = !home;
      if (searchRow) searchRow.hidden = !home;
      back.hidden = home;
      back.href = '#' + (step && step.parent || 'start');
      back.textContent = step && step.parent ? 'Back' : 'Back to start';
      question.textContent = step ? step.title : all ? 'All tools' : scores ? 'View student results' : homeTitle;
      shortcut.hidden = !(step && step.shortcut);
      if (shortcut.hidden) {
        shortcut.removeAttribute('href');
        shortcut.textContent = '';
      } else {
        shortcut.textContent = step.shortcut[0];
        shortcut.href = guidedHref(id, step.shortcut[1]);
      }
      next.classList.toggle('guide-subjects', !!(step && step.subjects));
      next.textContent = '';
      next.hidden = !step;
      if (step) step.choices.forEach(function (choice, index) {
        var link = document.createElement('a');
        if (step.subjects) {
          var symbol = document.createElement('span');
          symbol.setAttribute('aria-hidden', 'true');
          symbol.textContent = index === 0 ? 'Aa' : '1 + 2';
          link.appendChild(symbol);
        }
        link.appendChild(document.createTextNode(choice[0]));
        link.setAttribute('href', guidedHref(id, choice[1]));
        next.appendChild(link);
      });
      // The offline build's initial pruning pass cannot see links added on later visits.
      if (event && isOfflineOnly) applyOfflineOnlyPrune(next);
      guide.hidden = false;
      if (id === 'student-practice-title' && target) {
        target.focus({ preventScroll: true });
        if (target.scrollIntoView) target.scrollIntoView({ block: 'start' });
      } else if (event && (step || id === 'start' || id === 'tools' || id === 'results' || !id)) {
        question.focus({ preventScroll: true });
        if (guide.scrollIntoView) guide.scrollIntoView({ block: 'nearest' });
      } else if (all && target !== tools && target.scrollIntoView) target.scrollIntoView();
    };
    document.getElementById('main').classList.add('home-guided');
    showPath();
    window.addEventListener('hashchange', showPath);
  }

  // Skip the optional question bank without changing the maker's draft or its incoming URL fragment.
  var quizBank = document.getElementById('qe-bank'), quizTitle = document.getElementById('qe-title');
  if (quizBank && quizTitle) {
    var writeQuestions = document.createElement('button');
    writeQuestions.type = 'button';
    writeQuestions.className = 'btn no-print';
    writeQuestions.id = 'qe-write-questions';
    writeQuestions.textContent = 'Write my own questions';
    writeQuestions.addEventListener('click', function () {
      quizTitle.focus();
      if (quizTitle.scrollIntoView) quizTitle.scrollIntoView({ block: 'center' });
    });
    quizBank.parentNode.insertBefore(writeQuestions, quizBank);
  }
  var downloadQuiz = document.getElementById('qe-download-offline');
  if (downloadQuiz) {
    var quizHelp = document.createElement('p');
    quizHelp.id = 'qe-offline-hint';
    quizHelp.className = 'hint no-print';
    quizHelp.textContent = 'For students, choose Download Offline Quiz (.html). Open that file from Downloads with Wi-Fi off and check for the questions. Students save a separate results file (.csv) to return.';
    var quizDescription = downloadQuiz.getAttribute('aria-describedby') || '';
    downloadQuiz.setAttribute('aria-describedby', (quizDescription + ' ' + quizHelp.id).trim());
    downloadQuiz.parentNode.insertAdjacentElement('afterend', quizHelp);
  }

  // 4. On arrival and when a link on the page goes to the fold. Without this script the link still lands on the fold's summary.
  var openNamed = function () {
    var named = at && at.hash && at.hash.length > 1 ? document.getElementById(at.hash.slice(1)) : null;
    if (!named || named.tagName !== 'DETAILS' || !named.hasAttribute('data-open-by-address')) return;
    named.open = true;
    if (named.scrollIntoView) named.scrollIntoView();
  };
  openNamed();
  if (window.addEventListener) window.addEventListener('hashchange', openNamed);
  // 5. Canonical "All tools" menu hydration + keyboard/outside-click/clamp behavior (2026-12-01).
  //    Keeps every maker page's navigation in sync (including Reading Fluency Checks and Collect results by QR code)
  //    while leaving the static HTML <nav> intact as a <noscript> fallback.
  //    2026-12-10: grouped by subject. The front door (packets.html) uses the same subject names for
  //    its folds, so a tool sits under one heading wherever a teacher looks for it.
  var TOP_MENU_GROUPS = [
    {
      label: 'Reading & sounds',
      links: [
        ['packets-literacy.html', 'Literacy Hub & Tool Chooser'],
        ['packets-pathway.html', 'Guided Reading Pathway'],
        ['packets-make.html', 'Phonics & Sounds'],
        ['packets-sound-check.html', 'Sound Skills Check'],
        ['packets-cat.html', 'Word Reading Check'],
        ['packets-literacy-cbm.html', 'Reading Fluency Checks'],
        ['packets-symbol-runner.html', 'Quick Naming'],
        ['packets-maze.html', 'Maze Reading'],
        ['packets-comprehension.html', 'Guided Comprehension'],
        ['packets-read-along.html', 'Read-Along'],
        ['packets-story-trail.html', "Wordwright's Cottage (Story Trail)"],
        ['packets-reading-plan.html', 'Reading plans'],
      ],
    },
    {
      label: 'Vocabulary & writing',
      links: [
        ['packets-vocab.html', 'Vocabulary'],
        ['packets-morphology.html', 'Multisyllabic Words & Morphology'],
        ['packets-grammar.html', 'Grammar & Academic Syntax'],
        ['packets-choice.html', 'Choice, Sort & Write'],
        ['packets-typing.html', 'Accessible Typing Practice'],
        ['packets-present-export.html', 'Present & print'],
      ],
    },
    {
      label: 'Literacy teaching studios',
      links: [
        ['packets-chain-teach.html', 'Teach Word Chaining'],
        ['packets-spelling-teach.html', 'Teach Spelling & Dictation'],
        ['packets-morphology-teach.html', 'Teach Multisyllabic Words & Morphology'],
        ['packets-vocab-teach.html', 'Teach Vocabulary (On Screen)'],
        ['packets-fluency-teach.html', 'Teach Fluency & Echo Reading'],
        ['packets-sentence-teach.html', 'Teach Sentence Building'],
      ],
    },
    {
      label: 'Math & STEM',
      links: [
        ['packets-math.html', 'Math Hub & Tool Chooser'],
        ['packets-math-pathway.html', 'Guided Math Pathway'],
        ['packets-math-practice.html', 'Math Fact Practice'],
        ['packets-check.html', 'Math Check'],
        ['packets-manipulatives.html', 'Visual Math Manipulatives'],
        ['packets-math-routines.html', 'Visual Math Lessons'],
        ['packets-math-studio.html', 'Math Intervention Studio'],
        ['packets-math-placement.html', 'Math Practice-Track Check (Grades 6–12)'],
        ['packets-math-secondary.html', 'Secondary Math Practice Maker (Grades 6–12)'],
        ['packets-stem-lab.html', 'STEM Quick Checks'],
      ],
    },
    {
      label: 'Math teaching studios',
      links: [
        ['packets-math-teach.html', 'Teach Math Facts (On Screen)'],
        ['packets-place-value-teach.html', 'Teach Place Value & Regrouping'],
        ['packets-area-model-teach.html', 'Teach Multiplication Area Models'],
        ['packets-word-problem-teach.html', 'Teach Word-Problem Schemas'],
        ['packets-fraction-teach.html', 'Teach Fraction Comparison'],
        ['packets-time-teach.html', 'Teach Clocks & Elapsed Time'],
        ['packets-balance-teach.html', 'Teach Balance-Scale Equations'],
        ['packets-number-line-teach.html', 'Teach Open Number Lines & Integers'],
        ['packets-ratio-teach.html', 'Teach Ratios & Double Number Lines'],
        ['packets-coord-teach.html', 'Teach Coordinate Plane & Linear Slope'],
        ['packets-geom-teach.html', 'Teach Geometry, Angles & Volume'],
        ['packets-data-teach.html', 'Teach Data, Statistics & Probability'],
      ],
    },
    {
      label: 'STEM labs',
      links: [
        ['packets-stem-suite.html', 'STEM Labs (Grades 6–12)'],
        ['packets-graphcalc.html', 'Accessible Graphing Calculator'],
        ['packets-algebra.html', 'Algebra & Equation Lab'],
        ['packets-stats.html', 'Statistics & Data Lab'],
        ['packets-calculus.html', 'Calculus & Riemann Sums Lab'],
        ['packets-optics.html', 'Optics & Wave Physics Lab'],
        ['packets-magnetism.html', 'Magnetism & Electromagnetism Lab'],
        ['packets-physics.html', 'Physics Mechanics & Projectile Lab'],
        ['packets-chemistry.html', 'Chemistry & Equation Balancing Lab'],
        ['packets-genetics.html', 'Genetics & Punnett Square Lab'],
        ['packets-dna.html', 'DNA & CRISPR Lab'],
      ],
    },
    {
      label: 'Life skills, communication & focus',
      links: [
        ['packets-life-skills.html', 'Life Skills & Transition'],
        ['packets-aac.html', 'AAC Boards'],
        ['packets-sel.html', 'Focus & Calm-Down Tools'],
      ],
    },
    {
      label: 'Packs & playlists',
      links: [
        ['packets-class.html', 'Make for my class'],
        ['packets-lesson-block.html', 'Small-Group Lesson Block'],
        ['packets-projector.html', 'Classroom Projector'],
        ['packets-desk-cards.html', 'Multi-Tool QR Desk Cards'],
        ['packets-week-planner.html', 'Weekly Rotation Planner'],
        ['packets-quiz-export.html', 'Offline Quiz & Paper Exit Ticket'],
        ['packets-packs.html', 'Starter Pack Library'],
        ['packets-playlist.html', 'Unit Playlists'],
        ['packets-open.html', 'Open a practice file'],
        ['packets-compile.html', 'Bring In from AlloFlow'],
      ],
    },
    {
      label: 'School resources',
      links: [
        ['packets-pilot-kit.html', 'School Pilot Kit'],
        ['packets-vpat.html', 'Accessibility reports & IT brief'],
        ['packets-typing-vpat.html', 'Typing accessibility report'],
      ],
    },
    {
      label: 'Results',
      links: [
        ['packets-results.html', 'Add up results'],
        ['packets-my-progress.html', 'My progress (reading, math and typing)'],
        ['packets-district-console.html', 'Class progress'],
        ['packets-district-setup.html', 'District Setup'],
        ['packets-rti.html', 'RTI studies and local norms'],
        ['packets-qr.html', 'Collect results by QR code'],
      ],
    },
  ];

  // Keep the pilot names searchable without listing a destination twice
  // or assigning more than one "current page" in the tools menu.
  var pilotTerms = {
    label: 'Zero-AI District & Pilot Suite',
    links: {
      'packets-typing.html': 'Accessible Typing Practice (K–12)',
      'packets-stem-suite.html': '10-Lab NGSS STEM Hub (Grades 6–12)',
      'packets-projector.html': 'Classroom Projector Launch Wall',
      'packets-desk-cards.html': 'Multi-Tool QR Desk Cards',
      'packets-pilot-kit.html': '6-Week District Pilot-in-a-Box',
      'packets-vpat.html': 'WCAG 2.1 AA VPAT & IT Brief',
    },
  };
  var currentFile = String((at && at.pathname) || '').split('/').pop().toLowerCase();
  // A Packets site can serve its front door as / or /index.html.
  if ((!currentFile || currentFile === 'index.html') && document.querySelector('main .hero [data-udl-comfort-host]')) currentFile = 'packets.html';
  if (currentFile === 'literacy' && document.querySelector('main .lh-hero')) currentFile = 'packets-literacy.html';
  var studyHref = 'pae-study.html';
  // The standalone site serves /packets and its tools with or without .html.
  if (/^packets(?:-[a-z0-9-]+)?$/.test(currentFile)) currentFile += '.html';
  function showGuideTrail(id) {
    var routes = guideSteps(), heading = document.querySelector('main h1');
    if (!heading || !Object.prototype.hasOwnProperty.call(routes, id)) return;
    var step = routes[id];
    function opensHere(choice) {
      if (choice[1].split('#')[0] === currentFile) return true;
      if (id === 'teach' && choice[1] === '#math-together' && currentFile === 'packets-manipulatives.html') return true;
      return false;
    }
    if (!step.choices.some(opensHere) && !(step.shortcut && opensHere(step.shortcut))) return;
    // Follow the full trail through subject shortcuts, including nested teaching studios.
    var trailIds = [id];
    while (routes[trailIds[0]].parent) trailIds.unshift(routes[trailIds[0]].parent);
    var tool;
    TOP_MENU_GROUPS.forEach(function (group) {
      group.links.forEach(function (pair) { if (pair[0] === currentFile) tool = pair[1]; });
    });
    if (!tool) {
      var matchedChoice = step.choices.find(opensHere);
      if (matchedChoice) tool = matchedChoice[0];
    }
    if (!tool) return;
    var trail = document.createElement('nav');
    trail.className = 'guide-trail';
    trail.setAttribute('aria-label', 'Your path from Packets');
    function part(label, target) {
      var item = document.createElement(target ? 'a' : 'span');
      item.textContent = label;
      if (target) item.href = 'packets.html#' + target;
      trail.appendChild(item);
    }
    trailIds.forEach(function (key, index) {
      var route = routes[key];
      if (!index) { part(route.goal, key); return; }
      var prev = routes[trailIds[index - 1]];
      var choice = prev.choices.find(function (entry) { return entry[1] === '#' + key; });
      part(choice ? choice[0] : route.title, key);
    });
    if (!step.parent) {
      var subject = step.choices.find(opensHere);
      if (subject) part(subject[0]);
    }
    part(tool);
    trail.lastChild.setAttribute('aria-current', 'page');
    heading.parentNode.insertBefore(trail, heading);
  }
  var via = /^\?via=([a-z-]+)$/.exec(at && at.search);
  if (via) showGuideTrail(via[1]);

  // Each maker still builds the file and wires its own controls. Keep the same
  // nodes (and any edited settings) when the teacher changes how to use it.
  function setupOutput() {
    var save = document.getElementById('save') || document.getElementById('sr-save-html');
    if (!save || !save.parentNode.classList.contains('actions-file')) return;
    var row = save.parentNode, sheet = row.parentNode;
    var preview = row.querySelector('#try, #sr-try-packet');
    var paper = sheet.querySelector('#paper-choices, #paper, #sr-more, #ra-paper-exports, #print-options, details[id^="paper-"][id$="-fold"]');
    if (!preview || !paper || typeof window.MutationObserver !== 'function') return;
    var names = sheet.querySelector('#f-batch-names, #sr-learners');
    var teaching = via && (via[1] === 'teach' || via[1] === 'reading-together' || via[1] === 'reading-together-more' || via[1] === 'math-together' || via[1] === 'math-together-more' || via[1] === 'math-applied') && document.querySelector('.guide-trail');
    function node(tag, cls, label) {
      var el = document.createElement(tag);
      if (cls) el.className = cls;
      if (label) el.textContent = label;
      if (tag === 'button') el.type = 'button';
      return el;
    }
    var picker = node('fieldset', 'output-picker no-print');
    picker.appendChild(node('legend', '', 'How will students use this?'));
    var choices = node('div', 'output-options');
    picker.appendChild(choices);
    sheet.insertBefore(picker, row);
    paper.classList.add('output-paper');
    sheet.insertBefore(paper, row);
    row.classList.add('output-actions');

    var together = node('div', 'output-together no-print');
    var message = node('p', 'hint');
    message.setAttribute('role', 'status');
    var buttons = node('div', 'output-buttons');
    var runner = preview.id === 'sr-try-packet';
    var present = node(runner ? 'button' : 'a', 'btn btn-primary', 'Present activity');
    present.id = 'present-class';
    present.appendChild(node('span', 'sr-only', ' (opens in a new tab)'));
    if (runner) present.addEventListener('click', function () { preview.click(); });
    else { present.target = '_blank'; present.rel = 'noopener'; }
    var share = node('button', 'btn btn-primary', 'Use one shared file');
    share.addEventListener('click', function () {
      var toggle = sheet.querySelector('[data-class-switch]');
      if (toggle && !toggle.hidden && names && names.value.trim()) toggle.click();
      sync();
      if (names && names.value.trim()) message.textContent = 'Finish making student files under On a device before switching.';
      else if (!present.hidden) present.focus();
    });
    buttons.append(present, share);
    // Keep the maker's actual word list, export handlers and availability rules.
    ['open-present-export', 'sr-open-present-export', 'sr-save-pptx'].forEach(function (id) {
      var action = document.getElementById(id);
      if (action) buttons.appendChild(action);
    });
    // 2026-12-12: Keep the maker's Teacher script reachable in Together and On a device modes
    // without moving it out of On paper (and after `share`, which stays the first button in Together).
    var scriptSrc = sheet.querySelector('#view-di-script, #print-di-script, #print-vocab-di-script, #print-maze-di-script, #print-choice-di-script, #sr-di-script, #print-pl-di-script, #preview-script, #download-script, #download-di-script, #download-routine');
    var scriptLabel = scriptSrc && (scriptSrc.id === 'download-script' || scriptSrc.id === 'preview-script')
      ? 'Teacher script (read-aloud)'
      : scriptSrc && scriptSrc.id === 'download-routine'
        ? 'Teacher routine (1 page)'
        : 'Teacher script';
    var togetherScript = null, deviceScript = null, teachFirstBar = null, teachFirstScript = null, teachFirstSounds = null;
    if (scriptSrc) {
      togetherScript = node('button', 'btn', scriptLabel);
      togetherScript.id = 'together-teacher-script';
      togetherScript.setAttribute('data-together-script', '1');
      togetherScript.hidden = !!scriptSrc.hidden || !!scriptSrc.disabled;
      togetherScript.addEventListener('click', function () {
        if (!scriptSrc.hidden && !scriptSrc.disabled) scriptSrc.click();
      });
      buttons.appendChild(togetherScript);
    }
    // 2026-12-12: Surface direct Sound Teaching Sequences (Watch · Say · Try) in Together and On a device modes
    // outside of Dynamic check, keeping `share` first in .output-together.
    var teachSrc = sheet.querySelector('#open-sound-teach');
    var togetherTeach = null, deviceTeach = null;
    if (teachSrc) {
      var teachLabel = String(teachSrc.textContent || 'Teach sounds (Watch \u00b7 Say \u00b7 Try)').trim();
      togetherTeach = node('button', 'btn', teachLabel);
      togetherTeach.id = 'together-teach-sounds';
      togetherTeach.setAttribute('data-together-sound-teach', '1');
      togetherTeach.hidden = !!teachSrc.hidden || !!teachSrc.disabled;
      togetherTeach.addEventListener('click', function () {
        if (!teachSrc.hidden && !teachSrc.disabled) teachSrc.click();
      });
      buttons.appendChild(togetherTeach);
    }
    if (scriptSrc || teachSrc) {
      teachFirstBar = node('div', 'teach-first-bar no-print');
      teachFirstBar.id = 'teach-first-bar';
      teachFirstBar.setAttribute('data-teach-first', '1');
      var tfHead = node('p', 'teach-first-title');
      tfHead.appendChild(node('strong', '', 'Teach first'));
      var tfNote = node('p', 'hint', 'Teach these items first. A page for you: what to say and do.');
      var tfBtns = node('div', 'teach-first-actions');
      if (scriptSrc) {
        teachFirstScript = node('button', 'btn', scriptLabel);
        teachFirstScript.id = 'teach-first-script';
        teachFirstScript.setAttribute('data-teach-first-script', '1');
        teachFirstScript.hidden = !!scriptSrc.hidden || !!scriptSrc.disabled;
        teachFirstScript.addEventListener('click', function () {
          if (!scriptSrc.hidden && !scriptSrc.disabled) scriptSrc.click();
        });
        tfBtns.appendChild(teachFirstScript);
      }
      if (teachSrc) {
        teachFirstSounds = node('button', 'btn', String(teachSrc.textContent || 'Teach sounds (Watch \u00b7 Say \u00b7 Try)').trim());
        teachFirstSounds.id = 'teach-first-sounds';
        teachFirstSounds.setAttribute('data-teach-first-sounds', '1');
        teachFirstSounds.hidden = !!teachSrc.hidden || !!teachSrc.disabled;
        teachFirstSounds.addEventListener('click', function () {
          if (!teachSrc.hidden && !teachSrc.disabled) teachSrc.click();
        });
        tfBtns.appendChild(teachFirstSounds);
      }
      teachFirstBar.append(tfHead, tfNote, tfBtns);
      teachFirstBar.hidden = save.hidden || ((!scriptSrc || !!scriptSrc.hidden || !!scriptSrc.disabled) && (!teachSrc || !!teachSrc.hidden || !!teachSrc.disabled));
      sheet.insertBefore(teachFirstBar, picker);
    }
    together.append(message, buttons);
    sheet.insertBefore(together, row);
    var more = node('details', 'output-more');
    more.appendChild(node('summary', '', 'More file options'));
    var extras = node('div', 'output-buttons');
    if (scriptSrc) {
      deviceScript = node('button', 'btn btn-small', scriptLabel);
      deviceScript.id = 'device-teacher-script';
      deviceScript.setAttribute('data-device-script', '1');
      deviceScript.hidden = !!scriptSrc.hidden || !!scriptSrc.disabled;
      deviceScript.addEventListener('click', function () {
        if (!scriptSrc.hidden && !scriptSrc.disabled) scriptSrc.click();
      });
      extras.appendChild(deviceScript);
    }
    if (teachSrc) {
      deviceTeach = node('button', 'btn btn-small', String(teachSrc.textContent || 'Teach sounds (Watch \u00b7 Say \u00b7 Try)').trim());
      deviceTeach.id = 'device-teach-sounds';
      deviceTeach.setAttribute('data-device-sound-teach', '1');
      deviceTeach.hidden = !!teachSrc.hidden || !!teachSrc.disabled;
      deviceTeach.addEventListener('click', function () {
        if (!teachSrc.hidden && !teachSrc.disabled) teachSrc.click();
      });
      extras.appendChild(deviceTeach);
    }
    var quickNaming = sheet.querySelector('#open-symbol-runner');
    if (quickNaming) extras.appendChild(quickNaming);
    var typingPractice = sheet.querySelector('#open-typing-practice');
    if (typingPractice) extras.appendChild(typingPractice);
    more.appendChild(extras);
    row.appendChild(more);
    // 2026-12-15: on a phone the Save row sits below these options. Repeat Save under "The file is ready".
    var readyHead = sheet.querySelector('[data-ready-heading]') || Array.prototype.filter.call(sheet.querySelectorAll('h3'), function (h) { return h.textContent.trim() === 'The file is ready'; })[0];
    var saveNear = null;
    if (readyHead) {
      saveNear = node('button', 'btn btn-primary save-near no-print', String(save.textContent || 'Save the file').trim());
      saveNear.style.marginTop = '12px';
      saveNear.hidden = true;
      saveNear.addEventListener('click', function () { if (!save.hidden && !save.disabled) save.click(); });
      readyHead.parentNode.appendChild(saveNear);
    }
    // Practice now and Add to Unit Playlist arrive only after a successful build.
    function collectActions() {
      var hint = sheet.querySelector('#practice-now-hint');
      if (hint && hint.parentNode === sheet) more.appendChild(hint);
      Array.prototype.forEach.call(row.querySelectorAll(':scope > :is(#practice-now, #make-second-form, [data-add-to-playlist])'), function (action) {
        extras.appendChild(action);
      });
    }
    function sync() {
      picker.hidden = save.hidden;
      if (saveNear) {
        saveNear.hidden = save.hidden || !!save.disabled;
        saveNear.textContent = String(save.textContent || 'Save the file').trim();
      }
      var named = names && !!names.value.trim();
      var url = preview.getAttribute('href') || '';
      var ready = !preview.hidden && !preview.disabled && (runner || /^packets-try\.html#blob:/.test(url));
      var toggle = sheet.querySelector('[data-class-switch]');
      share.hidden = !named || !toggle || toggle.hidden;
      buttons.classList.toggle('needs-shared-file', !!named);
      present.hidden = !!named || !ready;
      var hideScript = !scriptSrc || !!scriptSrc.hidden || !!scriptSrc.disabled;
      var hideTeach = !teachSrc || !!teachSrc.hidden || !!teachSrc.disabled;
      if (scriptSrc) {
        if (togetherScript) togetherScript.hidden = hideScript;
        if (deviceScript) deviceScript.hidden = hideScript;
        if (teachFirstScript) teachFirstScript.hidden = hideScript;
      }
      if (teachSrc) {
        if (togetherTeach) togetherTeach.hidden = hideTeach;
        if (deviceTeach) deviceTeach.hidden = hideTeach;
        if (teachFirstSounds) teachFirstSounds.hidden = hideTeach;
      }
      if (teachFirstBar) {
        teachFirstBar.hidden = save.hidden || (hideScript && hideTeach);
      }
      if (!runner) {
        if (present.hidden) present.removeAttribute('href');
        else present.href = url.replace('.html#', '.html?present=1#');
      }
      message.textContent = named
        ? (share.hidden ? 'Clear the code names under On a device before presenting.' : 'Switch to a shared file to keep student code names off the screen. You can restore your selection under On a device.')
        : ready ? 'Keep this tab open. In the new tab, use the arrow at the top for teacher tools or to end the presentation.' : 'The presentation needs a working preview.';
    }
    function choose(value) {
      sheet.setAttribute('data-output', value);
      if (value === 'paper' && paper.tagName === 'DETAILS') paper.open = true;
      sync();
    }
    [['device', 'On a device'], ['paper', 'On paper'], ['together', 'Together']].forEach(function (pair) {
      var label = node('label'), radio = node('input');
      radio.type = 'radio';
      radio.name = 'packet-output';
      radio.value = pair[0];
      radio.checked = pair[0] === (teaching ? 'together' : 'device');
      radio.addEventListener('change', function () { if (radio.checked) choose(radio.value); });
      label.append(radio, node('span', '', pair[1]));
      choices.appendChild(label);
    });
    collectActions();
    new window.MutationObserver(collectActions).observe(row, { childList: true });
    var availability = new window.MutationObserver(sync);
    availability.observe(preview, { attributes: true, attributeFilter: ['href', 'hidden', 'disabled'] });
    availability.observe(save, { attributes: true, attributeFilter: ['hidden', 'disabled'] });
    if (scriptSrc) availability.observe(scriptSrc, { attributes: true, attributeFilter: ['hidden', 'disabled'] });
    if (teachSrc) availability.observe(teachSrc, { attributes: true, attributeFilter: ['hidden', 'disabled'] });
    if (names) names.addEventListener('input', function () {
      // The maker and class-list controls update from this same event.
      Promise.resolve().then(sync);
    });
    choose(teaching ? 'together' : 'device');

    var contents = sheet.querySelector('#summary-more, #summary-list');
    if (contents) {
      var review = node('details', 'output-review');
      review.appendChild(node('summary', '', contents.id === 'summary-more' ? 'Review words and activities' : 'Review what is in the file'));
      contents.parentNode.insertBefore(review, contents);
      review.appendChild(contents);
      var omitted = sheet.querySelector('a[href="#summary-list"]');
      if (omitted) omitted.addEventListener('click', function () { review.open = true; });
    }
  }
  setupOutput();
  // Quiet link to "What Packets is based on" inside maker "About this page" folds.
  var aboutBody = document.querySelector('#about-page .about-body');
  if (aboutBody && !aboutBody.querySelector('a[href="packets-research.html"]')) {
    var researchNote = document.createElement('p');
    researchNote.className = 'hint';
    researchNote.appendChild(document.createTextNode('Published teaching guides and limits: '));
    var researchLink = document.createElement('a');
    researchLink.href = 'packets-research.html';
    researchLink.textContent = 'What Packets is based on';
    researchNote.appendChild(researchLink);
    researchNote.appendChild(document.createTextNode('.'));
    aboutBody.appendChild(researchNote);
  }
  // 2026-12-10: each subject is a real group (role="group", named by its label), so a screen reader says the subject a link
  // belongs to. The label was hidden from assistive technology before, which left 22 links in one unbroken list.
  Array.prototype.forEach.call(document.querySelectorAll('details.top-menu > nav'), function (nav, navIndex) {
    if (!nav || nav.hasAttribute('data-static-menu')) return;
    var existingCurrent = nav.querySelector('a[aria-current="page"]');
    var activeHref = (existingCurrent && existingCurrent.getAttribute('href')) || currentFile;
    if (activeHref) activeHref = String(activeHref).split('#')[0].split('?')[0].split('/').pop().toLowerCase();
    var frag = document.createDocumentFragment();
    TOP_MENU_GROUPS.forEach(function (grp, groupIndex) {
      var box = document.createElement('div');
      var lbl = document.createElement('span');
      var id = 'top-menu-g' + (navIndex ? navIndex + '-' : '') + (groupIndex + 1);
      box.className = 'top-menu-group';
      box.setAttribute('role', 'group');
      box.setAttribute('aria-labelledby', id);
      lbl.className = 'top-menu-label';
      lbl.id = id;
      lbl.textContent = grp.label;
      box.appendChild(lbl);
      grp.links.forEach(function (pair) {
        var a = document.createElement('a');
        a.href = pair[0];
        a.textContent = pair[1];
        if (activeHref && pair[0].toLowerCase() === activeHref) a.setAttribute('aria-current', 'page');
        box.appendChild(a);
      });
      frag.appendChild(box);
    });
    nav.textContent = '';
    var searchWrap = document.createElement('div');
    searchWrap.className = 'top-menu-search-wrap';
    var searchLbl = document.createElement('label');
    searchLbl.className = 'sr-only';
    var searchId = 'top-menu-search-' + (navIndex + 1);
    searchLbl.setAttribute('for', searchId);
    searchLbl.textContent = 'Filter tools in this menu';
    var searchInp = document.createElement('input');
    searchInp.type = 'search';
    searchInp.id = searchId;
    searchInp.className = 'top-menu-search';
    searchInp.placeholder = 'Filter tools\u2026';
    searchInp.autocomplete = 'off';
    var searchStatus = document.createElement('span');
    searchStatus.className = 'top-menu-search-status';
    searchStatus.setAttribute('role', 'status');
    searchStatus.setAttribute('aria-live', 'polite');
    searchStatus.hidden = true;
    searchWrap.append(searchLbl, searchInp, searchStatus);
    nav.appendChild(searchWrap);
    nav.appendChild(frag);
    var menuGroups = Array.prototype.slice.call(nav.querySelectorAll('.top-menu-group'));
    function filterTopMenu() {
      var q = String(searchInp.value || '').trim().toLowerCase();
      var shown = 0;
      menuGroups.forEach(function (grpEl) {
        var lblEl = grpEl.querySelector('.top-menu-label');
        var groupLabel = lblEl ? String(lblEl.textContent || '').toLowerCase() : '';
        var links = Array.prototype.slice.call(grpEl.querySelectorAll('a'));
        var grpMatches = 0;
        links.forEach(function (a) {
          var hit = !q || String(a.textContent || '').toLowerCase().indexOf(q) >= 0 || groupLabel.indexOf(q) >= 0;
          a.hidden = !hit;
          if (hit) { grpMatches += 1; shown += 1; }
        });
        if (lblEl) lblEl.hidden = q.length > 0 && grpMatches === 0;
      });
      if (!q) {
        searchStatus.hidden = true;
        searchStatus.textContent = '';
      } else {
        searchStatus.hidden = false;
        searchStatus.textContent = shown ? (shown + ' tool' + (shown === 1 ? '' : 's')) : 'No matches';
      }
    }
    searchInp.addEventListener('input', filterTopMenu);
    searchInp.addEventListener('keydown', function (ev) {
      if ((ev.key === 'Escape' || ev.key === 'Esc') && searchInp.value) {
        ev.preventDefault();
        ev.stopPropagation();
        searchInp.value = '';
        filterTopMenu();
        return;
      }
      if (ev.key === 'ArrowDown' || ev.key === 'Enter') {
        var visibleLinks = Array.prototype.filter.call(nav.querySelectorAll('a'), function (a) { return !a.hidden; });
        if (!visibleLinks.length) return;
        if (ev.key === 'ArrowDown') {
          ev.preventDefault();
          if (visibleLinks[0].focus) visibleLinks[0].focus();
        } else if (ev.key === 'Enter' && searchInp.value.trim()) {
          ev.preventDefault();
          visibleLinks[0].click();
        }
      }
    });
    var parentDetails = nav.parentElement;
    if (parentDetails && parentDetails.tagName === 'DETAILS') {
      parentDetails.addEventListener('toggle', function () {
        if (!parentDetails.open && searchInp.value) {
          searchInp.value = '';
          filterTopMenu();
        }
      });
    }
  });
  if (document.addEventListener) {
    var openMenus = function () { return Array.prototype.slice.call(document.querySelectorAll('details.top-menu[open]')); };
    document.addEventListener('keydown', function (event) {
      if (event.isComposing || event.keyCode === 229) return;
      if (event.key !== 'Escape' && event.key !== 'Esc') return;
      var menus = openMenus();
      if (!menus.length) return;
      menus.forEach(function (menu) {
        var button = menu.querySelector('summary');
        var inside = menu.contains(document.activeElement);
        menu.open = false;
        if (inside && button && button.focus) button.focus();
      });
      if (typeof event.preventDefault === 'function') event.preventDefault();
      if (typeof event.stopImmediatePropagation === 'function') event.stopImmediatePropagation();
    });
    document.addEventListener('click', function (event) {
      openMenus().forEach(function (menu) { if (!menu.contains(event.target)) menu.open = false; });
    });
    document.addEventListener('focusin', function (event) {
      openMenus().forEach(function (menu) { if (!menu.contains(event.target)) menu.open = false; });
    });
    var clampMenu = function (menu) {
      if (!menu || !menu.open) return;
      var nav = menu.querySelector('nav');
      if (!nav || !nav.getBoundingClientRect) return;
      nav.style.marginLeft = '';
      nav.style.marginRight = '';
      var rect = nav.getBoundingClientRect();
      var vw = window.innerWidth || (document.documentElement && document.documentElement.clientWidth) || 0;
      if (!vw) return;
      var margin = 12;
      var rightAnchored = false;
      try {
        var cs = window.getComputedStyle && window.getComputedStyle(nav);
        rightAnchored = !!(cs && cs.left === 'auto' && cs.right !== 'auto');
      } catch (_) {}
      if (rect.left < margin) {
        if (rightAnchored) nav.style.marginRight = Math.round(rect.left - margin) + 'px';
        else nav.style.marginLeft = Math.round(margin - rect.left) + 'px';
      } else if (rect.right > vw - margin) {
        if (rightAnchored) nav.style.marginRight = Math.round(rect.right - (vw - margin)) + 'px';
        else nav.style.marginLeft = Math.round((vw - margin) - rect.right) + 'px';
      }
    };
    Array.prototype.forEach.call(document.querySelectorAll('details.top-menu'), function (menu) {
      menu.addEventListener('toggle', function () { clampMenu(menu); });
    });
    if (window.addEventListener) {
      window.addEventListener('resize', function () { openMenus().forEach(clampMenu); });
    }
  }

  // 6. Air-gapped Mode A (--offline-only) runtime adaptation.
  //    Active ONLY when build_packets_site.cjs --offline-only stamps <meta name="alloflow-offline-only" content="1">.
  //    Prunes links/buttons to omitted outbound pages so air-gapped district sites have zero 404s,
  //    and routes all 14 studios' #form-title=&form-lines= quiz handoffs to packets-quiz-export.html.
  var OFFLINE_OMITTED_PAGES = {
    'classroom-import.html': 1,
    'packets-drive.html': 1,
    'packets-feedback.html': 1,
    'packets-pictures.html': 1,
    'packets-vocab-lookup.html': 1,
    'packets-voice.html': 1,
  };
  var offlineOnlyMeta = document.querySelector('meta[name="alloflow-offline-only"]');
  var isOfflineOnly = !!(offlineOnlyMeta && String(offlineOnlyMeta.getAttribute('content') || '').trim() === '1');
  var fileHint = document.getElementById('practice-file-hint');
  var localPractice = at && (at.protocol === 'file:' ||
    (/^(?:localhost|127\.0\.0\.1|\[::1\])$/.test(host) && /^\/app\//.test(at.pathname)));
  if (fileHint && (isOfflineOnly || localPractice)) {
    fileHint.textContent = 'These tools are included here. Save the student file (.html) separately and keep the returned results (.csv) for review.';
  }
  if (fileHint && localPractice) {
    var launcher = document.querySelector('#what .how a[href="packets-open.html"]');
    if (launcher && launcher.parentNode.tagName === 'P') {
      var instructions = launcher.parentNode;
      instructions.textContent = 'Open the downloaded file in a browser or choose ';
      instructions.appendChild(launcher);
      instructions.appendChild(document.createTextNode(' and select the saved student file (.html). The launcher is included here.'));
    }
  }

  function extractPageName(href) {
    var raw = String(href || '').trim();
    if (!raw || /^(?:https?:|mailto:|tel:|javascript:|#)/i.test(raw)) return '';
    return raw.split('#')[0].split('?')[0].split('/').pop().toLowerCase();
  }

  function rewriteOfflineHref(href) {
    if (!isOfflineOnly) return String(href || '');
    var raw = String(href || '').trim();
    var page = extractPageName(raw);
    if (!page || !Object.prototype.hasOwnProperty.call(OFFLINE_OMITTED_PAGES, page)) return raw;
    if (page === 'packets-drive.html') {
      var hashIdx = raw.indexOf('#');
      var hash = hashIdx >= 0 ? raw.slice(hashIdx) : '';
      return 'packets-quiz-export.html' + hash;
    }
    return '';
  }

  function applyOfflineOnlyPrune(root) {
    if (!isOfflineOnly) return;
    var scope = root || document;
    Array.prototype.forEach.call(scope.querySelectorAll('a[href]'), function (a) {
      var rawHref = a.getAttribute('href') || '';
      if (/^https:\/\/script\.new(?:\/|$|\?|#)/i.test(rawHref) || a.hasAttribute('data-math-studio-download-link')) {
        a.hidden = true;
        var outParent = a.parentElement;
        if (outParent && outParent.tagName === 'LI') {
          var visSib = Array.prototype.some.call(outParent.children, function (c) { return !c.hidden; });
          var ownTxt = '';
          Array.prototype.forEach.call(outParent.childNodes, function (n) { if (n.nodeType === 3) ownTxt += String(n.nodeValue || '').trim(); });
          if (!visSib && !ownTxt) outParent.hidden = true;
        }
        return;
      }
      var page = extractPageName(rawHref);
      if (!page || !Object.prototype.hasOwnProperty.call(OFFLINE_OMITTED_PAGES, page)) return;
      if (page === 'packets-drive.html') {
        var hasFormHash = /#form-(?:title|lines)=/i.test(rawHref);
        var isNavOrBtn = a.classList.contains('top-link') || a.classList.contains('btn') || /form|quiz/i.test(a.textContent || '');
        if (hasFormHash || isNavOrBtn) {
          a.setAttribute('href', rewriteOfflineHref(rawHref));
          if (/google\s+drive|google\s+form/i.test(a.textContent || '')) {
            a.textContent = 'Offline Quiz & Paper Builder';
          }
          return;
        }
      }
      a.hidden = true;
      var li = a.parentElement;
      if (li && li.tagName === 'LI') {
        var visibleSiblings = Array.prototype.some.call(li.children, function (c) { return !c.hidden; });
        var ownText = '';
        Array.prototype.forEach.call(li.childNodes, function (n) { if (n.nodeType === 3) ownText += String(n.nodeValue || '').trim(); });
        if (!visibleSiblings && !ownText) li.hidden = true;
      } else if (li && li.tagName === 'P' && page === 'packets-drive.html' && li.classList.contains('small')) {
        if (!li.querySelector('a:not([hidden]), button:not([hidden])')) li.hidden = true;
      }
    });
    Array.prototype.forEach.call(scope.querySelectorAll('button'), function (btn) {
      var id = String(btn.id || '');
      if (btn.hasAttribute('data-offline-hide') || btn.hasAttribute('data-send-to-drive') || btn.hasAttribute('data-classroom-import') ||
          /(?:send-drive|practice-drive|drive-send|-to-drive|send-[a-z0-9-]+-drive|classroom-import-btn)$/i.test(id)) {
        btn.hidden = true;
        return;
      }
      if (/(?:open-form|open-drive-form|drive-form)$/i.test(id) && /google\s+form/i.test(btn.textContent || '')) {
        btn.textContent = 'Open in Offline Quiz & Paper Builder';
      }
    });
    // Hide Class Mailbox live-link panel in Make for my class (packets-class.html) on air-gapped builds.
    var mbDetails = scope.querySelector ? scope.querySelector('details#connected') : null;
    if (mbDetails && mbDetails.querySelector('#endpoint') && mbDetails.querySelector('#connect')) {
      mbDetails.hidden = true;
      if (mbDetails.parentNode && !mbDetails.parentNode.querySelector('[data-offline-airgap-note="true"]')) {
        var mbNote = document.createElement('p');
        mbNote.className = 'small';
        mbNote.setAttribute('data-offline-airgap-note', 'true');
        mbNote.textContent = 'Air-gapped school site: Class Mailbox private links and Google Drive uploads are turned off. Save offline student .html files or use Sealed QR codes.';
        mbDetails.parentNode.insertBefore(mbNote, mbDetails.nextSibling);
      }
    }
    // Disable Hugging Face computer-voice download on Read-Along (packets-read-along.html) while keeping microphone & Device Voice active.
    var getVoiceBtn = scope.querySelector ? scope.querySelector('button#get-voice') : null;
    if (getVoiceBtn) {
      getVoiceBtn.hidden = true;
      getVoiceBtn.disabled = true;
      var voiceSelect = scope.querySelector('#f-voice');
      if (voiceSelect) voiceSelect.disabled = true;
      var hearSample = scope.querySelector('#hear-sample');
      if (hearSample) { hearSample.hidden = true; hearSample.disabled = true; }
      var voiceHint = scope.querySelector('#get-voice-hint');
      if (voiceHint) {
        voiceHint.setAttribute('data-offline-voice-note', 'true');
        voiceHint.textContent = 'Computer voice downloads are turned off on this air-gapped school site. Record with your microphone in Step 3, or save with Device Voice.';
      }
    }
  }

  if (isOfflineOnly) {
    applyOfflineOnlyPrune(document);
    if (typeof window.open === 'function') {
      var nativeOpen = window.open.bind(window);
      window.open = function (url, target, features) {
        var nextUrl = url;
        if (typeof url === 'string') {
          var page = extractPageName(url);
          if (page && Object.prototype.hasOwnProperty.call(OFFLINE_OMITTED_PAGES, page)) {
            nextUrl = rewriteOfflineHref(url);
            if (!nextUrl) return null;
          }
        }
        return nativeOpen(nextUrl, target, features);
      };
    }
  }

  // Hub directory search + grade/role filter chips on packets.html (dynamically enhanced, purely client-side, zero network).
  (function initHubDirectoryFilter() {
    var toolsRoot = document.getElementById('tools');
    if (!toolsRoot || !document.getElementById('start')) return;
    var bar = document.getElementById('hub-filter-bar');
    if (!bar) {
      bar = document.createElement('div');
      bar.className = 'hub-filter-bar';
      bar.id = 'hub-filter-bar';
      bar.setAttribute('role', 'search');
      bar.setAttribute('aria-label', 'Filter Packets tools');
      var lbl = document.createElement('label');
      lbl.className = 'sr-only';
      lbl.setAttribute('for', 'hub-search');
      lbl.textContent = 'Find a Packets tool';
      var inp = document.createElement('input');
      inp.type = 'search';
      inp.id = 'hub-search';
      inp.className = 'hub-search-input';
      inp.placeholder = 'Search tools (e.g., comprehension, morphology, phonics, math, AAC, SEL)\u2026';
      inp.autocomplete = 'off';
      var chipRow = document.createElement('div');
      chipRow.className = 'hub-filter-chips';
      chipRow.setAttribute('role', 'group');
      chipRow.setAttribute('aria-label', 'Filter by grade or area');
      [
        ['all', 'All tools'],
        ['k5', 'Grades K\u20135'],
        ['612', 'Grades 6\u201312'],
        ['math', 'Math & STEM'],
        ['sped', 'Special Ed & AAC'],
        ['teacher', 'Teacher & IT'],
      ].forEach(function (pair, idx) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'hub-chip';
        b.setAttribute('data-hub-filter', pair[0]);
        b.setAttribute('aria-pressed', idx === 0 ? 'true' : 'false');
        b.textContent = pair[1];
        chipRow.appendChild(b);
      });
      var st = document.createElement('p');
      st.id = 'hub-filter-status';
      st.className = 'hub-filter-status';
      st.setAttribute('role', 'status');
      st.setAttribute('aria-live', 'polite');
      st.hidden = true;
      var clearBtn = document.createElement('button');
      clearBtn.type = 'button';
      clearBtn.id = 'hub-filter-clear';
      clearBtn.className = 'btn btn-small';
      clearBtn.textContent = 'Clear filters';
      clearBtn.hidden = true;
      var statusRow = document.createElement('div');
      statusRow.className = 'hub-filter-status-row';
      statusRow.append(st, clearBtn);
      bar.append(lbl, inp, chipRow, statusRow);
      toolsRoot.insertBefore(bar, toolsRoot.firstChild);
    }
    var input = document.getElementById('hub-search');
    var status = document.getElementById('hub-filter-status');
    var clearFilterBtn = document.getElementById('hub-filter-clear');
    if (!input) return;
    var chips = Array.prototype.slice.call(bar.querySelectorAll('[data-hub-filter]'));
    var goalItems = Array.prototype.slice.call(toolsRoot.querySelectorAll('.goal-item'));
    var foldItems = Array.prototype.slice.call(toolsRoot.querySelectorAll('.door-more-list > li'));
    var folds = Array.prototype.slice.call(toolsRoot.querySelectorAll('details.door-fold'));
    var activeTag = 'all';

    function tagsForItem(el) {
      var hrefs = Array.prototype.map.call(el.querySelectorAll('a[href]'), function (a) { return String(a.getAttribute('href') || '').toLowerCase(); }).join(' ');
      var txt = (String(el.textContent || '') + ' ' + hrefs).toLowerCase();
      var t = { all: true };
      if (/packets-(?:literacy\.html|typing|pathway|make|sound-check|cat|literacy-cbm|symbol-runner|story-trail|chain-teach|spelling-teach|fluency-teach|read-along|vocab|maze|math\.html|math-pathway|math-practice|check|manipulatives|math-routines|math-studio|math-teach|place-value-teach|area-model-teach|word-problem-teach|fraction-teach|time-teach|number-line-teach)/.test(hrefs)) t.k5 = true;
      if (/packets-(?:literacy\.html|typing|pathway|comprehension|morphology|grammar|my-progress|vocab|maze|choice|playlist|packs|sentence-teach|morphology-teach|fluency-teach|math\.html|math-pathway|math-placement|math-secondary|balance-teach)/.test(hrefs) || /6–12|6-12|secondary|high school|multisyllabic|syntax|morphology|comprehension/.test(txt)) t['612'] = true;
      if (/packets-(?:math\.html|math-pathway|math|check|manipulatives|stem|ratio-teach|coord-teach|geom-teach|data-teach|graphcalc|algebra|stats|calculus|place-value|area-model|word-problem|fraction|time|balance|number-line)/.test(hrefs)) t.math = true;
      if (el.closest('#more-stem') || /packets-(?:ratio|coord|data|geom)-teach/.test(hrefs)) t['612'] = true;
      if (/packets-(?:typing|life-skills|aac|sel|choice|read-along|present-export|pictures)/.test(hrefs) || /udl|aac|calm|life skills|focus|switch/.test(txt)) t.sped = true;
      if (/packets-(?:class|reading-plan|district-console|projector|desk-cards|pilot-kit|vpat|typing-vpat|lesson-block|week-planner|quiz-export|packs|playlist|compile|results|rti|qr|it|verify|district-setup|voice|present-export|pictures)|-teach\.html/.test(hrefs)) t.teacher = true;
      return t;
    }

    var allEntries = goalItems.concat(foldItems).filter(function (el) {
      // A search or a reset must never restore an omitted tool in an offline-only build.
      if (!isOfflineOnly || !el.querySelector('a[hidden]') || el.querySelector('a[href]:not([hidden])')) return true;
      el.hidden = true;
      return false;
    }).map(function (el) {
      return { el: el, text: String(el.textContent || '').toLowerCase(), tags: tagsForItem(el), fold: el.closest('details.door-fold') };
    });

    function applyFilter() {
      var q = String(input.value || '').trim().toLowerCase();
      var filtering = activeTag !== 'all' || q.length > 0;
      var shown = 0;
      allEntries.forEach(function (entry) {
        var matchTag = activeTag === 'all' || !!entry.tags[activeTag];
        var matchQ = !q || entry.text.indexOf(q) >= 0;
        var vis = matchTag && matchQ;
        entry.el.hidden = !vis;
        if (vis) shown++;
      });
      folds.forEach(function (fold) {
        var listItems = fold.querySelectorAll('.door-more-list > li');
        var visibleInside = Array.prototype.some.call(listItems, function (li) { return !li.hidden; });
        fold.hidden = filtering && !visibleInside;
        if (filtering && visibleInside) fold.open = true;
      });
      var goalPicker = toolsRoot.querySelector('.goal-picker');
      if (goalPicker) {
        var anyGoal = goalItems.some(function (li) { return !li.hidden; });
        goalPicker.hidden = filtering && !anyGoal;
      }
      if (clearFilterBtn) clearFilterBtn.hidden = !filtering;
      if (status) {
        if (!filtering) {
          status.hidden = true;
          status.textContent = '';
        } else {
          status.hidden = false;
          status.textContent = shown
            ? ('Showing ' + shown + ' matching tool' + (shown === 1 ? '' : 's') + '.')
            : 'No matching tools found. Clear the search or select All tools.';
        }
      }
    }

    chips.forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeTag = String(btn.getAttribute('data-hub-filter') || 'all');
        chips.forEach(function (b) { b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'); });
        applyFilter();
      });
    });
    input.addEventListener('input', applyFilter);
    input.addEventListener('keydown', function (ev) {
      if ((ev.key === 'Escape' || ev.key === 'Esc') && input.value) {
        ev.preventDefault();
        input.value = '';
        applyFilter();
      }
    });
    if (clearFilterBtn) {
      clearFilterBtn.addEventListener('click', function () {
        input.value = '';
        activeTag = 'all';
        chips.forEach(function (b, idx) { b.setAttribute('aria-pressed', idx === 0 ? 'true' : 'false'); });
        applyFilter();
        input.focus();
      });
    }

    // Instant front-door quick-finder right on #start so teachers & students can jump to any tool in 1 second.
    var startNav = document.getElementById('start');
    var firstChoices = startNav && startNav.querySelector('.guide-choices');
    if (startNav && firstChoices && !document.getElementById('home-quick-find')) {
      var qf = document.createElement('div');
      qf.className = 'home-quick-find';
      qf.id = 'home-quick-find';
      qf.setAttribute('role', 'search');
      qf.setAttribute('aria-label', 'Quick-find any Packets tool');
      var qfLbl = document.createElement('label');
      qfLbl.className = 'sr-only';
      qfLbl.setAttribute('for', 'home-quick-find-input');
      qfLbl.textContent = 'Jump directly to any Packets tool';
      var qfRow = document.createElement('div');
      qfRow.className = 'home-quick-find-row';
      var qfInp = document.createElement('input');
      qfInp.type = 'search';
      qfInp.id = 'home-quick-find-input';
      qfInp.className = 'hub-search-input';
      qfInp.placeholder = 'Search tools, IEP goals, or supports (e.g. fractions, braille, AAC, ORF)';
      qfInp.autocomplete = 'off';
      var qfKbd = document.createElement('kbd');
      qfKbd.className = 'home-quick-find-kbd';
      qfKbd.setAttribute('aria-hidden', 'true');
      qfKbd.title = 'Press / or Ctrl+K to search';
      qfKbd.textContent = '/';
      var qfClear = document.createElement('button');
      qfClear.type = 'button';
      qfClear.className = 'btn btn-small';
      qfClear.textContent = 'Clear';
      qfClear.hidden = true;
      qfRow.append(qfInp, qfKbd, qfClear);
      var qfPills = document.createElement('div');
      qfPills.className = 'home-quick-find-pills';
      qfPills.id = 'home-quick-find-pills';
      qfPills.setAttribute('role', 'group');
      qfPills.setAttribute('aria-label', 'Filter tools by grade or support');
      var QF_FILTERS = [
        ['all', 'All'],
        ['k2', 'K\u20132'],
        ['g35', '3\u20135'],
        ['g612', '6\u201312'],
        ['adult', 'Adult'],
        ['audio', 'Studio audio'],
        ['multilingual', 'Multilingual'],
        ['braille', 'Braille & low vision'],
        ['switch', 'Switch & motor'],
        ['teach', 'Live DI teach'],
      ];
      var activeQfFilter = 'all';
      var qfPillBtns = [];
      QF_FILTERS.forEach(function (pair, idx) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn btn-small home-qf-pill';
        btn.setAttribute('data-qf-filter', pair[0]);
        btn.setAttribute('aria-pressed', idx === 0 ? 'true' : 'false');
        btn.textContent = pair[1];
        btn.addEventListener('click', function () {
          activeQfFilter = (activeQfFilter === pair[0] && pair[0] !== 'all') ? 'all' : pair[0];
          qfPillBtns.forEach(function (b) {
            b.setAttribute('aria-pressed', b.getAttribute('data-qf-filter') === activeQfFilter ? 'true' : 'false');
          });
          updateQuickFind();
        });
        qfPillBtns.push(btn);
        qfPills.appendChild(btn);
      });
      var qfStatus = document.createElement('p');
      qfStatus.className = 'hub-filter-status';
      qfStatus.setAttribute('role', 'status');
      qfStatus.setAttribute('aria-live', 'polite');
      qfStatus.hidden = true;
      var qfList = document.createElement('ul');
      qfList.className = 'home-quick-find-results';
      qfList.hidden = true;
      qf.append(qfLbl, qfRow, qfPills, qfStatus, qfList);
      var searchHost = startNav.querySelector('.guide-search');
      if (searchHost) searchHost.prepend(qf);
      else startNav.appendChild(qf);

      var catalog = [];
      var seenHref = Object.create(null);
      var trailPlaces = {
        beach: 'beach shore seaside coast sand crab kite dot',
        ocean: 'ocean sea underwater reef turtle coral nori',
        space: 'outer space planets moon rocket spaceship rover luma orbit',
        cave: 'cave caves caving spelunking underground crystal bat echo',
        dino: 'dino dinos dinosaur dinosaurs prehistoric footprints tracks moss valley',
        forest: 'forest rainforest jungle tropical vine toucan sunny woodpecker drummer',
        arctic: 'arctic polar snow ice frost fox northern aurora borealis',
        castle: 'castle medieval party dragon ruby mouse shadow mystery'
      };
      // Keep generic searches open. An explicit creative activity can start
      // without the learner answering a question or changing a practice score.
      var trailArt = {
        beach: { label:'Decorate a kite', terms:'decorate decoration decorations tail' },
        ocean: { label:'Lead a reef parade', terms:'parade' },
        space: { label:'Send a signal', terms:'signal secret lights' },
        cave: { label:'Make a crystal song', terms:'song tune music' },
        dino: { label:'Stamp a track trail', terms:'stamp stamps stamping' },
        forest: { label:'Make a forest beat', terms:'beat beats rhythm rhythms clap' },
        arctic: { label:'Paint the northern lights', terms:'paint painting' },
        castle: { label:'Design a royal banner', terms:'banner banners royal shield crown' }
      };
      var placeNames = Object.keys(trailPlaces);
      var trailBooks = {
        beach:'the wobbly kite', ocean:'the reef reunion', space:'a light for luma', cave:'the crystal song',
        dino:'the shrinking tracks', forest:'the hidden drummer', arctic:'the lights below', castle:'a giant at the party'
      };
      var trailNames = {dino:'Dinosaurs',forest:'Rainforest'};
      var fileTerms = {
        'pae-study.html': 'adult education learning lab waitlist waiting list esol english hiset diploma citizenship jobs work digital skills',
        'packets-literacy.html': 'literacy hub reading hub chooser compare all literacy reading tools K-12 adult phonics decoding fluency orf nwf lnf ran sound skills word reading cat maze vocabulary comprehension morphology grammar syntax writing spelling read-along story trail',
        'packets-literacy-cbm.html': 'reading fluency checks 1-minute cbm orf oral reading fluency nwf nonsense word fluency lnf letter naming ran rapid automatized naming',
        'packets-math.html': 'math hub chooser compare all math tools K-12 AP fractions equations place value clocks area model slope geometry statistics calculus make 10 subitizing money',
        'packets-math-pathway.html': 'guided math pathway steps 1 20 cra manipulatives spiral review high school rti sat psat algebra geometry statistics',
        'packets-math-practice.html': 'math facts addition subtraction multiplication division cover copy compare rehearsal fact families untimed',
        'packets-check.html': 'timed math check probe quantity discrimination missing number fluency computation dcpm parallel forms',
        'packets-manipulatives.html': 'base ten blocks fraction bars number line balance scale clock elapsed time area model arrays visual manipulatives',
        'packets-math-routines.html': 'visual math lessons 23 worked examples three day mixed review remainders fractions decimals percents systems quadratics',
        'packets-math-studio.html': 'math intervention studio 18 explicit elementary lessons wwc teacher board delayed checks',
        'packets-math-placement.html': 'grades 6 12 math placement 3 strand practice track bridge builder stretch rational algebra geometry data',
        'packets-math-secondary.html': 'secondary math practice maker 33 units 7 performance tasks equations inequalities slope pythagorean auto solver tier 1',
        'packets-symbol-runner.html': 'quick naming letters sounds digits numbers 0 9 teens tens make 10 doubles squares subitizing dots stroop',
        'packets-life-skills.html': 'life skills transition money coins bills making change budgeting grocery transit bus train schedules calendar',
        'packets-stem-lab.html': 'stem quick checks 12 ccss math exploration sheets geometry area perimeter angle data graph explorer circuit forces',
        'packets-graphcalc.html': 'graphing calculator functions plot intersections sliders tables derivatives audio graph sonification math',
        'packets-algebra.html': 'algebra equation lab balance scale symbolic solver factoring quadratics math',
        'packets-stats.html': 'statistics data lab histograms box plots t-test anova correlation regression residuals ap stats math',
        'packets-calculus.html': 'calculus derivatives riemann sums definite integrals tangent slopes ap calc math',
        'packets-story-trail.html': 'storybooks stories adventure village read together reading phonics spelling vocabulary word meanings math facts fractions clocks make 10 creative activity science ' +
          placeNames.map(function (id) { return trailPlaces[id] + ' ' + trailBooks[id] + ' ' + trailArt[id].label + ' ' + trailArt[id].terms; }).join(' '),
        'packets-typing.html': 'accessible keyboard keyboarding touch type home row keys motor typing practice K–12',
        'packets-stem-suite.html': 'NGSS STEM labs science physics math biology chemistry',
        'packets-projector.html': 'classroom smartboard launch wall student links',
        'packets-pilot-kit.html': 'school district six week pilot in a box',
        'packets-my-progress.html': 'my reading and math progress students typing',
        'packets-open.html': 'open a saved practice file .html downloaded teacher file launcher offline',
        'packets-quiz-export.html': 'make a quiz builder write questions download .html print braille brf aph large print tvi exit ticket',
        'packets-results.html': 'read returned results .csv spreadsheet answers import student file iep progress report',
        'packets-district-console.html': 'track my classroom progress monitoring reading math minutes pathway steps multiple classes school district progress console',
        'packets-aac.html': 'aac communication board fitzgerald core fringe switch scanning single switch two switch bilingual spanish french portuguese arabic somali speech therapy slp non-speaking studio audio',
        'packets-sel.html': 'focus calm down first then visual timer checklist executive function regulation break cards sensory udl reflection iep behavior',
        'packets-make.html': 'phonics letter sounds cvc digraphs vowel teams r-controlled blending segmenting rhyming spelling dictation dynamic check dyslexia orton gillingham studio audio multilingual',
        'packets-pathway.html': 'guided reading pathway steps 1 16 decodable mini-books karaoke read aloud placement spiral review dyslexia studio audio multilingual',
        'packets-sound-check.html': 'phonemic awareness sound skills check rhyming initial final blending segmenting substitution iep screener studio audio',
        'packets-cat.html': 'word reading check decoding adaptive screener phonics levels placement iep studio audio',
        'packets-maze.html': 'maze reading comprehension 3 minute cbm cloze progress monitoring iep large print braille',
        'packets-read-along.html': 'read aloud passage karaoke sentence highlighting voice audio dyslexia low vision',
        'packets-comprehension.html': 'guided reading comprehension grades 2 12 split pane evidence look back strategy reflection studio audio multilingual',
        'packets-morphology.html': 'multisyllabic words prefixes roots suffixes syllables decoding grades 3 12 studio audio',
        'packets-grammar.html': 'grammar syntax clauses sentence combining editing academic language grades 3 12 studio audio',
        'packets-vocab.html': 'vocabulary word cards cognates bilingual 22 languages studio audio large print',
        'packets-packs.html': 'starter packs 67 ready made oer bundles k-12 reading math stem aac sel braille aph large print multilingual',
        'packets-class.html': 'make for my class differentiation roster tiered groups udl defaults mailbox',
        'packets-vpat.html': 'vpat accessibility wcag screen reader nvda jaws voiceover braille section 508 it brief',
        'packets-typing-vpat.html': 'typing accessibility vpat motor one hand switch screen reader',
        'allopedia-k3.html': 'allopedia k-3 kids encyclopedia picture dictionary science animals earth space studio audio spanish french portuguese arabic somali multilingual'
      };
      var fileTags = {
        'packets-make.html': ['k2', 'g35', 'audio', 'multilingual', 'braille'],
        'packets-pathway.html': ['k2', 'g35', 'audio', 'multilingual', 'braille'],
        'packets-math-pathway.html': ['k2', 'g35', 'g612', 'audio', 'multilingual', 'braille'],
        'packets-story-trail.html': ['k2', 'g35', 'audio', 'braille'],
        'packets-sound-check.html': ['k2', 'audio', 'braille'],
        'packets-cat.html': ['k2', 'g35', 'g612', 'audio'],
        'packets-literacy-cbm.html': ['k2', 'g35', 'g612', 'braille'],
        'packets-symbol-runner.html': ['k2', 'g35', 'audio', 'switch'],
        'packets-maze.html': ['g35', 'g612', 'braille', 'multilingual'],
        'packets-read-along.html': ['k2', 'g35', 'g612', 'audio', 'braille', 'multilingual'],
        'packets-vocab.html': ['k2', 'g35', 'g612', 'audio', 'multilingual', 'braille'],
        'packets-morphology.html': ['g35', 'g612', 'audio', 'multilingual', 'braille'],
        'packets-comprehension.html': ['g35', 'g612', 'audio', 'multilingual', 'braille'],
        'packets-grammar.html': ['g35', 'g612', 'audio', 'multilingual', 'braille'],
        'packets-choice.html': ['k2', 'g35', 'g612', 'audio', 'multilingual', 'braille'],
        'packets-typing.html': ['k2', 'g35', 'g612', 'adult', 'switch', 'braille'],
        'packets-math-practice.html': ['k2', 'g35', 'audio', 'multilingual', 'braille'],
        'packets-check.html': ['k2', 'g35', 'braille', 'multilingual'],
        'packets-math-routines.html': ['k2', 'g35', 'g612', 'audio', 'braille', 'teach'],
        'packets-math-studio.html': ['k2', 'g35', 'audio', 'teach'],
        'packets-manipulatives.html': ['k2', 'g35', 'g612', 'audio', 'braille'],
        'packets-math-placement.html': ['g612', 'audio', 'braille'],
        'packets-math-secondary.html': ['g612', 'audio', 'braille', 'multilingual'],
        'packets-aac.html': ['k2', 'g35', 'g612', 'adult', 'audio', 'multilingual', 'switch', 'braille'],
        'packets-sel.html': ['k2', 'g35', 'g612', 'audio', 'multilingual', 'switch'],
        'packets-life-skills.html': ['g612', 'adult', 'audio', 'multilingual', 'switch'],
        'packets-quiz-export.html': ['k2', 'g35', 'g612', 'adult', 'braille'],
        'packets-packs.html': ['k2', 'g35', 'g612', 'audio', 'multilingual', 'braille'],
        'packets-playlist.html': ['k2', 'g35', 'g612', 'audio', 'multilingual', 'braille'],
        'packets-stem-suite.html': ['g612', 'braille'],
        'packets-graphcalc.html': ['g612', 'audio', 'braille'],
        'packets-algebra.html': ['g612', 'braille'],
        'packets-stats.html': ['g612', 'braille'],
        'packets-calculus.html': ['g612', 'braille'],
        'packets-optics.html': ['g612', 'braille'],
        'packets-magnetism.html': ['g612', 'braille'],
        'packets-physics.html': ['g612', 'braille'],
        'packets-chemistry.html': ['g612', 'braille'],
        'packets-genetics.html': ['g612', 'braille'],
        'packets-dna.html': ['g612', 'braille'],
        'packets-vpat.html': ['braille', 'switch'],
        'packets-typing-vpat.html': ['braille', 'switch'],
        'allopedia-k3.html': ['k2', 'g35', 'audio', 'multilingual', 'braille'],
        'pae-study.html': ['adult', 'audio', 'multilingual', 'braille']
      };
      function inferTags(href, group) {
        var cleanHref = String(href || '').split('#')[0].split('?')[0].toLowerCase();
        var base = Array.isArray(fileTags[cleanHref]) ? fileTags[cleanHref].slice() : [];
        if (/-teach\.html$/.test(cleanHref)) {
          if (base.indexOf('teach') < 0) base.push('teach');
          if (base.indexOf('audio') < 0) base.push('audio');
          if (/(?:ratio|coord|geom|data|balance|morphology|sentence)-teach\.html$/.test(cleanHref)) {
            if (base.indexOf('g612') < 0) base.push('g612');
            if (base.indexOf('g35') < 0) base.push('g35');
          } else {
            if (base.indexOf('k2') < 0) base.push('k2');
            if (base.indexOf('g35') < 0) base.push('g35');
          }
        }
        if (/literacy|reading/i.test(group) && base.indexOf('k2') < 0 && base.indexOf('g612') < 0) base.push('g35');
        return base;
      }
      function pushCatalog(href, title, group) {
        href = rewriteOfflineHref(href);
        if (!href || !title) return;
        var key = href.toLowerCase();
        if (seenHref[key]) return;
        seenHref[key] = true;
        var alias = pilotTerms.links[key] ? pilotTerms.label + ' ' + pilotTerms.links[key] : '';
        var tags = inferTags(key, group);
        catalog.push({ href: href, title: title, group: group, tags: tags, haystack: (title + ' ' + group + ' ' + href + ' ' + tags.join(' ') + ' ' + (fileTerms[key] || '') + ' ' + alias).toLowerCase() });
      }
      pushCatalog('packets-literacy.html', 'Literacy Hub & Tool Chooser', 'Reading & sounds');
      pushCatalog('packets-math.html', 'Math Hub & Tool Chooser', 'Math & STEM');
      pushCatalog('packets-choice.html#mode=writing', 'Structured Writing Studio', 'Vocabulary & writing');
      pushCatalog('packets-typing.html', 'Typing Practice', 'Vocabulary & writing');
      pushCatalog('pae-study.html', 'Adult Study · Start learning while you wait', 'Adult education');
      pushCatalog('packets-math-pathway.html', 'Guided Math Pathway (Steps 1\u201320)', 'Math & STEM');
      pushCatalog('allopedia-k3.html', 'AlloPedia K\u20133 (6-Language Read & Listen Encyclopedia)', 'Reading & sounds');
      TOP_MENU_GROUPS.forEach(function (g) {
        g.links.forEach(function (pair) { pushCatalog(pair[0], pair[1], g.label); });
      });

      var activeQfIdx = -1;
      function syncQfHighlight(announce) {
        var links = Array.prototype.slice.call(qfList.querySelectorAll('.home-quick-find-link'));
        if (!links.length) { activeQfIdx = -1; return; }
        if (activeQfIdx >= links.length) activeQfIdx = links.length - 1;
        links.forEach(function (a, i) {
          var on = i === activeQfIdx;
          a.classList.toggle('is-kb-active', on);
          a.setAttribute('aria-current', on ? 'true' : 'false');
        });
        if (announce) {
          var current = links[activeQfIdx];
          qfStatus.textContent = (activeQfIdx + 1) + ' of ' + links.length + '. ' + current.querySelector('strong').textContent + '. Press Enter to open.';
          if (current.scrollIntoView) current.scrollIntoView({ block: 'nearest' });
        }
      }
      function updateQuickFind() {
        var q = String(qfInp.value || '').trim().toLowerCase();
        var hasFilter = activeQfFilter && activeQfFilter !== 'all';
        qfClear.hidden = !q && !hasFilter;
        qfList.textContent = '';
        activeQfIdx = -1;
        if (!q && !hasFilter) {
          qfList.hidden = true;
          qfStatus.hidden = true;
          qfStatus.textContent = '';
          return;
        }
        var tokens = q ? q.split(/\s+/).filter(Boolean) : [];
        // "Going to the beach" and "Let's go spelunking!" should work
        // alongside short searches. Leave other tools' matching untouched.
        var phrase=q.replace(/[?!.,:;/"“”()&–—-]+/g,' ').replace(/\s+/g,' ').trim();
        var storyTokens=phrase ? phrase.split(' ').filter(Boolean).map(function (word) { return word.replace(/['’]s$/, ''); }) : [];
        function matchesPlace(terms) {
          return storyTokens.some(function (token) {
            if (token.length === 3) return terms.split(' ').indexOf(token) >= 0;
            return token.length > 3 && (' ' + terms).indexOf(' ' + token) >= 0;
          });
        }
        var bookIds=q ? placeNames.filter(function (id) {return (' '+phrase+' ').indexOf(' '+trailBooks[id]+' ')>=0;}) : [];
        var named=q && (bookIds.length || placeNames.some(function (id) {
          return matchesPlace(trailPlaces[id]) || matchesPlace(trailArt[id].terms);
        }));
        if (named) {
          storyTokens=storyTokens.filter(function (t) {
            return !/^(a|an|the|and|or|to|at|in|into|on|with|for|of|under|out|about|i|we|my|me|please|can|want|would|like|love|let|lets|go|going|take|visit|visiting|do|try|explore|exploring|play|game|practice)$/.test(t);
          });
        }
        var skills = q ? skillRoutes(q) : [];
        var suggested = [];
        skills.forEach(function (route) {
          var tool = catalog.find(function (item) { return item.href.split(/[?#]/)[0] === route.file; });
          if (tool && (!hasFilter || (tool.tags && tool.tags.indexOf(activeQfFilter) >= 0))) {
            suggested.push({ href: route.href, title: route.label, group: tool.group });
          }
        });
        var hits = suggested.concat(catalog.filter(function (item) {
          if (hasFilter && (!item.tags || item.tags.indexOf(activeQfFilter) < 0)) return false;
          if (!q) return true;
          if (skills.some(function (route) { return route.file === item.href.split(/[?#]/)[0]; })) return false;
          var words = item.href === 'packets-story-trail.html' ? storyTokens : tokens;
          return words.length > 0 && words.every(function (tk) {
            if (tk.length <= 2 && skills.length) return item.haystack.split(/[^a-z0-9]+/).indexOf(tk) >= 0;
            return item.haystack.indexOf(tk) >= 0;
          });
        })).slice(0, 12);
        if (!hits.length) {
          qfList.hidden = true;
          qfStatus.hidden = false;
          qfStatus.textContent = q
            ? ('No quick match for \u201C' + qfInp.value.trim() + '\u201D. Try another word or clear the filter.')
            : 'No tools match that filter. Choose All to see every tool.';
          return;
        }
        hits.forEach(function (item) {
          var li = document.createElement('li');
          var a = document.createElement('a');
          a.className = 'home-quick-find-link';
          a.href = item.href;
          if (item.href === 'pae-study.html') {
            a.setAttribute('data-study-comfort', '1');
            a.setAttribute('href', studyHref);
          }
          var t = document.createElement('strong');
          t.textContent = item.title;
          var resultGroup = item.group;
          if (item.href === 'packets-story-trail.html') {
            // Only use known destinations. A general or mixed search keeps the free choice.
            // A place name is more specific than an activity word. For
            // example, “northern lights” belongs in the Arctic. Two named
            // places still leave the choice open.
            var places = placeNames.filter(function (id) { return bookIds.indexOf(id)>=0 || matchesPlace(trailPlaces[id]); });
            if (!places.length) places = placeNames.filter(function (id) { return matchesPlace(trailArt[id].terms); });
            if (places.length === 1) {
              var place = places[0];
              var math = storyTokens.some(function (w) { return /^(math|facts)$/.test(w); });
              var vocab = storyTokens.some(function (w) { return /^(vocab|vocabulary|meaning|meanings)$/.test(w); });
              var subject = math === vocab ? '' : math ? 'math' : 'vocab';
              var art = trailArt[place];
              var practice = math || vocab || storyTokens.some(function (w) { return /^(reading|spelling|phonics)$/.test(w); });
              var reading = !practice && storyTokens.indexOf('read')>=0 && storyTokens.indexOf('together')>=0;
              var creative = !bookIds.length && !practice && !reading &&
                storyTokens.some(function (w) { return art.terms.split(' ').indexOf(w) >= 0 || /^(make|creative|activity)$/.test(w); });
              if (subject === 'math') resultGroup = 'Math & STEM';
              if (subject === 'vocab') resultGroup = 'Vocabulary & writing';
              if (creative) resultGroup = 'Creative activity · No score';
              if (reading) resultGroup = 'Shared reading · No score';
              a.href = item.href + (reading ? '#read=' + place : creative ? '#make=' + place : '#setting=' + place + (subject ? '&subject=' + subject : ''));
              t.textContent = 'Story Trail · ' + (trailNames[place] || place.charAt(0).toUpperCase() + place.slice(1)) + ' · ' +
                (reading ? 'Read together' : creative ? art.label : subject === 'math' ? 'Make 10' : subject === 'vocab' ? 'Science vocabulary' : 'Phonics');
            }
          }
          var b = document.createElement('span');
          b.className = 'home-quick-find-group';
          b.textContent = resultGroup;
          a.append(t, b);
          li.appendChild(a);
          qfList.appendChild(li);
        });
        qfList.hidden = false;
        qfStatus.hidden = false;
        qfStatus.textContent = hits.length + ' quick match' + (hits.length === 1 ? '' : 'es') + ' \u2014 press Enter to open top match or use arrow keys.';
        activeQfIdx = 0;
        syncQfHighlight();
      }
      qfInp.addEventListener('input', updateQuickFind);
      qfInp.addEventListener('keydown', function (ev) {
        if (ev.defaultPrevented || ev.isComposing || ev.keyCode === 229 || ev.ctrlKey || ev.metaKey || ev.altKey) return;
        var links = Array.prototype.slice.call(qfList.querySelectorAll('.home-quick-find-link'));
        if ((ev.key === 'Escape' || ev.key === 'Esc') && qfInp.value) {
          ev.preventDefault();
          qfInp.value = '';
          updateQuickFind();
          return;
        }
        if (ev.key === 'ArrowDown' && links.length) {
          ev.preventDefault();
          activeQfIdx = (activeQfIdx + 1) % links.length;
          syncQfHighlight(true);
          return;
        }
        if (ev.key === 'ArrowUp' && links.length) {
          ev.preventDefault();
          activeQfIdx = activeQfIdx <= 0 ? links.length - 1 : activeQfIdx - 1;
          syncQfHighlight(true);
          return;
        }
        if (ev.key === 'Enter' && links.length) {
          var chosen = links[activeQfIdx >= 0 ? activeQfIdx : 0];
          if (chosen) {
            ev.preventDefault();
            chosen.click();
          }
        }
      });
      qfClear.addEventListener('click', function () {
        qfInp.value = '';
        activeQfFilter = 'all';
        qfPillBtns.forEach(function (b, idx) { b.setAttribute('aria-pressed', idx === 0 ? 'true' : 'false'); });
        updateQuickFind();
        qfInp.focus();
      });
      document.addEventListener('keydown', function (ev) {
        if (ev.isComposing) return;
        var isSlash = ev.key === '/' && !ev.ctrlKey && !ev.metaKey && !ev.altKey;
        var isModK = (ev.key === 'k' || ev.key === 'K') && (ev.ctrlKey || ev.metaKey) && !ev.altKey;
        if (!isSlash && !isModK) return;
        var tgt = ev.target;
        var tag = tgt && tgt.tagName;
        if (isSlash && (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (tgt && tgt.isContentEditable))) return;
        var targetInput = !qf.hidden ? qfInp : (!toolsRoot.hidden ? input : null);
        if (!targetInput) return;
        ev.preventDefault();
        targetInput.focus();
        if (typeof targetInput.select === 'function') targetInput.select();
      });
      // Hide quick-find when drilled into a sub-step or full directory view (#tools has its own full filter bar).
      var syncQfVis = function () {
        qf.hidden = firstChoices.hidden;
      };
      syncQfVis();
      window.addEventListener('hashchange', syncQfVis);
    }
  })();

  // 7. Unified opt-in UDL Reading Comfort:
  //    - Passive preference hydration (data-udl-* + storage sync + window.AlloPacketUdl) runs on ALL pages loading packets-page.js.
  //    - Interactive #udl-comfort-bar mounts on pathway/progress/open pages AND key student/family entry pages (packets.html, packets-packs.html, packets-story-trail.html, packets-symbol-runner.html).
  //    Supports English + all 22 bilingual home languages (including RTL direction) with zero extra script tags.
  //    Never writes to localStorage until the learner explicitly toggles a comfort preference or chooses a language.
  (function initUnifiedUdlComfort() {
    var UDL_KEY = 'alloflow-packets-udl/1';
    var STORY_UDL_KEY = 'alloflow-story-trail-udl/1';
    var isPrimaryComfortPage = /^(?:packets-pathway\.html|packets-math-pathway\.html|packets-my-progress\.html|packets-open\.html)$/.test(currentFile) ||
      !!(document.getElementById('pw-stage-section') || document.getElementById('mpw-stage-section') || document.getElementById('device-pathways-launchpad') || document.getElementById('shelf-section'));
    var isEntryComfortPage = /^(?:packets\.html|packets-literacy\.html|packets-math\.html|packets-packs\.html|packets-story-trail\.html|packets-symbol-runner\.html)$/.test(currentFile);
    var shouldMountBar = isPrimaryComfortPage || isEntryComfortPage;

    var UDL_RTL = { ar: 1, fa: 1, ps: 1, ur: 1 };
    var UDL_LANG_LIST = [
      ['en', 'English'],
      ['es', 'Espa\u00f1ol'],
      ['pt', 'Portugu\u00eas'],
      ['fr', 'Fran\u00e7ais'],
      ['ar', '\u0627\u0644\u0639\u0631\u0628\u064a\u0629'],
      ['vi', 'Ti\u1ebfng Vi\u1ec7t'],
      ['zh', '\u7b80\u4f53\u4e2d\u6587'],
      ['so', 'Soomaali'],
      ['ht', 'Krey\u00f2l Ayisyen'],
      ['sw', 'Kiswahili'],
      ['fa', '\u0641\u0627\u0631\u0633\u06cc / \u062f\u0631\u06cc'],
      ['ln', 'Ling\u00e1la'],
      ['rw', 'Ikinyarwanda'],
      ['rn', 'Ikirundi'],
      ['ps', '\u067e\u069a\u062a\u0648'],
      ['uk', '\u0423\u043a\u0440\u0430\u0457\u043d\u0441\u044c\u043a\u0430'],
      ['ru', '\u0420\u0443\u0441\u0441\u043a\u0438\u0439'],
      ['hi', '\u0939\u093f\u0928\u094d\u0926\u0940'],
      ['bn', '\u09ac\u09be\u0982\u09b2\u09be'],
      ['ur', '\u0627\u0631\u062f\u0648'],
      ['ne', '\u0928\u0947\u092a\u093e\u0932\u0940'],
      ['ko', '\ud55c\uad6d\uc5b4'],
      ['tl', 'Tagalog'],
    ];
    // [summary, large, spacing, warm, font, hc, reset, langLabel, slow, srQuiet]
    var UDL_I18N = {
      en: ['Reading comfort', 'Larger text', 'Extra spacing', 'Warm paper', 'Clear reading font', 'High contrast', 'Reset', 'Language', 'Slower voice', 'Screen reader mode (quiet audio)'],
      es: ['Comodidad de lectura', 'Texto m\u00e1s grande', 'M\u00e1s espacio', 'Papel c\u00e1lido', 'Letra clara', 'Alto contraste', 'Restablecer', 'Idioma', 'Voz m\u00e1s lenta', 'Modo lector de pantalla (audio silencioso)'],
      pt: ['Conforto de leitura', 'Texto maior', 'Mais espa\u00e7amento', 'Papel quente', 'Fonte clara', 'Alto contraste', 'Redefinir', 'Idioma', 'Voz mais lenta', 'Modo leitor de tela (\u00e1udio silencioso)'],
      fr: ['Confort de lecture', 'Texte plus grand', 'Plus d\u2019espacement', 'Papier chaud', 'Police claire', 'Contraste \u00e9lev\u00e9', 'R\u00e9initialiser', 'Langue', 'Voix plus lente', 'Mode lecteur d\u2019\u00e9cran (audio discret)'],
      ar: ['\u0631\u0627\u062d\u0629 \u0627\u0644\u0642\u0631\u0627\u0621\u0629', '\u0646\u0635 \u0623\u0643\u0628\u0631', '\u062a\u0628\u0627\u0639\u062f \u0625\u0636\u0627\u0641\u064a', '\u0648\u0631\u0642 \u062f\u0627\u0641\u0626', '\u062e\u0637 \u0648\u0627\u0636\u062d', '\u062a\u0628\u0627\u064a\u0646 \u0639\u0627\u0644\u064d', '\u0625\u0639\u0627\u062f\u0629 \u0636\u0628\u0637', '\u0627\u0644\u0644\u063a\u0629', '\u0635\u0648\u062a \u0623\u0628\u0637\u0623', '\u0648\u0636\u0639 \u0642\u0627\u0631\u0626 \u0627\u0644\u0634\u0627\u0634\u0629 (\u0635\u0648\u062a \u0647\u0627\u062f\u0626)'],
      vi: ['Tho\u1ea3i m\u00e1i khi \u0111\u1ecdc', 'Ch\u1eef l\u1edbn h\u01a1n', 'Gi\u00e3n c\u00e1ch r\u1ed9ng', 'Gi\u1ea5y \u1ea5m', 'Ph\u00f4ng ch\u1eef r\u00f5', 'T\u01b0\u01a1ng ph\u1ea3n cao', '\u0110\u1eb7t l\u1ea1i', 'Ng\u00f4n ng\u1eef', 'Gi\u1ecdng ch\u1eadm h\u01a1n', 'Ch\u1ebf \u0111\u1ed9 tr\u00ecnh \u0111\u1ecdc m\u00e0n h\u00ecnh (t\u1eaft \u00e2m t\u1ef1 \u0111\u1ed9ng)'],
      zh: ['\u9605\u8bfb\u8212\u9002\u5ea6', '\u5927\u53f7\u5b57\u4f53', '\u589e\u5927\u95f4\u8ddd', '\u6696\u8272\u7eb8\u5f20', '\u6e05\u6670\u5b57\u4f53', '\u9ad8\u5bf9\u6bd4\u5ea6', '\u91cd\u7f6e', '\u8bed\u8a00', '\u8f83\u6162\u8bed\u901f', '\u5c4f\u5e55\u9605\u8bfb\u5668\u6a21\u5f0f\uff08\u9759\u97f3\u97f3\u9891\uff09'],
      so: ['Raaxada akhriska', 'Qoraal weyn', 'Meel bannaan dheeraad ah', 'Warqad diirran', 'Farta cad', 'Muuqaal cad', 'Dib u deji', 'Luqad', 'Cod gaabis ah', 'Habka akhriyaha shaashadda (cod aamusan)'],
      ht: ['Konf\u00f2 pou li', 'T\u00e8ks pi gwo', 'Plis espas', 'Papye cho', 'L\u00e8t kl\u00e8', 'Gwo kontras', 'Reyinisyalize', 'Lang', 'Vwa pi dousman', 'M\u00f2d lekt\u00e8 ekran (odyo trankil)'],
      sw: ['Faraja ya kusoma', 'Maandishi makubwa', 'Nafasi zaidi', 'Karatasi yenye joto', 'Herufi wazi', 'Utofautishaji mkuu', 'Weka upya', 'Lugha', 'Sauti ya polepole', 'Hali ya kisoma skrini (sauti tulivu)'],
      fa: ['\u0631\u0627\u062d\u062a\u06cc \u062e\u0648\u0627\u0646\u062f\u0646', '\u0645\u062a\u0646 \u0628\u0632\u0631\u06af\u200c\u062a\u0631', '\u0641\u0627\u0635\u0644\u0647 \u0628\u06cc\u0634\u062a\u0631', '\u06a9\u0627\u063a\u0630 \u06af\u0631\u0645', '\u0642\u0644\u0645 \u0648\u0627\u0636\u062d', '\u06a9\u0646\u062a\u0631\u0627\u0633\u062a \u0628\u0627\u0644\u0627', '\u0628\u0627\u0632\u0646\u0634\u0627\u0646\u06cc', '\u0632\u0628\u0627\u0646', '\u0635\u062f\u0627\u06cc \u0622\u0647\u0633\u062a\u0647\u200c\u062a\u0631', '\u062d\u0627\u0644\u062a \u0635\u0641\u062d\u0647\u200c\u062e\u0648\u0627\u0646 (\u0635\u062f\u0627\u06cc \u0628\u06cc\u200c\u0635\u062f\u0627)'],
      ln: ['Bot\u00e1ngi ya malamu', 'Makomi minene', 'Esika mingi', 'Lokasa ya m\u0254t\u0254', 'Makomi ya polele', 'Bokeseni makasi', 'Zongisa', 'Lok\u00f3t\u00e1', 'Mong\u00f3ng\u00f3 ya mal\u025bmbe', 'Lolenge ya mot\u00e1ngi ya \u00e9cran (mong\u00f3ng\u00f3 ya kimya)'],
      rw: ['Uburyo bworoshye bwo gusoma', 'Inyuguti nini', 'Umwanya mwinshi', 'Urupapuro rworoshye', 'Inyandiko isobanutse', 'Itandukaniro rikomeye', 'Subiza uko byari', 'Ururimi', 'Ijwi rigenda gahoro', 'Uburyo bw\u2019isoma-mwandiko (ijwi rituje)'],
      rn: ['Uburyo bworoshe bwo gusoma', 'Indome nini', 'Ikibanza kinini', 'Urupapuro rwiza', 'Inyandiko itomoye', 'Itandukaniro rikomeye', 'Subiza uko vyari', 'Ururimi', 'Ijwi rigenda bukebuke', 'Uburyo bwo gusoma ecran (ijwi rituje)'],
      ps: ['\u062f \u0644\u0648\u0633\u062a\u0644\u0648 \u0622\u0631\u0627\u0645\u062a\u064a\u0627', '\u0644\u0648\u06cc \u0645\u062a\u0646', '\u0693\u06cc\u0631 \u0648\u0627\u067c\u0646', '\u062a\u0648\u062f \u06a9\u0627\u063a\u0630', '\u0631\u0648\u069a\u0627\u0646\u0647 \u0644\u064a\u06a9\u0628\u06bc\u0647', '\u0644\u0648\u0693 \u062a\u0648\u067e\u064a\u0631', '\u0628\u064a\u0627 \u062a\u0646\u0638\u064a\u0645', '\u0698\u0628\u0647', '\u0648\u0631\u0648 \u063a\u0696', '\u062f \u0633\u06a9\u0631\u064a\u0646 \u0644\u0648\u0633\u062a\u0648\u0646\u06a9\u064a \u062d\u0627\u0644\u062a (\u063a\u0644\u06cc \u063a\u0696)'],
      uk: ['\u041a\u043e\u043c\u0444\u043e\u0440\u0442 \u0447\u0438\u0442\u0430\u043d\u043d\u044f', '\u0411\u0456\u043b\u044c\u0448\u0438\u0439 \u0442\u0435\u043a\u0441\u0442', '\u0411\u0456\u043b\u044c\u0448\u0456 \u0456\u043d\u0442\u0435\u0440\u0432\u0430\u043b\u0438', '\u0422\u0435\u043f\u043b\u0438\u0439 \u043f\u0430\u043f\u0456\u0440', '\u0427\u0456\u0442\u043a\u0438\u0439 \u0448\u0440\u0438\u0444\u0442', '\u0412\u0438\u0441\u043e\u043a\u0438\u0439 \u043a\u043e\u043d\u0442\u0440\u0430\u0441\u0442', '\u0421\u043a\u0438\u043d\u0443\u0442\u0438', '\u041c\u043e\u0432\u0430', '\u041f\u043e\u0432\u0456\u043b\u044c\u043d\u0456\u0448\u0438\u0439 \u0433\u043e\u043b\u043e\u0441', '\u0420\u0435\u0436\u0438\u043c \u0447\u0438\u0442\u0430\u043d\u043d\u044f \u0437 \u0435\u043a\u0440\u0430\u043d\u0430 (\u0442\u0438\u0445\u0435 \u0430\u0443\u0434\u0456\u043e)'],
      ru: ['\u041a\u043e\u043c\u0444\u043e\u0440\u0442 \u0447\u0442\u0435\u043d\u0438\u044f', '\u041a\u0440\u0443\u043f\u043d\u044b\u0439 \u0442\u0435\u043a\u0441\u0442', '\u0411\u043e\u043b\u044c\u0448\u0438\u0435 \u0438\u043d\u0442\u0435\u0440\u0432\u0430\u043b\u044b', '\u0422\u0451\u043f\u043b\u0430\u044f \u0431\u0443\u043c\u0430\u0433\u0430', '\u0427\u0451\u0442\u043a\u0438\u0439 \u0448\u0440\u0438\u0444\u0442', '\u0412\u044b\u0441\u043e\u043a\u0438\u0439 \u043a\u043e\u043d\u0442\u0440\u0430\u0441\u0442', '\u0421\u0431\u0440\u043e\u0441\u0438\u0442\u044c', '\u042f\u0437\u044b\u043a', '\u041c\u0435\u0434\u043b\u0435\u043d\u043d\u044b\u0439 \u0433\u043e\u043b\u043e\u0441', '\u0420\u0435\u0436\u0438\u043c \u044d\u043a\u0440\u0430\u043d\u043d\u043e\u0433\u043e \u0434\u0438\u043a\u0442\u043e\u0440\u0430 (\u0442\u0438\u0445\u0438\u0439 \u0437\u0432\u0443\u043a)'],
      hi: ['\u092a\u0922\u093c\u0928\u0947 \u0915\u0940 \u0938\u0941\u0935\u093f\u0927\u093e', '\u092c\u0921\u093c\u093e \u091f\u0947\u0915\u094d\u0938\u094d\u091f', '\u0905\u0927\u093f\u0915 \u0926\u0942\u0930\u0940', '\u0939\u0932\u094d\u0915\u093e \u0915\u093e\u0917\u091c\u093c', '\u0938\u094d\u092a\u0937\u094d\u091f \u092b\u093c\u0949\u0928\u094d\u091f', '\u0909\u091a\u094d\u091a \u0915\u0949\u0928\u094d\u091f\u094d\u0930\u093e\u0938\u094d\u091f', '\u0930\u0940\u0938\u0947\u091f', '\u092d\u093e\u0937\u093e', '\u0927\u0940\u092e\u0940 \u0906\u0935\u093e\u091c\u093c', '\u0938\u094d\u0915\u094d\u0930\u0940\u0928 \u0930\u0940\u0921\u0930 \u092e\u094b\u0921 (\u0936\u093e\u0902\u0924 \u0911\u0921\u093f\u092f\u094b)'],
      bn: ['\u09aa\u09dc\u09be\u09b0 \u09b8\u09c1\u09ac\u09bf\u09a7\u09be', '\u09ac\u09dc \u09b2\u09c7\u0996\u09be', '\u09ac\u09c7\u09b6\u09bf \u09ab\u09be\u0981\u0995\u09be', '\u0989\u09b7\u09cd\u09a3 \u0995\u09be\u0997\u099c', '\u09b8\u09cd\u09aa\u09b7\u09cd\u099f \u09ab\u09a8\u09cd\u099f', '\u0989\u099a\u09cd\u099a \u0995\u09a8\u09cd\u099f\u09cd\u09b0\u09be\u09b8\u09cd\u099f', '\u09b0\u09bf\u09b8\u09c7\u099f', '\u09ad\u09be\u09b7\u09be', '\u09a7\u09c0\u09b0 \u0995\u09a3\u09cd\u09a0', '\u09b8\u09cd\u0995\u09cd\u09b0\u09bf\u09a8 \u09b0\u09bf\u09a1\u09be\u09b0 \u09ae\u09cb\u09a1 (\u09a8\u09c0\u09b0\u09ac \u0985\u09a1\u09bf\u0993)'],
      ur: ['\u067e\u0691\u06be\u0646\u06d2 \u06a9\u06cc \u0633\u06c1\u0648\u0644\u062a', '\u0628\u0691\u0627 \u0645\u062a\u0646', '\u0632\u06cc\u0627\u062f\u06c1 \u0641\u0627\u0635\u0644\u06c1', '\u0646\u0631\u0645 \u06a9\u0627\u063a\u0630', '\u0648\u0627\u0636\u062d \u0641\u0648\u0646\u0679', '\u0632\u06cc\u0627\u062f\u06c1 \u06a9\u0646\u0679\u0631\u0627\u0633\u0679', '\u0631\u06cc \u0633\u06cc\u0679', '\u0632\u0628\u0627\u0646', '\u0622\u06c1\u0633\u062a\u06c1 \u0622\u0648\u0627\u0632', '\u0627\u0633\u06a9\u0631\u06cc\u0646 \u0631\u06cc\u0688\u0631 \u0645\u0648\u0688 (\u062e\u0627\u0645\u0648\u0634 \u0622\u0688\u06cc\u0648)'],
      ne: ['\u092a\u0922\u094d\u0928\u0947 \u0938\u0939\u091c\u0924\u093e', '\u0920\u0942\u0932\u094b \u0905\u0915\u094d\u0937\u0930', '\u092c\u0922\u0940 \u0916\u093e\u0932\u0940 \u0920\u093e\u0909\u0901', '\u0928\u094d\u092f\u093e\u0928\u094b \u0915\u093e\u0917\u091c', '\u0938\u094d\u092a\u0937\u094d\u091f \u092b\u0928\u094d\u091f', '\u0909\u091a\u094d\u091a \u0915\u0928\u094d\u091f\u094d\u0930\u093e\u0938\u094d\u091f', '\u0930\u093f\u0938\u0947\u091f', '\u092d\u093e\u0937\u093e', '\u092c\u093f\u0938\u094d\u0924\u093e\u0930\u0948 \u0906\u0935\u093e\u091c', '\u0938\u094d\u0915\u094d\u0930\u093f\u0928 \u0930\u093f\u0921\u0930 \u092e\u094b\u0921 (\u0936\u093e\u0928\u094d\u0924 \u0905\u0921\u093f\u092f\u094b)'],
      ko: ['\uc77d\uae30 \ud3b8\uc758', '\ud070 \uae00\uc790', '\ub113\uc740 \uac04\uaca9', '\ub530\ub73b\ud55c \uc885\uc774', '\ub610\ub837\ud55c \uae00\uaf34', '\uace0\ub300\ube44', '\ucd08\uae30\ud654', '\uc5b8\uc5b4', '\ub290\ub9b0 \ubaa9\uc18c\ub9ac', '\ud654\uba74 \ub0ad\ub3c5\uae30 \ubaa8\ub4dc(\uc870\uc6a9\ud55c \uc624\ub514\uc624)'],
      tl: ['Ginhawa sa pagbasa', 'Mas malaking teksto', 'Dagdag na espasyo', 'Mainit na papel', 'Malinaw na font', 'Mataas na contrast', 'I-reset', 'Wika', 'Mas mabagal na boses', 'Screen reader mode (tahimik na audio)'],
    };

    function normLang(code) {
      var c = String(code || 'en').trim().toLowerCase().split(/[-_]/)[0];
      return Object.prototype.hasOwnProperty.call(UDL_I18N, c) ? c : 'en';
    }

    function getPack(code) {
      var c = normLang(code);
      var arr = UDL_I18N[c] || UDL_I18N.en;
      return {
        code: c,
        rtl: !!UDL_RTL[c],
        summary: arr[0],
        large: arr[1],
        spacing: arr[2],
        warm: arr[3],
        font: arr[4],
        hc: arr[5],
        reset: arr[6],
        langLabel: arr[7],
        slow: arr[8] || UDL_I18N.en[8],
        srQuiet: arr[9] || UDL_I18N.en[9],
      };
    }

    function readUdl() {
      var out = { large: false, spacing: false, warm: false, hc: false, font: false, slow: false, srQuiet: false, lang: 'en' };
      try {
        var st = window.localStorage;
        if (!st || typeof st.getItem !== 'function') return out;
        var raw = st.getItem(UDL_KEY);
        if (raw) {
          var p = JSON.parse(raw);
          if (p && typeof p === 'object') {
            out.large = !!p.large;
            out.spacing = !!p.spacing;
            out.warm = !!p.warm;
            out.hc = !!p.hc;
            out.font = !!p.font;
            out.slow = !!p.slow;
            out.srQuiet = !!p.srQuiet;
            out.lang = normLang(p.lang);
            return out;
          }
        }
        var rawStory = st.getItem(STORY_UDL_KEY);
        if (rawStory) {
          var ps = JSON.parse(rawStory);
          if (ps && typeof ps === 'object') {
            out.large = !!ps.largePrint;
            out.spacing = !!ps.textSpacing;
            out.font = ps.readFont === 'dyslexia' || ps.readFont === 'open';
            if (Number(ps.rate) > 0 && Number(ps.rate) <= 0.86) out.slow = true;
          }
        }
      } catch (_) {}
      return out;
    }

    function writeUdl(prefs) {
      try {
        if (!window.localStorage || typeof window.localStorage.setItem !== 'function') return false;
        window.localStorage.setItem(UDL_KEY, JSON.stringify({
          large: !!prefs.large,
          spacing: !!prefs.spacing,
          warm: !!prefs.warm,
          hc: !!prefs.hc,
          font: !!prefs.font,
          slow: !!prefs.slow,
          srQuiet: !!prefs.srQuiet,
          lang: normLang(prefs.lang),
        }));
        return true;
      } catch (_) { return false; }
    }

    function clearUdl() {
      try {
        if (window.localStorage && typeof window.localStorage.removeItem === 'function') {
          window.localStorage.removeItem(UDL_KEY);
        }
      } catch (_) {}
    }

    function cancelActivePlayback() {
      try {
        if (window.speechSynthesis && typeof window.speechSynthesis.cancel === 'function') {
          window.speechSynthesis.cancel();
        }
      } catch (_) {}
      try {
        if (document && typeof document.querySelectorAll === 'function') {
          var audioNodes = document.querySelectorAll('audio');
          for (var i = 0; i < audioNodes.length; i += 1) {
            try { if (typeof audioNodes[i].pause === 'function') audioNodes[i].pause(); } catch (_) {}
          }
        }
      } catch (_) {}
      try {
        if (window.AlloPacketGuidedReader && typeof window.AlloPacketGuidedReader.stopAndHide === 'function') {
          window.AlloPacketGuidedReader.stopAndHide();
        }
      } catch (_) {}
    }

    var prefs = readUdl();
    var rootEl = document.documentElement;
    var bodyEl = document.body;
    var buttons = {};
    var foldEl = null;
    var sumTextEl = null;
    var sumCueEl = null;
    var sumCountEl = null;
    var rowEl = null;
    var resetBtnEl = null;
    var langLabelEl = null;
    var langSelectEl = null;
    var zenWrapEl = null;
    var zenTitleEl = null;
    var zenButtons = {};
    var zenLangSelectEl = null;
    var zenResetBtnEl = null;

    var isResetting = false;
    function syncPageLangSelects(nextLang, dispatchChange) {
      ['pw-home-lang', 'mpw-home-lang'].forEach(function (id) {
        var sel = document.getElementById(id);
        if (sel && sel.value !== nextLang && sel.querySelector('option[value="' + nextLang + '"]')) {
          sel.value = nextLang;
          if (dispatchChange !== false) sel.dispatchEvent(new Event('change', { bubbles: true }));
        }
      });
    }
    function performReset() {
      isResetting = true;
      try {
        prefs = { large: false, spacing: false, warm: false, hc: false, font: false, slow: false, srQuiet: false, lang: 'en' };
        if (bodyEl) {
          bodyEl.setAttribute('data-udl-managed-large', '1');
          bodyEl.setAttribute('data-udl-managed-hc', '1');
        }
        clearUdl();
        applyPrefs();
        syncPageLangSelects('en', true);
        clearUdl();
        notifyChange();
      } finally {
        isResetting = false;
      }
    }

    function countActiveComfort() {
      return (prefs.large ? 1 : 0) + (prefs.spacing ? 1 : 0) + (prefs.warm && !prefs.hc ? 1 : 0) + (prefs.font ? 1 : 0) + (prefs.hc ? 1 : 0) + (prefs.slow ? 1 : 0) + (prefs.srQuiet ? 1 : 0);
    }

    var TOGGLE_KEYS = ['large', 'spacing', 'warm', 'font', 'hc', 'slow', 'srQuiet'];

    function applyLangUi() {
      var pack = getPack(prefs.lang);
      if (foldEl) {
        if (pack.rtl) foldEl.setAttribute('dir', 'rtl');
        else foldEl.removeAttribute('dir');
        foldEl.setAttribute('data-udl-lang', pack.code);
        foldEl.lang = pack.code;
      }
      if (sumTextEl) sumTextEl.textContent = pack.summary;
      if (sumCueEl) sumCueEl.textContent = pack.code === 'en'
        ? '0.85× voice · ' + UDL_LANG_LIST.length + ' languages'
        : pack.slow + ' · ' + pack.langLabel + ' (' + UDL_LANG_LIST.length + ')';
      if (rowEl) rowEl.setAttribute('aria-label', pack.summary);
      TOGGLE_KEYS.forEach(function (k) {
        if (buttons[k]) buttons[k].textContent = pack[k];
      });
      if (resetBtnEl) resetBtnEl.textContent = pack.reset;
      if (langLabelEl) langLabelEl.textContent = pack.langLabel;
      if (langSelectEl && langSelectEl.value !== pack.code) langSelectEl.value = pack.code;
      if (zenWrapEl) {
        if (pack.rtl) zenWrapEl.setAttribute('dir', 'rtl');
        else zenWrapEl.removeAttribute('dir');
        zenWrapEl.setAttribute('aria-label', pack.summary);
        zenWrapEl.lang = pack.code;
      }
      if (zenTitleEl) zenTitleEl.textContent = pack.summary;
      TOGGLE_KEYS.forEach(function (k) {
        if (zenButtons[k]) zenButtons[k].textContent = pack[k];
      });
      if (zenResetBtnEl) zenResetBtnEl.textContent = pack.reset;
      if (zenLangSelectEl) {
        zenLangSelectEl.setAttribute('aria-label', pack.langLabel);
        if (zenLangSelectEl.value !== pack.code) zenLangSelectEl.value = pack.code;
      }
    }

    function notifyChange() {
      try {
        var detail = { prefs: Object.assign({}, prefs), lang: normLang(prefs.lang), rtl: !!UDL_RTL[normLang(prefs.lang)], srQuiet: !!prefs.srQuiet };
        if (typeof window.CustomEvent === 'function') {
          window.dispatchEvent(new window.CustomEvent('alloflow-udl-change', { detail: detail }));
          window.dispatchEvent(new window.CustomEvent('alloflow:udl-change', { detail: detail }));
        }
      } catch (_) {}
    }

    function syncPageToggleButtons() {
      ['pw-toggle-large', 'mpw-toggle-large'].forEach(function (id) {
        var btn = document.getElementById(id);
        if (btn && (prefs.large || (bodyEl && bodyEl.hasAttribute('data-udl-managed-large')))) {
          btn.setAttribute('aria-pressed', prefs.large ? 'true' : 'false');
        }
      });
      ['pw-toggle-hc', 'mpw-toggle-hc'].forEach(function (id) {
        var btn = document.getElementById(id);
        if (btn && (prefs.hc || (bodyEl && bodyEl.hasAttribute('data-udl-managed-hc')))) {
          btn.setAttribute('aria-pressed', prefs.hc ? 'true' : 'false');
        }
      });
    }

    // The adult entry is standalone. Pass only its three supported comfort
    // flags, leaving assignment links and the learner's language choice alone.
    function syncStudyLinks() {
      if (currentFile !== 'packets.html' && currentFile !== 'packets-literacy.html' && currentFile) return;
      var flags = [];
      if (prefs.srQuiet) flags.push('quiet=1');
      if (prefs.large) flags.push('large=1');
      if (prefs.hc) flags.push('theme=contrast');
      var next = 'pae-study.html' + (flags.length ? '?' + flags.join('&') : '');
      if (next === studyHref) return;
      var links = document.querySelectorAll('a[href="pae-study.html"], a[data-study-comfort]');
      Array.prototype.forEach.call(links, function (a) {
        var href = a.getAttribute('href');
        if (href !== 'pae-study.html' && href !== studyHref) return;
        a.setAttribute('data-study-comfort', '1');
        a.setAttribute('href', next);
      });
      studyHref = next;
    }

    function applyPrefs() {
      syncStudyLinks();
      if (rootEl) {
        if (prefs.large) rootEl.setAttribute('data-udl-large', '1'); else rootEl.removeAttribute('data-udl-large');
        if (prefs.spacing) rootEl.setAttribute('data-udl-spacing', '1'); else rootEl.removeAttribute('data-udl-spacing');
        if (prefs.warm && !prefs.hc) rootEl.setAttribute('data-udl-warm', '1'); else rootEl.removeAttribute('data-udl-warm');
        if (prefs.hc) rootEl.setAttribute('data-udl-hc', '1'); else rootEl.removeAttribute('data-udl-hc');
        if (prefs.font) rootEl.setAttribute('data-udl-font', '1'); else rootEl.removeAttribute('data-udl-font');
        if (prefs.slow) rootEl.setAttribute('data-udl-slow', '1'); else rootEl.removeAttribute('data-udl-slow');
        if (prefs.srQuiet) rootEl.setAttribute('data-udl-sr-quiet', '1'); else rootEl.removeAttribute('data-udl-sr-quiet');
      }
      if (prefs.srQuiet) {
        cancelActivePlayback();
      }
      try {
        if (window.AlloPacketGuidedReader && typeof window.AlloPacketGuidedReader.syncSrQuiet === 'function') {
          window.AlloPacketGuidedReader.syncSrQuiet(!!prefs.srQuiet);
        }
      } catch (_) {}
      if (bodyEl) {
        if (prefs.large) bodyEl.classList.add('pw-large-text'); else if (bodyEl.hasAttribute('data-udl-managed-large')) bodyEl.classList.remove('pw-large-text');
        if (prefs.hc) bodyEl.classList.add('pw-high-contrast'); else if (bodyEl.hasAttribute('data-udl-managed-hc')) bodyEl.classList.remove('pw-high-contrast');
      }
      Object.keys(buttons).forEach(function (k) {
        if (buttons[k]) buttons[k].setAttribute('aria-pressed', prefs[k] ? 'true' : 'false');
      });
      Object.keys(zenButtons).forEach(function (k) {
        if (zenButtons[k]) zenButtons[k].setAttribute('aria-pressed', prefs[k] ? 'true' : 'false');
      });
      syncPageToggleButtons();
      if (sumCountEl) {
        var n = countActiveComfort();
        sumCountEl.textContent = n > 0 ? String(n) : '';
        sumCountEl.hidden = n <= 0;
        if (sumCueEl) sumCueEl.hidden = n > 0;
      }
      applyLangUi();
    }

    // A maker can opt in at a specific point in the reading order.
    // Otherwise, auto-mount cleanly after <main> <h1> on interactive Packets pages
    // (skipping static docs/reports/projector/preview shells) without ever writing
    // to localStorage until the learner explicitly toggles a comfort preference.
    var NO_AUTO_UDL_BAR = /^(?:packets-try|packets-lesson|packets-vpat|packets-typing-vpat|packets-it|packets-about|packets-research|packets-feedback|packets-projector|packets-desk-cards|packets-pilot-kit|packets-verify|packets-stem-suite)\.html$/i;
    var host = document.querySelector('main [data-udl-comfort-host]');
    var appendInsideHost = !!host;
    var insertAfterHost = false;
    if (!host && shouldMountBar) {
      host = document.querySelector('.pw-controls-bar') || document.getElementById('device-pathways-launchpad') || document.getElementById('drop-section') || document.getElementById('shelf-section');
      if (host && host.classList.contains('pw-controls-bar')) {
        appendInsideHost = true;
      } else if (!host && isEntryComfortPage) {
        if (currentFile === 'packets.html') {
          host = document.querySelector('#main .hero .wrap') || document.querySelector('#main .wrap');
          appendInsideHost = true;
        } else if (currentFile === 'packets-literacy.html') {
          host = document.querySelector('#main .lh-hero') || document.querySelector('#main .wrap');
          appendInsideHost = true;
        } else if (currentFile === 'packets-math.html') {
          host = document.querySelector('#main .mh-hero') || document.querySelector('#main .wrap');
          appendInsideHost = true;
        } else if (currentFile === 'packets-packs.html') {
          host = document.querySelector('.packs-pathway-strip') || document.querySelector('#main .wrap');
          appendInsideHost = !!(host && !host.classList.contains('packs-pathway-strip'));
        } else if (currentFile === 'packets-story-trail.html') {
          host = document.getElementById('st-lite-bar') || document.querySelector('#main .st-intro');
        } else if (currentFile === 'packets-symbol-runner.html') {
          host = document.getElementById('reopen') || document.querySelector('#main .wrap');
          appendInsideHost = !!(host && host.id !== 'reopen');
        }
      }
    }
    if (!host && /^packets[\w-]*\.html$/i.test(currentFile) && !NO_AUTO_UDL_BAR.test(currentFile)) {
      var fallbackH1 = document.querySelector('main h1');
      if (fallbackH1 && fallbackH1.parentNode) {
        host = fallbackH1;
        insertAfterHost = true;
      }
    }
    if (host && !document.getElementById('udl-comfort-bar')) {
      var initPack = getPack(prefs.lang);
      foldEl = document.createElement('details');
      foldEl.id = 'udl-comfort-bar';
      foldEl.className = 'udl-comfort-bar no-print pw-no-print';
      var sum = document.createElement('summary');
      sumTextEl = document.createElement('span');
      sumTextEl.className = 'udl-comfort-title';
      sumTextEl.textContent = initPack.summary;
      sumCueEl = document.createElement('span');
      sumCueEl.className = 'udl-comfort-cue hint';
      sumCueEl.setAttribute('data-udl-comfort-cue', '1');
      sumCueEl.hidden = countActiveComfort() > 0;
      sumCountEl = document.createElement('span');
      sumCountEl.className = 'udl-comfort-count';
      sumCountEl.setAttribute('data-udl-active-count', '1');
      sumCountEl.hidden = true;
      sum.append(sumTextEl, sumCueEl, sumCountEl);
      rowEl = document.createElement('div');
      rowEl.className = 'udl-comfort-row';
      rowEl.setAttribute('role', 'group');
      rowEl.setAttribute('aria-label', initPack.summary);
      TOGGLE_KEYS.forEach(function (key) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'btn btn-small udl-comfort-btn' + (key === 'srQuiet' ? ' udl-sr-quiet-btn' : '');
        b.setAttribute('data-udl-toggle', key);
        b.setAttribute('aria-pressed', prefs[key] ? 'true' : 'false');
        b.textContent = initPack[key];
        b.addEventListener('click', function () {
          prefs[key] = !prefs[key];
          if (key === 'hc' && prefs.hc) prefs.warm = false;
          if (key === 'warm' && prefs.warm) prefs.hc = false;
          if (bodyEl) {
            if (key === 'large') bodyEl.setAttribute('data-udl-managed-large', '1');
            if (key === 'hc') bodyEl.setAttribute('data-udl-managed-hc', '1');
          }
          writeUdl(prefs);
          applyPrefs();
          notifyChange();
        });
        buttons[key] = b;
        rowEl.appendChild(b);
      });
      var langWrap = document.createElement('label');
      langWrap.className = 'udl-comfort-lang-wrap';
      langLabelEl = document.createElement('span');
      langLabelEl.className = 'udl-comfort-lang-label';
      langLabelEl.textContent = initPack.langLabel;
      langSelectEl = document.createElement('select');
      langSelectEl.id = 'udl-comfort-lang';
      langSelectEl.className = 'udl-comfort-lang';
      UDL_LANG_LIST.forEach(function (pair) {
        var opt = document.createElement('option');
        opt.value = pair[0];
        opt.lang = pair[0];
        opt.dir = UDL_RTL[pair[0]] ? 'rtl' : 'ltr';
        opt.textContent = pair[1];
        langSelectEl.appendChild(opt);
      });
      langSelectEl.value = initPack.code;
      langSelectEl.addEventListener('change', function () {
        var nextLang = normLang(langSelectEl.value);
        prefs.lang = nextLang;
        writeUdl(prefs);
        applyPrefs();
        notifyChange();
        syncPageLangSelects(nextLang, true);
      });
      langWrap.append(langLabelEl, langSelectEl);
      rowEl.appendChild(langWrap);

      resetBtnEl = document.createElement('button');
      resetBtnEl.type = 'button';
      resetBtnEl.className = 'btn btn-small udl-comfort-reset';
      resetBtnEl.setAttribute('data-udl-reset', '1');
      resetBtnEl.textContent = initPack.reset;
      resetBtnEl.addEventListener('click', performReset);
      rowEl.appendChild(resetBtnEl);
      foldEl.append(sum, rowEl);
      foldEl.addEventListener('keydown', function (ev) {
        if (!ev || ev.isComposing || ev.keyCode === 229) return;
        if ((ev.key === 'Escape' || ev.key === 'Esc') && foldEl.open) {
          ev.preventDefault();
          ev.stopPropagation();
          foldEl.open = false;
          if (sum && typeof sum.focus === 'function') sum.focus();
        }
      });
      if (appendInsideHost) {
        host.appendChild(foldEl);
      } else if (insertAfterHost && host.parentNode) {
        host.parentNode.insertBefore(foldEl, host.nextSibling);
      } else if (host.parentNode) {
        host.parentNode.insertBefore(foldEl, host);
      }
    }

    var zenOptions = document.querySelector('#pw-zen-tools .pw-zen-options, #mpw-zen-tools .pw-zen-options');
    if (zenOptions && !document.getElementById('udl-zen-comfort')) {
      var zPack = getPack(prefs.lang);
      zenWrapEl = document.createElement('div');
      zenWrapEl.id = 'udl-zen-comfort';
      zenWrapEl.className = 'udl-zen-comfort';
      zenWrapEl.setAttribute('role', 'group');
      zenWrapEl.setAttribute('aria-label', zPack.summary);
      zenTitleEl = document.createElement('span');
      zenTitleEl.className = 'udl-zen-comfort-title';
      zenTitleEl.textContent = zPack.summary;
      zenWrapEl.appendChild(zenTitleEl);
      var zenGrid = document.createElement('div');
      zenGrid.className = 'udl-zen-comfort-row';
      TOGGLE_KEYS.forEach(function (key) {
        var zb = document.createElement('button');
        zb.type = 'button';
        zb.className = 'pw-btn pw-btn-quiet udl-comfort-btn' + (key === 'srQuiet' ? ' udl-sr-quiet-btn' : '');
        zb.setAttribute('data-udl-zen-toggle', key);
        zb.setAttribute('aria-pressed', prefs[key] ? 'true' : 'false');
        zb.textContent = zPack[key];
        zb.addEventListener('click', function () {
          prefs[key] = !prefs[key];
          if (key === 'hc' && prefs.hc) prefs.warm = false;
          if (key === 'warm' && prefs.warm) prefs.hc = false;
          if (bodyEl) {
            if (key === 'large') bodyEl.setAttribute('data-udl-managed-large', '1');
            if (key === 'hc') bodyEl.setAttribute('data-udl-managed-hc', '1');
          }
          writeUdl(prefs);
          applyPrefs();
          notifyChange();
        });
        zenButtons[key] = zb;
        zenGrid.appendChild(zb);
      });
      zenLangSelectEl = document.createElement('select');
      zenLangSelectEl.id = 'udl-zen-lang';
      zenLangSelectEl.className = 'udl-comfort-lang udl-zen-lang';
      zenLangSelectEl.setAttribute('aria-label', zPack.langLabel);
      UDL_LANG_LIST.forEach(function (pair) {
        var zOpt = document.createElement('option');
        zOpt.value = pair[0];
        zOpt.lang = pair[0];
        zOpt.dir = UDL_RTL[pair[0]] ? 'rtl' : 'ltr';
        zOpt.textContent = pair[1];
        zenLangSelectEl.appendChild(zOpt);
      });
      zenLangSelectEl.value = zPack.code;
      zenLangSelectEl.addEventListener('change', function () {
        var nextLang = normLang(zenLangSelectEl.value);
        prefs.lang = nextLang;
        writeUdl(prefs);
        applyPrefs();
        notifyChange();
        syncPageLangSelects(nextLang, true);
      });
      zenResetBtnEl = document.createElement('button');
      zenResetBtnEl.type = 'button';
      zenResetBtnEl.className = 'pw-btn pw-btn-quiet udl-comfort-reset';
      zenResetBtnEl.setAttribute('data-udl-zen-reset', '1');
      zenResetBtnEl.textContent = zPack.reset;
      zenResetBtnEl.addEventListener('click', performReset);
      zenGrid.append(zenLangSelectEl, zenResetBtnEl);
      zenWrapEl.appendChild(zenGrid);
      zenOptions.appendChild(zenWrapEl);
    }

    if (prefs.large || prefs.spacing || prefs.warm || prefs.hc || prefs.font || prefs.slow || prefs.srQuiet || prefs.lang !== 'en') applyPrefs();
    else applyLangUi();
    window.addEventListener('storage', function (ev) {
      if (ev && (ev.key === UDL_KEY || ev.key === STORY_UDL_KEY)) {
        prefs = readUdl();
        applyPrefs();
        notifyChange();
      }
    });
    window.AlloPacketUdl = {
      STORAGE_KEY: UDL_KEY,
      SUPPORTED_LANGS: UDL_LANG_LIST.map(function (p) { return p[0]; }),
      isRtl: function (code) { return !!UDL_RTL[normLang(code || prefs.lang)]; },
      getI18n: function (code) { return getPack(code || prefs.lang); },
      getLang: function () { return normLang(prefs.lang); },
      setLang: function (code, opts) {
        var o = opts && typeof opts === 'object' ? opts : {};
        var nextLang = normLang(code);
        prefs.lang = nextLang;
        if (o.persist !== false && !isResetting) writeUdl(prefs);
        applyPrefs();
        notifyChange();
        if (!o.fromPageSelect) {
          syncPageLangSelects(nextLang, false);
        }
      },
      getPrefs: function () { return Object.assign({}, prefs); },
      isScreenReaderQuiet: function () { return !!prefs.srQuiet; },
      cancelActiveAudio: cancelActivePlayback,
      getComfortBarHost: function () { return { bar: foldEl, row: rowEl, zenWrap: zenWrapEl }; },
      getPlaybackRate: function () { return prefs.slow ? 0.85 : 1; },
      setPref: function (key, val) {
        if (key === 'lang') { window.AlloPacketUdl.setLang(val); return; }
        if (!Object.prototype.hasOwnProperty.call(prefs, key)) return;
        prefs[key] = !!val;
        if (key === 'hc' && prefs.hc) prefs.warm = false;
        if (key === 'warm' && prefs.warm) prefs.hc = false;
        if (bodyEl) {
          if (key === 'large') bodyEl.setAttribute('data-udl-managed-large', '1');
          if (key === 'hc') bodyEl.setAttribute('data-udl-managed-hc', '1');
        }
        writeUdl(prefs);
        applyPrefs();
        notifyChange();
      },
      reset: performReset,
    };

    try {
      if (window.AlloPacketGuidedReader && typeof window.AlloPacketGuidedReader.mount === 'function') {
        window.AlloPacketGuidedReader.mount({ bar: foldEl, row: rowEl, zenWrap: zenWrapEl });
      }
    } catch (_) {}
  })();

  // 2026-12-28: Shared Cross-Packets Display & Focus Supports (Focus View #zen=1, 1/3/5-line reading ruler #ruler=1,
  // low-glare themes #theme=..., spaced accessible typography, local Lexend / Atkinson Hyperlegible fonts when
  // page CSP allows font-src 'self', and zero-PII sessionStorage persistence across Packets pages).
  var displayApi = (function initPacketsDisplaySupports() {
    var DISPLAY_SESSION_KEY = 'alloflow-packets-display/1';
    var VALID_THEMES = { default: 1, warm: 1, sepia: 1, dim: 1, dark: 1, contrast: 1 };
    var VALID_RULER_SIZES = { '1': 1, '3': 1, '5': 1 };
    var pageName = String(currentFile || '').toLowerCase();
    var supportsLocalFonts = /font-src[^;]*'self'/i.test(String(rule || ''));
    var focusOn = false;
    var rulerOn = false;
    var rulerSize = '3';
    var rulerBand = 4;
    var rulerPercent = 38;
    var activeFont = 'default';
    var activeTheme = 'default';
    var displayMenu = null;
    var panel = null;
    var focusBtn = null;
    var rulerBtn = null;
    var rulerSizeBtns = [];
    var exitFocusBtn = null;
    var fontSel = null;
    var themeSel = null;
    var rulerTop = null;
    var rulerBottom = null;

    function readDisplayPrefs() {
      try {
        if (!window.sessionStorage) return null;
        var raw = window.sessionStorage.getItem(DISPLAY_SESSION_KEY);
        if (!raw) return null;
        var parsed = JSON.parse(raw);
        return (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) ? parsed : null;
      } catch (_) {
        return null;
      }
    }

    function saveDisplayPrefs() {
      try {
        if (!window.sessionStorage) return;
        var isDefault = !focusOn && !rulerOn && rulerSize === '3' && activeFont === 'default' && activeTheme === 'default';
        if (isDefault) {
          window.sessionStorage.removeItem(DISPLAY_SESSION_KEY);
        } else {
          window.sessionStorage.setItem(DISPLAY_SESSION_KEY, JSON.stringify({
            focus: focusOn,
            ruler: rulerOn,
            rulerSize: rulerSize,
            font: activeFont,
            theme: activeTheme,
          }));
        }
      } catch (_) {}
    }

    function ensureLocalFontsLink() {
      if (!supportsLocalFonts) return;
      if (document.querySelector('link[href="packets-fonts.css"]')) return;
      var link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = 'packets-fonts.css';
      if (document.head) document.head.appendChild(link);
    }

    function setFocusView(on, opts) {
      focusOn = !!on;
      if (document.body) document.body.classList.toggle('packets-focus-mode', focusOn);
      if (focusBtn) focusBtn.setAttribute('aria-pressed', focusOn ? 'true' : 'false');
      if (exitFocusBtn) exitFocusBtn.hidden = !focusOn;
      if (!opts || opts.persist !== false) saveDisplayPrefs();
    }

    // Keep the public 0–12 band for callers but position the visible
    // guide precisely enough for one line, including the viewport edges.
    function placeRuler(pct) {
      rulerPercent = Math.max(0, Math.min(99, Math.round(pct)));
      var pos = ('0' + rulerPercent).slice(-2);
      if (rulerTop && rulerTop.getAttribute('data-at') !== pos) {
        rulerTop.setAttribute('data-at', pos);
        rulerBottom.setAttribute('data-at', pos);
      }
      var band = Math.max(0, Math.min(12, Math.round((rulerPercent - 14) / 6)));
      if (rulerBand !== band || !document.documentElement.hasAttribute('data-packets-ruler-band')) {
        rulerBand = band;
        document.documentElement.setAttribute('data-packets-ruler-band', String(band));
      }
    }

    function updateRulerY(y) {
      if (!rulerOn || !isFinite(y)) return;
      placeRuler((y / (window.innerHeight || 768)) * 100);
    }

    function syncRulerSizeUI() {
      if (rulerBtn) rulerBtn.textContent = rulerSize + '-line reading ruler';
      rulerSizeBtns.forEach(function (btn) {
        btn.setAttribute('aria-pressed', btn.getAttribute('data-packets-ruler-size-btn') === rulerSize ? 'true' : 'false');
      });
    }

    function setRulerSize(size, opts) {
      var next = String(size || '3').trim();
      if (!Object.prototype.hasOwnProperty.call(VALID_RULER_SIZES, next)) next = '3';
      rulerSize = next;
      document.documentElement.setAttribute('data-packets-ruler-size', rulerSize);
      syncRulerSizeUI();
      if (!opts || opts.persist !== false) saveDisplayPrefs();
    }

    function setReadingRuler(on, opts) {
      rulerOn = !!on;
      if (rulerBtn) rulerBtn.setAttribute('aria-pressed', rulerOn ? 'true' : 'false');
      if (rulerOn) {
        if (!rulerTop && document.body) {
          rulerTop = document.createElement('div');
          rulerTop.id = 'packets-reading-ruler-top';
          rulerTop.className = 'packets-reading-ruler-shade';
          rulerTop.setAttribute('aria-hidden', 'true');
          rulerBottom = document.createElement('div');
          rulerBottom.id = 'packets-reading-ruler-bottom';
          rulerBottom.className = 'packets-reading-ruler-shade';
          rulerBottom.setAttribute('aria-hidden', 'true');
          document.body.append(rulerTop, rulerBottom);
        }
        if (rulerTop) rulerTop.hidden = false;
        if (rulerBottom) rulerBottom.hidden = false;
        document.documentElement.setAttribute('data-packets-ruler-size', rulerSize);
        placeRuler(rulerPercent);
      } else {
        if (rulerTop) rulerTop.hidden = true;
        if (rulerBottom) rulerBottom.hidden = true;
      }
      if (!opts || opts.persist !== false) saveDisplayPrefs();
    }

    function setReadingFont(fontId, opts) {
      var next = String(fontId || 'default').toLowerCase();
      if ((next === 'lexend' || next === 'atkinson') && !supportsLocalFonts) next = 'spaced';
      if (next !== 'lexend' && next !== 'atkinson' && next !== 'spaced') next = 'default';
      activeFont = next;
      if (next === 'lexend' || next === 'atkinson') ensureLocalFontsLink();
      if (next === 'default') document.documentElement.removeAttribute('data-packets-font');
      else document.documentElement.setAttribute('data-packets-font', next);
      if (fontSel && fontSel.value !== next) fontSel.value = next;
      if (!opts || opts.persist !== false) saveDisplayPrefs();
    }

    function setReadingTheme(themeId, opts) {
      var raw = String(themeId || 'default').toLowerCase().trim();
      if (raw === 'highcontrast' || raw === 'high-contrast') raw = 'contrast';
      var next = Object.prototype.hasOwnProperty.call(VALID_THEMES, raw) ? raw : 'default';
      activeTheme = next;
      if (next === 'default') document.documentElement.removeAttribute('data-theme');
      else document.documentElement.setAttribute('data-theme', next);
      if (themeSel && themeSel.value !== next) themeSel.value = next;
      if (!opts || opts.persist !== false) saveDisplayPrefs();
    }

    document.addEventListener('mousemove', function (e) {
      if (rulerOn && e) updateRulerY(e.clientY);
    }, { passive: true });
    document.addEventListener('touchstart', function (e) {
      if (rulerOn && e && e.touches && e.touches.length === 1) updateRulerY(e.touches[0].clientY);
    }, { passive: true });
    document.addEventListener('touchmove', function (e) {
      if (rulerOn && e && e.touches && e.touches.length === 1) updateRulerY(e.touches[0].clientY);
    }, { passive: true });
    document.addEventListener('focusin', function (e) {
      if (!rulerOn || !e || !e.target || typeof e.target.getBoundingClientRect !== 'function') return;
      var rect = e.target.getBoundingClientRect();
      if (rect && rect.height > 0) updateRulerY(rect.top + rect.height / 2);
    });
    function showDisplay(open) {
      var returnFocus = !open && panel.contains(document.activeElement);
      displayMenu.setAttribute('aria-expanded', String(open));
      panel.hidden = !open;
      if (returnFocus) displayMenu.focus();
    }

    document.addEventListener('keydown', function (e) {
      if (!e || e.defaultPrevented || e.isComposing || e.keyCode === 229) return;
      if (rulerOn && e.altKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
        if (typeof e.preventDefault === 'function') e.preventDefault();
        var line = parseFloat(window.getComputedStyle(document.body).lineHeight) || 27;
        var step = Math.max(1, Math.round(100 * line / (window.innerHeight || 768)));
        placeRuler(rulerPercent + (e.key === 'ArrowUp' ? -step : step));
        return;
      }
      if (e.key === 'Escape' || e.key === 'Esc') {
        if (displayMenu && !panel.hidden && (panel.contains(e.target) || displayMenu === e.target || panel.contains(document.activeElement))) {
          showDisplay(false);
          e.preventDefault();
          return;
        }
        if (rulerOn) setReadingRuler(false);
      }
    });

    // Mount compact Display & Focus control in .top-row on standard Packets pages (skip Typing which has its own bar and Open sandbox).
    var topRow = document.querySelector('header.top .top-row');
    if (topRow && pageName !== 'packets-typing.html' && pageName !== 'packets-open.html' && !document.getElementById('packets-display-menu')) {
      displayMenu = document.createElement('button');
      displayMenu.type = 'button';
      displayMenu.id = 'packets-display-menu';
      displayMenu.className = 'packets-display-menu no-print';
      displayMenu.textContent = 'Display & focus';
      displayMenu.setAttribute('aria-expanded', 'false');
      panel = document.createElement('div');
      panel.id = 'packets-display-panel';
      panel.className = 'packets-display-panel no-print';
      panel.setAttribute('role', 'region');
      panel.setAttribute('aria-label', 'Display and focus supports');
      panel.hidden = true;
      displayMenu.setAttribute('aria-controls', panel.id);
      displayMenu.addEventListener('click', function () { showDisplay(panel.hidden); });
      var quick = document.createElement('div');
      quick.className = 'packets-display-buttons';
      var choices = document.createElement('div');
      choices.className = 'packets-display-selects';

      focusBtn = document.createElement('button');
      focusBtn.type = 'button';
      focusBtn.id = 'packets-focus-toggle';
      focusBtn.className = 'packets-display-btn';
      focusBtn.setAttribute('aria-pressed', 'false');
      focusBtn.textContent = 'Focus view (hide extra menus)';
      focusBtn.addEventListener('click', function () { setFocusView(!focusOn); });

      rulerBtn = document.createElement('button');
      rulerBtn.type = 'button';
      rulerBtn.id = 'packets-ruler-toggle';
      rulerBtn.className = 'packets-display-btn';
      rulerBtn.setAttribute('aria-pressed', 'false');
      rulerBtn.textContent = '3-line reading ruler';
      rulerBtn.addEventListener('click', function () { setReadingRuler(!rulerOn); });

      var rulerSizeWrap = document.createElement('div');
      rulerSizeWrap.className = 'packets-display-ruler-row';
      var rulerSizeLabel = document.createElement('span');
      rulerSizeLabel.id = 'packets-ruler-size-label';
      rulerSizeLabel.className = 'packets-display-label';
      rulerSizeLabel.textContent = 'Reading ruler height';
      var rulerSizeGroup = document.createElement('div');
      rulerSizeGroup.id = 'packets-ruler-size-group';
      rulerSizeGroup.className = 'packets-display-size-group';
      rulerSizeGroup.setAttribute('role', 'group');
      rulerSizeGroup.setAttribute('aria-labelledby', 'packets-ruler-size-label');
      [['1', '1 line'], ['3', '3 lines'], ['5', '5 lines']].forEach(function (pair) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'packets-display-size-btn';
        b.setAttribute('data-packets-ruler-size-btn', pair[0]);
        b.setAttribute('aria-pressed', pair[0] === rulerSize ? 'true' : 'false');
        b.textContent = pair[1];
        b.addEventListener('click', function () {
          setRulerSize(pair[0]);
          if (!rulerOn) setReadingRuler(true);
        });
        rulerSizeBtns.push(b);
        rulerSizeGroup.appendChild(b);
      });
      var rulerHint = document.createElement('p');
      rulerHint.className = 'packets-display-hint';
      rulerHint.textContent = 'Move by touch, mouse or Alt + ↑ or ↓. Esc closes the menu, then the ruler.';
      rulerSizeWrap.append(rulerSizeLabel, rulerSizeGroup, rulerHint);

      var fontLabel = document.createElement('label');
      fontLabel.className = 'packets-display-label';
      fontLabel.setAttribute('for', 'packets-font-select');
      fontLabel.textContent = 'Reading text style';

      fontSel = document.createElement('select');
      fontSel.id = 'packets-font-select';
      fontSel.className = 'packets-display-select';
      var fontOptions = [['default', 'Default system font'], ['spaced', 'Wider spacing']];
      if (supportsLocalFonts) {
        fontOptions.push(['lexend', 'Lexend']);
        fontOptions.push(['atkinson', 'Atkinson Hyperlegible']);
      }
      fontOptions.forEach(function (pair) {
        var opt = document.createElement('option');
        opt.value = pair[0];
        opt.textContent = pair[1];
        fontSel.appendChild(opt);
      });
      fontSel.addEventListener('change', function () { setReadingFont(fontSel.value); });
      fontLabel.appendChild(fontSel);

      var themeLabel = document.createElement('label');
      themeLabel.className = 'packets-display-label';
      themeLabel.setAttribute('for', 'packets-theme-select');
      themeLabel.textContent = 'Page color & glare';

      themeSel = document.createElement('select');
      themeSel.id = 'packets-theme-select';
      themeSel.className = 'packets-display-select';
      [
        ['default', 'Default page colors'],
        ['warm', 'Warm cream (low glare)'],
        ['sepia', 'Sepia paper'],
        ['dim', 'Dim gray (soft contrast)'],
        ['dark', 'Dark mode'],
        ['contrast', 'High contrast'],
      ].forEach(function (pair) {
        var opt = document.createElement('option');
        opt.value = pair[0];
        opt.textContent = pair[1];
        themeSel.appendChild(opt);
      });
      themeSel.addEventListener('change', function () { setReadingTheme(themeSel.value); });
      themeLabel.appendChild(themeSel);

      var done = document.createElement('button');
      done.type = 'button';
      done.className = 'packets-display-done';
      done.textContent = 'Done';
      done.addEventListener('click', function () { showDisplay(false); });
      quick.append(focusBtn, rulerBtn);
      choices.append(fontLabel, themeLabel);
      panel.append(quick, rulerSizeWrap, choices, done);

      exitFocusBtn = document.createElement('button');
      exitFocusBtn.type = 'button';
      exitFocusBtn.id = 'packets-focus-exit';
      exitFocusBtn.className = 'packets-focus-exit no-print';
      exitFocusBtn.hidden = true;
      exitFocusBtn.textContent = 'Exit focus view';
      exitFocusBtn.addEventListener('click', function () {
        setFocusView(false);
        displayMenu.focus();
      });

      topRow.append(exitFocusBtn, displayMenu, panel);
    }

    // Restore tab-scoped preferences from sessionStorage without writing when empty.
    var savedPrefs = readDisplayPrefs();
    if (savedPrefs) {
      if (savedPrefs.theme) setReadingTheme(savedPrefs.theme, { persist: false });
      if (savedPrefs.font) setReadingFont(savedPrefs.font, { persist: false });
      if (savedPrefs.rulerSize) setRulerSize(savedPrefs.rulerSize, { persist: false });
      // Do not carry a shade or a hidden header into an activity with no way to switch it off.
      if (savedPrefs.ruler && displayMenu) setReadingRuler(true, { persist: false });
      if (savedPrefs.focus && displayMenu) setFocusView(true, { persist: false });
    }

    // Apply URL hash parameters (#zen=1, #ruler=1, #rulerSize=1|3|5, #font=lexend|atkinson|spaced, #theme=warm|sepia|dim|dark|contrast) non-destructively.
    var rawHash = String((window.location && window.location.hash) || '').replace(/^#/, '');
    if (rawHash) {
      if (/(?:^|&)zen=1(?:&|$)/i.test(rawHash)) setFocusView(true);
      var rulerSizeMatch = rawHash.match(/(?:^|&)rulerSize=(1|3|5)(?:&|$)/i);
      if (rulerSizeMatch) setRulerSize(rulerSizeMatch[1]);
      if (/(?:^|&)ruler=1(?:&|$)/i.test(rawHash)) setReadingRuler(true);
      var fontMatch = rawHash.match(/(?:^|&)font=(lexend|atkinson|spaced)(?:&|$)/i);
      if (fontMatch) setReadingFont(fontMatch[1]);
      var themeMatch = rawHash.match(/(?:^|&)theme=(default|warm|sepia|dim|dark|contrast|highcontrast|high-contrast)(?:&|$)/i);
      if (themeMatch) setReadingTheme(themeMatch[1]);
    }

    return {
      setFocusView: setFocusView,
      setReadingRuler: setReadingRuler,
      setRulerSize: setRulerSize,
      setReadingFont: setReadingFont,
      setReadingTheme: setReadingTheme,
      getDisplayState: function () {
        return {
          focus: focusOn,
          ruler: rulerOn,
          rulerSize: rulerSize,
          rulerBand: rulerBand,
          font: activeFont,
          theme: activeTheme,
          supportsLocalFonts: supportsLocalFonts,
        };
      },
    };
  })();

  try {
    var activeRibbonLink = document.querySelector('.sec-ribbon a[aria-current="page"]');
    if (activeRibbonLink && activeRibbonLink.parentElement) {
      var ribbonEl = activeRibbonLink.parentElement;
      if (ribbonEl.scrollWidth > ribbonEl.clientWidth) {
        ribbonEl.scrollLeft = Math.max(0, activeRibbonLink.offsetLeft - ribbonEl.offsetLeft - 16);
      }
    }
  } catch (_) {}

  window.AlloPacketPage = {
    isOfflineOnly: function () { return isOfflineOnly; },
    rewriteOfflineHref: rewriteOfflineHref,
    applyOfflineOnlyPrune: applyOfflineOnlyPrune,
    setFocusView: displayApi.setFocusView,
    setReadingRuler: displayApi.setReadingRuler,
    setRulerSize: displayApi.setRulerSize,
    setReadingFont: displayApi.setReadingFont,
    setReadingTheme: displayApi.setReadingTheme,
    getDisplayState: displayApi.getDisplayState,
  };
})();
