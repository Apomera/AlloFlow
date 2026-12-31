// AlloFlow Packets: Daily Small-Group Lesson Block Runner (2026-12-13).
// Zero AI, zero accounts, zero external hosts (connect-src 'none').
// Orchestrates timed 10-20 minute intervention blocks across on-screen teaching studios,
// passing code names (#learners=) and target words (#words=) cleanly without browser storage.
(function (root) {
  'use strict';

  var PLAN_KIND = 'alloflow-lesson-block/1';
  var FIRMUP_BUNDLE_KIND = 'alloflow-firmup-bundle/1';
  var MAX_STEPS = 12;

  var STUDIO_CATALOG = {
    phonics: { label: 'Phonics & Sounds Studio', href: 'packets-make.html#teach=1', supportsWords: false, supportsLearners: false, wordsParam: 'rehearse' },
    chain: { label: 'Word-Chain Studio', href: 'packets-chain-teach.html', supportsWords: true, supportsLearners: true },
    spelling: { label: 'Spelling & Dictation Studio', href: 'packets-spelling-teach.html', supportsWords: true, supportsLearners: true },
    morphology: { label: 'Morphology & Multisyllabic Studio', href: 'packets-morphology-teach.html', supportsWords: true, supportsLearners: true },
    vocab: { label: 'Vocabulary Studio', href: 'packets-vocab-teach.html', supportsWords: true, supportsLearners: true },
    fluency: { label: 'Fluency & Echo-Reading Studio', href: 'packets-fluency-teach.html', supportsWords: false, supportsLearners: true },
    sentence: { label: 'Sentence Building Studio', href: 'packets-sentence-teach.html', supportsWords: false, supportsLearners: true },
    math: { label: 'Math Facts Studio', href: 'packets-math-teach.html', supportsWords: false, supportsLearners: true },
    place_value: { label: 'Place Value & Regrouping Studio', href: 'packets-place-value-teach.html', supportsWords: false, supportsLearners: true },
    area_model: { label: 'Multiplication Area-Model Studio', href: 'packets-area-model-teach.html', supportsWords: false, supportsLearners: true },
    time: { label: 'Analog Clock & Elapsed Time Studio', href: 'packets-time-teach.html', supportsWords: false, supportsLearners: true },
    balance: { label: 'Balance-Scale Equations Studio', href: 'packets-balance-teach.html', supportsWords: false, supportsLearners: true },
    number_line: { label: 'Open Number-Line & Integers Studio', href: 'packets-number-line-teach.html', supportsWords: false, supportsLearners: true },
    word_problem: { label: 'Word-Problem Schema Studio', href: 'packets-word-problem-teach.html', supportsWords: false, supportsLearners: true },
    fractions: { label: 'Fraction Comparison Studio', href: 'packets-fraction-teach.html', supportsWords: false, supportsLearners: true },
    ratio: { label: 'Ratios & Double Number Lines Studio', href: 'packets-ratio-teach.html', supportsWords: false, supportsLearners: true },
    coord: { label: 'Coordinate Plane & Linear Slope Studio', href: 'packets-coord-teach.html', supportsWords: false, supportsLearners: true },
    geom: { label: 'Geometry, Angles & Volume Studio', href: 'packets-geom-teach.html', supportsWords: false, supportsLearners: true },
    data: { label: 'Data, Statistics & Probability Studio', href: 'packets-data-teach.html', supportsWords: false, supportsLearners: true },
    manipulatives: { label: 'Visual Math Manipulatives', href: 'packets-manipulatives.html', supportsWords: false, supportsLearners: false },
    visual_math: { label: 'Visual Math Lessons (23)', href: 'packets-math-routines.html', supportsWords: false, supportsLearners: false },
    math_check: { label: '1-Minute Math Quick Check', href: 'packets-check.html', supportsWords: false, supportsLearners: false },
    read_along: { label: 'Read-Along Practice Maker', href: 'packets-read-along.html', supportsWords: false, supportsLearners: false },
    vocab_practice: { label: 'Vocabulary Practice Maker', href: 'packets-vocab.html#practice-mode', supportsWords: false, supportsLearners: false },
    orf: { label: 'Reading Fluency Check (ORF)', href: 'packets-literacy-cbm.html', supportsWords: false, supportsLearners: false },
    sound_check: { label: 'Sound Skills Check', href: 'packets-sound-check.html', supportsWords: false, supportsLearners: false },
    cat: { label: 'Word Reading Check', href: 'packets-cat.html', supportsWords: false, supportsLearners: false },
    maze: { label: 'Maze Reading', href: 'packets-maze.html', supportsWords: false, supportsLearners: false },
    comprehension: { label: 'Guided Comprehension Maker', href: 'packets-comprehension.html', supportsWords: false, supportsLearners: false },
    writing_studio: { label: 'K–12 Structured Writing Studio', href: 'packets-choice.html#mode=writing', supportsWords: false, supportsLearners: false },
    choice: { label: 'Choice, Sort & Write', href: 'packets-choice.html', supportsWords: false, supportsLearners: false },
    reading_pathway: { label: 'Guided Reading Pathway', href: 'packets-pathway.html', rosterKiosk: true, supportsWords: false, supportsLearners: false },
    math_pathway: { label: 'Guided Math Pathway', href: 'packets-math-pathway.html', rosterKiosk: true, supportsWords: false, supportsLearners: false },
    story_trail: { label: "Wordwright's Cottage (Story Trail)", href: 'packets-story-trail.html', supportsWords: true, supportsLearners: false }
  };

  var PRESETS = [
    {
      id: 'literacy_k3_20',
      label: '20-Min Structured Literacy Block (Grades K–3)',
      title: '20-Min Structured Literacy Block',
      steps: [
        { minutes: 4, title: 'Phonics & Sound Warm-Up', studio: 'phonics', note: 'Model target grapheme, blend 4–5 words together.' },
        { minutes: 5, title: 'Elkonin Sound-Box Dictation', studio: 'spelling', note: 'Say & tap sound boxes, hide spelling while students write on boards.' },
        { minutes: 6, title: 'Model, Echo & 60s Fluency Read', studio: 'fluency', note: 'Echo read sentence by sentence, flag tricky words, run 60s fluency check.' },
        { minutes: 5, title: 'Sentence Expansion / Because-But-So', studio: 'sentence', note: 'Oral partner rehearsal first, then write 1–2 complete sentences.' }
      ]
    },
    {
      id: 'literacy_upper_20',
      label: '20-Min Vocabulary, Fluency & Syntax Block (Grades 3–6)',
      title: '20-Min Comprehension & Vocabulary Block',
      steps: [
        { minutes: 5, title: 'Explicit Unit Vocabulary', studio: 'vocab', note: 'Say & see -> partner talk -> 3-second meaning check.' },
        { minutes: 6, title: 'Informational Fluency & Look-Back', studio: 'fluency', note: 'Choral/partner fluency read, prosody rubric, 10-word gist with evidence.' },
        { minutes: 5, title: 'Because / But / So & Combining', studio: 'sentence', note: 'Connect passage concepts using target conjunctions.' },
        { minutes: 4, title: 'Assign Independent Vocabulary Practice', studio: 'vocab_practice', note: 'Send offline practice packet or Google Form follow-up.' }
      ]
    },
    {
      id: 'morphology_upper_20',
      label: '20-Min Multisyllabic Decoding, Morphology & Vocab Block (Grades 3–8)',
      title: '20-Min Morphology & Academic Decoding Block',
      steps: [
        { minutes: 7, title: 'Peel Prefixes, Roots & Suffixes', studio: 'morphology', note: 'Color-coded morpheme tiles -> blend syllable scoops -> read & explain meaning.' },
        { minutes: 6, title: 'Explicit Academic Vocabulary', studio: 'vocab', note: 'Reinforce target word meanings with partner talk & quick meaning checks.' },
        { minutes: 7, title: 'Informational Fluency & Sentence Combining', studio: 'fluency', note: 'Read multisyllabic words smoothly in connected text.' }
      ]
    },
    {
      id: 'sor_orthographic_20',
      label: '20-Min Orthographic Mapping & Decodable Transfer (Grades K–2)',
      title: '20-Min Orthographic Mapping & Decodable Block',
      steps: [
        { minutes: 5, title: '1-Sound-Swap Word Chaining', studio: 'chain', note: 'Swap 1 phoneme at a time (e.g., cat -> chat -> chip -> ship) and read aloud.' },
        { minutes: 6, title: 'Elkonin Sound-Box Dictation', studio: 'spelling', note: 'Tap phonemes first, encode one sound per box, then export offline Sound-Box packet.' },
        { minutes: 9, title: 'Decodable Mini-Book & Echo Fluency', studio: 'fluency', note: 'Read target pattern in connected sentences with phrase scoops and warm-read transfer.' }
      ]
    },
    {
      id: 'elem_bridge_20',
      label: '20-Min Elementary Reading Bridge (Grades 2–5)',
      title: '20-Min Elementary Reading Bridge Block',
      steps: [
        { minutes: 6, title: 'Elementary Morphology Foundations', studio: 'morphology', note: 'Unlock prefixes, suffixes, and base words before reading connected text.' },
        { minutes: 6, title: 'Phrase-Cued Fluency & Prosody', studio: 'fluency', note: 'Cold read -> phrase-cued echo -> warm read with 4-point prosody self-check.' },
        { minutes: 8, title: 'Guided Comprehension & RACE/OREO Writing', studio: 'comprehension', note: 'Use Graphic Organizer and Look Back evidence, then build a structured written response.' }
      ]
    },
    {
      id: 'multilingual_literacy_20',
      label: '20-Min Multilingual Academic Literacy Block (Grades 3–12)',
      title: '20-Min Multilingual Academic Literacy Block',
      steps: [
        { minutes: 6, title: 'Explicit Academic Vocabulary & Cognates', studio: 'vocab', note: 'Highlight cross-language cognates, examples/non-examples, and partner talk.' },
        { minutes: 7, title: 'Sentence Combining & Syntax Practice', studio: 'sentence', note: 'Rehearse complex sentence frames orally before combining into crisp academic sentences.' },
        { minutes: 7, title: 'Structured Writing Studio (Mentor -> Planner -> Draft)', studio: 'writing_studio', note: 'Deconstruct mentor model, click-to-insert transitions, and run the Ear Test.' }
      ]
    },
    {
      id: 'math_intervention_15',
      label: '15-Min Math Fact Intervention Block (Grades 1–6)',
      title: '15-Min Math Fact Intervention Block',
      steps: [
        { minutes: 5, title: 'On-Screen Math Fact Strategy Teaching', studio: 'math', note: 'Show strategy cue -> Say together -> 3s Cover & Ask + delayed return.' },
        { minutes: 5, title: 'Concrete Visual Manipulatives Model', studio: 'manipulatives', note: 'Build facts with base-10 blocks, number line, or area model.' },
        { minutes: 5, title: '1-Minute Progress Quick Check', studio: 'math_check', note: 'Run 1-minute check on today’s taught facts.' }
      ]
    },
    {
      id: 'place_value_regroup_20',
      label: '20-Min Place Value & Regrouping Block (Grades 1–4)',
      title: '20-Min Place Value & Regrouping Block',
      steps: [
        { minutes: 5, title: 'Math Fact Strategy Warm-Up', studio: 'math', note: 'Build make-10 fluency needed for regrouping.' },
        { minutes: 10, title: 'Place Value & Base-10 Regrouping Studio', studio: 'place_value', note: 'Expand -> Model Base-10 chart & 10-for-1 trade -> Solve on boards.' },
        { minutes: 5, title: '1-Minute Math Quick Check', studio: 'math_check', note: 'Quick fluency check to wrap the block.' }
      ]
    },
    {
      id: 'area_model_20',
      label: '20-Min Multi-Digit Multiplication Area-Model Block (Grades 3–5)',
      title: '20-Min Multiplication Area-Model Block',
      steps: [
        { minutes: 5, title: 'Multiplication Fact Warm-Up', studio: 'math', note: 'Review basic multiplication facts & ×10 patterns.' },
        { minutes: 10, title: 'Multiplication Area Model & Partial Products', studio: 'area_model', note: 'Decompose -> Fill proportional SVG area boxes -> Sum partial products.' },
        { minutes: 5, title: 'Equal-Groups Word-Problem Application', studio: 'word_problem', note: 'Transfer area-model reasoning to multi-step equal-groups stories.' }
      ]
    },
    {
      id: 'math_schema_20',
      label: '20-Min Math Facts + Word-Problem Schema Block (Grades 2–6)',
      title: '20-Min Math Facts & Schema Block',
      steps: [
        { minutes: 5, title: 'Math Fact Strategy Warm-Up', studio: 'math', note: 'Firm-up + 4 new facts with strategy cues.' },
        { minutes: 10, title: 'Word-Problem Schemas & SVG Bar Models', studio: 'word_problem', note: 'Read -> Name schema -> Map tape diagram -> Write equation + unit.' },
        { minutes: 5, title: '1-Minute Math Quick Check', studio: 'math_check', note: 'Check fluency progress on core facts.' }
      ]
    },
    {
      id: 'time_elapsed_20',
      label: '20-Min Clocks, Elapsed Time & Schedules Block (Grades 2–5)',
      title: '20-Min Clocks & Elapsed Time Block',
      steps: [
        { minutes: 5, title: 'Analog Clock Telling-Time Warm-Up', studio: 'time', note: 'Check hour zones and :05 skip-count ring, focusing on near-hour times.' },
        { minutes: 10, title: 'Elapsed Time Mountains, Hills & Rocks', studio: 'time', note: 'Bridge across the friendly :00 hour on an open number line.' },
        { minutes: 5, title: 'Interactive Clock Manipulative Check', studio: 'manipulatives', note: 'Students set target times hands-on to show mastery.' }
      ]
    },
    {
      id: 'fractions_mastery_20',
      label: '20-Min Fractions Comparison & Manipulatives Block (Grades 3–6)',
      title: '20-Min Fractions Mastery Block',
      steps: [
        { minutes: 8, title: 'Fraction Comparison & Equivalence Studio', studio: 'fractions', note: 'Estimate first -> Compare equal-whole strips & 0–1 number line -> Justify.' },
        { minutes: 7, title: 'Interactive Fraction Bars Exploration', studio: 'manipulatives', note: 'Build equivalent fractions and benchmark to 1/2 hands-on.' },
        { minutes: 5, title: 'Word-Problem Schema Application', studio: 'word_problem', note: 'Apply bar-model thinking to story problems.' }
      ]
    },
    {
      id: 'number_line_20',
      label: '20-Min Open Number Line, Decimals & Integers Block (Grades 2–7)',
      title: '20-Min Open Number Line & Integers Block',
      steps: [
        { minutes: 5, title: 'Friendly-Ten / Fact Warm-Up', studio: 'math', note: 'Warm up mental benchmark jumps to 10 or 0.' },
        { minutes: 10, title: 'Open Number Line, Decimals & Signed Integers', studio: 'number_line', note: 'Predict direction -> Trace landmark jumps -> Land & explain.' },
        { minutes: 5, title: 'Interactive Number-Line Practice', studio: 'manipulatives', note: 'Check transfer with hands-on number-line jumps.' }
      ]
    },
    {
      id: 'algebra_balance_20',
      label: '20-Min Pre-Algebra Balance-Scale Equations Block (Grades 5–8)',
      title: '20-Min Balance-Scale Equations Block',
      steps: [
        { minutes: 5, title: 'Fact Fluency & Inverse Operations Warm-Up', studio: 'math', note: 'Review multiplication/division fact families.' },
        { minutes: 10, title: 'Balance-Scale One- & Two-Step Equations', studio: 'balance', note: 'Act on BOTH pans -> Isolate x -> Verify by substitution.' },
        { minutes: 5, title: 'Interactive Balance Scale Practice', studio: 'manipulatives', note: 'Students build and balance target equations hands-on.' }
      ]
    },
    {
      id: 'secondary_math_20',
      label: '20-Min Secondary Math Block: Ratios, Slope, Geometry & Data (Grades 6–12)',
      title: '20-Min Secondary Math Intervention Block',
      steps: [
        { minutes: 5, title: 'Ratios, Unit Rates & Double Number Lines', studio: 'ratio', note: 'Identify unit rate -> scale equal multiplicative hops -> justify on boards.' },
        { minutes: 5, title: 'Coordinate Plane & Rise-Over-Run Slope', studio: 'coord', note: 'Plot points -> trace slope triangle & y = mx + b -> check intersection.' },
        { minutes: 5, title: 'Geometry: Angles, Area, Volume & Pythagorean', studio: 'geom', note: 'Inspect attributes & units -> model layers or side squares -> compute.' },
        { minutes: 5, title: 'Data, Statistics & Probability', studio: 'data', note: 'Sort first -> compare median vs. balance-point mean, IQR, or outlier shift.' }
      ]
    },
    {
      id: 'rapid_firmup_10',
      label: '10-Min Rapid Firm-Up Rotation (All Grades)',
      title: '10-Min Rapid Firm-Up Sprint',
      steps: [
        { minutes: 3, title: 'Spelling Firm-Up Queue', studio: 'spelling', note: 'Review yesterday’s Not yet words with Elkonin boxes.' },
        { minutes: 3, title: 'Vocabulary Firm-Up Queue', studio: 'vocab', note: 'Run 1-minute firm-up words for 2-day graduation.' },
        { minutes: 4, title: 'Sentence Stem Firm-Up', studio: 'sentence', note: 'Re-check missed conjunction stems orally and in writing.' }
      ]
    }
  ];

  function cleanStr(v, max) {
    return String(v == null ? '' : v).replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max || 220);
  }

  function _studioHelpers() {
    return (typeof window !== 'undefined' && window.AlloPacketStudioHelpers) || null;
  }

  function escHtml(v) {
    var sh = _studioHelpers();
    if (sh && typeof sh.escHtml === 'function') return sh.escHtml(v);
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function todayIso(now) {
    var d = now instanceof Date ? now : new Date(now || Date.now());
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function localIso(now) {
    var d = now instanceof Date ? now : new Date(now || Date.now());
    return todayIso(d) + 'T' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0') + ':' + String(d.getSeconds()).padStart(2, '0');
  }

  function safeParseJson(raw) {
    var sh = _studioHelpers();
    if (sh && typeof sh.safeJsonParse === 'function') return sh.safeJsonParse(raw, { fallback: null });
    try {
      return JSON.parse(String(raw || ''), function (k, v) {
        return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v;
      });
    } catch (_) {
      return null;
    }
  }

  function cleanCodeName(raw) {
    var t = String(raw == null ? '' : raw);
    try {
      t = (t.normalize ? t.normalize('NFC') : t).replace(new RegExp('[^\\p{L}\\p{M}\\p{N} ._-]+', 'gu'), '');
    } catch (_) {
      t = t.replace(/[^\w .-]+/g, '');
    }
    return t.replace(/\s+/g, ' ').trim().slice(0, 40).trim();
  }

  function parseLearnerCodes(raw) {
    var parts = String(raw || '').split(/[\r\n,;]+/).map(cleanCodeName).filter(Boolean);
    var out = [];
    for (var i = 0; i < parts.length && out.length < 6; i++) {
      if (out.indexOf(parts[i]) < 0) out.push(parts[i]);
    }
    return out.length ? out : ['SmallGroup'];
  }

  function extractCodeNamesFromRoster(rawText) {
    var parsed = safeParseJson(rawText);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { ok: false, error: 'Choose a valid Class Settings or Google Classroom codename roster (.json) file.' };
    }
    if ((parsed.kind && /vault|locked/i.test(String(parsed.kind))) || (parsed.ct && parsed.salt)) {
      return { ok: false, error: 'That class file is passphrase-locked. Unlock it in Make for my class first or pick an unlocked roster.' };
    }
    var rawList = [];
    var source = 'roster';
    if (Array.isArray(parsed.students)) {
      source = 'class';
      parsed.students.forEach(function (s) {
        if (typeof s === 'string') rawList.push(s);
        else if (s && typeof s === 'object' && typeof s.code === 'string') rawList.push(s.code);
      });
    } else if (parsed.students && typeof parsed.students === 'object') {
      source = 'classroom';
      rawList = Object.keys(parsed.students);
    } else if (Array.isArray(parsed.learners)) {
      source = 'plan';
      rawList = parsed.learners;
    } else if (Array.isArray(parsed.groups)) {
      source = 'week';
      parsed.groups.forEach(function (g) {
        if (g && Array.isArray(g.learners)) rawList = rawList.concat(g.learners);
      });
    }
    var seen = Object.create(null);
    var codes = [];
    for (var i = 0; i < rawList.length && codes.length < 40; i++) {
      var clean = cleanCodeName(rawList[i]);
      if (!clean || clean === 'SmallGroup') continue;
      var k = clean.toLowerCase();
      if (seen[k]) continue;
      seen[k] = true;
      codes.push(clean);
    }
    if (!codes.length) {
      return { ok: false, error: 'No student code names were found inside that JSON file.' };
    }
    return { ok: true, codes: codes, source: source };
  }

  function parseFocusWords(raw) {
    var parts = String(raw || '').split(/[\r\n,;]+/).map(function (s) {
      return cleanStr(s, 48).replace(/[^A-Za-z'-]/g, '');
    }).filter(Boolean);
    var seen = Object.create(null);
    var out = [];
    for (var i = 0; i < parts.length && out.length < 20; i++) {
      var k = parts[i].toLowerCase();
      if (seen[k]) continue;
      seen[k] = true;
      out.push(parts[i]);
    }
    return out;
  }

  function splitProblemText(raw) {
    var lines = String(raw || '').split(/\r?\n+/);
    var out = [];
    for (var i = 0; i < lines.length; i++) {
      var line = lines[i].trim();
      if (!line) continue;
      if (line.indexOf(';') >= 0) {
        var parts = line.split(';').map(function (s) { return s.trim(); }).filter(Boolean);
        var isSystem = parts.length >= 2 && parts.every(function (p) { return p.indexOf('=') >= 0; });
        if (isSystem) {
          out.push(line);
        } else {
          for (var j = 0; j < parts.length; j++) out.push(parts[j]);
        }
      } else {
        out.push(line);
      }
    }
    return out;
  }

  function isMathToken(raw) {
    var s = String(raw || '').trim();
    if (!/\d/.test(s)) return false;
    return /[+\-\u2212\u00D7\u00F7*/=<>:xX%(),.^]|\b(?:comp|supp|tri|rect|prism|cyl|pyth|vs|iqr|mean|median|mode|range|slope|plot|area|volume|perimeter|ratio|rate|prob)\b/i.test(s)
      || /^-?\d+(?:\.\d+)?$/.test(s);
  }

  function parseFocusProblems(raw) {
    var list = Array.isArray(raw) ? raw : splitProblemText(raw);
    var seen = Object.create(null);
    var out = [];
    for (var i = 0; i < list.length && out.length < 20; i++) {
      var p = cleanStr(list[i], 80);
      if (!p) continue;
      var k = p.toLowerCase();
      if (seen[k]) continue;
      seen[k] = true;
      out.push(p);
    }
    return out;
  }

  function extractMathProblems(words, explicitProblems) {
    if (Array.isArray(explicitProblems) && explicitProblems.length) {
      return parseFocusProblems(explicitProblems);
    }
    if (typeof explicitProblems === 'string' && explicitProblems.trim()) {
      return parseFocusProblems(explicitProblems);
    }
    if (!Array.isArray(words) || !words.length) return [];
    var matched = words.filter(isMathToken);
    return parseFocusProblems(matched);
  }

  function parseIncomingBlockHash(hashStr) {
    var h = String(hashStr || '').replace(/^#/, '');
    if (!h) return null;
    var out = { preset: '', learners: '', words: '' };
    h.split('&').forEach(function (part) {
      var eq = part.indexOf('=');
      if (eq < 0) return;
      var k = part.slice(0, eq).trim().toLowerCase();
      var rawVal = part.slice(eq + 1);
      var val = '';
      var keepPlus = k === 'problems' || k === 'words';
      try { val = decodeURIComponent(keepPlus ? rawVal : rawVal.replace(/\+/g, ' ')); } catch (_) { val = rawVal; }
      if (k === 'preset') {
        out.preset = cleanStr(val, 64).replace(/[^a-z0-9_-]/gi, '');
      } else if (k === 'title') {
        var cleanedTitle = cleanStr(val, 120);
        if (cleanedTitle) out.title = cleanedTitle;
      } else if (k === 'steps') {
        var parsedSteps = parseStepLines(String(val || '').slice(0, 4000));
        if (parsedSteps.length) out.steps = parsedSteps;
      } else if (k === 'learners') {
        var cleanedLearners = cleanStr(val, 200);
        if (cleanedLearners) out.learners = parseLearnerCodes(cleanedLearners).join(', ');
      } else if (k === 'words') {
        var cleanedWords = parseFocusWords(val);
        if (cleanedWords.length) out.words = cleanedWords.join(', ');
      } else if (k === 'problems') {
        var cleanedProblems = parseFocusProblems(val);
        if (cleanedProblems.length) out.problems = cleanedProblems.join('\n');
      }
    });
    if (!out.preset && !out.title && !(out.steps && out.steps.length) && !out.learners && !out.words && !out.problems) return null;
    return out;
  }

  function resolveStudioHref(studioKey, learners, words, problems) {
    var key = String(studioKey || '').trim().toLowerCase();
    var entry = Object.prototype.hasOwnProperty.call(STUDIO_CATALOG, key) ? STUDIO_CATALOG[key] : null;
    if (!entry) {
      // Allow explicit safe relative packets-*.html filenames only
      if (/^packets(?:-[a-z0-9-]+)?\.html(?:#[a-z0-9=_-]+)?$/i.test(key)) {
        return { label: key, href: key };
      }
      return { label: 'Packets Home', href: 'packets.html' };
    }
    var base = entry.href;
    var hashParts = [];
    var hasHash = base.indexOf('#') >= 0;
    if (entry.rosterKiosk && Array.isArray(learners) && learners.length && !(learners.length === 1 && learners[0] === 'SmallGroup')) {
      hashParts.push('roster=' + encodeURIComponent(learners.join(',')));
      hashParts.push('zen=1');
    }
    if (entry.supportsLearners && Array.isArray(learners) && learners.length && !(learners.length === 1 && learners[0] === 'SmallGroup')) {
      hashParts.push('learners=' + encodeURIComponent(learners.join(',')));
    }
    if (entry.supportsWords && Array.isArray(words) && words.length) {
      hashParts.push('words=' + encodeURIComponent(words.join(',')));
    }
    if (entry.supportsProblems) {
      var probList = extractMathProblems(words, problems);
      if (probList.length) {
        hashParts.push('problems=' + encodeURIComponent(probList.slice(0, 12).join('\n')));
      }
    }
    // 2026-12-14: the maker takes focus words as rehearse= (its hand-off name), so Teach sounds opens on them.
    if (entry.wordsParam && Array.isArray(words) && words.length) {
      hashParts.push(entry.wordsParam + '=' + encodeURIComponent(words.slice(0, 12).join(',')));
    }
    var href = hashParts.length ? (base + (hasHash ? '&' : '#') + hashParts.join('&')) : base;
    return { label: entry.label, href: href };
  }

  function findUnknownStudioKeys(steps) {
    var seen = Object.create(null);
    var out = [];
    (Array.isArray(steps) ? steps : []).forEach(function (s) {
      var key = String(s && s.studio || '').trim().toLowerCase();
      if (!key) return;
      if (Object.prototype.hasOwnProperty.call(STUDIO_CATALOG, key)) return;
      if (/^packets(?:-[a-z0-9-]+)?\.html(?:#[a-z0-9=_-]+)?$/i.test(key)) return;
      if (!seen[key]) { seen[key] = true; out.push(key); }
    });
    return out;
  }

  function parseStepLines(text) {
    var lines = String(text || '').split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
    var out = [];
    for (var i = 0; i < lines.length && out.length < MAX_STEPS; i++) {
      var parts = lines[i].split('|').map(function (s) { return cleanStr(s, 220); });
      var mins = Math.max(1, Math.min(60, Math.round(Number(parts[0]) || 5)));
      var title = parts[1] || ('Step ' + (out.length + 1));
      var studio = cleanStr(parts[2] || 'phonics', 64).toLowerCase();
      var note = parts[3] || '';
      out.push({ minutes: mins, title: title, studio: studio, note: note });
    }
    return out;
  }

  function formatStepLines(steps) {
    return (Array.isArray(steps) ? steps : []).map(function (s) {
      return [s.minutes || 5, s.title || 'Step', s.studio || 'phonics', s.note || ''].join(' | ');
    }).join('\n');
  }

  function buildPlanObject(opts) {
    var o = opts || {};
    return {
      kind: PLAN_KIND,
      version: 1,
      title: cleanStr(o.title || 'Small-Group Lesson Block', 120),
      learners: parseLearnerCodes(o.learners),
      words: parseFocusWords(o.words),
      problems: parseFocusProblems(o.problems),
      steps: Array.isArray(o.steps) ? o.steps.slice(0, MAX_STEPS).map(function (s) {
        return {
          minutes: Math.max(1, Math.min(60, Math.round(Number(s.minutes) || 5))),
          title: cleanStr(s.title, 120),
          studio: cleanStr(s.studio || 'phonics', 64).toLowerCase(),
          note: cleanStr(s.note || '', 220)
        };
      }) : []
    };
  }

  function parsePlanFile(raw) {
    var parsed = safeParseJson(raw);
    if (!parsed || typeof parsed !== 'object' || parsed.kind !== PLAN_KIND || !Array.isArray(parsed.steps) || !parsed.steps.length) {
      return { ok: false, error: 'That file is not a valid Lesson Block plan (.json).' };
    }
    return {
      ok: true,
      plan: buildPlanObject({
        title: parsed.title,
        learners: Array.isArray(parsed.learners) ? parsed.learners.join(', ') : '',
        words: Array.isArray(parsed.words) ? parsed.words.join(', ') : '',
        problems: Array.isArray(parsed.problems) ? parsed.problems : (typeof parsed.problems === 'string' ? parsed.problems : []),
        steps: parsed.steps
      })
    };
  }

  function csvCell(v) {
    var s = String(v == null ? '' : v);
    if (/^[ \t\r\n]*[=+\-@|]|^[\t\r]/.test(s)) s = "'" + s;
    if (/[",\r\n]/.test(s)) return '"' + s.replace(/"/g, '""') + '"';
    return s;
  }

  function buildBlockLogCsv(summary, opts) {
    var o = opts || {};
    var sum = summary || {};
    var learners = Array.isArray(sum.learners) && sum.learners.length ? sum.learners : parseLearnerCodes(o.learners);
    var steps = Array.isArray(sum.steps) ? sum.steps : [];
    var title = cleanStr(sum.title || o.title || 'Small-Group Lesson Block', 80);
    var now = o.now instanceof Date ? o.now : new Date();
    var started = localIso(new Date(sum.startedAt || now.getTime()));
    var finished = localIso(new Date(sum.finishedAt || now.getTime()));
    var totalElapsed = Math.max(1, Number(sum.totalElapsedSec) || 60);
    var baseSessId = 'lesson-block-' + todayIso(now).replace(/-/g, '') + '-' + Math.floor(now.getTime() % 1000000);
    var packetId = 'lesson-block-' + title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);

    var header = [
      'format', 'session_id', 'packet_id', 'packet_version', 'form', 'mode', 'learner',
      'started_local', 'finished_local', 'duration_s',
      'item_n', 'item_id', 'activity', 'activity_title', 'scored', 'word', 'target',
      'responses', 'correct', 'first_try', 'tries', 'time_ms', 'supports', 'flag'
    ];
    var lines = [header.join(',')];

    learners.forEach(function (code, li) {
      var sid = learners.length > 1 ? (baseSessId + '-s' + (li + 1)) : baseSessId;
      steps.forEach(function (st, idx) {
        var done = !!st.completed;
        lines.push([
          'alloflow-packet-result/1', sid, packetId, '1', 'lesson-block', 'practice', code,
          started, finished, totalElapsed,
          idx + 1, 'playlist_roadmap-' + String(idx + 1).padStart(2, '0'), 'playlist_roadmap', 'Lesson Block', '1',
          cleanStr(st.title, 80), (st.minutes || 5) + 'm:' + cleanStr(st.studio, 32),
          done ? 'completed' : 'skipped',
          done ? '1' : '0',
          done ? '1' : '0',
          '1', Math.max(0, Math.round((Number(st.elapsedSec) || 0) * 1000)),
          'small_group_block', ''
        ].map(csvCell).join(','));
      });
    });

    return '\uFEFF' + lines.join('\r\n') + '\r\n';
  }

  function buildSubPlanHtml(plan, opts) {
    var o = opts || {};
    var p = buildPlanObject(plan || {});
    var totalMin = p.steps.reduce(function (acc, s) { return acc + (s.minutes || 0); }, 0);
    var rows = p.steps.map(function (s, idx) {
      var link = resolveStudioHref(s.studio, p.learners, p.words, p.problems);
      return '<tr><td class="num">' + (idx + 1) + '</td><td class="min">' + s.minutes + ' min</td>' +
        '<td><strong>' + escHtml(s.title) + '</strong><br><span class="sub">Studio: ' + escHtml(link.label) + '</span></td>' +
        '<td>' + escHtml(s.note || '') + '</td><td class="chk">&#9744;</td></tr>';
    }).join('\n');

    return '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'none\'; style-src \'unsafe-inline\'; img-src \'none\'; connect-src \'none\'; form-action \'none\'; base-uri \'none\'; object-src \'none\'">\n' +
      '<meta name="referrer" content="no-referrer">\n' +
      '<title>' + escHtml(p.title) + '</title>\n' +
      '<style>:root{color-scheme:light}body{font-family:system-ui,-apple-system,Segoe UI,sans-serif;color:#111;background:#fff;margin:20px auto;max-width:780px;line-height:1.45}' +
      'h1{font-size:1.35rem;margin:0 0 4px}.meta{font-size:.9rem;color:#333;margin:0 0 12px}' +
      '.box{border:1px solid #124e45;border-radius:8px;padding:10px 12px;background:#eef6f3;margin-bottom:14px}' +
      'table{width:100%;border-collapse:collapse}th,td{border:1px solid #333;padding:8px;text-align:left;vertical-align:top}' +
      'th{background:#eef3f1}.num,.chk{width:2.5rem;text-align:center;font-weight:700}.min{width:4.5rem;font-weight:700;white-space:nowrap}' +
      '.sub{font-size:.86rem;color:#333}@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}}@media (forced-colors:active){body,.box,th,td{background:Canvas;color:CanvasText;border-color:CanvasText}}' +
      '@media print{body{margin:10px;color:#000;background:#fff}.meta,.sub{color:#000}.box,th{background:#fff;color:#000}.box,th,td{border-color:#000}}</style>\n' +
      '</head>\n<body>\n<main>\n' +
      '<h1>' + escHtml(p.title) + '</h1>\n' +
      '<p class="meta"><strong>Total time:</strong> ' + totalMin + ' min &nbsp;|&nbsp; <strong>Group code names:</strong> ' + escHtml(p.learners.join(', ')) + ' &nbsp;|&nbsp; <strong>Date:</strong> ' + escHtml(todayIso(o.now)) + '</p>\n' +
      (p.words.length ? '<div class="box"><strong>Focus words for this block:</strong> ' + escHtml(p.words.join(', ')) + '</div>\n' : '') +
      '<table aria-label="Small-group lesson block plan"><thead><tr><th scope="col" class="num">#</th><th scope="col" class="min">Time</th><th scope="col">Routine &amp; Studio</th><th scope="col">Teaching Focus / Notes</th><th scope="col" class="chk">Done</th></tr></thead><tbody>\n' +
      rows + '\n</tbody></table>\n' +
      '<p class="meta">AlloFlow Packets · Offline sub-ready small-group plan · Zero scripts · Zero AI · Code names only.</p>\n' +
      '</main>\n</body>\n</html>\n';
  }

  function buildBlockReceiptHtml(summary) {
    var sum = summary || {};
    var title = cleanStr(sum.title || 'Small-Group Intervention Block', 120);
    var learners = Array.isArray(sum.learners) && sum.learners.length ? sum.learners : ['SmallGroup'];
    var words = Array.isArray(sum.words) ? sum.words : [];
    var problems = Array.isArray(sum.problems) ? sum.problems : [];
    var steps = Array.isArray(sum.steps) ? sum.steps : [];
    var completed = steps.filter(function (s) { return !!s.completed; }).length;
    var plannedMin = steps.reduce(function (a, s) { return a + (Number(s.minutes) || 0); }, 0);
    var actualSec = Number(sum.totalElapsedSec) || 0;
    var rows = steps.map(function (s, idx) {
      var link = resolveStudioHref(s.studio, learners, words, problems);
      return '<tr><td class="num">' + (idx + 1) + '</td>' +
        '<td><strong>' + escHtml(s.title) + '</strong><br><span class="sub">' + escHtml(link.label) + (s.note ? (' — ' + escHtml(s.note)) : '') + '</span></td>' +
        '<td class="min">' + (Number(s.minutes) || 0) + 'm</td>' +
        '<td class="min">' + escHtml(formatMmSs(Number(s.elapsedSec) || 0)) + '</td>' +
        '<td class="chk">' + (s.completed ? 'Completed' : 'Skipped') + '</td></tr>';
    }).join('\n');

    return '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'none\'; style-src \'unsafe-inline\'; img-src \'none\'; connect-src \'none\'; form-action \'none\'; base-uri \'none\'; object-src \'none\'">\n' +
      '<meta name="referrer" content="no-referrer">\n' +
      '<title>MTSS Intervention Log Receipt — ' + escHtml(title) + '</title>\n' +
      '<style>:root{color-scheme:light}body{font-family:system-ui,-apple-system,Segoe UI,sans-serif;color:#111;background:#fff;margin:20px auto;max-width:780px;line-height:1.45}' +
      'h1{font-size:1.35rem;margin:0 0 4px}.meta{font-size:.9rem;color:#333;margin:0 0 12px}' +
      '.box{border:1px solid #124e45;border-radius:8px;padding:9px 12px;background:#eef6f3;margin-bottom:12px;font-size:.92rem}' +
      'table{width:100%;border-collapse:collapse}th,td{border:1px solid #333;padding:8px;text-align:left;vertical-align:top}' +
      'th{background:#eef3f1}.num,.min,.chk{text-align:center;font-weight:700;white-space:nowrap}.sub{font-size:.84rem;color:#333}' +
      '@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}}' +
      '@media (forced-colors:active){body,.box,th,td{background:Canvas;color:CanvasText;border-color:CanvasText}}' +
      '@media print{body{margin:10px;color:#000;background:#fff}.meta,.sub{color:#000}.box,th{background:#fff;color:#000}.box,th,td{border-color:#000}}</style>\n' +
      '</head>\n<body>\n<main>\n' +
      '<h1>MTSS / RTI Small-Group Intervention Log</h1>\n' +
      '<p class="meta"><strong>Block:</strong> ' + escHtml(title) + ' &nbsp;|&nbsp; <strong>Date:</strong> ' + escHtml(todayIso(sum.finishedAt)) + ' &nbsp;|&nbsp; <strong>Group code names:</strong> ' + escHtml(learners.join(', ')) + '</p>\n' +
      '<div class="box"><strong>Steps completed:</strong> ' + completed + ' of ' + steps.length + ' &nbsp;|&nbsp; <strong>Planned time:</strong> ' + plannedMin + ' min &nbsp;|&nbsp; <strong>Recorded timer:</strong> ' + escHtml(formatMmSs(actualSec)) + (words.length ? (' &nbsp;|&nbsp; <strong>Focus words:</strong> ' + escHtml(words.join(', '))) : '') + '</div>\n' +
      '<table aria-label="MTSS small-group intervention log"><thead><tr><th scope="col" class="num">#</th><th scope="col">Routine &amp; Studio</th><th scope="col" class="min">Planned</th><th scope="col" class="min">Actual</th><th scope="col" class="chk">Status</th></tr></thead><tbody>\n' +
      rows + '\n</tbody></table>\n' +
      '<p class="meta">Facilitator initials: _________ &nbsp;&nbsp; Follow-up notes: ____________________________________________________</p>\n' +
      '<p class="meta">AlloFlow Packets · Offline MTSS Intervention Log Receipt · Zero scripts · Zero AI · Code names only.</p>\n' +
      '</main>\n</body>\n</html>\n';
  }

  function buildBlockSummaryText(summary) {
    var sum = summary || {};
    var title = cleanStr(sum.title || 'Small-Group Intervention Block', 120);
    var learners = Array.isArray(sum.learners) && sum.learners.length ? sum.learners : ['SmallGroup'];
    var words = Array.isArray(sum.words) ? sum.words : [];
    var problems = Array.isArray(sum.problems) ? sum.problems : [];
    var steps = Array.isArray(sum.steps) ? sum.steps : [];
    var completed = steps.filter(function (s) { return !!s.completed; }).length;
    var plannedMin = steps.reduce(function (a, s) { return a + (Number(s.minutes) || 0); }, 0);
    var actualSec = Number(sum.totalElapsedSec) || 0;
    var lines = [
      'MTSS Small-Group Lesson Block Summary (code names only — zero AI)',
      'Block: ' + title + ' | Date: ' + todayIso(sum.finishedAt),
      'Group code names: ' + learners.join(', '),
      'Steps completed: ' + completed + ' / ' + steps.length + ' | Planned: ' + plannedMin + ' min | Recorded timer: ' + formatMmSs(actualSec)
    ];
    if (words.length) lines.push('Focus words: ' + words.join(', '));
    if (problems.length) lines.push('Focus problems: ' + problems.join(', '));
    steps.forEach(function (s, idx) {
      var link = resolveStudioHref(s.studio, learners, words, problems);
      lines.push((s.completed ? '[x] ' : '[ ] ') + (idx + 1) + '. ' + cleanStr(s.title, 90) + ' (' + link.label + ', ' + formatMmSs(Number(s.elapsedSec) || 0) + ')');
    });
    return lines.join('\n');
  }

  function buildBlockFamilyNoteHtml(summary, opts) {
    var sum = summary || {};
    var o = opts || {};
    var title = cleanStr(sum.title || 'Small-Group Practice', 110);
    var words = Array.isArray(sum.words) ? sum.words : [];
    var problems = Array.isArray(sum.problems) ? sum.problems : [];
    var steps = Array.isArray(sum.steps) ? sum.steps : [];
    var items = [];
    steps.slice(0, 6).forEach(function (s) {
      var link = resolveStudioHref(s.studio, sum.learners, words, problems);
      items.push({ primary: cleanStr(s.title, 100), secondary: link.label });
    });
    if (words.length) {
      items.push({ primary: 'Focus words', secondary: words.join(', ') });
    }
    var hasMath = steps.some(function (s) {
      return /math|place_value|number_line|area_model|time|word_problem|fractions|balance|ratio|coord|geom|data|manipulatives/.test(String(s && s.studio || ''));
    });
    var tip = hasMath
      ? 'Ask your child to explain one math strategy or draw a quick visual model (number line, area box, fraction strip, or balance scale) from today’s small group!'
      : 'Spend 2 minutes reading or talking through today’s focus words together — ask your child to explain one word or sentence strategy out loud!';
    var familyApi = o.familyNoteApi || (root && root.AlloPacketFamilyNote) || null;
    if (familyApi && typeof familyApi.buildFamilyPracticeNoteHtml === 'function') {
      return familyApi.buildFamilyPracticeNoteHtml({
        title: title,
        studioLabel: 'Small-Group Lesson Block',
        items: items,
        homeTip: tip,
        homeLang: o.homeLang || '',
        stationBilingual: o.stationBilingual || (root && root.AlloPacketStationBilingual) || null,
        now: o.now || sum.finishedAt
      });
    }
    return buildBlockReceiptHtml(sum);
  }

  function buildSubPlanDocx(plan, opts) {
    var o = opts || {};
    var docxLib = o.docxLib || (root && root.AlloPacketDocx);
    if (!docxLib || typeof docxLib.buildGeneralHandoutDocx !== 'function') return null;
    var p = buildPlanObject(plan || {});
    var totalMin = p.steps.reduce(function (acc, s) { return acc + (s.minutes || 0); }, 0);
    var rows = p.steps.map(function (s, idx) {
      var link = resolveStudioHref(s.studio, p.learners, p.words, p.problems);
      return [String(idx + 1), s.minutes + ' min', s.title + ' (' + link.label + ')', s.note || '—', '☐'];
    });
    return docxLib.buildGeneralHandoutDocx({
      title: p.title,
      subtitle: 'Sub-Ready Small-Group Plan · ' + totalMin + ' min · Code Names: ' + p.learners.join(', ') + ' · Zero AI',
      directions: p.words.length ? ('Focus words for this block: ' + p.words.join(', ')) : 'Use code names only. Check off each step as completed.',
      hideHeaderFields: true,
      answerKeyOn: false,
      density: 'compact',
      sections: [{
        type: 'table',
        heading: 'Lesson Block Steps (' + p.steps.length + ')',
        columns: ['#', 'Time', 'Routine & Studio', 'Teaching Focus / Notes', 'Done'],
        rows: rows
      }]
    }, {
      filename: 'Packets-lesson-block-plan-' + todayIso(o.now) + '.docx',
      hideHeaderFields: true,
      answerKeyOn: false,
      density: 'compact'
    });
  }

  function buildBlockReceiptDocx(summary, opts) {
    var o = opts || {};
    var docxLib = o.docxLib || (root && root.AlloPacketDocx);
    if (!docxLib || typeof docxLib.buildGeneralHandoutDocx !== 'function') return null;
    var sum = summary || {};
    var title = cleanStr(sum.title || 'Small-Group Intervention Block', 120);
    var learners = Array.isArray(sum.learners) && sum.learners.length ? sum.learners : ['SmallGroup'];
    var words = Array.isArray(sum.words) ? sum.words : [];
    var problems = Array.isArray(sum.problems) ? sum.problems : [];
    var steps = Array.isArray(sum.steps) ? sum.steps : [];
    var completed = steps.filter(function (s) { return !!s.completed; }).length;
    var plannedMin = steps.reduce(function (a, s) { return a + (Number(s.minutes) || 0); }, 0);
    var actualSec = Number(sum.totalElapsedSec) || 0;
    var rows = steps.map(function (s, idx) {
      var link = resolveStudioHref(s.studio, learners, words, problems);
      return [
        String(idx + 1),
        s.title + ' — ' + link.label + (s.note ? (' (' + s.note + ')') : ''),
        (Number(s.minutes) || 0) + 'm',
        formatMmSs(Number(s.elapsedSec) || 0),
        s.completed ? 'Completed' : 'Skipped'
      ];
    });
    return docxLib.buildGeneralHandoutDocx({
      title: 'MTSS / RTI Small-Group Intervention Log — ' + title,
      subtitle: 'Date: ' + todayIso(sum.finishedAt || o.now) + ' · Group code names: ' + learners.join(', ') + ' · Steps: ' + completed + '/' + steps.length,
      directions: 'Planned: ' + plannedMin + ' min · Recorded timer: ' + formatMmSs(actualSec) + (words.length ? (' · Focus words: ' + words.join(', ')) : '') + ' · Code names only (zero student PII).',
      hideHeaderFields: true,
      answerKeyOn: false,
      density: 'compact',
      sections: [{
        type: 'table',
        heading: 'Completed Routine Log',
        columns: ['#', 'Routine & Studio', 'Planned', 'Actual', 'Status'],
        rows: rows
      }]
    }, {
      filename: 'Packets-MTSS-intervention-log-' + todayIso(sum.finishedAt || o.now) + '.docx',
      hideHeaderFields: true,
      answerKeyOn: false,
      density: 'compact'
    });
  }

  function cleanQuizPiece(v, maxLen) {
    return cleanStr(v, maxLen).replace(/\|/g, ' - ').replace(/\s+/g, ' ').trim();
  }

  function buildExitTicketDraft(plan) {
    var p = buildPlanObject(plan || {});
    var baseTitle = cleanQuizPiece(p.title || 'Small-Group Lesson Block', 96) || 'Small-Group Lesson Block';
    var quizTitle = cleanQuizPiece(baseTitle + ' — Exit Ticket', 120);
    var lines = [];
    if (p.words.length) {
      p.words.slice(0, 5).forEach(function (w) {
        var cleanW = cleanQuizPiece(w, 60);
        if (cleanW) lines.push('Use or explain today\'s focus word "' + cleanW + '" in your own words.');
      });
      if (p.steps.length) {
        var firstStep = p.steps[0];
        var stTitle = cleanQuizPiece(firstStep.title, 80);
        var stNote = cleanQuizPiece(firstStep.note || '', 110);
        if (stTitle) {
          lines.push('Show one example from ' + stTitle + (stNote ? (' (' + stNote + ')') : '') + '.');
        }
      }
    } else {
      p.steps.slice(0, 4).forEach(function (st) {
        var stTitle = cleanQuizPiece(st.title, 80);
        var stNote = cleanQuizPiece(st.note || 'Show your strategy and final answer.', 140);
        if (stTitle) lines.push('Exit check — ' + stTitle + ': ' + stNote);
      });
    }
    lines.push('How ready do you feel with ' + baseTitle + '? | *Ready to practice on my own | Almost ready — 1 more model | Need another small-group turn');
    return {
      title: quizTitle,
      lines: lines,
      text: lines.join('\n')
    };
  }

  function buildExitTicketHref(plan) {
    var draft = buildExitTicketDraft(plan);
    var params = new URLSearchParams();
    params.set('form-title', draft.title);
    params.set('form-lines', draft.text);
    return 'packets-quiz-export.html#' + params.toString();
  }

  function buildBlockEvidenceZip(summary, opts) {
    var o = opts || {};
    var sum = summary || {};
    var steps = Array.isArray(sum.steps) ? sum.steps : [];
    if (!steps.length) return null;
    var zipLib = o.zipLib || (root && root.AlloPacketZip);
    if (!zipLib && typeof require === 'function') {
      try { zipLib = require('./packets_zip.js'); } catch (_) {}
    }
    if (!zipLib || typeof zipLib.create !== 'function') return null;

    var dateStr = todayIso(sum.finishedAt || o.now);
    var title = cleanStr(sum.title || 'Small-Group Intervention Block', 120);
    var learners = Array.isArray(sum.learners) && sum.learners.length ? sum.learners : ['SmallGroup'];
    var words = Array.isArray(sum.words) ? sum.words : [];
    var completed = steps.filter(function (s) { return !!s.completed; }).length;
    var plannedMin = steps.reduce(function (a, s) { return a + (Number(s.minutes) || 0); }, 0);
    var actualSec = Number(sum.totalElapsedSec) || 0;

    var csvText = buildBlockLogCsv(sum, { now: o.now });
    var receiptHtml = buildBlockReceiptHtml(sum);
    var receiptDocx = buildBlockReceiptDocx(sum, { docxLib: o.docxLib, now: o.now });
    var subPlanHtml = buildSubPlanHtml(sum, { now: sum.finishedAt || o.now });
    var planJson = JSON.stringify(buildPlanObject(sum), null, 2) + '\n';
    var readme = [
      'AlloFlow Packets — MTSS / RTI Small-Group Evidence Packet',
      '=========================================================',
      'Block:           ' + title,
      'Date:            ' + dateStr,
      'Group codes:     ' + learners.join(', ') + ' (code names only; zero student PII)',
      'Steps completed: ' + completed + ' of ' + steps.length,
      'Planned time:    ' + plannedMin + ' min',
      'Recorded timer:  ' + formatMmSs(actualSec),
      (words.length ? ('Focus words:     ' + words.join(', ')) : ''),
      '',
      'Included files:',
      '  - 01-block-results-log.csv         (Import into packets-results.html / spreadsheets)',
      '  - 02-MTSS-intervention-receipt.html (Zero-script printable MTSS intervention log)',
      (receiptDocx && receiptDocx.bytes ? '  - 03-MTSS-intervention-log.docx     (Editable Word / Google Docs MTSS log)' : ''),
      '  - 04-sub-ready-block-plan.html     (Printable sub-ready step plan)',
      '  - 05-reusable-block-plan.json      (Re-open anytime in packets-lesson-block.html)',
      ''
    ].filter(Boolean).join('\n') + '\n';

    var zip = zipLib.create();
    var files = [];
    function addEntry(name, data) {
      zip.add(name, data);
      files.push(name);
    }
    addEntry('01-block-results-log.csv', csvText);
    addEntry('02-MTSS-intervention-receipt.html', receiptHtml);
    if (receiptDocx && receiptDocx.bytes) addEntry('03-MTSS-intervention-log.docx', receiptDocx.bytes);
    addEntry('04-sub-ready-block-plan.html', subPlanHtml);
    addEntry('05-reusable-block-plan.json', planJson);
    addEntry('README-MTSS-EVIDENCE.txt', readme);

    return {
      filename: 'Packets-MTSS-evidence-' + dateStr + '.zip',
      parts: zip.finish(),
      files: files,
      count: files.length,
      bytes: zip.bytes
    };
  }

  function buildStudioDirectoryHtml(opts) {
    var o = opts || {};
    var rows = [
      ['Literacy · K–5', 'Word Chaining & Sound Swaps', 'packets-chain-teach.html', 'Grapheme diff tiles, build-first mode, cut-apart tile sheet'],
      ['Literacy · K–5', 'Spelling & Sound-Box Dictation', 'packets-spelling-teach.html', 'Elkonin tap boxes, hidden write phase, 2-day firm-up'],
      ['Literacy · 2–8', 'Multisyllabic Words & Morphology', 'packets-morphology-teach.html', 'Color-coded prefix/root/suffix tiles, syllable scoops & word matrix'],
      ['Literacy · K–8', 'Vocabulary Direct Instruction', 'packets-vocab-teach.html', 'Offline bank lookup, 1-click offline practice .html build'],
      ['Literacy · K–8', 'Fluency & Echo Reading', 'packets-fluency-teach.html', '60s WCPM/accuracy timer, prosody rubric, 10-word gist'],
      ['Literacy · K–8', 'Sentence Building & Combining', 'packets-sentence-teach.html', 'Because/But/So, Expansion & Sentence Combining'],
      ['Math · K–8', 'Math Facts Strategy Studio', 'packets-math-teach.html', 'Strategy cues, cover & ask, 2-day firm-up'],
      ['Math · K–4', 'Place Value & Regrouping', 'packets-place-value-teach.html', 'Base-10 SVG blocks & 10-for-1 trade animation (V)'],
      ['Math · 1–7', 'Open Number Lines & Integers', 'packets-number-line-teach.html', 'Friendly tens, decimals, signed integers crossing 0 (V)'],
      ['Math · 3–5', 'Multiplication Area Models', 'packets-area-model-teach.html', 'Proportional SVG boxes & partial products (V)'],
      ['Math · 1–5', 'Analog Clocks & Elapsed Time', 'packets-time-teach.html', 'Hour-zone wedge, :05 ring & Mountains/Hills/Rocks jumps (V)'],
      ['Math · 1–6', 'Word-Problem Schemas', 'packets-word-problem-teach.html', 'Total, Compare, Change & Equal Groups SVG bar models'],
      ['Math · 3–6', 'Fraction Comparison & Equivalence', 'packets-fraction-teach.html', 'Equal-whole strips & aligned 0–1 number line'],
      ['Math · 5–9', 'Balance-Scale Equations', 'packets-balance-teach.html', '1- & 2-step linear equations, inverse moves on both pans (V)'],
      ['Math · 6–8', 'Ratios & Double Number Lines', 'packets-ratio-teach.html', 'Double number lines, tape diagrams, unit rates & percents (V)'],
      ['Math · 6–10', 'Coordinate Plane & Linear Slope', 'packets-coord-teach.html', '4-quadrant plotting, rise/run slope triangles, y = mx + b & systems (V)'],
      ['Math · 6–10', 'Geometry, Angles & Volume', 'packets-geom-teach.html', 'Angle pairs, area vs. perimeter, 3D prism/cylinder layers & Pythagorean (V)'],
      ['Math · 6–12', 'Data, Statistics & Probability', 'packets-data-teach.html', 'Dot plots, median vs. mean balance point, IQR box plots & outlier shifts (V)']
    ].map(function (r) {
      return '<tr><td class="band">' + escHtml(r[0]) + '</td><td><strong>' + escHtml(r[1]) + '</strong><br><code>' + escHtml(r[2]) + '</code></td><td>' + escHtml(r[3]) + '</td></tr>';
    }).join('\n');

    return '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'none\'; style-src \'unsafe-inline\'; img-src \'none\'; connect-src \'none\'; form-action \'none\'; base-uri \'none\'; object-src \'none\'">\n' +
      '<meta name="referrer" content="no-referrer">\n' +
      '<title>AlloFlow Packets — K–12 On-Screen Teaching Studios Directory</title>\n' +
      '<style>:root{color-scheme:light}body{font-family:system-ui,-apple-system,Segoe UI,sans-serif;color:#111;background:#fff;margin:16px auto;max-width:780px;line-height:1.38}' +
      'h1{font-size:1.3rem;margin:0 0 4px}.meta{font-size:.86rem;color:#333;margin:0 0 10px}' +
      '.keys{border:1.5px solid #124e45;border-radius:8px;padding:8px 12px;background:#eef6f3;margin-bottom:12px;font-size:.88rem}' +
      'table{width:100%;border-collapse:collapse}th,td{border:1px solid #333;padding:6px 8px;text-align:left;vertical-align:top;font-size:.88rem}' +
      'th{background:#eef3f1}.band{white-space:nowrap;font-weight:700}code{font-family:ui-monospace,Consolas,monospace;font-size:.82rem}' +
      '@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}}' +
      '@media (forced-colors:active){body,.keys,th,td{background:Canvas;color:CanvasText;border-color:CanvasText}}' +
      '@media print{body{margin:8px;color:#000;background:#fff}.meta{color:#000}.keys,th{background:#fff;color:#000}.keys,th,td{border-color:#000}}</style>\n' +
      '</head>\n<body>\n<main>\n' +
      '<h1>AlloFlow Packets — K–12 On-Screen Teaching Studios Directory</h1>\n' +
      '<p class="meta">Zero AI · Zero student accounts · Offline strict CSP · Code names only · Generated ' + escHtml(todayIso(o.now)) + '</p>\n' +
      '<div class="keys"><strong>Universal Studio Keyboard Shortcuts:</strong> <code>Space</code> next step &nbsp;|&nbsp; <code>V</code> toggle visual scaffold &nbsp;|&nbsp; <code>R</code> reveal answer &nbsp;|&nbsp; <code>G</code> Got it · <code>N</code> Not yet &nbsp;|&nbsp; <code>Z</code> undo last mark &nbsp;|&nbsp; <code>B</code>/<code>Esc</code> Board mode</div>\n' +
      '<table aria-label="K-8 on-screen teaching studios directory"><thead><tr><th scope="col">Band</th><th scope="col">Studio &amp; Page</th><th scope="col">Explicit Visual Routine</th></tr></thead><tbody>\n' +
      rows + '\n</tbody></table>\n' +
      '<p class="meta">All 18 studios connect to <code>packets-lesson-block.html</code> (18-studio Firm-Up Radar, Family Practice Notes &amp; 1-click Google Form / Paper Quiz Builder).</p>\n' +
      '<p class="meta">Companion visual math hub: <strong>Visual Math Lessons (23)</strong> (<code>packets-math-routines.html</code>) — worked steps, small-group checks, blank group records, and large-print extra practice.</p>\n' +
      '</main>\n</body>\n</html>\n';
  }

  function isSrQuiet(win) {
    try {
      var w = win || (typeof window !== 'undefined' ? window : null);
      if (w && w.AlloPacketUdl && typeof w.AlloPacketUdl.isScreenReaderQuiet === 'function' && w.AlloPacketUdl.isScreenReaderQuiet()) return true;
      var de = w && w.document && w.document.documentElement;
      if (de && de.dataset && (de.dataset.udlSrQuiet === '1' || de.dataset.alloSrQuiet === '1')) return true;
    } catch (_) {}
    return false;
  }

  function playSoftChime(win) {
    try {
      if (isSrQuiet(win)) return false;
      var Ctx = win && (win.AudioContext || win.webkitAudioContext);
      if (typeof Ctx !== 'function') return false;
      var ctx = new Ctx();
      var now = ctx.currentTime;
      [523.25, 659.25].forEach(function (freq, idx) {
        var osc = ctx.createOscillator();
        var gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.18);
        gain.gain.setValueAtTime(0.001, now + idx * 0.18);
        gain.gain.exponentialRampToValueAtTime(0.14, now + idx * 0.18 + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.18 + 0.38);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.18);
        osc.stop(now + idx * 0.18 + 0.4);
      });
      setTimeout(function () { try { ctx.close(); } catch (_) {} }, 900);
      return true;
    } catch (_) {
      return false;
    }
  }

  var FIRMUP_SOURCES = [
    { key: 'alloflow-sound-teach-firmup/1', studio: 'phonics', label: 'Sound Teaching Studio', mode: 'items' },
    { key: 'alloflow-chain-teach-firmup/1', studio: 'chain', label: 'Word Chaining Studio', mode: 'items' },
    { key: 'alloflow-spelling-teach-firmup/1', studio: 'spelling', label: 'Spelling & Dictation Studio', mode: 'items' },
    { key: 'alloflow-morph-teach-firmup/1', studio: 'morphology', label: 'Morphology & Multisyllabic Studio', mode: 'items' },
    { key: 'alloflow-vocab-teach-firmup/1', studio: 'vocab', label: 'Vocabulary Studio', mode: 'words' },
    { key: 'alloflow-fluency-teach-firmup/1', studio: 'fluency', label: 'Fluency & Echo Reading Studio', mode: 'items' },
    { key: 'alloflow-sentence-teach-firmup/1', studio: 'sentence', label: 'Sentence Building Studio', mode: 'items' },
    { key: 'alloflow-math-teach-firmup/1', studio: 'math', label: 'Math Facts Studio', mode: 'facts' },
    { key: 'alloflow-placeval-teach-firmup/1', studio: 'place_value', label: 'Place Value & Regrouping Studio', mode: 'items' },
    { key: 'alloflow-areamodel-teach-firmup/1', studio: 'area_model', label: 'Multiplication Area-Model Studio', mode: 'items' },
    { key: 'alloflow-time-teach-firmup/1', studio: 'time', label: 'Analog Clock & Elapsed Time Studio', mode: 'items' },
    { key: 'alloflow-balance-teach-firmup/1', studio: 'balance', label: 'Balance-Scale Equations Studio', mode: 'items' },
    { key: 'alloflow-numline-teach-firmup/1', studio: 'number_line', label: 'Open Number-Line & Integers Studio', mode: 'items' },
    { key: 'alloflow-wordprob-teach-firmup/1', studio: 'word_problem', label: 'Word-Problem Schema Studio', mode: 'items' },
    { key: 'alloflow-fraction-teach-firmup/1', studio: 'fractions', label: 'Fraction Comparison Studio', mode: 'items' },
    { key: 'alloflow-ratio-teach-firmup/1', studio: 'ratio', label: 'Ratios & Double Number Lines Studio', mode: 'items' },
    { key: 'alloflow-coord-teach-firmup/1', studio: 'coord', label: 'Coordinate Plane & Linear Slope Studio', mode: 'items' },
    { key: 'alloflow-geom-teach-firmup/1', studio: 'geom', label: 'Geometry, Angles & Volume Studio', mode: 'items' },
    { key: 'alloflow-data-teach-firmup/1', studio: 'data', label: 'Data, Statistics & Probability Studio', mode: 'items' }
  ];

  function exportAllFirmUpQueues(storage, opts) {
    var studios = {};
    var count = 0;
    if (storage && typeof storage.getItem === 'function') {
      FIRMUP_SOURCES.forEach(function (src) {
        var raw = null;
        try { raw = storage.getItem(src.key); } catch (_) { raw = null; }
        if (!raw) return;
        var parsed = safeParseJson(raw);
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return;
        studios[src.key] = parsed;
        count += 1;
      });
    }
    return {
      kind: FIRMUP_BUNDLE_KIND,
      version: 1,
      exportedAt: todayIso(opts && opts.now),
      studioCount: count,
      studios: studios
    };
  }

  function importAllFirmUpQueues(rawJson, storage) {
    var parsed = typeof rawJson === 'string' ? safeParseJson(rawJson) : rawJson;
    if (!parsed || typeof parsed !== 'object' || parsed.kind !== FIRMUP_BUNDLE_KIND || !parsed.studios || typeof parsed.studios !== 'object' || Array.isArray(parsed.studios)) {
      return { ok: false, error: 'That file is not a valid All-Studios Firm-Up backup (.json).' };
    }
    var allowed = Object.create(null);
    FIRMUP_SOURCES.forEach(function (src) { allowed[src.key] = src; });
    var restored = [];
    var ignored = 0;
    Object.keys(parsed.studios).forEach(function (k) {
      var src = allowed[k];
      if (!src) { ignored += 1; return; }
      var val = parsed.studios[k];
      if (!val || typeof val !== 'object' || Array.isArray(val)) { ignored += 1; return; }
      var hasPayload = (src.mode === 'facts' && val.facts && typeof val.facts === 'object') ||
        (src.mode === 'words' && val.words && typeof val.words === 'object') ||
        (src.mode === 'items' && val.items && typeof val.items === 'object');
      if (!hasPayload) { ignored += 1; return; }
      try {
        if (storage && typeof storage.setItem === 'function') {
          storage.setItem(k, JSON.stringify(val));
        }
        restored.push(src.label);
      } catch (_) {}
    });
    return { ok: true, restoredCount: restored.length, restoredStudios: restored, ignoredCount: ignored };
  }

  function scanLocalFirmUpQueues(storage) {
    if (!storage || typeof storage.getItem !== 'function') return [];
    var out = [];
    var collectBucket = function (src, parsed, samples) {
      if (!parsed || typeof parsed !== 'object') return;
      if (src.mode === 'facts' && parsed.facts && typeof parsed.facts === 'object') {
        Object.keys(parsed.facts).forEach(function (k) {
          var r = parsed.facts[k];
          if (r && r.status === 'firm_up' && r.fact) {
            var opSym = r.fact.op === 'add' ? '+' : (r.fact.op === 'sub' ? '−' : (r.fact.op === 'mul' ? '×' : '÷'));
            samples.push(r.fact.a + ' ' + opSym + ' ' + r.fact.b);
          }
        });
      } else if (src.mode === 'words' && parsed.words && typeof parsed.words === 'object') {
        Object.keys(parsed.words).forEach(function (k) {
          var r = parsed.words[k];
          if (r && r.status === 'firm_up' && r.entry && r.entry.word) samples.push(String(r.entry.word));
        });
      } else if (src.mode === 'items' && parsed.items && typeof parsed.items === 'object') {
        Object.keys(parsed.items).forEach(function (k) {
          var r = parsed.items[k];
          if (!r || r.active === false) return;
          if (r.word) samples.push(String(r.word));
          else if (r.expr) samples.push(cleanStr(r.expr, 42));
          else if (r.labelA && r.labelB) samples.push(r.labelA + ' vs ' + r.labelB);
          else if (r.equation || r.story) samples.push(cleanStr(r.equation || r.story, 42));
          else if (r.task || r.prompt) samples.push(cleanStr(r.task || r.prompt, 42));
          else if (r.stem) samples.push(cleanStr(r.stem, 42));
          else if (r.raw) samples.push(cleanStr(r.raw, 42));
        });
      }
    };
    FIRMUP_SOURCES.forEach(function (src) {
      var raw = null;
      try { raw = storage.getItem(src.key); } catch (_) { raw = null; }
      if (!raw) return;
      var parsed = safeParseJson(raw);
      if (!parsed || typeof parsed !== 'object') return;
      var samples = [];
      collectBucket(src, parsed, samples);
      if (parsed.groups && typeof parsed.groups === 'object' && !Array.isArray(parsed.groups)) {
        Object.keys(parsed.groups).forEach(function (gk) {
          collectBucket(src, parsed.groups[gk], samples);
        });
      }
      var deduped = [];
      samples.forEach(function (s) { if (s && deduped.indexOf(s) < 0) deduped.push(s); });
      if (deduped.length) {
        out.push({
          studio: src.studio,
          label: src.label,
          count: deduped.length,
          preview: deduped.slice(0, 4)
        });
      }
    });
    return out;
  }

  function buildFirmUpClipboardHtml(radarItems, opts) {
    var o = opts || {};
    var items = Array.isArray(radarItems) ? radarItems : [];
    var learners = parseLearnerCodes(o.learners).join(', ');
    var totalWaiting = items.reduce(function (acc, r) { return acc + (Number(r.count) || 0); }, 0);
    var rows = items.map(function (r, idx) {
      var mins = Math.max(2, Math.min(5, Math.ceil((Number(r.count) || 1) / 2) + 1));
      var preview = Array.isArray(r.preview) ? r.preview.join(', ') : '';
      return '<tr><td class="num">' + (idx + 1) + '</td>' +
        '<td><strong>' + escHtml(r.label) + '</strong><br><span class="sub">Suggested time: ' + mins + ' min</span></td>' +
        '<td class="cnt">' + (Number(r.count) || 0) + '</td>' +
        '<td>' + escHtml(preview) + ((Number(r.count) || 0) > (r.preview ? r.preview.length : 0) ? ', …' : '') + '</td>' +
        '<td class="chk">&#9744;</td><td class="chk">&#9744;</td></tr>';
    }).join('\n');

    return '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n' +
      '<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'none\'; style-src \'unsafe-inline\'; img-src \'none\'; connect-src \'none\'; form-action \'none\'; base-uri \'none\'; object-src \'none\'">\n' +
      '<meta name="referrer" content="no-referrer">\n' +
      '<title>Small-Group 1-Minute Firm-Up Clipboard Sheet</title>\n' +
      '<style>body{font-family:system-ui,-apple-system,Segoe UI,sans-serif;color:#111;margin:20px auto;max-width:780px;line-height:1.45}' +
      'h1{font-size:1.35rem;margin:0 0 4px}.meta{font-size:.9rem;color:#333;margin:0 0 12px}' +
      'table{width:100%;border-collapse:collapse}th,td{border:1px solid #333;padding:8px;text-align:left;vertical-align:top}' +
      'th{background:#eef3f1}.num,.cnt,.chk{width:3.2rem;text-align:center;font-weight:700}.sub{font-size:.84rem;color:#333}' +
      '@media(prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important;scroll-behavior:auto!important}}' +
      '@media(forced-colors:active){body,table,th,td{background:Canvas!important;color:CanvasText!important;border-color:CanvasText!important}}' +
      '@media print{body{margin:10px}}</style>\n' +
      '</head>\n<body>\n<main>\n' +
      '<h1>Small-Group 1-Minute Firm-Up Clipboard Sheet</h1>\n' +
      '<p class="meta"><strong>Waiting items:</strong> ' + totalWaiting + ' across ' + items.length + ' studio(s) &nbsp;|&nbsp; <strong>Group code names:</strong> ' + escHtml(learners) + ' &nbsp;|&nbsp; <strong>Date:</strong> ' + escHtml(todayIso(o.now)) + '</p>\n' +
      '<table aria-label="Small-group firm-up clipboard queue"><thead><tr><th scope="col" class="num">#</th><th scope="col">Teaching Studio</th><th scope="col" class="cnt">Waiting</th><th scope="col">Sample Waiting Items</th><th scope="col" class="chk">Day 1</th><th scope="col" class="chk">Day 2</th></tr></thead><tbody>\n' +
      (rows || '<tr><td colspan="6">No waiting firm-up items recorded on this device.</td></tr>') + '\n</tbody></table>\n' +
      '<p class="meta">AlloFlow Packets · Offline Small-Group Firm-Up Clipboard · Zero scripts · Zero AI · Code names only.</p>\n' +
      '</main>\n</body>\n</html>\n';
  }

  function downloadBlob(doc, win, fileName, text, mime) {
    var sh = _studioHelpers();
    var blobParts = Array.isArray(text) ? text : [text];
    if (sh && typeof sh.downloadBlob === 'function' && win && typeof win.Blob === 'function') {
      return sh.downloadBlob(doc, win, fileName, new win.Blob(blobParts, { type: mime || 'text/plain;charset=utf-8' }), mime || 'text/plain;charset=utf-8');
    }
    var url = win.URL && typeof win.URL.createObjectURL === 'function'
      ? win.URL.createObjectURL(new win.Blob(blobParts, { type: mime || 'text/plain;charset=utf-8' })) : '';
    if (!url) return false;
    var a = doc.createElement('a');
    a.href = url;
    a.download = fileName;
    a.hidden = true;
    doc.body.appendChild(a);
    try { a.click(); } finally { a.remove(); }
    setTimeout(function () { try { win.URL.revokeObjectURL(url); } catch (_) {} }, 15000);
    return true;
  }

  function formatMmSs(totalSec) {
    var s = Math.max(0, Math.round(totalSec));
    return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
  }

  function safeLocalStorage(win) {
    var sh = _studioHelpers();
    if (sh && typeof sh.safeLocalStorage === 'function') return sh.safeLocalStorage(win);
    try { return win && win.localStorage ? win.localStorage : null; } catch (_) { return null; }
  }

  function copyTextViaTextarea(doc, text) {
    if (!doc || !doc.body || typeof doc.execCommand !== 'function') return false;
    var ta = doc.createElement('textarea');
    ta.value = String(text == null ? '' : text);
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    ta.style.top = '0';
    ta.style.opacity = '0';
    var prev = doc.activeElement;
    doc.body.appendChild(ta);
    var ok = false;
    try {
      ta.focus();
      ta.select();
      if (typeof ta.setSelectionRange === 'function') ta.setSelectionRange(0, ta.value.length);
      ok = !!doc.execCommand('copy');
    } catch (_) {
      ok = false;
    } finally {
      if (ta.parentNode) ta.parentNode.removeChild(ta);
      if (prev && typeof prev.focus === 'function') {
        try { prev.focus(); } catch (_) {}
      }
    }
    return ok;
  }

  function copyTextOffline(doc, win, text, onOk, onFail) {
    var sh = _studioHelpers();
    if (sh && typeof sh.copyTextSafe === 'function') {
      return sh.copyTextSafe(text, doc, win, { onOk: onOk, onFail: onFail });
    }
    var payload = String(text == null ? '' : text);
    var fallback = function () {
      if (copyTextViaTextarea(doc, payload)) {
        if (typeof onOk === 'function') onOk();
      } else if (typeof onFail === 'function') {
        onFail();
      }
    };
    if (win && win.navigator && win.navigator.clipboard && typeof win.navigator.clipboard.writeText === 'function') {
      try {
        var p = win.navigator.clipboard.writeText(payload);
        if (p && typeof p.then === 'function') {
          p.then(function () { if (typeof onOk === 'function') onOk(); }, fallback);
          return;
        }
      } catch (_) {}
    }
    fallback();
  }

  function mount(doc, win) {
    if (!doc || !doc.getElementById('lb-start')) return;
    var $ = function (id) { return doc.getElementById(id); };
    var presetSel = $('lb-preset');

    PRESETS.forEach(function (p) {
      var opt = doc.createElement('option');
      opt.value = p.id;
      opt.textContent = p.label;
      presetSel.appendChild(opt);
    });
    var customOpt = doc.createElement('option');
    customOpt.value = '__custom__';
    customOpt.textContent = 'Custom lesson block (edit below)';
    presetSel.appendChild(customOpt);

    var activeProblems = [];
    function getCurrentProblems() {
      if ($('lb-problems')) return parseFocusProblems($('lb-problems').value);
      return activeProblems.slice();
    }
    function setCurrentProblems(raw) {
      activeProblems = parseFocusProblems(raw);
      if ($('lb-problems')) $('lb-problems').value = activeProblems.join('\n');
    }

    function currentDraftPlan() {
      return buildPlanObject({
        title: $('lb-title').value,
        learners: $('lb-learners').value,
        words: $('lb-words').value,
        problems: getCurrentProblems(),
        steps: parseStepLines($('lb-steps').value)
      });
    }

    function sanitizePipeVal(v, max) {
      return cleanStr(String(v == null ? '' : v).replace(/\|/g, '-'), max || 220);
    }

    function commitEditorSteps(steps, opts) {
      var list = (Array.isArray(steps) ? steps : []).slice(0, MAX_STEPS);
      presetSel.value = '__custom__';
      $('lb-steps').value = formatStepLines(list);
      updateStepsHint({ skipEditorRender: !!(opts && opts.skipEditorRender) });
    }

    function renderStepsEditor() {
      var host = $('lb-steps-editor');
      if (!host) return;
      var steps = parseStepLines($('lb-steps').value);
      host.replaceChildren();
      if (!steps.length) {
        var empty = doc.createElement('p');
        empty.className = 'hint';
        empty.textContent = 'No steps yet. Press + Add step or pick a template above.';
        host.appendChild(empty);
        return;
      }
      var catalogKeys = Object.keys(STUDIO_CATALOG);
      steps.forEach(function (st, idx) {
        var row = doc.createElement('div');
        row.className = 'lb-step-edit-row';
        row.setAttribute('data-lb-step-idx', String(idx));

        var head = doc.createElement('div');
        head.className = 'lb-step-edit-head';
        var num = doc.createElement('strong');
        num.textContent = 'Step ' + (idx + 1);
        head.appendChild(num);

        var rowBtns = doc.createElement('div');
        rowBtns.className = 'lb-step-edit-actions';
        var upBtn = doc.createElement('button');
        upBtn.type = 'button'; upBtn.className = 'btn btn-small'; upBtn.textContent = 'Up';
        upBtn.setAttribute('aria-label', 'Move step ' + (idx + 1) + ' up');
        upBtn.disabled = idx === 0;
        upBtn.addEventListener('click', function () {
          var cur = parseStepLines($('lb-steps').value);
          if (idx <= 0 || idx >= cur.length) return;
          var tmp = cur[idx - 1]; cur[idx - 1] = cur[idx]; cur[idx] = tmp;
          commitEditorSteps(cur);
        });
        var dnBtn = doc.createElement('button');
        dnBtn.type = 'button'; dnBtn.className = 'btn btn-small'; dnBtn.textContent = 'Down';
        dnBtn.setAttribute('aria-label', 'Move step ' + (idx + 1) + ' down');
        dnBtn.disabled = idx >= steps.length - 1;
        dnBtn.addEventListener('click', function () {
          var cur = parseStepLines($('lb-steps').value);
          if (idx < 0 || idx + 1 >= cur.length) return;
          var tmp = cur[idx + 1]; cur[idx + 1] = cur[idx]; cur[idx] = tmp;
          commitEditorSteps(cur);
        });
        var rmBtn = doc.createElement('button');
        rmBtn.type = 'button'; rmBtn.className = 'btn btn-small'; rmBtn.textContent = 'Remove';
        rmBtn.setAttribute('aria-label', 'Remove step ' + (idx + 1));
        rmBtn.addEventListener('click', function () {
          var cur = parseStepLines($('lb-steps').value);
          if (idx < 0 || idx >= cur.length) return;
          cur.splice(idx, 1);
          commitEditorSteps(cur);
        });
        rowBtns.appendChild(upBtn); rowBtns.appendChild(dnBtn); rowBtns.appendChild(rmBtn);
        head.appendChild(rowBtns);
        row.appendChild(head);

        var grid = doc.createElement('div');
        grid.className = 'lb-step-edit-grid';

        function makeField(labelText, control, fieldCls) {
          var wrap = doc.createElement('div');
          wrap.className = 'field ' + (fieldCls || '');
          var lbl = doc.createElement('label');
          lbl.textContent = labelText;
          var fid = 'lb-step-' + idx + '-' + control.getAttribute('data-lb-field');
          control.id = fid;
          lbl.setAttribute('for', fid);
          wrap.appendChild(lbl);
          wrap.appendChild(control);
          return wrap;
        }

        var minInp = doc.createElement('input');
        minInp.type = 'number'; minInp.min = '1'; minInp.max = '60';
        minInp.setAttribute('data-lb-field', 'minutes');
        minInp.value = String(st.minutes);
        minInp.addEventListener('input', function () {
          var cur = parseStepLines($('lb-steps').value);
          if (!cur[idx]) return;
          cur[idx].minutes = Math.max(1, Math.min(60, Math.round(Number(minInp.value) || 5)));
          commitEditorSteps(cur, { skipEditorRender: true });
        });

        var titleInp = doc.createElement('input');
        titleInp.type = 'text'; titleInp.maxLength = 120;
        titleInp.setAttribute('data-lb-field', 'title');
        titleInp.value = st.title;
        titleInp.addEventListener('input', function () {
          var cur = parseStepLines($('lb-steps').value);
          if (!cur[idx]) return;
          cur[idx].title = sanitizePipeVal(titleInp.value, 120) || ('Step ' + (idx + 1));
          commitEditorSteps(cur, { skipEditorRender: true });
        });

        var stSel = doc.createElement('select');
        stSel.setAttribute('data-lb-field', 'studio');
        var hasExact = false;
        catalogKeys.forEach(function (k) {
          var opt = doc.createElement('option');
          opt.value = k;
          opt.textContent = STUDIO_CATALOG[k].label;
          if (k === st.studio) hasExact = true;
          stSel.appendChild(opt);
        });
        if (!hasExact && st.studio) {
          var custom = doc.createElement('option');
          custom.value = st.studio;
          custom.textContent = 'Custom / other: ' + st.studio;
          stSel.appendChild(custom);
        }
        stSel.value = st.studio;
        stSel.addEventListener('change', function () {
          var cur = parseStepLines($('lb-steps').value);
          if (!cur[idx]) return;
          cur[idx].studio = stSel.value;
          commitEditorSteps(cur, { skipEditorRender: true });
        });

        var noteInp = doc.createElement('input');
        noteInp.type = 'text'; noteInp.maxLength = 220;
        noteInp.setAttribute('data-lb-field', 'note');
        noteInp.value = st.note;
        noteInp.addEventListener('input', function () {
          var cur = parseStepLines($('lb-steps').value);
          if (!cur[idx]) return;
          cur[idx].note = sanitizePipeVal(noteInp.value, 220);
          commitEditorSteps(cur, { skipEditorRender: true });
        });

        grid.appendChild(makeField('Minutes', minInp, 'lb-step-col-min'));
        grid.appendChild(makeField('Step title', titleInp, 'lb-step-col-title'));
        grid.appendChild(makeField('Studio', stSel, 'lb-step-col-studio'));
        grid.appendChild(makeField('Focus note', noteInp, 'lb-step-col-note'));
        row.appendChild(grid);
        host.appendChild(row);
      });
    }

    function updateStepsHint(opts) {
      var steps = parseStepLines($('lb-steps').value);
      var totalMin = steps.reduce(function (a, s) { return a + s.minutes; }, 0);
      var unknown = findUnknownStudioKeys(steps);
      var base = steps.length
        ? (steps.length + ' steps · ' + totalMin + ' minutes total.')
        : 'Add at least one step (minutes | title | studio | note).';
      $('lb-steps-hint').textContent = unknown.length
        ? (base + ' Unknown studio key' + (unknown.length > 1 ? 's' : '') + ': ' + unknown.join(', ') + ' (will open Packets Home — check spelling).')
        : base;
      if (!opts || !opts.skipEditorRender) renderStepsEditor();
      if (typeof syncQuizLink === 'function') syncQuizLink();
    }

    if ($('lb-add-step')) {
      $('lb-add-step').addEventListener('click', function () {
        var cur = parseStepLines($('lb-steps').value);
        if (cur.length >= MAX_STEPS) {
          $('lb-setup-status').textContent = 'Each lesson block holds up to ' + MAX_STEPS + ' steps.';
          return;
        }
        cur.push({ minutes: 5, title: 'Step ' + (cur.length + 1), studio: 'spelling', note: '' });
        commitEditorSteps(cur);
        $('lb-setup-status').textContent = 'Added step ' + cur.length + '.';
      });
    }

    function syncQuizLink() {
      var qLink = $('lb-build-quiz');
      if (qLink) qLink.setAttribute('href', buildExitTicketHref(currentDraftPlan()));
    }

    function applyPreset(id) {
      var found = PRESETS.find(function (p) { return p.id === id; });
      if (!found) return;
      $('lb-title').value = found.title;
      $('lb-steps').value = formatStepLines(found.steps);
      updateStepsHint();
    }

    presetSel.addEventListener('change', function () {
      if (presetSel.value !== '__custom__') applyPreset(presetSel.value);
    });
    $('lb-steps').addEventListener('input', updateStepsHint);
    if ($('lb-title')) $('lb-title').addEventListener('input', syncQuizLink);

    function syncHubLinks() {
      var learners = parseLearnerCodes($('lb-learners') ? $('lb-learners').value : '');
      var words = parseFocusWords($('lb-words') ? $('lb-words').value : '');
      var problems = getCurrentProblems();
      Array.prototype.forEach.call(doc.querySelectorAll('a[data-lb-studio]'), function (a) {
        var key = a.getAttribute('data-lb-studio');
        var resolved = resolveStudioHref(key, learners, words, problems);
        if (resolved && resolved.href) a.setAttribute('href', resolved.href);
      });
      syncQuizLink();
    }
    if ($('lb-learners')) $('lb-learners').addEventListener('input', function () {
      syncHubLinks();
      if (typeof syncLbRosterChips === 'function') syncLbRosterChips();
    });
    if ($('lb-words')) $('lb-words').addEventListener('input', syncHubLinks);
    if ($('lb-problems')) $('lb-problems').addEventListener('input', function () {
      activeProblems = parseFocusProblems($('lb-problems').value);
      syncHubLinks();
    });

    var lbRosterCodes = [];
    function syncLbRosterChips() {
      var tray = $('lb-roster-chips');
      if (!tray) return;
      var active = parseLearnerCodes($('lb-learners') ? $('lb-learners').value : '').filter(function (c) { return c !== 'SmallGroup'; });
      Array.prototype.forEach.call(tray.querySelectorAll('button[data-lb-code]'), function (btn) {
        var code = btn.getAttribute('data-lb-code');
        btn.setAttribute('aria-pressed', String(active.indexOf(code) >= 0));
      });
    }
    function renderLbRosterChips() {
      var tray = $('lb-roster-chips');
      if (!tray) return;
      tray.replaceChildren();
      if (!lbRosterCodes.length) { tray.hidden = true; return; }
      lbRosterCodes.forEach(function (code) {
        var btn = doc.createElement('button');
        btn.type = 'button';
        btn.className = 'lb-roster-chip';
        btn.setAttribute('data-lb-code', code);
        btn.setAttribute('aria-pressed', 'false');
        btn.textContent = code;
        btn.addEventListener('click', function () {
          var box = $('lb-learners');
          if (!box) return;
          var cur = parseLearnerCodes(box.value).filter(function (c) { return c !== 'SmallGroup'; });
          var pos = cur.indexOf(code);
          if (pos >= 0) cur.splice(pos, 1);
          else if (cur.length < 6) cur.push(code);
          else { $('lb-setup-status').textContent = 'Each small group holds up to 6 code names.'; return; }
          box.value = cur.join(', ');
          syncLbRosterChips();
          syncHubLinks();
        });
        tray.appendChild(btn);
      });
      tray.hidden = false;
      syncLbRosterChips();
    }
    if ($('lb-import-roster') && $('lb-roster-file')) {
      $('lb-import-roster').addEventListener('click', function () { $('lb-roster-file').click(); });
      $('lb-roster-file').addEventListener('change', function () {
        var f = $('lb-roster-file').files && $('lb-roster-file').files[0];
        $('lb-roster-file').value = '';
        if (!f) return;
        if (f.size > 2 * 1024 * 1024) {
          $('lb-setup-status').textContent = 'That roster file is over 2 MB. Export a smaller roster list.';
          return;
        }
        f.text().then(function (txt) {
          var res = extractCodeNamesFromRoster(txt);
          if (!res.ok) { $('lb-setup-status').textContent = res.error; return; }
          lbRosterCodes = res.codes;
          renderLbRosterChips();
          $('lb-setup-status').textContent = 'Loaded ' + res.codes.length + ' code name(s) from ' + f.name + '. Click chips to select students for this block.';
        }, function () { $('lb-setup-status').textContent = 'Could not read that roster file.'; });
      });
    }
    Array.prototype.forEach.call(doc.querySelectorAll('button[data-lb-band]'), function (btn) {
      btn.addEventListener('click', function () {
        var band = btn.getAttribute('data-lb-band') || 'all';
        Array.prototype.forEach.call(doc.querySelectorAll('button[data-lb-band]'), function (other) {
          other.setAttribute('aria-pressed', String(other === btn));
        });
        Array.prototype.forEach.call(doc.querySelectorAll('a[data-lb-studio]'), function (a) {
          var bands = String(a.getAttribute('data-lb-bands') || '').split(/\s+/);
          var match = band === 'all' || bands.indexOf(band) >= 0;
          a.classList.toggle('lb-hub-dim', !match);
        });
      });
    });
    syncHubLinks();
    applyPreset(PRESETS[0].id);

    var rawInitHash = win.location ? String(win.location.hash || '') : '';
    var triageApi = win && win.AlloPacketDiTriage;
    var triageInit = (triageApi && typeof triageApi.parseTriageHash === 'function') ? triageApi.parseTriageHash(rawInitHash) : null;
    var incoming = parseIncomingBlockHash(rawInitHash);
    if (incoming) {
      var appliedLabel = '';
      if (incoming.steps && incoming.steps.length) {
        presetSel.value = '__custom__';
        $('lb-title').value = incoming.title || 'Daily Small-Group Rotation';
        $('lb-steps').value = formatStepLines(incoming.steps);
        updateStepsHint();
        appliedLabel = $('lb-title').value;
      } else if (incoming.preset) {
        var matchedPreset = PRESETS.find(function (p) { return p.id === incoming.preset; });
        if (matchedPreset) {
          presetSel.value = matchedPreset.id;
          applyPreset(matchedPreset.id);
          appliedLabel = matchedPreset.title;
        }
      }
      if (incoming.title && !(incoming.steps && incoming.steps.length) && $('lb-title')) {
        $('lb-title').value = incoming.title;
        appliedLabel = incoming.title;
      }
      if (incoming.learners && $('lb-learners')) $('lb-learners').value = incoming.learners;
      if (incoming.words && $('lb-words')) $('lb-words').value = incoming.words;
      if (incoming.problems) setCurrentProblems(incoming.problems);
      syncHubLinks();
      if ($('lb-setup-status')) {
        $('lb-setup-status').textContent = (triageInit && triageInit.isTriage)
          ? 'Opened 3-step Pathway Triage with pre-selected options.'
          : ('Loaded from Weekly Rotation' + (appliedLabel ? (': ' + appliedLabel) : '') + '. Press Start lesson block when ready.');
      }
      if (win.history && typeof win.history.replaceState === 'function' && win.location) {
        try {
          win.history.replaceState(null, '', win.location.pathname + (win.location.search || ''));
        } catch (_) {}
      }
    }

    // Optional 3-step Intervention Pathway Triage (graceful no-op if module absent)
    var lbTriageFold = $('lb-triage-fold');
    var lbTriageHost = $('lb-triage-host');
    if (lbTriageHost && triageApi && typeof triageApi.mountTriageTree === 'function') {
      if (triageInit && triageInit.isTriage) {
        if (lbTriageFold) lbTriageFold.open = true;
        if (triageInit.learners && triageInit.learners.length && $('lb-learners') && !String($('lb-learners').value || '').trim()) {
          $('lb-learners').value = triageInit.learners.join(', ');
        }
        if (triageInit.words && triageInit.words.length && $('lb-words') && !String($('lb-words').value || '').trim()) {
          $('lb-words').value = triageInit.words.join(', ');
        }
        syncHubLinks();
        if (win.history && typeof win.history.replaceState === 'function' && win.location && /learners=|words=/i.test(rawInitHash)) {
          try {
            win.history.replaceState(null, '', win.location.pathname + (win.location.search || ''));
          } catch (_) {}
        }
      } else if (lbTriageFold && rawInitHash.toLowerCase() === '#triage') {
        lbTriageFold.open = true;
      }
      triageApi.mountTriageTree(lbTriageHost, {
        defaultIntensity: 'block-20',
        initialSelection: triageInit && triageInit.isTriage ? triageInit : null,
        getLearners: function () { return $('lb-learners') ? $('lb-learners').value : ''; },
        getWords: function () { return $('lb-words') ? $('lb-words').value : ''; },
        onApplyBlock: function (rec) {
          if (!rec || !Array.isArray(rec.steps)) return;
          presetSel.value = '__custom__';
          if ($('lb-title')) $('lb-title').value = rec.title;
          if ($('lb-steps')) $('lb-steps').value = formatStepLines(rec.steps);
          if ($('lb-words') && !String($('lb-words').value || '').trim() && Array.isArray(rec.suggestedWords) && rec.suggestedWords.length) {
            $('lb-words').value = rec.suggestedWords.join(', ');
          }
          updateStepsHint();
          syncHubLinks();
          if ($('lb-setup-status')) {
            $('lb-setup-status').textContent = 'Loaded triage pathway "' + rec.title + '" (' + rec.steps.length + ' steps). Press Start lesson block when ready.';
          }
          var focusTarget = $('lb-title') || $('lb-start');
          if (focusTarget) {
            if (typeof focusTarget.scrollIntoView === 'function') {
              try { focusTarget.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (_) {}
            }
            if (typeof focusTarget.focus === 'function') {
              try { focusTarget.focus(); } catch (_) {}
            }
          }
        }
      });
    }

    // Read-only scan of opt-in local 1-minute firm-up queues across all 18 teaching studios
    var currentRadarItems = [];
    function refreshRadar() {
      currentRadarItems = scanLocalFirmUpQueues(safeLocalStorage(win));
      if (!$('lb-firmup-radar') || !$('lb-radar-list')) return;
      if (!currentRadarItems.length) {
        $('lb-firmup-radar').hidden = true;
        return;
      }
      var totalWaiting = currentRadarItems.reduce(function (a, r) { return a + r.count; }, 0);
      $('lb-radar-heading').textContent = 'Today’s Firm-Up Radar (' + totalWaiting + ' waiting across ' + currentRadarItems.length + (currentRadarItems.length === 1 ? ' studio)' : ' studios)');
      var rUl = $('lb-radar-list');
      rUl.replaceChildren();
      currentRadarItems.forEach(function (r) {
        var li = doc.createElement('li');
        var st = doc.createElement('strong');
        st.textContent = r.label + ': ';
        li.appendChild(st);
        li.appendChild(doc.createTextNode(r.count + ' waiting (' + r.preview.join(', ') + (r.count > r.preview.length ? ', …' : '') + ')'));
        rUl.appendChild(li);
      });
      $('lb-firmup-radar').hidden = false;
    }
    refreshRadar();
    if ($('lb-build-auto-firmup')) {
      $('lb-build-auto-firmup').addEventListener('click', function () {
        if (!currentRadarItems.length) return;
        var autoSteps = currentRadarItems.map(function (r) {
          return {
            minutes: Math.max(2, Math.min(5, Math.ceil(r.count / 2) + 1)),
            title: r.label + ' Firm-Up (' + r.count + ')',
            studio: r.studio,
            note: 'Review waiting firm-up items: ' + r.preview.join(', ')
          };
        });
        presetSel.value = '__custom__';
        $('lb-title').value = 'Auto 1-Minute Firm-Up Sprint (' + todayIso() + ')';
        $('lb-steps').value = formatStepLines(autoSteps);
        updateStepsHint();
        $('lb-setup-status').textContent = 'Built a tailored firm-up block for ' + currentRadarItems.length + ' waiting studio(s). Press Start lesson block when ready.';
      });
    }
    if ($('lb-print-firmup-sheet')) {
      $('lb-print-firmup-sheet').addEventListener('click', function () {
        if (!currentRadarItems.length) return;
        var html = buildFirmUpClipboardHtml(currentRadarItems, { learners: $('lb-learners') ? $('lb-learners').value : '' });
        var name = 'Packets-firmup-clipboard-' + todayIso() + '.html';
        downloadBlob(doc, win, name, html, 'text/html;charset=utf-8');
        $('lb-setup-status').textContent = 'Downloaded ' + name + ' (1-page print-ready firm-up clipboard across ' + currentRadarItems.length + ' studio(s)).';
      });
    }
    if ($('lb-export-firmup-bundle')) {
      $('lb-export-firmup-bundle').addEventListener('click', function () {
        var bundle = exportAllFirmUpQueues(safeLocalStorage(win));
        if (!bundle.studioCount) {
          $('lb-setup-status').textContent = 'No local firm-up queues saved in this browser yet. Enable "Remember Not yet" in any teaching studio first.';
          return;
        }
        var name = 'Packets-all-studios-firmup-backup-' + todayIso() + '.json';
        downloadBlob(doc, win, name, JSON.stringify(bundle, null, 2) + '\n', 'application/json;charset=utf-8');
        $('lb-setup-status').textContent = 'Exported ' + name + ' (' + bundle.studioCount + ' studio queue(s) backed up for transfer to another device).';
      });
    }
    if ($('lb-import-firmup-bundle') && $('lb-firmup-bundle-file')) {
      $('lb-import-firmup-bundle').addEventListener('click', function () { $('lb-firmup-bundle-file').click(); });
      $('lb-firmup-bundle-file').addEventListener('change', function () {
        var f = $('lb-firmup-bundle-file').files && $('lb-firmup-bundle-file').files[0];
        $('lb-firmup-bundle-file').value = '';
        if (!f) return;
        if (f.size > 5 * 1024 * 1024) {
          $('lb-setup-status').textContent = 'That firm-up backup is over 5 MB. Choose a smaller backup file.';
          return;
        }
        f.text().then(function (txt) {
          var res = importAllFirmUpQueues(txt, safeLocalStorage(win));
          if (!res.ok) { $('lb-setup-status').textContent = res.error; return; }
          refreshRadar();
          $('lb-setup-status').textContent = res.restoredCount
            ? ('Restored firm-up queues for ' + res.restoredCount + ' studio(s): ' + res.restoredStudios.join(', ') + '.')
            : 'That backup contained 0 studio queues to restore.';
        }, function () { $('lb-setup-status').textContent = 'Could not read that firm-up backup file.'; });
      });
    }

    var state = null;
    var timerHandle = null;
    var lastSummary = null;

    function stopTimer() {
      if (timerHandle) { win.clearInterval(timerHandle); timerHandle = null; }
      if (state) state.running = false;
    }

    function renderLive() {
      if (!state) return;
      var cur = state.steps[state.activeIdx];
      var totalMin = state.steps.reduce(function (a, s) { return a + s.minutes; }, 0);
      var doneCount = state.steps.filter(function (s) { return s.completed; }).length;
      $('lb-progress-badge').textContent = 'Step ' + (state.activeIdx + 1) + ' of ' + state.steps.length;
      $('lb-total-badge').textContent = totalMin + ' min total · ' + doneCount + ' done';
      $('lb-active-step-title').textContent = cur.title;
      $('lb-active-step-note').textContent = cur.note || ('Focus: ' + cur.title);

      var targetSec = cur.minutes * 60;
      var rem = Math.max(0, targetSec - cur.elapsedSec);
      $('lb-clock').textContent = formatMmSs(rem);
      $('lb-clock-meta').textContent = rem === 0
        ? 'Time is up for this step — advance when ready.'
        : ('Elapsed: ' + formatMmSs(cur.elapsedSec) + ' of ' + cur.minutes + ' min');
      $('lb-timer-toggle').textContent = state.running ? 'Pause timer (T)' : (cur.elapsedSec > 0 ? 'Resume timer (T)' : 'Start timer (T)');

      var pct = Math.min(100, Math.round((doneCount / Math.max(1, state.steps.length)) * 100));
      $('lb-progress').value = pct;

      var link = resolveStudioHref(cur.studio, state.learners, state.words, state.problems);
      $('lb-open-studio').setAttribute('href', link.href);
      $('lb-open-studio').textContent = 'Open ' + link.label + ' (new tab)';
      $('lb-prev-step').disabled = state.activeIdx <= 0;
      $('lb-complete-step').textContent = state.activeIdx + 1 >= state.steps.length
        ? 'Mark done & finish block (Space)'
        : 'Mark step done & next (Space)';

      var ul = $('lb-step-list');
      ul.replaceChildren();
      state.steps.forEach(function (st, idx) {
        var li = doc.createElement('li');
        li.className = 'lb-step-item' + (idx === state.activeIdx ? ' lb-step-active' : '') + (st.completed ? ' lb-step-done' : '');
        var main = doc.createElement('div');
        main.className = 'lb-step-main';
        var titleEl = doc.createElement('strong');
        titleEl.textContent = (st.completed ? '✓ ' : (idx + 1) + '. ') + st.title + ' (' + st.minutes + 'm)';
        main.appendChild(titleEl);
        var meta = doc.createElement('div');
        meta.className = 'lb-step-meta';
        var stLink = resolveStudioHref(st.studio, state.learners, state.words, state.problems);
        meta.textContent = stLink.label + (st.note ? (' · ' + st.note) : '');
        main.appendChild(meta);
        li.appendChild(main);

        var jumpBtn = doc.createElement('button');
        jumpBtn.type = 'button';
        jumpBtn.className = 'btn';
        jumpBtn.textContent = idx === state.activeIdx ? 'Current' : 'Jump here';
        jumpBtn.disabled = idx === state.activeIdx;
        jumpBtn.addEventListener('click', function () {
          stopTimer();
          state.activeIdx = idx;
          renderLive();
        });
        li.appendChild(jumpBtn);
        ul.appendChild(li);
      });
    }

    function finishBlock() {
      stopTimer();
      doc.body.classList.remove('lb-board-mode');
      if ($('lb-board-toggle')) $('lb-board-toggle').setAttribute('aria-pressed', 'false');
      var totalElapsed = state.steps.reduce(function (a, s) { return a + (s.elapsedSec || 0); }, 0);
      var completedCount = state.steps.filter(function (s) { return s.completed; }).length;
      lastSummary = {
        title: state.title,
        learners: state.learners.slice(),
        words: state.words.slice(),
        problems: Array.isArray(state.problems) ? state.problems.slice() : [],
        startedAt: state.startedAt,
        finishedAt: Date.now(),
        totalElapsedSec: totalElapsed,
        steps: state.steps.map(function (s) { return Object.assign({}, s); })
      };

      $('lb-live').hidden = true;
      $('lb-done').hidden = false;
      $('lb-done-lead').textContent = 'Finished "' + state.title + '" (' + completedCount + ' of ' + state.steps.length + ' steps completed for ' + state.learners.join(', ') + ').';
      var stats = $('lb-done-stats');
      stats.replaceChildren();
      [
        [completedCount + ' / ' + state.steps.length, 'Steps completed'],
        [formatMmSs(totalElapsed), 'Timed duration'],
        [String(state.learners.length), state.learners.length === 1 ? 'Student code' : 'Small-group students']
      ].forEach(function (pair) {
        var box = doc.createElement('div');
        box.className = 'lb-stat';
        var st = doc.createElement('strong'); st.textContent = pair[0];
        var sp = doc.createElement('span'); sp.textContent = pair[1];
        box.appendChild(st); box.appendChild(sp);
        stats.appendChild(box);
      });
      $('lb-done-status').textContent = '';
      if ($('lb-done-build-quiz')) $('lb-done-build-quiz').setAttribute('href', buildExitTicketHref(lastSummary));
    }

    function toggleTimer() {
      if (!state) return;
      if (state.running) { stopTimer(); renderLive(); return; }
      state.running = true;
      timerHandle = win.setInterval(function () {
        if (!state || !state.running) { stopTimer(); return; }
        var cur = state.steps[state.activeIdx];
        cur.elapsedSec += 1;
        if (cur.elapsedSec >= cur.minutes * 60) {
          stopTimer();
          if ($('lb-sound-chime') && $('lb-sound-chime').checked) playSoftChime(win);
        }
        renderLive();
      }, 1000);
      renderLive();
    }

    $('lb-start').addEventListener('click', function () {
      var plan = currentDraftPlan();
      if (!plan.steps.length) {
        $('lb-setup-status').textContent = 'Add at least one step before starting the block.';
        return;
      }
      state = {
        title: plan.title,
        learners: plan.learners,
        words: plan.words,
        problems: Array.isArray(plan.problems) ? plan.problems.slice() : [],
        startedAt: Date.now(),
        activeIdx: 0,
        running: false,
        steps: plan.steps.map(function (s) { return Object.assign({}, s, { elapsedSec: 0, completed: false }); })
      };
      $('lb-setup-status').textContent = '';
      $('lb-setup').hidden = true;
      $('lb-done').hidden = true;
      $('lb-live').hidden = false;
      renderLive();
    });

    function savePlanJson(plan, statusEl) {
      var name = 'Packets-lesson-block-' + todayIso() + '.json';
      downloadBlob(doc, win, name, JSON.stringify(plan, null, 2) + '\n', 'application/json;charset=utf-8');
      if (statusEl) statusEl.textContent = 'Saved ' + name + '.';
    }
    function saveSubPlan(plan, statusEl) {
      var name = 'Packets-sub-ready-block-' + todayIso() + '.html';
      downloadBlob(doc, win, name, buildSubPlanHtml(plan), 'text/html;charset=utf-8');
      if (statusEl) statusEl.textContent = 'Downloaded ' + name + ' (print-ready sub plan).';
    }

    $('lb-print-plan').addEventListener('click', function () { saveSubPlan(currentDraftPlan(), $('lb-setup-status')); });
    if ($('lb-print-directory')) {
      $('lb-print-directory').addEventListener('click', function () {
        var name = 'Packets-K12-studio-directory-' + todayIso() + '.html';
        downloadBlob(doc, win, name, buildStudioDirectoryHtml({}), 'text/html;charset=utf-8');
        $('lb-setup-status').textContent = 'Downloaded ' + name + ' (1-page printable K–12 studio directory & keyboard cheat sheet).';
      });
    }
    if ($('lb-di-pocket-card')) {
      $('lb-di-pocket-card').addEventListener('click', function () {
        var btn = $('lb-di-pocket-card');
        btn.disabled = true;
        var ensureDc = function () {
          if (win.AlloPacketLiteracyDeskCards && typeof win.AlloPacketLiteracyDeskCards.buildDiErrorCorrectionCardHtml === 'function') {
            return Promise.resolve(win.AlloPacketLiteracyDeskCards);
          }
          return new Promise(function (resolve, reject) {
            var s = doc.createElement('script');
            s.src = 'packets_literacy_desk_cards.js';
            s.async = true;
            s.onload = function () {
              if (win.AlloPacketLiteracyDeskCards && typeof win.AlloPacketLiteracyDeskCards.buildDiErrorCorrectionCardHtml === 'function') resolve(win.AlloPacketLiteracyDeskCards);
              else reject(new Error('DI Table Card builder did not load.'));
            };
            s.onerror = function () { reject(new Error('Could not load packets_literacy_desk_cards.js')); };
            (doc.head || doc.body || doc.documentElement).appendChild(s);
          });
        };
        ensureDc().then(function (dcApi) {
          var res = dcApi.buildDiErrorCorrectionCardHtml({});
          downloadBlob(doc, win, res.fileName, res.html, 'text/html;charset=utf-8');
          if ($('lb-setup-status')) $('lb-setup-status').textContent = 'Downloaded ' + res.fileName + ' (2-up printable DI Error-Correction Table Card for teachers & paraeducators).';
        }).catch(function (err) {
          if ($('lb-setup-status')) $('lb-setup-status').textContent = 'Could not build DI Table Card: ' + String((err && err.message) || err);
        }).finally(function () { btn.disabled = false; });
      });
    }
    function saveSubPlanDocx(plan, statusEl) {
      var res = buildSubPlanDocx(plan, { docxLib: win.AlloPacketDocx });
      if (!res || !win.AlloPacketDocx || !win.AlloPacketDocx.downloadDocx(res, win, doc)) {
        if (statusEl) statusEl.textContent = 'Word (.docx) export is unavailable in this browser.';
        return;
      }
      if (statusEl) statusEl.textContent = 'Downloaded ' + res.filename + ' (editable Word sub-ready lesson block plan).';
    }
    if ($('lb-print-plan-docx')) {
      $('lb-print-plan-docx').addEventListener('click', function () { saveSubPlanDocx(currentDraftPlan(), $('lb-setup-status')); });
    }
    $('lb-save-plan').addEventListener('click', function () { savePlanJson(currentDraftPlan(), $('lb-setup-status')); });
    $('lb-done-print').addEventListener('click', function () { if (lastSummary) saveSubPlan(lastSummary, $('lb-done-status')); });
    if ($('lb-done-print-docx')) {
      $('lb-done-print-docx').addEventListener('click', function () { if (lastSummary) saveSubPlanDocx(lastSummary, $('lb-done-status')); });
    }
    if ($('lb-done-zip')) {
      $('lb-done-zip').addEventListener('click', function () {
        if (!lastSummary) return;
        var kit = buildBlockEvidenceZip(lastSummary, { zipLib: win.AlloPacketZip, docxLib: win.AlloPacketDocx });
        if (!kit) {
          $('lb-done-status').textContent = 'MTSS Evidence Packet (.zip) export is unavailable in this browser.';
          return;
        }
        downloadBlob(doc, win, kit.filename, kit.parts, 'application/zip');
        $('lb-done-status').textContent = 'Downloaded ' + kit.filename + ' (' + kit.count + ' files: Results CSV, printable & Word MTSS log, sub plan, JSON backup & README).';
      });
    }
    if ($('lb-done-receipt')) {
      $('lb-done-receipt').addEventListener('click', function () {
        if (!lastSummary) return;
        var name = 'Packets-intervention-log-' + todayIso() + '.html';
        downloadBlob(doc, win, name, buildBlockReceiptHtml(lastSummary), 'text/html;charset=utf-8');
        $('lb-done-status').textContent = 'Downloaded ' + name + ' (print-ready MTSS/RTI intervention log receipt).';
      });
    }
    if ($('lb-done-receipt-docx')) {
      $('lb-done-receipt-docx').addEventListener('click', function () {
        if (!lastSummary) return;
        var res = buildBlockReceiptDocx(lastSummary, { docxLib: win.AlloPacketDocx });
        if (!res || !win.AlloPacketDocx || !win.AlloPacketDocx.downloadDocx(res, win, doc)) {
          $('lb-done-status').textContent = 'Word (.docx) export is unavailable in this browser.';
          return;
        }
        $('lb-done-status').textContent = 'Downloaded ' + res.filename + ' (editable Word MTSS/RTI intervention log).';
      });
    }
    $('lb-done-save-plan').addEventListener('click', function () { if (lastSummary) savePlanJson(buildPlanObject(lastSummary), $('lb-done-status')); });

    var lbFamLangSel = $('lb-family-lang');
    if (lbFamLangSel && win.AlloPacketStationBilingual && Array.isArray(win.AlloPacketStationBilingual.ALL_LANGUAGES)) {
      win.AlloPacketStationBilingual.ALL_LANGUAGES.forEach(function (code) {
        if (code === 'en') return;
        var pack = typeof win.AlloPacketStationBilingual.getLanguagePack === 'function'
          ? win.AlloPacketStationBilingual.getLanguagePack(code) : null;
        var opt = doc.createElement('option');
        opt.value = code;
        opt.textContent = pack && pack.nativeName ? (pack.nativeName + ' (' + (pack.name || code) + ')') : code;
        lbFamLangSel.appendChild(opt);
      });
    }
    if ($('lb-copy-summary')) {
      $('lb-copy-summary').addEventListener('click', function () {
        if (!lastSummary) return;
        var txt = buildBlockSummaryText(lastSummary);
        var fallback = function () {
          var name = 'Packets-lesson-block-summary-' + todayIso() + '.txt';
          downloadBlob(doc, win, name, txt + '\n', 'text/plain;charset=utf-8');
          $('lb-done-status').textContent = 'Downloaded ' + name + ' (code names only).';
        };
        copyTextOffline(doc, win, txt, function () {
          $('lb-done-status').textContent = 'Copied lesson block summary (code names only).';
        }, fallback);
      });
    }
    if ($('lb-done-family-note')) {
      $('lb-done-family-note').addEventListener('click', function () {
        if (!lastSummary) return;
        var lang = lbFamLangSel ? String(lbFamLangSel.value || '') : '';
        var html = buildBlockFamilyNoteHtml(lastSummary, {
          homeLang: lang,
          stationBilingual: win.AlloPacketStationBilingual,
          familyNoteApi: win.AlloPacketFamilyNote
        });
        var name = 'Packets-block-family-slip-' + todayIso() + '.html';
        downloadBlob(doc, win, name, html, 'text/html;charset=utf-8');
        $('lb-done-status').textContent = 'Downloaded ' + name + ' (2-up printable family practice slip).';
      });
    }

    $('lb-load-plan').addEventListener('click', function () { $('lb-plan-file').click(); });
    $('lb-plan-file').addEventListener('change', function () {
      var f = $('lb-plan-file').files && $('lb-plan-file').files[0];
      $('lb-plan-file').value = '';
      if (!f) return;
      if (f.size > 2 * 1024 * 1024) {
        $('lb-setup-status').textContent = 'That plan file is over 2 MB. Choose a smaller lesson plan.';
        return;
      }
      f.text().then(function (txt) {
        var res = parsePlanFile(txt);
        if (!res.ok) { $('lb-setup-status').textContent = res.error; return; }
        presetSel.value = '__custom__';
        $('lb-title').value = res.plan.title;
        $('lb-learners').value = res.plan.learners.join(', ');
        $('lb-words').value = res.plan.words.join(', ');
        setCurrentProblems(res.plan.problems || []);
        $('lb-steps').value = formatStepLines(res.plan.steps);
        updateStepsHint();
        syncHubLinks();
        $('lb-setup-status').textContent = 'Loaded "' + res.plan.title + '" (' + res.plan.steps.length + ' steps).';
      }, function () { $('lb-setup-status').textContent = 'Could not read that plan file.'; });
    });

    $('lb-timer-toggle').addEventListener('click', toggleTimer);
    $('lb-timer-reset').addEventListener('click', function () {
      if (!state) return;
      stopTimer();
      state.steps[state.activeIdx].elapsedSec = 0;
      renderLive();
    });
    $('lb-complete-step').addEventListener('click', function () {
      if (!state) return;
      stopTimer();
      state.steps[state.activeIdx].completed = true;
      if (state.activeIdx + 1 < state.steps.length) {
        state.activeIdx += 1;
        renderLive();
      } else {
        finishBlock();
      }
    });
    $('lb-prev-step').addEventListener('click', function () {
      if (state && state.activeIdx > 0) { stopTimer(); state.activeIdx -= 1; renderLive(); }
    });
    $('lb-finish-early').addEventListener('click', function () { if (state) finishBlock(); });
    $('lb-cancel').addEventListener('click', function () {
      stopTimer(); doc.body.classList.remove('lb-board-mode');
      if ($('lb-board-toggle')) $('lb-board-toggle').setAttribute('aria-pressed', 'false');
      $('lb-live').hidden = true; $('lb-setup').hidden = false;
    });
    $('lb-run-again').addEventListener('click', function () {
      $('lb-done').hidden = true; $('lb-setup').hidden = false;
    });
    $('lb-board-toggle').addEventListener('click', function () {
      var on = doc.body.classList.toggle('lb-board-mode');
      $('lb-board-toggle').setAttribute('aria-pressed', String(on));
    });
    if ($('lb-text-size')) {
      $('lb-text-size').addEventListener('click', function () {
        var on = doc.body.classList.toggle('lb-text-lg');
        $('lb-text-size').setAttribute('aria-pressed', String(on));
        $('lb-text-size').textContent = on ? 'Normal text (A)' : 'Larger text (A+)';
      });
    }

    doc.addEventListener('keydown', function (ev) {
      if ($('lb-live').hidden || !state) return;
      if (ev.repeat || ev.isComposing || ev.keyCode === 229 || ev.ctrlKey || ev.metaKey || ev.altKey) return;
      var tgt = ev.target;
      var tag = tgt && tgt.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (tgt && tgt.isContentEditable)) return;
      var k = String(ev.key || '').toLowerCase();
      if (k === 'escape' && doc.body.classList.contains('lb-board-mode')) { ev.preventDefault(); $('lb-board-toggle').click(); if ($('lb-board-toggle').focus) try { $('lb-board-toggle').focus(); } catch (_) {} return; }
      if ($('lb-disable-shortcuts') && $('lb-disable-shortcuts').checked) return;
      if (k === 'b') { ev.preventDefault(); $('lb-board-toggle').click(); }
      else if (k === 't') { ev.preventDefault(); toggleTimer(); }
      else if (k === ' ' || k === 'enter') {
        var otherCtrl = tgt && tgt !== $('lb-complete-step') && typeof tgt.closest === 'function' && tgt.closest('button,a[href],summary,[role="button"],[role="tab"],[role="link"]');
        if (otherCtrl) return;
        ev.preventDefault();
        $('lb-complete-step').click();
      }
    });
    if (win && typeof win.addEventListener === 'function') {
      win.addEventListener('pagehide', stopTimer);
    }

    function currentCsv() { return buildBlockLogCsv(lastSummary, {}); }
    $('lb-save-csv').addEventListener('click', function () {
      if (!lastSummary) return;
      var name = 'Packets-lesson-block-log-' + todayIso() + '.csv';
      downloadBlob(doc, win, name, currentCsv(), 'text/csv;charset=utf-8');
      $('lb-done-status').textContent = 'Saved ' + name + ' (readable by Add up results).';
    });
    $('lb-open-results').addEventListener('click', function () {
      if (!lastSummary) return;
      var csv = currentCsv(), name = 'Packets-lesson-block-log-' + todayIso() + '.csv';
      if (win.AlloPacketHandoff && typeof win.AlloPacketHandoff.redirect === 'function') {
        var bytes = new (win.TextEncoder || TextEncoder)().encode(csv);
        win.AlloPacketHandoff.redirect(
          { name: name, bytes: bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) },
          'packets-results.html', '#import-results'
        ).catch(function () { downloadBlob(doc, win, name, csv, 'text/csv;charset=utf-8'); });
      } else downloadBlob(doc, win, name, csv, 'text/csv;charset=utf-8');
    });
    if ($('lb-open-rti')) {
      $('lb-open-rti').addEventListener('click', function () {
        if (!lastSummary) return;
        var payload = buildRtiHandoffPayload(lastSummary);
        var learners = Array.isArray(lastSummary.learners) ? lastSummary.learners : [];
        var fallbackHref = 'packets-rti.html' + (learners.length ? ('#learners=' + encodeURIComponent(learners.join(','))) : '');
        if (win.AlloPacketHandoff && typeof win.AlloPacketHandoff.put === 'function') {
          try {
            var Enc = (win && typeof win.TextEncoder === 'function' && win.TextEncoder) || (typeof TextEncoder === 'function' ? TextEncoder : null);
            if (Enc) {
              var bytes = new Enc().encode(JSON.stringify(payload));
              var buf = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
              win.AlloPacketHandoff.put({ name: 'lesson-block-rti-handoff.json', bytes: buf }).then(function () {
                $('lb-done-status').textContent = 'Opening RTI Studies with ' + learners.length + ' learner code' + (learners.length === 1 ? '' : 's') + '.';
                if (win.location) win.location.href = 'packets-rti.html#handoff=' + encodeURIComponent(payload.id);
              }, function () {
                if (win.location) win.location.href = fallbackHref;
              });
              return;
            }
          } catch (_) {}
        }
        $('lb-done-status').textContent = 'Opening RTI Studies.';
        if (win.location) win.location.href = fallbackHref;
      });
    }
    var isOfflineOnly = !!(
      (win.AlloPacketHandoff && typeof win.AlloPacketHandoff.isOfflineOnlyDoc === 'function' && win.AlloPacketHandoff.isOfflineOnlyDoc(doc)) ||
      (doc && typeof doc.querySelector === 'function' && doc.querySelector('meta[name="alloflow-offline-only"][content="1"]'))
    );
    if (isOfflineOnly && $('lb-send-drive')) $('lb-send-drive').hidden = true;
    $('lb-send-drive').addEventListener('click', function () {
      if (isOfflineOnly) {
        $('lb-done-status').textContent = 'Google Drive delivery is disabled on this offline-only site. Use Save block log (.csv) instead.';
        return;
      }
      if (!lastSummary) return;
      var csv = currentCsv(), name = 'Packets-lesson-block-log-' + todayIso() + '.csv';
      if (win.AlloPacketHandoff && typeof win.AlloPacketHandoff.redirect === 'function') {
        var bytes = new (win.TextEncoder || TextEncoder)().encode(csv);
        win.AlloPacketHandoff.redirect(
          { name: name, bytes: bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) },
          'packets-drive.html', '#deliver-file'
        ).catch(function () { downloadBlob(doc, win, name, csv, 'text/csv;charset=utf-8'); });
      } else downloadBlob(doc, win, name, csv, 'text/csv;charset=utf-8');
    });
  }

  function buildRtiHandoffPayload(summary) {
    var sum = summary || {};
    var learners = Array.isArray(sum.learners) && sum.learners.length ? sum.learners : ['SmallGroup'];
    var steps = Array.isArray(sum.steps) ? sum.steps : [];
    var title = cleanStr(sum.title || 'Small-Group Lesson Block', 120);
    var focusWords = Array.isArray(sum.words) ? sum.words.slice(0, 20) : [];
    var completedSteps = steps.filter(function (s) { return s && s.completed; }).length;
    var totalSec = steps.reduce(function (acc, s) { return acc + (Number(s && s.elapsedSec) || 0); }, 0);
    var id = 'lb-' + todayIso().replace(/-/g, '') + '-' + Math.floor(Date.now() % 1000000);
    var hasMath = steps.some(function (s) {
      var st = String((s && s.studio) || '');
      return /^(math|place_value|area_model|time|balance|number_line|word_problem|fractions|ratio|coord|geom|data)$/.test(st);
    });
    var measure = hasMath ? 'math_facts' : 'orf_wcpm';
    var focusNote = steps.map(function (s) { return cleanStr((s && s.label) || '', 48); }).filter(Boolean).join(' · ') || title;
    if (focusWords.length) focusNote += ' | Focus: ' + focusWords.slice(0, 8).join(', ');
    var students = learners.map(function (code) {
      return {
        code: code,
        learner: code,
        tier: 2,
        summary: completedSteps + '/' + steps.length + ' steps (' + Math.max(1, Math.round(totalSec / 60)) + ' min)',
        focus: focusNote,
        measure: measure
      };
    });
    var sessions = learners.map(function (code, idx) {
      return {
        sessionId: id + '-s' + (idx + 1),
        learner: code,
        title: title,
        completedSteps: completedSteps,
        totalSteps: steps.length,
        durationSec: Math.max(1, totalSec),
        focusWords: focusWords
      };
    });
    return {
      kind: 'rti-triage-handoff',
      id: id,
      createdAt: new Date().toISOString(),
      source: 'lesson-block',
      title: title,
      notes: focusNote,
      triage: {
        summary: { totalStudents: students.length, tier1: 0, tier2: students.length, tier3: 0 },
        students: students,
        suggestedGroups: [
          { id: id + '-grp', name: title, members: learners.slice(), focus: focusNote, measure: measure }
        ]
      },
      sessions: sessions
    };
  }

  var api = {
    PLAN_KIND: PLAN_KIND,
    FIRMUP_BUNDLE_KIND: FIRMUP_BUNDLE_KIND,
    STUDIO_CATALOG: STUDIO_CATALOG,
    PRESETS: PRESETS,
    parseLearnerCodes: parseLearnerCodes,
    extractCodeNamesFromRoster: extractCodeNamesFromRoster,
    parseFocusWords: parseFocusWords,
    parseFocusProblems: parseFocusProblems,
    parseIncomingBlockHash: parseIncomingBlockHash,
    resolveStudioHref: resolveStudioHref,
    findUnknownStudioKeys: findUnknownStudioKeys,
    parseStepLines: parseStepLines,
    formatStepLines: formatStepLines,
    buildPlanObject: buildPlanObject,
    parsePlanFile: parsePlanFile,
    scanLocalFirmUpQueues: scanLocalFirmUpQueues,
    buildFirmUpClipboardHtml: buildFirmUpClipboardHtml,
    exportAllFirmUpQueues: exportAllFirmUpQueues,
    importAllFirmUpQueues: importAllFirmUpQueues,
    buildBlockLogCsv: buildBlockLogCsv,
    buildRtiHandoffPayload: buildRtiHandoffPayload,
    buildSubPlanHtml: buildSubPlanHtml,
    buildSubPlanDocx: buildSubPlanDocx,
    buildBlockReceiptHtml: buildBlockReceiptHtml,
    buildBlockReceiptDocx: buildBlockReceiptDocx,
    buildBlockSummaryText: buildBlockSummaryText,
    buildBlockFamilyNoteHtml: buildBlockFamilyNoteHtml,
    buildBlockEvidenceZip: buildBlockEvidenceZip,
    buildExitTicketDraft: buildExitTicketDraft,
    buildExitTicketHref: buildExitTicketHref,
    buildStudioDirectoryHtml: buildStudioDirectoryHtml,
    playSoftChime: playSoftChime,
    mount: mount
  };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else {
    root.AlloPacketLessonBlock = api;
    if (typeof document !== 'undefined') mount(document, root);
  }
})(typeof window !== 'undefined' ? window : globalThis);
