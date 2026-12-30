'use strict';

/**
 * AlloFlow Messy-PDF Auto-Rescue (Wave 29) — Zero-Egress Deterministic Rescue.
 *
 * 1. deKernHtmlText(html, opts): collapses genuine faux-bold and spaced-letter/time
 *    kerning runs inside visible HTML text nodes ONLY, while preserving code/math/script/
 *    style/pre/svg/textarea blocks, attributes, weekday headers, short ratios/check codes,
 *    Snellen eye charts, and short acronyms.
 * 2. attemptPdfTableRescue(opts): when heuristicsReport flags expected_tables_missing_in_html
 *    (or force: true), runs offline Python pdfplumber via execFileSync (strict arg array,
 *    zero shell) with lines -> text fallback, filters out 1-row/1-col/empty pseudo-tables,
 *    and injects semantic <table> markup with <th scope="col">, &#160; empty cells, and an
 *    explicit draft human-review notice.
 * 3. runMessyPdfAutoRescue(opts): combines both cleanly with before/after reporting.
 *
 * Honesty & Scope: Draft rescue only — NEVER fabricates missing text/values or emits
 * compliance certifications.
 */

const fs = require('node:fs');
const { execFileSync } = require('node:child_process');
const MessyPdfHeuristics = require('./messy_pdf_heuristics.cjs');

const SKIP_TAGS = new Set(['script', 'style', 'math', 'code', 'pre', 'svg', 'textarea', 'noscript']);
const SHORT_CHECK_CODE_RE = /^(?:[YNyn][ \t]){2,}[YNyn]$/;
const SPACED_TIME_RE = /\b(\d)[ \t](\d)[ \t]*:[ \t]*(\d)[ \t](\d)(?:[ \t]*([APap])[ \t]*([Mm]))?\b/g;
const SPACED_SHORT_TIME_RE = /\b(\d)[ \t]*:[ \t]*(\d)[ \t](\d)[ \t]*([APap])[ \t]*([Mm])\b/g;
const SPACED_YEAR_RE = /\b(?:(1)[ \t](9)|(2)[ \t](0))[ \t](\d)[ \t](\d)\b/g;
const SPACED_ALPHA_RUN_RE = /\b(?:[A-Za-z][ \t]){3,}[A-Za-z]\b/g;
const FAUX_BOLD_SPACED_WORD_RE = /\b(?:([A-Za-z])\1{3,}[ \t]+){2,}([A-Za-z])\2{3,}\b/g;
const FAUX_BOLD_RUN_RE = /\b([A-Za-z])\1{3,}\b/g;
const FAUX_BOLD_TOKEN_RE = /([A-Za-z])\1{3,}/g;
const SNELLEN_CONTEXT_RE = /\b(?:snellen|eye\s*chart|visual\s*acuity)\b/i;

