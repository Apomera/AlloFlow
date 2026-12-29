// Hosted live Math Intervention Studio launcher + deep-link handoff from Results (#from=results, #skill=, #learners=).
// Keeps live math-studio/Start.html and math-studio/Worksheets.html workspaces open on hosted sites, with the ZIP
// download kept as an optional offline button. Zero AI, zero network requests, zero storage.
(function (root) {
  'use strict';

  var CORE_SKILLS = {
    parts: 'Split a set',
    ten: 'Complete a ten',
    teen: 'Build teen numbers',
    bridge: 'Make ten to add',
    back: 'Subtract through ten',
    trade: 'Regroup ten ones',
    groups: 'Count equal groups',
    share: 'Share equally',
    half: 'Find half of a set',
    tenths: 'Connect tenths to percent',
    story: 'Find the change',
    box: 'Solve for a missing part',
    line: 'Count on a number line',
    columns: 'Add tens and ones',
    unbundle: 'Exchange a ten to subtract',
    quarters: 'Find one quarter',
    fraction: 'Find several equal parts',
    factor: 'Find a missing factor',
  };

  var WORKSHEET_SKILLS = {
    makeWhole: { title: 'Complete a whole', coreId: 'fraction' },
    equivalent: { title: 'Make equivalent fractions', coreId: 'fraction' },
    compareHalf: { title: 'Compare with one half', coreId: 'half' },
    equivalentScale: { title: 'Equivalent fractions (×3, ×4 & simplify)', coreId: 'fraction' },
    mixedImproper: { title: 'Mixed numbers & improper fractions', coreId: 'fraction' },
    fractionOps: { title: 'Multiply & divide fractions', coreId: 'fraction' },
    columnSubtract: { title: 'Subtract tens and ones · no trade', coreId: 'columns' },
    regroupAdd: { title: 'Add two-digit numbers · regroup', coreId: 'trade' },
    regroupSubtract: { title: 'Subtract two-digit numbers · trade', coreId: 'unbundle' },
    doubles: { title: 'Add doubles', coreId: 'bridge' },
    nearDoubles: { title: 'Add near doubles', coreId: 'bridge' },
    startMinus: { title: 'Find the starting amount (subtraction)', coreId: 'story' },
    missingTake: { title: 'Find the amount taken away', coreId: 'story' },
    startDivide: { title: 'Find the total in equal groups', coreId: 'groups' },
    missingGroups: { title: 'Find the number of equal groups', coreId: 'share' },
    wideAdd: { title: 'Add 3- and 4-digit numbers · no regrouping', coreId: 'columns' },
    carryPlaces: { title: 'Add 3- and 4-digit numbers · regroup', coreId: 'trade' },
    wideSubtract: { title: 'Subtract 3- and 4-digit numbers · no trade', coreId: 'unbundle' },
    tradePlaces: { title: 'Subtract 3- and 4-digit numbers · trade', coreId: 'unbundle' },
    crossZeros: { title: 'Subtract across zeros', coreId: 'unbundle' },
    fiveGroups: { title: 'Multiply from five groups', coreId: 'groups' },
    splitTimes: { title: 'Multiply by tens and ones (area model)', coreId: 'groups' },
    areaTwoDigit: { title: '2-digit × 2-digit area-model multiplication', coreId: 'groups' },
    shareTens: { title: 'Divide by place · no trade', coreId: 'share' },
    shareTrade: { title: 'Divide by place · trade tens', coreId: 'share' },
    shareRemainders: { title: 'Divide with remainders', coreId: 'share' },
    shareThreeDigit: { title: '3-digit ÷ 1-digit by place', coreId: 'share' },
    decimalAdd: { title: 'Add decimals (tenths & hundredths)', coreId: 'tenths' },
    decimalSubtract: { title: 'Subtract decimals (tenths & hundredths)', coreId: 'tenths' },
    signedOps: { title: 'Signed integer operations on the number line', coreId: 'line' },
    ratioRate: { title: 'Ratios & unit rates', coreId: 'groups' },
    linearEq: { title: '1-step & 2-step linear equations', coreId: 'box' },
  };

  var TOPIC_ALIASES = {
    fractions: 'equivalent',
    fraction_bars: 'equivalent',
    strips: 'equivalent',
    place_value: 'unbundle',
    placevalue: 'unbundle',
    regroup: 'unbundle',
    regrouping: 'unbundle',
    digit_columns: 'crossZeros',
    columns_wide: 'wideAdd',
    area_model: 'splitTimes',
    multiplication: 'splitTimes',
    equal_groups: 'shareTrade',
    division: 'shareTrade',
    remainders: 'shareRemainders',
    number_line: 'line',
    integers: 'signedOps',
    signed: 'signedOps',
    decimals: 'decimalAdd',
    decimal: 'decimalAdd',
    ratios: 'ratioRate',
    ratio: 'ratioRate',
    word_problems: 'story',
    word_problem: 'story',
    equations: 'linearEq',
    balance_scale: 'linearEq',
    algebra: 'linearEq',
    math_facts: 'bridge',
    ten_frame: 'bridge',
  };

  var SECONDARY_BRIDGES = {
    signedOps: { strand: 'rational', unit: 'ms_rat_u1', title: 'Signed Integer Sums & Differences on an Open Number Line' },
    shareRemainders: { strand: 'rational', unit: 'ms_rat_u2', title: 'Integer Multiplication & Division Sign Rules' },
    shareThreeDigit: { strand: 'rational', unit: 'ms_rat_u2', title: 'Integer Multiplication & Division Sign Rules' },
    tenths: { strand: 'rational', unit: 'ms_rat_u3', title: 'Fraction, Decimal & Percent Equivalence Table' },
    equivalentScale: { strand: 'rational', unit: 'ms_rat_u3', title: 'Fraction, Decimal & Percent Equivalence Table' },
    mixedImproper: { strand: 'rational', unit: 'ms_rat_u4', title: 'Adding & Subtracting Unlike & Mixed Rational Numbers' },
    decimalAdd: { strand: 'rational', unit: 'ms_rat_u4', title: 'Adding & Subtracting Unlike & Mixed Rational Numbers' },
    decimalSubtract: { strand: 'rational', unit: 'ms_rat_u4', title: 'Adding & Subtracting Unlike & Mixed Rational Numbers' },
    fractionOps: { strand: 'rational', unit: 'ms_rat_u5', title: 'Multiplying & Dividing Signed Fractions & Decimals' },
    ratioRate: { strand: 'algebra', unit: 'ms_alg_u1', title: 'Unit Rates & Interactive Ratio Table / Double Number Line' },
    areaTwoDigit: { strand: 'algebra', unit: 'ms_alg_u4', title: 'Distributive Property with Interactive Area-Model Box' },
    linearEq: { strand: 'algebra', unit: 'ms_alg_u5', title: 'Line-by-Line 1- & 2-Step Equation Solver' },
    box: { strand: 'algebra', unit: 'ms_alg_u5', title: 'Line-by-Line 1- & 2-Step Equation Solver' },
    factor: { strand: 'algebra', unit: 'ms_alg_u5', title: 'Line-by-Line 1- & 2-Step Equation Solver' },
  };

  var LIVE_TEACH_STUDIOS = [
    { id: 'coord', title: 'Coordinate Plane, Slope & Linear Functions Studio', href: 'packets-coord-teach.html', strands: ['Algebra', 'Pre-algebra', 'Ratios and proportions'] },
    { id: 'ratio', title: 'Ratios, Unit Rates & Double Number Line Studio', href: 'packets-ratio-teach.html', strands: ['Ratios and proportions', 'Decimals and percents'] },
    { id: 'geom', title: 'Geometry — Angles, Area, Volume & Pythagorean Studio', href: 'packets-geom-teach.html', strands: ['Geometry', 'Measurement'] },
    { id: 'data', title: 'Data, Statistics & Probability Studio', href: 'packets-data-teach.html', strands: ['Data and statistics', 'Probability', 'Decimals and percents'] },
    { id: 'balance', title: 'Balance-Scale Equations Studio', href: 'packets-balance-teach.html', strands: ['Pre-algebra'] },
    { id: 'number_line', title: 'Open Number Lines & Signed Integers Studio', href: 'packets-number-line-teach.html', strands: ['Number sense'] },
    { id: 'fraction', title: 'Fraction Comparison & Operations Studio', href: 'packets-fraction-teach.html', strands: ['Fractions'] },
    { id: 'area_model', title: 'Multiplication Area Models Studio', href: 'packets-area-model-teach.html', strands: ['Multiplication'] },
    { id: 'place_value', title: 'Place Value & Regrouping Studio', href: 'packets-place-value-teach.html', strands: ['Place value'] },
    { id: 'time', title: 'Clocks & Elapsed Time Studio', href: 'packets-time-teach.html', strands: ['Measurement'] },
    { id: 'word_problem', title: 'Word-Problem & Ratio Schemas Studio', href: 'packets-word-problem-teach.html', strands: ['Word problems', 'Ratios and proportions'] },
    { id: 'math_facts', title: 'Math Facts Direct Instruction Studio', href: 'packets-math-teach.html', strands: ['Addition', 'Subtraction', 'Multiplication', 'Division'] },
  ];

  var HS_SECONDARY_BRIDGES = [
    { id: 'ms_rat_u9', strand: 'rational', title: 'Exponents & Scientific Notation', href: 'packets-math-secondary.html#strand=rational&unit=ms_rat_u9' },
    { id: 'ms_rat_u10', strand: 'rational', title: 'Radicals & Rational Exponents', href: 'packets-math-secondary.html#strand=rational&unit=ms_rat_u10' },
    { id: 'ms_rat_u11', strand: 'rational', title: 'Exponentials, Logarithms & Growth/Decay (Alg 2)', href: 'packets-math-secondary.html#strand=rational&unit=ms_rat_u11' },
    { id: 'ms_alg_u9', strand: 'algebra', title: 'Systems of Linear Equations', href: 'packets-math-secondary.html#strand=algebra&unit=ms_alg_u9', studioHref: 'packets-coord-teach.html' },
    { id: 'ms_alg_u10', strand: 'algebra', title: 'Quadratics, Factoring & Function Notation f(x)', href: 'packets-math-secondary.html#strand=algebra&unit=ms_alg_u10' },
    { id: 'ms_alg_u11', strand: 'algebra', title: 'Polynomials, Rational Expressions & Domain (Alg 2)', href: 'packets-math-secondary.html#strand=algebra&unit=ms_alg_u11' },
    { id: 'ms_geo_u9', strand: 'geometry', title: 'Similarity & Right-Triangle Trigonometry', href: 'packets-math-secondary.html#strand=geometry&unit=ms_geo_u9', studioHref: 'packets-geom-teach.html' },
    { id: 'ms_geo_u10', strand: 'geometry', title: 'Circles, 3D Volume & Two-Way / Spread Data', href: 'packets-math-secondary.html#strand=geometry&unit=ms_geo_u10', studioHref: 'packets-geom-teach.html' },
    { id: 'ms_geo_u11', strand: 'geometry', title: 'Normal Distribution, Z-Scores & Conditional Probability (Stats)', href: 'packets-math-secondary.html#strand=geometry&unit=ms_geo_u11', studioHref: 'packets-data-teach.html' },
  ];

  var STRANDS = [
    'Number sense',
    'Place value',
    'Addition',
    'Subtraction',
    'Multiplication',
    'Division',
    'Fractions',
    'Decimals and percents',
    'Word problems',
    'Ratios and proportions',
    'Pre-algebra',
  ];

  var SKILL_META = {
    parts: { strand: 'Number sense', focus: 'Decompose a quantity into two parts using counters and ten-frames.', keywords: 'decompose part whole split counters ten-frame subtraction' },
    ten: { strand: 'Number sense', focus: 'Find the missing partner to complete a full ten-frame.', keywords: 'make ten friends of ten missing addend ten-frame' },
    teen: { strand: 'Place value', focus: 'Build numbers 11 to 19 as one full ten plus extra ones.', keywords: 'teen numbers ten and ones place value bundle' },
    bridge: { strand: 'Addition', focus: 'Decompose an addend to make ten first, then add the rest.', keywords: 'make ten bridge addition facts ten-frame fluency' },
    back: { strand: 'Subtraction', focus: 'Subtract down to ten first, then take away the remaining part.', keywords: 'subtract through ten back ten-frame subtraction facts' },
    trade: { strand: 'Place value', focus: 'Bundle ten loose ones into one ten rod when adding.', keywords: 'regroup carry ones to ten place value blocks diag_regroup_carry' },
    groups: { strand: 'Multiplication', focus: 'Build equal rows and arrays to find a product.', keywords: 'arrays equal groups multiplication facts repeated addition' },
    share: { strand: 'Division', focus: 'Deal counters equally into groups to find each share.', keywords: 'equal sharing division partition groups' },
    half: { strand: 'Fractions', focus: 'Partition a set into two equal groups to find one half.', keywords: 'one half 1/2 partition equal parts fraction' },
    tenths: { strand: 'Decimals and percents', focus: 'Link tenths on a hundredths grid to decimal and percent notation.', keywords: 'tenths hundredths decimal percent equivalence 0.1' },
    story: { strand: 'Word problems', focus: 'Represent start, change, and end quantities with a bar model.', keywords: 'change unknown bar model tape diagram word problem schema' },
    box: { strand: 'Pre-algebra', focus: 'Find a hidden part using inverse addition and subtraction.', keywords: 'missing part unknown box equation inverse diag_eq_inverse' },
    line: { strand: 'Number sense', focus: 'Count forward by equal hops on an open number line.', keywords: 'number line counting on hops jumps addition' },
    columns: { strand: 'Place value', focus: 'Add tens with tens and ones with ones without regrouping.', keywords: 'two-digit addition place value columns tens ones' },
    unbundle: { strand: 'Subtraction', focus: 'Exchange one ten rod for ten ones before subtracting.', keywords: 'borrow regroup unbundle trade subtraction diag_regroup_borrow' },
    quarters: { strand: 'Fractions', focus: 'Split a set into four equal shares to find one fourth.', keywords: 'one quarter fourth 1/4 equal groups fraction' },
    fraction: { strand: 'Fractions', focus: 'Find multiple equal parts of a set (such as 2/4 or 3/4).', keywords: 'non-unit fraction fourths equal parts numerator denominator' },
    factor: { strand: 'Pre-algebra', focus: 'Solve for a missing factor using equal rows and inverse division.', keywords: 'missing factor multiplication division inverse algebra diag_eq_inverse' },
    makeWhole: { strand: 'Fractions', focus: 'Find the missing unit fractions needed to complete 1 whole strip.', keywords: 'fraction strips complete whole denominator diag_frac_add_den' },
    equivalent: { strand: 'Fractions', focus: 'Split fraction strip parts in two to build equivalent fractions.', keywords: 'equivalent fractions double numerator denominator fraction strips' },
    compareHalf: { strand: 'Fractions', focus: 'Compare fractions to the 1/2 benchmark using equal-length strips.', keywords: 'compare benchmark half less greater equal inequality fraction' },
    regroupAdd: { strand: 'Addition', focus: 'Add two-digit numbers when ones sum to ten or more.', keywords: 'two-digit addition regroup carry ten diag_regroup_carry' },
    columnSubtract: { strand: 'Subtraction', focus: 'Subtract two-digit numbers by place without trading.', keywords: 'two-digit subtraction columns tens ones no trade' },
    regroupSubtract: { strand: 'Subtraction', focus: 'Open a ten to subtract two-digit numbers with regrouping.', keywords: 'two-digit subtraction borrow regroup trade diag_regroup_borrow' },
    doubles: { strand: 'Addition', focus: 'Match two equal rows of counters to build rapid doubles facts.', keywords: 'doubles addition facts counters fluency' },
    nearDoubles: { strand: 'Addition', focus: 'Use a known double plus one more to add consecutive numbers.', keywords: 'near doubles doubles plus one addition strategy' },
    startMinus: { strand: 'Word problems', focus: 'Rebuild the starting whole when amount taken and left are known.', keywords: 'start unknown subtraction word problem schema bar model' },
    missingTake: { strand: 'Word problems', focus: 'Find the missing amount taken away from a known start and remainder.', keywords: 'change unknown subtraction take away word problem' },
    startDivide: { strand: 'Word problems', focus: 'Find the total before sharing when group count and share are given.', keywords: 'total unknown division multiplication word problem equal groups' },
    missingGroups: { strand: 'Word problems', focus: 'Determine how many equal groups fit into a known total.', keywords: 'measurement division number of groups word problem' },
    wideAdd: { strand: 'Place value', focus: 'Add 3- and 4-digit numbers aligned by place without regrouping.', keywords: 'hundreds thousands multi-digit addition place value' },
    carryPlaces: { strand: 'Place value', focus: 'Regroup across tens, hundreds, and thousands in multi-digit addition.', keywords: 'multi-digit carry regroup hundreds thousands diag_regroup_carry' },
    wideSubtract: { strand: 'Place value', focus: 'Subtract 3- and 4-digit numbers place by place without trading.', keywords: 'multi-digit subtraction hundreds thousands place value' },
    tradePlaces: { strand: 'Place value', focus: 'Trade across hundreds and tens in 3- and 4-digit subtraction.', keywords: 'multi-digit borrow trade hundreds thousands diag_regroup_borrow' },
    crossZeros: { strand: 'Place value', focus: 'Regroup across internal zeros (such as 4,003 − 1,578) step by step.', keywords: 'subtract across zeros regroup zero borrow diag_regroup_borrow' },
    fiveGroups: { strand: 'Multiplication', focus: 'Decompose multiplication facts from a 5-groups anchor.', keywords: 'five groups benchmark distributive multiplication area model' },
    splitTimes: { strand: 'Multiplication', focus: 'Split a two-digit factor into tens and ones on an area model.', keywords: 'partial products area model distributive multiplication diag_area_partial' },
    shareTens: { strand: 'Division', focus: 'Divide tens and ones by place when tens share evenly.', keywords: 'place value division tens ones no trade' },
    shareTrade: { strand: 'Division', focus: 'Trade leftover tens into ones during two-digit division.', keywords: 'place value division trade regroup leftover tens' },
    equivalentScale: { strand: 'Fractions', focus: 'Scale fractions by ×3 or ×4 and simplify using common factors.', keywords: 'simplify reduce scale equivalent fractions diag_frac_add_den' },
    mixedImproper: { strand: 'Fractions', focus: 'Convert between improper fractions and mixed numbers by grouping wholes.', keywords: 'mixed number improper fraction convert whole parts diag_frac_add_den' },
    fractionOps: { strand: 'Fractions', focus: 'Multiply fractions part-of-a-part and divide by unit-sized shares.', keywords: 'multiply divide fractions reciprocal unit fraction diag_frac_add_den' },
    areaTwoDigit: { strand: 'Multiplication', focus: 'Use a 4-box area model for 2-digit × 2-digit partial products.', keywords: 'two-digit multiplication area model partial products distributive diag_area_partial' },
    shareRemainders: { strand: 'Division', focus: 'Share equally into groups and interpret the leftover remainder.', keywords: 'division remainders leftover interpret diag_remainder_drop' },
    shareThreeDigit: { strand: 'Division', focus: 'Divide 3-digit numbers by 1-digit divisors using place-value chunks.', keywords: 'three-digit long division partial quotients diag_remainder_drop' },
    decimalAdd: { strand: 'Decimals and percents', focus: 'Align decimal points to add tenths and hundredths accurately.', keywords: 'add decimals tenths hundredths place value diag_decimal_place' },
    decimalSubtract: { strand: 'Decimals and percents', focus: 'Align decimal points and regroup to subtract tenths and hundredths.', keywords: 'subtract decimals tenths hundredths regroup diag_decimal_place' },
    signedOps: { strand: 'Number sense', focus: 'Add and subtract positive and negative integers on a number line.', keywords: 'signed integers negative numbers number line zero pairs diag_sign_error' },
    ratioRate: { strand: 'Ratios and proportions', focus: 'Find unit rates and scale equivalent ratios in a ratio table.', keywords: 'ratio table unit rate proportion scale factor diag_ratio_scale' },
    linearEq: { strand: 'Pre-algebra', focus: 'Solve 1-step and 2-step linear equations with inverse operations.', keywords: 'linear equations balance scale inverse operations solve for x diag_eq_inverse' },
  };

  var SKILL_CATALOG = Object.keys(CORE_SKILLS).map(function (id) {
    var meta = SKILL_META[id] || { strand: 'Number sense', focus: '', keywords: '' };
    var sec = SECONDARY_BRIDGES[id] || null;
    return {
      id: id,
      title: CORE_SKILLS[id],
      strand: meta.strand,
      focus: meta.focus,
      keywords: meta.keywords,
      coreId: id,
      worksheetId: id,
      isCore: true,
      secondary: sec ? { strand: sec.strand, unit: sec.unit, title: sec.title, href: 'packets-math-secondary.html#strand=' + sec.strand + '&unit=' + sec.unit } : null,
    };
  }).concat(Object.keys(WORKSHEET_SKILLS).map(function (id) {
    var ws = WORKSHEET_SKILLS[id];
    var meta = SKILL_META[id] || { strand: 'Number sense', focus: '', keywords: '' };
    var sec = SECONDARY_BRIDGES[id] || null;
    return {
      id: id,
      title: ws.title,
      strand: meta.strand,
      focus: meta.focus,
      keywords: meta.keywords,
      coreId: ws.coreId || 'bridge',
      worksheetId: id,
      isCore: false,
      secondary: sec ? { strand: sec.strand, unit: sec.unit, title: sec.title, href: 'packets-math-secondary.html#strand=' + sec.strand + '&unit=' + sec.unit } : null,
    };
  }));

  function filterSkills(query, strand) {
    var wantStrand = cleanText(strand || '', 48);
    var tokens = cleanText(query || '', 120).toLowerCase().split(/\s+/).filter(Boolean);
    return SKILL_CATALOG.filter(function (item) {
      if (wantStrand && wantStrand !== 'all' && item.strand !== wantStrand) return false;
      if (!tokens.length) return true;
      var hay = (item.id + ' ' + item.title + ' ' + item.strand + ' ' + item.focus + ' ' + item.keywords + (item.secondary ? (' ' + item.secondary.title + ' secondary') : '')).toLowerCase();
      for (var i = 0; i < tokens.length; i++) {
        if (hay.indexOf(tokens[i]) < 0) return false;
      }
      return true;
    });
  }

  var finderState = { query: '', strand: 'all', students: [] };

  function secondaryHrefWithStudents(sec, students) {
    if (!sec) return '';
    var href = sec.href;
    if (Array.isArray(students) && students.length) {
      href += '&learners=' + encodeURIComponent(students.slice(0, 6).join(','));
    }
    return href;
  }

  function renderSkillFinder() {
    if (typeof document === 'undefined' || !document) return;
    var grid = document.getElementById('ms-skill-grid');
    var status = document.getElementById('ms-skill-status');
    var filters = document.getElementById('ms-strand-filters');
    if (!grid) return;

    if (filters) {
      var buttons = filters.querySelectorAll('button[data-strand]');
      for (var b = 0; b < buttons.length; b++) {
        var st = buttons[b].getAttribute('data-strand') || 'all';
        buttons[b].setAttribute('aria-pressed', st === finderState.strand ? 'true' : 'false');
      }
    }

    var matches = filterSkills(finderState.query, finderState.strand);
    if (status) {
      var label = 'Showing ' + matches.length + ' of ' + SKILL_CATALOG.length + ' Studio skills';
      if (finderState.strand !== 'all') label += ' in ' + finderState.strand;
      if (finderState.query) label += ' matching "' + finderState.query + '"';
      status.textContent = label + '.';
    }

    grid.replaceChildren();
    if (!matches.length) {
      var empty = document.createElement('div');
      empty.className = 'note';
      var p = document.createElement('p');
      p.textContent = 'No Studio skill matched that search. Try a shorter keyword such as regroup, fraction, negative, ratio, or equation.';
      empty.appendChild(p);
      var resetBtn = document.createElement('button');
      resetBtn.type = 'button';
      resetBtn.className = 'btn btn-small';
      resetBtn.textContent = 'Show all 50 skills';
      resetBtn.addEventListener('click', function () {
        finderState.query = '';
        finderState.strand = 'all';
        var inp = document.getElementById('ms-skill-search');
        if (inp) inp.value = '';
        renderSkillFinder();
      });
      empty.appendChild(resetBtn);
      grid.appendChild(empty);
      return;
    }

    var frag = document.createDocumentFragment();
    for (var i = 0; i < matches.length; i++) {
      var sk = matches[i];
      var card = document.createElement('article');
      card.className = 'door-subject';
      card.setAttribute('data-skill-card', sk.id);
      card.setAttribute('data-skill-strand', sk.strand);

      var tagRow = document.createElement('div');
      var tag = document.createElement('span');
      tag.className = 'tag';
      tag.textContent = sk.strand;
      tagRow.appendChild(tag);
      card.appendChild(tagRow);

      var h3 = document.createElement('h3');
      h3.textContent = sk.title;
      card.appendChild(h3);

      var desc = document.createElement('p');
      desc.textContent = sk.focus;
      card.appendChild(desc);

      var btns = document.createElement('div');
      btns.className = 'door-btns';

      var aStart = document.createElement('a');
      aStart.className = 'btn btn-small btn-primary';
      aStart.href = 'math-studio/Start.html#' + encodeURIComponent(sk.id);
      aStart.textContent = 'Teacher Studio';
      aStart.setAttribute('aria-label', 'Open Teacher Studio for ' + sk.title);
      btns.appendChild(aStart);

      var aWs = document.createElement('a');
      aWs.className = 'btn btn-small';
      aWs.href = 'math-studio/Worksheets.html#' + encodeURIComponent(sk.worksheetId);
      aWs.textContent = 'Worksheets';
      aWs.setAttribute('aria-label', 'Open Worksheet Planner for ' + sk.title);
      btns.appendChild(aWs);

      var aGrp = document.createElement('a');
      aGrp.className = 'btn btn-small';
      aGrp.href = 'math-studio/Groups.html#' + encodeURIComponent(sk.id);
      aGrp.textContent = 'Small Group';
      aGrp.setAttribute('aria-label', 'Open Small-Group Mode for ' + sk.title);
      btns.appendChild(aGrp);

      var aBoard = document.createElement('a');
      aBoard.className = 'btn btn-small';
      aBoard.href = 'math-studio/Board.html#' + encodeURIComponent(sk.id);
      aBoard.textContent = 'Class Board';
      aBoard.setAttribute('aria-label', 'Open Class Board for ' + sk.title);
      btns.appendChild(aBoard);

      if (sk.secondary) {
        var aSec = document.createElement('a');
        aSec.className = 'btn btn-small';
        aSec.href = secondaryHrefWithStudents(sk.secondary, finderState.students);
        aSec.textContent = 'Secondary Math';
        aSec.setAttribute('aria-label', 'Continue ' + sk.title + ' in Secondary Math');
        btns.appendChild(aSec);
      }

      card.appendChild(btns);
      frag.appendChild(card);
    }
    grid.appendChild(frag);
  }

  function mountSkillFinder() {
    if (typeof document === 'undefined' || !document) return;
    var filters = document.getElementById('ms-strand-filters');
    var search = document.getElementById('ms-skill-search');
    var grid = document.getElementById('ms-skill-grid');
    if (!grid) return;

    if (filters && filters.getAttribute('data-ms-finder-bound') !== '1') {
      filters.setAttribute('data-ms-finder-bound', '1');
      filters.replaceChildren();
      var allBtn = document.createElement('button');
      allBtn.type = 'button';
      allBtn.className = 'btn btn-small';
      allBtn.setAttribute('data-strand', 'all');
      allBtn.setAttribute('aria-pressed', 'true');
      allBtn.textContent = 'All strands (' + SKILL_CATALOG.length + ')';
      allBtn.addEventListener('click', function () {
        finderState.strand = 'all';
        renderSkillFinder();
      });
      filters.appendChild(allBtn);

      for (var i = 0; i < STRANDS.length; i++) {
        (function (strandName) {
          var count = SKILL_CATALOG.filter(function (s) { return s.strand === strandName; }).length;
          var btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'btn btn-small';
          btn.setAttribute('data-strand', strandName);
          btn.setAttribute('aria-pressed', 'false');
          btn.textContent = strandName + ' (' + count + ')';
          btn.addEventListener('click', function () {
            finderState.strand = strandName;
            renderSkillFinder();
          });
          filters.appendChild(btn);
        })(STRANDS[i]);
      }
    }

    if (search && search.getAttribute('data-ms-finder-bound') !== '1') {
      search.setAttribute('data-ms-finder-bound', '1');
      search.addEventListener('input', function () {
        finderState.query = cleanText(search.value || '', 120);
        renderSkillFinder();
      });
    }

    renderSkillFinder();
  }

  function safeDecode(raw) {
    try {
      return decodeURIComponent(String(raw || '').replace(/\+/g, ' '));
    } catch (_) {
      return String(raw || '');
    }
  }

  function cleanText(raw, maxLen) {
    return String(raw || '')
      .replace(/[\x00-\x1f\x7f\u202a-\u202e\u2066-\u2069]/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, maxLen || 120);
  }

  function resolveSkill(rawSkill) {
    var key = cleanText(rawSkill, 64);
    if (!key) return null;
    if (Object.prototype.hasOwnProperty.call(CORE_SKILLS, key)) {
      return {
        id: key,
        title: CORE_SKILLS[key],
        coreId: key,
        worksheetId: key,
        isCore: true,
      };
    }
    if (Object.prototype.hasOwnProperty.call(WORKSHEET_SKILLS, key)) {
      var ws = WORKSHEET_SKILLS[key];
      return {
        id: key,
        title: ws.title,
        coreId: ws.coreId || 'bridge',
        worksheetId: key,
        isCore: false,
      };
    }
    var lower = key.toLowerCase().replace(/[\s-]+/g, '_');
    var aliased = TOPIC_ALIASES[lower];
    if (aliased) return resolveSkill(aliased);
    // Case-insensitive match against known skill IDs
    var allIds = Object.keys(CORE_SKILLS).concat(Object.keys(WORKSHEET_SKILLS));
    for (var i = 0; i < allIds.length; i++) {
      if (allIds[i].toLowerCase() === lower.replace(/_/g, '')) return resolveSkill(allIds[i]);
    }
    return null;
  }

  function parseHash(hashStr) {
    var raw = String(hashStr || '').replace(/^#/, '').trim();
    var result = { from: '', skillRaw: '', skill: null, students: [] };
    if (!raw) return result;
    var parts = raw.split('&');
    for (var i = 0; i < parts.length; i++) {
      var seg = parts[i];
      if (!seg) continue;
      var eq = seg.indexOf('=');
      var k = eq >= 0 ? safeDecode(seg.slice(0, eq)).trim().toLowerCase() : '';
      var v = eq >= 0 ? safeDecode(seg.slice(eq + 1)) : safeDecode(seg);
      if (k === 'from') {
        result.from = cleanText(v, 32).toLowerCase();
      } else if (k === 'skill' || k === 'topic' || k === 'mat') {
        if (!result.skillRaw) {
          result.skillRaw = cleanText(v, 64);
          result.skill = resolveSkill(result.skillRaw);
        }
      } else if (k === 'learners' || k === 'students' || k === 'student') {
        var names = v.split(/[,;|]+/).map(function (s) { return cleanText(s, 48); }).filter(Boolean);
        for (var j = 0; j < names.length && result.students.length < 24; j++) {
          if (result.students.indexOf(names[j]) < 0) result.students.push(names[j]);
        }
      } else if (!k && !result.skill) {
        var maybe = resolveSkill(v);
        if (maybe) {
          result.skillRaw = cleanText(v, 64);
          result.skill = maybe;
        }
      }
    }
    return result;
  }

  function buildLinks(parsed) {
    var skill = parsed && parsed.skill;
    var sid = skill ? encodeURIComponent(skill.id) : '';
    var wid = skill ? encodeURIComponent(skill.worksheetId) : '';
    var students = Array.isArray(parsed && parsed.students) ? parsed.students.slice(0, 6) : [];
    var studentParam = students.length ? ('learners=' + encodeURIComponent(students.join(','))) : '';
    return {
      start: skill ? ('math-studio/Start.html#' + sid) : 'math-studio/Start.html',
      worksheets: skill ? ('math-studio/Worksheets.html#' + wid) : 'math-studio/Worksheets.html',
      groups: skill
        ? ('math-studio/Groups.html#' + sid + (studentParam ? ('&' + studentParam) : ''))
        : (studentParam ? ('math-studio/Groups.html#' + studentParam) : 'math-studio/Groups.html'),
      board: skill ? ('math-studio/Board.html#' + sid) : 'math-studio/Board.html',
    };
  }

  function scrubStudentsFromHash() {
    if (typeof location === 'undefined' || !location || !location.hash) return;
    if (typeof history === 'undefined' || !history || typeof history.replaceState !== 'function') return;
    var raw = String(location.hash || '').replace(/^#/, '');
    if (!raw) return;
    var kept = [];
    var changed = false;
    raw.split('&').forEach(function (seg) {
      if (!seg) return;
      var eq = seg.indexOf('=');
      var k = eq >= 0 ? safeDecode(seg.slice(0, eq)).trim().toLowerCase() : '';
      if (k === 'learners' || k === 'students' || k === 'student') {
        changed = true;
        return;
      }
      kept.push(seg);
    });
    if (!changed) return;
    try {
      var nextUrl = location.pathname + (location.search || '') + (kept.length ? ('#' + kept.join('&')) : '');
      history.replaceState(null, '', nextUrl);
    } catch (_) {}
  }

  function applyHashToPage() {
    if (typeof document === 'undefined' || !document) return;
    // Always keep hosted workspace links visible and primary on hosted sites (no 12.5 MB ZIP wall).
    var hosted = document.querySelector('[data-math-studio-hosted]');
    if (hosted) hosted.hidden = false;
    var lead = document.querySelector('[data-math-studio-offline-lead]');
    if (lead) lead.hidden = false;

    var parsed = parseHash(typeof location !== 'undefined' ? location.hash : '');
    if (parsed.students.length) scrubStudentsFromHash();
    var links = buildLinks(parsed);
    finderState.students = parsed.students.slice();
    mountSkillFinder();

    var startLink = document.querySelector('[data-math-studio-start]') || document.querySelector('a[href^="math-studio/Start.html"]');
    var wsLink = document.querySelector('[data-math-studio-worksheets]') || document.querySelector('a[href^="math-studio/Worksheets.html"]');
    var groupsLink = document.querySelector('[data-math-studio-groups]') || document.querySelector('a[href^="math-studio/Groups.html"]');
    var boardLink = document.querySelector('[data-math-studio-board]') || document.querySelector('a[href^="math-studio/Board.html"]');

    if (startLink) startLink.setAttribute('href', links.start);
    if (wsLink) wsLink.setAttribute('href', links.worksheets);
    if (groupsLink) groupsLink.setAttribute('href', links.groups);
    if (boardLink) boardLink.setAttribute('href', links.board);

    var banner = document.getElementById('math-studio-context');
    if (!banner) return;
    var active = parsed.from === 'results' || !!parsed.skill || parsed.students.length > 0;
    banner.hidden = !active;
    banner.replaceChildren();
    if (!active) return;

    var h2 = document.createElement('h2');
    h2.textContent = parsed.from === 'results'
      ? 'Follow-up from Results'
      : 'Selected Studio focus';
    banner.appendChild(h2);

    var summary = document.createElement('p');
    summary.className = 'sheet-intro';
    var pieces = [];
    if (parsed.skill) {
      pieces.push('Matched skill: ' + parsed.skill.title + '.');
    } else if (parsed.skillRaw) {
      pieces.push('Requested skill filter: ' + parsed.skillRaw + '.');
    } else {
      pieces.push('Open the Worksheet & Lesson Planner or Teacher Studio below to plan a targeted reteach.');
    }
    if (parsed.students.length) {
      var label = parsed.students.length === 1 ? 'Student' : 'Students';
      pieces.push(label + ' (' + parsed.students.length + '): ' + parsed.students.join(', ') + '.');
    }
    summary.textContent = pieces.join(' ');
    banner.appendChild(summary);

    var actions = document.createElement('p');
    actions.className = 'actions';

    var goWs = document.createElement('a');
    goWs.className = 'btn btn-primary';
    goWs.href = links.worksheets;
    goWs.textContent = parsed.skill
      ? ('Open Worksheet Planner: ' + parsed.skill.title)
      : 'Open Worksheet & Lesson Planner';
    actions.appendChild(goWs);

    var goStart = document.createElement('a');
    goStart.className = 'btn';
    goStart.href = links.start;
    goStart.textContent = parsed.skill
      ? ('Open Teacher Studio: ' + parsed.skill.title)
      : 'Open Teacher Studio';
    actions.appendChild(goStart);

    if (parsed.students.length >= 2) {
      var goGroups = document.createElement('a');
      goGroups.className = 'btn';
      goGroups.href = links.groups;
      goGroups.textContent = 'Open Small-Group Mode (' + parsed.students.length + ' students)';
      actions.appendChild(goGroups);
    }

    var clearBtn = document.createElement('button');
    clearBtn.type = 'button';
    clearBtn.className = 'btn';
    clearBtn.textContent = 'Clear filter';
    clearBtn.addEventListener('click', function () {
      try {
        if (typeof history !== 'undefined' && history.replaceState) {
          history.replaceState(null, '', location.pathname + location.search);
        } else {
          location.hash = '';
        }
      } catch (_) {}
      finderState.students = [];
      renderSkillFinder();
      banner.hidden = true;
      banner.replaceChildren();
      if (startLink) startLink.setAttribute('href', 'math-studio/Start.html');
      if (wsLink) wsLink.setAttribute('href', 'math-studio/Worksheets.html');
      if (groupsLink) groupsLink.setAttribute('href', 'math-studio/Groups.html');
      if (boardLink) boardLink.setAttribute('href', 'math-studio/Board.html');
    });
    actions.appendChild(clearBtn);
    banner.appendChild(actions);
  }

  var api = {
    parseHash: parseHash,
    resolveSkill: resolveSkill,
    buildLinks: buildLinks,
    applyHashToPage: applyHashToPage,
    filterSkills: filterSkills,
    mountSkillFinder: mountSkillFinder,
    SKILL_CATALOG: SKILL_CATALOG,
    STRANDS: STRANDS,
    SECONDARY_BRIDGES: SECONDARY_BRIDGES,
    LIVE_TEACH_STUDIOS: LIVE_TEACH_STUDIOS,
    HS_SECONDARY_BRIDGES: HS_SECONDARY_BRIDGES,
    CORE_SKILLS: CORE_SKILLS,
    WORKSHEET_SKILLS: WORKSHEET_SKILLS,
  };

  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  if (root && typeof root === 'object') {
    root.AlloMathStudioHub = api;
  }

  if (typeof document !== 'undefined' && document) {
    if (document.readyState === 'loading' && !document.getElementById('math-studio-context')) {
      document.addEventListener('DOMContentLoaded', applyHashToPage);
    } else {
      applyHashToPage();
    }
    if (typeof window !== 'undefined' && window.addEventListener) {
      window.addEventListener('hashchange', applyHashToPage);
    }
  }
})(typeof window !== 'undefined' ? window : globalThis);
