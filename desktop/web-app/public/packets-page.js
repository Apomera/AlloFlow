// Shared by the Packets pages. No network, nothing stored:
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
  // One set of routes for the home questions and the links back from makers.
  function guideSteps() {
    // Give subject choices the same order under every goal. Where there is
    // just one maker (e.g. math checks), go straight there without another step.
    var subjects = function (goal, title, literacy, math, shortcut) {
      return { goal: goal, title: title, subjects: true, choices: [['Language and literacy', literacy], ['Math', math]], shortcut: shortcut };
    };
    return {
      practice: subjects('Make practice', 'What should students practice?', '#reading', '#math-practice', ['Browse ready-made activities', 'packets-packs.html']),
      progress: subjects('Check progress', 'What would you like to check?', '#reading-checks', 'packets-check.html', ['Check quick naming', 'packets-symbol-runner.html#check-mode']),
      teach: subjects('Teach together', 'What are you teaching?', '#reading-together', '#math-together', ['More tools (AAC, Focus, Quiz, Pictures, Voice, RTI)', '#more-tools']),
      reading: { parent: 'practice', title: 'What should students work on?', choices: [
        ['Guided Reading Pathway (K–12 adaptive)', 'packets-pathway.html'],
        ['Letter sounds, Heart Words, word chains or spelling', 'packets-make.html#help=standard'],
        ['Vocabulary & deep word meanings', 'packets-vocab.html#practice-mode'],
        ['Choose missing words in a passage (Maze)', 'packets-maze.html#practice-mode'],
        ['Name letters or sounds quickly', 'packets-symbol-runner.html#mode=letter_sounds']
      ], shortcut: ['Elementary (K–5) & 6–12 Comprehension, Morphology, Grammar, Writing & Pathways', '#reading-hs'] },
      'reading-hs': { parent: 'reading', title: 'Comprehension, Morphology, Grammar, Writing & Pathways (Grades 2–12)', choices: [
        ['Guided reading comprehension (Elementary & 6–12)', 'packets-comprehension.html#zone=elem'],
        ['Word parts, syllables & morphology (Elementary & 6–12)', 'packets-morphology.html#zone=elem'],
        ['Grammar & academic syntax (Elementary & 6–12)', 'packets-grammar.html#zone=elem'],
        ['K–12 Structured Writing Studio & choice boards', 'packets-choice.html#mode=writing'],
        ['Listen and read along', 'packets-read-along.html'],
        ['Elementary Reading Pathway (Grades 2–5 · 3 tracks)', 'packets-packs.html#path=path_25_reading'],
        ['Middle School Reading Pathway (Grades 6–8 · 3 tracks)', 'packets-packs.html#path=path_68_reading'],
        ['High School Reading Pathway (Grades 9–12 · 3 tracks)', 'packets-packs.html#path=path_912_reading']
      ] },
      'math-practice': { parent: 'practice', title: 'Which math skill?', choices: [
        ['Guided Math Pathway (K–12 visual CRA, Steps 1–17)', 'packets-math-pathway.html'],
        ['Practice math facts', 'packets-math-practice.html'],
        ['Build with visual math manipulatives', 'packets-manipulatives.html'],
        ['Find the number that makes 10', 'packets-symbol-runner.html#mode=math_make_10'],
        ['Explore STEM math quick checks', 'packets-stem-lab.html']
      ], shortcut: ['Grades 6–12 math & life skills (Placement, Secondary Studio, Money & Schedules)', '#math-practice-more'] },
      'math-practice-more': { parent: 'math-practice', title: 'Grades 6–12 math & life skills', choices: [
        ['Math Practice-Track Check (Grades 6–12)', 'packets-math-placement.html'],
        ['Secondary Math Practice Maker (Grades 6–12)', 'packets-math-secondary.html'],
        ['Practice money, schedules and life skills', 'packets-life-skills.html']
      ] },
      'math-together': { parent: 'teach', title: 'What math skill are you teaching?', choices: [
        ['Teach a math fact step by step (on screen)', 'packets-math-teach.html'],
        ['Teach a short visual math lesson (20 lessons)', 'packets-math-routines.html'],
        ['Model with visual math manipulatives', 'packets-manipulatives.html'],
        ['Open Math Intervention Studio (18 lessons)', 'packets-math-studio.html'],
        ['Run a timed small-group lesson block', 'packets-lesson-block.html']
      ], shortcut: ['More math studios (Place Value, Area Models, Word Problems, Fractions, Time, Equations, Number Lines, Ratios, Coordinates, Geometry, Data, Rotations)', '#math-together-more'] },
      'math-together-more': { parent: 'math-together', title: 'More live math teaching studios', choices: [
        ['Teach math facts with a teacher script', 'packets-math-practice.html#script=1'],
        ['Teach place value & regrouping (on screen)', 'packets-place-value-teach.html'],
        ['Teach multiplication area models & partial products (on screen)', 'packets-area-model-teach.html'],
        ['Teach word-problem schemas & bar models (on screen)', 'packets-word-problem-teach.html'],
        ['Teach fraction comparison & equivalence (on screen)', 'packets-fraction-teach.html'],
        ['Teach analog clocks & elapsed time (on screen)', 'packets-time-teach.html'],
        ['Teach balance-scale equations (on screen)', 'packets-balance-teach.html'],
        ['Teach open number lines, integers & decimals (on screen)', 'packets-number-line-teach.html'],
        ['Teach coordinate plane, slope & linear functions (on screen)', 'packets-coord-teach.html'],
        ['Teach ratios, proportions & double number lines (on screen)', 'packets-ratio-teach.html'],
        ['Teach geometry, angles, Pythagorean theorem & volume (on screen)', 'packets-geom-teach.html'],
        ['Teach data, statistics, IQR & probability (on screen)', 'packets-data-teach.html'],
        ['Plan Mon–Fri small-group rotations', 'packets-week-planner.html'],
        ['Warm up make-10 or number sense', 'packets-symbol-runner.html#mode=math_make_10'],
        ['Model a STEM quick check lab', 'packets-stem-lab.html'],
        ['Model money, schedules or life skills', 'packets-life-skills.html']
      ] },
      'reading-checks': { parent: 'progress', title: 'Which skill would you like to check?', choices: [
        ['Hearing sounds in words', 'packets-sound-check.html'],
        ['Reading word patterns', 'packets-cat.html'],
        ['Vocabulary', 'packets-vocab.html#check-mode'],
        ['Reading fluently or naming letters quickly', 'packets-literacy-cbm.html'],
        ['Understanding a passage (Maze)', 'packets-maze.html#check-mode']
      ], shortcut: ['Elementary (K–5) & 6–12 Comprehension, Morphology, Grammar & Pathways', '#reading-checks-hs'] },
      'reading-checks-hs': { parent: 'reading-checks', title: 'Comprehension, Morphology, Grammar & Pathways (Grades 2–12)', choices: [
        ['Elementary Reading Pathway (Grades 2–5 · 3 tracks)', 'packets-packs.html#path=path_25_reading'],
        ['Guided reading comprehension (Elementary & 6–12)', 'packets-comprehension.html#zone=elem'],
        ['Multisyllabic words & morphology (Elementary & 6–12)', 'packets-morphology.html#zone=elem'],
        ['Grammar & academic syntax (Elementary & 6–12)', 'packets-grammar.html#zone=elem'],
        ['3-Strand Reading Placement Check (Grades 6–12)', 'packets-packs.html#path=path_912_reading']
      ] },
      'reading-together': { parent: 'teach', title: 'What would help your class?', choices: [
        ['Teach sounds step by step', 'packets-make.html#teach=1'],
        ['Teach vocabulary step by step (on screen)', 'packets-vocab-teach.html'],
        ['Present or print word cards', 'packets-present-export.html'],
        ['Run a timed small-group lesson block', 'packets-lesson-block.html'],
        ['Teach a sound after a mistake', 'packets-make.html#help=dynamic']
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
      ] },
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
    var porch = document.getElementById('front-porch');
    var question = guide.querySelector('h2'), shortcut = guide.querySelector('.guide-shortcut');
    var first = guide.querySelector('.guide-choices'), next = guide.querySelector('.guide-next');
    var back = guide.querySelector('.guide-back'), links = guide.querySelector('.guide-links');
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
      if (all) directoryExpanded = true;
      if (porch) porch.hidden = !home;
      document.querySelector('.student-door').hidden = !home;
      if (dirToggleWrap) {
        dirToggleWrap.hidden = !home;
        if (dirToggleBtn) {
          dirToggleBtn.setAttribute('aria-expanded', directoryExpanded ? 'true' : 'false');
          dirToggleBtn.textContent = directoryExpanded
            ? 'Hide All Tools Directory'
            : 'Show All Tools Directory (49 tools & makers)';
        }
      }
      tools.hidden = !(all || (home && directoryExpanded));
      results.hidden = !scores && !all;
      first.hidden = !home;
      links.hidden = !home;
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
      guide.hidden = false;
      if (event && (step || id === 'start' || id === 'tools' || id === 'results' || !id)) {
        question.focus({ preventScroll: true });
        if (guide.scrollIntoView) guide.scrollIntoView({ block: 'nearest' });
      } else if (all && target !== tools && target.scrollIntoView) target.scrollIntoView();
    };
    document.getElementById('main').classList.add('home-guided');
    showPath();
    window.addEventListener('hashchange', showPath);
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
        ['packets-pathway.html', 'Guided Reading Pathway'],
        ['packets-make.html', 'Phonics & Sounds'],
        ['packets-sound-check.html', 'Sound Skills Check'],
        ['packets-cat.html', 'Word Reading Check'],
        ['packets-literacy-cbm.html', 'Reading Fluency Checks'],
        ['packets-symbol-runner.html', 'Quick Naming'],
        ['packets-maze.html', 'Maze Reading'],
        ['packets-comprehension.html', 'Guided Comprehension'],
        ['packets-read-along.html', 'Read-Along'],
        ['packets-chain-teach.html', 'Teach Word Chaining'],
        ['packets-fluency-teach.html', 'Teach Fluency & Echo Reading'],
        ['packets-story-trail.html', "Wordwright's Cottage (Story Trail)"],
      ],
    },
    {
      label: 'Vocabulary & writing',
      links: [
        ['packets-vocab.html', 'Vocabulary'],
        ['packets-morphology.html', 'Multisyllabic Words & Morphology'],
        ['packets-grammar.html', 'Grammar & Academic Syntax'],
        ['packets-vocab-teach.html', 'Teach Vocabulary (On Screen)'],
        ['packets-morphology-teach.html', 'Teach Multisyllabic Words & Morphology'],
        ['packets-spelling-teach.html', 'Teach Spelling & Dictation'],
        ['packets-sentence-teach.html', 'Teach Sentence Building'],
        ['packets-choice.html', 'Choice, Sort & Write'],
        ['packets-typing.html', 'Accessible Typing Practice'],
        ['packets-present-export.html', 'Present & print'],
      ],
    },
    {
      label: 'Math & STEM',
      links: [
        ['packets-math-pathway.html', 'Guided Math Pathway'],
        ['packets-math-practice.html', 'Math Fact Practice'],
        ['packets-math-teach.html', 'Teach Math Facts (On Screen)'],
        ['packets-math-routines.html', 'Visual Math Lessons'],
        ['packets-place-value-teach.html', 'Teach Place Value & Regrouping'],
        ['packets-area-model-teach.html', 'Teach Multiplication Area Models'],
        ['packets-word-problem-teach.html', 'Teach Word-Problem Schemas'],
        ['packets-fraction-teach.html', 'Teach Fraction Comparison'],
        ['packets-time-teach.html', 'Teach Clocks & Elapsed Time'],
        ['packets-balance-teach.html', 'Teach Balance-Scale Equations'],
        ['packets-number-line-teach.html', 'Teach Open Number Lines & Integers'],
        ['packets-coord-teach.html', 'Coordinate Plane & Linear Studio'],
        ['packets-ratio-teach.html', 'Ratios & Double Number Line Studio'],
        ['packets-geom-teach.html', 'Geometry, Angles & Volume Studio'],
        ['packets-data-teach.html', 'Data, Statistics & Probability Studio'],
        ['packets-check.html', 'Math Check'],
        ['packets-manipulatives.html', 'Visual Math Manipulatives'],
        ['packets-math-studio.html', 'Math Intervention Studio'],
        ['packets-math-placement.html', '6\u201312 Math Placement'],
        ['packets-math-secondary.html', 'Secondary Math Studio (6\u201312)'],
        ['packets-stem-suite.html', '10-Lab NGSS STEM Suite Hub'],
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
        ['packets-stem-lab.html', 'STEM Quick Checks'],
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
        ['packets-desk-cards.html', 'Multi-Tool QR Desk Cards'],
        ['packets-lesson-block.html', 'Small-Group Lesson Block'],
        ['packets-week-planner.html', 'Weekly Rotation Planner'],
        ['packets-quiz-export.html', 'Offline Quiz & Paper Exit Ticket'],
        ['packets-packs.html', 'Starter Pack Library'],
        ['packets-playlist.html', 'Unit Playlists'],
        ['packets-compile.html', 'Bring In from AlloFlow'],
      ],
    },
    {
      label: 'Results',
      links: [
        ['packets-results.html', 'Add up results'],
        ['packets-my-progress.html', 'My Reading & Math Progress (Students)'],
        ['packets-district-console.html', 'District Progress Console'],
        ['packets-rti.html', 'RTI studies and local norms'],
        ['packets-qr.html', 'Collect results by QR code'],
      ],
    },
    {
      label: 'Zero-AI District & Pilot Suite',
      links: [
        ['packets-typing.html', 'Accessible Typing Practice (K–12)'],
        ['packets-stem-suite.html', '10-Lab NGSS STEM Hub (Grades 6–12)'],
        ['packets-projector.html', 'Classroom Projector Launch Wall'],
        ['packets-desk-cards.html', 'Multi-Tool QR Desk Cards'],
        ['packets-pilot-kit.html', '6-Week District Pilot-in-a-Box'],
        ['packets-vpat.html', 'WCAG 2.1 AA VPAT & IT Brief'],
      ],
    },
  ];
  var currentFile = String((at && at.pathname) || '').split('/').pop().toLowerCase();
  // The standalone site serves both /packets-make and /packets-make.html.
  if (/^packets-[a-z0-9-]+$/.test(currentFile)) currentFile += '.html';
  function showGuideTrail(id) {
    var routes = guideSteps(), heading = document.querySelector('main h1');
    if (!heading || !Object.prototype.hasOwnProperty.call(routes, id)) return;
    var step = routes[id], goal = step.parent || id;
    function opensHere(choice) {
      if (choice[1].split('#')[0] === currentFile) return true;
      if (id === 'teach' && choice[1] === '#math-together' && currentFile === 'packets-manipulatives.html') return true;
      return false;
    }
    if (!step.choices.some(opensHere) && !(step.shortcut && opensHere(step.shortcut))) return;
    var subject = routes[goal].choices.find(function (choice) {
      return step.parent ? choice[1] === '#' + id : opensHere(choice);
    });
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
    part(routes[goal].goal, goal);
    if (subject) part(subject[0], step.parent && id);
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
    var teaching = via && (via[1] === 'teach' || via[1] === 'reading-together' || via[1] === 'reading-together-more' || via[1] === 'math-together' || via[1] === 'math-together-more') && document.querySelector('.guide-trail');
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
    nav.appendChild(frag);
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
      bar.append(lbl, inp, chipRow, st);
      toolsRoot.insertBefore(bar, toolsRoot.firstChild);
    }
    var input = document.getElementById('hub-search');
    var status = document.getElementById('hub-filter-status');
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
      if (/packets-(?:make|sound-check|cat|literacy-cbm|symbol-runner|story-trail|chain-teach|spelling-teach|fluency-teach|read-along|vocab|maze|pathway|math-pathway|comprehension|morphology|grammar|choice|my-progress|packs|sentence-teach)\b/.test(hrefs)) t.k5 = true;
      if (/packets-(?:comprehension|morphology|grammar|my-progress|vocab|maze|choice|playlist|packs|sentence-teach|morphology-teach|fluency-teach|pathway|math-pathway|math-placement|math-secondary|coord-teach|ratio-teach|geom-teach|data-teach)\b/.test(hrefs) || /6–12|6-12|secondary|high school|multisyllabic|syntax|morphology|comprehension/.test(txt)) t['612'] = true;
      if (/packets-(?:math|check|manipulatives|stem|place-value|area-model|word-problem|fraction|time|balance|number-line|coord|ratio|geom|data)\b/.test(hrefs)) t.math = true;
      if (/packets-(?:life-skills|aac|sel|choice|read-along|present-export|pictures)\b/.test(hrefs) || /udl|aac|calm|life skills|focus|switch/.test(txt)) t.sped = true;
      if (/packets-(?:class|lesson-block|week-planner|quiz-export|packs|playlist|compile|results|rti|qr|it|verify|district-setup|district-console|voice|present-export|pictures)|-teach\.html/.test(hrefs)) t.teacher = true;
      return t;
    }

    var allEntries = goalItems.concat(foldItems).map(function (el) {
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
    var activeFont = 'default';
    var activeTheme = 'default';
    var displayMenu = null;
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

    function setRulerBand(band) {
      var next = Math.max(0, Math.min(12, Math.round(Number(band))));
      if (!isFinite(next)) next = 4;
      rulerBand = next;
      document.documentElement.setAttribute('data-packets-ruler-band', String(rulerBand));
    }

    function updateRulerY(y) {
      if (!rulerOn) return;
      var vh = (window.innerHeight || 768);
      var pct = Math.max(14, Math.min(86, Math.round(((Number(y) || (vh * 0.38)) / vh) * 100)));
      setRulerBand(Math.round((pct - 14) / 6));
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
        setRulerBand(rulerBand);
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
    document.addEventListener('keydown', function (e) {
      if (!e || e.isComposing || e.keyCode === 229) return;
      if (rulerOn && e.altKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
        if (typeof e.preventDefault === 'function') e.preventDefault();
        setRulerBand(rulerBand + (e.key === 'ArrowUp' ? -1 : 1));
        return;
      }
      if (e.key === 'Escape' || e.key === 'Esc') {
        if (displayMenu && displayMenu.open) {
          var sum = displayMenu.querySelector('summary');
          var inside = displayMenu.contains(document.activeElement);
          displayMenu.open = false;
          if (inside && sum && typeof sum.focus === 'function') sum.focus();
          if (typeof e.preventDefault === 'function') e.preventDefault();
          return;
        }
        if (rulerOn) setReadingRuler(false);
      }
    });
    document.addEventListener('click', function (e) {
      if (displayMenu && displayMenu.open && e && !displayMenu.contains(e.target)) {
        displayMenu.open = false;
      }
    });

    // Mount compact Display & Focus control in .top-row on standard Packets pages (skip Typing which has its own bar and Open sandbox).
    var topRow = document.querySelector('header.top .top-row');
    if (topRow && pageName !== 'packets-typing.html' && pageName !== 'packets-open.html' && !document.getElementById('packets-display-menu')) {
      displayMenu = document.createElement('details');
      displayMenu.id = 'packets-display-menu';
      displayMenu.className = 'packets-display-menu no-print';
      var summary = document.createElement('summary');
      summary.textContent = 'Display & focus';
      var panel = document.createElement('div');
      panel.className = 'packets-display-panel';
      panel.setAttribute('role', 'region');
      panel.setAttribute('aria-label', 'Display and focus supports');

      var heading = document.createElement('p');
      heading.className = 'packets-display-panel-title';
      heading.textContent = 'Reading & focus supports';

      focusBtn = document.createElement('button');
      focusBtn.type = 'button';
      focusBtn.id = 'packets-focus-toggle';
      focusBtn.className = 'packets-display-btn';
      focusBtn.setAttribute('aria-pressed', 'false');
      focusBtn.textContent = 'Focus view (hide extra chrome)';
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
      rulerHint.textContent = 'Move ruler with pointer, touch drag, or Alt+Up/Down. Esc turns off.';
      rulerSizeWrap.append(rulerSizeLabel, rulerSizeGroup, rulerHint);

      var fontLabel = document.createElement('label');
      fontLabel.className = 'packets-display-label';
      fontLabel.setAttribute('for', 'packets-font-select');
      fontLabel.textContent = 'Reading text style';

      fontSel = document.createElement('select');
      fontSel.id = 'packets-font-select';
      fontSel.className = 'packets-display-select';
      var fontOptions = [['default', 'Default system font'], ['spaced', 'Spaced reading text (WCAG 1.4.12)']];
      if (supportsLocalFonts) {
        fontOptions.push(['lexend', 'Lexend (local dyslexia-friendly)']);
        fontOptions.push(['atkinson', 'Atkinson Hyperlegible (local low-vision)']);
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
        ['contrast', 'High contrast (black / yellow)'],
      ].forEach(function (pair) {
        var opt = document.createElement('option');
        opt.value = pair[0];
        opt.textContent = pair[1];
        themeSel.appendChild(opt);
      });
      themeSel.addEventListener('change', function () { setReadingTheme(themeSel.value); });
      themeLabel.appendChild(themeSel);

      panel.append(heading, focusBtn, rulerBtn, rulerSizeWrap, fontLabel, themeLabel);
      displayMenu.append(summary, panel);

      exitFocusBtn = document.createElement('button');
      exitFocusBtn.type = 'button';
      exitFocusBtn.id = 'packets-focus-exit';
      exitFocusBtn.className = 'packets-focus-exit no-print';
      exitFocusBtn.hidden = true;
      exitFocusBtn.textContent = 'Exit focus view';
      exitFocusBtn.addEventListener('click', function () { setFocusView(false); });

      topRow.append(displayMenu, exitFocusBtn);
    }

    // Restore tab-scoped preferences from sessionStorage without writing when empty.
    var savedPrefs = readDisplayPrefs();
    if (savedPrefs) {
      if (savedPrefs.theme) setReadingTheme(savedPrefs.theme, { persist: false });
      if (savedPrefs.font) setReadingFont(savedPrefs.font, { persist: false });
      if (savedPrefs.rulerSize) setRulerSize(savedPrefs.rulerSize, { persist: false });
      if (savedPrefs.ruler) setReadingRuler(true, { persist: false });
      if (savedPrefs.focus) setFocusView(true, { persist: false });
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