// Common English words that must NEVER be fused as the left or right fragment of a mid-word kerning split
const COMMON_SHORT_WORDS = new Set([
  'a', 'an', 'am', 'as', 'at', 'be', 'by', 'do', 'go', 'he', 'hi', 'if', 'in', 'is', 'it', 'me', 'my',
  'no', 'of', 'oh', 'ok', 'on', 'or', 'ox', 'so', 'to', 'up', 'us', 'we',
  'all', 'and', 'any', 'are', 'bad', 'big', 'but', 'can', 'day', 'did', 'due', 'end', 'far', 'few',
  'for', 'get', 'got', 'had', 'has', 'her', 'him', 'his', 'how', 'its', 'let', 'low', 'may', 'new',
  'non', 'not', 'now', 'off', 'old', 'one', 'our', 'out', 'own', 'pay', 'per', 'pre', 'pro', 'put',
  'raw', 'red', 'run', 'saw', 'say', 'see', 'set', 'she', 'six', 'sub', 'sum', 'tax', 'ten', 'the',
  'too', 'top', 'two', 'use', 'via', 'war', 'was', 'way', 'who', 'why', 'win', 'yes', 'yet', 'you',
  'able', 'also', 'area', 'back', 'base', 'been', 'best', 'bill', 'body', 'book', 'both', 'call',
  'care', 'case', 'city', 'code', 'come', 'cost', 'data', 'date', 'days', 'does', 'done', 'down',
  'each', 'east', 'even', 'ever', 'exam', 'face', 'fact', 'fall', 'fast', 'fees', 'file', 'fill',
  'find', 'fine', 'five', 'food', 'form', 'four', 'free', 'from', 'full', 'fund', 'gain', 'gave',
  'give', 'goal', 'good', 'grow', 'half', 'hall', 'hand', 'hard', 'have', 'head', 'hear', 'help',
  'here', 'high', 'hold', 'home', 'hope', 'hour', 'idea', 'info', 'into', 'item', 'join', 'just',
  'keep', 'kept', 'kind', 'knew', 'know', 'lack', 'land', 'last', 'late', 'lead', 'left', 'less',
  'life', 'like', 'line', 'link', 'list', 'live', 'loan', 'long', 'look', 'loss', 'made', 'mail',
  'main', 'make', 'many', 'mark', 'mass', 'math', 'mean', 'meet', 'menu', 'mile', 'mind', 'mode',
  'more', 'most', 'move', 'much', 'must', 'name', 'near', 'need', 'next', 'nine', 'none', 'note',
  'once', 'only', 'open', 'oral', 'over', 'page', 'paid', 'pair', 'part', 'pass', 'past', 'path',
  'peer', 'plan', 'play', 'plus', 'poll', 'poor', 'port', 'post', 'prep', 'pure', 'push', 'quit',
  'rate', 'read', 'real', 'rest', 'rich', 'rise', 'risk', 'road', 'role', 'room', 'rule', 'safe',
  'said', 'sale', 'same', 'save', 'scan', 'self', 'sell', 'send', 'sent', 'show', 'side', 'sign',
  'site', 'size', 'skip', 'slow', 'snow', 'soft', 'soil', 'sold', 'sole', 'some', 'soon', 'sort',
  'span', 'spot', 'star', 'stay', 'step', 'stop', 'such', 'suit', 'sure', 'take', 'talk', 'tall',
  'task', 'team', 'tell', 'term', 'test', 'text', 'than', 'that', 'them', 'then', 'they', 'this',
  'thus', 'time', 'told', 'tone', 'took', 'tool', 'town', 'tree', 'trim', 'trip', 'true', 'turn',
  'type', 'unit', 'upon', 'used', 'user', 'uses', 'vary', 'very', 'view', 'vote', 'wage', 'wait',
  'walk', 'wall', 'want', 'warm', 'warn', 'wash', 'wave', 'weak', 'wear', 'week', 'well', 'went',
  'were', 'west', 'what', 'when', 'whom', 'wide', 'wife', 'wild', 'will', 'wind', 'wine', 'wing',
  'wire', 'wise', 'wish', 'with', 'wood', 'word', 'wore', 'work', 'wrap', 'yard', 'year', 'your',
  'zero', 'zone', 'about', 'above', 'after', 'again', 'among', 'apply', 'audit', 'based', 'basic',
  'board', 'brief', 'bring', 'build', 'carry', 'cause', 'chair', 'chart', 'check', 'child', 'claim',
  'class', 'clean', 'clear', 'close', 'color', 'count', 'court', 'cover', 'cross', 'daily', 'death',
  'draft', 'drive', 'early', 'earth', 'eight', 'email', 'enter', 'entry', 'equal', 'error', 'event',
  'every', 'exact', 'exist', 'extra', 'field', 'fifth', 'fifty', 'final', 'first', 'fixed', 'floor',
  'focus', 'force', 'forth', 'forty', 'found', 'frame', 'front', 'fully', 'given', 'grade', 'grant',
  'graph', 'great', 'green', 'group', 'guide', 'heard', 'heart', 'heavy', 'hours', 'house', 'human',
  'image', 'index', 'inner', 'input', 'issue', 'items', 'joint', 'judge', 'known', 'label', 'labor',
  'large', 'later', 'layer', 'learn', 'lease', 'least', 'leave', 'legal', 'level', 'light', 'limit',
  'local', 'logic', 'lower', 'major', 'maker', 'march', 'match', 'media', 'merit', 'meter', 'minor',
  'minus', 'mixed', 'model', 'money', 'month', 'moral', 'motor', 'mount', 'needs', 'never', 'newly',
  'night', 'ninth', 'north', 'noted', 'notes', 'novel', 'nurse', 'occur', 'offer', 'often', 'older',
  'order', 'other', 'ought', 'outer', 'owner', 'pages', 'panel', 'paper', 'party', 'patch', 'pause',
  'peace', 'phase', 'phone', 'photo', 'piece', 'pilot', 'pitch', 'place', 'plain', 'plane', 'plant',
  'plate', 'point', 'pound', 'power', 'press', 'price', 'pride', 'prime', 'print', 'prior', 'prize',
  'proof', 'proud', 'prove', 'pupil', 'quick', 'quiet', 'quite', 'quote', 'radio', 'raise', 'range',
  'rapid', 'ratio', 'reach', 'react', 'ready', 'refer', 'right', 'river', 'round', 'route', 'royal',
  'rural', 'scale', 'scene', 'scope', 'score', 'sense', 'serve', 'seven', 'shall', 'shape', 'share',
  'sharp', 'sheet', 'shelf', 'shell', 'shift', 'short', 'shown', 'sight', 'since', 'sixth', 'sixty',
  'sized', 'skill', 'sleep', 'slide', 'small', 'smart', 'smile', 'solid', 'solve', 'sorry', 'sound',
  'south', 'space', 'spare', 'speak', 'speed', 'spend', 'spent', 'split', 'spoke', 'sport', 'staff',
  'stage', 'stake', 'stand', 'start', 'state', 'stays', 'steam', 'steel', 'stick', 'still', 'stock',
  'stone', 'stood', 'store', 'storm', 'story', 'strip', 'stuck', 'study', 'stuff', 'style', 'sugar',
  'suite', 'super', 'sweet', 'table', 'taken', 'taste', 'taxes', 'teach', 'terms', 'thank', 'their',
  'theme', 'there', 'these', 'thick', 'thing', 'think', 'third', 'those', 'three', 'threw', 'throw',
  'tight', 'times', 'title', 'today', 'topic', 'total', 'touch', 'tough', 'tower', 'track', 'trade',
  'train', 'treat', 'trend', 'trial', 'tried', 'tries', 'truck', 'truly', 'trust', 'truth', 'twice',
  'under', 'undue', 'union', 'unity', 'until', 'upper', 'upset', 'urban', 'usage', 'usual', 'valid',
  'value', 'video', 'virus', 'visit', 'vital', 'voice', 'waste', 'watch', 'water', 'wheel', 'where',
  'which', 'while', 'white', 'whole', 'whose', 'woman', 'women', 'world', 'worry', 'worse', 'worst',
  'worth', 'would', 'wound', 'write', 'wrong', 'wrote', 'yield', 'young', 'youth',
]);

