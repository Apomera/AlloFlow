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

// The main AlloFlow sites do not host the generated math-studio/ folder (only a packaged Packets site does),
// so there the "Open" buttons would 404: hide them and make the download the main way in.
(function () {
  'use strict';
  if (typeof document === 'undefined' || typeof window === 'undefined') return;

  function ensureSrStatus() {
    var node = document.getElementById('packets-sr-status') || document.getElementById('ms-sr-status');
    if (!node && document.body) {
      node = document.createElement('div');
      node.id = 'packets-sr-status';
      node.className = 'sr-only';
      node.setAttribute('role', 'status');
      node.setAttribute('aria-live', 'polite');
      node.setAttribute('aria-atomic', 'true');
      document.body.appendChild(node);
    } else if (node) {
      if (!node.getAttribute('role')) node.setAttribute('role', 'status');
      if (!node.getAttribute('aria-live')) node.setAttribute('aria-live', 'polite');
      if (!node.getAttribute('aria-atomic')) node.setAttribute('aria-atomic', 'true');
    }
    return node;
  }

  function announce(msg) {
    var node = ensureSrStatus();
    if (node) node.textContent = String(msg == null ? '' : msg);
  }

  function prefersReducedMotion() {
    try {
      return !!(window && typeof window.matchMedia === 'function'
        && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (_) {
      return false;
    }
  }

  function scrollIntoViewRespectingMotion(node, opts) {
    if (!node || typeof node.scrollIntoView !== 'function') return;
    var behavior = prefersReducedMotion() ? 'auto' : ((opts && opts.behavior) || 'smooth');
    var block = (opts && opts.block) || 'nearest';
    try { node.scrollIntoView({ behavior: behavior, block: block }); }
    catch (_) { try { node.scrollIntoView(); } catch (__) {} }
  }

  function isEditableTarget(target) {
    if (!target) return false;
    var tag = target.tagName ? String(target.tagName).toUpperCase() : '';
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || !!target.isContentEditable;
  }

  function wireRovingNav(container, selector) {
    if (!container || container.getAttribute('data-roving-wired') === '1') return;
    container.setAttribute('data-roving-wired', '1');
    container.addEventListener('keydown', function (ev) {
      if (!ev || ev.ctrlKey || ev.metaKey || ev.altKey || ev.isComposing || ev.keyCode === 229) return;
      var k = ev.key;
      if (k !== 'ArrowRight' && k !== 'ArrowLeft' && k !== 'Home' && k !== 'End') return;
      var items = Array.prototype.slice.call(container.querySelectorAll(selector)).filter(function (n) {
        return !n.hidden && !n.disabled && !(n.closest && n.closest('[hidden]'));
      });
      if (items.length < 2) return;
      var idx = items.indexOf(document.activeElement);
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

  function isCvdActive() {
    return !!(document.documentElement && document.documentElement.getAttribute('data-cvd-palette') === 'okabe-ito');
  }

  function applyCvdPalette(on) {
    var active = !!on;
    if (document.documentElement) {
      if (active) document.documentElement.setAttribute('data-cvd-palette', 'okabe-ito');
      else document.documentElement.removeAttribute('data-cvd-palette');
    }
    Array.prototype.forEach.call(document.querySelectorAll('[data-cvd-toggle="1"]'), function (btn) {
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      btn.textContent = active ? 'Colorblind palette: On' : 'Colorblind palette';
    });
  }

  function toggleCvdPalette() {
    var next = !isCvdActive();
    applyCvdPalette(next);
    announce(next ? 'Okabe-Ito colorblind palette turned on.' : 'Okabe-Ito colorblind palette turned off.');
  }

  function mountCvdToggle() {
    var existing = document.getElementById('ms-cvd-toggle') || document.querySelector('[data-cvd-toggle="1"]');
    if (existing) {
      applyCvdPalette(isCvdActive());
      return existing;
    }
    var active = isCvdActive();
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'ms-cvd-toggle';
    btn.className = 'btn btn-text btn-small';
    btn.setAttribute('data-cvd-toggle', '1');
    btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    btn.textContent = active ? 'Colorblind palette: On' : 'Colorblind palette';
    btn.addEventListener('click', toggleCvdPalette);
    var host = document.querySelector('[data-math-studio-download] .actions')
      || document.querySelector('main .actions')
      || document.querySelector('main .wrap')
      || document.body;
    if (host) host.appendChild(btn);
    return btn;
  }

  function applyStudioCues() {
    Array.prototype.forEach.call(document.querySelectorAll('main .strand'), function (sec, idx) {
      var cue = sec.classList.contains('research-limits') ? 'studio-limits' : (idx === 0 ? 'studio-launch' : 'studio-inside');
      sec.setAttribute('data-cvd-cue', cue);
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-math-studio-hosted] a.btn'), function (a) {
      a.setAttribute('data-cvd-cue', a.classList.contains('btn-primary') ? 'workspace-primary' : 'workspace-link');
    });
    var dlLink = document.querySelector('[data-math-studio-download-link]');
    if (dlLink) dlLink.setAttribute('data-cvd-cue', 'offline-download');
    Array.prototype.forEach.call(document.querySelectorAll('main .wrap > p.actions a.btn'), function (a) {
      a.setAttribute('data-cvd-cue', 'studio-tool');
    });
  }

  function tagRibbonCues(ribbon) {
    if (!ribbon) return;
    ribbon.setAttribute('data-cvd-cue', 'learners-ribbon');
    Array.prototype.forEach.call(ribbon.querySelectorAll('[data-learner-chip]'), function (chip) {
      chip.setAttribute('data-cvd-cue', 'learner-chip');
    });
  }

  function mountMathStudioLearners() {
    var h = window.AlloStudioHelpers || window.AlloPacketStudioHelpers;
    if (h && typeof h.mountLearnersRibbon === 'function') {
      h.mountLearnersRibbon(document, { id: 'math-studio-learners-ribbon', label: 'Small-group learners' });
      var helperRibbon = document.getElementById('math-studio-learners-ribbon');
      if (helperRibbon) {
        tagRibbonCues(helperRibbon);
        announce('Loaded small-group learners ribbon.');
      }
      return;
    }
    var rawHash = String((window.location && window.location.hash) || '').replace(/^#/, '');
    var m = /(?:^|&)learners=([^&]+)/i.exec(rawHash);
    var existing = document.getElementById('math-studio-learners-ribbon');
    if (!m) { if (existing && existing.parentNode) existing.parentNode.removeChild(existing); return; }
    var decoded = m[1];
    try { decoded = decodeURIComponent(m[1].replace(/\+/g, ' ')); } catch (_) {}
    var seen = Object.create(null);
    var codes = decoded.split(/[\n,;|]+/).map(function (s) { return String(s || '').replace(/\s+/g, ' ').trim().slice(0, 40); }).filter(function (c) {
      if (!c) return false;
      var k = c.toLowerCase();
      if (seen[k]) return false;
      seen[k] = true;
      return true;
    }).slice(0, 40);
    if (!codes.length) { if (existing && existing.parentNode) existing.parentNode.removeChild(existing); return; }
    if (!existing) {
      existing = document.createElement('section');
      existing.id = 'math-studio-learners-ribbon';
      existing.className = 'note learners-ribbon no-print';
      existing.setAttribute('data-learners-ribbon', '1');
      existing.setAttribute('aria-label', 'Small-group learners');
      var anchor = document.querySelector('main h1, #main h1');
      if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(existing, anchor.nextSibling);
    }
    existing.textContent = '';
    var lbl = document.createElement('strong');
    lbl.textContent = 'Small-group learners (' + codes.length + '): ';
    existing.appendChild(lbl);
    codes.forEach(function (c, i) {
      if (i > 0) existing.appendChild(document.createTextNode(' '));
      var chip = document.createElement('span');
      chip.className = 'pill';
      chip.setAttribute('data-learner-chip', c);
      chip.textContent = c;
      existing.appendChild(chip);
    });
    var clearBtn = document.createElement('button');
    clearBtn.type = 'button';
    clearBtn.className = 'btn btn-text btn-small';
    clearBtn.setAttribute('data-learners-dismiss', '1');
    clearBtn.textContent = 'Clear group';
    clearBtn.addEventListener('click', function () {
      if (existing.parentNode) existing.parentNode.removeChild(existing);
      announce('Cleared small-group learners ribbon.');
    });
    existing.appendChild(document.createTextNode(' '));
    existing.appendChild(clearBtn);
    tagRibbonCues(existing);
    announce('Showing ' + codes.length + ' small-group ' + (codes.length === 1 ? 'learner' : 'learners') + '.');
  }

  function scrollHashTarget() {
    var raw = String((window.location && window.location.hash) || '').replace(/^#/, '');
    if (!raw || raw.indexOf('=') >= 0) return;
    var target = null;
    try { target = document.getElementById(decodeURIComponent(raw)); } catch (_) {}
    if (target) scrollIntoViewRespectingMotion(target, { block: 'start' });
  }

  ensureSrStatus();
  mountCvdToggle();
  applyStudioCues();
  mountMathStudioLearners();
  scrollHashTarget();
  window.addEventListener('hashchange', function () {
    mountMathStudioLearners();
    scrollHashTarget();
  });

  Array.prototype.forEach.call(document.querySelectorAll('[data-math-studio-hosted] .actions, [data-math-studio-download] .actions, main .wrap > p.actions'), function (bar) {
    wireRovingNav(bar, 'a, button');
  });

  if (document.documentElement && document.documentElement.getAttribute('data-math-studio-keys-wired') !== '1') {
    document.documentElement.setAttribute('data-math-studio-keys-wired', '1');
    document.addEventListener('keydown', function (ev) {
      if (!ev || ev.defaultPrevented || ev.repeat || ev.isComposing || ev.keyCode === 229 || ev.ctrlKey || ev.metaKey || ev.altKey) return;
      if (ev.key === 'Escape') {
        var ribbon = document.getElementById('math-studio-learners-ribbon');
        if (ribbon && ribbon.parentNode) {
          ev.preventDefault();
          var dismiss = ribbon.querySelector('[data-learners-dismiss="1"]');
          if (dismiss) dismiss.click();
          else {
            ribbon.parentNode.removeChild(ribbon);
            announce('Cleared small-group learners ribbon.');
          }
          return;
        }
        var openDetails = document.querySelectorAll('details[open]');
        if (openDetails && openDetails.length) {
          var lastDet = openDetails[openDetails.length - 1];
          ev.preventDefault();
          lastDet.open = false;
          var sum = lastDet.querySelector('summary');
          if (sum) {
            scrollIntoViewRespectingMotion(sum, { block: 'nearest' });
            try { sum.focus(); } catch (_) {}
          }
          announce('Closed details panel.');
        }
        return;
      }
      if (!isEditableTarget(ev.target) && String(ev.key || '').toLowerCase() === 'c') {
        ev.preventDefault();
        toggleCvdPalette();
      }
    });
  }

  var MAIN_SITES = /^(?:apomera\.github\.io|(?:www\.)?alloflow\.dev|alloflow-cdn\.pages\.dev)$/;
  if (!MAIN_SITES.test(location.hostname)) return;
  var hosted = document.querySelector('[data-math-studio-hosted]');
  var link = document.querySelector('[data-math-studio-download-link]');
  if (!hosted || !link) return;
  var lead = document.querySelector('[data-math-studio-offline-lead]');
  hosted.hidden = true;
  if (lead) lead.hidden = true;
  link.classList.add('btn-primary');
  link.setAttribute('data-cvd-cue', 'offline-download-primary');
})();
