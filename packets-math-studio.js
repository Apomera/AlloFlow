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
    return {
      start: skill ? ('math-studio/Start.html#' + encodeURIComponent(skill.coreId)) : 'math-studio/Start.html',
      worksheets: skill ? ('math-studio/Worksheets.html#' + encodeURIComponent(skill.worksheetId)) : 'math-studio/Worksheets.html',
      groups: skill ? ('math-studio/Groups.html#' + encodeURIComponent(skill.coreId)) : 'math-studio/Groups.html',
      board: skill ? ('math-studio/Board.html#' + encodeURIComponent(skill.coreId)) : 'math-studio/Board.html',
    };
  }

  function applyHashToPage() {
    if (typeof document === 'undefined' || !document) return;
    // Always keep hosted workspace links visible and primary on hosted sites (no 12.5 MB ZIP wall).
    var hosted = document.querySelector('[data-math-studio-hosted]');
    if (hosted) hosted.hidden = false;
    var lead = document.querySelector('[data-math-studio-offline-lead]');
    if (lead) lead.hidden = false;

    var parsed = parseHash(typeof location !== 'undefined' ? location.hash : '');
    var links = buildLinks(parsed);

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
    goStart.textContent = parsed.skill && parsed.skill.isCore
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