// High-confidence truncated-stem / impossible-fragment patterns observed in broken PDF kerning layers
// (e.g. "accred itation", "ev aluation", "se lf-governing", "constitue ncy", "Portla nd", "governme nt").
const KERNING_EXACT_PAIR_MAP = new Map([
  ['accred|itation', 'accreditation'],
  ['accred|ited', 'accredited'],
  ['accred|iting', 'accrediting'],
  ['ev|aluation', 'evaluation'],
  ['ev|aluations', 'evaluations'],
  ['ev|aluate', 'evaluate'],
  ['ev|aluated', 'evaluated'],
  ['ev|aluating', 'evaluating'],
  ['se|lf', 'self'],
  ['constitue|ncy', 'constituency'],
  ['constitue|ncies', 'constituencies'],
  ['constitue|nt', 'constituent'],
  ['constitue|nts', 'constituents'],
  ['portla|nd', 'portland'],
  ['governme|nt', 'government'],
  ['governme|ntal', 'governmental'],
  ['departme|nt', 'department'],
  ['departme|ntal', 'departmental'],
  ['manageme|nt', 'management'],
  ['developme|nt', 'development'],
  ['environme|nt', 'environment'],
  ['requireme|nt', 'requirement'],
  ['requireme|nts', 'requirements'],
  ['assessme|nt', 'assessment'],
  ['assessme|nts', 'assessments'],
  ['improveme|nt', 'improvement'],
  ['achieveme|nt', 'achievement'],
  ['institutio|n', 'institution'],
  ['institutio|nal', 'institutional'],
  ['institutio|ns', 'institutions'],
  ['organizatio|n', 'organization'],
  ['organizatio|nal', 'organizational'],
  ['administratio|n', 'administration'],
  ['educatio|n', 'education'],
  ['educatio|nal', 'educational'],
  ['communicatio|n', 'communication'],
  ['informati|on', 'information'],
  ['univer|sity', 'university'],
  ['universi|ty', 'university'],
  ['studen|t', 'student'],
  ['studen|ts', 'students'],
  ['progra|m', 'program'],
  ['progra|ms', 'programs'],
  ['committ|ee', 'committee'],
  ['commu|nity', 'community'],
  ['represe|ntative', 'representative'],
]);

// Known impossible-standalone suffix fragments that ONLY arise from mid-word kerning splits in English prose
const IMPOSSIBLE_SPLIT_SUFFIX_RE = /^(?:itation|itations|aluation|aluations|ncy|ncies|tion|tions|tional|sion|sions|ment|ments|mental|ness|nesses|ity|ities|ility|ilities|ative|atives|ively|ization|izations|isation|isations|izing|ising|ograph|ography|ological|ology|ically|ical|ious|eous|uous|tial|cial|cian|cians|ward|wards|ship|ships|hood|esque|able|ably|ible|ibly|ance|ances|ence|ences|ancy|ency|atory|itory|atory|ering|ered|ening|ened)$/;
// Known impossible-standalone left fragments (2-3 letters ending in impossible English cluster or bare non-word stem)
const IMPOSSIBLE_SPLIT_PREFIX_RE = /^(?:se|ev|accred|constitue|portla|universi|institutio|organizatio|administratio|governme|departme|developme|manageme|environme|requireme|assessme|communicatio|informati|educatio|represe|committ|stude|progr|facul|curric|acade|finan|opera|respo|compl|imple|coord|strat|stand|polic|proce|regul|maint|susta|impro|achie|effec|effic|signi|appro|avail|neces|relev|indiv|colle|commu|publi|priva|nati|regio|feder|inter|multi|trans|subcu|subcutane)$/i;

// Legitimate hyphenated prefixes / compounds that must NEVER be de-hyphenated by wrap-hyphen repair
const VALID_HYPHEN_PREFIX_RE = /^(?:self|non|pre|post|re|co|ex|sub|mid|anti|auto|bi|bio|counter|cross|cyber|de|e|eco|extra|full|half|high|in|inter|intra|low|macro|meta|micro|mini|mis|multi|neo|off|on|out|over|pan|para|part|pro|pseudo|quasi|semi|short|long|single|double|triple|two|three|four|five|six|seven|eight|nine|ten|time|top|trans|ultra|un|under|up|vice|well|wide|year|day|week|month|state|school|grade|level|age|cost|risk|data|tax|web|pdf|ai|udl|wcag|ada)$/i;
const VALID_HYPHEN_SUFFIX_RE = /^(?:based|free|wide|level|term|time|year|years|day|days|old|up|down|out|in|on|off|by|to|of|for|at|with|only|side|line|rate|scale|size|style|type|form|made|built|led|run|set|fit|end|way|room|page|step|part|plan|work|use|used|related|specific|oriented|focused|driven|ready|safe|friendly|compliant|approved|funded|owned|operated|supported|governed|governing|directed|managed|controlled|regulated|centered|centred|informed|guided|aware|sensitive|responsive|inclusive|accessible)$/i;

function preserveCaseJoin(left, right) {
  return left + right;
}

/**
 * Deterministically repairs mid-word kerning splits ("accred itation" -> "accreditation",
 * "ev aluation" -> "evaluation", "se lf-governing" -> "self-governing", "constitue ncy" -> "constituency")
 * using strict non-word guards so real words, acronyms, and proper phrases are never fused.
 */
