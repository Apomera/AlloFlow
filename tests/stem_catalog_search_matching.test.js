import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

// The hub's tool search used to be a single indexOf of the whole query against
// the haystack, so a multi-word search only hit when the words happened to sit
// adjacent and in that order: "water cycle" found Water Cycle Explorer,
// "water evaporation" found nothing.
//
// These tests run the SHIPPED functions, lifted out of the module by source
// position — they never restate the matching rule, so a regression in the hub
// reds them rather than passing against a private copy of the logic.

const HUB = 'stem_lab/stem_lab_module.js';
const readHost = () => readFileSync(HUB, 'utf8');

function extractBalanced(source, openAt, openChar, closeChar) {
  let depth = 0;
  let quote = null;
  let lineComment = false;
  let blockComment = false;

  for (let i = openAt; i < source.length; i++) {
    const char = source[i];
    const next = source[i + 1];

    if (lineComment) {
      if (char === '\n') lineComment = false;
      continue;
    }
    if (blockComment) {
      if (char === '*' && next === '/') {
        blockComment = false;
        i++;
      }
      continue;
    }
    if (quote) {
      if (char === '\\') {
        i++;
        continue;
      }
      if (char === quote) quote = null;
      continue;
    }
    if (char === '/' && next === '/') {
      lineComment = true;
      i++;
      continue;
    }
    if (char === '/' && next === '*') {
      blockComment = true;
      i++;
      continue;
    }
    if (char === "'" || char === '"' || char === '`') {
      quote = char;
      continue;
    }
    if (char === openChar) depth++;
    if (char === closeChar) {
      depth--;
      if (depth === 0) return source.slice(openAt, i + 1);
    }
  }
  throw new Error('Could not find balanced ' + openChar + closeChar + ' block');
}

// Lift a `function NAME(...) { ... }` declaration out of the hub source.
function extractFunction(source, name) {
  const declaration = new RegExp('function ' + name + '\\s*\\(').exec(source);
  expect(declaration, 'hub no longer declares ' + name).not.toBeNull();
  const openAt = source.indexOf('{', declaration.index);
  const body = extractBalanced(source, openAt, '{', '}');
  return source.slice(declaration.index, openAt) + body;
}

function extractObject(source, declarationText) {
  const at = source.indexOf(declarationText);
  expect(at, 'hub no longer declares ' + declarationText).toBeGreaterThanOrEqual(0);
  const openAt = source.indexOf('{', at);
  return extractBalanced(source, openAt, '{', '}');
}

// Build a sandbox holding the REAL normalizer, the REAL haystack builder and
// the REAL alias table, then expose the shipped per-tool predicate.
function loadMatcher() {
  const source = readHost();
  const sandbox = {
    window: {},
    _showPinnedOnly: false,
    _stemToolIndexById: null,
    expectMissing: null
  };
  const code = [
    'var _searchAliasMap = ' + extractObject(source, 'var _searchAliasMap = {') + ';',
    extractFunction(source, '_normalizeToolSearchText'),
    extractFunction(source, '_stemToolNameHit'),
    extractFunction(source, '_stemToolCatalogText'),
    extractFunction(source, '_localStemToolMatches'),
    'this.localMatches = _localStemToolMatches;',
    extractFunction(source, '_stemToolIndexEntry'),
    extractFunction(source, '_stemToolSearchHaystack'),
    // The predicate closes over _searchWords in the module; recreate that
    // binding here rather than restating the loop.
    'function makeMatcher(query) {',
    '  var _searchLower = _normalizeToolSearchText(query);',
    '  var _searchWords = _searchLower ? _searchLower.split(" ").filter(Boolean) : [];',
    '  ' + extractFunction(source, '_stemToolSearchMatches'),
    '  return { matches: _stemToolSearchMatches, phrase: _searchLower };',
    '}',
    'this.makeMatcher = makeMatcher;',
    // Exercise the actual ranking, station and category passes in order.
    'this.grid = function(_stemToolSearch, _allStemTools, _activeStation, chip) {',
    '  var _stemToolSectionRef = {}, d = { _categoryFilter: chip }, t = function () {};',
    source.slice(source.indexOf('var _searchLower = _normalizeToolSearchText(_stemToolSearch);'),
      source.indexOf('var _cardIndex = 0;', source.indexOf('var _filteredTools = _searchLower'))),
    '  return _filteredTools.map(function (item) { return item.id; });',
    '};',
    'this.haystack = _stemToolSearchHaystack;',
    'this.aliasMap = _searchAliasMap;'
  ].join('\n');
  runInNewContext(code, sandbox);
  return sandbox;
}

// Every tool id in the shipped alias table, as the catalog would present it.
function aliasTools(sandbox) {
  return Object.keys(sandbox.aliasMap).map((id) => ({ id, label: id, desc: '', category: '' }));
}

