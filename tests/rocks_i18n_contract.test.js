// The rocks tools' two ways of translating a string, and the one that can break.
//
// dev-tools/check_i18n_fallback.cjs documents the host contract: `ctx.t` is a
// SINGLE-ARG translator returning the translation or undefined — it ignores a
// second argument. So the two call styles behave very differently on a miss:
//
//   __alloT('stem.rocks.x', 'English')  — wrapper supplies the fallback itself,
//                                          so a miss still renders English.
//   t('stem.rocks.x')                   — a miss renders the literal "undefined"
//                                          (the moneyMath incident, 74 tools,
//                                          2026-07-04).
//
// Every bare call must therefore resolve against the canonical English. This
// guards the class rather than any one key.
//
// TRAP THIS TEST EXISTS TO AVOID REPEATING: ui_strings.js is NESTED JSON, so the
// literal text "stem.rocks." never appears in it. Grepping for that string finds
// zero and proves nothing — which is exactly how a first pass at this concluded
// the tool shipped 17 "undefined" strings. Resolve the dotted key the way the
// app does (AlloFlowANTI.txt:1748, `key.split('.')`) or do not conclude anything.
import { describe, it, expect } from 'vitest';
import { indexOfOrThrow, sliceBetween } from './helpers/anchored_slice.js';
import { readFileSync } from 'node:fs';

const strings = JSON.parse(readFileSync('ui_strings.js', 'utf8'));
const src = readFileSync('stem_lab/stem_tool_rocks.js', 'utf8');

function lookup(key) {
  let cur = strings;
  for (const seg of String(key).split('.')) {
    if (cur == null || typeof cur !== 'object') return undefined;
    cur = cur[seg];
  }
  return typeof cur === 'string' ? cur : undefined;
}

// Bare `t('stem.x.y')` — not preceded by a word char or dot (so __alloT( and
// .t( do not match), and closing immediately, so no fallback argument.
function bareKeys() {
  const out = new Set();
  const re = /(^|[^\w.])t\(\s*'(stem\.[a-z0-9_.]+)'\s*\)/g;
  let m;
  while ((m = re.exec(src))) out.add(m[2]);
  return out;
}

describe('rocks i18n call-style contract', () => {
  // Since 2026-11-07 every rocks call carries its English, so there are no bare calls left to resolve.
  // The synthetic case below still proves the check would catch one.
  it('has no bare t() calls left', () => {
    expect([...bareKeys()]).toEqual([]);
  });

  it('every bare t() key resolves in ui_strings.js, so none can render "undefined"', () => {
    const missing = [...bareKeys()].filter((k) => lookup(k) === undefined).sort();
    expect(
      missing,
      `these are called as bare t() with no fallback and are absent from the\n`
      + `canonical English, so they render the literal string "undefined":\n  `
      + missing.join('\n  ')
    ).toEqual([]);
  });

  it('a key added as bare t() without canonical English would be caught', () => {
    // Proves the resolver, not just the current state: a key that is definitely
    // absent must come back undefined rather than silently resolving.
    expect(lookup('stem.rocks.__definitely_not_a_real_key__')).toBeUndefined();
    expect(lookup('stem.rocks.igneous')).toBe('Igneous');
  });
});