function repairMidWordKerningSplits(text) {
  let replacements = 0;
  const samples = [];
  const record = (before, after) => {
    if (before === after) return;
    replacements += 1;
    if (samples.length < 20) samples.push({ before, after });
  };

  // Match adjacent alphabetic fragments using a lookahead for the right half so overlapping pairs
  // (e.g. "Our se lf-governing accred itation ev aluation") are EVERY adjacent pair checked, not skipped!
  let out = String(text || '');
  const pairRe = /\b([A-Za-z]{2,14})[ \t](?=([a-z]{1,12})(-[A-Za-z]+)?\b)/g;
  // Iterative left-to-right scan so joining left+right consumes both tokens without skipping the next pair
  let result = '';
  let lastIdx = 0;
  let m;
  while ((m = pairRe.exec(out)) !== null) {
    const left = m[1];
    const right = m[2];
    const tail = m[3] || '';
    const lLow = left.toLowerCase();
    const rLow = right.toLowerCase();
    let shouldJoin = false;
    if (!/^[A-Z]{2,}$/.test(left)) {
      const exactKey = `${lLow}|${rLow}`;
      if (KERNING_EXACT_PAIR_MAP.has(exactKey)) {
        shouldJoin = true;
      } else if (!COMMON_SHORT_WORDS.has(lLow) && !COMMON_SHORT_WORDS.has(rLow)) {
        if (IMPOSSIBLE_SPLIT_SUFFIX_RE.test(rLow) && left.length >= 3) {
          shouldJoin = true;
        } else if (IMPOSSIBLE_SPLIT_PREFIX_RE.test(lLow) && rLow.length >= 2 && rLow.length <= 8) {
          shouldJoin = true;
        }
      }
    }
    if (shouldJoin) {
      const fullEnd = m.index + m[0].length + right.length + tail.length;
      const whole = out.slice(m.index, fullEnd);
      const joined = preserveCaseJoin(left, right) + tail;
      record(whole, joined);
      result += out.slice(lastIdx, m.index) + joined;
      lastIdx = fullEnd;
      pairRe.lastIndex = fullEnd;
    }
  }
  out = lastIdx > 0 ? (result + out.slice(lastIdx)) : out;

  return { text: out, replacements, samples };
}

/**
 * Deterministically repairs PDF line-wrap hyphenation artifacts ("subcutane- ous" -> "subcutaneous",
 * "bed- pan" -> "bedpan", "docu- ment" -> "document") while strictly preserving legitimate hyphenated
 * compounds ("self-governing", "well-known", "evidence-based", "co-op", "first-year", "X-ray").
 */
function repairLineWrapHyphenation(text) {
  let replacements = 0;
  const samples = [];
  const record = (before, after) => {
    if (before === after) return;
    replacements += 1;
    if (samples.length < 20) samples.push({ before, after });
  };

  // Require whitespace AFTER the hyphen (or soft-hyphen \u00AD) — genuine hyphenated compounds in prose
  // do NOT have a space after the hyphen ("self-governing" has no space; "subcutane- ous" does!).
  // Also preserve hanging coordinate compounds like "short- and long-term" or "pre- or post-test".
  const out = String(text || '').replace(/\b([A-Za-z]{2,18})(?:-\s+|\u00AD\s*)([a-z]{2,14})\b/g, (whole, left, right) => {
    const lLow = left.toLowerCase();
    const rLow = right.toLowerCase();
    // Preserve coordinate ellipsis phrases ("short- and", "pre- or", "full- to")
    if (/^(?:and|or|nor|to|vs|versus|through|thru)$/i.test(rLow)) return whole;
    // Preserve ALL-CAPS prefix codes ("COVID- 19", "US- based")
    if (/^[A-Z]{2,}$/.test(left)) return whole;
    // Preserve known valid hyphenated compound prefixes/suffixes (normalize space out as hyphen instead of fusing)
    if (VALID_HYPHEN_PREFIX_RE.test(lLow) || VALID_HYPHEN_SUFFIX_RE.test(rLow)) return whole;
    // Both halves common standalone words? Only fuse known closed compounds (like "bed- pan" -> "bedpan")
    const CLOSED_COMPOUND_PAIRS = new Set([
      'bed|pan', 'bed|side', 'hand|book', 'note|book', 'work|sheet', 'work|book', 'class|room',
      'bath|room', 'rest|room', 'care|giver', 'care|givers', 'health|care', 'child|care',
      'home|work', 'team|work', 'frame|work', 'net|work', 'web|site', 'check|list', 'drop|down',
      'over|view', 'out|come', 'out|comes', 'feed|back', 'back|ground', 'dead|line', 'guide|line',
      'guide|lines', 'time|line', 'base|line', 'head|line', 'foot|note', 'end|note', 'data|base',
      'spread|sheet', 'key|board', 'screen|shot', 'life|span', 'mean|while', 'there|fore',
      'how|ever', 'more|over', 'further|more', 'never|theless', 'nonethe|less', 'other|wise',
      'some|times', 'every|one', 'any|one', 'some|one', 'every|thing', 'any|thing', 'some|thing',
      'through|out', 'with|out', 'with|in', 'under|stand', 'under|standing', 'under|graduate',
    ]);
    if (CLOSED_COMPOUND_PAIRS.has(`${lLow}|${rLow}`)) {
      const joined = left + right;
      record(whole, joined);
      return joined;
    }
    if (COMMON_SHORT_WORDS.has(lLow) && COMMON_SHORT_WORDS.has(rLow)) return whole;
    // At least one side is a non-word stem/suffix (e.g. "subcutane- ous", "assess- ment", "docu- ment", "comprehen- sive")
    const joined = left + right;
    record(whole, joined);
    return joined;
  });

  return { text: out, replacements, samples };
}