describe('STEM hub tool search', () => {
  it('finds the five investigations by their full toolbar titles before the tools load', () => {
    const hub = readHost();
    const catalog = hub.lastIndexOf('var _allStemTools = [');
    expect(catalog).toBeGreaterThan(0);
    const titles = {
      probability: 'Probability Lab', musicSynth: 'Music Synthesizer', logicLab: 'Logic Lab',
      volume: '3D Volume Explorer', spaceExplorer: 'Space Explorer'
    };
    const cards = Object.keys(titles).map(id => {
      const at = hub.indexOf("id: '" + id + "'", catalog);
      expect(at, id).toBeGreaterThan(catalog);
      const tile = extractBalanced(hub, hub.lastIndexOf('{', at), '{', '}');
      return runInNewContext('(' + tile + ')', { t: (_, fallback) => fallback });
    });
    const matcher = loadMatcher();
    for (const index of [null, JSON.parse(readFileSync('tool_index.json', 'utf8'))]) {
      matcher.window.ALLO_TOOL_INDEX = index;
      for (const [id, title] of Object.entries(titles)) {
        expect(matcher.grid(title, cards)[0], title).toBe(id);
        expect(matcher.localMatches(title, cards)[0]?.id, title).toBe(id);
      }
    }
  });

  it('finds the avian labs by the activity names learners see before plugins load', () => {
    const hub = readHost();
    const matcher = loadMatcher();
    const queries = {
      birdLab: ['Bird Lab', 'Bird Detective', 'I-Spy', '3D Observatory'],
      raptorHunt: ['Raptor Lab', 'Raptor Hunt', 'Ridge Run', 'Flight School', 'Ride the Thermal']
    };
    const cards = Object.keys(queries).map(id => {
      const start = hub.indexOf("{ id: '" + id + "', icon:");
      expect(start).toBeGreaterThan(0);
      const tile = extractBalanced(hub, start, '{', '}');
      return runInNewContext('(' + tile + ')', { t: (_, fallback) => fallback });
    });
    const index = JSON.parse(readFileSync('tool_index.json', 'utf8'));
    for (const data of [null, index]) {
      matcher.window.ALLO_TOOL_INDEX = data;
      for (const [id, names] of Object.entries(queries)) {
        for (const name of names) {
          expect(matcher.grid(name, cards)[0], name).toBe(id);
          expect(matcher.localMatches(name, cards)[0]?.id, name).toBe(id);
        }
      }
    }
    for (const list of [cards, index.tools]) {
      expect(list.find(t => t.id === 'birdLab').desc).toContain('Bird Detective');
      expect(list.find(t => t.id === 'raptorHunt').desc).toContain('Ridge Run');
    }
  });

  it('lifts the shipped matcher, normalizer and alias table', () => {
    const sandbox = loadMatcher();
    expect(Object.keys(sandbox.aliasMap).length).toBeGreaterThan(20);
    expect(sandbox.haystack({ id: 'waterCycle', label: 'Water Cycle Explorer' }))
      .toContain('water cycle');
  });

  it('still matches an exact phrase', () => {
    const { matches } = loadMatcher().makeMatcher('water cycle');
    expect(matches({ id: 'waterCycle', label: 'Water Cycle Explorer', desc: '' })).toBe(true);
  });

  // The regression itself.
  it('matches words that are present but not adjacent', () => {
    const { matches } = loadMatcher().makeMatcher('water evaporation');
    expect(matches({ id: 'waterCycle', label: 'Water Cycle Explorer', desc: '' })).toBe(true);
  });

  it('matches words typed in any order', () => {
    const { matches } = loadMatcher().makeMatcher('evaporation water');
    expect(matches({ id: 'waterCycle', label: 'Water Cycle Explorer', desc: '' })).toBe(true);
  });

  it('requires EVERY word, so adding a word can only narrow', () => {
    const sandbox = loadMatcher();
    const tool = { id: 'waterCycle', label: 'Water Cycle Explorer', desc: '' };
    expect(sandbox.makeMatcher('water').matches(tool)).toBe(true);
    // "kangaroo" appears nowhere in the water cycle entry.
    expect(sandbox.makeMatcher('water kangaroo').matches(tool)).toBe(false);
  });

  it('does not match a word that is absent from every source', () => {
    const sandbox = loadMatcher();
    const hits = aliasTools(sandbox).filter(sandbox.makeMatcher('zzzznotatool').matches);
    expect(hits).toEqual([]);
  });

  // Realistic two-word teacher queries. Each pair is two real terms from one
  // tool's own alias string that do NOT sit next to each other, which is
  // exactly what the old single-indexOf could not find.
  const REALISTIC = [
    ['water evaporation', 'waterCycle'],
    ['magnet compass', 'magnetism'],
    ['bacteria antibiotic', 'microbiology'],
    ['nutrition vitamins', 'nutritionLab'],
    ['welding defects', 'weldLab'],
    ['echolocation headphones', 'echoTrainer']
  ];

  it.each(REALISTIC)('finds the right tool for %j', (query, expectedId) => {
    const sandbox = loadMatcher();
    const { matches } = sandbox.makeMatcher(query);
    const hits = aliasTools(sandbox).filter(matches).map((tool) => tool.id);
    expect(hits).toContain(expectedId);
  });

  it('leaves every realistic query with at least one result', () => {
    const sandbox = loadMatcher();
    const empty = REALISTIC.filter(([query]) => {
      const { matches } = sandbox.makeMatcher(query);
      return aliasTools(sandbox).filter(matches).length === 0;
    });
    expect(empty).toEqual([]);
  });

  it.each([
    ['دورة المياه', 'دَوْرَةُ الْمِيَاهِ'], ['Probabilité', 'probabilite'],
    ['概率', '概率'], ['確率', '確率'], ['확률', '확률'], ['प्रायिकता', 'प्रायिकता'],
  ])('matches the local name %s in the grid and the offline picker', (label, query) => {
    const sandbox = loadMatcher();
    const { matches, phrase } = sandbox.makeMatcher(query);
    const exact = { id: 'exact', label };
    const unrelated = { id: 'algebra', label: 'Algebra' };
    expect(phrase).toBeTruthy();
    expect(matches(exact)).toBe(true);
    expect(matches(unrelated)).toBe(false);
    const picks = sandbox.localMatches(query, [unrelated, { id: 'related', label: label + ' 2' }, exact]);
    expect(picks.map(item => item.id)).toEqual(['exact', 'related']);
  });

  it('ignores punctuation and repeated spaces', () => {
    const sandbox = loadMatcher();
    const tool = { id: 'waterCycle', label: 'Water Cycle Explorer', desc: '' };
    expect(sandbox.makeMatcher('  water,   cycle  ').matches(tool)).toBe(true);
  });

  it('treats a camelCase id as separate words', () => {
    const sandbox = loadMatcher();
    // The normalizer splits waterCycle -> "water cycle".
    expect(sandbox.haystack({ id: 'waterCycle', label: '', desc: '' })).toContain('water cycle');
  });
});

