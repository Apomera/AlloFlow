// AlloFlow Packets: Air-Gapped Offline Student Quiz & Printable Paper Quiz Builder (2026-12-13).
// Zero AI, zero accounts, zero Google dependencies, zero network (connect-src 'none').
// Produces:
//   1. Zero-script printable Paper Quiz + Detached Teacher Answer Key (.html, script-src 'none')
//   2. Self-grading Offline Student Quiz (.html) conforming to AlloFlow Packet audit rules
//      (#packet-manifest, var lesson=...; var labels={};, script-src 'sha256-...', connect-src 'none',
//       pure DOM, optional 22-language RTL student banner, built-in student A+ toggle, and
//       24-column alloflow-packet-result/1 CSV export readable by packets-results.html).
(function (root) {
  'use strict';

  var DRAFT_KIND = 'alloflow-quiz-draft/1';
  // Older readers clip to 12,000 characters on open. Give longer drafts a
  // distinct kind so those readers reject them before changing a question.
  var LONG_DRAFT_KIND = 'alloflow-quiz-draft/2';
  var DRAFT_BYTES = 2 * 1024 * 1024;
  var DRAFT_TOO_LARGE = 'This quiz draft exceeds the 2 MB file limit. Split it into smaller quizzes.';

  function studioHelpers() {
    return (root && root.AlloPacketStudioHelpers) ? root.AlloPacketStudioHelpers : null;
  }
  function mathRender(explicit) {
    if (explicit && typeof explicit.toSpokenMath === 'function') return explicit;
    return (root && root.AlloPacketMathRender && typeof root.AlloPacketMathRender.toSpokenMath === 'function')
      ? root.AlloPacketMathRender
      : null;
  }
  function parseJsonStrict(raw) {
    var sh = studioHelpers();
    if (sh && typeof sh.safeJsonParse === 'function') return sh.safeJsonParse(raw, { throwOnError: true });
    return JSON.parse(String(raw || '').replace(/^\uFEFF/, ''), function (k, v) {
      return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v;
    });
  }
  function fileWithinLimit(file, maxBytes) {
    var sh = studioHelpers();
    if (sh && typeof sh.isFileWithinLimit === 'function') return sh.isFileWithinLimit(file, maxBytes);
    return !!(file && typeof file.size === 'number' && Number.isFinite(file.size) && file.size >= 0 && file.size <= maxBytes);
  }

  var STARTER_TEMPLATES = [
    {
      id: 'k2_phonics',
      label: 'Grades K–2 · Short & Long Vowels Quick Check',
      title: 'K–2 Phonics & Vowel Check',
      text: [
        'Which word has a long i sound with silent e? | kit | *kite | sit | bit',
        'Which word begins with the digraph /sh/? | cat | sun | *ship | map',
        'Which word rhymes with train? | *rain | run | tree | tap',
        'Write one word that has the same ending sound as "hop".'
      ].join('\n')
    },
    {
      id: 'g35_fractions',
      label: 'Grades 3–5 · Equivalent & Comparing Fractions',
      title: 'Grades 3–5 Fractions Exit Ticket',
      text: [
        'Which fraction is equivalent to 1/2? | 2/5 | *3/6 | 2/3 | 3/8',
        'Which fraction is greater than 1/2? | 2/6 | 3/8 | *5/8 | 1/4',
        'Which fraction equals 1 whole? | 3/4 | 5/6 | *4/4 | 1/4',
        'Explain how you know 2/3 is greater than 2/5.'
      ].join('\n')
    },
    {
      id: 'g36_morphology',
      label: 'Grades 3–6 · Academic Vocabulary & Morphemes',
      title: 'Grades 3–6 Morphology & Vocabulary Check',
      text: [
        'What does the prefix "re-" mean in the word "rebuild"? | not | *again | before | under',
        'In "unpredictable", what is the base/root word? | un | *predict | able | table',
        'What does the prefix "pre-" mean in "preview"? | *before | after | without | full of',
        'Use the word "transport" or "habitat" in a complete sentence.'
      ].join('\n')
    },
    {
      id: 'g68_equations',
      label: 'Grades 6–8 · One- & Two-Step Linear Equations',
      title: 'Grades 6–8 Equations Quick Check',
      text: [
        'Solve for x: x + 9 = 24 | 13 | *15 | 16 | 33',
        'Solve for n: 3n = 27 | 6 | 8 | *9 | 24',
        'Solve for x: 2x + 5 = 17 | 4 | *6 | 11 | 12',
        'Explain the first inverse operation you would use to solve 4x - 3 = 13.'
      ].join('\n')
    },
    {
      id: 'k2_heart_words',
      label: 'Grades K–2 · Heart Words & Tricky Parts Quick Check',
      title: 'K–2 Heart Words Quick Check',
      text: [
        'Which word is spelled correctly for the sound /sed/? | sed | *said | sayd | sade',
        'In the Heart Word "from", which letter makes the unexpected /u/ sound? | f | r | *o | m',
        'Which Heart Word completes the sentence: "___ went to the library together." | Thay | *They | The | Thae',
        'Use the Heart Word "because" or "friend" in your own complete sentence.'
      ].join('\n')
    },
    {
      id: 'g25_context_vocab',
      label: 'Grades 2–5 · Deep Vocabulary & Context Clues Exit Ticket',
      title: 'Grades 2–5 Deep Vocabulary & Context Clues',
      text: [
        'Read: "Desert foxes adapt to intense heat by resting underground during the day." What does "adapt" mean? | *adjust to fit a new environment | ignore the weather | travel to a city | sleep all winter',
        'Which is a NON-example of "camouflage"? | a green frog on a leaf | a white hare in snow | *a neon orange vest on a dark trail | a brown moth on tree bark',
        'In "The fragile glass bowl cracked when it bumped the counter", which clue best explains "fragile"? | *cracked when it bumped | glass bowl | the counter | it was heavy',
        'Write one real-life example AND one non-example for a vocabulary word from today’s reading.'
      ].join('\n')
    },
    {
      id: 'g25_comp_evidence',
      label: 'Grades 2–5 · Main Idea, Evidence & RACE Exit Ticket',
      title: 'Grades 2–5 Comprehension & Text Evidence Check',
      text: [
        'What is the strongest first step in a RACE written response? | Copy the entire passage | *Restate the question and answer clearly | Skip straight to a conclusion | List random vocabulary words',
        'Which sentence starter best introduces text evidence? | I guess maybe | Everyone knows | *According to paragraph 2, | That reminds me of my dog',
        'Why should a reader check "Look Back" evidence before finalizing an answer? | *To verify the claim directly against the passage | To finish faster without reading | To memorize page numbers | To change the topic',
        'Write a 2–3 sentence RACE response stating the main idea of today’s passage and citing one detail.'
      ].join('\n')
    },
    {
      id: 'g38_sentence_combining',
      label: 'Grades 3–8 · Sentence Combining & Syntax Quick Check',
      title: 'Grades 3–8 Sentence Combining Quick Check',
      text: [
        'Which sentence best combines "The rain stopped." and "The trail dried quickly." to show cause and effect? | The rain stopped, but the trail dried quickly. | *Because the rain stopped, the trail dried quickly. | The rain stopped, or the trail dried quickly. | Although the rain stopped, the trail dried quickly.',
        'Which conjunction shows a contrast between two ideas? | because | so | *although | and',
        'Which sentence uses an appositive phrase correctly? | *Sea otters, skilled ocean divers, use stones as tools. | Sea otters skilled ocean divers use stones as tools. | Sea otters, skilled ocean divers use stones, as tools. | Sea otters skilled, ocean divers, use stones as tools.',
        'Combine these two sentences into one clear academic sentence: "Solar panels capture sunlight." + "Schools lower their electricity costs."'
      ].join('\n')
    },
    {
      id: 'g312_cognates_bridge',
      label: 'Grades 3–12 · Academic Cognates & False-Friend Watchout',
      title: 'Grades 3–12 Bilingual Cognates & False Friends',
      text: [
        'Which English academic word is a true cognate of Spanish "observar" / French "observer"? | *observe | obstacle | obtain | obscure',
        'Watch out for a false friend! Spanish "actualmente" means "currently", so what does English "actually" mean? | right now | *in fact / really | in the future | occasionally',
        'Spanish "evidencia" and Portuguese "evidência" connect to English "evidence", meaning: | *facts or details that support a claim | a tall mountain | an electric wire | a musical rhythm',
        'Pick one true academic cognate from today’s unit and write a sentence explaining how your home language helps you remember it.'
      ].join('\n')
    },
    {
      id: 'k2_sound_boxes',
      label: 'Grades K–2 · Sound-Box Spelling & Phonics Patterns',
      title: 'Grades K–2 Sound-Box Phonics Check',
      text: [
        'How many sounds (Elkonin sound boxes) do you hear in the word "ship" (/sh/ - /i/ - /p/)? | 2 sounds | *3 sounds | 4 sounds | 5 sounds',
        'Which letter team makes one single vowel sound in "rain"? | *ai | r | n | rn',
        'Change ONE sound in "chip" to make "chop". Which sound changed? | First sound | *Middle vowel sound | Last sound | Two sounds changed',
        'Spell one word from today’s phonics pattern and draw a box around each sound spelling (example: [sh][i][p]).'
      ].join('\n')
    },
    {
      id: 'g25_fluency_prosody',
      label: 'Grades 2–5 · Phrased Reading & Prosody Reflection',
      title: 'Grades 2–5 Fluency & Prosody Check',
      text: [
        'Why do fluent readers pause lightly at a comma or a phrase scoop ("/")? | To read as fast as possible without stopping | *To group words into meaningful phrases so listeners understand | To skip tricky words | To whisper every sentence',
        'When a sentence ends with an exclamation mark (!), a fluent reader should: | *Match their voice expression to the strong feeling | Read in a flat robot voice | Stop reading the passage | Ignore the punctuation',
        'If you hit a long multisyllabic word while reading aloud, what is the best first step? | Guess from the first letter only | *Break it into prefixes, roots, or syllables and blend left to right | Skip the whole paragraph | Close the book',
        'Write one sentence telling what improved between your Cold Read (Read 1) and Warm Read (Read 3) today.'
      ].join('\n')
    },
    {
      id: 'g35_opinion_oreo',
      label: 'Grades 3–5 · Opinion Paragraph (OREO) & Transitions',
      title: 'Grades 3–5 Opinion Writing (OREO) Check',
      text: [
        'In the OREO paragraph blueprint (Opinion, Reason, Example, Opinion restated), what comes right after your Reason? | A brand-new unrelated topic | *A specific Example or detail that proves your reason | Only one single word | A list of random numbers',
        'Which transition best introduces a supporting example? | *For example, | However, | Goodbye, | Suddenly,',
        'Which revision fixes a repetitive starter ("I think... I think... I think...")? | Adding more exclamation marks | *Starting the second sentence with a transition such as "In addition," or "For example," | Deleting all periods | Removing the reason',
        'Write a 2-sentence mini-opinion using one transition word (such as "In my opinion," "Because," or "For example,").'
      ].join('\n')
    }
  ];

  function cleanPipeText(str, maxLen) {
    return String(str == null ? '' : str)
      .replace(/[\r\n\t]+/g, ' ')
      .replace(/\s+\|\s+/g, ' - ')
      .replace(/^\s*\|\s*|\s*\|\s*$/g, function (m) { return /\s/.test(m) ? '' : m; })
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, maxLen || 300);
  }

  function escHtml(v) {
    var sh = studioHelpers();
    if (sh && typeof sh.escHtml === 'function') return sh.escHtml(v);
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function utf8Bytes(str) {
    if (typeof TextEncoder === 'function') return new TextEncoder().encode(String(str || ''));
    var s = unescape(encodeURIComponent(String(str || '')));
    var out = new Uint8Array(s.length);
    for (var i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
    return out;
  }

  function safeJsonForScriptTag(obj) {
    return JSON.stringify(obj)
      .replace(/</g, '\\u003c')
      .replace(/>/g, '\\u003e')
      .replace(/&/g, '\\u0026')
      .replace(/\u2028/g, '\\u2028')
      .replace(/\u2029/g, '\\u2029');
  }

  // ---------------------------------------------------------------------------
  // Conservative Mathematical Equivalence, Math Read-Aloud & Static SVG Guard
  // ---------------------------------------------------------------------------
  function gcdInt(a, b) {
    var x = Math.abs(a);
    var y = Math.abs(b);
    while (y !== 0) {
      var t = x % y;
      x = y;
      y = t;
    }
    return x || 1;
  }

  function normRational(num, den) {
    if (!Number.isFinite(num) || !Number.isFinite(den) || den === 0) return null;
    if (den < 0) { num = -num; den = -den; }
    if (num === 0) return { n: 0, d: 1 };
    var g = gcdInt(num, den);
    return { n: num / g, d: den / g };
  }

  function parseDecimalRational(raw) {
    var s = String(raw == null ? '' : raw).replace(/\u2212/g, '-').trim();
    if (!s || s.length > 60) return null;
    var m = /^([+-]?)\s*(?:(\d{1,3}(?:,\d{3})+|\d+)(?:\.(\d*))?|\.(\d+))$/.exec(s);
    if (!m) return null;
    var intPart = (m[2] || '0').replace(/,/g, '');
    var fracPart = m[3] !== undefined ? m[3] : (m[4] || '');
    if (intPart.length + fracPart.length > 12) return null;
    var den = Math.pow(10, fracPart.length);
    var sign = m[1] === '-' ? -1 : 1;
    var num = sign * Number((intPart + fracPart) || '0');
    return normRational(num, den);
  }

  function parseMathRational(raw) {
    var s = String(raw == null ? '' : raw)
      .replace(/[\u2212\u2013\u2014]/g, '-')
      .replace(/\u2044/g, '/')
      .trim();
    if (!s || s.length > 80) return null;
    var pctM = /^(.+?)\s*%$/.exec(s);
    if (pctM) {
      var base = parseDecimalRational(pctM[1]);
      return base ? normRational(base.n, base.d * 100) : null;
    }
    var mixM = /^([+-]?)\s*(\d{1,3}(?:,\d{3})+|\d+)\s+(\d+)\s*\/\s*(\d+)$/.exec(s);
    if (mixM) {
      var w = Number(mixM[2].replace(/,/g, ''));
      var mn = Number(mixM[3]);
      var md = Number(mixM[4]);
      if (!md || mn >= md) return null;
      var sg = mixM[1] === '-' ? -1 : 1;
      return normRational(sg * (w * md + mn), md);
    }
    var parts = s.split('/');
    if (parts.length === 1) return parseDecimalRational(s);
    if (parts.length !== 2) return null;
    var rn = parseDecimalRational(parts[0]);
    var rd = parseDecimalRational(parts[1]);
    if (!rn || !rd || rd.n === 0) return null;
    return normRational(rn.n * rd.d, rn.d * rd.n);
  }

  function preserveMathScripts(raw) {
    var sups = '\u2070\u00B9\u00B2\u00B3\u2074\u2075\u2076\u2077\u2078\u2079\u207A\u207B\u207D\u207E\u2071\u207F';
    var subs = '\u2080\u2081\u2082\u2083\u2084\u2085\u2086\u2087\u2088\u2089\u208A\u208B\u208D\u208E';
    var norm = '0123456789+-()in';
    return String(raw == null ? '' : raw)
      .replace(/[\u2070\u00B9\u00B2\u00B3\u2074\u2075\u2076\u2077\u2078\u2079\u207A\u207B\u207D\u207E\u2071\u207F]+/g, function (run) {
        var out = '';
        for (var i = 0; i < run.length; i++) out += norm.charAt(sups.indexOf(run.charAt(i)));
        return '^{' + out + '}';
      })
      .replace(/[\u2080\u2081\u2082\u2083\u2084\u2085\u2086\u2087\u2088\u2089\u208A\u208B\u208D\u208E]+/g, function (run) {
        var out = '';
        for (var i = 0; i < run.length; i++) out += norm.charAt(subs.indexOf(run.charAt(i)));
        return '_{' + out + '}';
      });
  }

  function normalizeMathText(raw) {
    var s = preserveMathScripts(raw);
    try { s = s.normalize('NFKC'); } catch (_) {}
    s = s.replace(/[\u2212\u2013\u2014]/g, '-')
      .replace(/\u2044/g, '/')
      .replace(/[\u00D7\u00B7\u22C5]/g, '*')
      .replace(/\u00F7/g, '/')
      .trim();
    s = s.replace(/\\\(([\s\S]*?)\\\)/g, '$1').replace(/\\\[([\s\S]*?)\\\]/g, '$1').trim();
    if (s.length > 4 && s.slice(0, 2) === '$$' && s.slice(-2) === '$$') s = s.slice(2, -2).trim();
    else if (s.length > 2 && s.charAt(0) === '$' && s.charAt(s.length - 1) === '$' && s.indexOf('$', 1) === s.length - 1) s = s.slice(1, -1).trim();
    s = s.replace(/\\%/g, '%')
      .replace(/\\(?:d|t)?frac\s*\{\s*([+-]?[0-9.,]+)\s*\}\s*\{\s*([+-]?[0-9.,]+)\s*\}/gi, function (_, n, d, off, all) {
        var prev = all.slice(0, off).trim();
        return (prev && /\d$/.test(prev)) ? (' ' + n + '/' + d) : (n + '/' + d);
      });
    return s.replace(/\s*=\s*/g, '=').replace(/\s+/g, ' ').toLowerCase();
  }

  function compactMathOps(s) {
    return String(s || '')
      .replace(/([_^])\s*\{\s*([a-z0-9])\s*\}/g, '$1$2')
      .replace(/\s*([-+*\/^=<>()[\],\u2264\u2265\u2260\u00B1])\s*/g, '$1');
  }

  function stripCurrencyPrefix(s) {
    var m = /^\$\s*([+-]?\s*(?:\d[\d,]*(?:\.\d*)?|\.\d+))$/.exec(s);
    return m ? m[1].trim() : s;
  }

  function splitNumericUnit(s) {
    var m = /^([+-]?\s*(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d*)?(?:\s+\d+\s*\/\s*\d+|\s*\/\s*[+-]?\d+(?:\.\d*)?)?|[+-]?\.\d+)\s*([a-z]{1,12})$/i.exec(s);
    if (!m) return null;
    return { num: m[1].trim(), unit: m[2].toLowerCase() };
  }

  function areMathAnswersEquivalent(studentVal, expectedVal, kind) {
    var mr = mathRender();
    if (mr && typeof mr.areEquivalent === 'function') {
      return mr.areEquivalent(studentVal, expectedVal, kind || 'auto');
    }
    var sTxt = normalizeMathText(studentVal);
    var eTxt = normalizeMathText(expectedVal);
    if (!sTxt || !eTxt) return false;
    if (sTxt === eTxt) return true;
    if (compactMathOps(sTxt) === compactMathOps(eTxt)) return true;

    // Fallback scientific notation (3.2 * 10^4 == 3.2e4 == 32000)
    var parseSciFb = function (raw) {
      var c = String(raw == null ? '' : raw).replace(/[\u2212\u2013\u2014]/g, '-').replace(/,/g, '').trim();
      var m = /^([+-]?\d+(?:\.\d+)?)\s*(?:[*x\u00D7\u00B7]\s*10\s*\^\s*(?:\{\s*([+-]?\d+)\s*\}|([+-]?\d+))|[eE]([+-]?\d+))$/.exec(c);
      if (m) {
        var mant = Number(m[1]), exp = Number(m[2] != null ? m[2] : (m[3] != null ? m[3] : m[4]));
        if (!Number.isFinite(mant) || !Number.isFinite(exp) || Math.abs(exp) > 300) return null;
        return mant * Math.pow(10, exp);
      }
      var num = Number(c);
      return (/^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/.test(c) && Number.isFinite(num)) ? num : null;
    };
    if (/[eE][+-]?\d+|10\s*\^/.test(sTxt + ' ' + eTxt)) {
      var sf = parseSciFb(studentVal), ef = parseSciFb(expectedVal);
      if (sf !== null && ef !== null && Math.abs(sf - ef) <= Math.max(1e-9, Math.abs(ef) * 1e-9)) return true;
    }

    // Fallback equivalent ratios (3:4 == 6:8 == 3 to 4; 2:3:4 == 4:6:8)
    var parseRatioFb = function (raw) {
      var c = String(raw == null ? '' : raw).replace(/\s+to\s+/gi, ':').trim();
      if (!/^\d+(?:\.\d+)?(?:\s*:\s*\d+(?:\.\d+)?){1,3}$/.test(c)) return null;
      var nums = c.split(':').map(function (p) { return Number(p.trim()); });
      return nums.every(function (v) { return Number.isFinite(v) && v > 0; }) ? nums : null;
    };
    if ((sTxt.indexOf(':') >= 0 || /\sto\s/.test(sTxt)) && (eTxt.indexOf(':') >= 0 || /\sto\s/.test(eTxt))) {
      var srA = parseRatioFb(studentVal), erA = parseRatioFb(expectedVal);
      if (srA && erA && srA.length === erA.length) {
        var ratioOk = true;
        for (var ri = 1; ri < srA.length; ri++) {
          if (Math.abs(srA[0] * erA[ri] - srA[ri] * erA[0]) > 1e-9) { ratioOk = false; break; }
        }
        if (ratioOk) return true;
      }
    }

    // Fallback compound inequality reversal (-2 < x <= 5 == 5 >= x > -2)
    var flipOp = function (op) { return op === '<' ? '>' : op === '>' ? '<' : op === '<=' ? '>=' : op === '>=' ? '<=' : op; };
    var cmpIneqRe = /^(.+?)\s*(<=|>=|<|>)\s*([^<>]+?)\s*(<=|>=|<|>)\s*(.+)$/;
    var caI = cmpIneqRe.exec(sTxt.replace(/\u2264/g, '<=').replace(/\u2265/g, '>='));
    var ceI = cmpIneqRe.exec(eTxt.replace(/\u2264/g, '<=').replace(/\u2265/g, '>='));
    if (caI && ceI) {
      var sameVar = compactMathOps(caI[3]) === compactMathOps(ceI[3]);
      if (sameVar) {
        if (caI[2] === ceI[2] && caI[4] === ceI[4] && areMathAnswersEquivalent(caI[1], ceI[1]) && areMathAnswersEquivalent(caI[5], ceI[5])) return true;
        if (caI[2] === flipOp(ceI[4]) && caI[4] === flipOp(ceI[2]) && areMathAnswersEquivalent(caI[1], ceI[5]) && areMathAnswersEquivalent(caI[5], ceI[1])) return true;
      }
      return false;
    }

    // Fallback numeric absolute value (|-7| == 7) & |A|=c <-> c=|A|
    var absM1 = /^\|([^|]+)\|$/.exec(compactMathOps(sTxt));
    var absM2 = /^\|([^|]+)\|$/.exec(compactMathOps(eTxt));
    if (absM1 || absM2) {
      var ar1 = absM1 ? parseMathRational(absM1[1]) : parseMathRational(sTxt);
      var ar2 = absM2 ? parseMathRational(absM2[1]) : parseMathRational(eTxt);
      if (ar1 && ar2) return (absM1 ? Math.abs(ar1.n) : ar1.n) * ar2.d === (absM2 ? Math.abs(ar2.n) : ar2.n) * ar1.d;
    }

    // Simple assignment & two-sided equation swap (y = 2x + 3 == 2x + 3 = y)
    var sEq = sTxt.split('=');
    var eEq = eTxt.split('=');
    if (sEq.length === 2 && eEq.length === 2) {
      var sl = compactMathOps(sEq[0]), srSide = compactMathOps(sEq[1]);
      var el = compactMathOps(eEq[0]), erSide = compactMathOps(eEq[1]);
      if ((sl === el && srSide === erSide) || (sl === erSide && srSide === el)) return true;
    }
    var sAsgn = /^([a-z])=([^=]+)$/.exec(sTxt);
    var eAsgn = /^([a-z])=([^=]+)$/.exec(eTxt);
    if (!!sAsgn !== !!eAsgn) {
      sTxt = sAsgn ? sAsgn[2].trim() : sTxt;
      eTxt = eAsgn ? eAsgn[2].trim() : eTxt;
      if (sTxt === eTxt || compactMathOps(sTxt) === compactMathOps(eTxt)) return true;
    } else if (sAsgn && eAsgn) {
      if (sAsgn[1] !== eAsgn[1]) return false;
      sTxt = sAsgn[2].trim();
      eTxt = eAsgn[2].trim();
      if (sTxt === eTxt || compactMathOps(sTxt) === compactMathOps(eTxt)) return true;
    }

    // Currency tolerance ($12.50 == 12.5)
    var sNoCur = stripCurrencyPrefix(sTxt);
    var eNoCur = stripCurrencyPrefix(eTxt);
    var sRat = parseMathRational(sNoCur);
    var eRat = parseMathRational(eNoCur);
    if (sRat && eRat) {
      return sRat.n === eRat.n && sRat.d === eRat.d;
    }

    // Optional matching unit tolerance (12 cm == 12cm == 12.0 cm)
    var sUnit = splitNumericUnit(sNoCur);
    var eUnit = splitNumericUnit(eNoCur);
    if (sUnit && eUnit && sUnit.unit === eUnit.unit) {
      var suR = parseMathRational(sUnit.num);
      var euR = parseMathRational(eUnit.num);
      if (suR && euR) return suR.n === euR.n && suR.d === euR.d;
    }
    if (eUnit && sRat && !sUnit) {
      var euOnly = parseMathRational(eUnit.num);
      if (euOnly) return sRat.n === euOnly.n && sRat.d === euOnly.d;
    }
    return false;
  }

  function detectMathMisconception(promptText, studentVal, expectedVal) {
    var sRaw = String(studentVal == null ? '' : studentVal).trim();
    var eRaw = String(expectedVal == null ? '' : expectedVal).trim();
    if (!sRaw || !eRaw) return '';
    if (areMathAnswersEquivalent(sRaw, eRaw)) return '';

    var normExpr = function (t) {
      return String(t == null ? '' : t)
        .replace(/\\\(([\s\S]*?)\\\)/g, '$1').replace(/\\\[([\s\S]*?)\\\]/g, '$1').replace(/\$/g, '')
        .replace(/\\(?:d|t)?frac\s*\{\s*([^}]+)\s*\}\s*\{\s*([^}]+)\s*\}/gi, '$1/$2')
        .replace(/\\times\b|\u00D7|\u00B7/g, '*')
        .replace(/\\div\b|\u00F7/g, '/')
        .replace(/[\u2212\u2013\u2014]/g, '-')
        .replace(/\u2044/g, '/');
    };
    var toNum = function (raw) {
      var c = normExpr(raw).replace(/^[a-z]\s*=\s*/i, '').trim();
      var r = parseMathRational(stripCurrencyPrefix(c));
      return r ? (r.n / r.d) : null;
    };
    var close = function (a, b) { return a !== null && b !== null && isFinite(a) && isFinite(b) && Math.abs(a - b) <= 1e-6; };

    var p = normExpr(promptText);
    var gotN = toNum(sRaw);
    var expN = toNum(eRaw);

    // 1. Order of operations evaluated left-to-right (e.g., 3 + 4 * 2 -> 14, or 2 * (3 + 4) -> 10)
    if (gotN !== null) {
      var oooM = /([+-]?\d+(?:\.\d+)?)\s*([+-])\s*(\d+(?:\.\d+)?)\s*([*/])\s*(\d+(?:\.\d+)?)/.exec(p);
      if (oooM) {
        var a1 = Number(oooM[1]), op1 = oooM[2], b1 = Number(oooM[3]), op2 = oooM[4], c1 = Number(oooM[5]);
        if (op2 !== '/' || c1 !== 0) {
          var step1 = op1 === '+' ? (a1 + b1) : (a1 - b1);
          var ltr = op2 === '*' ? (step1 * c1) : (step1 / c1);
          var trueV = op1 === '+' ? (a1 + (op2 === '*' ? b1 * c1 : b1 / c1)) : (a1 - (op2 === '*' ? b1 * c1 : b1 / c1));
          if (!close(ltr, trueV) && close(gotN, ltr)) return 'diag_order_ops_ltr';
        }
      }
      var parM = /(\d+(?:\.\d+)?)\s*\*?\s*\(\s*(\d+(?:\.\d+)?)\s*([+-])\s*(\d+(?:\.\d+)?)\s*\)/.exec(p);
      if (parM) {
        var pa = Number(parM[1]), pb = Number(parM[2]), pop = parM[3], pc = Number(parM[4]);
        var noPar = pop === '+' ? (pa * pb + pc) : (pa * pb - pc);
        var withPar = pa * (pop === '+' ? (pb + pc) : (pb - pc));
        if (!close(noPar, withPar) && close(gotN, noPar)) return 'diag_order_ops_ltr';
      }
    }

    // 2. Added or subtracted fraction denominators directly (a/b + c/d -> (a+c)/(b+d))
    if (gotN !== null) {
      var frM = /([+-]?\d+)\s*\/\s*(\d+)\s*([+-])\s*(\d+)\s*\/\s*(\d+)/.exec(p);
      if (frM) {
        var fn1 = Number(frM[1]), fd1 = Number(frM[2]), fop = frM[3], fn2 = Number(frM[4]), fd2 = Number(frM[5]);
        var naiveN = fop === '+' ? (fn1 + fn2) : (fn1 - fn2);
        var naiveD = fop === '+' ? (fd1 + fd2) : (fd1 - fd2);
        if (naiveD > 0 && close(gotN, naiveN / naiveD)) return 'diag_frac_add_den';
      }
    }

    // 3. Applied same operation instead of inverse in a linear equation (x + 9 = 24 -> 33, 2x + 5 = 17 -> 11, 3n = 27 -> 81/24, x/4 = 5 -> 1.25)
    if (gotN !== null && p.indexOf('=') >= 0) {
      var eq2 = /([+-]?\d*(?:\.\d+)?)\s*([a-z])\s*([+-])\s*(\d+(?:\.\d+)?)\s*=\s*([+-]?\d+(?:\.\d+)?)/i.exec(p);
      if (eq2) {
        var ea = eq2[1] === '' || eq2[1] === '+' ? 1 : (eq2[1] === '-' ? -1 : Number(eq2[1]));
        var eop = eq2[3], eb = Number(eq2[4]), ec = Number(eq2[5]);
        if (ea !== 0) {
          var wrongRhs = eop === '+' ? (ec + eb) : (ec - eb);
          var rightRhs = eop === '+' ? (ec - eb) : (ec + eb);
          if (close(gotN, wrongRhs / ea) || (Math.abs(ea) !== 1 && close(gotN, rightRhs * ea))) return 'diag_eq_inverse';
        }
      }
      var eq1 = /(?:^|[^0-9a-z/])([+-]?\d+(?:\.\d+)?)\s*([a-z])\s*=\s*([+-]?\d+(?:\.\d+)?)/i.exec(p);
      if (eq1) {
        var ma = Number(eq1[1]), mc = Number(eq1[3]);
        if (ma !== 0 && (close(gotN, mc * ma) || close(gotN, mc - ma))) return 'diag_eq_inverse';
      }
      var eqD = /([a-z])\s*\/\s*(\d+(?:\.\d+)?)\s*=\s*([+-]?\d+(?:\.\d+)?)/i.exec(p);
      if (eqD) {
        var da = Number(eqD[2]), dc = Number(eqD[3]);
        if (da !== 0 && close(gotN, dc / da)) return 'diag_eq_inverse';
      }
    }

    // 4. Decimal place-value shift or right-aligned decimal addition/subtraction
    if (gotN !== null && expN !== null && (p.indexOf('.') >= 0 || eRaw.indexOf('.') >= 0 || sRaw.indexOf('.') >= 0)) {
      if (expN !== 0 && gotN * expN > 0) {
        var ratio = Math.abs(gotN / expN);
        var pows = [10, 100, 1000, 0.1, 0.01, 0.001];
        for (var pi = 0; pi < pows.length; pi++) {
          if (Math.abs(ratio - pows[pi]) <= pows[pi] * 1e-5) return 'diag_decimal_place';
        }
      }
      var decOp = /(\d+\.\d+)\s*([+-])\s*(\d+\.\d+)/.exec(p);
      if (decOp) {
        var ds1 = decOp[1], dop = decOp[2], ds2 = decOp[3];
        var d1 = ds1.split('.')[1].length, d2 = ds2.split('.')[1].length;
        if (d1 !== d2) {
          var maxD = Math.max(d1, d2);
          var i1 = Number(ds1.replace('.', '')), i2 = Number(ds2.replace('.', ''));
          var mis1 = (dop === '+' ? (i1 + i2) : (i1 - i2)) / Math.pow(10, maxD);
          var w1 = Number(ds1.split('.')[0]), w2 = Number(ds2.split('.')[0]);
          var f1 = Number(ds1.split('.')[1]), f2 = Number(ds2.split('.')[1]);
          var mis2 = (dop === '+' ? (w1 + w2) : (w1 - w2)) + ((dop === '+' ? (f1 + f2) : (f1 - f2)) / Math.pow(10, maxD));
          if (close(gotN, mis1) || close(gotN, mis2)) return 'diag_decimal_place';
        }
      }
    }

    // 5. Sign error on signed numbers (exact opposite sign or signed direction error)
    if (gotN !== null && expN !== null && expN !== 0) {
      if (close(gotN, -expN)) return 'diag_sign_error';
      var sgnM = /(^|[^0-9a-z)])(-\d+(?:\.\d+)?)\s*([+-])\s*([+-]?\d+(?:\.\d+)?)/.exec(p);
      if (sgnM) {
        var sa1 = Number(sgnM[2]), sop = sgnM[3], sb1 = Number(sgnM[4]);
        var absSum = Math.abs(sa1) + Math.abs(sb1);
        var absDiff = Math.abs(Math.abs(sa1) - Math.abs(sb1));
        if (close(gotN, absSum) || close(gotN, -absSum) || close(gotN, absDiff) || close(gotN, -absDiff)) return 'diag_sign_error';
      }
    }

    return '';
  }

  function spokenMathText(raw, langCode, stationBilingual) {
    var mr = mathRender();
    if (mr && typeof mr.toSpokenMath === 'function') {
      return mr.toSpokenMath(raw, langCode, stationBilingual);
    }
    var s = String(raw == null ? '' : raw);
    if (!s) return '';
    s = s.replace(/\\\(([\s\S]*?)\\\)/g, '$1').replace(/\\\[([\s\S]*?)\\\]/g, '$1');
    s = s.replace(/\$\$([^$]+)\$\$/g, '$1');
    s = s.replace(/\$([^$\n]+)\$/g, function (m, inner) {
      return /[\\^_{}=+\u2212\u00D7\u00F7*/]/.test(inner) ? inner : m;
    });
    s = s.replace(/\\(?:d|t)?frac\s*\{([^}]+)\}\s*\{([^}]+)\}/gi, '$1/$2');
    s = s.replace(/\\times\b/g, ' \u00D7 ').replace(/\\div\b/g, ' \u00F7 ')
      .replace(/\\pm\b/g, ' \u00B1 ').replace(/\\leq?\b/g, ' \u2264 ')
      .replace(/\\geq?\b/g, ' \u2265 ').replace(/\\neq?\b/g, ' \u2260 ')
      .replace(/\\pi\b/g, ' pi ').replace(/\\sqrt\s*\{([^}]+)\}/gi, ' square root of $1 ');
    var fracWords = {
      '1/2': 'one half', '1/3': 'one third', '2/3': 'two thirds',
      '1/4': 'one fourth', '3/4': 'three fourths', '1/5': 'one fifth',
      '2/5': 'two fifths', '3/5': 'three fifths', '4/5': 'four fifths',
      '1/8': 'one eighth', '3/8': 'three eighths', '5/8': 'five eighths', '7/8': 'seven eighths'
    };
    s = s.replace(/\b(\d+)\s+(\d{1,3})\s*\/\s*(\d{1,3})\b/g, function (_, w, n, d) {
      var key = n + '/' + d;
      return w + ' and ' + (fracWords[key] || (n + ' over ' + d));
    });
    s = s.replace(/\b(\d{1,3})\s*\/\s*(\d{1,3})(?![0-9/])/g, function (_, n, d) {
      var key = n + '/' + d;
      return fracWords[key] || (n + ' over ' + d);
    });
    s = s.replace(/\u00B2|\^\s*\{\s*2\s*\}|\^2\b/g, ' squared')
      .replace(/\u00B3|\^\s*\{\s*3\s*\}|\^3\b/g, ' cubed')
      .replace(/\^\s*\{([^}]+)\}/g, ' to the power of $1')
      .replace(/\^([+-]?[A-Za-z0-9]+)/g, ' to the power of $1');
    // Unary negative vs binary minus (run BEFORE expanding =, +, times, divided by to words!)
    s = s.replace(/(^|[(=+:,;\u00D7\u00F7\u2264\u2265\u2260]\s*|\b(?:is|of|to|or|and|equals)\s+)[-\u2212]\s*(\d|[A-Za-z])/g, '$1negative $2');
    s = s.replace(/([A-Za-z0-9)\]])\s*[-\u2212]\s*([A-Za-z0-9(])/g, '$1 minus $2');
    s = s.replace(/\u2264/g, ' is less than or equal to ')
      .replace(/\u2265/g, ' is greater than or equal to ')
      .replace(/\u2260/g, ' is not equal to ')
      .replace(/\u00B1/g, ' plus or minus ')
      .replace(/\u221A/g, ' square root of ')
      .replace(/\u03C0/g, ' pi ')
      .replace(/\u00D7/g, ' times ')
      .replace(/\u00F7/g, ' divided by ')
      .replace(/\+/g, ' plus ')
      .replace(/=/g, ' equals ')
      .replace(/\u2212/g, ' minus ');
    return s.replace(/\s+/g, ' ').trim();
  }

  function sanitizeStaticSvg(rawSvg) {
    var text = String(rawSvg == null ? '' : rawSvg).trim();
    if (!text || text.length > 250000) return '';
    if (text.indexOf('\\') >= 0) return '';
    if (/<!(?:doctype|entity)/i.test(text) || /<\?(?!xml\s)/i.test(text)) return '';
    var open = /<\s*(?:[a-z][a-z0-9._-]*:)?svg(?:\s[^>]*)?(\/?)>/i.exec(text);
    if (!open) return '';
    if (open[1] !== '/' && !/<\s*\/\s*(?:[a-z][a-z0-9._-]*:)?svg\s*>/i.test(text)) return '';
    var plain = text
      .replace(/&#x([0-9a-f]+);?/gi, function (_, hex) { return String.fromCharCode(parseInt(hex, 16) & 0xFFFF); })
      .replace(/&#(\d+);?/g, function (_, dec) { return String.fromCharCode(Number(dec) & 0xFFFF); })
      .replace(/&(colon|newline|tab);/gi, function (_, nm) { return nm.toLowerCase() === 'colon' ? ':' : ''; });
    var packed = plain.replace(/[\x00-\x20]+/g, '');
    if (/<\s*(?:[^\s<>"'=/:]+:)?(?:script|foreignObject|iframe|embed|object|audio|video|animate\w*|set|handler|listener)\b/i.test(plain)) return '';
    if (/[\s"'\/]on[a-z]+\s*=/i.test(plain)) return '';
    if (/(?:java|vb|live)script:/i.test(packed)) return '';
    if (/xml:base\s*=/i.test(plain) || /[\s"'\/]src(?:doc)?\s*=/i.test(plain)) return '';
    if (/(?:-(?:webkit|moz)-)?image-set\s*\(/i.test(plain)) return '';
    var m;
    var hrefRe = /(?:[\s"'\/])(?:[^\s<>"'=/:]+:)?href\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]*))/gi;
    while ((m = hrefRe.exec(plain))) {
      var target = String(m[1] != null ? m[1] : (m[2] != null ? m[2] : (m[3] || ''))).replace(/[\x00-\x20]+/g, '');
      if (target.charAt(0) !== '#') return '';
    }
    var styleRe = /<\s*(?:[^\s<>"'=/:]+:)?style\b(?:"[^"]*"|'[^']*'|[^>"'])*>/gi;
    while ((m = styleRe.exec(plain))) {
      if (/\/\s*>$/.test(m[0])) continue;
      var end = plain.slice(styleRe.lastIndex).search(/<\s*\/\s*(?:[^\s<>"'=/:]+:)?style\s*>/i);
      var css = end < 0 ? plain.slice(styleRe.lastIndex) : plain.slice(styleRe.lastIndex, styleRe.lastIndex + end);
      if (end < 0 || /@import|@font-face|@namespace|url\s*\(|(?:-(?:webkit|moz)-)?image-set\s*\(|expression\s*\(/i.test(css)) return '';
    }
    var urlRe = /url\s*\(\s*(?:"([^"]*)"|'([^']*)'|([^)]*))/gi;
    while ((m = urlRe.exec(plain))) {
      var u = String(m[1] != null ? m[1] : (m[2] != null ? m[2] : (m[3] || ''))).replace(/[\x00-\x20]+/g, '');
      if (u.charAt(0) !== '#') return '';
    }
    return text;
  }

  function resolveItemVisual(it) {
    if (!it || typeof it !== 'object') return null;
    var alt = cleanPipeText(
      (it.visual && typeof it.visual === 'object' && it.visual.alt) || it.visualAlt || it.imageAlt || it.svgAlt || 'Math diagram',
      160
    ) || 'Math diagram';
    var raw = '';
    if (typeof it.svg === 'string' && it.svg.trim()) raw = it.svg.trim();
    else if (typeof it.visualSvg === 'string' && it.visualSvg.trim()) raw = it.visualSvg.trim();
    else if (typeof it.visual === 'string' && it.visual.trim()) raw = it.visual.trim();
    else if (it.visual && typeof it.visual === 'object') {
      raw = String(it.visual.svg || it.visual.uri || it.visual.dataUri || it.visual.src || '').trim();
    } else if (typeof it.visualUri === 'string' && it.visualUri.trim()) raw = it.visualUri.trim();
    else if (typeof it.imageUri === 'string' && it.imageUri.trim()) raw = it.imageUri.trim();
    if (!raw) return null;

    if (/^data:image\/(?:png|jpe?g|webp|gif)(?:;[a-z0-9._+-]+(?:=[^;,\s]+)?)*;base64,[A-Za-z0-9+/=\s]+$/i.test(raw) && raw.length <= 450000) {
      return { uri: raw, alt: alt };
    }
    if (/^data:image\/svg\+xml/i.test(raw)) {
      var dm = /^data:image\/svg\+xml((?:;\s*[a-z0-9._+-]+(?:\s*=\s*[^;,]+)?)*)\s*,([\s\S]*)$/i.exec(raw);
      if (!dm) return null;
      var decoded = '';
      if (/;\s*base64(?:\s*$|;)/i.test(dm[1] || '')) {
        try {
          if (typeof Buffer === 'function') decoded = Buffer.from(dm[2].replace(/\s+/g, ''), 'base64').toString('utf8');
          else if (typeof atob === 'function') decoded = atob(dm[2].replace(/\s+/g, ''));
        } catch (_) { decoded = ''; }
      } else {
        try { decoded = decodeURIComponent(dm[2]); } catch (_) { decoded = dm[2]; }
      }
      var cleanFromUri = sanitizeStaticSvg(decoded);
      return cleanFromUri ? { uri: 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(cleanFromUri), alt: alt } : null;
    }
    var cleanSvg = sanitizeStaticSvg(raw);
    if (cleanSvg) {
      return { uri: 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(cleanSvg), alt: alt };
    }
    return null;
  }

  function acceptedListOf(it) {
    if (!it || typeof it !== 'object') return [];
    var out = [];
    var seen = Object.create(null);
    function pushAns(v) {
      var c = cleanPipeText(v, 200);
      if (!c) return;
      var k = c.toLowerCase();
      if (seen[k]) return;
      seen[k] = true;
      out.push(c);
    }
    if (it.correct != null) pushAns(it.correct);
    if (it.answer != null) pushAns(it.answer);
    if (Array.isArray(it.accepted)) it.accepted.forEach(pushAns);
    if (Array.isArray(it.acceptableAnswers)) it.acceptableAnswers.forEach(pushAns);
    return out;
  }

  function formatNumericKeyDisplay(it) {
    var acc = acceptedListOf(it);
    if (!acc.length) return 'Teacher review (short answer)';
    if (acc.length === 1) return acc[0];
    return acc[0] + ' (also accepts: ' + acc.slice(1).join(', ') + ')';
  }

  function splitQuizLine(line) {
    var s = String(line || '').trim();
    if (!s) return [];
    if (/\s\|\s/.test(s)) {
      return s.split(/\s+\|\s+/).map(function (p) { return p.trim(); }).filter(Boolean);
    }
    if (/\|[^\s|](?:[^|\n]{0,46}[^\s|])?\|/.test(s) && s.indexOf('|*') < 0 && s.indexOf('|=') < 0) {
      return [s];
    }
    return s.split('|').map(function (p) { return p.trim(); }).filter(Boolean);
  }

  function readFormLines(text) {
    var lines = String(text || '').split(/\r\n?|\n/);

    var items = [];
    function invalid(reason) {
      return { items: [], error: 'Line ' + (i + 1) + ' — ' + reason };
    }
    function splitPreservingAbs(rawLine) {
      var masked = [];
      var safe = String(rawLine || '').replace(/(^|[\s(=+\-*/])(\|[^\s|*=\n](?:[^|\n]{0,44}[^\s|\n])?\|)(?=$|[\s)=+\-*/,.;:?!])/g, function (_, pre, tok) {
        var idx = masked.length;
        masked.push(tok);
        return pre + '\uE000ABS' + idx + '\uE001';
      });
      return safe.split('|').map(function (s) {
        var restored = s.replace(/\uE000ABS(\d+)\uE001/g, function (_, k) { return masked[Number(k)] || ''; });
        return restored.trim();
      });
    }
    for (var i = 0; i < lines.length; i++) {
      if (!lines[i].trim()) continue;
      if (items.length >= 60) return invalid('Split the quiz into groups of up to 60 questions.');
      var parts = splitPreservingAbs(lines[i]);
      var prompt = parts[0];
      var stdCode = '';
      var stdLead = /^\s*\[STD:\s*([A-Za-z0-9._:-]{2,36})\]\s*/i.exec(prompt);
      if (stdLead) {
        stdCode = stdLead[1].trim();
        prompt = prompt.slice(stdLead[0].length).trim();
      } else {
        var stdTrail = /\s*\[STD:\s*([A-Za-z0-9._:-]{2,36})\]\s*$/i.exec(prompt);
        if (stdTrail) {
          stdCode = stdTrail[1].trim();
          prompt = prompt.slice(0, prompt.length - stdTrail[0].length).trim();
        }
      }
      if (!prompt) return invalid('Add a question before the choices.');
      if (prompt.length > 500) return invalid('Shorten the question to 500 characters or fewer.');
      if (parts.length === 1) {
        var shortEntry = { type: 'short', prompt: prompt, points: 1 };
        if (stdCode) shortEntry.standard = stdCode;
        items.push(shortEntry);
        continue;
      }
      var rest = parts.slice(1);
      var allEq = rest.length > 0 && rest.every(function (seg) { return seg.charAt(0) === '=' && seg.slice(1).trim().length > 0; });
      if (allEq) {
        var accepted = [];
        var seenAcc = Object.create(null);
        for (var ai = 0; ai < rest.length && accepted.length < 8; ai++) {
          var aVal = rest[ai].slice(1).trim().slice(0, 200);
          var ak = aVal.toLowerCase();
          if (aVal && !seenAcc[ak]) {
            seenAcc[ak] = true;
            accepted.push(aVal);
          }
        }
        if (accepted.length) {
          var numEntry = { type: 'numeric', prompt: prompt, correct: accepted[0], accepted: accepted, points: 1 };
          if (stdCode) numEntry.standard = stdCode;
          items.push(numEntry);
          continue;
        }
      }
      if (parts.length > 13) return invalid('Use up to 12 choices per question.');
      var options = [], correct = '';
      for (var j = 1; j < parts.length; j++) {
        var opt = parts[j];
        if (opt.charAt(0) === '*') {
          if (correct) return invalid('Mark just one correct choice with *.');
          opt = opt.slice(1).trim();
          correct = opt;
        }
        if (!opt) return invalid('Fill in the empty choice or remove the extra |.');
        if (opt.length > 200) return invalid('Shorten choice ' + j + ' to 200 characters or fewer.');
        if (options.some(function (previous) { return cleanPipeText(previous, 200) === cleanPipeText(opt, 200); })) {
          return invalid('Use distinct choices for this question.');
        }
        options.push(opt);
      }
      if (options.length < 2) return invalid('Add a second choice or remove the | for a written response.');
      var entry = { type: 'mc', prompt: prompt, options: options, points: 1 };
      if (correct) entry.correct = correct;
      if (stdCode) entry.standard = stdCode;
      items.push(entry);
    }
    return { items: items, error: '' };
  }

  function parseFormLines(text) {
    return readFormLines(text).items;
  }

  function parseFormDraftHash(hashStr) {
    var raw = String(hashStr || '').replace(/^#/, '');
    if (!raw || raw.indexOf('form-lines=') < 0) return null;
    try {
      var params = new URLSearchParams(raw);
      var title = cleanPipeText(params.get('form-title') || 'Packets Quick Check', 120) || 'Packets Quick Check';
      var linesText = String(params.get('form-lines') || '');
      if (!linesText.trim()) return null;
      if (linesText.length > DRAFT_BYTES || utf8Bytes(linesText).length > DRAFT_BYTES) return { error: DRAFT_TOO_LARGE };
      var checked = readFormLines(linesText);
      return { title: title, text: linesText, items: checked.items, error: checked.error };
    } catch (_) {
      return null;
    }
  }

  function summarizeFormDraft(text) {
    var checked = readFormLines(text);
    var items = checked.items;
    var mcCount = 0;
    var mcAutoCount = 0;
    var numericCount = 0;
    var shortCount = 0;
    var autoGradedCount = 0;
    var missingKeyLines = [];
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      if (it.type === 'mc') {
        mcCount += 1;
        if (it.correct) {
          mcAutoCount += 1;
          autoGradedCount += 1;
        } else {
          missingKeyLines.push(i + 1);
        }
      } else if (it.type === 'numeric' && it.correct) {
        numericCount += 1;
        autoGradedCount += 1;
      } else {
        shortCount += 1;
      }
    }
    var message = '';
    if (checked.error) {
      message = checked.error;
    } else if (!items.length) {
      message = 'Enter one question per line above (or import from a saved Packet .html).';
    } else {
      var parts = [];
      if (mcCount) parts.push(mcCount + ' multiple-choice (' + mcAutoCount + ' auto-graded)');
      if (numericCount) parts.push(numericCount + ' math/numeric (auto-graded)');
      if (shortCount) parts.push(shortCount + ' short-answer');
      message = items.length + ' question' + (items.length === 1 ? '' : 's') + ' ready: ' + parts.join(', ') + '.';
      if (missingKeyLines.length) {
        message += ' Tip: mark the right choice with a leading * on question' + (missingKeyLines.length === 1 ? ' #' : 's #') + missingKeyLines.join(', #') + ' for auto-grading.';
      }
    }
    return {
      total: items.length,
      mcCount: mcCount,
      numericCount: numericCount,
      shortCount: shortCount,
      autoGradedCount: autoGradedCount,
      missingKeyLines: missingKeyLines,
      message: message
    };
  }

  function resolveHomeBanner(homeLang, stationBilingual) {
    var code = cleanPipeText(homeLang, 16).toLowerCase();
    if (!code || code === 'en' || !stationBilingual) return null;
    var pack = typeof stationBilingual.getLanguagePack === 'function'
      ? stationBilingual.getLanguagePack(code)
      : (stationBilingual.LANGUAGES && stationBilingual.LANGUAGES[code]) || null;
    if (!pack) return null;
    var s = pack.strings || {};
    var text = s.intro || s.directions_heading || '';
    var badge = s.offline_badge || '';
    if (!text && !badge) return null;
    return {
      code: pack.code || code,
      name: pack.nativeName || pack.name || code,
      dir: (pack.dir === 'rtl' || !!pack.rtl) ? 'rtl' : 'ltr',
      heading: s.directions_heading || pack.nativeName || pack.name || code,
      text: cleanPipeText(text, 260),
      badge: cleanPipeText(badge, 120)
    };
  }

  function hashSeed32(str) {
    var s = String(str || 'form-b');
    var h = 2166136261 >>> 0;
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h || 1;
  }

  function shuffleQuizChoices(items, seed) {
    var list = Array.isArray(items) ? items : parseFormLines(items);
    var state = hashSeed32(seed || 'form-b');
    var positions = {};
    function nextRand() {
      state = (state + 0x6D2B79F5) >>> 0;
      var t = Math.imul(state ^ (state >>> 15), 1 | state);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    }
    return list.map(function (it) {
      if (!it || typeof it !== 'object') return it;
      var copy = Object.assign({}, it);
      if (it.type !== 'mc' || !Array.isArray(it.options) || it.options.length < 2) return copy;
      var arr = it.options.slice();
      for (var i = arr.length - 1; i > 0; i--) {
        var j = Math.floor(nextRand() * (i + 1));
        var tmp = arr[i];
        arr[i] = arr[j];
        arr[j] = tmp;
      }
      // A short exit ticket can otherwise shuffle to the same letter on every item.
      var answerAt = it.correct ? arr.indexOf(it.correct) : -1;
      if (answerAt >= 0) {
        var used = positions[arr.length] || (positions[arr.length] = arr.map(function () { return 0; }));
        var min = Math.min.apply(null, used);
        var slots = [];
        used.forEach(function (count, pos) { if (count === min) slots.push(pos); });
        var target = slots[Math.floor(nextRand() * slots.length)];
        used[target]++;
        arr.splice(target, 0, arr.splice(answerAt, 1)[0]);
      }
      if (arr.every(function (v, idx) { return v === it.options[idx]; })) {
        if (answerAt < 0) arr.push(arr.shift());
        else if (arr.length > 2) {
          var first = (target + 1) % arr.length;
          var second = (target + 2) % arr.length;
          var saved = arr[first];
          arr[first] = arr[second];
          arr[second] = saved;
        }
      }
      copy.options = arr;
      return copy;
    });
  }

  function packetText(value) {
    return String(value == null ? '' : value).trim();
  }

  function choiceLabelOf(choice) {
    if (!choice || typeof choice !== 'object') return packetText(choice);
    return packetText(choice.label || choice.text || choice.word || (choice.value != null ? choice.value : choice.meaning));
  }

  function extractFormFromPacket(htmlText, verifyCore) {
    var core = verifyCore || (root && root.AlloPacketVerify);
    if (!core || typeof core.readParts !== 'function') {
      return { ok: false, error: 'Packet reader helper is unavailable on this page.' };
    }
    var parsed = core.readParts(String(htmlText || ''));
    if (!parsed || !parsed.ok || !parsed.lesson || !Array.isArray(parsed.lesson.blocks)) {
      return { ok: false, error: 'That file does not look like a saved offline Packets HTML file.' };
    }
    var lesson = parsed.lesson;
    var title = cleanPipeText(lesson.title || lesson.lessonTitle || 'Packets Quick Check', 120) || 'Packets Quick Check';
    var lines = [], skipped = 0, issue = '';

    function invalid(reason) {
      if (!issue) issue = 'Question ' + (lines.length + 1) + ' — ' + reason;
      return '';
    }

    function pushLine(line) {
      if (!line || issue) return;
      if (lines.length >= 60) return invalid('Split the packet into groups of up to 60 questions.');
      var checked = readFormLines(line);
      if (checked.error || checked.items.length !== 1) return invalid(checked.error || 'Keep each question on one line.');
      lines.push(line);
    }

    function formatMcLine(prompt, choices, answer) {
      var p = packetText(prompt);
      if (!p) return '';
      if (choices.length < 2 || choices.length > 12) return invalid('Use 2 to 12 choices.');
      var opts = choices.map(choiceLabelOf);
      var key = packetText(answer), exact = [], folded = [], flagged = [];
      for (var i = 0; i < choices.length; i++) {
        var c = choices[i], label = opts[i];
        var value = packetText(c && typeof c === 'object' ? (c.value != null ? c.value : c.id) : c);
        if (c && (c.correct === true || c.isCorrect === true)) flagged.push(i);
        if (key && (value === key || label === key)) exact.push(i);
        if (key && (value.toLowerCase() === key.toLowerCase() || label.toLowerCase() === key.toLowerCase())) folded.push(i);
      }
      var indices = key ? (exact.length ? exact : folded) : flagged;
      if ((key && indices.length !== 1) || indices.length > 1 || flagged.length > 1 ||
          (flagged.length && flagged[0] !== indices[0])) return invalid('Check the answer against the original choices.');
      var item = { type: 'mc', prompt: p, options: opts, correct: opts[indices[0]] };
      var checked = validateBank([item]);
      return checked.error ? invalid(checked.error) : formatItemsToPipeText([item]);
    }

    for (var b = 0; b < lesson.blocks.length && !issue; b++) {
      var block = lesson.blocks[b];
      if (!block || !Array.isArray(block.items)) continue;
      var act = String(block.activity || '');
      for (var i = 0; i < block.items.length && !issue; i++) {
        var it = block.items[i];
        if (!it || typeof it !== 'object') { skipped++; continue; }
        if (Array.isArray(it.blanks) && it.blanks.length) {
          for (var j = 0; j < it.blanks.length && !issue; j++) {
            var bl = it.blanks[j];
            if (!bl || !Array.isArray(bl.choices) || bl.choices.length < 2) { skipped++; continue; }
            var ctx = packetText(bl.sentence || bl.context || ('Blank ' + (j + 1) + ' in ' + title));
            var ans = bl.correct != null ? bl.correct : (bl.answer != null ? bl.answer : bl.target);
            pushLine(formatMcLine(ctx, bl.choices, ans));
          }
          continue;
        }
        var rawChoices = Array.isArray(it.choices) ? it.choices
          : (Array.isArray(it.options) ? it.options : null);
        var ansVal = it.answer != null ? it.answer
          : (it.correct != null ? it.correct : (it.target != null ? it.target : ''));
        if (rawChoices && rawChoices.length) {
          var q = it.prompt || it.question || it.sentence || it.clue || it.stem || '';
          if (!q && act === 'vocab_meaning' && it.word) q = 'What does "' + it.word + '" mean?';
          else if (!q && act === 'vocab_word' && it.meaning) q = 'Which word matches: ' + it.meaning;
          else if (!q && act === 'vocab_blank' && it.sentence) q = it.sentence;
          else if (!q && it.word) q = 'Choose the match for "' + it.word + '"';
          var line = formatMcLine(q, rawChoices, ansVal);
          if (line) pushLine(line);
          else skipped++;
          continue;
        }
        if (/^(?:math_|compiled_math|missing_number|quantity_discrimination)/.test(act)
          && (it.word || it.prompt || it.problem || it.display || it.expression || (it.left != null && it.right != null))) {
          var mathPrompt = '';
          if (it.left != null && it.right != null && !it.prompt && !it.problem) {
            mathPrompt = 'Which number is bigger: ' + cleanPipeText(it.left, 40) + ' or ' + cleanPipeText(it.right, 40) + '?';
          } else {
            var rawExpr = cleanPipeText(it.prompt || it.problem || it.display || it.word || it.expression, 360);
            mathPrompt = rawExpr
              ? (/^(?:solve|find|compute|evaluate|simplify|factor|which|what|how|compare|order|round|write|calculate|convert)\b|\?$/i.test(rawExpr)
                ? rawExpr
                : ('Solve: ' + rawExpr))
              : '';
          }
          var mathAnswers = [];
          var seenMathA = Object.create(null);
          var pushMathAns = function (v) {
            var c = cleanPipeText(v, 180);
            if (!c || c === '?') return;
            var k = c.toLowerCase();
            if (seenMathA[k]) return;
            seenMathA[k] = true;
            mathAnswers.push(c);
          };
          if (ansVal !== '' && ansVal != null) pushMathAns(ansVal);
          if (Array.isArray(it.acceptableAnswers)) it.acceptableAnswers.forEach(pushMathAns);
          if (Array.isArray(it.accepted)) it.accepted.forEach(pushMathAns);
          if (!mathAnswers.length && it.left != null && it.right != null
            && Number.isFinite(Number(it.left)) && Number.isFinite(Number(it.right))) {
            pushMathAns(String(Math.max(Number(it.left), Number(it.right))));
          }
          if (mathPrompt) {
            pushLine(mathAnswers.length
              ? (mathPrompt + ' | ' + mathAnswers.map(function (a) { return '=' + a; }).join(' | '))
              : mathPrompt);
          } else {
            skipped++;
          }

          continue;
        }
        if (it.prompt || it.question) {
          var rawShortPrompt = packetText(it.prompt || it.question);
          var keyedAns = [];
          if (it.type === 'numeric' || (ansVal !== '' && ansVal != null && ansVal !== '?')) {
            var seenK = Object.create(null);
            var addK = function (v) {
              var c = cleanPipeText(v, 180);
              if (!c || c === '?') return;
              var lk = c.toLowerCase();
              if (seenK[lk]) return;
              seenK[lk] = true;
              keyedAns.push(c);
            };
            if (ansVal !== '' && ansVal != null) addK(ansVal);
            if (Array.isArray(it.accepted)) it.accepted.forEach(addK);
            if (Array.isArray(it.acceptableAnswers)) it.acceptableAnswers.forEach(addK);
          }
          if (keyedAns.length) {
            pushLine(cleanPipeText(it.prompt || it.question, 400) + ' | ' + keyedAns.map(function (a) { return '=' + a; }).join(' | '));
          } else {
            if (/[|\r\n]/.test(rawShortPrompt)) return { ok: false, error: 'A written prompt needs editing before it can be represented as a single quiz line.' };
            pushLine(rawShortPrompt);
          }
          continue;
        }
        skipped++;
      }
    }
    if (issue) return { ok: false, error: issue };
    if (!lines.length) {
      return { ok: false, error: 'No quiz questions or math items were found inside that packet.' };
    }
    return { ok: true, title: title, lines: lines, text: lines.join('\n'), count: lines.length, skipped: skipped, teacherReview: lesson.teacherReview === true };
  }

  function quizItems(input) {
    var checked = validateBank(input);
    if (checked.error) throw new Error(checked.error);
    return checked.items;
  }

  function buildQuizDocxSpec(title, items, opts) {
    var o = opts || {};
    var rawList = quizItems(items);
    var safeTitle = cleanPipeText(title || 'Packets Quick Check', 120) || 'Packets Quick Check';
    var isFormB = o.shuffleChoices === true || String(o.formLabel || '').toLowerCase() === 'form b';
    var list = isFormB ? shuffleQuizChoices(rawList, o.seed || (safeTitle + '|form-b')) : rawList;
    var displayTitle = isFormB && !/\(form\s*b\)/i.test(safeTitle) ? (safeTitle + ' (Form B)') : safeTitle;
    var slug = safeTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 44) || 'packets-quiz';
    var qItems = list.map(function (it) {
      var vis = resolveItemVisual(it);
      var rowObj;
      if (it.type === 'mc' && Array.isArray(it.options) && it.options.length) {
        var ci = it.correct ? it.options.indexOf(it.correct) : -1;
        rowObj = {
          prompt: it.prompt,
          choices: it.options.slice(),
          answer: ci >= 0 ? ci : (it.correct || '')
        };
      } else if (it.type === 'numeric' && it.correct) {
        rowObj = {
          prompt: it.prompt,
          writeLines: 1,
          answer: formatNumericKeyDisplay(it)
        };
      } else {
        rowObj = {
          prompt: it.prompt,
          writeLines: 2,
          answer: 'Teacher review (short answer)'
        };
      }
      if (vis && vis.uri) {
        rowObj.imageUri = vis.uri;
        rowObj.imageAlt = vis.alt;
      }
      return rowObj;
    });
    return {
      model: {
        title: displayTitle,
        subtitle: (isFormB ? 'Form B (shuffled choices) · ' : '') + 'Offline Paper Backup · Zero AI · Code Names Only',
        directions: 'Write your code name at the top. Mark the best choice or write your answer on the lines.',
        homeLanguage: o.homeLang || '',
        mathTypography: true,
        answerKeyOn: true,
        sections: [{
          type: 'questions',
          heading: 'Questions (' + qItems.length + ')',
          items: qItems
        }]
      },
      opts: {
        filename: slug + (isFormB ? '-form-b' : '') + '-quiz-and-key.docx',
        homeLanguage: o.homeLang || '',
        density: o.density || undefined,
        mathTypography: true,
        answerKeyOn: true,
        win: o.win,
        doc: o.doc,
        rasterizer: o.rasterizer
      }
    };
  }

  function buildQuizDocx(title, items, opts) {
    var o = opts || {};
    var docxLib = o.docxLib || (root && root.AlloPacketDocx);
    if (!docxLib || typeof docxLib.buildGeneralHandoutDocx !== 'function') {
      return null;
    }
    var spec = buildQuizDocxSpec(title, items, o);
    return docxLib.buildGeneralHandoutDocx(spec.model, spec.opts);
  }

  function buildQuizDocxAsync(title, items, opts) {
    var o = opts || {};
    var docxLib = o.docxLib || (root && root.AlloPacketDocx);
    if (!docxLib || (typeof docxLib.buildGeneralHandoutDocxAsync !== 'function' && typeof docxLib.buildGeneralHandoutDocx !== 'function')) {
      return Promise.resolve(null);
    }
    var spec;
    try {
      spec = buildQuizDocxSpec(title, items, o);
    } catch (err) {
      return Promise.reject(err);
    }
    if (typeof docxLib.buildGeneralHandoutDocxAsync === 'function') {
      return docxLib.buildGeneralHandoutDocxAsync(spec.model, spec.opts);
    }
    return Promise.resolve(docxLib.buildGeneralHandoutDocx(spec.model, spec.opts));
  }

  function buildPrintableFormQuizHtml(title, items, opts) {
    var o = opts || {};
    var rawList = quizItems(items);
    var safeTitle = cleanPipeText(title || 'Packets Quick Check', 120) || 'Packets Quick Check';
    var isFormB = o.shuffleChoices === true || String(o.formLabel || '').toLowerCase() === 'form b';
    var list = isFormB ? shuffleQuizChoices(rawList, o.seed || (safeTitle + '|form-b')) : rawList;
    if (isFormB && !/\(form\s*b\)/i.test(safeTitle)) safeTitle += ' (Form B)';
    var d = (o.now instanceof Date) ? o.now : new Date();
    var isoDate = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    var letters = 'ABCDEFGHIJKL';
    var banner = resolveHomeBanner(o.homeLang, o.stationBilingual);
    var bannerHtml = banner
      ? ('<div class="lang-box"' + (banner.dir === 'rtl' ? ' dir="rtl"' : '') + ' lang="' + escHtml(banner.code) + '">' +
        '<strong>' + escHtml(banner.heading) + ':</strong> ' + escHtml(banner.text) +
        (banner.badge ? (' <span class="meta">(' + escHtml(banner.badge) + ')</span>') : '') + '</div>\n')
      : '';

    var mr = mathRender(o.mathRender);
    var usedMathCss = false;
    function renderQuizPrintText(txt) {
      var val = String(txt == null ? '' : txt);
      if (mr && typeof mr.renderMathHtml === 'function' && typeof mr.hasMathNotation === 'function' && mr.hasMathNotation(val)) {
        usedMathCss = true;
        return mr.renderMathHtml(val, { lang: o.homeLang, stationBilingual: o.stationBilingual });
      }
      return escHtml(val);
    }

    var hasVisual = false;
    var studentRows = list.map(function (it, idx) {
      var vis = resolveItemVisual(it);
      var visHtml = '';
      if (vis) {
        hasVisual = true;
        visHtml = '<figure class="q-vis"><img src="' + escHtml(vis.uri) + '" alt="' + escHtml(vis.alt) + '"></figure>';
      }
      if (it.type === 'mc' && Array.isArray(it.options)) {
        var optsHtml = it.options.map(function (opt, oi) {
          var letter = letters.charAt(oi) || String(oi + 1);
          return '<li class="opt"><span class="chk">&#9744;</span> <strong>' + letter + '.</strong> ' + renderQuizPrintText(opt) + '</li>';
        }).join('');
        return '<li class="q-item"><p class="q-prompt"><strong>' + (idx + 1) + '.</strong> ' + renderQuizPrintText(it.prompt) + '</p>' + visHtml + '<ul class="opts">' + optsHtml + '</ul></li>';
      }
      if (it.type === 'numeric') {
        return '<li class="q-item"><p class="q-prompt"><strong>' + (idx + 1) + '.</strong> ' + renderQuizPrintText(it.prompt) + '</p>' + visHtml + '<div class="num-ans"><strong>Answer:</strong> <span class="num-blank"></span></div></li>';
      }
      return '<li class="q-item"><p class="q-prompt"><strong>' + (idx + 1) + '.</strong> ' + renderQuizPrintText(it.prompt) + '</p>' + visHtml + '<div class="line"></div><div class="line"></div></li>';
    }).join('\n');

    var hasStandards = list.some(function (it) { return !!(it && it.standard); });
    var keyRows = list.map(function (it, idx) {
      var ansText = 'Teacher review (short answer)';
      if (it.type === 'mc' && Array.isArray(it.options)) {
        if (it.correct) {
          var ci = it.options.indexOf(it.correct);
          var l = ci >= 0 ? (letters.charAt(ci) + '. ') : '';
          ansText = l + it.correct;
        } else {
          ansText = 'No * answer key marked';
        }
      } else if (it.type === 'numeric' && it.correct) {
        ansText = formatNumericKeyDisplay(it);
      }
      var stdTd = hasStandards ? ('<td>' + escHtml(it.standard || '—') + '</td>') : '';
      return '<tr><td class="num">' + (idx + 1) + '</td>' + stdTd + '<td>' + renderQuizPrintText(it.prompt) + '</td><td><strong>' + renderQuizPrintText(ansText) + '</strong></td></tr>';
    }).join('\n');

    var paperImgSrc = hasVisual ? 'data:' : "'none'";
    var printMathCss = (usedMathCss && mr && typeof mr.MATH_RENDER_CSS === 'string') ? ('\n' + mr.MATH_RENDER_CSS) : '';
    return '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n' +
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'none\'; style-src \'unsafe-inline\'; img-src ' + paperImgSrc + '; connect-src \'none\'; form-action \'none\'; base-uri \'none\'; object-src \'none\'">\n' +
      '<meta name="referrer" content="no-referrer">\n' +
      '<title>' + escHtml(safeTitle) + (o.studentOnly ? ' — Student Quiz' : ' — Printable Paper Quiz &amp; Key') + '</title>\n' +
      '<style>@page{size:letter;margin:14mm}body{font-family:system-ui,-apple-system,Segoe UI,sans-serif;color:#111;margin:18px auto;max-width:760px;line-height:1.45;overflow-wrap:anywhere}' +
      'h1{font-size:1.35rem;margin:0 0 6px}h2{font-size:1.15rem;margin:0 0 8px}.meta{font-size:.92rem;color:#333;margin:0 0 14px}' +
      '.lang-box{border:1.5px solid #124e45;border-radius:8px;padding:8px 12px;background:#eef6f3;margin:0 0 14px;font-size:.94rem}' +
      'ol.q-list{list-style:none;padding:0;margin:0}.q-item{margin:0 0 14px;page-break-inside:avoid}.q-prompt{margin:0 0 6px}' +
      '.q-vis{margin:6px 0 8px 18px}.q-vis img{max-width:340px;max-height:190px;height:auto;display:block;border:1px solid #cbd5e1;border-radius:6px;padding:4px;background:#fff}' +
      '.num-ans{margin:8px 0 4px 18px;display:flex;align-items:flex-end;gap:8px}.num-blank{display:inline-block;width:180px;border-bottom:1.5px solid #222;height:20px}' +
      'ul.opts{list-style:none;padding:0 0 0 18px;margin:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(14rem,100%),1fr));gap:4px 12px}' +
      '.opt{margin:2px 0}.chk{font-size:1.05em}.line{border-bottom:1.5px solid #555;height:24px;margin:4px 0 4px 18px}' +
      '.key-page{page-break-before:always;margin-top:24px;padding-top:14px;border-top:2px dashed #666}' +
      'table{width:100%;border-collapse:collapse}th,td{border:1px solid #333;padding:6px 8px;text-align:left;vertical-align:top;font-size:.9rem}' +
      'tr{break-inside:avoid}th{background:#eef3f1}.num{width:2.5rem;text-align:center;font-weight:700}@media print{body{margin:0}.key-page{border-top:none}}' + printMathCss + '</style>\n' +
      '</head>\n<body>\n' +
      '<h1>' + escHtml(safeTitle) + '</h1>\n' +
      '<p class="meta"><strong>Code name:</strong> ________________________ &nbsp;&nbsp; <strong>Date:</strong> ____________ &nbsp;&nbsp; <strong>Items:</strong> ' + list.length + '</p>\n' +
      bannerHtml +
      '<ol class="q-list">\n' + studentRows + '\n</ol>\n' +
      (o.studentOnly ? '' : '<section class="key-page">\n' +
      '<h2>Teacher Answer Key — ' + escHtml(safeTitle) + '</h2>\n' +
      '<p class="meta">Generated ' + escHtml(isoDate) + ' · Give students every question page before this answer key. Keep all key pages for the teacher.</p>\n' +
      '<table><thead><tr><th class="num">#</th>' + (hasStandards ? '<th>Standard</th>' : '') + '<th>Question</th><th>Answer</th></tr></thead><tbody>\n' +
      keyRows + '\n</tbody></table>\n' +
      '</section>\n') +
      '</body>\n</html>\n';
  }

  function buildOfflineStudentQuizHtml(title, items, opts) {
    var o = opts || {};
    var rawList = quizItems(items);
    var safeTitle = cleanPipeText(title || 'Packets Quick Check', 120) || 'Packets Quick Check';
    var isFormB = o.shuffleChoices === true || String(o.formLabel || '').toLowerCase() === 'form b';
    var list = isFormB ? shuffleQuizChoices(rawList, o.seed || (safeTitle + '|form-b')) : rawList;
    if (isFormB && !/\(form\s*b\)/i.test(safeTitle)) safeTitle += ' (Form B)';
    var packetId = 'exit-ticket-' + (safeTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'quiz');
    var banner = resolveHomeBanner(o.homeLang, o.stationBilingual);
    var defaultLearner = cleanCodeName(o.learnerCode || o.defaultLearner || '');
    var qrCrypto = o.qrCrypto || (root && root.AlloPacketQrCrypto);
    if (!qrCrypto && o.qrPublicKey && typeof require === 'function') {
      try { qrCrypto = require('./packets_qr_crypto.js'); } catch (_) {}
    }
    var qrSpec = null;
    if (o.qrPublicKey) {
      if (/^AFSK1[.:]/i.test(String(o.qrPublicKey).trim())) {
        throw new Error('Never embed a private QR secret key (AFSK1...) in a student quiz. Use the public key (AFPK1/AFPK2) or a QR password.');
      }
      if (!qrCrypto || typeof qrCrypto.parsePublicKey !== 'function' || typeof qrCrypto.studentEmbedSource !== 'function') {
        throw new Error('Sealed QR helper (AlloPacketQrCrypto) is required when qrPublicKey is set.');
      }
      qrSpec = qrCrypto.parsePublicKey(String(o.qrPublicKey).trim());
      if (!qrSpec) {
        throw new Error('Invalid teacher QR public key (expected AFPK1... or AFPK2...).');
      }
    }

    var teacherReview = o.teacherReview === true;
    var isCheckMode = teacherReview || o.checkMode === true || String(o.mode || '').toLowerCase() === 'check';
    var readAloudOn = o.readAloud === true;
    var quizMode = isCheckMode ? 'check' : 'practice';
    var hasVisuals = false;
    var hasNumeric = false;
    var homeLangCode = cleanPipeText(o.homeLang || '', 16).toLowerCase().split('-')[0] || '';
    var payload = {
      lessonId: packetId,
      revision: '1',
      title: safeTitle,
      mode: quizMode,
      form: isFormB ? 'offline-quiz-b' : 'offline-quiz',
      defaultLearner: defaultLearner,
      homeLang: homeLangCode || (banner && banner.code) || '',
      teacherReview: teacherReview,
      homeBanner: banner,
      blocks: [{
        activity: 'exit_ticket',
        items: list.map(function (it, idx) {
          var rowType = it.type === 'mc' ? 'mc' : (it.type === 'numeric' ? 'numeric' : 'short');
          if (rowType === 'numeric') hasNumeric = true;
          var row = {
            n: idx + 1,
            type: rowType,
            prompt: it.prompt
          };
          if (it.mathKind && typeof it.mathKind === 'string') {
            row.mathKind = cleanPipeText(it.mathKind, 32).toLowerCase();
          }
          if (it.standard && typeof it.standard === 'string') {
            row.standard = cleanPipeText(it.standard, 36);
          }
          if (rowType === 'mc' && Array.isArray(it.options) && it.options.length) {
            row.choices = it.options.slice();
          }
          if (!teacherReview) {
            if (rowType === 'numeric') {
              var acc = acceptedListOf(it);
              if (acc.length) {
                row.answer = acc[0];
                if (acc.length > 1) row.accepted = acc;
              }
            } else if (it.correct) {
              row.answer = it.correct;
            }
          }
          var vis = resolveItemVisual(it);
          if (vis) {
            hasVisuals = true;
            row.visualUri = vis.uri;
            row.visualAlt = vis.alt;
          }
          return row;
        })
      }]
    };
    if (isCheckMode) {
      payload.check = { readAloudAccommodation: readAloudOn };
    }
    if (readAloudOn) {
      payload.readAloud = true;
    }
    if (qrSpec) {
      payload.qr = { k: qrSpec.publicKey, fp: qrSpec.fingerprint };
    }

    var mr = o.mathRender === false ? null : mathRender(o.mathRender);
    var hasMathTokens = !!(mr && typeof mr.hasMathNotation === 'function' && payload.blocks[0].items.some(function (row) {
      if (mr.hasMathNotation(row.prompt)) return true;
      if (row.answer && mr.hasMathNotation(row.answer)) return true;
      if (Array.isArray(row.accepted) && row.accepted.some(function (a) { return mr.hasMathNotation(a); })) return true;
      return Array.isArray(row.choices) && row.choices.some(function (c) { return mr.hasMathNotation(c); });
    }));
    var useEmbeddedMr = !!(mr && typeof mr.embedSource === 'function' && (hasNumeric || readAloudOn || hasMathTokens));
    var mrEmbedCode = '';
    var mrCss = '';
    if (useEmbeddedMr) {
      var sbForOps = o.stationBilingual || (root && root.AlloPacketStationBilingual);
      var spokenLang = payload.homeLang || (banner && banner.code) || '';
      var spokenOps = null;
      if (spokenLang && spokenLang !== 'en' && sbForOps && typeof sbForOps.getMathSpokenOperators === 'function') {
        try { spokenOps = sbForOps.getMathSpokenOperators(spokenLang); } catch (_) { spokenOps = null; }
      }
      mrEmbedCode = mr.embedSource({ varName: 'MR', ops: spokenOps });
      if (typeof mr.MATH_RENDER_CSS === 'string') mrCss = '\n' + mr.MATH_RENDER_CSS;
    }

    var mathEquivEmbed = useEmbeddedMr
      ? (hasNumeric ? 'function matchNumeric(val,it){var acc=(Array.isArray(it.accepted)&&it.accepted.length)?it.accepted:(it.answer?[it.answer]:[]);var mk=it.mathKind||"auto";for(var i=0;i<acc.length;i++){if(MR.areEquivalent(val,acc[i],mk))return true;}return false;}' : 'function matchNumeric(){return false;}')
      : (hasNumeric ? [
      'function gcdI(a,b){var x=Math.abs(a),y=Math.abs(b);while(y){var t=x%y;x=y;y=t;}return x||1;}',
      'function normR(n,d){if(!isFinite(n)||!isFinite(d)||d===0)return null;if(d<0){n=-n;d=-d;}if(n===0)return{n:0,d:1};var g=gcdI(n,d);return{n:n/g,d:d/g};}',
      'function decR(v){var s=String(v==null?"":v).replace(/\\u2212/g,"-").trim();if(!s||s.length>60)return null;var m=/^([+-]?)\\s*(?:(\\d{1,3}(?:,\\d{3})+|\\d+)(?:\\.(\\d*))?|\\.(\\d+))$/.exec(s);if(!m)return null;var ip=(m[2]||"0").replace(/,/g,""),fp=m[3]!==undefined?m[3]:(m[4]||"");if(ip.length+fp.length>12)return null;return normR((m[1]==="-"?-1:1)*Number((ip+fp)||"0"),Math.pow(10,fp.length));}',
      'function ratR(v){var s=String(v==null?"":v).replace(/[\\u2212\\u2013\\u2014]/g,"-").replace(/\\u2044/g,"/").trim();if(!s||s.length>80)return null;var pm=/^(.+?)\\s*%$/.exec(s);if(pm){var b=decR(pm[1]);return b?normR(b.n,b.d*100):null;}var mm=/^([+-]?)\\s*(\\d{1,3}(?:,\\d{3})+|\\d+)\\s+(\\d+)\\s*\\/\\s*(\\d+)$/.exec(s);if(mm){var w=Number(mm[2].replace(/,/g,"")),mn=Number(mm[3]),md=Number(mm[4]);if(!md||mn>=md)return null;return normR((mm[1]==="-"?-1:1)*(w*md+mn),md);}var ps=s.split("/");if(ps.length===1)return decR(s);if(ps.length!==2)return null;var rn=decR(ps[0]),rd=decR(ps[1]);return(rn&&rd&&rd.n!==0)?normR(rn.n*rd.d,rn.d*rd.n):null;}',
      'function normM(v){var sups="\\u2070\\u00B9\\u00B2\\u00B3\\u2074\\u2075\\u2076\\u2077\\u2078\\u2079\\u207A\\u207B\\u207D\\u207E\\u2071\\u207F",subs="\\u2080\\u2081\\u2082\\u2083\\u2084\\u2085\\u2086\\u2087\\u2088\\u2089\\u208A\\u208B\\u208D\\u208E",nm="0123456789+-()in";var s=String(v==null?"":v).replace(/[\\u2070\\u00B9\\u00B2\\u00B3\\u2074\\u2075\\u2076\\u2077\\u2078\\u2079\\u207A\\u207B\\u207D\\u207E\\u2071\\u207F]+/g,function(r){for(var o="",i=0;i<r.length;i++)o+=nm.charAt(sups.indexOf(r.charAt(i)));return "^{"+o+"}";}).replace(/[\\u2080\\u2081\\u2082\\u2083\\u2084\\u2085\\u2086\\u2087\\u2088\\u2089\\u208A\\u208B\\u208D\\u208E]+/g,function(r){for(var o="",i=0;i<r.length;i++)o+=nm.charAt(subs.indexOf(r.charAt(i)));return "_{"+o+"}";});try{s=s.normalize("NFKC");}catch(_){}s=s.replace(/[\\u2212\\u2013\\u2014]/g,"-").replace(/\\u2044/g,"/").replace(/[\\u00D7\\u00B7\\u22C5]/g,"*").replace(/\\u00F7/g,"/").trim().replace(/\\\\\\(([\\s\\S]*?)\\\\\\)/g,"$1").replace(/\\\\\\[([\\s\\S]*?)\\\\\\]/g,"$1").trim();if(s.length>2&&s.charAt(0)==="$"&&s.charAt(s.length-1)==="$"&&s.indexOf("$",1)===s.length-1)s=s.slice(1,-1).trim();s=s.replace(/\\\\%/g,"%").replace(/\\\\(?:d|t)?frac\\s*\\{\\s*([+-]?[0-9.,]+)\\s*\\}\\s*\\{\\s*([+-]?[0-9.,]+)\\s*\\}/gi,"$1/$2");return s.replace(/\\s*=\\s*/g,"=").replace(/\\s+/g," ").toLowerCase();}',
      'function cmpOp(s){return s.replace(/([_^])\\s*\\{\\s*([a-z0-9])\\s*\\}/g,"$1$2").replace(/\\s*([-+*\\/^=<>()[\\],\\u2264\\u2265\\u2260\\u00B1])\\s*/g,"$1");}',
      'function stripCur(s){var m=/^\\$\\s*([+-]?\\s*(?:\\d[\\d,]*(?:\\.\\d*)?|\\.\\d+))$/.exec(s);return m?m[1].trim():s;}',
      'function mathEquiv(g,w){var s=normM(g),e=normM(w);if(!s||!e)return false;if(s===e||cmpOp(s)===cmpOp(e))return true;var scP=function(r){var c=String(r||"").replace(/[\\u2212\\u2013\\u2014]/g,"-").replace(/,/g,"").trim(),m=/^([+-]?\\d+(?:\\.\\d+)?)\\s*(?:[*x\\u00D7\\u00B7]\\s*10\\s*\\^\\s*(?:\\{\\s*([+-]?\\d+)\\s*\\}|([+-]?\\d+))|[eE]([+-]?\\d+))$/.exec(c);if(m){var mv=Number(m[1]),ev=Number(m[2]!=null?m[2]:(m[3]!=null?m[3]:m[4]));return(isFinite(mv)&&isFinite(ev)&&Math.abs(ev)<=300)?mv*Math.pow(10,ev):null;}return(/^[+-]?(?:\\d+(?:\\.\\d+)?|\\.\\d+)$/.test(c)&&isFinite(Number(c)))?Number(c):null;};if(/[eE][+-]?\\d+|10\\s*\\^/.test(s+" "+e)){var sv=scP(g),ev=scP(w);if(sv!==null&&ev!==null&&Math.abs(sv-ev)<=Math.max(1e-9,Math.abs(ev)*1e-9))return true;}var am1=/^\\|([^|]+)\\|$/.exec(cmpOp(s)),am2=/^\\|([^|]+)\\|$/.exec(cmpOp(e));if(am1||am2){var ar1=am1?ratR(am1[1]):ratR(s),ar2=am2?ratR(am2[1]):ratR(e);if(ar1&&ar2)return(am1?Math.abs(ar1.n):ar1.n)*ar2.d===(am2?Math.abs(ar2.n):ar2.n)*ar1.d;}var sa=/^([a-z])=([^=]+)$/.exec(s),ea=/^([a-z])=([^=]+)$/.exec(e);if(!!sa!==!!ea){s=sa?sa[2].trim():s;e=ea?ea[2].trim():e;if(s===e||cmpOp(s)===cmpOp(e))return true;}else if(sa&&ea){if(sa[1]!==ea[1])return false;s=sa[2].trim();e=ea[2].trim();if(s===e||cmpOp(s)===cmpOp(e))return true;}var sc=stripCur(s),ec=stripCur(e),sr=ratR(sc),er=ratR(ec);if(sr&&er)return sr.n===er.n&&sr.d===er.d;var um=/^([+-]?\\s*(?:\\d{1,3}(?:,\\d{3})+|\\d+)(?:\\.\\d*)?(?:\\s+\\d+\\s*\\/\\s*\\d+|\\s*\\/\\s*[+-]?\\d+(?:\\.\\d*)?)?|[+-]?\\.\\d+)\\s*([a-z]{1,12})$/i;var su=um.exec(sc),eu=um.exec(ec);if(su&&eu&&su[2].toLowerCase()===eu[2].toLowerCase()){var sr2=ratR(su[1]),er2=ratR(eu[1]);if(sr2&&er2)return sr2.n===er2.n&&sr2.d===er2.d;}if(eu&&sr&&!su){var er3=ratR(eu[1]);if(er3)return sr.n===er3.n&&sr.d===er3.d;}return false;}',
      'function matchNumeric(val,it){var acc=(Array.isArray(it.accepted)&&it.accepted.length)?it.accepted:(it.answer?[it.answer]:[]);for(var i=0;i<acc.length;i++){if(mathEquiv(val,acc[i]))return true;}return false;}'
    ].join('\n') : 'function matchNumeric(){return false;}');

    var diagEmbed = [
      'function detectMathDiag(pt,sv,ev){',
      '  var sR=String(sv==null?"":sv).trim(),eR=String(ev==null?"":ev).trim();if(!sR||!eR)return "";',
      '  var ne=function(t){return String(t==null?"":t).replace(/\\\\\\(([\\s\\S]*?)\\\\\\)/g,"$1").replace(/\\\\\\[([\\s\\S]*?)\\\\\\]/g,"$1").replace(/\\$/g,"").replace(/\\\\(?:d|t)?frac\\s*\\{\\s*([^}]+)\\s*\\}\\s*\\{\\s*([^}]+)\\s*\\}/gi,"$1/$2").replace(/\\\\times\\b|\\u00D7|\\u00B7/g,"*").replace(/\\\\div\\b|\\u00F7/g,"/").replace(/[\\u2212\\u2013\\u2014]/g,"-").replace(/\\u2044/g,"/");};',
      '  var toN=function(raw){var c=ne(raw).replace(/^[a-z]\\s*=\\s*/i,"").replace(/^\\$\\s*/,"").replace(/,/g,"").trim();var fm=/^([+-]?\\d+(?:\\.\\d+)?)\\s*\\/\\s*([+-]?\\d+(?:\\.\\d+)?)$/.exec(c);if(fm){var dd=Number(fm[2]);return dd?Number(fm[1])/dd:null;}var mm=/^([+-]?)(\\d+)\\s+(\\d+)\\s*\\/\\s*(\\d+)$/.exec(c);if(mm){var md=Number(mm[4]);return md?(mm[1]==="-"?-1:1)*(Number(mm[2])+Number(mm[3])/md):null;}return(/^[+-]?(?:\\d+(?:\\.\\d+)?|\\.\\d+)$/.test(c)&&isFinite(Number(c)))?Number(c):null;};',
      '  var cl=function(a,b){return a!==null&&b!==null&&isFinite(a)&&isFinite(b)&&Math.abs(a-b)<=1e-6;};',
      '  var p=ne(pt),gN=toN(sR),eN=toN(eR);',
      '  if(gN!==null){var om=/([+-]?\\d+(?:\\.\\d+)?)\\s*([+-])\\s*(\\d+(?:\\.\\d+)?)\\s*([*/])\\s*(\\d+(?:\\.\\d+)?)/.exec(p);if(om){var a1=Number(om[1]),o1=om[2],b1=Number(om[3]),o2=om[4],c1=Number(om[5]);if(o2!=="/"||c1!==0){var s1=o1==="+"?a1+b1:a1-b1,ltr=o2==="*"?s1*c1:s1/c1,tv=o1==="+"?a1+(o2==="*"?b1*c1:b1/c1):a1-(o2==="*"?b1*c1:b1/c1);if(!cl(ltr,tv)&&cl(gN,ltr))return "diag_order_ops_ltr";}}var pm=/(\\d+(?:\\.\\d+)?)\\s*\\*?\\s*\\(\\s*(\\d+(?:\\.\\d+)?)\\s*([+-])\\s*(\\d+(?:\\.\\d+)?)\\s*\\)/.exec(p);if(pm){var pa=Number(pm[1]),pb=Number(pm[2]),po=pm[3],pc=Number(pm[4]),np=po==="+"?pa*pb+pc:pa*pb-pc,wp=pa*(po==="+"?pb+pc:pb-pc);if(!cl(np,wp)&&cl(gN,np))return "diag_order_ops_ltr";}}',
      '  if(gN!==null){var fm=/([+-]?\\d+)\\s*\\/\\s*(\\d+)\\s*([+-])\\s*(\\d+)\\s*\\/\\s*(\\d+)/.exec(p);if(fm){var nn=fm[3]==="+"?Number(fm[1])+Number(fm[4]):Number(fm[1])-Number(fm[4]),nd=fm[3]==="+"?Number(fm[2])+Number(fm[5]):Number(fm[2])-Number(fm[5]);if(nd>0&&cl(gN,nn/nd))return "diag_frac_add_den";}}',
      '  if(gN!==null&&p.indexOf("=")>=0){var e2=/([+-]?\\d*(?:\\.\\d+)?)\\s*([a-z])\\s*([+-])\\s*(\\d+(?:\\.\\d+)?)\\s*=\\s*([+-]?\\d+(?:\\.\\d+)?)/i.exec(p);if(e2){var ea=e2[1]===""||e2[1]==="+"?1:(e2[1]==="-"?-1:Number(e2[1])),eo=e2[3],eb=Number(e2[4]),ec=Number(e2[5]);if(ea!==0){var wr=eo==="+"?ec+eb:ec-eb,rr=eo==="+"?ec-eb:ec+eb;if(cl(gN,wr/ea)||(Math.abs(ea)!==1&&cl(gN,rr*ea)))return "diag_eq_inverse";}}var e1=/(?:^|[^0-9a-z\\/])([+-]?\\d+(?:\\.\\d+)?)\\s*([a-z])\\s*=\\s*([+-]?\\d+(?:\\.\\d+)?)/i.exec(p);if(e1){var ma=Number(e1[1]),mc=Number(e1[3]);if(ma!==0&&(cl(gN,mc*ma)||cl(gN,mc-ma)))return "diag_eq_inverse";}var eD=/([a-z])\\s*\\/\\s*(\\d+(?:\\.\\d+)?)\\s*=\\s*([+-]?\\d+(?:\\.\\d+)?)/i.exec(p);if(eD){var da=Number(eD[2]),dc=Number(eD[3]);if(da!==0&&cl(gN,dc/da))return "diag_eq_inverse";}}',
      '  if(gN!==null&&eN!==null&&(p.indexOf(".")>=0||eR.indexOf(".")>=0||sR.indexOf(".")>=0)){if(eN!==0&&gN*eN>0){var rt=Math.abs(gN/eN),ps=[10,100,1000,0.1,0.01,0.001];for(var pi=0;pi<ps.length;pi++)if(Math.abs(rt-ps[pi])<=ps[pi]*1e-5)return "diag_decimal_place";}var dm=/(\\d+\\.\\d+)\\s*([+-])\\s*(\\d+\\.\\d+)/.exec(p);if(dm){var d1=dm[1].split(".")[1].length,d2=dm[3].split(".")[1].length;if(d1!==d2){var mD=Math.max(d1,d2),i1=Number(dm[1].replace(".","")),i2=Number(dm[3].replace(".","")),m1=(dm[2]==="+"?i1+i2:i1-i2)/Math.pow(10,mD),w1=Number(dm[1].split(".")[0]),w2=Number(dm[3].split(".")[0]),f1=Number(dm[1].split(".")[1]),f2=Number(dm[3].split(".")[1]),m2=(dm[2]==="+"?w1+w2:w1-w2)+((dm[2]==="+"?f1+f2:f1-f2)/Math.pow(10,mD));if(cl(gN,m1)||cl(gN,m2))return "diag_decimal_place";}}}',
      '  if(gN!==null&&eN!==null&&eN!==0){if(cl(gN,-eN))return "diag_sign_error";var sm=/(^|[^0-9a-z)])(-\\d+(?:\\.\\d+)?)\\s*([+-])\\s*([+-]?\\d+(?:\\.\\d+)?)/.exec(p);if(sm){var sa=Number(sm[2]),sb=Number(sm[4]),as=Math.abs(sa)+Math.abs(sb),ad=Math.abs(Math.abs(sa)-Math.abs(sb));if(cl(gN,as)||cl(gN,-as)||cl(gN,ad)||cl(gN,-ad))return "diag_sign_error";}}',
      '  return "";',
      '}'
    ].join('\n');

    var speakEmbed = readAloudOn ? (useEmbeddedMr ? [
      'function spokenMath(raw){return MR.toSpokenMath(raw,lesson.homeLang||(lesson.homeBanner&&lesson.homeBanner.code)||"en");}',
      'function speakLocal(txt){if(!window.speechSynthesis||typeof SpeechSynthesisUtterance!=="function")return;try{var vs=window.speechSynthesis.getVoices()||[];var loc=vs.filter(function(v){return v&&v.localService===true;});if(vs.length&&!loc.length)return;window.speechSynthesis.cancel();var u=new SpeechSynthesisUtterance(spokenMath(txt).slice(0,500));if(loc.length){var en=loc.find(function(v){return /^en\\b/i.test(v.lang||"");});u.voice=en||loc[0];}u.rate=0.95;window.speechSynthesis.speak(u);}catch(_){}}'
    ].join('\n') : [
      'function spokenMath(raw){var s=String(raw||"");s=s.replace(/\\\\\\(([\\s\\S]*?)\\\\\\)/g,"$1").replace(/\\\\\\[([\\s\\S]*?)\\\\\\]/g,"$1").replace(/\\\\(?:d|t)?frac\\s*\\{([^}]+)\\}\\s*\\{([^}]+)\\}/gi,"$1/$2");s=s.replace(/\\|([^\\s|](?:[^|\\n]{0,46}[^\\s|])?)\\|/g," the absolute value of $1 ");var fw={"1/2":"one half","1/3":"one third","2/3":"two thirds","1/4":"one fourth","3/4":"three fourths","1/5":"one fifth","1/8":"one eighth","3/8":"three eighths","5/8":"five eighths","7/8":"seven eighths"};s=s.replace(/\\b(\\d+)\\s+(\\d{1,3})\\s*\\/\\s*(\\d{1,3})\\b/g,function(_,w,n,d){return w+" and "+(fw[n+"/"+d]||(n+" over "+d));});s=s.replace(/\\b(\\d{1,3})\\s*\\/\\s*(\\d{1,3})(?![0-9/])/g,function(_,n,d){return fw[n+"/"+d]||(n+" over "+d);});s=s.replace(/\\u00B2|\\^\\s*\\{\\s*2\\s*\\}|\\^2\\b/g," squared").replace(/\\u00B3|\\^\\s*\\{\\s*3\\s*\\}|\\^3\\b/g," cubed").replace(/\\^\\s*\\{([^}]+)\\}/g," to the power of $1").replace(/\\^([+-]?[A-Za-z0-9]+)/g," to the power of $1");s=s.replace(/(^|[(=+:,;\\u00D7\\u00F7\\u2264\\u2265\\u2260]\\s*|\\b(?:is|of|to|or|and|equals)\\s+)[-\\u2212]\\s*(\\d|[A-Za-z])/g,"$1negative $2").replace(/([A-Za-z0-9)\\]])\\s*[-\\u2212]\\s*([A-Za-z0-9(])/g,"$1 minus $2");s=s.replace(/\\u2264/g," is less than or equal to ").replace(/\\u2265/g," is greater than or equal to ").replace(/\\u2260/g," is not equal to ").replace(/\\u00B1/g," plus or minus ").replace(/\\u221A/g," square root of ").replace(/\\u03C0/g," pi ").replace(/\\u00D7/g," times ").replace(/\\u00F7/g," divided by ").replace(/\\+/g," plus ").replace(/=/g," equals ").replace(/\\u2212/g," minus ");return s.replace(/\\s+/g," ").trim();}',
      'function speakLocal(txt){if(!window.speechSynthesis||typeof SpeechSynthesisUtterance!=="function")return;try{var vs=window.speechSynthesis.getVoices()||[];var loc=vs.filter(function(v){return v&&v.localService===true;});if(vs.length&&!loc.length)return;window.speechSynthesis.cancel();var u=new SpeechSynthesisUtterance(spokenMath(txt).slice(0,500));if(loc.length){var en=loc.find(function(v){return /^en\\b/i.test(v.lang||"");});u.voice=en||loc[0];}u.rate=0.95;window.speechSynthesis.speak(u);}catch(_){}}'
    ].join('\n')) : '';


    // Match saved progress to the selected edition. Only student-visible content is included.
    payload.quizRevision = hashSeed32(JSON.stringify([payload.form, payload.mode, payload.teacherReview, payload.blocks])).toString(36);
    var scriptBody = [
      '(function(){',
      '"use strict";',
      'var lesson=' + safeJsonForScriptTag(payload) + ';',
      'var labels={};',
      'var isCheck=lesson.mode==="check";',
      'var list=(lesson.blocks&&lesson.blocks[0]&&Array.isArray(lesson.blocks[0].items))?lesson.blocks[0].items:[];',
      'var startedAt=Date.now();',
      'var tries=0;',
      'var lastResult=null;',
      'var firstCorrect={};',
      'var itemDiags={};',
      'var tabLeaves=0,hiddenMs=0,hiddenAt=0;',
      'if(isCheck&&typeof document.addEventListener==="function"){document.addEventListener("visibilitychange",function(){if(tries>0)return;if(document.hidden){tabLeaves+=1;hiddenAt=Date.now();}else if(hiddenAt){hiddenMs+=Math.max(0,Date.now()-hiddenAt);hiddenAt=0;}});}',
      mrEmbedCode,
      useEmbeddedMr
        ? 'function renderQText(parent,txt){var s=String(txt==null?"":txt);if(MR&&MR.hasMathNotation(s)){parent.appendChild(MR.renderMathNodes(document,s,{lang:lesson.homeLang||(lesson.homeBanner&&lesson.homeBanner.code)||"en"}));}else{parent.appendChild(document.createTextNode(s));}}'
        : 'function renderQText(parent,txt){parent.appendChild(document.createTextNode(String(txt==null?"":txt)));}',
      mathEquivEmbed,
      diagEmbed,
      'var app=document.getElementById("app");',
      'if(!app)return;',
      'app.replaceChildren();',
      'var top=document.createElement("div");top.className="q-top";',
      'var h1=document.createElement("h1");h1.textContent=lesson.title||"Packets Quick Check";top.appendChild(h1);',
      'var tools=document.createElement("div");tools.className="q-tools";',
      'var szBtn=document.createElement("button");szBtn.type="button";szBtn.className="btn";szBtn.id="q-text-size";szBtn.setAttribute("aria-pressed","false");szBtn.textContent="Larger text (A+)";',
      'szBtn.addEventListener("click",function(){var on=document.body.classList.toggle("q-text-lg");szBtn.setAttribute("aria-pressed",String(on));szBtn.textContent=on?"Normal text (A)":"Larger text (A+)";});',
      'var hcBtn=document.createElement("button");hcBtn.type="button";hcBtn.className="btn";hcBtn.id="q-contrast";hcBtn.setAttribute("aria-pressed","false");hcBtn.textContent="High contrast";',
      'hcBtn.addEventListener("click",function(){var on=document.body.classList.toggle("q-hc");hcBtn.setAttribute("aria-pressed",String(on));hcBtn.textContent=on?"Standard contrast":"High contrast";});',
      'tools.appendChild(szBtn);tools.appendChild(hcBtn);top.appendChild(tools);app.appendChild(top);',
      'var meta=document.createElement("p");meta.className="meta";meta.textContent=lesson.teacherReview?"Single submission. Your teacher will review your answers.":isCheck?"Offline check (single submission, no answer hints shown) · Zero AI · Zero account · Zero network.":"Offline self-grading quick check · Zero AI · Zero account · Zero network.";app.appendChild(meta);',
      'if(lesson.homeBanner&&lesson.homeBanner.text){',
      '  var hb=document.createElement("div");hb.className="q-lang";hb.id="q-home-banner";hb.setAttribute("dir",lesson.homeBanner.dir==="rtl"?"rtl":"ltr");hb.setAttribute("lang",lesson.homeBanner.code||"");',
      '  var hst=document.createElement("strong");hst.textContent=(lesson.homeBanner.heading||lesson.homeBanner.name)+": ";hb.appendChild(hst);',
      '  hb.appendChild(document.createTextNode(lesson.homeBanner.text+(lesson.homeBanner.badge?(" ("+lesson.homeBanner.badge+")"):"")));',
      '  app.appendChild(hb);',
      '}',
      'var lf=document.createElement("div");lf.className="field";',
      'var ll=document.createElement("label");ll.setAttribute("for","q-learner");ll.textContent="Your code name (do not type your real name)";',
      'var li=document.createElement("input");li.type="text";li.id="q-learner";li.maxLength=40;li.autocomplete="off";li.spellcheck=false;li.placeholder="e.g., BlueFox";',
      'function cleanCode(t){var s=String(t||"");try{return s.normalize("NFC").replace(new RegExp("[^\\\\p{L}\\\\p{M}\\\\p{N} ._-]+","gu"),"").replace(/\\s+/g," ").trim().slice(0,40).trim();}catch(_){return s.replace(/[^\\w .-]+/g,"").replace(/\\s+/g," ").trim().slice(0,40).trim();}}',
      '(function(){var rawH=String((window.location&&window.location.hash)||"").replace(/^#/,"");var pick="";if(rawH){var m=/(?:^|&)(?:learner|code)=([^&]+)/i.exec(rawH);pick=m?m[1]:(rawH.indexOf("=")<0?rawH:"");if(pick){try{pick=decodeURIComponent(pick.replace(/\\+/g," "));}catch(_){}}}var c=cleanCode(lesson.defaultLearner||pick||"");if(c)li.value=c;if(lesson.defaultLearner)li.readOnly=true;})();',
      'function validCode(){',
      '  var raw=li.value.trim().replace(/\\s+/g," "),name=cleanCode(raw);',
      '  try{raw=raw.normalize("NFC");}catch(_){}',
      '  if(!name||raw!==name||!name.replace(/[ ._-]/g,""))return false;',
      '  try{return new RegExp("[\\\\p{L}\\\\p{N}]","u").test(name);}catch(_){return /[a-z0-9]/i.test(name);}',
      '}',
      'lf.appendChild(ll);lf.appendChild(li);app.appendChild(lf);',
      'var progRow=document.createElement("div");progRow.className="q-prog";',
      'var progTxt=document.createElement("span");progTxt.id="q-progress";progTxt.textContent="Answered 0 of "+list.length;',
      'var progBar=document.createElement("progress");progBar.id="q-progress-bar";progBar.max=Math.max(1,list.length);progBar.value=0;',
      'progRow.appendChild(progTxt);progRow.appendChild(progBar);app.appendChild(progRow);',
      'var host=document.createElement("div");host.id="q-list";app.appendChild(host);',
      'var act=document.createElement("div");act.className="actions";',
      'var chkBtn=document.createElement("button");chkBtn.type="button";chkBtn.className="btn btn-primary";chkBtn.id="q-check";chkBtn.textContent=isCheck?"Submit my answers":"Check my answers";',
      'var saveBtn=document.createElement("button");saveBtn.type="button";saveBtn.className="btn";saveBtn.id="q-save";saveBtn.disabled=true;saveBtn.textContent="Save my results (.csv)";',
      qrSpec ? 'var qrBtn=document.createElement("button");qrBtn.type="button";qrBtn.className="btn";qrBtn.id="q-qr";qrBtn.disabled=true;qrBtn.textContent="Show sealed QR code";' : '',
      isCheckMode ? '' : 'var resetBtn=document.createElement("button");resetBtn.type="button";resetBtn.className="btn";resetBtn.id="q-reset";resetBtn.textContent="Start over";',
      'act.appendChild(chkBtn);act.appendChild(saveBtn);' + (qrSpec ? 'act.appendChild(qrBtn);' : '') + (isCheckMode ? '' : 'act.appendChild(resetBtn);') + 'app.appendChild(act);',
      'var statusEl=document.createElement("p");statusEl.id="q-status";statusEl.className="meta";statusEl.setAttribute("role","status");statusEl.setAttribute("aria-live","polite");app.appendChild(statusEl);',
      qrSpec ? 'var qrBox=document.createElement("div");qrBox.id="q-qr-box";qrBox.className="q-qr-box";qrBox.hidden=true;app.appendChild(qrBox);' : '',
      qrSpec ? ('var QR=' + qrCrypto.studentEmbedSource() + ';') : '',
      speakEmbed,
      'var letters="ABCDEFGHIJKL";',
      'function pad2(n){return String(n).padStart(2,"0");}',
      'function isoLocal(ms){var d=new Date(ms);return d.getFullYear()+"-"+pad2(d.getMonth()+1)+"-"+pad2(d.getDate())+"T"+pad2(d.getHours())+":"+pad2(d.getMinutes())+":"+pad2(d.getSeconds());}',
      'function csvCell(v){var s=String(v==null?"":v);if(/^[ \\t\\r\\n]*[=+\\-@|]|^[\\t\\r]/.test(s))s="\'"+s;if(/[",\\r\\n]/.test(s))return "\\""+s.replace(/"/g,"\\"\\"")+"\\"";return s;}',
      'function quizValue(value){return value.charAt(0)==="\'"?"\'"+value:value;}',
      'var win=window;',
      'var snapEl=document.getElementById(\'packet-store-snapshot\');',
      'var storeKey="alloflow-take-home:"+(lesson.lessonId||"exit-ticket")+":"+(lesson.revision||"1");',
      'function relaySave(message){if(win.parent&&win.parent!==win){try{win.parent.postMessage(message,\'*\');return true;}catch(_){}}return false;}',
      'var controls=[];',
      'function persistPlace(finished){',
      '  if(!snapEl)return;',
      '  var ans=controls.map(function(c){return c.getValue();});',
      '  var nextIdx=ans.indexOf("");',
      '  if(nextIdx<0)nextIdx=Math.max(0,ans.length-1);',
      '  var payload={quizRevision:lesson.quizRevision,index:nextIdx,total:list.length,learner:cleanCode(li.value),answers:ans,finishedAt:finished&&lastResult?lastResult.endedAt:0,startedAt:startedAt,sessionId:lastResult&&lastResult.sessionId};',
      '  relaySave({kind:"alloflow-packet-store",key:storeKey,value:JSON.stringify(payload)});',
      '}',
      'var pendingPartial="";',
      'function edited(){',
      '  if(isCheck&&tries>0)return;',
      '  if(lastResult){lastResult=null;saveBtn.disabled=true;statusEl.textContent="Answers changed. Check them again before saving.";if(typeof qrBtn!=="undefined"){qrBtn.disabled=true;qrBox.hidden=true;qrBox.replaceChildren();}}',
      '  updateProgress();persistPlace(false);',
      '}',
      'function updateProgress(){if(pendingPartial){pendingPartial="";chkBtn.textContent="Submit my answers";statusEl.textContent="";}var n=0;controls.forEach(function(c){if(c.getValue())n+=1;});progTxt.textContent="Answered "+n+" of "+list.length;progBar.value=n;}',
      'li.addEventListener("input",edited);',
      'list.forEach(function(it,idx){',
      '  var card=document.createElement("article");card.className="q-card";',
      '  var head=document.createElement("div");head.className="q-card-head";',
      '  var p=document.createElement("p");p.className="q-prompt";',
      '  var num=document.createElement("strong");num.textContent=(idx+1)+". ";p.appendChild(num);',
      '  renderQText(p,it.prompt);head.appendChild(p);',
      readAloudOn ? '  if(window.speechSynthesis&&typeof SpeechSynthesisUtterance==="function"){var spk=document.createElement("button");spk.type="button";spk.className="btn q-speak";spk.textContent="Read aloud";spk.setAttribute("aria-label","Read question "+(idx+1)+" aloud");spk.addEventListener("click",function(){var chText=(it.type==="mc"&&it.choices&&it.choices.length)?(" Choices: "+it.choices.map(function(o,oi){return (letters.charAt(oi)||String(oi+1))+". "+o;}).join(". ")):"";speakLocal("Question "+(idx+1)+". "+it.prompt+chText);});head.appendChild(spk);}' : '',
      '  card.appendChild(head);',
      '  if(it.visualUri&&String(it.visualUri).indexOf("data:image/")===0){var fig=document.createElement("figure");fig.className="q-vis";var im=document.createElement("img");im.src=it.visualUri;im.alt=it.visualAlt||"Math diagram";fig.appendChild(im);card.appendChild(fig);}',
      '  var fb=document.createElement("p");fb.className="q-fb";fb.hidden=true;',
      '  var getter,setter,resetter,locker;',
      '  if(it.type==="mc"&&it.choices&&it.choices.length){',
      '    var grp=document.createElement("div");grp.className="q-opts";grp.setAttribute("role","radiogroup");grp.setAttribute("aria-label","Question "+(idx+1)+": "+it.prompt);',
      '    var name="q_"+idx;',
      '    it.choices.forEach(function(opt,oi){',
      '      var lbl=document.createElement("label");lbl.className="q-opt";',
      '      var inp=document.createElement("input");inp.type="radio";inp.name=name;inp.value=opt;',
      '      inp.addEventListener("change",edited);',
      '      var sp=document.createElement("span");sp.appendChild(document.createTextNode((letters.charAt(oi)||String(oi+1))+". "));renderQText(sp,opt);',
      '      lbl.appendChild(inp);lbl.appendChild(sp);grp.appendChild(lbl);',
      '    });',
      '    card.appendChild(grp);',
      '    getter=function(){var ch=grp.querySelector("input:checked");return ch?ch.value:"";};',
      '    setter=function(v){var t=String(v||"");Array.prototype.forEach.call(grp.querySelectorAll("input"),function(el){el.checked=(t!==""&&el.value===t);});};',
      '    resetter=function(){Array.prototype.forEach.call(grp.querySelectorAll("input"),function(el){el.checked=false;});};',
      '    locker=function(){Array.prototype.forEach.call(grp.querySelectorAll("input"),function(el){el.disabled=true;});};',
      '  }else{',
      '    var inp=document.createElement("input");inp.type="text";inp.className=it.type==="numeric"?"q-text q-num":"q-text";inp.maxLength=240;inp.autocomplete="off";inp.spellcheck=false;inp.placeholder=it.type==="numeric"?"Type a number or math answer (e.g., 3/4, 0.5, -2)":"Type your answer";inp.setAttribute("aria-label","Question "+(idx+1)+": "+it.prompt);',
      '    inp.addEventListener("input",edited);',
      '    card.appendChild(inp);',
      '    var padBtns=[];',
      '    if(it.type==="numeric"){',
      '      var pad=document.createElement("div");pad.className="q-math-pad";pad.setAttribute("role","group");pad.setAttribute("aria-label","Math symbols for question "+(idx+1));',
      '      [["\\u2212","-","Minus or negative"],["/","/","Fraction slash"],[".",".","Decimal point"],["^","^","Exponent"],["|","|","Absolute value bar"]].forEach(function(sym){',
      '        var sb=document.createElement("button");sb.type="button";sb.className="btn q-pad-btn";sb.textContent=sym[0];sb.setAttribute("aria-label","Insert "+sym[2]);',
      '        sb.addEventListener("click",function(){if(inp.disabled)return;var sPos=typeof inp.selectionStart==="number"?inp.selectionStart:inp.value.length;var ePos=typeof inp.selectionEnd==="number"?inp.selectionEnd:inp.value.length;inp.value=inp.value.slice(0,sPos)+sym[1]+inp.value.slice(ePos);try{inp.focus();inp.setSelectionRange(sPos+sym[1].length,sPos+sym[1].length);}catch(_){}edited();});',
      '        padBtns.push(sb);pad.appendChild(sb);',
      '      });',
      '      card.appendChild(pad);',
      '    }',
      '    getter=function(){return String(inp.value||"").trim();};',
      '    setter=function(v){inp.value=String(v||"").slice(0,240);};',
      '    resetter=function(){inp.value="";};',
      '    locker=function(){inp.disabled=true;padBtns.forEach(function(b){b.disabled=true;});};',
      '  }',
      '  card.appendChild(fb);host.appendChild(card);',
      '  controls.push({item:it,getValue:getter,setValue:setter,reset:resetter,lock:locker,fb:fb});',
      '});',
      'var resume=null;',
      'if(snapEl){try{',
      '  var safeRev=function(k,v){return(k==="__proto__"||k==="constructor"||k==="prototype")?undefined:v;};',
      '  var snap=JSON.parse(snapEl.textContent||"{}",safeRev),stored=snap&&snap.items&&snap.items[storeKey];',
      '  var sv=typeof stored==="string"&&stored?JSON.parse(stored,safeRev):null;',
      '  if(sv&&sv.quizRevision===lesson.quizRevision&&Array.isArray(sv.answers)&&sv.answers.length===controls.length){',
      '    var rc=cleanCode(sv.learner);',
      '    if(!li.value&&rc)li.value=rc;',
      '    if(rc===li.value){',
      '      controls.forEach(function(c,i){c.setValue(sv.answers[i]);});',
      '      if(isCheck&&validCode()&&sv.finishedAt>0&&sv.startedAt>0&&sv.startedAt<=sv.finishedAt&&/^quiz-[a-z0-9-]+$/.test(sv.sessionId))resume=sv;',
      '    }',
      '  }',
      '}catch(_){}}',
      'updateProgress();',
      'function isItemAutoScored(it){return (it.type==="mc"||it.type==="numeric")&&!!it.answer;}',
      'function isItemRight(val,it){if(it.type==="mc")return val===it.answer;if(it.type==="numeric")return matchNumeric(val,it);return !!val;}',
      'function evaluate(saved){',
      '  if(isCheck&&tries>0)return;',
      '  if(isCheck){',
      '    var values=controls.map(function(c){return c.getValue();});',
      '    var missing=values.filter(function(v){return !v;}).length;',
      '    if(missing===values.length){statusEl.textContent="Answer at least one question before submitting.";return;}',
      '    if(!validCode()){statusEl.textContent="Enter your code name before submitting. Use letters, numbers, spaces, dots, hyphens or underscores.";li.focus();return;}',
      '    if(!saved&&missing&&pendingPartial!==JSON.stringify(values)){pendingPartial=JSON.stringify(values);statusEl.textContent=missing+" unanswered. You can finish them now or submit once with blanks.";chkBtn.textContent="Submit with blanks";return;}',
      '    pendingPartial="";chkBtn.textContent="Submitted";li.readOnly=true;',
      '  }',
      '  tries+=1;',
      '  var scored=0,right=0,answered=0,firstRight=0;',
      '  controls.forEach(function(c,idx){',
      '    var val=c.getValue();',
      '    if(val)answered+=1;',
      '    if(isItemAutoScored(c.item)){',
      '      scored+=1;',
      '      var ok=isItemRight(val,c.item);',
      '      if(ok)right+=1;',
      '      if(!ok&&val){var dg=detectMathDiag(c.item.prompt,val,c.item.answer||"");if(dg&&!itemDiags[idx])itemDiags[idx]=dg;}',
      '      if(tries===1)firstCorrect[idx]=ok;',
      '      if(firstCorrect[idx])firstRight+=1;',
      '      c.fb.hidden=false;',
      '      if(isCheck){',
      '        c.fb.className="q-fb q-note";',
      '        c.fb.textContent=val?"Answer recorded.":"No answer entered.";',
      '      }else{',
      '        c.fb.className="q-fb "+(ok?"q-ok":"q-miss");',
      '        c.fb.textContent=ok?"Correct!":(val?"Not quite — try again or review with your teacher.":(c.item.type==="mc"?"Choose an answer above.":"Type your answer above."));',
      '      }',
      '    }else{',
      '      if(tries===1)firstCorrect[idx]=false;',
      '      c.fb.hidden=false;',
      '      c.fb.className="q-fb q-note";',
      '      c.fb.textContent=val?"Response recorded for teacher review.":c.item.type==="mc"?"No answer selected.":isCheck?"No response entered.":"Type a short response above.";',
      '    }',
      '    if(isCheck&&c.lock)c.lock();',
      '  });',
      '  if(isCheck){',
      '    chkBtn.disabled=true;',
      '    statusEl.textContent="Submitted "+answered+" of "+list.length+" answer(s). Save your results (.csv)"+(lesson.qr?" or show your Sealed QR code":"")+" for your teacher.";',
      '  }else{',
      '    statusEl.textContent=scored?("Checked: "+right+" of "+scored+" auto-graded question(s) right ("+answered+" of "+list.length+" answered)."):("Recorded "+answered+" of "+list.length+" response(s).");',
      '  }',
      '  if(saved)startedAt=saved.startedAt;',
      '  lastResult=buildResultObj(saved);',
      '  saveBtn.disabled=false;',
      qrSpec ? '  qrBtn.disabled=false;' : '',
      '  if(!saved){',
      '    persistPlace(isCheck||(answered===list.length&&list.length>0));',
      '    if(snapEl&&scored)relaySave({kind:"alloflow-packet-progress",summary:{codeName:lastResult.learner,title:lesson.title||"Packets Quick Check",activities:["exit_ticket"],given:scored,correct:right,firstTry:firstRight,date:isoLocal(lastResult.endedAt).slice(0,10)}});',
      '  }',
      '}',
      'function buildResultObj(saved){',
      '  var now=saved?saved.finishedAt:Date.now();',
      '  var code=cleanCode(li.value)||"Student";',
      '  var durMs=Math.max(1000,now-startedAt);',
      '  var sid=saved?saved.sessionId:"quiz-"+now.toString(36)+"-"+Math.random().toString(36).slice(2,8);',
      '  var rows=[],doneN=0,firstN=0,retryN=0,missN=0,manualN=0;',
      '  controls.forEach(function(c,idx){',
      '    var val=c.getValue(),scored=isItemAutoScored(c.item);',
      '    var ok=scored&&isItemRight(val,c.item),ft=ok&&!!firstCorrect[idx];',
      '    if(val)doneN+=1;',
      '    if(!scored)manualN+=1;else if(ok){if(ft)firstN+=1;else retryN+=1;}else missN+=1;',
      '    var diagTag=itemDiags[idx]||((!ok&&val&&scored)?detectMathDiag(c.item.prompt,val,c.item.answer||""):"");',
      '    var rItem={itemId:"exit_ticket-"+pad2(idx+1),activity:"exit_ticket",word:c.item.prompt,target:c.item.answer||"",standard:c.item.standard||"",responses:val?[val]:[],scored:scored,practice:!scored,correct:ok,firstTry:ft,tries:val?tries:0,done:!!val,ms:Math.round(durMs/Math.max(1,controls.length)),flag:ok?"":"review"};',
      '    if(diagTag)rItem.supports=[diagTag];',
      '    rows.push(rItem);',
      '  });',
      '  var totalHiddenS=isCheck?Math.round((hiddenMs+(hiddenAt?Math.max(0,now-hiddenAt):0))/1000):0;',
      '  return {format:"alloflow-packet-result/1",sessionId:sid,lessonTitle:lesson.title||"Packets Quick Check",learner:code,endedAt:now,startedLocal:isoLocal(startedAt),finishedLocal:isoLocal(now),durationMs:durMs,tabLeaves:isCheck?tabLeaves:0,hiddenS:totalHiddenS,packet:{id:lesson.lessonId||"exit-ticket",version:"1",mode:isCheck?"check":"practice",form:lesson.form||"offline-quiz"},summary:{items:controls.length,done:doneN,firstTry:firstN,afterRetry:retryN,missed:missN,practised:manualN},activityTitles:{exit_ticket:"Quick Check"},items:rows};',
      '}',
      'function buildCsv(r){',
      '  var p=r.packet,dur=Math.round(r.durationMs/1000);',
      '  var hdr=["format","session_id","packet_id","packet_version","form","mode","learner","started_local","finished_local","duration_s","item_n","item_id","activity","activity_title","scored","word","target","responses","correct","first_try","tries","time_ms","supports","flag"];',
      '  var rows=[hdr.join(",")];',
      '  r.items.forEach(function(it,idx){',
      '    var supList=["offline_quiz"];if(lesson.readAloud)supList.push("read_aloud");if(it.standard)supList.push("std:"+it.standard);if(idx===0&&isCheck&&(r.tabLeaves>0||r.hiddenS>0)){supList.push("tab_leaves:"+r.tabLeaves);supList.push("hidden_s:"+r.hiddenS);}if(Array.isArray(it.supports))it.supports.forEach(function(s){if(s)supList.push(s);});supList.push("csv_quote_v1");',
      '    rows.push([r.format,r.sessionId,p.id,p.version,p.form,p.mode,r.learner,r.startedLocal,r.finishedLocal,dur,idx+1,it.itemId,it.activity,"Quick Check",it.scored?"1":"0",quizValue(it.word),quizValue(it.target),quizValue(it.responses[0]||""),it.correct?"1":"0",it.firstTry?"1":"0",it.tries,it.ms,supList.join(";"),it.flag].map(csvCell).join(","));',
      '  });',
      '  return {code:r.learner,csv:"\\ufeff"+rows.join("\\r\\n")+"\\r\\n"};',
      '}',
      'if(resume)evaluate(resume);',
      'chkBtn.addEventListener("click",function(){evaluate(null);});',
      isCheckMode ? '' : 'resetBtn.addEventListener("click",function(){',
      isCheckMode ? '' : '  lastResult=null;tries=0;firstCorrect={};itemDiags={};startedAt=Date.now();',
      isCheckMode ? '' : '  controls.forEach(function(c){c.reset();c.fb.hidden=true;c.fb.textContent="";});',
      isCheckMode ? '' : ('  saveBtn.disabled=true;' + (qrSpec ? 'qrBtn.disabled=true;qrBox.hidden=true;qrBox.replaceChildren();' : '') + 'statusEl.textContent="Cleared answers. Ready to start over.";'),
      isCheckMode ? '' : '  updateProgress();',
      isCheckMode ? '' : '  if(snapEl)relaySave({kind:"alloflow-packet-store",key:storeKey,value:null});',
      isCheckMode ? '' : '});',
      qrSpec ? 'qrBtn.addEventListener("click",function(){if(!lastResult)return;try{var resObj=lastResult;var sealed=QR.sealResult(resObj,lesson.qr.k);qrBox.replaceChildren();if(sealed.truncated&&resObj.items.some(function(i){return !i.scored&&i.done;})){qrBox.hidden=true;statusEl.textContent="The QR code might omit answers your teacher needs. Use Save my results (.csv) for this quiz.";return;}var cap=document.createElement("p");cap.className="meta";cap.textContent="Sealed QR for "+resObj.learner+" (teacher scans on packets-qr.html · key "+lesson.qr.fp+"):";qrBox.appendChild(cap);var img=QR.qrImgEl(document,sealed.code,{label:"Sealed QR result for "+resObj.learner,scale:5});img.id="q-qr-img";img.setAttribute("data-afqr",sealed.code);qrBox.appendChild(img);qrBox.hidden=false;statusEl.textContent="Sealed QR ready for "+resObj.learner+". Show this screen to your teacher to scan.";}catch(e){statusEl.textContent="Could not make a QR code in this browser. Use Save my results (.csv) instead.";}});' : '',
      'saveBtn.addEventListener("click",function(){',
      '  if(!lastResult)return;',
      '  var out=buildCsv(lastResult);',
      '  var safeFile=out.code.replace(/[^A-Za-z0-9._-]+/g,"-").replace(/^-+|-+$/g,"")||"Student";',
      '  var fname="Packets-quiz-"+safeFile+"-"+isoLocal(Date.now()).slice(0,10)+".csv";',
      '  if(relaySave({kind:"alloflow-packet-save",name:fname,text:out.csv,type:"text/csv;charset=utf-8"})){',
      '    statusEl.textContent=snapEl?("Sent CSV results for "+out.code+" to this page to save."):("Sent CSV results for "+out.code+" to your school portal.");',
      '    return;',
      '  }',
      '  var blob=new Blob([out.csv],{type:"text/csv;charset=utf-8"});',
      '  var url=URL.createObjectURL(blob);',
      '  var a=document.createElement("a");a.href=url;a.download=fname;a.hidden=true;',
      '  var okD=false;try{document.body.appendChild(a);a.click();okD=true;}finally{if(a.parentNode)a.parentNode.removeChild(a);setTimeout(function(){try{URL.revokeObjectURL(url);}catch(_){}},okD?10000:0);}',
      '  if(okD)statusEl.textContent="Download requested for "+out.code+". Check your downloads and turn in the CSV file.";',
      '});',
      readAloudOn ? 'window.addEventListener("pagehide",function(){try{if(window.speechSynthesis&&typeof window.speechSynthesis.cancel==="function")window.speechSynthesis.cancel();}catch(_){}});' : '',
      readAloudOn ? 'document.addEventListener("keydown",function(e){if(!e||e.repeat||e.isComposing||e.keyCode===229||e.ctrlKey||e.metaKey||e.altKey)return;if(e.key==="Escape"){try{if(window.speechSynthesis&&window.speechSynthesis.speaking&&typeof window.speechSynthesis.cancel==="function"){e.preventDefault();window.speechSynthesis.cancel();}}catch(_){}}});' : '',
      '})();'
    ].join('\n');

    var core = o.verifyCore || (root && root.AlloPacketVerify);
    if (!core && typeof require === 'function') {
      try { core = require('./packets_verify_core.js'); } catch (_) {}
    }
    var hashB64 = '';
    var hashHex = '';
    if (core && typeof core.sha256 === 'function') {
      var digest = core.sha256(utf8Bytes(scriptBody));
      if (digest && digest.base64) hashB64 = digest.base64;
      if (digest && digest.hex) hashHex = digest.hex;
    }
    if (!hashB64 || !hashHex) throw new Error('Offline quiz verification is unavailable. Reload the page before exporting a student file.');
    var scriptSrc = "'sha256-" + hashB64 + "'";
    var imgSrc = (qrSpec || hasVisuals) ? 'data:' : "'none'";
    var csp = "default-src 'none'; script-src " + scriptSrc + "; style-src 'unsafe-inline'; img-src " + imgSrc + "; connect-src 'none'; form-action 'none'; base-uri 'none'";
    var manifest = {
      kind: 'alloflow-packet-manifest',
      version: 1,
      packet: {
        id: packetId,
        version: '1',
        mode: quizMode,
        title: safeTitle
      },
      csp: csp,
      scriptSha256: hashHex
    };
    if (defaultLearner) manifest.learner = defaultLearner;
    if (qrSpec) manifest.qr = { keyFingerprint: qrSpec.fingerprint, algorithm: 'X25519 + ChaCha20-Poly1305' };
    if (readAloudOn) manifest.speech = { engine: 'speechSynthesis', localOnly: true };
    if (isCheckMode && readAloudOn) manifest.check = { readAloudAccommodation: true };

    return '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n' +
      '<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
      '<meta http-equiv="Content-Security-Policy" content="' + csp + '">\n' +
      '<meta name="referrer" content="no-referrer">\n' +
      '<title>' + escHtml(safeTitle) + ' — Offline Student Quiz</title>\n' +
      '<style>body{font-family:system-ui,-apple-system,Segoe UI,sans-serif;color:#111;background:#f8faf9;margin:0;padding:18px;line-height:1.45}' +
      'main{max-width:740px;margin:0 auto;background:#fff;border:2px solid #c6d6d0;border-radius:16px;padding:22px}' +
      '.q-top{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;margin-bottom:6px}.q-tools{display:flex;flex-wrap:wrap;gap:8px}' +
      'h1{margin:0;font-size:1.45rem;color:#124e45}.meta{margin:0 0 14px;font-size:.9rem;color:#333}' +
      '.q-lang{border-inline-start:4px solid #124e45;background:#eef6f3;border-radius:10px;padding:9px 12px;margin:0 0 14px;font-size:.96rem}' +
      '.q-qr-box{margin-top:14px;padding:14px;border:2px solid #124e45;border-radius:12px;background:#fff;text-align:center}.q-qr-box img{max-width:100%;height:auto;image-rendering:pixelated;border:6px solid #fff}' +
      '.field{margin:0 0 16px}.field label{display:block;font-weight:700;margin-bottom:4px}' +
      '.field input,.q-text{width:100%;max-width:28rem;padding:10px 12px;border:1.5px solid #64748b;border-radius:10px;font:inherit}' +
      '.q-prog{display:flex;align-items:center;gap:10px;margin:0 0 14px;font-size:.92rem;font-weight:600}.q-prog progress{flex:1;height:12px;accent-color:#124e45}' +
      '.q-card{border:1.5px solid #c6d6d0;border-radius:12px;padding:14px;margin:0 0 12px;background:#fcfdfd}' +
      '.q-card-head{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-start;gap:8px;margin-bottom:8px}' +
      '.q-prompt{margin:0;font-size:1.05rem;flex:1 1 16rem}.q-speak{min-height:36px;padding:6px 12px;font-size:.88rem}.q-opts{display:grid;gap:6px}' +
      '.q-vis{margin:8px 0 10px}.q-vis img{max-width:340px;max-height:200px;height:auto;display:block;border:1px solid #cbd5e1;border-radius:8px;padding:4px;background:#fff}' +
      '.q-math-pad{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}.q-pad-btn{min-width:44px;min-height:44px;padding:6px 12px;font-size:1.05rem}' +
      '.q-opt{display:flex;align-items:center;gap:8px;min-height:42px;padding:6px 10px;border:1.5px solid #cbd5e1;border-radius:10px;cursor:pointer;background:#fff}' +
      '.q-fb{margin:8px 0 0;font-weight:700;font-size:.92rem}.q-ok{color:#065f46}.q-miss{color:#991b1b}.q-note{color:#1e3a8a}' +
      '.actions{display:flex;flex-wrap:wrap;gap:10px;margin-top:16px}' +
      '.btn{min-height:44px;padding:10px 16px;border-radius:10px;border:2px solid #124e45;background:#fff;color:#124e45;font:inherit;font-weight:700;cursor:pointer}' +
      '.btn-primary{background:#124e45;color:#fff}.btn:disabled{opacity:.5;cursor:not-allowed}' +
      '.btn:focus-visible,.q-opt:has(input:focus-visible){outline:3px solid #124e45;outline-offset:2px}' +
      'body.q-text-lg{font-size:1.25rem}body.q-text-lg .q-prompt{font-size:1.35rem}body.q-text-lg .q-opt{min-height:52px;padding:10px 14px}' +
      'body.q-hc{background:#000;color:#fff}body.q-hc main,body.q-hc .q-card,body.q-hc .q-opt,body.q-hc .q-lang,body.q-hc .field input,body.q-hc .q-text{background:#000;color:#fff;border-color:#fbbf24}' +
      'body.q-hc h1,body.q-hc .q-ok{color:#fde047}body.q-hc .meta,body.q-hc .q-note{color:#fff}body.q-hc .q-miss{color:#fca5a5}' +
      'body.q-hc .btn{background:#000;color:#fff;border-color:#fbbf24}body.q-hc .btn-primary{background:#fbbf24;color:#000;border-color:#fbbf24}' +
      '@media (forced-colors:active){main,.q-card,.q-opt,.btn,.q-lang{border:2px solid CanvasText}}' + mrCss + '</style>\n' +
      '</head>\n<body>\n<main id="app"><p>Open this file in a web browser to take this offline quick check.</p></main>\n' +
      '<script type="application/json" id="packet-manifest">' + safeJsonForScriptTag(manifest) + '</script>\n' +
      '<script>' + scriptBody + '</script>\n' +
      '</body>\n</html>\n';
  }

  function cleanCodeName(raw) {
    var s = String(raw == null ? '' : raw).replace(/[\r\n\t]+/g, ' ').trim();
    try {
      s = s.normalize('NFC').replace(new RegExp('[^\\p{L}\\p{M}\\p{N} ._-]+', 'gu'), '').replace(/\s+/g, ' ').trim();
    } catch (_) {
      s = s.replace(/[^\w .-]+/g, '').replace(/\s+/g, ' ').trim();
    }
    return s.slice(0, 40).trim();
  }

  // Use the same identity as Add up results, including its Unicode fallback.
  function rosterKey(code) {
    var reader = root && root.AlloPacketResults;
    if (reader && typeof reader.labelKey === 'function') return reader.labelKey(code);
    var nonName;
    try { nonName = new RegExp('[^\\p{L}\\p{N}]+', 'gu'); } catch (_) { nonName = /[^a-z0-9]+/g; }
    try { code = code.normalize('NFKC'); } catch (_) { /* use original */ }
    return code.toLowerCase().replace(nonName, '').slice(0, 80);
  }

  function checkRosterCodes(raw, options) {
    var list = Array.isArray(raw) ? raw : String(raw || '').split(/[\r\n,;]+/);
    var positions = Object.create(null), out = [], repeated = 0;
    var allowRepeated = options && options.repeatedGroups;
    function reject(reason) { return { ok: false, error: reason, codes: [] }; }
    for (var i = 0; i < list.length; i++) {
      var typed = typeof list[i] === 'string' ? list[i].trim() : null;
      if (typed === '') continue;
      var c = cleanCodeName(typed);
      var pos = i + 1;
      if (!typed || !c || !rosterKey(c)) return reject('Code ' + pos + ' needs a letter or number.');
      var normalized = typed.replace(/\s+/g, ' ');
      try { normalized = normalized.normalize('NFC'); } catch (_) {}
      if (normalized !== c) return reject('Check code ' + pos + '. Use up to 40 characters with letters, numbers, spaces, dots, hyphens or underscores.');
      var key = rosterKey(c);
      var earlier = positions[key];
      if (earlier) {
        if (allowRepeated && earlier.code === c) { repeated++; continue; }
        return reject('Codes ' + earlier.pos + ' and ' + pos + ' would share one results record. Give each student a distinct code using different letters or numbers.');
      }
      positions[key] = { code: c, pos: pos };
      out.push(c);
    }
    if (out.length > 40) return reject('This list has ' + out.length + ' codes. Split it into groups of up to 40 before downloading.');
    if (!out.length) return reject('Enter or import at least one student code name first.');
    return { ok: true, codes: out, repeated: repeated };
  }

  // Low-level archive callers can inspect separate files even for names that
  // group together in Results. The download controls require checkRosterCodes.
  function parseRosterCodeList(raw) {
    var list = Array.isArray(raw) ? raw : String(raw || '').split(/[\r\n,;]+/);
    var seen = Object.create(null), out = [];
    for (var i = 0; i < list.length; i++) {
      var c = cleanCodeName(list[i]);
      if (!c || seen[c.toLowerCase()]) continue;
      seen[c.toLowerCase()] = true;
      out.push(c);
      if (out.length > 40) return [];
    }
    return out;
  }

  function extractCodeNamesFromRoster(rawText) {
    var parsed = null;
    try {
      parsed = parseJsonStrict(String(rawText || ''));
    } catch (_) {
      return { ok: false, error: 'Could not read that file as valid JSON.' };
    }
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { ok: false, error: 'Choose a Class Settings, Google Classroom roster, or saved Packets plan (.json).' };
    }
    if (parsed.kind === 'alloflow-rti-vault/1' || parsed.encrypted === true || parsed.ciphertext) {
      return { ok: false, error: 'That file is passphrase-locked. Unlock it in Make for my class first, then export an unlocked code-name roster.' };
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
    if (!rawList.length) return { ok: false, error: 'No student code names were found inside that JSON file.' };
    var result = checkRosterCodes(rawList, { repeatedGroups: source === 'week' });
    if (result.ok) result.source = source;
    return result;
  }

  function csvCellSafe(v) {
    var s = String(v == null ? '' : v);
    if (/^[ \t\r\n]*[=+\-@|]|^[\t\r]/.test(s)) s = "'" + s;
    if (/[",\r\n]/.test(s)) return '"' + s.replace(/"/g, '""') + '"';
    return s;
  }

  function buildPersonalizedQuizClassZip(title, items, codesInput, opts) {
    var o = opts || {};
    var zipLib = o.zipLib || (root && root.AlloPacketZip);
    if (!zipLib && typeof require === 'function') {
      try { zipLib = require('./packets_zip.js'); } catch (_) {}
    }
    if (!zipLib || typeof zipLib.create !== 'function') return null;
    var rawList = quizItems(items);
    var codes = parseRosterCodeList(codesInput);
    var roster = checkRosterCodes(codesInput);
    if (!rawList.length || !codes.length) return null;

    var safeTitle = cleanPipeText(title || 'Packets Quick Check', 120) || 'Packets Quick Check';
    var slug = safeTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'packets-quiz';
    var alternate = o.alternateForms !== false;
    var baseOpts = {
      homeLang: o.homeLang || '',
      stationBilingual: o.stationBilingual,
      verifyCore: o.verifyCore,
      docxLib: o.docxLib,
      seed: o.seed,
      teacherReview: !!o.teacherReview,
      checkMode: o.checkMode === true,
      readAloud: o.readAloud === true,
      qrPublicKey: o.qrPublicKey || '',
      qrCrypto: o.qrCrypto,
      now: o.now
    };

    var zip = zipLib.create();
    var files = [];
    var assignments = [];
    var assignedPaths = Object.create(null);
    function addEntry(name, data) {
      zip.add(name, data);
      files.push(name);
    }

    var mapRows = ['code_name,form,file_name'];
    codes.forEach(function (code, idx) {
      var isFormB = alternate ? (idx % 2 === 1) : (o.shuffleChoices === true);
      var formTag = isFormB ? 'Form B' : 'Form A';
      var formSlug = isFormB ? 'form-b' : 'form-a';
      var safeCode = code.replace(/[^A-Za-z0-9._-]+/g, '-').replace(/^-+|-+$/g, '') || ('student-' + (idx + 1));
      // Reserve names before adding entries. The ZIP writer also disambiguates
      // paths, but a later rename would leave the teacher map pointing at a peer.
      var stem = 'student-quizzes/' + slug + '__' + safeCode + '__' + formSlug;
      var fileName = stem + '.html';
      var suffix = 2;
      while (assignedPaths[fileName.toLowerCase()]) fileName = stem + '-' + suffix++ + '.html';
      assignedPaths[fileName.toLowerCase()] = true;
      var html = buildOfflineStudentQuizHtml(safeTitle, rawList, Object.assign({}, baseOpts, {
        shuffleChoices: isFormB,
        learnerCode: code
      }));
      addEntry(fileName, html);
      assignments.push({ code: code, form: formTag, fileName: fileName });
      mapRows.push([code, formTag, fileName].map(csvCellSafe).join(','));
    });

    addEntry('paper-backups/' + slug + '-form-a-paper-and-key.html', buildPrintableFormQuizHtml(safeTitle, rawList, Object.assign({}, baseOpts, { shuffleChoices: false })));
    if (alternate || o.shuffleChoices === true) {
      addEntry('paper-backups/' + slug + '-form-b-paper-and-key.html', buildPrintableFormQuizHtml(safeTitle, rawList, Object.assign({}, baseOpts, { shuffleChoices: true })));
    }
    var docxA = buildQuizDocx(safeTitle, rawList, Object.assign({}, baseOpts, { shuffleChoices: false }));
    if (docxA && docxA.bytes) {
      addEntry('paper-backups/' + slug + '-form-a-editable.docx', docxA.bytes);
    }
    addEntry('TEACHER-ASSIGNMENT-MAP.csv', '\ufeff' + mapRows.join('\r\n') + '\r\n');

    var readme = [
      'AlloFlow Packets — Personalized Class Quiz Pack (Zero PII)',
      '==========================================================',
      'Quiz:            ' + safeTitle,
      'Students:        ' + codes.length + ' (code names pre-filled inside each student file)',
      'Form strategy:   ' + (alternate ? 'Auto-alternating Form A / Form B across students' : (o.shuffleChoices ? 'Form B (shuffled choices)' : 'Form A (standard order)')),
      'Privacy:         Zero AI · Zero accounts · connect-src none · Code names only',
      'Scoring:         ' + (o.teacherReview ? 'Teacher review. Student files contain no key. Keep the map and answer keys private.' : 'Student files include the answers for offline scoring. Written responses need teacher review.'),
      roster.error ? 'Check the roster before distribution. ' + roster.error : '',
      '',
      'How to distribute:',
      '  - Option 1 (Offline / LMS): Unzip student-quizzes/ and hand each student their matching code-name HTML file.',
      '  - Option 2 (Mode B2 DOMAIN School Portal): Unzip student-quizzes/ and batch-upload up to 40 HTML files at once in your school portal Teacher Console.',
      '  - Option 3 (Paper Backup): Print Form A / Form B paper copies and detached answer keys from paper-backups/.',
      '',
      'Collect returned CSV files (or Portal returns ZIP) and drop them straight onto packets-results.html (Add up results).',
      ''
    ].join('\n');
    addEntry('README-CLASS-QUIZ-PACK.txt', readme);

    return {
      filename: slug + '-class-quiz-pack-' + codes.length + '-students.zip',
      parts: zip.finish(),
      files: files,
      assignments: assignments,
      assignmentWarning: roster.error || '',
      studentCount: codes.length,
      count: files.length,
      bytes: zip.bytes
    };
  }

  function parseDelimitedTable(text, delim) {
    var rows = [];
    var row = [];
    var cell = '';
    var inQuotes = false;
    var s = String(text || '').replace(/^\uFEFF/, '');
    for (var i = 0; i < s.length; i++) {
      var ch = s.charAt(i);
      if (inQuotes) {
        if (ch === '"') {
          if (i + 1 < s.length && s.charAt(i + 1) === '"') { cell += '"'; i += 1; }
          else inQuotes = false;
        } else {
          cell += ch;
        }
      } else if (ch === '"') {
        inQuotes = true;
      } else if (ch === delim) {
        row.push(cell);
        cell = '';
      } else if (ch === '\r' || ch === '\n') {
        if (ch === '\r' && i + 1 < s.length && s.charAt(i + 1) === '\n') i += 1;
        row.push(cell);
        if (row.some(function (c) { return c.trim() !== ''; })) rows.push(row);
        row = [];
        cell = '';
      } else {
        cell += ch;
      }
    }
    if (inQuotes) return null;
    row.push(cell);
    if (row.some(function (c) { return c.trim() !== ''; })) rows.push(row);
    return rows;
  }

  function formatItemsToPipeText(items) {
    return (Array.isArray(items) ? items : []).map(function (it) {
      var prefix = it && it.standard ? ('[STD:' + it.standard + '] ') : '';
      if (it.type === 'mc') {
        return [prefix + it.prompt].concat(it.options.map(function (choice) {
          return (choice === it.correct ? '*' : '') + choice;
        })).join(' | ');
      }
      if (it.type === 'numeric') {
        var acc = acceptedListOf(it);
        if (acc.length) return prefix + it.prompt + ' | ' + acc.map(function (a) { return '=' + a; }).join(' | ');
      }
      return prefix + it.prompt;
    }).join('\n');
  }

  // The editor, ZIPs, Drive and bank exports all need the same lossless
  // representation. Re-read the proposed text before replacing an open quiz.
  function validateBank(input) {
    if (!Array.isArray(input)) return readFormLines(input);
    function fail(i) {
      return { items: [], error: 'Question ' + (i + 1) + ' cannot be represented without changing its prompt, choices or key.' };
    }
    if (input.length > 60) return { items: [], error: 'Split the quiz into groups of up to 60 questions.' };
    for (var i = 0; i < input.length; i++) {
      var item = input[i];
      if (!item || typeof item.prompt !== 'string' || (item.type !== 'mc' && item.type !== 'short' && item.type !== 'numeric')) return fail(i);
      if (item.type === 'mc' && (!Array.isArray(item.options) || item.options.length < 2 || item.options.length > 12)) return fail(i);
    }
    var parsed = readFormLines(formatItemsToPipeText(input));
    if (parsed.error) return parsed;
    if (parsed.items.length !== input.length) return fail(0);
    for (var j = 0; j < input.length; j++) {
      var a = input[j], b = parsed.items[j];
      if (a.type !== b.type || a.prompt !== b.prompt || (a.correct || '') !== (b.correct || '') ||
          (a.standard || '') !== (b.standard || '') ||
          JSON.stringify(a.options || []) !== JSON.stringify(b.options || [])) return fail(j);
      if (a.type === 'numeric') {
        if (a.mathKind) b.mathKind = a.mathKind;
        if (a.visualUri) b.visualUri = a.visualUri;
        if (a.visualAlt) b.visualAlt = a.visualAlt;
        if (a.visualSvg) b.visualSvg = a.visualSvg;
      }
      if (a.visualUri && !b.visualUri) b.visualUri = a.visualUri;
      if (a.visualAlt && !b.visualAlt) b.visualAlt = a.visualAlt;
      if (a.visualSvg && !b.visualSvg) b.visualSvg = a.visualSvg;
      if (a.svg && !b.svg) b.svg = a.svg;
      if (a.visual && !b.visual) b.visual = a.visual;
      if (a.imageUri && !b.imageUri) b.imageUri = a.imageUri;
      if (a.imageAlt && !b.imageAlt) b.imageAlt = a.imageAlt;
      if (a.svgAlt && !b.svgAlt) b.svgAlt = a.svgAlt;
    }
    return parsed;
  }

  function importedBank(items, format) {
    var checked = validateBank(items);
    if (checked.error || !checked.items.length) return { ok: false, error: checked.error || 'No questions were found under the headers.' };
    return { ok: true, format: format, items: checked.items, text: formatItemsToPipeText(checked.items), count: checked.items.length };
  }

  function parseAiken(lines) {
    var items = [], prompt = [], choices = [], letters = 'ABCDEFGHIJKL';
    function fail(reason) { return { ok: false, error: 'Aiken question ' + (items.length + 1) + ' — ' + reason }; }
    for (var i = 0; i < lines.length; i++) {
      var line = lines[i].trim();
      if (!line) continue;
      if (items.length >= 60) return fail('Split the quiz into groups of up to 60 questions.');
      if (/^ANSWER\s*:/i.test(line)) {
        var match = /^ANSWER\s*:\s*([A-L])[.)]?$/i.exec(line);
        var at = match ? letters.indexOf(match[1].toUpperCase()) : -1;
        if (!prompt.length || choices.length < 2 || at < 0 || at >= choices.length) return fail('Use one ANSWER letter that matches a listed choice.');
        items.push({ type: 'mc', prompt: prompt.join(' '), options: choices, correct: choices[at] });
        prompt = [];
        choices = [];
        continue;
      }
      var option = /^([A-Z])[.)]\s+(.+)$/.exec(line);
      if (option && prompt.length) {
        if (choices.length >= 12 || option[1] !== letters[choices.length]) return fail('List 2 to 12 choices in order starting with A.');
        choices.push(option[2].trim());
      } else {
        if (choices.length) return fail('Add the ANSWER line before the next question.');
        prompt.push(line);
      }
    }
    if (choices.length || prompt.length) return fail('Complete the question and add its ANSWER line.');
    return importedBank(items, 'aiken');
  }

  function parseBankRows(table, hdr, qIdx, ansIdx, optCols, format) {
    var nativeCol = hdr.indexOf('alloflow csv'), letters = 'ABCDEFGHIJKL', items = [];
    function fail(message) { return { ok: false, error: 'Row ' + (ri + 1) + ' — ' + message }; }
    for (var ri = 1; ri < table.length; ri++) {
      if (items.length >= 60) return fail('Split the quiz into groups of up to 60 questions.');
      var row = table[ri];
      var native = nativeCol >= 0;
      if (native && (row[nativeCol] !== '2' || ansIdx < 0)) return fail('Keep the AlloFlow CSV version and Answer column intact.');
      if (row.length > hdr.length && row.slice(hdr.length).some(function (v) { return v.trim(); })) return fail('There are more values than columns. Check the separators.');
      // Reverse spreadsheet protection only for an explicitly marked native row.
      function value(col) {
        var v = String(row[col] || '').trim();
        return native ? v.replace(/^'(?=['=+@|-])/, '') : v;
      }
      var prompt = value(qIdx);
      if (!prompt) return fail('Add a question.');
      var opts = [], marked = '', positions = Object.create(null);
      for (var oi = 0; oi < optCols.length; oi++) {
        var col = optCols[oi], label = value(col);
        if (!label) continue;
        if (!native && label[0] === '*') {
          if (marked) return fail('Mark just one correct answer.');
          label = label.slice(1).trim();
          if (!label) return fail('Enter the marked choice.');
          marked = label;
        }
        // Preserve column identity even when a previous choice is blank.
        var letter = /^(?:(?:choice|option)\s*)?([a-z])$/i.exec(hdr[col]);
        var slot = letter ? letter[1].toUpperCase().charCodeAt(0) - 65 : oi;
        if (positions[slot] !== undefined) return fail('Use a unique column for each choice.');
        positions[slot] = label;
        opts.push(label);
      }
      var answer = ansIdx < 0 ? '' : value(ansIdx);
      if (opts.length === 1) return fail('Add a second choice.');
      if (!opts.length) {
        if (answer) {
          if (answer.charAt(0) === '=') {
            var numAcc = answer.split(/\s*(?:\|\||;)\s*/).map(function (a) { return a.replace(/^=/, '').trim(); }).filter(Boolean);
            if (numAcc.length) {
              items.push({ type: 'numeric', prompt: prompt, correct: numAcc[0], accepted: numAcc });
              continue;
            }
          }
          return fail('A written response cannot keep an answer column. Remove the key or add choices.');
        }
        items.push({ type: 'short', prompt: prompt });
        continue;
      }
      var correct = marked;
      if (answer) {
        var key = /^([A-L])[.)]?$/i.exec(answer);
        var pos = key ? letters.indexOf(key[1].toUpperCase()) : (!native && /^(?:[1-9]|1[0-2])$/.test(answer) ? Number(answer) - 1 : -1);
        var byPosition = positions[pos];
        var matches = native ? [] : opts.filter(function (v) { return v === answer; });
        if (!native && !matches.length) matches = opts.filter(function (v) { return v.toLowerCase() === answer.toLowerCase(); });
        if (matches.length > 1 || (matches.length && byPosition && matches[0] !== byPosition)) {
          return fail('The answer could mean a label or a position. Clear the Answer cell and mark the intended choice with *.');
        }
        var resolved = matches[0] || byPosition;
        if (!resolved || (marked && marked !== resolved)) return fail('The key must identify one listed choice and agree with any * marker.');
        correct = resolved;
      }
      items.push({ type: 'mc', prompt: prompt, options: opts, correct: correct });
    }
    return importedBank(items, format);
  }

  function parseImportedQuizText(rawText) {
    var raw = String(rawText || '').replace(/^\uFEFF/, '').trim();
    if (!raw) return { ok: false, error: 'That file is empty. Choose a CSV, TSV, Aiken (.txt), or pipe-separated quiz file.' };
    if (/\bAFSK1[.:]|\bGOCSPX-|PRIVATE KEY/i.test(raw)) {
      return { ok: false, error: 'Refused file: detected private key or credential text.' };
    }
    var lines = raw.split(/\r\n?|\n/);
    var hasAikenAns = lines.some(function (l) { return /^ANSWER\s*:/i.test(l.trim()); });
    var optionCount = lines.filter(function (l) { return /^[A-Z][.)]\s+\S/.test(l.trim()); }).length;
    if ((hasAikenAns && optionCount) || (optionCount >= 2 && raw.indexOf('|') < 0)) return parseAiken(lines);

    // 2. CSV / TSV spreadsheet table detection
    var firstLine = (lines.find(function (l) { return l.trim() !== ''; }) || '');
    var tabCount = (firstLine.match(/\t/g) || []).length;
    var commaCount = (firstLine.match(/,/g) || []).length;
    var pipeCount = (firstLine.match(/\|/g) || []).length;
    if ((tabCount >= 1 || commaCount >= 2) && pipeCount === 0) {
      var delim = tabCount >= commaCount && tabCount >= 1 ? '\t' : ',';
      var table = parseDelimitedTable(raw, delim);
      if (!table) return { ok: false, error: 'Close the quoted value before importing this file.' };
      if (table.length) {
        var hdr = table[0].map(function (h) { return String(h || '').trim().toLowerCase().replace(/\s+/g, ' '); });
        var qIdx = -1;
        var ansIdx = -1;
        var optCols = [];
        var skipRe = /^(?:#|id|no\.?|num|number|points?|score|type|standard|skill|notes?)$/;
        var qRe = /^(?:question|prompt|stem|item|question text)$/;
        var ansRe = /^(?:answer|correct|correct answer|key|answer key|solution)$/;
        var optRe = /^(?:[a-z]|choice\s*(?:[a-z]|\d+)|option\s*(?:[a-z]|\d+)|distractor\s*[0-9]+|alt\s*[0-9]+)$/;
        for (var hi = 0; hi < hdr.length; hi++) {
          var h = hdr[hi];
          if (qRe.test(h)) {
            if (qIdx >= 0) return { ok: false, error: 'Use one question column.' };
            qIdx = hi; continue;
          }
          if (ansRe.test(h)) {
            if (ansIdx >= 0) return { ok: false, error: 'Use one answer column.' };
            ansIdx = hi; continue;
          }
          if (optRe.test(h)) { optCols.push(hi); continue; }
        }
        var hasHeader = qIdx >= 0 || ansIdx >= 0 || optCols.length >= 2;
        if (hasHeader) {
          if (qIdx < 0) qIdx = 0;
          if (!optCols.length) {
            for (var ci = 0; ci < hdr.length; ci++) {
              if (ci !== qIdx && ci !== ansIdx && hdr[ci] !== 'alloflow csv' && !skipRe.test(hdr[ci])) optCols.push(ci);
            }
          }
          return parseBankRows(table, hdr, qIdx, ansIdx, optCols, delim === '\t' ? 'tsv' : 'csv');
        }
      }
    }

    // 3. Native pipe-separated format fallback
    var nativeText = readFormLines(raw);
    if (nativeText.error) return { ok: false, error: nativeText.error };
    var pipeItems = nativeText.items;
    if (!pipeItems.length) {
      return { ok: false, error: 'Could not find quiz questions in that file. Supported: CSV/TSV with Question/A/B/C/Answer headers, Aiken (.txt), or pipe-separated lines.' };
    }
    var pipeText = formatItemsToPipeText(pipeItems);
    return { ok: true, format: 'pipe', items: pipeItems, text: pipeText, count: pipeItems.length };
  }

  function exportQuizAsAiken(itemsInput) {
    var checked = validateBank(itemsInput);
    var selected = [], blocks = [], skippedShort = [], skippedUnkeyed = [];
    checked.items.forEach(function (item, i) {
      if (item.type !== 'mc') { skippedShort.push(i + 1); return; }
      var key = item.options.indexOf(item.correct);
      if (key < 0) { skippedUnkeyed.push(i + 1); return; }
      var lines = [item.prompt];
      item.options.forEach(function (opt, idx) { lines.push('ABCDEFGHIJKL'[idx] + '. ' + opt); });
      lines.push('ANSWER: ' + 'ABCDEFGHIJKL'[key]);
      blocks.push(lines.join('\n'));
      selected.push(item);
    });
    var output = blocks.length ? blocks.join('\n\n') + '\n' : '';
    var issue = checked.error;
    if (output) {
      var back = parseImportedQuizText(output);
      if (!back.ok || back.format !== 'aiken' || !sameQuiz(selected, back.items)) issue = back.error || 'Check the Aiken question and answer labels before exporting.';
    }
    return {
      text: issue ? '' : output, error: issue, requestedCount: checked.items.length, exportedCount: issue ? 0 : blocks.length,
      skippedShortCount: skippedShort.length, skippedUnkeyedCount: skippedUnkeyed.length,
      skippedShort: skippedShort, skippedUnkeyed: skippedUnkeyed
    };
  }

  function sameQuiz(items, imported) {
    return items.length === imported.length && items.every(function (a, i) {
      var b = imported[i];
      return a.type === b.type && a.prompt === b.prompt && (a.correct || '') === (b.correct || '') &&
        JSON.stringify(a.options || []) === JSON.stringify(b.options || []);
    });
  }

  function exportQuizAsCsv(itemsInput) {
    var checked = validateBank(itemsInput);
    if (checked.error) throw new Error(checked.error);
    var list = checked.items;
    var maxOpts = list.reduce(function (n, item) { return Math.max(n, item.options ? item.options.length : 0); }, 4);
    var letters = 'ABCDEFGHIJKL';
    var header = ['Question'];
    for (var i = 0; i < maxOpts; i++) header.push('Choice ' + (letters.charAt(i) || String(i + 1)));
    header.push('Answer');
    // Keep the standard Answer column and mark our letter keys and escaping
    // convention explicitly. A literal apostrophe must survive a round trip.
    header.push('AlloFlow CSV');
    function quizCell(v) {
      return csvCellSafe(/^'/.test(v) ? "'" + v : v);
    }
    var rows = [header.map(csvCellSafe).join(',')];
    list.forEach(function (it) {
      var row = [it.prompt];
      var ansCell = '';
      if (it.type === 'mc' && Array.isArray(it.options)) {
        for (var j = 0; j < maxOpts; j++) {
          var opt = j < it.options.length ? it.options[j] : '';
          row.push(opt);
          if (it.correct && opt === it.correct) ansCell = letters.charAt(j);
        }
      } else {
        for (var k = 0; k < maxOpts; k++) row.push('');
        if (it.type === 'numeric' && it.correct) {
          var accCsv = acceptedListOf(it);
          ansCell = '=' + accCsv.join(' ; ');
        }
      }
      row.push(ansCell, '2');
      rows.push(row.map(quizCell).join(','));
    });
    var output = '\ufeff' + rows.join('\r\n') + '\r\n';
    if (list.length) {
      var back = parseImportedQuizText(output);
      if (!back.ok || back.format !== 'csv' || !sameQuiz(list, back.items)) {
        throw new Error(back.error || 'The CSV changed a question or answer. Save a draft to keep the original.');
      }
    }
    return output;
  }

  function buildQuizDraftObject(opts) {
    var o = opts || {};
    var text = String(o.text || '');
    if (text.length > DRAFT_BYTES) throw new RangeError(DRAFT_TOO_LARGE);
    var longDraft = text.length > 12000 || !!o.teacherReview;
    var draft = {
      kind: longDraft ? LONG_DRAFT_KIND : DRAFT_KIND,
      version: longDraft ? 2 : 1,
      title: cleanPipeText(o.title || 'Packets Quick Check', 120) || 'Packets Quick Check',
      homeLang: cleanPipeText(o.homeLang || '', 16).toLowerCase(),
      shuffleChoices: !!o.shuffleChoices,
      checkMode: !!o.checkMode,
      teacherReview: !!o.teacherReview,
      readAloud: !!o.readAloud,
      text: text
    };
    if (utf8Bytes(serializeDraft(draft)).length > DRAFT_BYTES) throw new RangeError(DRAFT_TOO_LARGE);
    return draft;
  }

  function serializeDraft(draft) {
    return JSON.stringify(draft, null, 2) + '\n';
  }

  function parseQuizDraftFile(rawText) {
    var parsed = null;
    try {
      var json = String(rawText || '');
      if (json.length > DRAFT_BYTES || utf8Bytes(json).length > DRAFT_BYTES) return { ok: false, error: DRAFT_TOO_LARGE };
      parsed = parseJsonStrict(json);
    } catch (_) {
      return { ok: false, error: 'Could not read that file as valid JSON.' };
    }
    var known = parsed && ((parsed.kind === DRAFT_KIND && (parsed.version == null || parsed.version === 1))
      || (parsed.kind === LONG_DRAFT_KIND && parsed.version === 2));
    if (!known || typeof parsed.text !== 'string') {
      return { ok: false, error: 'Choose a supported AlloFlow Quiz Draft (.json) file.' };
    }
    var draft;
    try { draft = buildQuizDraftObject(parsed); }
    catch (_) { return { ok: false, error: DRAFT_TOO_LARGE }; }
    if (!draft.text.trim()) return { ok: false, error: 'That quiz draft contains no questions.' };
    var checked = readFormLines(draft.text);
    draft.itemsCount = checked.items.length;
    return { ok: true, draft: draft, warning: checked.error };
  }

  function resolveQrPublicKeyAsync(opts) {
    var o = opts || {};
    var pub = String(o.qrPublicKey || o.publicKey || '').trim();
    var pass = String(o.qrPassword || o.password || '').trim();
    if (!pub && !pass) return Promise.resolve({ ok: true, qrPublicKey: '', publicKey: '' });
    if (/^AFSK1[.:]/i.test(pub) || /^AFSK1[.:]/i.test(pass)) {
      return Promise.resolve({ ok: false, error: 'Never paste a private secret key (AFSK1...) here. Use a QR password or public key (AFPK1/AFPK2).' });
    }
    var qrCrypto = o.qrCrypto || (root && root.AlloPacketQrCrypto);
    if (!qrCrypto) return Promise.resolve({ ok: false, error: 'Sealed QR crypto helper is unavailable on this page.' });
    if (pub) {
      var parsed = qrCrypto.parsePublicKey(pub);
      if (!parsed) return Promise.resolve({ ok: false, error: 'Invalid teacher QR public key (expected AFPK1... or AFPK2...).' });
      return Promise.resolve({ ok: true, qrPublicKey: parsed.publicKey, publicKey: parsed.publicKey, fingerprint: parsed.fingerprint });
    }
    var chk = qrCrypto.checkPassword ? qrCrypto.checkPassword(pass) : { ok: pass.length >= 8 };
    if (!chk.ok) {
      return Promise.resolve({ ok: false, error: chk.message || 'Use a QR password of at least 8 characters (or leave blank to skip Sealed QR).' });
    }
    return qrCrypto.keyFromPassword(pass).then(function (k) {
      return { ok: true, qrPublicKey: k.publicKey, publicKey: k.publicKey, fingerprint: k.fingerprint };
    }, function () {
      return { ok: false, error: 'Could not derive Sealed QR key in this browser.' };
    });
  }

  function buildQuizClassroomZip(title, items, opts) {
    var o = opts || {};
    var zipLib = o.zipLib || (root && root.AlloPacketZip);
    if (!zipLib && typeof require === 'function') {
      try { zipLib = require('./packets_zip.js'); } catch (_) {}
    }
    if (!zipLib || typeof zipLib.create !== 'function') return null;
    var rawList = quizItems(items);
    if (!rawList.length) return null;
    var safeTitle = cleanPipeText(title || 'Packets Quick Check', 120) || 'Packets Quick Check';
    var slug = safeTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 44) || 'packets-quiz';
    var baseOpts = {
      homeLang: o.homeLang || '',
      stationBilingual: o.stationBilingual,
      verifyCore: o.verifyCore,
      docxLib: o.docxLib,
      seed: o.seed,
      teacherReview: !!o.teacherReview,
      checkMode: o.checkMode === true,
      readAloud: o.readAloud === true,
      qrPublicKey: o.qrPublicKey || '',
      qrCrypto: o.qrCrypto,
      now: o.now
    };

    var formAOpts = Object.assign({}, baseOpts, { shuffleChoices: false });
    var formBOpts = Object.assign({}, baseOpts, { shuffleChoices: true });
    var studentA = buildOfflineStudentQuizHtml(safeTitle, rawList, formAOpts);
    var studentB = buildOfflineStudentQuizHtml(safeTitle, rawList, formBOpts);
    var paperA = buildPrintableFormQuizHtml(safeTitle, rawList, formAOpts);
    var paperB = buildPrintableFormQuizHtml(safeTitle, rawList, formBOpts);
    var docxA = buildQuizDocx(safeTitle, rawList, formAOpts);

    var letters = 'ABCDEFGHIJKL';
    var listB = shuffleQuizChoices(rawList, o.seed || (safeTitle + '|form-b'));
    var studentMode = o.teacherReview ? 'Teacher scoring, no key in student file' : 'Offline scoring, key included';
    var readmeLines = [
      'AlloFlow Packets — Classroom Quiz Kit (Form A + Form B + Paper + Word)',
      '======================================================================',
      'Title:      ' + safeTitle,
      'Questions:  ' + rawList.length,
      'Privacy:    Zero AI · Zero accounts · Code names only · connect-src none',
      '',
      'Included files:',
      '  1. ' + slug + '-form-a-student-quiz.html  (' + studentMode + ', Form A)',
      '  2. ' + slug + '-form-b-student-quiz.html  (' + studentMode + ', Form B shuffled choices)',
      '  3. ' + slug + '-form-a-paper-and-key.html (Printable zero-script paper backup + detached key, Form A)',
      '  4. ' + slug + '-form-b-paper-and-key.html (Printable zero-script paper backup + detached key, Form B)'
    ];
    if (docxA && docxA.bytes) {
      readmeLines.push('  5. ' + slug + '-form-a-editable.docx      (Editable Word / Google Docs quiz + answer key, Form A)');
    }
    readmeLines.push('', 'Quick Answer Key Summary (Form A -> Form B):');
    rawList.forEach(function (it, idx) {
      if (it.type === 'mc' && Array.isArray(it.options) && it.correct) {
        var idxA = it.options.indexOf(it.correct);
        var bItem = listB[idx];
        var idxB = bItem && Array.isArray(bItem.options) ? bItem.options.indexOf(it.correct) : -1;
        readmeLines.push('  Q' + (idx + 1) + ': Form A=' + (idxA >= 0 ? letters.charAt(idxA) : '?') + ' / Form B=' + (idxB >= 0 ? letters.charAt(idxB) : '?') + ' (' + it.correct + ')');
      } else if (it.type === 'numeric' && it.correct) {
        readmeLines.push('  Q' + (idx + 1) + ': ' + formatNumericKeyDisplay(it) + ' (auto-graded numeric/math)');
      } else {
        readmeLines.push('  Q' + (idx + 1) + (it.type === 'mc' ? ': No key marked' : ': Teacher review (short answer)'));
      }
    });
    readmeLines.push('', 'Import student Results CSV files into packets-results.html (Add up results).', '');

    var zip = zipLib.create();
    var files = [];
    function addFile(name, data) {
      zip.add(name, data);
      files.push(name);
    }
    addFile(slug + '-form-a-student-quiz.html', studentA);
    addFile(slug + '-form-b-student-quiz.html', studentB);
    addFile(slug + '-form-a-paper-and-key.html', paperA);
    addFile(slug + '-form-b-paper-and-key.html', paperB);
    if (docxA && docxA.bytes) addFile(slug + '-form-a-editable.docx', docxA.bytes);
    addFile('README-TEACHER.txt', readmeLines.join('\n'));

    return {
      filename: slug + '-classroom-quiz-kit.zip',
      parts: zip.finish(),
      files: files,
      count: files.length,
      bytes: zip.bytes
    };
  }

  function downloadBlob(doc, win, fileName, text, mime) {
    var blobParts = Array.isArray(text) ? text : [text];
    var resolvedMime = mime || 'text/html;charset=utf-8';
    var B = win && typeof win.Blob === 'function' ? win.Blob : (typeof Blob === 'function' ? Blob : null);
    var sh = studioHelpers();
    if (sh && typeof sh.downloadBlob === 'function' && B && win && win.URL && typeof win.URL.createObjectURL === 'function') {
      return sh.downloadBlob(doc, win, fileName, new B(blobParts, { type: resolvedMime }), resolvedMime, { revokeMs: 15000 });
    }
    var url = win.URL && typeof win.URL.createObjectURL === 'function'
      ? win.URL.createObjectURL(new win.Blob(blobParts, { type: resolvedMime })) : '';
    if (!url) return false;
    var a = doc.createElement('a');
    a.href = url;
    a.download = fileName;
    a.hidden = true;
    var okD = false;
    try {
      doc.body.appendChild(a);
      a.click();
      okD = true;
    } finally {
      if (a.parentNode) a.parentNode.removeChild(a);
      setTimeout(function () { try { win.URL.revokeObjectURL(url); } catch (_) {} }, okD ? 15000 : 0);
    }
    return true;
  }

  function mount(doc, win) {
    if (!doc || !doc.getElementById('qe-items')) return;
    var $ = function (id) { return doc.getElementById(id); };
    var langSel = $('qe-home-lang');
    function requestDownload(name, data, type, detail) {
      try {
        if (downloadBlob(doc, win, name, data, type)) {
          $('qe-status').textContent = 'Download requested for ' + name + '. ' + detail;
          return;
        }
      } catch (_) {}
      $('qe-status').textContent = 'The download could not start. Your questions are still here.';
    }
    function showGradingMode() {
      var check = $('qe-check-mode'), review = $('qe-teacher-review');
      if (check && review) check.disabled = review.checked;
    }
    if ($('qe-teacher-review')) $('qe-teacher-review').addEventListener('change', showGradingMode);
    showGradingMode();
    if (langSel && win.AlloPacketStationBilingual && Array.isArray(win.AlloPacketStationBilingual.ALL_LANGUAGES)) {
      win.AlloPacketStationBilingual.ALL_LANGUAGES.forEach(function (code) {
        if (code === 'en') return;
        var pack = typeof win.AlloPacketStationBilingual.getLanguagePack === 'function'
          ? win.AlloPacketStationBilingual.getLanguagePack(code) : null;
        var opt = doc.createElement('option');
        opt.value = code;
        opt.textContent = pack && pack.nativeName ? (pack.nativeName + ' (' + (pack.name || code) + ')') : code;
        langSel.appendChild(opt);
      });
    }

    var tplSel = $('qe-template');
    if (tplSel) {
      STARTER_TEMPLATES.forEach(function (tpl) {
        var opt = doc.createElement('option');
        opt.value = tpl.id;
        opt.textContent = tpl.label;
        tplSel.appendChild(opt);
      });
      tplSel.addEventListener('change', function () {
        var found = STARTER_TEMPLATES.find(function (t) { return t.id === tplSel.value; });
        if (!found) return;
        $('qe-title').value = found.title;
        $('qe-items').value = found.text;
        updateHint();
        $('qe-status').textContent = 'Loaded starter template "' + found.title + '". Edit any question or download right away.';
      });
    }

    var pendingAiken = '';
    function clearAiken() {
      if (pendingAiken && $('qe-export-aiken')) $('qe-export-aiken').textContent = 'Export Aiken (.txt)';
      pendingAiken = '';
    }
    function updateHint() {
      clearAiken();
      var sum = summarizeFormDraft($('qe-items').value);
      $('qe-parse-hint').textContent = sum.message;
    }
    $('qe-items').addEventListener('input', updateHint);

    if (win.location && win.location.hash && win.location.hash.indexOf('form-lines=') >= 0) {
      var draft = parseFormDraftHash(win.location.hash);
      try { win.history.replaceState(null, '', win.location.pathname + (win.location.search || '')); } catch (_) {}
      if (draft && !draft.text) {
        $('qe-status').textContent = draft.error;
      } else if (draft) {
        $('qe-title').value = draft.title;
        $('qe-items').value = draft.text;
        $('qe-status').textContent = draft.error || 'Loaded ' + draft.items.length + ' question(s) ("' + draft.title + '"). Download as an offline student quiz or printable paper backup below.';
      }
    }
    updateHint();

    function getDraftOpts() {
      var title = ($('qe-title').value || '').trim() || 'Packets Quick Check';
      var shuffle = !!($('qe-shuffle') && $('qe-shuffle').checked);
      var slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 44) || 'packets-quiz';
      return {
        title: title,
        shuffleChoices: shuffle,
        checkMode: !!($('qe-check-mode') && $('qe-check-mode').checked),
        teacherReview: !!($('qe-teacher-review') && $('qe-teacher-review').checked),
        readAloud: !!($('qe-read-aloud') && $('qe-read-aloud').checked),
        slug: slug + (shuffle ? '-form-b' : ''),
        alternateForms: !$('qe-alternate-forms') || !!$('qe-alternate-forms').checked,
        homeLang: langSel ? langSel.value : '',
        stationBilingual: win.AlloPacketStationBilingual,
        verifyCore: win.AlloPacketVerify,
        docxLib: win.AlloPacketDocx,
        qrCrypto: win.AlloPacketQrCrypto,
        qrPassword: $('qe-qr-pass') ? $('qe-qr-pass').value : '',
        qrPublicKey: $('qe-qr-pub') ? $('qe-qr-pub').value : ''
      };
    }

    function withResolvedQr(cb) {
      var o = getDraftOpts();
      if (!o.verifyCore || typeof o.verifyCore.sha256 !== 'function') {
        $('qe-status').textContent = 'Offline quiz verification is unavailable. Reload the page before exporting a student file.';
        return;
      }
      var pub = String(o.qrPublicKey || '').trim();
      var pass = String(o.qrPassword || '').trim();
      if (!pub && !pass) {
        o.qrPublicKey = '';
        cb(o);
        return;
      }
      if (/^AFSK1[.:]/i.test(pub) || /^AFSK1[.:]/i.test(pass)) {
        $('qe-status').textContent = 'Never paste a private secret key (AFSK1...) here. Use a QR password or public key (AFPK1/AFPK2).';
        return;
      }
      if (pub) {
        var qrCrypto = o.qrCrypto || (root && root.AlloPacketQrCrypto);
        var parsed = qrCrypto && typeof qrCrypto.parsePublicKey === 'function' ? qrCrypto.parsePublicKey(pub) : null;
        if (!parsed) {
          $('qe-status').textContent = 'Invalid teacher QR public key (expected AFPK1... or AFPK2...).';
          return;
        }
        o.qrPublicKey = parsed.publicKey;
        cb(o);
        return;
      }
      resolveQrPublicKeyAsync({
        qrPassword: pass,
        qrPublicKey: '',
        qrCrypto: o.qrCrypto
      }).then(function (qrRes) {
        if (!qrRes.ok) {
          $('qe-status').textContent = qrRes.error || 'Check Sealed QR password or public key.';
          return;
        }
        o.qrPublicKey = qrRes.qrPublicKey || '';
        cb(o);
      });
    }

    function buildCurrentOfflineQuizFile(extraOpts, capturedItems) {
      var items = capturedItems || parseFormLines($('qe-items').value);
      if (!items.length) return null;
      var o = extraOpts || getDraftOpts();
      var html = buildOfflineStudentQuizHtml(o.title, items, o);
      var fname = o.slug + '-offline-student-quiz.html';
      return { name: fname, html: html, bytes: utf8Bytes(html), itemsCount: items.length, shuffleChoices: o.shuffleChoices, sealedQr: !!o.qrPublicKey };
    }

    if ($('qe-import-bank') && $('qe-bank-file')) {
      $('qe-import-bank').addEventListener('click', function () { $('qe-bank-file').click(); });
      $('qe-bank-file').addEventListener('change', function () {
        var f = $('qe-bank-file').files && $('qe-bank-file').files[0];
        $('qe-bank-file').value = '';
        if (!f) return;
        if (typeof f.size === 'number' && !fileWithinLimit(f, 2 * 1024 * 1024)) {
          $('qe-status').textContent = 'That quiz bank file is over 2 MB. Choose a smaller CSV, TSV, or TXT file.';
          return;
        }
        var readText = typeof f.text === 'function'
          ? f.text()
          : new Promise(function (resolve, reject) {
              var r = new win.FileReader();
              r.onload = function () { resolve(String(r.result || '')); };
              r.onerror = function () { reject(new Error('Could not read file.')); };
              r.readAsText(f);
            });
        readText.then(function (txt) {
          var got = parseImportedQuizText(txt);
          if (!got.ok) { $('qe-status').textContent = got.error; return; }
          if (!$('qe-title').value.trim()) {
            $('qe-title').value = String(f.name || 'Imported Quiz').replace(/\.(?:csv|tsv|txt)$/i, '').replace(/[_-]+/g, ' ').trim().slice(0, 120) || 'Imported Quiz';
          }
          $('qe-items').value = got.text;
          updateHint();
          $('qe-status').textContent = 'Imported ' + got.count + ' question(s) (' + got.format.toUpperCase() + ' format) from ' + f.name + '. Review the * answer keys below and download offline.';
        }, function () {
          $('qe-status').textContent = 'Could not read that quiz bank file.';
        });
      });
    }

    if ($('qe-import-packet') && $('qe-packet-file')) {
      $('qe-import-packet').addEventListener('click', function () { $('qe-packet-file').click(); });
      $('qe-packet-file').addEventListener('change', function () {
        var f = $('qe-packet-file').files && $('qe-packet-file').files[0];
        $('qe-packet-file').value = '';
        if (!f) return;
        if (typeof f.size === 'number' && !fileWithinLimit(f, 10 * 1024 * 1024)) {
          $('qe-status').textContent = 'That HTML packet file is over 10 MB. Choose a smaller packet file.';
          return;
        }
        var readText = typeof f.text === 'function'
          ? f.text()
          : new Promise(function (resolve, reject) {
              var r = new win.FileReader();
              r.onload = function () { resolve(String(r.result || '')); };
              r.onerror = function () { reject(new Error('Could not read file.')); };
              r.readAsText(f);
            });
        readText.then(function (html) {
          var got = extractFormFromPacket(html, win.AlloPacketVerify);
          if (!got.ok) {
            $('qe-status').textContent = got.error || 'Could not extract questions from that file.';
            return;
          }
          $('qe-title').value = got.title;
          $('qe-items').value = got.text;
          if (got.teacherReview && $('qe-teacher-review')) {
            $('qe-teacher-review').checked = true;
            showGradingMode();
          }
          updateHint();
          $('qe-status').textContent = 'Imported ' + got.count + ' question(s) from "' + got.title + '".' +
            (got.teacherReview ? ' This student copy contains no key. Use the teacher draft to restore answers.' : '') +
            (got.skipped ? ' Skipped ' + got.skipped + ' unsupported items.' : '');
        }, function () {
          $('qe-status').textContent = 'Could not read that HTML file.';
        });
      });
    }

    $('qe-download-offline').addEventListener('click', function () {
      var items = parseFormLines($('qe-items').value);
      if (!items.length) { $('qe-status').textContent = readFormLines($('qe-items').value).error || 'Enter at least one question above first.'; return; }
      withResolvedQr(function (o) {
        var built = buildCurrentOfflineQuizFile(o, items);
        if (!built) return;
        requestDownload(built.name, built.html, 'text/html;charset=utf-8', built.itemsCount + ' questions. ' +
          (o.teacherReview ? 'Teacher scoring. No key in the student file.' : 'Offline scoring. The file contains answers.') +
          (built.shuffleChoices ? ' Form B.' : '') + (built.sealedQr ? ' Sealed QR enabled.' : ''));
      });
    });

    function downloadPaper(studentOnly) {
      var checked = readFormLines($('qe-items').value);
      if (!checked.items.length) { $('qe-status').textContent = checked.error || 'Enter at least one question above first.'; return; }
      var o = getDraftOpts();
      o.studentOnly = studentOnly;
      var html = buildPrintableFormQuizHtml(o.title, checked.items, o);
      var fname = o.slug + (studentOnly ? '-student-print.html' : '-paper-quiz-and-key.html');
      requestDownload(fname, html, 'text/html;charset=utf-8', checked.items.length + ' questions. ' +
        (studentOnly ? 'Student pages only.' : 'Includes a separate teacher key. Give students all question pages before the key.'));
    }
    $('qe-download-paper').addEventListener('click', function () { downloadPaper(false); });
    if ($('qe-student-print')) $('qe-student-print').addEventListener('click', function () { downloadPaper(true); });

    if ($('qe-download-docx')) {
      $('qe-download-docx').addEventListener('click', function () {
        var items = parseFormLines($('qe-items').value);
        if (!items.length) { $('qe-status').textContent = readFormLines($('qe-items').value).error || 'Enter at least one question above first.'; return; }
        var o = getDraftOpts();
        o.win = win;
        o.doc = doc;
        Promise.resolve(buildQuizDocxAsync(o.title, items, o)).then(function (docxRes) {
          if (!docxRes || !win.AlloPacketDocx || !win.AlloPacketDocx.downloadDocx(docxRes, win, doc)) {
            $('qe-status').textContent = 'Word (.docx) export is unavailable in this browser.';
            return;
          }
          $('qe-status').textContent = 'Download requested for ' + docxRes.filename + ' (editable Word quiz + detached teacher answer key).';
        }, function () {
          $('qe-status').textContent = 'Word (.docx) export could not finish in this browser.';
        });
      });
    }

    if ($('qe-save-json')) {
      $('qe-save-json').addEventListener('click', function () {
        var source = $('qe-items').value;
        if (!source.trim()) { $('qe-status').textContent = 'Enter at least one question above before saving a draft.'; return; }
        var o = getDraftOpts();
        var fname = o.slug + '-quiz-draft.json';
        var status = $('qe-status');
        try {
          var draft = buildQuizDraftObject({
            title: o.title,
            homeLang: o.homeLang,
            shuffleChoices: o.shuffleChoices,
            checkMode: o.checkMode,
            teacherReview: o.teacherReview,
            readAloud: o.readAloud,
            text: source
          });
          if (!downloadBlob(doc, win, fname, serializeDraft(draft), 'application/json;charset=utf-8')) {
            status.textContent = 'Draft download unavailable. Copy your questions before closing this page.';
            return;
          }
          var checked = readFormLines(source);
          status.textContent = 'Draft download requested for ' + fname + '. ' +
            (checked.error || checked.items.length + ' question(s).') +
            (draft.version === 2 ? ' Open this draft in an updated version of AlloFlow.' : '');
        } catch (e) {
          status.textContent = e && e.message === DRAFT_TOO_LARGE ? DRAFT_TOO_LARGE : 'Draft download failed. Your questions are still here.';
        }
      });
    }

    if ($('qe-load-json') && $('qe-json-file')) {
      $('qe-load-json').addEventListener('click', function () { $('qe-json-file').click(); });
      $('qe-json-file').addEventListener('change', function () {
        var f = $('qe-json-file').files && $('qe-json-file').files[0];
        $('qe-json-file').value = '';
        if (!f) return;
        if (typeof f.size === 'number' && !fileWithinLimit(f, 2 * 1024 * 1024)) {
          $('qe-status').textContent = 'That draft JSON file is over 2 MB. Choose a smaller quiz draft.';
          return;
        }
        var readText = typeof f.text === 'function'
          ? f.text()
          : new Promise(function (resolve, reject) {
              var r = new win.FileReader();
              r.onload = function () { resolve(String(r.result || '')); };
              r.onerror = function () { reject(new Error('Could not read file.')); };
              r.readAsText(f);
            });
        readText.then(function (txt) {
          var got = parseQuizDraftFile(txt);
          if (!got.ok) { $('qe-status').textContent = got.error; return; }
          $('qe-title').value = got.draft.title;
          $('qe-items').value = got.draft.text;
          if (langSel) langSel.value = got.draft.homeLang || '';
          if ($('qe-shuffle')) $('qe-shuffle').checked = !!got.draft.shuffleChoices;
          if ($('qe-check-mode')) $('qe-check-mode').checked = !!got.draft.checkMode;
          if ($('qe-teacher-review')) $('qe-teacher-review').checked = !!got.draft.teacherReview;
          showGradingMode();
          if ($('qe-read-aloud')) $('qe-read-aloud').checked = !!got.draft.readAloud;
          updateHint();
          $('qe-status').textContent = got.warning || 'Loaded draft "' + got.draft.title + '" (' + got.draft.itemsCount + ' question(s)).';
        }, function () {
          $('qe-status').textContent = 'Could not read that JSON file.';
        });
      });
    }

    if ($('qe-export-csv')) {
      $('qe-export-csv').addEventListener('click', function () {
        var items = parseFormLines($('qe-items').value);
        if (!items.length) { $('qe-status').textContent = readFormLines($('qe-items').value).error || 'Enter at least one question above first.'; return; }
        var o = getDraftOpts();
        try {
          var csvText = exportQuizAsCsv(items);
          requestDownload(o.slug + '-question-bank.csv', csvText, 'text/csv;charset=utf-8', items.length + ' questions verified with their answer keys.');
        } catch (error) {
          $('qe-status').textContent = error.message || 'Check the CSV choices before saving.';
        }
      });
    }

    if ($('qe-export-aiken')) {
      $('qe-export-aiken').addEventListener('click', function () {
        var items = parseFormLines($('qe-items').value);
        if (!items.length) { $('qe-status').textContent = readFormLines($('qe-items').value).error || 'Enter at least one question above first.'; return; }
        var o = getDraftOpts();
        var aiken = exportQuizAsAiken(items);
        if (aiken.error) { $('qe-status').textContent = aiken.error; return; }
        var omissions = [];
        if (aiken.skippedShort.length) omissions.push('Written responses at ' + aiken.skippedShort.join(', ') + '.');
        if (aiken.skippedUnkeyed.length) omissions.push('Missing keys at ' + aiken.skippedUnkeyed.join(', ') + '.');
        var summary = aiken.exportedCount + ' of ' + aiken.requestedCount + ' questions. ' + omissions.join(' ');
        if (!aiken.exportedCount) {
          $('qe-status').textContent = summary + ' Aiken requires one keyed choice per question. Use CSV to keep all items.';
          return;
        }
        if (omissions.length && pendingAiken !== $('qe-items').value) {
          pendingAiken = $('qe-items').value;
          $('qe-export-aiken').textContent = 'Export ' + aiken.exportedCount + ' keyed questions only';
          $('qe-status').textContent = summary + ' Confirm the smaller export or use CSV to keep all items.';
          return;
        }
        clearAiken();
        requestDownload(o.slug + '-aiken.txt', aiken.text, 'text/plain;charset=utf-8', summary);
      });
    }

    if ($('qe-download-zip')) {
      $('qe-download-zip').addEventListener('click', function () {
        var items = parseFormLines($('qe-items').value);
        if (!items.length) { $('qe-status').textContent = readFormLines($('qe-items').value).error || 'Enter at least one question above first.'; return; }
        withResolvedQr(function (o) {
          o.zipLib = win.AlloPacketZip;
          var kit = buildQuizClassroomZip(o.title, items, o);
          if (!kit) { $('qe-status').textContent = 'Classroom Quiz Kit (.zip) is unavailable in this browser.'; return; }
          requestDownload(kit.filename, kit.parts, 'application/zip', 'Teacher kit with ' + kit.count + ' files. Share only the student HTML files.');
        });
      });
    }

    if ($('qe-import-roster') && $('qe-roster-file')) {
      $('qe-import-roster').addEventListener('click', function () { $('qe-roster-file').click(); });
      $('qe-roster-file').addEventListener('change', function () {
        var f = $('qe-roster-file').files && $('qe-roster-file').files[0];
        $('qe-roster-file').value = '';
        if (!f) return;
        if (typeof f.size === 'number' && !fileWithinLimit(f, 2 * 1024 * 1024)) {
          $('qe-status').textContent = 'That roster JSON file is over 2 MB. Choose a smaller roster file.';
          return;
        }
        var readText = typeof f.text === 'function'
          ? f.text()
          : new Promise(function (resolve, reject) {
              var r = new win.FileReader();
              r.onload = function () { resolve(String(r.result || '')); };
              r.onerror = function () { reject(new Error('Could not read file.')); };
              r.readAsText(f);
            });
        readText.then(function (txt) {
          var got = extractCodeNamesFromRoster(txt);
          if (!got.ok) { $('qe-status').textContent = got.error; return; }
          if ($('qe-roster-codes')) $('qe-roster-codes').value = got.codes.join(', ');
          $('qe-status').textContent = 'Loaded ' + got.codes.length + ' student code name(s) from ' + f.name + '. Ready to build a Personalized Class Quiz Pack (.zip).';
        }, function () {
          $('qe-status').textContent = 'Could not read that roster JSON file.';
        });
      });
    }

    if ($('qe-download-class-zip')) {
      $('qe-download-class-zip').addEventListener('click', function () {
        var items = parseFormLines($('qe-items').value);
        if (!items.length) { $('qe-status').textContent = readFormLines($('qe-items').value).error || 'Enter at least one question above first.'; return; }
        var roster = checkRosterCodes($('qe-roster-codes') ? $('qe-roster-codes').value : '');
        if (!roster.ok) { $('qe-status').textContent = roster.error; return; }
        withResolvedQr(function (o) {
          o.zipLib = win.AlloPacketZip;
          var kit = buildPersonalizedQuizClassZip(o.title, items, roster.codes, o);
          if (!kit) { $('qe-status').textContent = 'Personalized Class Quiz Pack (.zip) is unavailable in this browser.'; return; }
          requestDownload(kit.filename, kit.parts, 'application/zip', kit.studentCount + ' personalized student HTML quizzes, ' +
            (o.alternateForms ? 'alternating Form A / Form B' : o.shuffleChoices ? 'all Form B' : 'all Form A') +
            '. Use the assignment map and keep the key pages private.');
        });
      });
    }

    var handoffRow = $('qe-handoff-actions');
    if (handoffRow && win.AlloPacketHandoff) {
      if (typeof win.AlloPacketHandoff.mountAddToPlaylistButton === 'function') {
        win.AlloPacketHandoff.mountAddToPlaylistButton(handoffRow, function () {
          var built = buildCurrentOfflineQuizFile();
          if (!built) {
            $('qe-status').textContent = readFormLines($('qe-items').value).error || 'Enter at least one question above first.';
            return null;
          }
          return { name: built.name, bytes: built.bytes };
        }, {
          label: 'Add offline quiz to Unit Playlist',
          onError: function (err) {
            $('qe-status').textContent = (err && err.message) || 'Could not hand off quiz.';
          }
        });
      }
      if (typeof win.AlloPacketHandoff.mountSendToDriveButton === 'function') {
        win.AlloPacketHandoff.mountSendToDriveButton(handoffRow, function () {
          var built = buildCurrentOfflineQuizFile();
          if (!built) {
            $('qe-status').textContent = readFormLines($('qe-items').value).error || 'Enter at least one question above first.';
            return null;
          }
          return { name: built.name, bytes: built.bytes };
        }, {
          label: 'Send offline quiz to Google Drive',
          onError: function (err) {
            $('qe-status').textContent = (err && err.message) || 'Could not hand off quiz to Drive.';
          }
        });
      }
    }
  }

  var api = {
    DRAFT_KIND: DRAFT_KIND,
    LONG_DRAFT_KIND: LONG_DRAFT_KIND,
    STARTER_TEMPLATES: STARTER_TEMPLATES,
    areMathAnswersEquivalent: areMathAnswersEquivalent,
    detectMathMisconception: detectMathMisconception,
    spokenMathText: spokenMathText,
    sanitizeStaticSvg: sanitizeStaticSvg,
    parseFormLines: parseFormLines,
    parseImportedQuizText: parseImportedQuizText,
    formatItemsToPipeText: formatItemsToPipeText,
    exportQuizAsAiken: exportQuizAsAiken,
    exportQuizAsCsv: exportQuizAsCsv,
    parseFormDraftHash: parseFormDraftHash,
    summarizeFormDraft: summarizeFormDraft,
    shuffleQuizChoices: shuffleQuizChoices,
    extractFormFromPacket: extractFormFromPacket,
    buildQuizDraftObject: buildQuizDraftObject,
    parseQuizDraftFile: parseQuizDraftFile,
    resolveQrPublicKeyAsync: resolveQrPublicKeyAsync,
    buildQuizDocx: buildQuizDocx,
    buildQuizDocxAsync: buildQuizDocxAsync,
    buildQuizClassroomZip: buildQuizClassroomZip,
    parseRosterCodeList: parseRosterCodeList,
    checkRosterCodes: checkRosterCodes,
    readFormLines: readFormLines,
    downloadQuizFile: downloadBlob,
    extractCodeNamesFromRoster: extractCodeNamesFromRoster,
    buildPersonalizedQuizClassZip: buildPersonalizedQuizClassZip,
    buildPrintableFormQuizHtml: buildPrintableFormQuizHtml,
    buildOfflineStudentQuizHtml: buildOfflineStudentQuizHtml,
    mount: mount
  };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else {
    root.AlloPacketQuizExport = api;
    if (typeof document !== 'undefined') mount(document, root);
  }
})(typeof window !== 'undefined' ? window : globalThis);