const PY_EXTRACT_TABLES_SCRIPT = [
  'import json, sys',
  'try:',
  '    import pdfplumber',
  'except Exception as exc:',
  '    print(json.dumps({"ok": False, "reason": "pdfplumber_unavailable", "error": str(exc)[:200]}))',
  '    sys.exit(0)',
  'pdf_path = sys.argv[1]',
  'max_tables = int(sys.argv[2]) if len(sys.argv) > 2 else 40',
  'def clean_cell(val):',
  '    if val is None:',
  '        return ""',
  '    return " ".join(str(val).replace("\\r", " ").replace("\\n", " ").split())',
  'def is_good_table(rows, strategy):',
  '    cleaned = [[clean_cell(c) for c in (r or [])] for r in (rows or [])]',
  '    cleaned = [r for r in cleaned if any(c for c in r)]',
  '    if len(cleaned) < 2:',
  '        return None',
  '    max_cols = max(len(r) for r in cleaned)',
  '    if max_cols < 2:',
  '        return None',
  '    norm = [r + [""] * (max_cols - len(r)) for r in cleaned]',
  '    non_empty = sum(1 for r in norm for c in r if c)',
  '    if non_empty < 2:',
  '        return None',
  '    if strategy == "text":',
  '        avg_len = sum(len(c) for r in norm for c in r if c) / max(1, non_empty)',
  '        if avg_len > 120:',
  '            return None',
  '        populated_cols = sum(1 for ci in range(max_cols) if sum(1 for r in norm if r[ci]) >= 2)',
  '        if populated_cols < 2:',
  '            return None',
  '    return norm',
  'out = []',
  'seen = set()',
  'strategies_used = []',
  'with pdfplumber.open(pdf_path) as pdf:',
  '    for pno, page in enumerate(pdf.pages, start=1):',
  '        if len(out) >= max_tables:',
  '            break',
  '        page_found = 0',
  '        for strat, settings in [("lines", None), ("text", {"vertical_strategy": "text", "horizontal_strategy": "text", "snap_tolerance": 3, "join_tolerance": 3})]:',
  '            if page_found > 0 and strat == "text":',
  '                break',
  '            raw_tables = page.extract_tables() if settings is None else page.extract_tables(table_settings=settings)',
  '            for raw in (raw_tables or []):',
  '                if len(out) >= max_tables:',
  '                    break',
  '                norm = is_good_table(raw, strat)',
  '                if not norm:',
  '                    continue',
  '                sig = json.dumps(norm, ensure_ascii=False)',
  '                if sig in seen:',
  '                    continue',
  '                seen.add(sig)',
  '                out.append({"page": pno, "strategy": strat, "rows": norm})',
  '                if strat not in strategies_used:',
  '                    strategies_used.append(strat)',
  '                page_found += 1',
  'print(json.dumps({"ok": True, "tables": out, "strategies": strategies_used}, ensure_ascii=False))',
].join('\n');

