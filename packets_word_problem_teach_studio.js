// AlloFlow Packets: On-Screen Math Word-Problem Schema & Bar-Model Direct Instruction Studio (2026-12-13).
// Zero AI, zero accounts, zero external hosts (connect-src 'none').
// IES-aligned Schema-Based Instruction (Total, Compare/Difference, Change, Equal Groups) with pure-DOM SVG tape diagrams,
// Small-Group scoring (1-6 code names), delayed return after 2 problems, 2-day firm-up queue,
// standard alloflow-packet-result/1 CSV (activity: math_studio_worksheet), and zero-script printable SVG bar-model worksheet.
(function (root) {
  'use strict';
  var CORE = (root && root.AlloPacketTeachCore) || (typeof require === 'function' ? require('./packets_teach_studio_core.js') : null);
  var mathDI = (root && root.AlloPacketMathInstruction) || (typeof require === 'function' ? require('./packets_math_instruction.js') : null);

  var FIRMUP_KIND = 'alloflow-wordprob-firmup/1';
  var STORE_KEY = 'alloflow-wordprob-teach-firmup/1';
  var DEFAULT_MOVE_ON_DAYS = 2;
  var WAIT_MS = 5000;
  var MAX_PROBLEMS = 16;
  var MAX_RECHECKS = 2;
  var SVG_NS = 'http://www.w3.org/2000/svg';
  var OKABE_ITO = {
    blue: '#0072B2',
    orange: '#E69F00',
    vermillion: '#D55E00',
    green: '#009E73',
    sky: '#56B4E9',
    purple: '#CC79A7'
  };

  function isCvdActive(doc, opts) {
    if (opts && typeof opts.cvdPalette === 'boolean') return opts.cvdPalette;
    return !!(doc && doc.documentElement && doc.documentElement.getAttribute('data-cvd-palette') === 'okabe-ito');
  }

  function prefersReducedMotion(win) {
    try {
      return !!(win && typeof win.matchMedia === 'function' && win.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (_) {
      return false;
    }
  }

  function scrollIntoViewRespectingMotion(win, node, opts) {
    if (!node || typeof node.scrollIntoView !== 'function') return;
    var behavior = prefersReducedMotion(win) ? 'auto' : ((opts && opts.behavior) || 'smooth');
    var block = (opts && opts.block) || 'nearest';
    try {
      node.scrollIntoView({ behavior: behavior, block: block });
    } catch (_) {
      try { node.scrollIntoView(); } catch (__) {}
    }
  }

  var SCHEMA_INFO = {
    total: { label: 'Total (Part + Part = Whole)', cue: 'Two or more parts combine to make one total whole.' },
    compare: { label: 'Compare (Big − Small = Difference)', cue: 'Two quantities are compared side by side to find how many more or fewer.' },
    change: { label: 'Change (Start ± Change = End)', cue: 'One starting amount increases or decreases to reach an ending amount.' },
    groups: { label: 'Equal Groups (Groups × Each = Total)', cue: 'Equal-sized groups repeat to build a total, or a total splits into equal groups.' },
    mult_compare: { label: 'Multiplicative Compare (Base × Times = Scaled)', cue: 'One quantity is a number of times as many as a base amount.' },
    two_step: { label: 'Two-Step Chained Schema (Step 1 → Step 2)', cue: 'Solve the first hidden step and carry that result into the second bar model.' },
    ratio: { label: 'Ratio & Double Number Line (Scale Both Quantities)', cue: 'Align both quantities at 0 and multiply or divide BOTH number lines by the same scale factor.' }
  };

  var PRESETS = [
    {
      id: 'add_sub_schemas_g13',
      title: 'Additive Schemas · Total, Change & Compare (Grades 1–3)',
      entries: [
        { schema: 'total', story: 'Maya packed 8 red apples and 6 green apples for the class picnic. How many apples did she pack in all?', a: '8 red', b: '6 green', unknown: 'Total apples', equation: '8 + 6 = 14', answer: '14 apples' },
        { schema: 'change', story: 'There were 15 birds resting on a fence. Then 7 birds flew away. How many birds are still on the fence?', a: 'Start: 15', b: '− 7 flew away', unknown: 'Birds left', equation: '15 − 7 = 8', answer: '8 birds' },
        { schema: 'compare', story: 'Devon read 14 pages and Leo read 9 pages. How many more pages did Devon read than Leo?', a: 'Devon: 14', b: 'Leo: 9', unknown: 'Difference', equation: '14 − 9 = 5', answer: '5 more pages' },
        { schema: 'total', story: 'A basket holds 12 markers in all. Five markers are blue and the rest are yellow. How many markers are yellow?', a: '5 blue', b: '? yellow', unknown: 'Total: 12', equation: '12 − 5 = 7', answer: '7 yellow markers' }
      ]
    },
    {
      id: 'mult_groups_schemas_g35',
      title: 'Equal Groups & Multiplicative Compare (Grades 3–5)',
      entries: [
        { schema: 'groups', story: 'Coach Kim set up 4 tables with 6 science kits on each table. How many science kits are there in total?', a: '4', b: '6 kits', unknown: 'Total kits', equation: '4 × 6 = 24', answer: '24 science kits' },
        { schema: 'groups', story: 'A baker placed 5 boxes of muffins on the counter. Each box holds 8 muffins. How many muffins are on the counter?', a: '5', b: '8 muffins', unknown: 'Total muffins', equation: '5 × 8 = 40', answer: '40 muffins' },
        { schema: 'compare', story: 'A maple tree is 32 feet tall and a pine sapling is 18 feet tall. How much taller is the maple tree?', a: 'Maple: 32 ft', b: 'Pine: 18 ft', unknown: 'Difference', equation: '32 − 18 = 14', answer: '14 feet taller' },
        { schema: 'change', story: 'The school library had 46 graphic novels. After a book fair, they added 19 more. How many graphic novels do they have now?', a: 'Start: 46', b: '+ 19 added', unknown: 'New total', equation: '46 + 19 = 65', answer: '65 graphic novels' }
      ]
    },
    {
      id: 'mixed_review_g46',
      title: 'Mixed Multi-Schema Reasoning (Grades 4–6)',
      entries: [
        { schema: 'groups', story: 'Six teams each collected 15 cans for the food drive. How many cans did the teams collect altogether?', a: '6', b: '15 cans', unknown: 'Total cans', equation: '6 × 15 = 90', answer: '90 cans' },
        { schema: 'compare', story: 'Team North scored 84 points and Team South scored 67 points. By how many points did Team North win?', a: 'North: 84', b: 'South: 67', unknown: 'Difference', equation: '84 − 67 = 17', answer: '17 points' },
        { schema: 'total', story: 'Two garden beds hold 125 tulips in all. Bed A has 78 tulips. How many tulips are in Bed B?', a: 'Bed A: 78', b: 'Bed B: ?', unknown: 'Total: 125', equation: '125 − 78 = 47', answer: '47 tulips' },
        { schema: 'change', story: 'A water tank held 240 liters in the morning. After watering the field, 85 liters were used. How many liters remain?', a: 'Start: 240 L', b: '− 85 L used', unknown: 'Remaining L', equation: '240 − 85 = 155', answer: '155 liters' }
      ]
    }
  ];

  var EXTENDED_PRESETS = [
    {
      id: 'keyword_traps_unknowns',
      title: 'Extended: Start-Unknown & Keyword-Trap Schemas',
      entries: [
        { schema: 'change', unknownSlot: 'start', story: 'Some clay blocks sat on the art table. Students used 6 blocks and 14 blocks were left. How many blocks were there at the start?', a: 'Start: ?', b: '− 6 used', unknown: 'End: 14', equation: '? − 6 = 14 → 14 + 6 = 20', answer: '20 blocks' },
        { schema: 'compare', unknownSlot: 'big', story: 'Maya has 12 stickers. Maya has 5 fewer stickers than Nora. How many stickers does Nora have?', a: 'Nora: ?', b: 'Maya: 12', unknown: '5 more', equation: '12 + 5 = 17', answer: '17 stickers' },
        { schema: 'compare', unknownSlot: 'small', story: 'Maya walked 20 laps. Maya walked 4 more laps than Leo. How many laps did Leo walk?', a: 'Maya: 20', b: '4 more', unknown: 'Leo laps', equation: '20 − 4 = 16', answer: '16 laps' },
        { schema: 'total', unknownSlot: 'a', story: 'A jar holds 19 marbles in all. Eight marbles are green and the rest are blue. How many marbles are blue?', a: '? blue', b: '8 green', unknown: 'Total: 19', equation: '19 − 8 = 11', answer: '11 blue marbles' }
      ]
    },
    {
      id: 'mult_compare_division',
      title: 'Extended: Multiplicative Compare & Partitive / Quotitive Division',
      entries: [
        { schema: 'mult_compare', unknownSlot: 'scaled', story: 'Sam built 6 paper cranes. Priya built 3 times as many paper cranes as Sam. How many paper cranes did Priya build?', a: 'Sam: 6', b: '3 times as many', unknown: 'Priya cranes', equation: '3 × 6 = 18', answer: '18 paper cranes' },
        { schema: 'mult_compare', unknownSlot: 'base', story: 'A giraffe is 20 feet tall, which is 4 times as tall as a pony. How tall is the pony?', a: 'Pony: ?', b: '4 times as tall', unknown: 'Giraffe: 20 ft', equation: '20 ÷ 4 = 5', answer: '5 feet' },
        { schema: 'groups', unknownSlot: 'each', story: 'Twenty-four markers are shared equally among 4 art tables. How many markers does each table get?', a: '4', b: '? markers each', unknown: 'Total: 24', equation: '24 ÷ 4 = 6', answer: '6 markers' },
        { schema: 'groups', unknownSlot: 'groups', story: 'A coach has 30 tennis balls and packs 6 balls into each tube. How many tubes can the coach fill?', a: '? tubes', b: '6 balls each', unknown: 'Total: 30', equation: '30 ÷ 6 = 5', answer: '5 tubes' }
      ]
    },
    {
      id: 'two_step_extra_info',
      title: 'Extended: 2-Step Chained Bars & Extraneous Details',
      entries: [
        { schema: 'two_step', story: 'Ms. Lin bought 4 packs of 6 pencils and found 5 loose pencils in her desk. How many pencils does she have in all?', a: 'Step 1: 4 × 6', b: 'Step 2: + 5 loose', unknown: 'Total pencils', equation: '(4 × 6) + 5 = 29', answer: '29 pencils' },
        { schema: 'two_step', story: 'A baker made 30 rolls, gave 6 rolls to volunteers, and packed the rest equally into 4 bags. How many rolls are in each bag?', a: 'Step 1: 30 − 6', b: 'Step 2: ÷ 4 bags', unknown: 'Rolls per bag', equation: '(30 − 6) ÷ 4 = 6', answer: '6 rolls' },
        { schema: 'total', story: 'Nine students played soccer and 7 students played tag. [extra: Recess ended at 12:30 PM.] How many students played those two games?', a: '9 soccer', b: '7 tag', unknown: 'Total students', equation: '9 + 7 = 16', answer: '16 students', extra: 'Recess ended at 12:30 PM.' },
        { schema: 'compare', story: 'A red kite flew 45 feet high and a blue kite flew 28 feet high. [extra: Both kites have 3 bows on their tails.] How much higher did the red kite fly?', a: 'Red: 45 ft', b: 'Blue: 28 ft', unknown: 'Difference', equation: '45 − 28 = 17', answer: '17 feet higher', extra: 'Both kites have 3 bows on their tails.' }
      ]
    },
    {
      id: 'ratio_double_number_line',
      title: 'Extended: Ratios, Unit Rates & Double Number Lines (Grades 6–7)',
      entries: [
        { schema: 'ratio', story: 'A muffin recipe uses 3 cups of flour for 2 batches. At this rate, how many cups of flour are needed for 6 batches?', a: '3 cups flour', b: '2 batches → 6 batches', unknown: '? cups flour', equation: '3 × (6 ÷ 2) = 9', answer: '9 cups flour' },
        { schema: 'ratio', story: 'A cyclist rides 12 miles in 3 hours at a steady speed. How far will the cyclist ride in 5 hours?', a: '12 miles', b: '3 hours → 5 hours', unknown: '? miles', equation: '(12 ÷ 3) × 5 = 20', answer: '20 miles' },
        { schema: 'ratio', story: 'A bracelet pattern uses 4 green beads for every 5 blue beads. How many green beads match 15 blue beads?', a: '4 green beads', b: '5 blue → 15 blue', unknown: '? green beads', equation: '4 × (15 ÷ 5) = 12', answer: '12 green beads' },
        { schema: 'ratio', story: 'Three museum tickets cost $18. At the same unit rate, how much do 7 tickets cost?', a: '$18', b: '3 tickets → 7 tickets', unknown: '? dollars', equation: '($18 ÷ 3) × 7 = $42', answer: '$42' }
      ]
    }
  ];

  function allPresets() {
    return PRESETS.concat(EXTENDED_PRESETS);
  }

  function todayIso(now) { return CORE.todayIso(now); }

  function localIso(now) { return CORE.localIso(now); }

  function cleanStr(v, max) { return CORE.cleanStr(v, max || 280); }

  function escHtml(v) { return CORE.escHtml(v); }

  function safeParseJson(raw) { return CORE.safeParseJson(raw); }

  function normalizeSchema(raw) {
    var s = String(raw || '').trim().toLowerCase();
    if (s === 'ratio' || s === 'rate' || s === 'unit_rate' || s === 'dnl' || s === 'double_number_line' || s === 'proportional') return 'ratio';
    if (s === 'mult_compare' || s === 'mult-compare' || s === 'multiplicative' || s === 'times') return 'mult_compare';
    if (s === 'two_step' || s === 'two-step' || s === '2step' || s === 'twostep') return 'two_step';
    if (s === 'compare' || s === 'difference') return 'compare';
    if (s === 'change' || s === 'join' || s === 'separate') return 'change';
    if (s === 'groups' || s === 'equal_groups' || s === 'mult' || s === 'division' || s === 'div') return 'groups';
    return 'total';
  }

  function extractExtraFromStory(storyRaw, explicitExtra) {
    var raw = cleanStr(storyRaw, 340);
    var extra = cleanStr(explicitExtra || '', 180);
    var m = /\[extra:\s*([^\]]+)\]/i.exec(raw);
    if (m && m[1]) {
      var inner = cleanStr(m[1], 180);
      if (!extra) extra = inner;
      raw = raw.replace(m[0], inner).replace(/\s{2,}/g, ' ').trim();
    }
    return { story: raw, extra: extra };
  }

  function maskStoryNumbers(story) {
    var s = String(story || '');
    var masked = s.replace(/\$?\d+(?:[.,:/]\d+)*%?/g, '[ ___ ]');
    var wordRe = /\b(zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred|thousand|twice|double|triple|half)\b/gi;
    return masked.replace(wordRe, '[ ___ ]');
  }

  function resolveUnknownSlot(entry) {
    var e = entry || {};
    var schema = normalizeSchema(e.schema);
    var explicit = String(e.unknownSlot || '').trim().toLowerCase();
    var a = String(e.a || '');
    var b = String(e.b || '');
    var u = String(e.unknown || '');

    if (schema === 'compare') {
      if (explicit === 'a' || explicit === 'big' || explicit === 'top') return 'big';
      if (explicit === 'b' || explicit === 'small' || explicit === 'bottom') return 'small';
      if (explicit === 'diff' || explicit === 'difference') return 'diff';
      if (/\?/.test(a)) return 'big';
      if (/\?/.test(b)) return 'small';
      if (/\b(?:more|fewer|less|taller|shorter|older|younger|longer|diff)\b/i.test(b) &&
          !/\b(?:diff|more|fewer|less|taller|shorter|older|younger|longer)\b/i.test(u)) {
        return 'small';
      }
      return 'diff';
    }
    if (schema === 'change') {
      if (explicit === 'a' || explicit === 'start') return 'start';
      if (explicit === 'b' || explicit === 'change') return 'change';
      if (explicit === 'end' || explicit === 'result') return 'end';
      if (/\?/.test(a)) return 'start';
      if (/\?/.test(b)) return 'change';
      return 'end';
    }
    if (schema === 'groups') {
      if (explicit === 'a' || explicit === 'groups' || explicit === 'quotitive') return 'groups';
      if (explicit === 'b' || explicit === 'each' || explicit === 'size' || explicit === 'partitive') return 'each';
      if (explicit === 'whole' || explicit === 'total') return 'whole';
      if (/\?/.test(a)) return 'groups';
      if (/\?/.test(b)) return 'each';
      return 'whole';
    }
    if (schema === 'mult_compare') {
      if (explicit === 'a' || explicit === 'base' || explicit === 'unit') return 'base';
      if (explicit === 'b' || explicit === 'scaled' || explicit === 'total') return 'scaled';
      if (/\?/.test(a)) return 'base';
      return 'scaled';
    }
    if (schema === 'two_step') {
      return explicit || 'final';
    }
    // total
    if (explicit === 'a' || explicit === 'part1') return 'a';
    if (explicit === 'b' || explicit === 'part2') return 'b';
    if (explicit === 'whole' || explicit === 'total') return 'whole';
    if (/\?/.test(a)) return 'a';
    if (/\?/.test(b)) return 'b';
    return 'whole';
  }

  function probKey(entry) {
    var clean = extractExtraFromStory(entry && entry.story, entry && entry.extra);
    return normalizeSchema(entry && entry.schema) + '|' + cleanStr(clean.story, 120).toLowerCase();
  }

  function cleanCodeName(raw) { return CORE.cleanCodeName(raw); }

  function parseLearnerCodes(raw) { return CORE.parseLearnerCodes(raw); }

  function parseProblemLines(text) {
    var lines = String(text || '').split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
    var out = [];
    var seen = Object.create(null);
    for (var i = 0; i < lines.length && out.length < MAX_PROBLEMS; i++) {
      var p = lines[i].split('|').map(function (s) { return cleanStr(s, 340); });
      if (p.length < 2) continue;
      var extraRaw = '';
      var slotRaw = '';
      for (var pi = 7; pi < p.length; pi++) {
        var col = p[pi];
        if (!col) continue;
        var sm = /^slot:\s*([a-z0-9_]+)$/i.exec(col);
        if (sm) slotRaw = sm[1].toLowerCase();
        else if (!extraRaw) extraRaw = col;
      }
      var extracted = extractExtraFromStory(p[1], extraRaw);
      var entry = {
        schema: normalizeSchema(p[0]),
        story: extracted.story,
        a: p[2] || 'Known 1',
        b: p[3] || 'Known 2',
        unknown: p[4] || 'Unknown (?)',
        equation: p[5] || '',
        answer: p[6] || '',
        extra: extracted.extra || '',
        unknownSlot: slotRaw || ''
      };
      var k = probKey(entry);
      if (!entry.story || seen[k]) continue;
      seen[k] = true;
      out.push(entry);
    }
    return out;
  }

  function formatProblemLine(e) {
    if (!e) return '';
    var parts = [e.schema, e.story, e.a, e.b, e.unknown, e.equation, e.answer];
    if (e.extra) parts.push(e.extra);
    if (e.unknownSlot) parts.push('slot:' + e.unknownSlot);
    return parts.join(' | ');
  }

  function formatProblemLines(entries) {
    return (Array.isArray(entries) ? entries : []).map(formatProblemLine).join('\n');
  }

  function buildWordProblemTransfer(entries) {
    var list = Array.isArray(entries) ? entries : [];
    if (!list.length) return null;
    var used = Object.create(null);
    list.forEach(function (e) { used[probKey(e)] = true; });
    var schema = normalizeSchema(list[list.length - 1].schema);
    var pool = {
      total: [
        { schema: 'total', story: 'A shelf holds 17 chapter books and 9 picture books. How many books are on the shelf in all?', a: '17 chapter', b: '9 picture', unknown: 'Total books', equation: '17 + 9 = 26', answer: '26 books' },
        { schema: 'total', unknownSlot: 'b', story: 'A box holds 21 crayons in all. Twelve crayons are red and the rest are blue. How many crayons are blue?', a: '12 red', b: '? blue', unknown: 'Total: 21', equation: '21 − 12 = 9', answer: '9 blue crayons' }
      ],
      compare: [
        { schema: 'compare', story: 'Elena collected 23 leaves and Omar collected 15 leaves. How many more leaves did Elena collect?', a: 'Elena: 23', b: 'Omar: 15', unknown: 'Difference', equation: '23 − 15 = 8', answer: '8 more leaves' },
        { schema: 'compare', unknownSlot: 'big', story: 'Jules has 11 cards. Jules has 6 fewer cards than Theo. How many cards does Theo have?', a: 'Theo: ?', b: 'Jules: 11', unknown: '6 more', equation: '11 + 6 = 17', answer: '17 cards' }
      ],
      change: [
        { schema: 'change', story: 'A bus carried 28 riders. At the library stop, 9 riders got off. How many riders are still on the bus?', a: 'Start: 28', b: '− 9 got off', unknown: 'Riders left', equation: '28 − 9 = 19', answer: '19 riders' },
        { schema: 'change', unknownSlot: 'start', story: 'Some folders were in a bin. After 7 folders were handed out, 16 folders remained. How many folders started in the bin?', a: 'Start: ?', b: '− 7 handed out', unknown: 'End: 16', equation: '16 + 7 = 23', answer: '23 folders' }
      ],
      groups: [
        { schema: 'groups', story: 'Five trays each hold 7 fruit cups. How many fruit cups are on the trays in total?', a: '5', b: '7 cups', unknown: 'Total cups', equation: '5 × 7 = 35', answer: '35 fruit cups' },
        { schema: 'groups', unknownSlot: 'each', story: 'Thirty-two stickers are shared equally among 4 friends. How many stickers does each friend receive?', a: '4', b: '? stickers each', unknown: 'Total: 32', equation: '32 ÷ 4 = 8', answer: '8 stickers' }
      ],
      mult_compare: [
        { schema: 'mult_compare', unknownSlot: 'scaled', story: 'A ribbon is 7 inches long. A rope is 4 times as long as the ribbon. How long is the rope?', a: 'Ribbon: 7 in', b: '4 times as long', unknown: 'Rope length', equation: '4 × 7 = 28', answer: '28 inches' }
      ],
      two_step: [
        { schema: 'two_step', story: 'A gardener planted 3 rows of 8 seeds and then planted 6 more seeds in a pot. How many seeds did she plant in all?', a: 'Step 1: 3 × 8', b: 'Step 2: + 6 seeds', unknown: 'Total seeds', equation: '(3 × 8) + 6 = 30', answer: '30 seeds' }
      ],
      ratio: [
        { schema: 'ratio', story: 'A trail mix uses 5 scoops of oats for every 2 scoops of raisins. How many scoops of oats match 8 scoops of raisins?', a: '5 scoops oats', b: '2 raisins → 8 raisins', unknown: '? scoops oats', equation: '5 × (8 ÷ 2) = 20', answer: '20 scoops oats' }
      ]
    };
    var cands = pool[schema] || pool.total;
    for (var i = 0; i < cands.length; i++) {
      if (!used[probKey(cands[i])]) return Object.assign({}, cands[i]);
    }
    return null;
  }

  function parseMultiplier(str, fallback) {
    var m = /(\d+)/.exec(String(str || ''));
    var n = m ? Number(m[1]) : (fallback || 3);
    return Math.max(2, Math.min(6, Math.round(n)));
  }

  function cleanUnknownLabel(primary, fallback, solved, answer) {
    if (solved && answer) return String(answer);
    var p = String(primary || '').trim();
    if (p && /\?/.test(p)) return p;
    var f = String(fallback || p || 'Unknown').trim();
    return '? (' + f + ')';
  }

  // Pure-DOM SVG tape diagram & double number line generator (zero innerHTML), clickable segments to toggle Known/Unknown highlight + Okabe-Ito CVD palette
  function buildTapeDiagramSvg(doc, entry, solved, opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var cvd = isCvdActive(doc, o);
    var highlighted = (o.highlightedSegments && typeof o.highlightedSegments === 'object') ? o.highlightedSegments : {};
    var segCounter = 0;
    var schema = normalizeSchema(entry && entry.schema);
    var slot = resolveUnknownSlot(entry);
    var svg = doc.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', schema === 'two_step' ? '0 0 600 176' : (schema === 'ratio' ? '0 0 600 172' : '0 0 600 150'));
    svg.setAttribute('class', 'wp-diagram-svg');
    svg.setAttribute('role', 'img');
    svg.setAttribute('focusable', 'false');
    var info = SCHEMA_INFO[entry.schema] || SCHEMA_INFO.total;
    svg.setAttribute('aria-label', info.label + ' bar model');
    if (cvd) svg.setAttribute('data-cvd-palette', 'okabe-ito');

    function addSvg(tag, attrs, parent) {
      var el = doc.createElementNS(SVG_NS, tag);
      Object.keys(attrs || {}).forEach(function (k) { el.setAttribute(k, String(attrs[k])); });
      (parent || svg).appendChild(el);
      return el;
    }

    if (cvd) {
      var defs = addSvg('defs', {});
      var patA = addSvg('pattern', { id: 'wp-cvd-part-a', width: 10, height: 10, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' }, defs);
      addSvg('rect', { width: 10, height: 10, fill: '#E6F4FA' }, patA);
      addSvg('line', { x1: 0, y1: 0, x2: 0, y2: 10, stroke: OKABE_ITO.sky, 'stroke-width': 2.2, opacity: 0.45 }, patA);

      var patB = addSvg('pattern', { id: 'wp-cvd-part-b', width: 10, height: 10, patternUnits: 'userSpaceOnUse' }, defs);
      addSvg('rect', { width: 10, height: 10, fill: '#F9EAF3' }, patB);
      addSvg('circle', { cx: 3, cy: 3, r: 1.3, fill: OKABE_ITO.purple, opacity: 0.45 }, patB);
      addSvg('circle', { cx: 8, cy: 8, r: 1.3, fill: OKABE_ITO.purple, opacity: 0.45 }, patB);

      var patUnk = addSvg('pattern', { id: 'wp-cvd-unknown', width: 10, height: 10, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(-45)' }, defs);
      addSvg('rect', { width: 10, height: 10, fill: '#FFF4D6' }, patUnk);
      addSvg('line', { x1: 0, y1: 0, x2: 0, y2: 10, stroke: OKABE_ITO.orange, 'stroke-width': 2.2, opacity: 0.45 }, patUnk);
    }

    function rect(x, y, w, h, fill, stroke, dash) {
      var idx = segCounter++;
      var isHi = !!highlighted[idx];
      var r = doc.createElementNS(SVG_NS, 'rect');
      r.setAttribute('x', String(x)); r.setAttribute('y', String(y));
      r.setAttribute('width', String(w)); r.setAttribute('height', String(h));
      r.setAttribute('rx', '8');
      r.setAttribute('fill', isHi ? '#fef08a' : fill);
      r.setAttribute('stroke', isHi ? '#b45309' : stroke);
      r.setAttribute('stroke-width', isHi ? '3.5' : (cvd ? '2.8' : '2.2'));
      if (dash) r.setAttribute('stroke-dasharray', dash);
      r.setAttribute('data-wp-segment', String(idx));
      r.setAttribute('role', 'button');
      r.setAttribute('tabindex', '0');
      r.setAttribute('aria-pressed', isHi ? 'true' : 'false');
      r.setAttribute('aria-label', 'Toggle Known/Unknown highlight on diagram segment ' + (idx + 1));
      svg.appendChild(r);
      return r;
    }
    function txt(x, y, str, size, weight, fill) {
      var t = doc.createElementNS(SVG_NS, 'text');
      t.setAttribute('x', String(x)); t.setAttribute('y', String(y));
      t.setAttribute('text-anchor', 'middle'); t.setAttribute('dominant-baseline', 'middle');
      t.setAttribute('font-family', 'system-ui, -apple-system, sans-serif');
      t.setAttribute('font-size', String(size || 16));
      t.setAttribute('font-weight', String(weight || 700));
      t.setAttribute('fill', fill || '#163531');
      t.textContent = String(str || '').slice(0, 38);
      svg.appendChild(t);
    }
    var fillA = cvd ? 'url(#wp-cvd-part-a)' : '#e8f3ef';
    var strokeA = cvd ? OKABE_ITO.blue : '#124e45';
    var inkA = cvd ? '#003B5C' : '#163531';
    var fillB = cvd ? 'url(#wp-cvd-part-b)' : '#ffffff';
    var strokeB = cvd ? OKABE_ITO.purple : '#124e45';
    var dashB = cvd ? '7 2.5' : '';
    var inkB = cvd ? '#4A1736' : '#163531';
    var fillUnk = cvd ? (solved ? '#D6F5EB' : 'url(#wp-cvd-unknown)') : (solved ? '#d1fae5' : '#fef3c7');
    var strokeUnk = cvd ? (solved ? OKABE_ITO.green : OKABE_ITO.vermillion) : (solved ? '#047857' : '#b45309');
    var dashUnk = solved ? (cvd ? '10 2' : '') : '6 4';
    var inkUnk = cvd ? (solved ? '#004D38' : '#7A2E00') : (solved ? '#065f46' : '#78350f');

    function boxStyle(isUnk, altKnown) {
      if (isUnk) return { fill: fillUnk, stroke: strokeUnk, dash: dashUnk, ink: inkUnk };
      if (altKnown) return { fill: fillB, stroke: strokeB, dash: dashB, ink: inkB };
      return { fill: fillA, stroke: strokeA, dash: '', ink: inkA };
    }

    var ansLabel = solved && entry.answer ? entry.answer : ('? (' + entry.unknown + ')');
    if (schema === 'compare') {
      var topUnk = slot === 'big';
      var botLeftUnk = slot === 'small';
      var diffUnk = slot === 'diff';
      var topSt = boxStyle(topUnk, false);
      var leftSt = boxStyle(botLeftUnk, true);
      var diffSt = boxStyle(diffUnk, true);

      var topText = topUnk ? cleanUnknownLabel(entry.a, entry.unknown, solved, entry.answer) : entry.a;
      var leftText = botLeftUnk ? cleanUnknownLabel(entry.unknown, entry.b, solved, entry.answer) : entry.b;
      var diffText = diffUnk ? ansLabel : (botLeftUnk ? entry.b : entry.unknown);

      rect(30, 22, 540, 44, topSt.fill, topSt.stroke, topSt.dash);
      txt(300, 44, topText, 18, 800, topSt.ink);
      rect(30, 82, 330, 44, leftSt.fill, leftSt.stroke, leftSt.dash);
      txt(195, 104, leftText, 17, 700, leftSt.ink);
      rect(368, 82, 202, 44, diffSt.fill, diffSt.stroke, diffSt.dash);
      txt(469, 104, diffText, 16, 800, diffSt.ink);
    } else if (schema === 'change') {
      var stStart = boxStyle(slot === 'start', false);
      var stChg = boxStyle(slot === 'change', true);
      var stEnd = boxStyle(slot === 'end', false);
      var tStart = slot === 'start' ? cleanUnknownLabel(entry.a, 'Start', solved, entry.answer) : entry.a;
      var tChg = slot === 'change' ? cleanUnknownLabel(entry.b, 'Change', solved, entry.answer) : entry.b;
      var tEnd = slot === 'end' ? ansLabel : entry.unknown;

      rect(24, 44, 172, 58, stStart.fill, stStart.stroke, stStart.dash);
      txt(110, 73, tStart, 16, 800, stStart.ink);
      rect(214, 44, 172, 58, stChg.fill, stChg.stroke, stChg.dash);
      txt(300, 73, tChg, 16, 700, stChg.ink);
      rect(404, 44, 172, 58, stEnd.fill, stEnd.stroke, stEnd.dash);
      txt(490, 73, tEnd, 16, 800, stEnd.ink);
      txt(205, 73, '→', 22, 800, strokeA);
      txt(395, 73, '→', 22, 800, strokeA);
    } else if (schema === 'groups') {
      var topIsWholeUnk = slot === 'whole';
      var topGrpSt = boxStyle(topIsWholeUnk, false);
      rect(30, 18, 540, 40, topGrpSt.fill, topGrpSt.stroke, topGrpSt.dash);
      txt(300, 38, topIsWholeUnk ? ansLabel : entry.unknown, 17, 800, topGrpSt.ink);
      if (slot === 'groups') {
        // Quotitive division: size of each group is known, number of groups is unknown
        var qBoxSt = boxStyle(false, false);
        var qUnkSt = boxStyle(true, false);
        rect(30, 74, 132, 54, qBoxSt.fill, qBoxSt.stroke, '');
        txt(96, 101, entry.b, 14, 700, qBoxSt.ink);
        rect(170, 74, 132, 54, qBoxSt.fill, qBoxSt.stroke, '');
        txt(236, 101, entry.b, 14, 700, qBoxSt.ink);
        txt(334, 101, '…', 24, 800, strokeA);
        rect(368, 74, 202, 54, qUnkSt.fill, qUnkSt.stroke, qUnkSt.dash);
        txt(469, 101, cleanUnknownLabel(entry.a, 'How many groups?', solved, entry.answer), 15, 800, qUnkSt.ink);
      } else {
        var n = Math.max(2, Math.min(8, Math.round(Number(entry.a) || 4)));
        var gap = 8;
        var boxW = Math.floor((540 - gap * (n - 1)) / n);
        var eachUnk = slot === 'each';
        var cellSt = boxStyle(eachUnk, false);
        var cellTxt = eachUnk ? (solved && entry.answer ? entry.answer : '?') : entry.b;
        for (var i = 0; i < n; i++) {
          var bx = 30 + i * (boxW + gap);
          rect(bx, 74, boxW, 54, cellSt.fill, cellSt.stroke, cellSt.dash);
          txt(bx + boxW / 2, 101, cellTxt, n > 5 ? 12 : 15, eachUnk ? 800 : 700, cellSt.ink);
        }
      }
    } else if (schema === 'mult_compare') {
      var kTimes = parseMultiplier(entry.b, 3);
      var baseUnk = slot === 'base';
      var baseSt = boxStyle(baseUnk, false);
      var scaledSt = boxStyle(!baseUnk, true);
      var unitW = Math.floor((540 - 6 * (kTimes - 1)) / kTimes);
      rect(30, 18, Math.max(120, unitW), 44, baseSt.fill, baseSt.stroke, baseSt.dash);
      txt(30 + Math.max(120, unitW) / 2, 40, baseUnk ? cleanUnknownLabel(entry.a, '1 unit', solved, entry.answer) : entry.a, 15, 800, baseSt.ink);
      txt(30 + Math.max(120, unitW) + 96, 40, '(' + entry.b + ')', 14, 700, '#475569');
      for (var m = 0; m < kTimes; m++) {
        var mx = 30 + m * (unitW + 6);
        rect(mx, 78, unitW, 44, scaledSt.fill, scaledSt.stroke, scaledSt.dash);
        txt(mx + unitW / 2, 100, baseUnk ? (solved && entry.answer ? entry.answer : '?') : entry.a, kTimes > 4 ? 12 : 14, 700, scaledSt.ink);
      }
      txt(300, 138, !baseUnk ? ('Total: ' + ansLabel) : ('Total: ' + entry.unknown), 14, 800, !baseUnk ? scaledSt.ink : '#124e45');
    } else if (schema === 'two_step') {
      var s1St = boxStyle(false, false);
      var s2St = boxStyle(false, true);
      var finSt = boxStyle(true, false);
      rect(30, 16, 250, 50, s1St.fill, s1St.stroke, '');
      txt(155, 41, entry.a, 15, 800, s1St.ink);
      txt(300, 41, '→', 20, 800, '#124e45');
      rect(320, 16, 250, 50, '#f8fafc', '#64748b', '4 4');
      txt(445, 41, solved ? 'Step 1 done' : 'Step 1 result (?)', 14, 700, '#475569');
      txt(300, 86, '↓', 20, 800, '#124e45');
      rect(30, 106, 250, 52, s2St.fill, s2St.stroke, '');
      txt(155, 132, entry.b, 15, 700, s2St.ink);
      txt(300, 132, '→', 20, 800, '#124e45');
      rect(320, 106, 250, 52, finSt.fill, finSt.stroke, finSt.dash);
      txt(445, 132, ansLabel, 16, 800, finSt.ink);
    } else if (schema === 'ratio') {
      // Double Number Line SVG for Ratios & Unit Rates
      var line1 = doc.createElementNS(SVG_NS, 'line');
      line1.setAttribute('x1', '54'); line1.setAttribute('y1', '54'); line1.setAttribute('x2', '566'); line1.setAttribute('y2', '54');
      line1.setAttribute('stroke', '#124e45'); line1.setAttribute('stroke-width', '3');
      svg.appendChild(line1);
      var line2 = doc.createElementNS(SVG_NS, 'line');
      line2.setAttribute('x1', '54'); line2.setAttribute('y1', '120'); line2.setAttribute('x2', '566'); line2.setAttribute('y2', '120');
      line2.setAttribute('stroke', '#1d4ed8'); line2.setAttribute('stroke-width', '3');
      svg.appendChild(line2);
      var bParts = String(entry.b || '').split(/\s*(?:->|→)\s*/);
      var bBase = bParts[0] || String(entry.b || 'Base');
      var bTarget = bParts[1] || 'Scaled';
      // Zero ticks
      rect(34, 16, 48, 28, '#eef6f3', '#124e45', ''); txt(58, 30, '0', 14, 800, '#124e45');
      rect(34, 130, 48, 28, '#e0f2fe', '#1d4ed8', ''); txt(58, 144, '0', 14, 800, '#1d4ed8');
      // Base rate column
      rect(170, 12, 162, 34, '#eef6f3', '#124e45', ''); txt(251, 29, entry.a, 14, 800, '#124e45');
      rect(170, 128, 162, 34, '#e0f2fe', '#1d4ed8', ''); txt(251, 145, bBase, 14, 800, '#1d4ed8');
      // Scaled target column (unknown top)
      var unSt = boxStyle(true, false);
      rect(392, 12, 174, 34, unSt.fill, unSt.stroke, unSt.dash); txt(479, 29, solved && entry.answer ? entry.answer : cleanUnknownLabel(entry.unknown, 'Scaled ?', solved, entry.answer), 14, 800, unSt.ink);
      rect(392, 128, 174, 34, '#e0f2fe', '#1d4ed8', ''); txt(479, 145, bTarget, 14, 800, '#1d4ed8');
      txt(362, 87, 'Scale both lines equally →', 12, 800, '#475569');
    } else {
      // Total (Part + Part = Whole)
      var topWholeUnk = slot === 'whole';
      var aUnk = slot === 'a';
      var bUnk = slot === 'b';
      var topTotSt = boxStyle(topWholeUnk, false);
      var aSt = boxStyle(aUnk, true);
      var bSt = boxStyle(bUnk, true);

      rect(30, 18, 540, 44, topTotSt.fill, topTotSt.stroke, topTotSt.dash);
      txt(300, 40, topWholeUnk ? ansLabel : entry.unknown, 18, 800, topTotSt.ink);
      rect(30, 78, 265, 50, aSt.fill, aSt.stroke, aSt.dash);
      txt(162, 103, aUnk ? cleanUnknownLabel(entry.a, 'Part 1', solved, entry.answer) : entry.a, 17, 700, aSt.ink);
      rect(305, 78, 265, 50, bSt.fill, bSt.stroke, bSt.dash);
      txt(437, 103, bUnk ? cleanUnknownLabel(entry.b, 'Part 2', solved, entry.answer) : entry.b, 17, 700, bSt.ink);
    }
    return svg;
  }

  // Static SVG string for zero-script printable HTML worksheet (all text strictly escaped, handles all 6 schemas + unknownSlot + CVD palette)
  function buildPrintableSvgString(entry, useCvd) {
    var schema = normalizeSchema(entry && entry.schema);
    var slot = resolveUnknownSlot(entry);
    var stA = useCvd ? OKABE_ITO.blue : '#124e45';
    var bgA = useCvd ? '#E6F4FA' : '#eef6f3';
    var stB = useCvd ? OKABE_ITO.purple : '#124e45';
    var bgB = useCvd ? '#F9EAF3' : '#fff';
    var dashB = useCvd ? ' stroke-dasharray="7 2.5"' : '';
    var stU = useCvd ? OKABE_ITO.vermillion : '#b45309';
    var bgU = useCvd ? '#FFF4D6' : '#fffbeb';
    var sw = useCvd ? '2.4' : '2';

    if (entry.schema === 'compare') {
      var cmpLabel = 'Compare word-problem bar model: top bar ' + entry.a + ', bottom bar ' + entry.b + ', unknown difference ' + entry.unknown;
      return '<svg viewBox="0 0 600 120" width="100%" height="96" role="img" focusable="false" aria-label="' + escHtml(cmpLabel) + '">' +
        '<rect x="10" y="10" width="580" height="42" rx="6" fill="' + bgA + '" stroke="' + stA + '" stroke-width="' + sw + '"/>' +
        '<text x="300" y="36" text-anchor="middle" font-size="15" font-weight="700">' + escHtml(entry.a) + '</text>' +
        '<rect x="10" y="64" width="350" height="42" rx="6" fill="' + bgB + '" stroke="' + stB + '" stroke-width="' + sw + '"' + dashB + '/>' +
        '<text x="185" y="90" text-anchor="middle" font-size="15" font-weight="700">' + escHtml(entry.b) + '</text>' +
        '<rect x="370" y="64" width="220" height="42" rx="6" fill="' + bgU + '" stroke="' + stU + '" stroke-width="' + sw + '" stroke-dasharray="6 4"/>' +
        '<text x="480" y="90" text-anchor="middle" font-size="15" font-weight="700">? (' + escHtml(entry.unknown) + ')</text></svg>';
    }
    if (schema === 'groups') {
      var topUnk = slot === 'whole';
      var topBar = r(10, 10, 580, 40, topUnk, false) + t(300, 35, topUnk ? ('? (' + entry.unknown + ')') : entry.unknown);
      if (slot === 'groups') {
        return '<svg viewBox="0 0 600 120" width="100%" height="96">' + topBar +
          r(10, 62, 140, 46, false, false) + t(80, 90, entry.b, 13) +
          r(158, 62, 140, 46, false, false) + t(228, 90, entry.b, 13) +
          t(330, 90, '…', 20) +
          r(362, 62, 228, 46, true, false) + t(476, 90, cleanUnknownLabel(entry.a, '? groups', false), 14) + '</svg>';
      }
      var n = Math.max(2, Math.min(8, Math.round(Number(entry.a) || 4)));
      var gap = 6, bw = Math.floor((580 - gap * (n - 1)) / n), boxes = '';
      var eachUnk = slot === 'each';
      for (var i = 0; i < n; i++) {
        var bx = 10 + i * (bw + gap);
        boxes += r(bx, 62, bw, 46, eachUnk, false) + t(bx + bw / 2, 90, eachUnk ? '?' : entry.b, 13);
      }
      var grpLabel = 'Equal-groups word-problem diagram: ' + n + ' groups of ' + entry.b + ', unknown total ' + entry.unknown;
      return '<svg viewBox="0 0 600 120" width="100%" height="96" role="img" focusable="false" aria-label="' + escHtml(grpLabel) + '">' +
        '<rect x="10" y="10" width="580" height="40" rx="6" fill="' + bgU + '" stroke="' + stU + '" stroke-width="' + sw + '" stroke-dasharray="6 4"/>' +
        '<text x="300" y="35" text-anchor="middle" font-size="15" font-weight="700">? (' + escHtml(entry.unknown) + ')</text>' + boxes + '</svg>';
    }
    var pwLabel = 'Part-part-whole word-problem diagram: whole ' + entry.unknown + ', part 1 ' + entry.a + ', part 2 ' + entry.b;
    return '<svg viewBox="0 0 600 120" width="100%" height="96" role="img" focusable="false" aria-label="' + escHtml(pwLabel) + '">' +
      '<rect x="10" y="10" width="580" height="42" rx="6" fill="' + bgU + '" stroke="' + stU + '" stroke-width="' + sw + '" stroke-dasharray="6 4"/>' +
      '<text x="300" y="36" text-anchor="middle" font-size="15" font-weight="700">' + escHtml(entry.unknown) + '</text>' +
      '<rect x="10" y="64" width="285" height="44" rx="6" fill="' + bgA + '" stroke="' + stA + '" stroke-width="' + sw + '"/>' +
      '<text x="152" y="91" text-anchor="middle" font-size="15" font-weight="700">' + escHtml(entry.a) + '</text>' +
      '<rect x="305" y="64" width="285" height="44" rx="6" fill="' + bgB + '" stroke="' + stB + '" stroke-width="' + sw + '"' + dashB + '/>' +
      '<text x="447" y="91" text-anchor="middle" font-size="15" font-weight="700">' + escHtml(entry.b) + '</text></svg>';
  }

  function normalizeFirmUpStore(raw) {
    var src = raw && typeof raw === 'object' ? raw : {};
    var moveDays = Math.max(1, Math.min(3, Math.floor(Number(src.moveOnDays) || DEFAULT_MOVE_ON_DAYS)));
    var items = Object.create(null);
    if (src.items && typeof src.items === 'object') {
      Object.keys(src.items).forEach(function (k) {
        if (k === '__proto__' || k === 'constructor' || k === 'prototype') return;
        var it = src.items[k];
        if (!it || typeof it !== 'object' || !it.story) return;
        var extracted = extractExtraFromStory(it.story, it.extra);
        var entry = {
          schema: normalizeSchema(it.schema),
          story: cleanStr(extracted.story, 280),
          a: cleanStr(it.a || '', 60),
          b: cleanStr(it.b || '', 60),
          unknown: cleanStr(it.unknown || '', 60),
          equation: cleanStr(it.equation || '', 80),
          answer: cleanStr(it.answer || '', 80),
          extra: cleanStr(extracted.extra || '', 180),
          unknownSlot: cleanStr(it.unknownSlot || '', 24).toLowerCase()
        };
        var key = probKey(entry);
        var days = Array.isArray(it.firstTryDays)
          ? it.firstTryDays.filter(function (d) { return /^\d{4}-\d{2}-\d{2}$/.test(String(d)); })
          : [];
        items[key] = Object.assign({}, entry, { firstTryDays: Array.from(new Set(days)).sort(),
          lastMiss: /^\d{4}-\d{2}-\d{2}$/.test(it.lastMiss) ? it.lastMiss : '', active: it.active !== false });
      });
    }
    return { kind: FIRMUP_KIND, moveOnDays: moveDays, items: items };
  }

  function activeFirmUpEntries(store) {
    var st = normalizeFirmUpStore(store);
    return Object.keys(st.items).map(function (k) { return st.items[k]; })
      .filter(function (it) { return it.active; });
  }

  function mergeFirmUpStores(currentStore, incomingStore) {
    var base = normalizeFirmUpStore(currentStore);
    var inc = normalizeFirmUpStore(incomingStore);
    if (incomingStore && typeof incomingStore === 'object' && incomingStore.moveOnDays) base.moveOnDays = inc.moveOnDays;
    Object.keys(inc.items).forEach(function (k) {
      var inItem = inc.items[k];
      if (!base.items[k]) {
        base.items[k] = inItem;
      } else {
        var mergedDays = Array.from(new Set((base.items[k].firstTryDays || []).concat(inItem.firstTryDays || []))).sort();
        base.items[k] = Object.assign({}, base.items[k], {
          firstTryDays: mergedDays,
          lastMiss: base.items[k].lastMiss || inItem.lastMiss,
          active: mergedDays.length >= base.moveOnDays ? false : (base.items[k].active || inItem.active)
        });
      }
    });
    return base;
  }

  function exportFirmUpStoreJson(store) {
    return JSON.stringify(normalizeFirmUpStore(store), null, 2) + '\n';
  }

  function applyOutcomesToFirmUp(store, outcomes, opts) {
    var st = normalizeFirmUpStore(store);
    var o = opts || {};
    var day = /^\d{4}-\d{2}-\d{2}$/.test(String(o.day || '')) ? String(o.day) : todayIso();
    var moveDays = Math.max(1, Math.min(3, Math.floor(Number(o.moveOnDays || st.moveOnDays) || DEFAULT_MOVE_ON_DAYS)));
    st.moveOnDays = moveDays;
    (Array.isArray(outcomes) ? outcomes : []).forEach(function (out) {
      if (!out || !out.entry || !out.entry.story) return;
      var key = probKey(out.entry);
      if (out.firstTryGotIt === false) {
        st.items[key] = Object.assign({}, out.entry, { firstTryDays: [], lastMiss: day, active: true });
      } else if (out.firstTryGotIt === true && st.items[key] && st.items[key].active) {
        var days = st.items[key].firstTryDays.slice();
        if (days.indexOf(day) < 0) days.push(day);
        days.sort();
        st.items[key].firstTryDays = days;
        if (days.length >= moveDays) st.items[key].active = false;
      }
    });
    return st;
  }

  function createSchemaSession(entries, opts) {
    var o = opts || {};
    var list = Array.isArray(entries) ? entries.slice() : [];
    var transferId = o.transferId || '';
    if (o.includeTransfer && !o.startAtCheck && list.length) {
      var tr = buildWordProblemTransfer(list);
      if (tr) {
        list.push(tr);
        transferId = probKey(tr);
      }
    }
    return mathDI.createModelSession(list, o, {
      model: 'read', guided: 'model', check: 'solve', key: probKey, showGuided: true,
      startAtCheck: !!o.startAtCheck,
      transferId: transferId,
      parseLearners: parseLearnerCodes, maxRechecks: MAX_RECHECKS
    });
  }

  function csvCell(v) { return CORE.csvCell(v); }

  function buildSchemaResultCsv(summary, opts) {
    var o = opts || {};
    var sum = summary || {};
    var learners = Array.isArray(sum.learners) && sum.learners.length ? sum.learners : parseLearnerCodes(o.learner);
    var title = cleanStr(o.title || 'Word-Problem Schemas', 80);
    var now = o.now instanceof Date ? o.now : new Date();
    var started = localIso(new Date(sum.startedAt || now.getTime()));
    var finished = localIso(new Date(sum.finishedAt || now.getTime()));
    var durationS = Math.max(1, Math.round(((sum.finishedAt || now.getTime()) - (sum.startedAt || now.getTime())) / 1000));
    var baseSessId = 'wordprob-teach-' + todayIso(now).replace(/-/g, '') + '-' + Math.floor(now.getTime() % 1000000);
    var packetId = 'wordprob-teach-' + title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);

    var header = [
      'format', 'session_id', 'packet_id', 'packet_version', 'form', 'mode', 'learner',
      'started_local', 'finished_local', 'duration_s',
      'item_n', 'item_id', 'activity', 'activity_title', 'scored', 'word', 'target',
      'responses', 'correct', 'first_try', 'tries', 'time_ms', 'supports', 'flag'
    ];
    var lines = [header.join(',')];

    learners.forEach(function (code, li) {
      var sid = learners.length > 1 ? (baseSessId + '-s' + (li + 1)) : baseSessId;
      var items = (sum.outcomesByLearner && Array.isArray(sum.outcomesByLearner[code]))
        ? sum.outcomesByLearner[code]
        : (Array.isArray(sum.outcomes) ? sum.outcomes : []);
      items.forEach(function (it, idx) {
        var e = it.entry || {};
        lines.push([
          'alloflow-packet-result/1', sid, packetId, '1', 'wordprob-teach', 'practice', code,
          started, finished, durationS,
          idx + 1, 'math_studio_worksheet-' + String(idx + 1).padStart(2, '0'), 'math_studio_worksheet', 'Word-Problem Schemas', '1',
          cleanStr(e.equation || e.story, 80), (e.schema || 'total') + ':' + cleanStr(e.answer, 40),
          it.finalGotIt ? 'got_it' : 'not_yet',
          it.finalGotIt ? '1' : '0',
          it.firstTryGotIt ? '1' : '0',
          Math.max(1, Number(it.tries) || 1),
          Math.max(0, Math.round(Number(it.timeMs) || 0)),
          (it.isFirmUp ? 'bar_model;firm_up' : 'bar_model') + ';' + mathDI.supports(it),
          ''
        ].map(csvCell).join(','));
      });
    });

    return '\uFEFF' + lines.join('\r\n') + '\r\n';
  }

  function buildSchemaWorksheetHtml(entries, opts) {
    var o = opts || {};
    var list = Array.isArray(entries) ? entries : [];
    var title = cleanStr(o.title || 'Math Word-Problem Bar-Model Worksheet', 120);
    var learners = parseLearnerCodes(o.learners).join(', ');
    var useCvd = !!o.cvdPalette;
    var blocks = list.map(function (e, idx) {
      var label = (SCHEMA_INFO[e.schema] || SCHEMA_INFO.total).label;
      return '<div class="prob"><p class="story"><strong>' + (idx + 1) + '. [' + escHtml(label) + ']</strong> ' + escHtml(e.story) + '</p>' +
        buildPrintableSvgString(e, useCvd) +
        '<p class="work"><strong>Equation:</strong> _________________________ &nbsp;&nbsp; <strong>Answer + Unit:</strong> _________________________</p></div>';
    }).join('\n');
    var keyRows = list.map(function (e, idx) {
      return '<tr><td class="num">' + (idx + 1) + '</td><td>' + escHtml(e.schema) + '</td><td><strong>' + escHtml(e.equation) + '</strong></td><td>' + escHtml(e.answer) + '</td></tr>';
    }).join('\n');

    var cvdCss = useCvd
      ? ':root[data-cvd-palette="okabe-ito"]{--cvd-blue:#0072B2;--cvd-orange:#E69F00;--cvd-vermillion:#D55E00;--cvd-green:#009E73;--cvd-sky:#56B4E9;--cvd-purple:#CC79A7}' +
        ':root[data-cvd-palette="okabe-ito"] :focus-visible{outline:3px solid #0072B2;outline-offset:2px}' +
        ':root[data-cvd-palette="okabe-ito"] .prob{border:2px solid #0072B2}' +
        ':root[data-cvd-palette="okabe-ito"] th{background:#E6F4FA;border-color:#0072B2;color:#003B5C}' +
        ':root[data-cvd-palette="okabe-ito"] .cut{border-top:2px dashed #009E73}'
      : '';

    return '<!doctype html>\n<html lang="en"' + (useCvd ? ' data-cvd-palette="okabe-ito"' : '') + '>\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'none\'; style-src \'unsafe-inline\'; img-src \'none\'; connect-src \'none\'; form-action \'none\'; base-uri \'none\'; object-src \'none\'">\n' +
      '<meta name="referrer" content="no-referrer">\n' +
      '<title>' + escHtml(title) + '</title>\n' +
      '<style>:root{color-scheme:light}body{font-family:system-ui,-apple-system,Segoe UI,sans-serif;color:#111;background:#fff;margin:20px auto;max-width:780px;line-height:1.45}' +
      'h1{font-size:1.3rem;margin:0 0 4px}h2{font-size:1.05rem;margin:16px 0 6px}.meta{font-size:.88rem;color:#333;margin:0 0 12px}' +
      '.prob{border:1px solid #333;border-radius:8px;padding:10px 12px;margin-bottom:12px;break-inside:avoid}.story{margin:0 0 8px}.work{margin:8px 0 0;font-size:.94rem}' +
      '.cut{border-top:2px dashed #666;margin:18px 0 10px;padding-top:10px}table{width:100%;border-collapse:collapse}th,td{border:1px solid #333;padding:7px 9px;text-align:left}th{background:#eef3f1}.num{width:2.2rem;text-align:center;font-weight:700}' +
      ':focus-visible{outline:3px solid #124e45;outline-offset:2px}' +
      cvdCss +
      '@media (prefers-reduced-motion: reduce){*,*::before,*::after{animation-duration:0.01ms!important;animation-iteration-count:1!important;transition-duration:0.01ms!important;scroll-behavior:auto!important}}' +
      '@media (forced-colors:active){body,table,th,td,article,section,div{background:Canvas;color:CanvasText;border-color:CanvasText}}' +
      '@media print{body{margin:10px;color:#000;background:#fff}th,td,article,section,div{border-color:#000;background:#fff;color:#000}.cut{page-break-before:always;border-top:none}}</style>\n' +
      '</head>\n<body>\n<main>\n' +
      '<h1>' + escHtml(title) + '</h1>\n' +
      '<p class="meta"><strong>Code name:</strong> ______________________ &nbsp;|&nbsp; <strong>Date:</strong> ' + escHtml(todayIso()) + ' &nbsp;|&nbsp; Read &rarr; Map Bar Model &rarr; Write Equation &rarr; Label Answer.</p>\n' +
      blocks + '\n' +
      '<div class="cut"><h2>Teacher Answer Key (Code names: ' + escHtml(learners) + ')</h2>\n' +
      '<table aria-label="Word problem schema teacher key"><thead><tr><th scope="col" class="num">#</th><th scope="col">Schema</th><th scope="col">Equation</th><th scope="col">Labeled Answer</th></tr></thead><tbody>\n' +
      keyRows + '\n</tbody></table></div>\n' +
      '<p class="meta">AlloFlow Packets · Offline printable SVG bar-model worksheet · Zero scripts · Code names only.</p>\n' +
      '</main>\n</body>\n</html>\n';
  }

  function downloadBlob(doc, win, fileName, text, mime) { return CORE.downloadBlob(doc, win, fileName, text, mime); }

  function copyTextOffline(doc, win, text, onOk, onFail) { return CORE.copyTextOffline(doc, win, text, onOk, onFail); }

  function mount(doc, win) {
    if (!doc || !doc.getElementById('wp-start')) return;
    var $ = function (id) { return doc.getElementById(id); };
    var firmUpStore = normalizeFirmUpStore(null);
    var firmUpCtrl = null;
    var coverNumbers = false;
    var strikeExtra = false;
    var session = null;
    var activeTitle = 'Word-Problem Schemas';
    var waitTimer = null;
    var lastSummary = null;
    var pendingGroupMarks = Object.create(null);
    var cvdPalette = isCvdActive(doc);

    function ensureSrStatus() {
      var node = $('wp-sr-status');
      if (!node && doc && doc.body) {
        node = doc.createElement('div');
        node.id = 'wp-sr-status';
        node.className = 'sr-only';
        node.setAttribute('role', 'status');
        node.setAttribute('aria-live', 'polite');
        node.setAttribute('aria-atomic', 'true');
        doc.body.appendChild(node);
      }
      return node;
    }

    function announce(msg) {
      var text = msg == null ? '' : String(msg);
      var sr = ensureSrStatus();
      if (sr) sr.textContent = text;
    }

    function applyCvdPalette(on) {
      cvdPalette = !!on;
      if (doc && doc.documentElement) {
        if (cvdPalette) doc.documentElement.setAttribute('data-cvd-palette', 'okabe-ito');
        else doc.documentElement.removeAttribute('data-cvd-palette');
      }
      var btn = $('wp-cvd-toggle');
      if (btn) {
        btn.setAttribute('aria-pressed', cvdPalette ? 'true' : 'false');
        btn.textContent = cvdPalette ? 'Colorblind palette: On (C)' : 'Colorblind palette (C)';
      }
    }

    function mountCvdToggle() {
      if ($('wp-cvd-toggle')) return $('wp-cvd-toggle');
      var host = ($('wp-board-toggle') && $('wp-board-toggle').parentNode) || $('wp-setup');
      if (!host) return null;
      var btn = doc.createElement('button');
      btn.type = 'button';
      btn.className = 'btn';
      btn.id = 'wp-cvd-toggle';
      btn.setAttribute('data-cvd-toggle', '1');
      btn.setAttribute('aria-pressed', cvdPalette ? 'true' : 'false');
      btn.textContent = cvdPalette ? 'Colorblind palette: On (C)' : 'Colorblind palette (C)';
      btn.addEventListener('click', function () {
        applyCvdPalette(!cvdPalette);
        if (session && !session.isDone()) renderLive();
        announce(cvdPalette ? 'Okabe-Ito colorblind palette turned on.' : 'Okabe-Ito colorblind palette turned off.');
      });
      host.appendChild(btn);
      applyCvdPalette(cvdPalette);
      return btn;
    }

    ensureSrStatus();
    mountCvdToggle();
    try {
      var saved = win.localStorage && win.localStorage.getItem(STORE_KEY);
      if (saved) {
        firmUpStore = normalizeFirmUpStore(safeParseJson(saved));
        if ($('wp-remember-firmup')) $('wp-remember-firmup').checked = true;
      }
    } catch (_) {}

    var presetSel = $('wp-preset');
    PRESETS.forEach(function (p) {
      var opt = doc.createElement('option');
      opt.value = p.id;
      opt.textContent = p.title + ' (' + p.entries.length + ' problems)';
      presetSel.appendChild(opt);
    });
    var extGroup = doc.createElement('optgroup');
    extGroup.label = 'Extended Schemas (Keyword Traps, Mult-Compare, Division, 2-Step & Extra Info)';
    EXTENDED_PRESETS.forEach(function (p) {
      var opt = doc.createElement('option');
      opt.value = p.id;
      opt.textContent = p.title + ' (' + p.entries.length + ' problems)';
      extGroup.appendChild(opt);
    });
    presetSel.appendChild(extGroup);
    var customOpt = doc.createElement('option');
    customOpt.value = '__custom__';
    customOpt.textContent = 'Custom schema problems (edit below)';
    presetSel.appendChild(customOpt);

    var langSelect = $('wp-home-lang');
    var bi = win.AlloPacketStationBilingual;
    function getLangPack(code) {
      if (!code || !bi) return null;
      if (typeof bi.getLanguagePack === 'function') {
        var got = bi.getLanguagePack(code);
        if (got && got.strings) return got;
      }
      return (bi.LANGUAGES && bi.LANGUAGES[code]) || (bi.WORD_SOUND_TEXT_PACKS && bi.WORD_SOUND_TEXT_PACKS[code]) || null;
    }
    if (langSelect && bi && Array.isArray(bi.ALL_LANGUAGES)) {
      bi.ALL_LANGUAGES.forEach(function (lc) {
        var pk = getLangPack(lc);
        if (!pk) return;
        var opt = doc.createElement('option');
        opt.value = pk.code || lc;
        opt.textContent = pk.name + (pk.nativeName && pk.nativeName !== pk.name ? ' (' + pk.nativeName + ')' : '');
        langSelect.appendChild(opt);
      });
    }

    function updateHint() {
      var list = parseProblemLines($('wp-problems').value);
      $('wp-problems-hint').textContent = list.length
        ? (list.length + (list.length === 1 ? ' word problem ready.' : ' word problems ready with live SVG bar models.'))
        : 'Enter at least one word problem.';
    }

    function renderFirmUpBanner() {
      var active = activeFirmUpEntries(firmUpStore);
      var box = $('wp-firmup-banner');
      if (!box) return;
      box.hidden = !active.length;
      if (!active.length) return;
      $('wp-firmup-heading').textContent = '1-minute firm-up ready (' + active.length + (active.length === 1 ? ' problem' : ' problems') + ')';
      $('wp-firmup-list').textContent = active.map(function (e) { return '[' + e.schema + '] ' + (e.equation || e.story.slice(0, 42)); }).join(' · ');
      if ($('wp-move-days')) $('wp-move-days').value = String(firmUpStore.moveOnDays || DEFAULT_MOVE_ON_DAYS);
    }

    function persistFirmUpIfOptedIn() {
      if (firmUpCtrl) firmUpCtrl.setStore(firmUpStore, true);
    }

    presetSel.addEventListener('change', function () {
      var found = allPresets().find(function (p) { return p.id === presetSel.value; });
      if (!found) return;
      activeTitle = found.title;
      $('wp-problems').value = formatProblemLines(found.entries);
      updateHint();
      announce('Loaded preset: ' + found.title + '.');
    });
    $('wp-problems').addEventListener('input', function () {
      presetSel.value = '__custom__';
      updateHint();
    });
    var diBuilder = (win && win.AlloPacketDiBuilder) || (root && root.AlloPacketDiBuilder) || null;
    if (diBuilder && typeof diBuilder.buildWordProblemSet === 'function' && $('wp-custom-builder') && $('wp-gen-build') && $('wp-gen-next')) {
      var wpGenSeed = 20261218;
      var runWpGen = function (nextVar) {
        if (nextVar) wpGenSeed += 1;
        var res = diBuilder.buildWordProblemSet({
          schema: $('wp-gen-schema') ? $('wp-gen-schema').value : 'contrast-keyword-traps',
          count: $('wp-gen-count') ? $('wp-gen-count').value : 6,
          seed: wpGenSeed
        });
        if (!res || !Array.isArray(res.lines) || !res.lines.length) {
          if ($('wp-gen-status')) $('wp-gen-status').textContent = 'Could not build word problems with those settings.';
          return;
        }
        $('wp-problems').value = res.lines.join('\n');
        $('wp-problems').dispatchEvent(new win.Event('input', { bubbles: true }));
        if ($('wp-gen-status')) $('wp-gen-status').textContent = 'Built: ' + res.summary;
        announce('Built custom word problems: ' + res.summary);
      };
      $('wp-gen-build').addEventListener('click', function () { wpGenSeed = 20261218; runWpGen(false); });
      $('wp-gen-next').addEventListener('click', function () { runWpGen(true); });
    }
    presetSel.value = PRESETS[0].id;
    $('wp-problems').value = formatProblemLines(PRESETS[0].entries);
    CORE.applySharedStudioHash(doc, win, {
      learnerInput: $('wp-learner'),
      presetSelect: presetSel,
      problemsInput: $('wp-problems'),
      problemJoin: '\n',
      langSelect: langSelect,
      quickCheckbox: $('wp-quick-check'),
      statusEl: $('wp-setup-status'),
      setupHost: $('wp-setup'),
      doneHost: $('wp-done'),
      validateProblems: function (txt) {
        var list = parseProblemLines(txt);
        return { ok: list.length > 0, count: list.length };
      },
      onApplied: function () {
        updateHint();
      }
    });
    updateHint();
    firmUpCtrl = CORE.wireFirmUpControls({
      doc: doc,
      win: win,
      storageKey: STORE_KEY,
      kind: FIRMUP_KIND,
      bucket: 'items',
      rememberCheckbox: $('wp-remember-firmup'),
      moveDaysSelect: $('wp-move-days'),
      bannerEl: $('wp-firmup-banner'),
      clearBtnId: 'wp-clear-firmup',
      learnerInput: $('wp-learner'),
      statusEl: $('wp-setup-status'),
      normalizeStore: normalizeFirmUpStore,
      mergeStores: mergeFirmUpStores,
      activeEntries: activeFirmUpEntries,
      onStoreChange: function (st) {
        firmUpStore = st;
        renderFirmUpBanner();
      }
    });
    CORE.applyOfflineOnlyStudioGuards(doc);

    if ($('wp-load-firmup') && $('wp-firmup-file')) {
      $('wp-load-firmup').addEventListener('click', function () { $('wp-firmup-file').click(); });
      $('wp-firmup-file').addEventListener('change', function () {
        var f = $('wp-firmup-file').files && $('wp-firmup-file').files[0];
        $('wp-firmup-file').value = '';
        if (!f) return;
        var _sh = root && root.AlloPacketStudioHelpers;
        var _okSize = (_sh && typeof _sh.isFileWithinLimit === 'function')
          ? _sh.isFileWithinLimit(f, 2 * 1024 * 1024)
          : !!(typeof f.size === 'number' && Number.isFinite(f.size) && f.size >= 0 && f.size <= 2 * 1024 * 1024);
        if (!_okSize) { $('wp-setup-status').textContent = 'That firm-up file is too large (max 2 MB).'; return; }
        f.text().then(function (txt) {
          var parsed = safeParseJson(txt);
          if (!parsed || parsed.kind !== FIRMUP_KIND) {
            $('wp-setup-status').textContent = 'That file is not a saved Word-Problem Schema firm-up file.';
            return;
          }
          firmUpCtrl.mergeImported(parsed);
          $('wp-setup-status').textContent = 'Merged saved firm-up file (' + activeFirmUpEntries(firmUpStore).length + ' active firm-up problem(s)).';
        }, function () { $('wp-setup-status').textContent = 'Could not read that file.'; });
      });
    }

    function resetGroupMarks() {
      pendingGroupMarks = Object.create(null);
      if (session) session.learners().forEach(function (c) { pendingGroupMarks[c] = true; });
    }

    function stopWaitTimer() {
      if (waitTimer) { win.clearInterval(waitTimer); waitTimer = null; }
    }
    if (win && typeof win.addEventListener === 'function') win.addEventListener('pagehide', stopWaitTimer);

    function startWaitTimer() {
      stopWaitTimer();
      var bar = $('wp-wait-bar'), lbl = $('wp-wait-label');
      if (!bar || !lbl) return;
      var waitMs = (win.AlloPacketFamilyNote && typeof win.AlloPacketFamilyNote.getStudioWaitMs === 'function')
        ? win.AlloPacketFamilyNote.getStudioWaitMs(doc, WAIT_MS) : WAIT_MS;
      if (waitMs <= 0) { if ($('wp-wait-wrap')) $('wp-wait-wrap').hidden = true; return; }
      var t0 = Date.now();
      bar.max = waitMs;
      bar.value = 0;
      lbl.textContent = 'Write the equation & labeled answer (' + Math.round(waitMs / 1000) + '-second guide)…';
      waitTimer = win.setInterval(function () {
        var dt = Math.min(waitMs, Date.now() - t0);
        bar.value = dt;
        if (dt >= waitMs) {
          stopWaitTimer();
          lbl.textContent = 'Boards up — press Reveal equation & answer (R) to check.';
        }
      }, 100);
    }

    function renderBilingualBar(ph) {
      var bar = $('wp-bilingual-bar');
      if (!bar) return;
      var code = langSelect ? String(langSelect.value || '') : '';
      var pack = getLangPack(code);
      if (!pack || !pack.strings) { bar.hidden = true; bar.textContent = ''; return; }
      var s = pack.strings;
      bar.dir = pack.dir === 'rtl' ? 'rtl' : 'ltr';
      bar.lang = pack.code || code;
      var msg = ph === 'fix' ? (s.try_again || s.intro || '') : (s.intro || s.directions_heading || '');
      bar.textContent = (pack.nativeName || pack.name) + ' — ' + msg;
      bar.hidden = !msg;
      if ($('wp-bilingual-gloss')) CORE.renderStudioBilingualGlossary(doc, $('wp-bilingual-gloss'), 'wp', code, bi);
    }

    function renderStoryBox(entry, ph) {
      var box = $('wp-story');
      if (!box) return;
      box.replaceChildren();
      var rawStory = String((entry && entry.story) || '');
      var extraText = String((entry && entry.extra) || '').trim();
      var doMask = ph === 'read' && coverNumbers;
      var displayStory = doMask ? maskStoryNumbers(rawStory) : rawStory;
      var displayExtra = extraText ? (doMask ? maskStoryNumbers(extraText) : extraText) : '';
      var idxExtra = displayExtra ? displayStory.indexOf(displayExtra) : -1;
      if (idxExtra >= 0 && (ph === 'read' || ph === 'model')) {
        if (idxExtra > 0) box.appendChild(doc.createTextNode(displayStory.slice(0, idxExtra)));
        var el = doc.createElement(strikeExtra ? 'del' : 'span');
        el.className = strikeExtra ? 'wp-extra-struck' : 'wp-extra-cand';
        el.textContent = displayExtra;
        box.appendChild(el);
        var tail = displayStory.slice(idxExtra + displayExtra.length);
        if (tail) box.appendChild(doc.createTextNode(tail));
      } else {
        box.textContent = displayStory;
      }
      var covBtn = $('wp-cover-numbers');
      if (covBtn) {
        covBtn.hidden = ph !== 'read';
        covBtn.setAttribute('aria-pressed', String(coverNumbers));
        covBtn.textContent = coverNumbers ? 'Show numbers' : 'Cover numbers (Numberless)';
      }
      var extBtn = $('wp-strike-extra');
      if (extBtn) {
        extBtn.hidden = !(extraText && (ph === 'read' || ph === 'model'));
        extBtn.setAttribute('aria-pressed', String(strikeExtra));
        extBtn.textContent = strikeExtra ? 'Restore extra detail' : 'Strike out extra detail';
      }
    }

    if ($('wp-cover-numbers')) {
      $('wp-cover-numbers').addEventListener('click', function () {
        coverNumbers = !coverNumbers;
        renderLive();
      });
    }
    if ($('wp-strike-extra')) {
      $('wp-strike-extra').addEventListener('click', function () {
        strikeExtra = !strikeExtra;
        renderLive();
      });
    }

    function renderGroupChips(show) {
      var host = $('wp-group-marks');
      host.replaceChildren();
      host.hidden = !show;
      if (!show || !session) return;
      session.learners().forEach(function (code) {
        var btn = doc.createElement('button');
        btn.type = 'button';
        btn.className = 'wp-student-chip';
        mathDI.groupButton(btn, code, pendingGroupMarks, session);
        host.appendChild(btn);
      });
    }

    function mountMath(el, expr) {
      if (!el) return;
      if (CORE && typeof CORE.mountStudioMath === 'function') {
        CORE.mountStudioMath(doc, el, expr, langSelect ? langSelect.value : '');
      } else {
        el.textContent = String(expr == null ? '' : expr);
      }
    }

    var SHELL = (win && win.AlloPacketTeachStudioShell) || (typeof AlloPacketTeachStudioShell !== 'undefined' ? AlloPacketTeachStudioShell : null);
    var shellRecovery = null;
    var visualShield = null;
    var wpHighlightedSegments = Object.create(null);
    var wpLastStoryKey = '';
    if ($('wp-diagram')) {
      var toggleWpSeg = function (segId) {
        if (!session || session.isDone() || segId == null) return;
        wpHighlightedSegments[segId] = !wpHighlightedSegments[segId];
        renderLive();
      };
      $('wp-diagram').addEventListener('click', function (ev) {
        var seg = ev.target && typeof ev.target.closest === 'function' ? ev.target.closest('[data-wp-segment]') : null;
        if (seg) toggleWpSeg(seg.getAttribute('data-wp-segment'));
      });
      $('wp-diagram').addEventListener('keydown', function (ev) {
        if (ev.key !== 'Enter' && ev.key !== ' ') return;
        var seg = ev.target && typeof ev.target.closest === 'function' ? ev.target.closest('[data-wp-segment]') : null;
        if (seg) { ev.preventDefault(); toggleWpSeg(seg.getAttribute('data-wp-segment')); }
      });
    }
    function renderLive() {
      if (!session) return;
      if (session.isDone()) { finishSession(); return; }
      var item = session.current();
      var q = session.queue();
      var ph = session.phase();
      var rev = session.revealed();
      if (shellRecovery) shellRecovery.save({ prefix: 'wp', title: activeTitle, preset: $('wp-preset') ? $('wp-preset').value : '', itemsText: $('wp-problems') ? $('wp-problems').value : '', index: typeof session.index === 'function' ? session.index() : 0, total: typeof session.total === 'function' ? session.total() : (typeof session.queue === 'function' ? session.queue().length : 0), phase: ph });
      if (visualShield) visualShield.sync({ inCheckPhase: ph === 'solve', revealed: rev, hintShown: typeof session.hintShown === 'function' ? session.hintShown() : false });
      var independent = ph === 'solve' && !rev && !session.hintShown();
      var isMulti = session.learners().length > 1;
      var info = SCHEMA_INFO[item.entry.schema] || SCHEMA_INFO.total;
      if (ph !== 'read' && coverNumbers) coverNumbers = false;

      $('wp-progress').textContent = (session.index() + 1) + ' of ' + q.length;
      $('wp-tag').textContent = independent && !item.isRecheck && !item.isFirmUp && !item.isTransfer ? 'Your turn' : item.isRecheck ? ('Delayed return #' + item.recheckNum) : (item.isTransfer ? 'Near transfer' : (item.isFirmUp ? '1-minute firm-up' : info.label));

      renderBilingualBar(ph);
      renderStoryBox(item.entry, ph);

      var diag = $('wp-diagram');
      var wpWasOpen = !!diag.querySelector('details.math-model-table-disclosure[open]');
      diag.replaceChildren();
      var storyK = probKey(item.entry);
      if (wpLastStoryKey !== storyK) {
        wpLastStoryKey = storyK;
        wpHighlightedSegments = Object.create(null);
      }
      if (ph === 'read' || independent) {
        diag.hidden = true;
      } else {
        diag.hidden = false;
        diag.appendChild(buildTapeDiagramSvg(doc, item.entry, rev));
        if (CORE && typeof CORE.mountVisualModelDisclosure === 'function') {
          var wpShowAns = rev || ph === 'fix';
          CORE.mountVisualModelDisclosure(doc, diag, {
            kind: 'word-problem-' + String(item.entry.schema || 'total'),
            caption: info.label + ' bar model details',
            summary: info.label + ' bar model representing known quantities and the missing part. ' + (wpShowAns ? (item.entry.equation + ' → ' + item.entry.answer) : 'Equation and answer hidden until Reveal.'),
            headers: ['Bar Model Part', 'Value'],
            rows: [
              ['Schema', info.label],
              ['Known bar 1', String(item.entry.a || '')],
              ['Known bar 2', String(item.entry.b || '')],
              ['Missing / target bar', String(item.entry.unknown || '?')],
              ['Equation & answer', wpShowAns ? (String(item.entry.equation || '') + ' → ' + String(item.entry.answer || '')) : 'Hidden until Reveal']
            ]
          }, wpWasOpen);
        }
      }

      var sol = $('wp-solution-box');
      if (ph === 'read' || ph === 'model') {
        sol.hidden = true;
      } else if (ph === 'solve' && !rev) {
        sol.hidden = false;
        sol.classList.add('wp-solution-hidden');
        sol.textContent = 'Equation & answer hidden — write your equation and labeled unit on your board.';
      } else {
        sol.hidden = false;
        sol.classList.remove('wp-solution-hidden');
        mountMath(sol, item.entry.equation + '  →  ' + item.entry.answer);
      }

      $('wp-correction').hidden = ph !== 'fix';
      $('wp-wait-wrap').hidden = ph !== 'solve' || rev;
      if ($('wp-undo')) $('wp-undo').hidden = !session.canUndo();

      if (ph === 'read') {
        stopWaitTimer(); renderGroupChips(false);
        $('wp-step-label').textContent = 'Step 1 · Read & Name the Schema (I do)';
        $('wp-prompt').textContent = 'Read the story aloud without guessing from keywords: what is happening to the quantities? (' + info.cue + ')';
        $('wp-next-phase').hidden = false; $('wp-next-phase').textContent = 'Map the bar model together (Space)';
        $('wp-reveal').hidden = true; $('wp-got-it').hidden = true; $('wp-not-yet').hidden = true;
        $('wp-save-group-turn').hidden = true;
      } else if (ph === 'model') {
        stopWaitTimer(); renderGroupChips(false);
        $('wp-step-label').textContent = 'Step 2 · Map the Bar Model Together (We do)';
        $('wp-prompt').textContent = 'Trace each known bar and the missing "?" bar together before choosing an operation.';
        $('wp-next-phase').hidden = false; $('wp-next-phase').textContent = 'Write equation & solve (Space)';
        $('wp-reveal').hidden = true; $('wp-got-it').hidden = true; $('wp-not-yet').hidden = true;
        $('wp-save-group-turn').hidden = true;
      } else if (ph === 'solve') {
        $('wp-step-label').textContent = item.isRecheck ? 'Delayed return · Equation & Solve (You do)' : 'Step 3 · Write Equation & Solve (You do)';
        $('wp-prompt').textContent = rev
          ? 'Check each student’s equation and unit label. Mark Got it or Not yet.'
          : 'Students write the matching equation and answer with its unit label.';
        $('wp-next-phase').hidden = true;
        $('wp-reveal').hidden = rev;
        if (isMulti) {
          renderGroupChips(true);
          $('wp-got-it').hidden = false; $('wp-got-it').textContent = 'All Got it (G)';
          $('wp-not-yet').hidden = true;
          $('wp-save-group-turn').hidden = false;
        } else {
          renderGroupChips(false);
          $('wp-got-it').hidden = false; $('wp-got-it').textContent = 'Got it (G)';
          $('wp-not-yet').hidden = false;
          $('wp-save-group-turn').hidden = true;
        }
        if (!rev) startWaitTimer(); else stopWaitTimer();
      } else if (ph === 'fix') {
        stopWaitTimer(); renderGroupChips(false);
        $('wp-step-label').textContent = 'Correction · Fix a schema miss right away';
        $('wp-prompt').textContent = 'Walk back through the tape diagram together so students see why the operation fits.';
        $('wp-fix-schema').textContent = info.label + ' — ' + info.cue;
        mountMath($('wp-fix-eq'), item.entry.equation);
        $('wp-fix-ans').textContent = item.entry.answer;
        $('wp-next-phase').hidden = true; $('wp-reveal').hidden = true;
        $('wp-got-it').hidden = true; $('wp-not-yet').hidden = true;
        $('wp-save-group-turn').hidden = true;
      }
      if (mathDI) mathDI.renderSupport(doc, 'wp', session, renderLive, resetGroupMarks);
    }

    function finishSession() {
      stopWaitTimer();
      if (shellRecovery) shellRecovery.clear();
      doc.body.classList.remove('wp-board-mode');
      if ($('wp-board-toggle')) $('wp-board-toggle').setAttribute('aria-pressed', 'false');
      lastSummary = session.summary();
      if (mathDI) mathDI.renderEvidence(doc, 'wp', lastSummary);
      firmUpStore = applyOutcomesToFirmUp(firmUpStore, lastSummary.outcomes, { moveOnDays: firmUpStore.moveOnDays });
      persistFirmUpIfOptedIn();
      renderFirmUpBanner();

      $('wp-live').hidden = true;
      $('wp-done').hidden = false;
      scrollIntoViewRespectingMotion(win, $('wp-done'), { block: 'start' });
      var total = lastSummary.outcomes.length;
      $('wp-done-lead').textContent = 'Taught ' + total + (total === 1 ? ' word problem' : ' word problems') + ' (' + activeTitle + '). Save the CSV for Add up results or download the printable bar-model worksheet.';
      announce('Word-problem schema lesson complete. Taught ' + total + (total === 1 ? ' problem.' : ' problems.'));
      var stats = $('wp-stats');
      stats.replaceChildren();
      [
        [String(lastSummary.firstTryRight.length) + ' / ' + total, 'Got it on first try'],
        [String(lastSummary.recheckRight.length), 'Corrected on return'],
        [String(lastSummary.needFirmUp.length), 'Queued for next firm-up']
      ].forEach(function (pair) {
        var box = doc.createElement('div');
        box.className = 'wp-stat';
        var st = doc.createElement('strong'); st.textContent = pair[0];
        var sp = doc.createElement('span'); sp.textContent = pair[1];
        box.appendChild(st); box.appendChild(sp);
        stats.appendChild(box);
      });
      if (lastSummary.needFirmUp.length) {
        $('wp-still-box').hidden = false;
        $('wp-still-list').textContent = lastSummary.needFirmUp.map(function (o) { return '[' + o.entry.schema + '] ' + o.entry.equation; }).join(' · ');
      } else {
        $('wp-still-box').hidden = true;
      }
      if ($('wp-done-lesson-block')) {
        $('wp-done-lesson-block').setAttribute('href', buildLessonBlockHandoffHref(lastSummary && lastSummary.learners));
      }
      if ($('wp-done-secondary')) {
        $('wp-done-secondary').setAttribute('href', buildSecondaryMathHandoffHref(lastSummary && lastSummary.learners));
      }
      if ($('wp-group-breakdown') && win.AlloPacketFamilyNote && typeof win.AlloPacketFamilyNote.renderSmallGroupBreakdownTable === 'function') {
        win.AlloPacketFamilyNote.renderSmallGroupBreakdownTable(doc, $('wp-group-breakdown'), lastSummary, {
          studioPage: 'packets-word-problem-teach.html',
          forwardProblems: true,
          problemLineOf: formatProblemLine,
          labelOf: function (e) { return e ? (e.equation || e.story || '') : ''; },
          offlineQuizHrefOf: function (entries, code) { return buildOfflineQuizHandoffHref(code + ' — Word-Problem Exit Ticket', buildSchemaFormLines(entries)); }
        });
      }
      $('wp-done-status').textContent = '';
    }

    $('wp-start').addEventListener('click', function () {
      var entries = parseProblemLines($('wp-problems').value);
      var useFirmUp = $('wp-include-firmup') && $('wp-include-firmup').checked ? activeFirmUpEntries(firmUpStore) : [];
      if (!entries.length && !useFirmUp.length) {
        $('wp-setup-status').textContent = 'Enter at least one word problem first.';
        return;
      }
      var sel = allPresets().find(function (p) { return p.id === presetSel.value; });
      activeTitle = sel ? sel.title : 'Word-Problem Schemas';
      coverNumbers = false;
      strikeExtra = false;
      session = createSchemaSession(entries, {
        firmUpEntries: useFirmUp,
        firmUpStore: firmUpStore,
        day: todayIso(),
        startAtCheck: !!($('wp-quick-check') && $('wp-quick-check').checked),
        includeTransfer: !!($('wp-include-transfer') && $('wp-include-transfer').checked),
        learners: parseLearnerCodes($('wp-learner').value)
      });
      resetGroupMarks();
      $('wp-setup-status').textContent = '';
      $('wp-setup').hidden = true;
      $('wp-done').hidden = true;
      $('wp-live').hidden = false;
      renderLive();
      scrollIntoViewRespectingMotion(win, $('wp-live'), { block: 'start' });
      announce('Started live word-problem schema lesson: ' + activeTitle + '.');
    });

    function downloadVisualPractice(list, statusEl) {
      var vp = (win && win.AlloPacketMathVisualPractice) || (root && root.AlloPacketMathVisualPractice) || null;
      if (!vp || typeof vp.downloadPracticeHtml !== 'function') {
        if (statusEl) statusEl.textContent = 'Visual practice builder is not loaded.';
        return;
      }
      var entries = list && list.length ? list : parseProblemLines($('wp-problems').value);
      if (!entries.length) { if (statusEl) statusEl.textContent = 'Enter at least one problem first.'; return; }
      var vpItems = entries.map(function (e, i) {
        var info = SCHEMA_INFO[e.schema] || SCHEMA_INFO.total;
        var ansStr = cleanStr(e.answer, 80);
        var mAns = /^(-?\d+(?:\.\d+)?)/.exec(ansStr);
        var accepted = [ansStr];
        if (mAns && accepted.indexOf(mAns[1]) < 0) accepted.push(mAns[1]);
        var diagHints = [];
        var mEq = /(\d+(?:\.\d+)?)\s*([+\-−×*÷/])\s*(\d+(?:\.\d+)?)/.exec(String(e.equation || ''));
        if (mEq && mAns) {
          var n1 = Number(mEq[1]), op = mEq[2], n2 = Number(mEq[3]), ansN = Number(mAns[1]);
          var trap = (op === '-' || op === '−') ? (n1 + n2) : (op === '+' ? Math.abs(n1 - n2) : ((op === '×' || op === '*') ? (n1 + n2) : Math.round(n1 * n2)));
          if (Number.isFinite(trap) && trap !== ansN) {
            diagHints.push({ match: String(trap), code: 'diag_keyword_trap', feedback: 'Check the bar model rather than a keyword — what is known and what is missing?' });
          }
        }
        return {
          id: 'wp-vp-' + String(i + 1).padStart(2, '0'),
          prompt: e.story,
          word: cleanStr(e.equation || e.story, 80),
          target: ansStr,
          acceptedAnswers: accepted,
          answerKind: mAns ? 'number' : 'text',
          svgPrompt: vp.svgToStaticMarkup(buildTapeDiagramSvg(doc, e, false)),
          svgHint: vp.svgToStaticMarkup(buildTapeDiagramSvg(doc, e, false)),
          hintText: info.label + ' — ' + info.cue,
          solutionText: (e.equation ? (e.equation + ' → ') : '') + ansStr,
          tag: info.label,
          diagHints: diagHints
        };
      });
      var res = vp.downloadPracticeHtml(doc, win, {
        prefix: 'wp',
        studioTitle: 'Word-Problem Schemas & Bar Models',
        title: activeTitle + ' — Visual Practice',
        learners: parseLearnerCodes($('wp-learner').value),
        homeLang: langSelect ? String(langSelect.value || '') : '',
        stationBilingual: win.AlloPacketStationBilingual,
        items: vpItems
      });
      if (statusEl) statusEl.textContent = res.ok ? ('Downloaded ' + res.fileName + ' (offline interactive SVG practice).') : 'Download unavailable in this browser.';
    }
    if ($('wp-visual-practice')) $('wp-visual-practice').addEventListener('click', function () { downloadVisualPractice(null, $('wp-setup-status')); });
    if ($('wp-done-visual-practice')) $('wp-done-visual-practice').addEventListener('click', function () { downloadVisualPractice(lastSummary && lastSummary.taughtEntries, $('wp-done-status')); });
    function downloadQuickCheck(list, statusEl) {
      var entries = list && list.length ? list : parseProblemLines($('wp-problems').value);
      if (!entries.length) { if (statusEl) statusEl.textContent = 'Enter at least one problem first.'; return; }
      if (!CORE || typeof CORE.downloadStudioQuickCheck !== 'function') {
        if (statusEl) statusEl.textContent = 'Offline Student Exit Check builder is unavailable on this page.';
        return;
      }
      var langCode = langSelect ? String(langSelect.value || '') : '';
      return CORE.downloadStudioQuickCheck({
        doc: doc,
        win: win,
        prefix: 'wp',
        studioTitle: 'Word-Problem Schemas & Bar Models',
        title: activeTitle + ' — Student Exit Check',
        maxItems: 5,
        learners: parseLearnerCodes($('wp-learner') ? $('wp-learner').value : ''),
        homeLang: langCode,
        stationBilingual: win.AlloPacketStationBilingual,
        mathRender: win.AlloPacketMathRender,
        items: entries.slice(0, 5).map(function (e, i) {
          var info = SCHEMA_INFO[e.schema] || SCHEMA_INFO.total;
          var ansStr = cleanStr(e.answer, 80);
          var mAns = /^(-?\d+(?:\.\d+)?)/.exec(ansStr);
          var accepted = [ansStr];
          if (mAns && accepted.indexOf(mAns[1]) < 0) accepted.push(mAns[1]);
          return {
            id: 'wp-chk-' + String(i + 1).padStart(2, '0'),
            prompt: e.story,
            word: cleanStr(e.equation || e.story, 80),
            target: ansStr,
            acceptedAnswers: accepted,
            answerKind: mAns ? 'number' : 'text',
            svgEl: buildTapeDiagramSvg(doc, e, false),
            tag: info.label
          };
        }),
        statusEl: statusEl
      });
    }
    if ($('wp-exit-check')) $('wp-exit-check').addEventListener('click', function () { downloadQuickCheck(null, $('wp-setup-status')); });
    if ($('wp-done-exit-check')) $('wp-done-exit-check').addEventListener('click', function () {
      var missed = lastSummary && Array.isArray(lastSummary.needFirmUp) && lastSummary.needFirmUp.length
        ? lastSummary.needFirmUp.map(function (o) { return o.entry; }) : null;
      downloadQuickCheck(missed || (lastSummary && lastSummary.taughtEntries), $('wp-done-status'));
    });

    function downloadSheet(list, statusEl) {
      var entries = list && list.length ? list : parseProblemLines($('wp-problems').value);
      if (!entries.length) { if (statusEl) statusEl.textContent = 'Enter at least one problem first.'; return; }
      var html = buildSchemaWorksheetHtml(entries, { title: activeTitle, learners: $('wp-learner').value, cvdPalette: cvdPalette });
      var name = 'Packets-bar-model-worksheet-' + todayIso() + '.html';
      downloadBlob(doc, win, name, html, 'text/html;charset=utf-8');
      if (statusEl) statusEl.textContent = 'Downloaded ' + name + ' (print-ready SVG bar-model worksheet).';
      announce('Downloaded printable bar-model worksheet ' + name + '.');
    }
    $('wp-print-sheet').addEventListener('click', function () { downloadSheet(null, $('wp-setup-status')); });
    $('wp-done-sheet').addEventListener('click', function () { downloadSheet(lastSummary && lastSummary.taughtEntries, $('wp-done-status')); });
    function downloadDocx(list, statusEl) {
      var entries = list && list.length ? list : parseProblemLines($('wp-problems').value);
      if (!entries.length) { if (statusEl) statusEl.textContent = 'Enter at least one problem first.'; return; }
      if (!CORE || typeof CORE.downloadStudioVisualDocx !== 'function') {
        if (statusEl) statusEl.textContent = 'Word (.docx) export is unavailable on this page.';
        return;
      }
      CORE.downloadStudioVisualDocx({
        doc: doc,
        win: win,
        studioKey: 'wp',
        studioLabel: 'Word-Problem Schemas & Bar Models',
        title: activeTitle,
        learners: $('wp-learner') ? $('wp-learner').value : '',
        homeLang: langSelect ? String(langSelect.value || '') : '',
        stationBilingual: win.AlloPacketStationBilingual,
        workspaceType: 'bar_model',
        directions: 'Name the problem schema, label the bar model with known parts and ?, write the equation, and include units.',
        bigIdea: 'Understanding the mathematical relationship in a story — not guessing from keywords — determines the operation.',
        items: entries.map(function (e) {
          var info = SCHEMA_INFO[e.schema] || SCHEMA_INFO.total;
          return {
            prompt: e.story,
            expression: e.equation,
            answer: e.answer,
            note: info.label + ' — ' + (e.equation ? (e.equation + ' → ') : '') + e.answer,
            svgEl: buildTapeDiagramSvg(doc, e, false),
            imageAlt: 'Tape diagram bar model for ' + info.label,
            workspaceType: 'bar_model'
          };
        }),
        statusEl: statusEl
      });
    }
    if ($('wp-download-docx')) $('wp-download-docx').addEventListener('click', function () { downloadDocx(null, $('wp-setup-status')); });
    if ($('wp-done-docx')) $('wp-done-docx').addEventListener('click', function () { downloadDocx(lastSummary && lastSummary.taughtEntries, $('wp-done-status')); });
    if ($('wp-done-family-note')) {
      $('wp-done-family-note').addEventListener('click', function () {
        if (!win.AlloPacketFamilyNote) return;
        var entries = (lastSummary && lastSummary.taughtEntries && lastSummary.taughtEntries.length)
          ? lastSummary.taughtEntries : parseProblemLines($('wp-problems').value);
        var name = 'Packets-word-problem-family-note-' + todayIso() + '.html';
        win.AlloPacketFamilyNote.downloadFamilyNote(doc, win, name, {
          title: activeTitle,
          studioLabel: 'Word-Problem Schemas & Bar Models',
          studioKey: 'wp',
          items: entries.map(function (e) {
            return { primary: (SCHEMA_INFO[e.schema] ? SCHEMA_INFO[e.schema].label : e.schema) + ': ' + (e.equation || e.answer), secondary: e.story };
          }),
          homeTip: 'Ask your child which schema fits each story (Total, Compare, Change, or Equal Groups) BEFORE solving!',
          homeLang: langSelect ? String(langSelect.value || '') : '',
          stationBilingual: win.AlloPacketStationBilingual
        });
        $('wp-done-status').textContent = 'Downloaded ' + name + ' (2-per-page cut-apart family practice slip).';
      });
    }

    function copyFormLinesFor(list, statusEl) {
      var entries = list && list.length ? list : parseProblemLines($('wp-problems').value);
      var text = buildSchemaFormLines(entries);
      if (!text) { if (statusEl) statusEl.textContent = 'Enter at least one problem first.'; return; }
      var doneMsg = 'Copied ' + entries.length + ' auto-graded Google Form questions — paste into Google Drive & Forms Delivery (packets-drive.html) to build a quiz.';
      copyTextOffline(doc, win, text, function () {
        if (statusEl) statusEl.textContent = doneMsg;
      }, function () {
        downloadBlob(doc, win, 'Packets-word-problem-form-quiz-' + todayIso() + '.txt', text + '\n', 'text/plain;charset=utf-8');
        if (statusEl) statusEl.textContent = 'Downloaded Google Form quiz lines (.txt) — paste into packets-drive.html.';
      });
    }
    if ($('wp-copy-form-lines')) $('wp-copy-form-lines').addEventListener('click', function () { copyFormLinesFor(null, $('wp-setup-status')); });
    if ($('wp-done-copy-form')) $('wp-done-copy-form').addEventListener('click', function () { copyFormLinesFor(lastSummary && lastSummary.taughtEntries, $('wp-done-status')); });
    function openDriveForm(list, statusEl) {
      var entries = list && list.length ? list : parseProblemLines($('wp-problems').value);
      var href = buildDriveFormHandoffHref(activeTitle + ' Quick Check', buildSchemaFormLines(entries));
      if (!href) { if (statusEl) statusEl.textContent = 'Enter at least one problem first.'; return; }
      win.location.href = href;
    }
    if ($('wp-open-form-drive')) $('wp-open-form-drive').addEventListener('click', function () { openDriveForm(null, $('wp-setup-status')); });
    if ($('wp-done-open-form')) $('wp-done-open-form').addEventListener('click', function () { openDriveForm(lastSummary && lastSummary.taughtEntries, $('wp-done-status')); });
    function openOfflineQuiz(list, statusEl, suffix) {
      var entries = list && list.length ? list : parseProblemLines($('wp-problems').value);
      var href = buildOfflineQuizHandoffHref(activeTitle + (suffix || ' Exit Ticket'), buildSchemaFormLines(entries));
      if (!href) { if (statusEl) statusEl.textContent = 'Enter at least one problem first.'; return; }
      win.location.href = href;
    }
    if ($('wp-open-offline-quiz')) $('wp-open-offline-quiz').addEventListener('click', function () { openOfflineQuiz(null, $('wp-setup-status'), ' Exit Ticket'); });
    if ($('wp-done-offline-quiz')) $('wp-done-offline-quiz').addEventListener('click', function () {
      var missed = lastSummary && Array.isArray(lastSummary.needFirmUp) && lastSummary.needFirmUp.length
        ? lastSummary.needFirmUp.map(function (o) { return o.entry; }) : null;
      openOfflineQuiz(missed || (lastSummary && lastSummary.taughtEntries), $('wp-done-status'), missed ? ' Firm-Up Exit Ticket' : ' Exit Ticket');
    });

    $('wp-next-phase').addEventListener('click', function () {
      if (!session) return;
      coverNumbers = false;
      var nextPh = session.advancePhase();
      resetGroupMarks();
      renderLive();
      announce('Moved to ' + (nextPh === 'model' ? 'Step 2: Map the bar model together.' : (nextPh === 'solve' ? 'Step 3: Write equation and solve.' : 'next step.')));
    });
    $('wp-reveal').addEventListener('click', function () {
      if (!session) return;
      session.reveal();
      var cur = session.current();
      renderLive();
      announce(cur && cur.entry ? ('Revealed equation and answer: ' + cur.entry.equation + ', ' + cur.entry.answer + '.') : 'Revealed equation and answer.');
    });
    $('wp-got-it').addEventListener('click', function () {
      if (!session) return;
      coverNumbers = false;
      strikeExtra = false;
      session.mark(true);
      resetGroupMarks();
      renderLive();
      announce('Marked Got it.');
    });
    $('wp-not-yet').addEventListener('click', function () {
      if (!session) return;
      coverNumbers = false;
      strikeExtra = false;
      session.mark(false);
      resetGroupMarks();
      renderLive();
      announce('Marked Not yet. Review schema bar model.');
    });
    $('wp-save-group-turn').addEventListener('click', function () {
      if (!session) return;
      coverNumbers = false;
      strikeExtra = false;
      session.markGroup(pendingGroupMarks);
      resetGroupMarks();
      renderLive();
      announce('Recorded small-group marks.');
    });
    $('wp-fix-continue').addEventListener('click', function () {
      if (!session) return;
      coverNumbers = false;
      strikeExtra = false;
      session.advancePhase();
      resetGroupMarks();
      renderLive();
      announce('Continuing to next word problem.');
    });
    if ($('wp-undo')) {
      $('wp-undo').addEventListener('click', function () {
        if (session && session.undo()) { resetGroupMarks(); renderLive(); announce('Undid last mark.'); }
      });
    }
    $('wp-finish-early').addEventListener('click', function () { if (session) finishSession(); });
    $('wp-cancel').addEventListener('click', function () {
      stopWaitTimer(); doc.body.classList.remove('wp-board-mode');
      $('wp-live').hidden = true; $('wp-setup').hidden = false;
      scrollIntoViewRespectingMotion(win, $('wp-setup'), { block: 'start' });
      announce('Returned to word-problem setup.');
    });
    $('wp-teach-again').addEventListener('click', function () {
      $('wp-done').hidden = true; $('wp-setup').hidden = false;
      scrollIntoViewRespectingMotion(win, $('wp-setup'), { block: 'start' });
      announce('Ready to choose another word-problem deck.');
    });
    if ($('wp-reteach-missed')) {
      $('wp-reteach-missed').addEventListener('click', function () {
        var missedEntries = lastSummary && Array.isArray(lastSummary.needFirmUp)
          ? lastSummary.needFirmUp.map(function (o) { return o && o.entry; }).filter(Boolean)
          : [];
        if (!missedEntries.length) return;
        session = createSchemaSession(missedEntries, {
          firmUpEntries: [],
          learners: (lastSummary && Array.isArray(lastSummary.learners) && lastSummary.learners.length)
            ? lastSummary.learners.slice()
            : parseLearnerCodes($('wp-learner').value)
        });
        resetGroupMarks();
        $('wp-done').hidden = true;
        $('wp-setup').hidden = true;
        $('wp-live').hidden = false;
        renderLive();
        scrollIntoViewRespectingMotion(win, $('wp-live'), { block: 'start' });
        announce('Started re-teach session for ' + missedEntries.length + ' missed problem(s).');
      });
    }
    CORE.mountShortcutToggle(doc, $('wp-board-toggle') && $('wp-board-toggle').parentNode, { toggleId: 'wp-board-toggle' });
    $('wp-board-toggle').addEventListener('click', function () {
      var on = doc.body.classList.toggle('wp-board-mode');
      $('wp-board-toggle').setAttribute('aria-pressed', String(on));
      announce(on ? 'Board mode turned on.' : 'Board mode turned off.');
    });
    if ($('wp-text-size')) {
      $('wp-text-size').addEventListener('click', function () {
        var on = doc.body.classList.toggle('wp-text-lg');
        $('wp-text-size').setAttribute('aria-pressed', String(on));
        $('wp-text-size').textContent = on ? 'Normal text (A)' : 'Larger text (A+)';
        announce(on ? 'Larger text turned on.' : 'Normal text restored.');
      });
    }

    CORE.wireStudioShortcuts(doc, {
      prefix: 'wp',
      checkPhase: 'solve',
      advancePhases: ['read', 'model', 'fix'],
      getSession: function () { return session; },
      getPendingMarks: function () { return pendingGroupMarks; },
      renderLive: renderLive,
      announce: announce,
      onAfterUndo: function () { resetGroupMarks(); renderLive(); announce('Undid last mark.'); },
      onAdvance: function (ph) { coverNumbers = false; if (ph === 'fix') strikeExtra = false; session.advancePhase(); resetGroupMarks(); renderLive(); },
      onMarked: function () { coverNumbers = false; strikeExtra = false; resetGroupMarks(); renderLive(); },
      onKey: function (k, ph, ev) {
        if (k === 'v' && ph === 'solve' && session && !session.revealed() && visualShield && visualShield.isHidden()) { ev.preventDefault(); visualShield.toggle(); return true; }
        if (k === 'v' && ph === 'solve' && !session.revealed()) {
          ev.preventDefault();
          if (typeof session.toggleHint === 'function') { session.toggleHint(); renderLive(); }
          return true;
        }
        return false;
      }
    });

    function currentCsv() { return buildSchemaResultCsv(lastSummary, { title: activeTitle }); }
    $('wp-save-csv').addEventListener('click', function () {
      if (!lastSummary) return;
      var name = 'Packets-word-problem-schemas-' + todayIso() + '.csv';
      downloadBlob(doc, win, name, currentCsv(), 'text/csv;charset=utf-8');
      $('wp-done-status').textContent = 'Saved ' + name + ' (readable by Add up results).';
      announce('Saved word-problem results CSV ' + name + '.');
    });
    $('wp-open-results').addEventListener('click', function () {
      if (!lastSummary) return;
      var csv = currentCsv(), name = 'Packets-word-problem-schemas-' + todayIso() + '.csv';
      if (win.AlloPacketHandoff && typeof win.AlloPacketHandoff.redirect === 'function') {
        var bytes = new (win.TextEncoder || TextEncoder)().encode(csv);
        win.AlloPacketHandoff.redirect(
          { name: name, bytes: bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) },
          'packets-results.html', '#import-results'
        ).catch(function () { downloadBlob(doc, win, name, csv, 'text/csv;charset=utf-8'); });
      } else downloadBlob(doc, win, name, csv, 'text/csv;charset=utf-8');
    });
    $('wp-send-drive').addEventListener('click', function () {
      if (!lastSummary) return;
      var csv = currentCsv(), name = 'Packets-word-problem-schemas-' + todayIso() + '.csv';
      if (win.AlloPacketHandoff && typeof win.AlloPacketHandoff.redirect === 'function') {
        var bytes = new (win.TextEncoder || TextEncoder)().encode(csv);
        win.AlloPacketHandoff.redirect(
          { name: name, bytes: bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) },
          'packets-drive.html', '#deliver-file'
        ).catch(function () { downloadBlob(doc, win, name, csv, 'text/csv;charset=utf-8'); });
      } else downloadBlob(doc, win, name, csv, 'text/csv;charset=utf-8');
    });
    $('wp-save-firmup').addEventListener('click', function () {
      var name = 'Packets-wordprob-firmup-' + todayIso() + '.json';
      downloadBlob(doc, win, name, JSON.stringify(firmUpStore, null, 2) + '\n', 'application/json;charset=utf-8');
      $('wp-done-status').textContent = 'Saved ' + name + ' (' + activeFirmUpEntries(firmUpStore).length + ' active firm-up problems).';
    });
    if (SHELL) {
      shellRecovery = SHELL.createSessionRecovery('alloflow-teach-recovery/wp', {
        doc: doc,
        hostEl: $('wp-setup'),
        restore: function (snap) {
          if (snap.preset && $('wp-preset')) $('wp-preset').value = snap.preset;
          if (snap.itemsText && $('wp-problems')) $('wp-problems').value = snap.itemsText;
          if ($('wp-start')) $('wp-start').click();
        }
      });
      shellRecovery.mountPrompt($('wp-setup'), doc);
      SHELL.wireCopyRecapButton(doc, 'wp-copy-summary', function () { return lastSummary ? SHELL.buildDefaultRecapText(lastSummary, { title: activeTitle + ' — Recap', date: todayIso() }) : ''; }, 'wp-done-status');
      visualShield = SHELL.wireAntiSpoilerVisualShield(doc, { prefix: 'wp', visualElId: 'wp-help-visual', isCheckPhase: function () { return !!(session && session.phase() === 'solve'); }, isRevealed: function () { return !!(session && session.revealed()); }, onToggle: function () { if (session && !(typeof session.isDone === 'function' ? session.isDone() : session.done())) renderLive(); } });
    }
  }

  function buildSchemaFormLines(entries) {
    var list = Array.isArray(entries) ? entries : [];
    var schemaKeys = ['total', 'compare', 'change', 'groups'];
    var lines = list.map(function (e) {
      var prompt = cleanStr(e.story, 340).replace(/\|/g, ' - ');
      var ansStr = cleanStr(e.answer, 120).replace(/\|/g, ' - ');
      var mAns = /^(\d+(?:\.\d+)?)(.*)$/.exec(ansStr);
      if (mAns) {
        var ansNum = Number(mAns[1]);
        var unit = mAns[2] || '';
        var cands = [];
        var mEq = /(\d+(?:\.\d+)?)\s*([+\-−×*÷/])\s*(\d+(?:\.\d+)?)/.exec(String(e.equation || ''));
        if (mEq) {
          var n1 = Number(mEq[1]);
          var op = mEq[2];
          var n2 = Number(mEq[3]);
          if (op === '+') cands.push(Math.abs(n1 - n2));
          else if (op === '-' || op === '−') cands.push(n1 + n2);
          else if (op === '×' || op === '*') cands.push(n1 + n2);
          else if (op === '÷' || op === '/') cands.push(Math.round(n1 * n2));
        }
        cands.push(ansNum + 1, ansNum - 1, ansNum + 2, ansNum + 10);
        var distractors = [];
        for (var i = 0; i < cands.length && distractors.length < 3; i++) {
          var v = cands[i];
          if (Number.isFinite(v) && v >= 0 && v !== ansNum && distractors.indexOf(v) < 0) {
            distractors.push(v);
          }
        }
        var bump = 3;
        while (distractors.length < 3) {
          if (distractors.indexOf(ansNum + bump) < 0) distractors.push(ansNum + bump);
          bump += 1;
        }
        return prompt + ' | *' + ansStr + ' | ' + distractors.map(function (d) { return String(d) + unit; }).join(' | ');
      }
      var opts = schemaKeys.map(function (sk) {
        var lbl = SCHEMA_INFO[sk].label;
        return sk === normalizeSchema(e.schema) ? ('*' + lbl) : lbl;
      });
      return 'Which schema matches this story? ' + prompt + ' | ' + opts.join(' | ');
    });
    return mathDI ? mathDI.balanceAnswers(lines) : lines.join('\n');
  }

  function buildDriveFormHandoffHref(title, linesText) { return CORE.buildDriveFormHandoffHref(title, linesText, "Word-Problem Schema Quick Check"); }

  function buildOfflineQuizHandoffHref(title, linesText) { return CORE.buildOfflineQuizHandoffHref(title, linesText, "Word-Problem Schema Exit Ticket"); }

  function buildLessonBlockHandoffHref(learners) { return CORE.buildLessonBlockHandoffHref("math_schema_20", learners); }

  function buildSecondaryMathHandoffHref(learners) {
    return CORE && typeof CORE.buildSecondaryMathHandoffHref === 'function'
      ? CORE.buildSecondaryMathHandoffHref('algebra', 'ms_alg_u1', learners)
      : 'packets-math-secondary.html#strand=algebra&unit=ms_alg_u1';
  }

  var api = {
    FIRMUP_KIND: FIRMUP_KIND,
    SCHEMA_INFO: SCHEMA_INFO,
    PRESETS: PRESETS,
    EXTENDED_PRESETS: EXTENDED_PRESETS,
    parseLearnerCodes: parseLearnerCodes,
    parseProblemLines: parseProblemLines,
    formatProblemLine: formatProblemLine,
    formatProblemLines: formatProblemLines,
    resolveUnknownSlot: resolveUnknownSlot,
    maskStoryNumbers: maskStoryNumbers,
    buildWordProblemTransfer: buildWordProblemTransfer,
    buildTapeDiagramSvg: buildTapeDiagramSvg,
    buildPrintableSvgString: buildPrintableSvgString,
    buildSchemaFormLines: buildSchemaFormLines,
    buildDriveFormHandoffHref: buildDriveFormHandoffHref,
    buildOfflineQuizHandoffHref: buildOfflineQuizHandoffHref,
    buildLessonBlockHandoffHref: buildLessonBlockHandoffHref,
    buildSecondaryMathHandoffHref: buildSecondaryMathHandoffHref,
    normalizeFirmUpStore: normalizeFirmUpStore,
    mergeFirmUpStores: mergeFirmUpStores,
    exportFirmUpStoreJson: exportFirmUpStoreJson,
    activeFirmUpEntries: activeFirmUpEntries,
    applyOutcomesToFirmUp: applyOutcomesToFirmUp,
    createSchemaSession: createSchemaSession,
    buildSchemaResultCsv: buildSchemaResultCsv,
    buildSchemaWorksheetHtml: buildSchemaWorksheetHtml,
    mount: mount
  };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else {
    root.AlloPacketWordProblemTeach = api;
    if (typeof document !== 'undefined') mount(document, root);
  }
})(typeof window !== 'undefined' ? window : globalThis);