describe('STEM hub search ranking', () => {
  const tools = [
    { id: 'math', label: 'Math', category: true, chip: 'math' },
    { id: 'numberLine', label: 'Number Line', desc: 'Show fractions' },
    { id: 'fractionViz', label: 'Fraction Lab', aliases: ['fractions'], desc: 'Compare fractions' },
    { id: 'parts', label: 'Parts', desc: 'Use fractions' },
    { id: 'science', label: 'Science', category: true, chip: 'science' },
    { id: 'chemistry', label: 'Mixtures', desc: 'Plot fractions' }
  ];

  it.each(['fraction', '  FRACTIONS!  '])('puts a name or declared alias before mentions for %s', query => {
    const { grid, localMatches } = loadMatcher();
    expect(grid(query, tools)).toEqual(['math', 'fractionViz', 'numberLine', 'parts', 'science', 'chemistry']);
    expect(localMatches(query, tools.filter(tool => !tool.category))[0].id).toBe('fractionViz');
    expect(grid('', tools)).toEqual(tools.map(tool => tool.id));
  });

  it('keeps exact titles, station limits and active chips in force', () => {
    const { grid } = loadMatcher();
    expect(grid('fraction lab', tools)).toEqual(['fractionViz']);
    expect(grid('fraction lab', tools, { tools: ['numberLine'] })).toEqual([]);
    expect(grid('fraction', tools, { tools: ['numberLine'] })).toEqual(['math', 'numberLine']);
    expect(grid('fraction', tools, null, 'science')).toEqual(['science', 'chemistry']);
  });

  it('orders localized titles, exact phrases and scattered mentions within their section', () => {
    const { grid } = loadMatcher();
    const cards = [
      { id: 'scattered', desc: 'cycle of water' },
      { id: 'phrase', desc: 'learn the water cycle' },
      { id: 'title', label: 'Water Cycle Explorer' },
      { id: 'later', label: 'Water Cycle 2', ready: false }
    ];
    expect(grid('water cycle', cards)).toEqual(['title', 'phrase', 'later', 'scattered']);
    expect(grid('概率', [{ id: 'desc', desc: '概率' }, { id: 'tool', label: '概率实验' }])).toEqual(['tool', 'desc']);
    expect(grid('probabilite', [{ id: 'other', desc: 'probabilité' }, { id: 'main', label: 'Probabilité du jour' }])).toEqual(['main', 'other']);
  });

  // The ranking pass floats exact-phrase hits to the top of their own section.
  // It is inline in the render, so this test pins the invariant it must hold:
  // a header is never separated from the tiles that follow it.
  it('keeps the phrase-first partition inside a category run', () => {
    const source = readFileSync(HUB, 'utf8');
    const at = source.indexOf('Float exact-phrase hits to the top');
    expect(at, 'ranking pass is gone').toBeGreaterThanOrEqual(0);
    const region = source.slice(at, at + 1600);
    // It must flush at each header rather than sorting the flat array.
    expect(region).toContain('_flushRun');
    expect(region).not.toMatch(/_filteredTools\.sort\(/);
  });
});