function escapeHtml(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function isShortCheckCode(run) {
  return SHORT_CHECK_CODE_RE.test(String(run || '').trim());
}

function collapseSpacedAlpha(run) {
  const letters = run.split(/[ \t]+/);
  let upperPrefix = 0;
  while (upperPrefix < letters.length && /^[A-Z]$/.test(letters[upperPrefix])) {
    upperPrefix += 1;
  }
  if (upperPrefix >= 3 && upperPrefix < letters.length && /^[a-z]$/.test(letters[upperPrefix])) {
    return letters.slice(0, upperPrefix - 1).join('') + ' ' + letters.slice(upperPrefix - 1).join('');
  }
  return letters.join('');
}

function deKernTextNode(rawText, opts) {
  const preserveEyeChart = opts.preserveEyeChart !== false;
  if (!rawText || !rawText.trim()) return { text: rawText, replacements: 0, samples: [] };
  if (opts.inEyeChart && preserveEyeChart) return { text: rawText, replacements: 0, samples: [] };

  let replacements = 0;
  const samples = [];
  const record = (before, after) => {
    if (before === after) return;
    replacements += 1;
    if (samples.length < 20) samples.push({ before, after });
  };

  const out = rawText
    .split(/(\r?\n)/)
    .map((segment) => {
      if (!segment || /^\r?\n$/.test(segment)) return segment;
      const trimmed = segment.trim();
      if (!trimmed) return segment;
      if (MessyPdfHeuristics.isCalendarWeekdayRun(trimmed)) return segment;
      if (isShortCheckCode(trimmed)) return segment;
      if (preserveEyeChart && MessyPdfHeuristics.isSnellenEyeChartLine(trimmed)) return segment;

      let line = segment;

      // 1. Spaced times ("1 2 : 2 5 P M" -> "12:25 PM", "9 : 0 0 A M" -> "9:00 AM")
      line = line.replace(SPACED_TIME_RE, (m, h1, h2, m1, m2, ap, am) => {
        const meridiem = ap && am ? ` ${(ap + am).toUpperCase()}` : '';
        const next = `${h1}${h2}:${m1}${m2}${meridiem}`;
        record(m, next);
        return next;
      });
      line = line.replace(SPACED_SHORT_TIME_RE, (m, h1, m1, m2, ap, am) => {
        const next = `${h1}:${m1}${m2} ${(ap + am).toUpperCase()}`;
        record(m, next);
        return next;
      });

      // 2. Spaced 4-digit plausible years ("1 9 9 8" -> "1998", "2 0 2 6" -> "2026")
      // Deliberately restricted to 19xx/20xx so Likert/rubric scales ("1 2 3 4") are never merged.
      line = line.replace(SPACED_YEAR_RE, (m, y1a, y2a, y1b, y2b, d3, d4) => {
        const prefix = y1a ? `${y1a}${y2a}` : `${y1b}${y2b}`;
        const next = `${prefix}${d3}${d4}`;
        record(m, next);
        return next;
      });

      // 3. Faux-bold stacked repeats: collapse 3+ adjacent faux-bold letter runs into a single word
      // ("BBBB EEEE LLLL" -> "BEL", "BBBB EEEE LLLL LLLL" -> "BELL"), then handle standalone/mixed runs.
      line = line.replace(FAUX_BOLD_SPACED_WORD_RE, (m) => {
        const next = m.split(/[ \t]+/).map((tok) => tok[0]).join('');
        record(m, next);
        return next;
      });
      line = line.replace(FAUX_BOLD_RUN_RE, (m, ch) => {
        record(m, ch);
        return ch;
      });
      line = line.replace(/\S+/g, (tok) => {
        const blocks = tok.match(FAUX_BOLD_TOKEN_RE);
        if (blocks && blocks.length >= 2) {
          const next = tok.replace(FAUX_BOLD_TOKEN_RE, '$1');
          record(tok, next);
          return next;
        }
        return tok;
      });

      // 4. Spaced-letter words (4+ single letters) while preserving weekday rows,
      // Y/N check codes, Snellen lines, and short <= 3-letter acronyms (e.g. "U S A").
      line = line.replace(SPACED_ALPHA_RUN_RE, (m) => {
        if (MessyPdfHeuristics.isCalendarWeekdayRun(m)) return m;
        if (isShortCheckCode(m)) return m;
        if (preserveEyeChart && MessyPdfHeuristics.isSnellenEyeChartLine(m)) return m;
        const next = collapseSpacedAlpha(m);
        record(m, next);
        return next;
      });

      // 5. Optional deterministic mid-word kerning split repair ("accred itation", "se lf-governing", "ev aluation")
      if (opts.repairMidWordSplits !== false) {
        const mw = repairMidWordKerningSplits(line);
        if (mw.replacements > 0) {
          line = mw.text;
          replacements += mw.replacements;
          for (const s of mw.samples) if (samples.length < 20) samples.push(s);
        }
      }

      // 6. Optional deterministic line-wrap hyphenation repair ("subcutane- ous", "bed- pan")
      if (opts.repairLineWrapHyphens !== false) {
        const hy = repairLineWrapHyphenation(line);
        if (hy.replacements > 0) {
          line = hy.text;
          replacements += hy.replacements;
          for (const s of hy.samples) if (samples.length < 20) samples.push(s);
        }
      }

      return line;
    })
    .join('');

  return { text: out, replacements, samples };
}

/**
 * Collapses faux-bold & spaced-letter/time kerning runs inside visible HTML text nodes ONLY.
 * Never mutates tag attributes or content inside <script>, <style>, <math>, <code>, <pre>,
 * <svg>, <textarea>, or <noscript>.
 */
function deKernHtmlText(html, opts = {}) {
  const src = String(html || '');
  if (!src) return { html: '', replacements: 0, samples: [] };
  const preserveEyeChart = opts.preserveEyeChart !== false;
  const globalEyeChartDoc = Boolean(opts.inEyeChart);

  const tokenRe = /(<!--[\s\S]*?-->|<\/?[a-zA-Z][a-zA-Z0-9:-]*(?:\s+(?:[^>"']+|"[^"]*"|'[^']*')*)?\s*\/?>)/g;
  const skipStack = [];
  let inFigcaption = false;
  let figcaptionBuffer = '';
  let figcaptionEyeChart = false;
  const parts = [];
  let lastIdx = 0;
  let totalReplacements = 0;
  const allSamples = [];

  const pushText = (txt) => {
    if (!txt) return;
    if (skipStack.length > 0) {
      parts.push(txt);
      return;
    }
    const res = deKernTextNode(txt, {
      preserveEyeChart,
      inEyeChart: globalEyeChartDoc || figcaptionEyeChart || (inFigcaption && SNELLEN_CONTEXT_RE.test(figcaptionBuffer + txt)),
      repairMidWordSplits: opts.repairMidWordSplits !== false,
      repairLineWrapHyphens: opts.repairLineWrapHyphens !== false,
    });
    parts.push(res.text);
    totalReplacements += res.replacements;
    for (const s of res.samples) {
      if (allSamples.length < 20) allSamples.push(s);
    }
    if (inFigcaption) figcaptionBuffer += txt;
  };

  let m;
  while ((m = tokenRe.exec(src)) !== null) {
    if (m.index > lastIdx) {
      pushText(src.slice(lastIdx, m.index));
    }
    const tag = m[0];
    parts.push(tag);
    lastIdx = m.index + tag.length;

    if (tag.startsWith('<!--')) continue;
    const closeMatch = /^<\/([a-zA-Z][a-zA-Z0-9:-]*)/.exec(tag);
    if (closeMatch) {
      const name = closeMatch[1].toLowerCase();
      if (SKIP_TAGS.has(name) && skipStack.length > 0 && skipStack[skipStack.length - 1] === name) {
        skipStack.pop();
      } else if (name === 'figcaption') {
        inFigcaption = false;
        figcaptionBuffer = '';
        figcaptionEyeChart = false;
      }
      continue;
    }
    const openMatch = /^<([a-zA-Z][a-zA-Z0-9:-]*)/.exec(tag);
    if (openMatch && !/\/>\s*$/.test(tag)) {
      const name = openMatch[1].toLowerCase();
      if (SKIP_TAGS.has(name)) {
        skipStack.push(name);
      } else if (name === 'figcaption') {
        inFigcaption = true;
        figcaptionBuffer = '';
        figcaptionEyeChart = SNELLEN_CONTEXT_RE.test(tag);
      }
    }
  }
  if (lastIdx < src.length) {
    pushText(src.slice(lastIdx));
  }

  return { html: parts.join(''), replacements: totalReplacements, samples: allSamples };
}

function countHtmlTables(html) {
  const m = String(html || '').match(/<table\b/gi);
  return m ? m.length : 0;
}

function normalizeHeuristicsReasons(heuristicsReport, htmlTables, pdfMeta) {
  const reasons = new Set();
  const hr = heuristicsReport && typeof heuristicsReport === 'object' ? heuristicsReport : {};
  if (Array.isArray(hr.reasons)) {
    for (const r of hr.reasons) if (typeof r === 'string' && r.trim()) reasons.add(r.trim());
  }
  if (Array.isArray(hr.rescueReasons)) {
    for (const r of hr.rescueReasons) if (typeof r === 'string' && r.trim()) reasons.add(r.trim());
  }
  if (hr.expectedTablesMissing === true && htmlTables === 0) {
    reasons.add('expected_tables_missing_in_html');
  }
  if (pdfMeta && pdfMeta.expectsTables === true && htmlTables === 0) {
    reasons.add('expected_tables_missing_in_html');
  }
  return [...reasons];
}

function buildRescuedTableSection(tables) {
  const blocks = tables.map((tbl, idx) => {
    const rows = tbl.rows || [];
    const headerRow = rows[0] || [];
    const bodyRows = rows.slice(1);
    const ths = headerRow
      .map((cell) => `<th scope="col">${cell ? escapeHtml(cell) : '&#160;'}</th>`)
      .join('');
    const trs = bodyRows
      .map((row) => `<tr>${row.map((cell) => `<td>${cell ? escapeHtml(cell) : '&#160;'}</td>`).join('')}</tr>`)
      .join('');
    const caption = `Recovered Table ${idx + 1} (Source Page ${tbl.page})`;
    return [
      '  <div class="table-wrap">',
      '    <table>',
      `      <caption>${escapeHtml(caption)}</caption>`,
      `      <thead><tr>${ths}</tr></thead>`,
      `      <tbody>${trs}</tbody>`,
      '    </table>',
      '  </div>',
    ].join('\n');
  });

  return [
    '<section class="allo-auto-rescued-tables" data-allo-auto-rescued="table" aria-label="Auto-rescued PDF tables (draft review required)">',
    '  <h2>Recovered Source Tables (Draft — Human Review Required)</h2>',
    '  <p class="allo-rescue-note">Draft table extraction via offline pdfplumber. Verify column headers, row associations, merged cells, and cell values against the original PDF before publication.</p>',
    ...blocks,
    '</section>',
  ].join('\n');
}

function injectBeforeClosingLandmark(html, snippet) {
  if (/<\/main>/i.test(html)) {
    return html.replace(/<\/main>/i, () => `\n${snippet}\n</main>`);
  }
  if (/<\/body>/i.test(html)) {
    return html.replace(/<\/body>/i, () => `\n${snippet}\n</body>`);
  }
  return `${html}\n${snippet}\n`;
}

function runOfflinePdfPlumber(pdfPath, pythonBin, timeoutMs, maxTables) {
  const candidates = pythonBin ? [pythonBin] : ['python', 'python3'];
  let lastErr = null;
  for (const bin of candidates) {
    try {
      const stdout = execFileSync(bin, ['-c', PY_EXTRACT_TABLES_SCRIPT, pdfPath, String(maxTables)], {
        encoding: 'utf8',
        timeout: timeoutMs,
        maxBuffer: 32 * 1024 * 1024,
        windowsHide: true,
        shell: false,
      });
      const parsed = JSON.parse(String(stdout || '').trim() || '{}', function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; });
      if (!parsed.ok) {
        return { ok: false, reason: parsed.reason || 'pdfplumber_error', error: parsed.error || '', pythonBin: bin };
      }
      return { ok: true, tables: parsed.tables || [], strategies: parsed.strategies || [], pythonBin: bin };
    } catch (err) {
      lastErr = err;
      if (err && (err.code === 'ENOENT' || err.code === 'EACCES') && !pythonBin) continue;
      break;
    }
  }
  return {
    ok: false,
    reason: 'python_or_pdfplumber_unavailable',
    error: String((lastErr && lastErr.message) || lastErr || 'exec_failed').slice(0, 220),
    pythonBin: candidates[0],
  };
}

/**
 * Attempts offline pdfplumber table rescue when heuristicsReport flags
 * expected_tables_missing_in_html (or opts.force === true).
 */
function attemptPdfTableRescue(opts = {}) {
  const o = opts && typeof opts === 'object' ? opts : {};
  const html = String(o.html || '');
  const pdfPath = typeof o.pdfPath === 'string' ? o.pdfPath : '';
  const pdfMeta = o.pdfMeta && typeof o.pdfMeta === 'object' ? o.pdfMeta : {};
  const heuristicsReport = o.heuristicsReport && typeof o.heuristicsReport === 'object' ? o.heuristicsReport : {};
  const timeoutMs = Number.isFinite(Number(o.timeoutMs)) && Number(o.timeoutMs) > 0 ? Number(o.timeoutMs) : 30000;
  const maxTables = Number.isFinite(Number(o.maxTables)) && Number(o.maxTables) > 0 ? Math.min(200, Number(o.maxTables)) : 40;

  const beforeTables = countHtmlTables(html);
  const reasonsBefore = normalizeHeuristicsReasons(heuristicsReport, beforeTables, pdfMeta);
  const triggered = o.force === true || reasonsBefore.includes('expected_tables_missing_in_html');

  const sampleText = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  const heuristicsBefore = MessyPdfHeuristics.detectGarbledOrScannedPdf(
    sampleText,
    Number(pdfMeta.imageCount) || 0,
    Number(pdfMeta.pageCount) || 1
  );

  if (!triggered) {
    return {
      rescued: false,
      reason: 'not_applicable',
      beforeTables,
      afterTables: beforeTables,
      tablesAdded: 0,
      reasonsBefore,
      reasonsAfter: reasonsBefore,
      heuristicsBefore,
      heuristicsAfter: heuristicsBefore,
      html,
      gateStatus: 'UNCHANGED',
      advisoryOnly: true,
      complianceClaim: false,
    };
  }
  if (!pdfPath || !fs.existsSync(pdfPath)) {
    return {
      rescued: false,
      reason: 'pdf_not_found',
      beforeTables,
      afterTables: beforeTables,
      tablesAdded: 0,
      reasonsBefore,
      reasonsAfter: reasonsBefore,
      heuristicsBefore,
      heuristicsAfter: heuristicsBefore,
      html,
      gateStatus: 'UNCHANGED',
      advisoryOnly: true,
      complianceClaim: false,
    };
  }
  const maxPdfBytes = Number.isFinite(Number(o.maxPdfBytes)) && Number(o.maxPdfBytes) > 0
    ? Number(o.maxPdfBytes)
    : 128 * 1024 * 1024;
  try {
    const ls = fs.lstatSync(pdfPath);
    if (ls.isSymbolicLink() || !ls.isFile() || ls.size > maxPdfBytes) {
      return {
        rescued: false,
        reason: 'pdf_rejected_unsafe',
        beforeTables,
        afterTables: beforeTables,
        tablesAdded: 0,
        reasonsBefore,
        reasonsAfter: reasonsBefore,
        heuristicsBefore,
        heuristicsAfter: heuristicsBefore,
        html,
        gateStatus: 'UNCHANGED',
        advisoryOnly: true,
        complianceClaim: false,
      };
    }
  } catch (_) {
    return {
      rescued: false,
      reason: 'pdf_not_found',
      beforeTables,
      afterTables: beforeTables,
      tablesAdded: 0,
      reasonsBefore,
      reasonsAfter: reasonsBefore,
      heuristicsBefore,
      heuristicsAfter: heuristicsBefore,
      html,
      gateStatus: 'UNCHANGED',
      advisoryOnly: true,
      complianceClaim: false,
    };
  }

  const pyRes = runOfflinePdfPlumber(pdfPath, o.pythonBin, timeoutMs, maxTables);
  if (!pyRes.ok) {
    return {
      rescued: false,
      reason: pyRes.reason,
      error: pyRes.error,
      beforeTables,
      afterTables: beforeTables,
      tablesAdded: 0,
      reasonsBefore,
      reasonsAfter: reasonsBefore,
      heuristicsBefore,
      heuristicsAfter: heuristicsBefore,
      html,
      gateStatus: 'RESCUE_UNAVAILABLE',
      advisoryOnly: true,
      complianceClaim: false,
    };
  }

  const tables = Array.isArray(pyRes.tables) ? pyRes.tables : [];
  if (tables.length === 0) {
    return {
      rescued: false,
      reason: 'no_genuine_tables_found',
      strategies: pyRes.strategies,
      beforeTables,
      afterTables: beforeTables,
      tablesAdded: 0,
      reasonsBefore,
      reasonsAfter: reasonsBefore,
      heuristicsBefore,
      heuristicsAfter: heuristicsBefore,
      html,
      gateStatus: 'NO_GENUINE_TABLES_FOUND',
      advisoryOnly: true,
      complianceClaim: false,
    };
  }

  const sectionHtml = buildRescuedTableSection(tables);
  const nextHtml = injectBeforeClosingLandmark(html, sectionHtml);
  const afterTables = countHtmlTables(nextHtml);
  const reasonsAfter = reasonsBefore.filter((r) => !(r === 'expected_tables_missing_in_html' && afterTables > 0));
  const afterText = nextHtml.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  const heuristicsAfter = MessyPdfHeuristics.detectGarbledOrScannedPdf(
    afterText,
    Number(pdfMeta.imageCount) || 0,
    Number(pdfMeta.pageCount) || 1
  );

  return {
    rescued: true,
    reason: 'tables_rescued',
    strategies: pyRes.strategies,
    pythonBin: pyRes.pythonBin,
    beforeTables,
    afterTables,
    tablesAdded: afterTables - beforeTables,
    reasonsBefore,
    reasonsAfter,
    heuristicsBefore,
    heuristicsAfter,
    html: nextHtml,
    gateStatus: 'AUTO_RESCUED_NEEDS_HUMAN_REVIEW',
    advisoryOnly: true,
    complianceClaim: false,
  };
}

/**
 * Combined zero-egress rescue: visible-text de-kerning followed by conditional
 * offline pdfplumber table recovery.
 */
function runMessyPdfAutoRescue(opts = {}) {
  const o = opts && typeof opts === 'object' ? opts : {};
  const enableDeKerning = o.enableDeKerning !== false;
  const enableTableRescue = o.enableTableRescue !== false;
  let workingHtml = String(o.html || '');

  const deKerning = enableDeKerning
    ? deKernHtmlText(workingHtml, {
        preserveEyeChart: o.preserveEyeChart !== false,
        inEyeChart: Boolean(o.inEyeChart),
      })
    : { html: workingHtml, replacements: 0, samples: [] };
  workingHtml = deKerning.html;

  const tableRescue = enableTableRescue
    ? attemptPdfTableRescue({
        pdfPath: o.pdfPath,
        html: workingHtml,
        pdfMeta: o.pdfMeta,
        heuristicsReport: o.heuristicsReport,
        pythonBin: o.pythonBin,
        timeoutMs: o.timeoutMs,
        force: Boolean(o.forceTableRescue),
        maxTables: o.maxTables,
      })
    : {
        rescued: false,
        reason: 'disabled',
        beforeTables: countHtmlTables(workingHtml),
        afterTables: countHtmlTables(workingHtml),
        tablesAdded: 0,
        html: workingHtml,
        gateStatus: 'UNCHANGED',
        advisoryOnly: true,
        complianceClaim: false,
      };
  workingHtml = tableRescue.html;

  return {
    html: workingHtml,
    rescued: Boolean(deKerning.replacements > 0 || tableRescue.rescued),
    deKerning: {
      replacements: deKerning.replacements,
      samples: deKerning.samples,
    },
    tableRescue: Object.assign({}, tableRescue, { html: undefined }),
    gateStatus: tableRescue.rescued
      ? 'AUTO_RESCUED_NEEDS_HUMAN_REVIEW'
      : (deKerning.replacements > 0 ? 'AUTO_DEKERNED_NEEDS_HUMAN_REVIEW' : 'UNCHANGED'),
    advisoryOnly: true,
    complianceClaim: false,
  };
}

module.exports = {
  deKernHtmlText,
  repairMidWordKerningSplits,
  repairLineWrapHyphenation,
  attemptPdfTableRescue,
  runMessyPdfAutoRescue,
};