// ── The accessibility layer is user-facing text too ──
//
// Seven screen-reader announcements and the texture gloss shipped as bare
// English literals that no language pack could reach. The gloss is what a
// screen reader reads INSTEAD of the specimen picture, so in any other
// language the rock grid was unusable.
describe('screen-reader text goes through the translator like everything else', () => {
  const src = () => readFileSync('stem_lab/stem_tool_rocks.js', 'utf8');

  it('finds the announcements at all, so the check below is not vacuous', () => {
    expect((src().match(/announceToSR\(/g) || []).length).toBeGreaterThan(8);
  });

  it('never passes a bare English literal to announceToSR', () => {
    const bare = [];
    const re = /announceToSR\(\s*(['"])/g;
    const s = src();
    let m;
    while ((m = re.exec(s))) {
      // A localized call opens with __alloT(, a variable, or a template of one.
      bare.push(s.slice(m.index, m.index + 90));
    }
    expect(bare, `bare literal(s) passed to announceToSR:\n${bare.join('\n')}`).toEqual([]);
  });

  it('reads every texture gloss through the translator, in one place', () => {
    const s = src();
    expect(s).toContain("return __alloT('stem.rocks.texture_gloss_' + texture, english);");
    // Exactly three mentions survive: the table, the comment naming it, and the
    // single lookup inside rkGloss. Any fourth is a call site that skipped it.
    expect((s.match(/RK_TEXTURE_GLOSS/g) || []).length).toBe(3);
  });

  it('has a catalogue key for every gloss the table defines', () => {
    const s = src();
    const at = s.indexOf('var RK_TEXTURE_GLOSS = {');
    const block = s.slice(at, indexOfOrThrow(s, '};', { from: at }));
    const ids = [...block.matchAll(/'([\w-]+)':\s*'/g)].map((x) => x[1]);
    expect(ids.length).toBeGreaterThan(10);
    const strings = JSON.parse(readFileSync('ui_strings.js', 'utf8'));
    ids.forEach((id) => {
      expect(strings.stem.rocks, `texture_gloss_${id}`).toHaveProperty('texture_gloss_' + id);
    });
  });
});

// ── The Rock Cycle machine's teaching content ──
//
// `stem.rock_cycle` held exactly three keys — the three agent names — while
// RC_TRANSFORMS carried every product, condition, timescale, explanation,
// field-evidence line and stage caption as bare English. That is the entire
// scientific payload of the transformation machine, unreachable by any pack.
describe('the transformation machine speaks through the translator', () => {
  const src = () => readFileSync('stem_lab/stem_tool_rocks.js', 'utf8');

  /** The real table, evaluated rather than regex-parsed: the prose carries
   *  apostrophes, em dashes, arrows and subscripts, and a parser that got any
   *  of them wrong would compare against truncated English. */
  function transforms() {
    const s = src();
    const at = s.indexOf('var RC_TRANSFORMS = {');
    expect(at, 'RC_TRANSFORMS').toBeGreaterThan(-1);
    const open = s.indexOf('{', at);
    const BACKSLASH = String.fromCharCode(92);
    let depth = 0, end = -1, inStr = null;
    for (let i = open; i < s.length; i++) {
      const ch = s[i];
      if (inStr) {
        if (ch === BACKSLASH) { i++; continue; }
        if (ch === inStr) inStr = null;
        continue;
      }
      if (ch === "'" || ch === '"' || ch === '`') { inStr = ch; continue; }
      if (ch === '{') depth++;
      else if (ch === '}') { depth--; if (depth === 0) { end = i; break; } }
    }
    expect(end).toBeGreaterThan(open);
    return new Function('return (' + s.slice(open, end + 1) + ')')();
  }

  // The machine became Rocks & Minerals' "Rock's journey" (2026-11-29). Its
  // field-note chips and stage captions read the same tx_ keys.
  it('localizes through the one lookup every consumer already used', () => {
    const s = src();
    expect(s).toContain("return T('stem.rock_cycle.tx_' + pair[0] + '_' + pair[1] + '_' + key + (rec.rekey && rec.rekey.indexOf(key) !== -1 ? '_v2' : ''), rec[key]);");
    expect(s).toContain("return rec.stages.map(function (s, i) { return T('stem.rock_cycle.tx_' + res.tx[0] + '_' + res.tx[1] + '_stage' + i, s); });");
    // family and texture are ids, never read as text.
    const reads = [...s.matchAll(/txText\((?:res\.tx|txShow|\['limestone', 'melting_cooling'\]), '(\w+)'\)/g)].map((m) => m[1]);
    expect(reads.length).toBeGreaterThan(4);
    reads.forEach((k) => expect(['product', 'process', 'conditions', 'time', 'change', 'evidence', 'caveat']).toContain(k));
  });

  it('has a catalogue key for every string the table ships', () => {
    const table = transforms();
    const strings = JSON.parse(readFileSync('ui_strings.js', 'utf8')).stem.rock_cycle;
    const TEXT = ['product', 'process', 'conditions', 'time', 'change', 'evidence', 'caveat'];
    let checked = 0;
    Object.keys(table).forEach((specId) => {
      Object.keys(table[specId]).forEach((agentId) => {
        const rec = table[specId][agentId];
        const base = 'tx_' + specId + '_' + agentId + '_';
        TEXT.forEach((k) => {
          if (typeof rec[k] !== 'string') return;
          // A reworded entry names the field in `rekey` and reads key + '_v2'.
          const key = base + k + (rec.rekey && rec.rekey.indexOf(k) !== -1 ? '_v2' : '');
          expect(strings[key], key).toBe(rec[k]);
          checked++;
        });
        (rec.stages || []).forEach((st, i) => {
          expect(strings[base + 'stage' + i], base + 'stage' + i).toBe(st);
          checked++;
        });
      });
    });
    // Non-vacuous: the table really does carry this much prose.
    expect(checked).toBeGreaterThan(200);
  });
});

// ── The last two module-scope tables ──
//
// ROCKS_CHALLENGES (the badge names and descriptions, which are the chip
// tooltip and the completion toast) and ROCKS_VOCAB (every Concept Focus
// definition, rendered by BOTH quizzes) were the remaining bare-English data
// tables. Same shape as RK_TEXTURE_GLOSS and RC_TRANSFORMS: module scope, above
// __alloT, read raw at render.
describe('the badge and vocabulary tables speak through the translator', () => {
  const src = () => readFileSync('stem_lab/stem_tool_rocks.js', 'utf8');

  function literalAt(marker, openChar) {
    const s = src();
    const at = s.indexOf(marker);
    expect(at, marker).toBeGreaterThan(-1);
    const open = s.indexOf(openChar, at);
    const close = openChar === '{' ? '}' : ']';
    const BS = String.fromCharCode(92);
    let depth = 0, end = -1, inStr = null;
    for (let i = open; i < s.length; i++) {
      const ch = s[i];
      if (inStr) {
        if (ch === BS) { i++; continue; }
        if (ch === inStr) inStr = null;
        continue;
      }
      if (ch === "'" || ch === '"' || ch === '`') { inStr = ch; continue; }
      if (ch === openChar) depth++;
      else if (ch === close) { depth--; if (depth === 0) { end = i; break; } }
    }
    expect(end).toBeGreaterThan(open);
    return new Function('return (' + s.slice(open, end + 1) + ')')();
  }

  const strings = () => JSON.parse(readFileSync('ui_strings.js', 'utf8')).stem.rocks;
  const slug = (t) => String(t).toLowerCase().replace(/[^a-z0-9]+/g, '_');

  it('has a key for every challenge name, description and where-to-earn line', () => {
    const rows = literalAt('var ROCKS_CHALLENGES = [', '[');
    expect(rows.length).toBeGreaterThan(4);
    const S = strings();
    rows.forEach((ch) => {
      ['name', 'desc', 'where'].forEach((k) => {
        // A reworded field names itself in `rekey` and reads key + '_v2'.
        const key = 'challenge_' + ch.id + '_' + k + (ch.rekey && ch.rekey.indexOf(k) !== -1 ? '_v2' : '');
        expect(S[key], ch.id + '.' + k).toBe(ch[k]);
      });
    });
  });

  it('has a key for every vocabulary term and definition', () => {
    const vocab = literalAt('var ROCKS_VOCAB = {', '{');
    const terms = Object.keys(vocab);
    expect(terms.length).toBeGreaterThan(8);
    const S = strings();
    terms.forEach((term) => {
      expect(S['vocab_term_' + slug(term)], term).toBe(term);
      expect(S['vocab_def_' + slug(term)], term + ' definition').toBe(vocab[term]);
    });
  });

  it('translates only the DISPLAY, never the lookup key', () => {
    const s = src();
    // "already studied" is keyed on the English term, so the guards and the
    // vocabLookedUp state must keep using ROCKS_VOCAB[concept] directly.
    expect(s).toContain('quizQ.concept && ROCKS_VOCAB[quizQ.concept] &&');
    // Original quizzes and targeted practice render through the helpers.
    // Results and the weakest-topic action translate their visible topic
    // names while continuing to group by the raw English concept.
    // Two sites since the Rock Cycle quiz (the third) joined QUIZ_BANK.
    expect((s.match(/rkVocabDef\(__alloT,/g) || []).length).toBeGreaterThanOrEqual(2);
    expect((s.match(/rkVocabTerm\(__alloT,/g) || []).length).toBeGreaterThanOrEqual(4);
    expect(s).toContain('feedback && q.concept && ROCKS_VOCAB[q.concept]');
    expect(s).toContain('rkVocabDef(__alloT, q.concept)');
    expect(s).toContain('rkVocabTerm(__alloT, weakest)');
    expect(s).toContain("var c = QUIZ_BANK[k].concept || '';");
  });

  it('leaves no raw challenge name or description at a render site', () => {
    const s = src();
    expect(s).not.toContain('ch.name + ": " + ch.desc');
    expect(s).not.toContain('var name = fc ? fc.name : finishedId;');
    expect((s.match(/rkChallengeText\(/g) || []).length).toBeGreaterThan(2);
  });
});
// ── The quiz answer must be the SAME EXPRESSION as its first option ──
//
// Correctness is `opt === quizQ.a`, a string comparison between the rendered
// option and the answer field. So the moment `options` renders through the
// catalogue while `a` stays a raw English literal, no option can equal `a` in
// any other language: the correct answer is scored WRONG and painted red, in
// every pack, silently, because English still passes.
//
// That happened here. Localizing the 67 raw option strings broke 15 questions
// until `a` was repointed at options[0]. The guard checks expression identity
// rather than "is `a` localized", because identity is the invariant the
// comparison actually needs.
describe('quiz answer / option identity', () => {
  const src = () => readFileSync('stem_lab/stem_tool_rocks.js', 'utf8');

  // Split an array-literal body on TOP-LEVEL commas. The comma inside
  // __alloT(key, English) is not an element boundary, and a naive split
  // reports every fallback as a bare literal.
  function topLevelParts(body) {
    const parts = [];
    let depth = 0;
    let quote = null;
    let cur = '';
    for (let i = 0; i < body.length; i++) {
      const c = body[i];
      if (quote) {
        cur += c;
        if (c === '\\') { cur += body[i + 1] || ''; i++; continue; }
        if (c === quote) quote = null;
        continue;
      }
      if (c === "'" || c === '"') { quote = c; cur += c; continue; }
      if (c === '(') depth++;
      if (c === ')') depth--;
      if (c === ',' && depth === 0) { parts.push(cur); cur = ''; continue; }
      cur += c;
    }
    if (cur.trim()) parts.push(cur);
    return parts.map((p) => p.trim());
  }

  function bank(marker) {
    const s = src();
    const start = s.indexOf(marker);
    if (start < 0) return null;
    const end = s.indexOf('\n          const ', start + 30);
    return s.slice(start, end < 0 ? undefined : end);
  }

  it('QUIZ_BANK: every answer is byte-identical to its first option', () => {
    const seg = bank('const QUIZ_BANK = [');
    expect(seg, 'QUIZ_BANK not found').toBeTruthy();
    const pairs = [...seg.matchAll(/\n\s+a:\s*(.+?),\s*\n\s+options:\s*\[([\s\S]*?)\]/g)];
    expect(pairs.length, 'questions found to check').toBeGreaterThan(10);
    const bad = pairs
      .map((m) => [m[1].trim(), topLevelParts(m[2])[0]])
      .filter(([a, first]) => a !== first);
    expect(
      bad,
      'these answers differ from options[0], so `opt === quizQ.a` cannot match once either side is localized:\n  '
      + bad.map(([a, f]) => a + '\n    vs ' + f).join('\n  ')
    ).toEqual([]);
  });

  it('no quiz option is left as a bare English literal', () => {
    const seg = bank('const QUIZ_BANK = [');
    const arrays = [...seg.matchAll(/options:\s*\[([\s\S]*?)\]/g)].map((m) => m[1]);
    expect(arrays.length).toBeGreaterThan(10);
    const raw = [];
    arrays.forEach((body) => {
      topLevelParts(body).forEach((p) => {
        if (/^(t|__alloT)\(/.test(p)) return;
        if (/^['"]/.test(p)) raw.push(p);
      });
    });
    expect(
      raw,
      'answer buttons a learner has to read in order to answer, left in English:\n  ' + raw.join('\n  ')
    ).toEqual([]);
  });
  // The rock-cycle bank is the same shape under a different field name (`opts`)
  // and it does NOT put the answer first — the correct choice sits at index 1
  // or 2 — so this checks membership rather than position.
  // The Rock Cycle quiz joined QUIZ_BANK on 2026-11-29, answer first as
  // the bank authors it; the six moved questions are checked here.
  it('rock-cycle quiz: every answer is one of its own options, localized', () => {
    const all = src();
    const s = sliceBetween(all, "// ── From the Rock Cycle tool's quiz", '// The authored bank put every correct answer FIRST');
    const rows = [...s.matchAll(/\n\s+a:\s*(.+?),\s*\n\s+options:\s*\[([^\]]*)\]/g)];
    expect(rows.length, 'rock-cycle questions found').toBe(6);
    const problems = [];
    rows.forEach(([, aRaw, body]) => {
      const a = aRaw.trim();
      if (/^['"]/.test(a)) { problems.push('answer left in English: ' + a); return; }
      if (!body.includes(a)) problems.push('answer is not among its options: ' + a);
      topLevelParts(body).forEach((p) => {
        if (/^(t|__alloT)\(/.test(p)) return;
        if (/^['"]/.test(p)) problems.push('option left in English: ' + p);
      });
    });
    expect(problems, problems.join('\n  ')).toEqual([]);
  });
});
